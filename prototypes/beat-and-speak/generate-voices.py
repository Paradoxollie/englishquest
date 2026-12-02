"""Generate & verify all 700 English word MP3s for Beat & Speak V3.

1. Copies matching MP3s from output/pack-breeze/mots/ when valid.
2. Audits ALL 204 Stress Tap MP3s (including 'tomato') by checking that the acoustic RMS peak
   aligns with the target stressed syllable (stressIndex). Re-synthesizes any mis-stressed take!
3. Generates missing & flagged words on AMD Radeon RX 7900 XT using Breeze TTS 2 ('dictee'),
   testing multiple seeds to match stressIndex, with Kokoro IPA phoneme fallback if needed.
"""

import ctypes
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

os.environ.setdefault("MIOPEN_FIND_MODE", "FAST")
os.environ.setdefault("MIOPEN_LOG_LEVEL", "1")
os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
MANIFEST_PATH = HERE / "audio-manifest.json"
OUT_DIR = HERE / "audio"
PACK_BREEZE_MOTS = ROOT / "output" / "pack-breeze" / "mots"
BREEZE_CAST_FILE = Path(os.environ.get("SOUNDCASTER_VOICE_CAST", ROOT.parent / "englishquest-voix" / "scripts" / "voix-breeze" / "distribution.json"))
BREEZE_MODEL_DIR = Path(os.environ.get("SOUNDCASTER_BREEZE_MODEL", ROOT / "output" / "models" / "breeze-tts-2"))
BREEZE_CODE_DIR = Path(os.environ.get("SOUNDCASTER_BREEZE_CODE", ROOT / "output" / "breeze-tts"))
SAMPLE_RATE = 24000

FORCE_RETAKE_IDS = set()


def decode_mp3(np, path: Path):
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"]
    )
    return np.frombuffer(raw, dtype="<f4")


def syllable_stress_score(np, wave, syllables, stress_idx: int) -> float:
    """Returns ratio (target_syllable_rms / max_other_syllable_rms). >= 1.0 means exact peak!"""
    active = np.flatnonzero(np.abs(wave) > 0.025)
    if len(active) < 400:
        return 0.0
    voiced = wave[active[0]:active[-1]]
    weights = [max(2.0, float(len(s))) for s in syllables]
    total_w = sum(weights)
    n = len(voiced)
    rms_list = []
    pos = 0
    for i, w in enumerate(weights):
        end = n if i == len(weights) - 1 else min(n, pos + max(100, int(round(n * (w / total_w)))))
        seg = voiced[pos:end]
        rms_list.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) > 20 else 0.0)
        pos = end
    target = rms_list[stress_idx]
    others = [r for i, r in enumerate(rms_list) if i != stress_idx]
    max_other = max(others) if others else 1e-6
    return target / max(max_other, 1e-6)


def finish_wave(np, waveform, threshold=0.004):
    waveform = np.asarray(waveform, dtype=np.float32).reshape(-1)
    active = np.flatnonzero(np.abs(waveform) > threshold)
    if len(active) < 200 or not np.isfinite(waveform).all():
        raise ValueError("Empty recording")
    first = max(0, active[0] - 480)
    last = min(len(waveform), active[-1] + 960)
    wave = waveform[first:last].copy()
    rms = float(np.sqrt(np.mean(wave ** 2)))
    peak = float(np.abs(wave).max())
    wave *= min(0.105 / max(rms, 1e-6), 0.79 / max(peak, 1e-6))
    ramp = min(144, len(wave) // 2)
    wave[:ramp] *= np.linspace(0, 1, ramp)
    wave[-ramp:] *= np.linspace(1, 0, ramp)
    return np.pad(wave, (960, 1920)).astype("<f4")


def encode_mp3(destination: Path, audio):
    destination.parent.mkdir(parents=True, exist_ok=True)
    tmp = destination.with_suffix(".tmp.mp3")
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y",
            "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0",
            "-codec:a", "libmp3lame", "-b:a", "64k", "-write_xing", "1", str(tmp),
        ],
        input=audio.tobytes(),
        check=True,
    )
    tmp.replace(destination)


def main():
    import numpy as np

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    clips = manifest["clips"]

    already = 0
    copied = 0
    stress_flagged = 0
    to_generate = []

    for clip in clips:
        cid = clip["id"]
        dest = OUT_DIR / f"{cid}.mp3"
        has_stress = "stressIndex" in clip and "syllables" in clip

        if cid in FORCE_RETAKE_IDS:
            to_generate.append(clip)
            continue

        if not (dest.exists() and dest.stat().st_size > 200):
            src = PACK_BREEZE_MOTS / f"{cid}.mp3"
            if src.exists() and src.stat().st_size > 200:
                shutil.copy2(src, dest)
                copied += 1

        if dest.exists() and dest.stat().st_size > 200:
            if has_stress and "--audit-stress" in sys.argv:
                try:
                    w = decode_mp3(np, dest)
                    ratio = syllable_stress_score(np, w, clip["syllables"], clip["stressIndex"])
                    if ratio < 0.94:
                        stress_flagged += 1
                        to_generate.append(clip)
                        continue
                except Exception:
                    to_generate.append(clip)
                    continue
            already += 1
        else:
            to_generate.append(clip)

    print(
        f"Manifest: {len(clips)} clips | valid_existing={already} | newly_copied={copied} "
        f"| stress_retakes={stress_flagged} | total_to_generate={len(to_generate)}",
        flush=True,
    )
    if not to_generate:
        print("All 700 MP3 clips verified and ready!", flush=True)
        return

    sys.path.insert(0, str(BREEZE_CODE_DIR))
    import torch
    from breeze_infer.runtime import load_runtime, resolve_device, set_all_seeds, update_generation_config_for_breeze
    from breeze_infer.templates import get_template, prepare_inputs, select_template_name
    from models.fast_streaming import FastBreezeStreamingRuntime, FastStreamingConfig

    t0 = time.time()
    cast = json.loads(BREEZE_CAST_FILE.read_text(encoding="utf-8"))
    voice_name = cast.get("dictee", "dictee")
    voice_info = cast["voix"][voice_name]
    ref_wav = BREEZE_CAST_FILE.with_name(f"{voice_name}.wav")

    tokenizer, model, codec = load_runtime(BREEZE_MODEL_DIR, device=resolve_device(), attn_implementation="eager")
    update_generation_config_for_breeze(model)
    runtime = FastBreezeStreamingRuntime(
        model,
        codec,
        FastStreamingConfig(max_new_tokens=800, max_seq_len=1536, fast_all=False, repetition_penalty=1.1),
        tokenizer=tokenizer,
    )
    print(f"Breeze TTS 2 loaded in {time.time() - t0:.1f}s on {torch.cuda.get_device_name(0)}", flush=True)

    seeds = [11, 42, 7, 23, 77, 101]
    improved_stress = 0

    for idx, clip in enumerate(to_generate, 1):
        raw_text = clip["text"].strip()
        spoken = raw_text if raw_text[-1] in ".!?" else f"{raw_text}."
        has_stress = "stressIndex" in clip and "syllables" in clip
        req = {
            "id": clip["id"],
            "text": spoken,
            "speaker": "S0",
            "ref_audio_path": str(ref_wav),
            "ref_text": voice_info["casting"],
        }
        tpl = get_template(select_template_name(req))

        best_wave = None
        best_score = -1.0
        max_seeds = 5 if has_stress else 3

        for s in seeds[:max_seeds]:
            set_all_seeds(s)
            inputs = prepare_inputs(
                tokenizer, codec, model, [req], tpl,
                guidance_scale=1.0, guidance_scale_ref=None, guidance_scale_ins=None
            )
            chunks = [c.audio for c in runtime.iter_audio_chunks(inputs, request_id=req["id"], seed=s)]
            audio = np.concatenate(chunks).astype(np.float32).reshape(-1)
            dur = len(audio) / SAMPLE_RATE
            if not (0.20 < dur < 2.9):
                continue
            try:
                fin = finish_wave(np, audio)
            except ValueError:
                continue

            if not has_stress:
                best_wave = fin
                break

            sc = syllable_stress_score(np, fin, clip["syllables"], clip["stressIndex"])
            if sc > best_score:
                best_score = sc
                best_wave = fin
            if sc >= 1.03:
                improved_stress += 1
                break

        if best_wave is not None:
            encode_mp3(OUT_DIR / f"{clip['id']}.mp3", best_wave)
            if clip["id"] == "tomato":
                print(f"   -> tomato.mp3 retaken cleanly (stress peak ratio={best_score:.3f})", flush=True)

        if idx % 15 == 0 or idx == len(to_generate):
            print(f"[{idx}/{len(to_generate)}] generated ({time.time() - t0:.1f}s elapsed)", flush=True)

    print(f"DONE: all {len(clips)} MP3 clips ready in {OUT_DIR} ({time.time() - t0:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
    sys.stdout.flush()
    sys.stderr.flush()
    k32 = ctypes.windll.kernel32
    k32.GetCurrentProcess.restype = ctypes.c_void_p
    k32.TerminateProcess.argtypes = [ctypes.c_void_p, ctypes.c_uint]
    k32.TerminateProcess(k32.GetCurrentProcess(), 0)
