"""Cut Soundcaster's music on its beat grid and master the loops for speech over music."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

STUDIO_ROOT = Path(os.environ.get("SOUNDCASTER_STUDIO_DIR", Path(__file__).resolve().parents[2] / "output" / "studio"))
MOTEUR_DIR = STUDIO_ROOT / "moteur"
sys.path.insert(0, str(MOTEUR_DIR))

from pedalboard import HighpassFilter, HighShelfFilter, PeakFilter, Pedalboard  # noqa: E402
from studio_lib import analyse, rendu  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT_DIR = HERE / "studio-sfx"
CACHE_DIR = Path(os.environ.get("SOUNDCASTER_MUSIC_DIR", HERE.parents[1] / "output" / "soundcaster-music"))
SR = 48000


def inc_url(fname: str) -> str:
    return "https://incompetech.com/music/royalty-free/mp3-royaltyfree/" + urllib.parse.quote(fname)


TRACK_SPECS = [
    {
        "out_id": "song-rock",
        "cache_name": "rock_cool_rock.mp3",
        "url": inc_url("Cool Rock.mp3"),
        "title": "Cool Rock",
        "artist": "Kevin MacLeod",
        "isrc": "USUAN1100279",
        "bpm": 129,
        "bars": 48,
        "cue_sec": 29.7824,
    },
    {
        "out_id": "song-electro",
        "cache_name": "electro_ethernight.mp3",
        "url": inc_url("Ethernight Club.mp3"),
        "title": "Ethernight Club",
        "artist": "Kevin MacLeod",
        "isrc": "USUAN2100002",
        "bpm": 117,
        "bars": 40,
        "cue_sec": 24.6254,
        "high_shelf_db": -3.0,
    },
    {
        "out_id": "song-rap",
        "cache_name": "rap_basic_implosion.mp3",
        "url": inc_url("Basic Implosion.mp3"),
        "title": "Basic Implosion",
        "artist": "Kevin MacLeod",
        "isrc": "USUAN1600032",
        "bpm": 95,
        "bars": 40,
        "cue_sec": 50.5363,
    },
    {
        "out_id": "song-funk",
        "cache_name": "funk_funky_chunk.mp3",
        "url": inc_url("Funky Chunk.mp3"),
        "title": "Funky Chunk",
        "artist": "Kevin MacLeod (CC BY 4.0)",
        "bpm": 115.0,
        "bars": 44,        # 44 bars @ 115 BPM = 91.826s exact
    },
]


def encode_mp3(dest: Path, audio_2ch: np.ndarray, spec: dict) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    arr = np.nan_to_num(np.asarray(audio_2ch, dtype=np.float32), nan=0.0, posinf=0.0, neginf=0.0)
    peak = float(np.max(np.abs(arr)))
    if peak > 0.94:
        arr = arr * (0.92 / peak)
    interleaved = np.ascontiguousarray(arr.T, dtype="<f4")
    tmp = dest.with_suffix(".tmp.mp3")
    tags = []
    if "isrc" in spec:
        source = "https://incompetech.com/music/royalty-free/index.html?isrc=" + spec["isrc"]
        tags = [
            "-metadata", "title=" + spec["title"], "-metadata", "artist=" + spec["artist"],
            "-metadata", "copyright=CC BY 4.0 https://creativecommons.org/licenses/by/4.0/",
            "-metadata", "comment=Excerpt, EQ and loop for Soundcaster. Source: " + source,
        ]
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y",
            "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0",
            "-codec:a", "libmp3lame", "-b:a", "128k" if tags else "112k",
            "-write_xing", "1", *tags, str(tmp),
        ],
        input=interleaved.tobytes(),
        check=True,
    )
    tmp.replace(dest)


def find_first_strong_downbeat_sample(mono: np.ndarray, bpm: float) -> int:
    """Locate the first full-groove beat onset using librosa beat tracking + local kick peak."""
    y_24k = librosa.resample(mono[: min(len(mono), SR * 30)], orig_sr=SR, target_sr=24000)
    _, beat_frames = librosa.beat.beat_track(y=y_24k, sr=24000, start_bpm=bpm, tightness=180)
    beat_times = librosa.frames_to_time(beat_frames, sr=24000)
    rms_all = float(np.sqrt(np.mean(mono[: min(len(mono), SR * 40)] ** 2)))
    win = int(0.25 * SR)
    for bt in beat_times:
        s0 = int(round(bt * SR))
        if s0 + win >= len(mono):
            break
        local_rms = float(np.sqrt(np.mean(mono[s0 : s0 + win] ** 2)))
        if local_rms >= rms_all * 0.65:
            # Snap to exact onset transient within [-25ms, +25ms]
            search_lo = max(0, s0 - int(0.025 * SR))
            search_hi = min(len(mono), s0 + int(0.025 * SR))
            peak_off = int(np.argmax(np.abs(mono[search_lo:search_hi])))
            return max(0, search_lo + peak_off - int(0.004 * SR))
    return 0


def cut_original_funk(y: np.ndarray, start_sample: int, n_loop: int, bar_sec: float) -> np.ndarray:
    xfade = int(round(bar_sec * 0.5 * SR))
    if start_sample + n_loop + xfade > y.shape[1]:
        raise ValueError("The funk recording is too short for the specified loop")
    main_seg = y[:, start_sample : start_sample + n_loop].copy()
    tail_seg = y[:, start_sample + n_loop : start_sample + n_loop + xfade].copy()
    t_lin = np.linspace(0.0, 1.0, xfade, dtype=np.float32)
    fade_in = np.sin(t_lin * np.pi * 0.5)
    fade_out = np.cos(t_lin * np.pi * 0.5)
    main_seg[:, :xfade] = main_seg[:, :xfade] * fade_in + tail_seg * fade_out

    micro = int(0.005 * SR)
    main_seg[:, :micro] *= np.linspace(0.0, 1.0, micro, dtype=np.float32)
    main_seg[:, -micro:] *= np.linspace(1.0, 0.0, micro, dtype=np.float32)
    return main_seg


def cut_at_cue(y: np.ndarray, start: int, length: int) -> np.ndarray:
    # Match the end to the audio immediately preceding the first kick.
    # Crossfading before the bar line preserves the attack on beat one.
    overlap = round(0.080 * SR)
    if start < overlap or start + length > y.shape[1]:
        raise ValueError("The recording does not cover the requested cue and measures")
    loop = y[:, start : start + length].copy()
    t = np.linspace(0.0, 1.0, overlap, dtype=np.float32)
    mix = t * t * (3 - 2 * t)
    loop[:, -overlap:] = loop[:, -overlap:] * (1 - mix) + y[:, start - overlap : start] * mix
    return loop


def process_track(spec: dict) -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    src_mp3 = CACHE_DIR / spec["cache_name"]
    if not src_mp3.exists() or src_mp3.stat().st_size < 20_000:
        print(f"Downloading {spec['title']}...", flush=True)
        req = urllib.request.Request(spec["url"], headers={"User-Agent": "Mozilla/5.0"})
        src_mp3.write_bytes(urllib.request.urlopen(req, timeout=35).read())

    y, _ = librosa.load(str(src_mp3), sr=SR, mono=False)
    if y.ndim == 1:
        y = np.vstack([y, y])

    bar_sec = 4 * 60 / spec["bpm"]
    n_loop = round(spec["bars"] * bar_sec * SR)
    pad = 0
    if "cue_sec" in spec:
        start_sample = round(spec["cue_sec"] * SR)
        loop = cut_at_cue(y, start_sample, n_loop)
        # Give the compressor and EQ the same history on either side of the wrap.
        pad = SR // 2
        main_seg = np.concatenate((loop[:, -pad:], loop, loop[:, :pad]), axis=1)
    else:
        start_sample = find_first_strong_downbeat_sample(0.5 * (y[0] + y[1]), spec["bpm"])
        main_seg = cut_original_funk(y, start_sample, n_loop, bar_sec)

    # Leave space for speech around 2 kHz and soften the electro percussion above 6 kHz.
    board = Pedalboard([
        HighpassFilter(cutoff_frequency_hz=38.0),
        PeakFilter(cutoff_frequency_hz=2150.0, gain_db=-2.6, q=0.9),
        HighShelfFilter(cutoff_frequency_hz=6000.0, gain_db=spec.get("high_shelf_db", -1.5)),
    ])
    shaped = board(main_seg, SR)

    # Rich, steady -16.5 LUFS rhythm-game master
    mastered = rendu.master(shaped, -16.5)[:, pad : pad + n_loop]

    wav_tmp = OUT_DIR / f"{spec['out_id']}.tmp.wav"
    sf.write(wav_tmp, mastered.T, SR, subtype="PCM_24")
    rep = analyse.analyser(str(wav_tmp))
    wav_tmp.unlink(missing_ok=True)

    out_mp3 = OUT_DIR / f"{spec['out_id']}.mp3"
    encode_mp3(out_mp3, mastered, spec)

    lines = [
        ln.strip() for ln in rep.splitlines()
        if any(k in ln for k in ("Durée", "Volume moyen", "Largeur stéréo"))
    ]
    print(
        f"[{spec['out_id']}.mp3] '{spec['title']}' ({spec['bpm']:.0f} BPM, aligned @{start_sample/SR:.2f}s, {out_mp3.stat().st_size // 1024} KB):",
        flush=True,
    )
    for ln in lines:
        print(f"   {ln}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare the Soundcaster music loops")
    parser.add_argument("--only", nargs="+", choices=[s["out_id"][5:] for s in TRACK_SPECS])
    args = parser.parse_args()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for spec in TRACK_SPECS:
        if args.only is None or spec["out_id"][5:] in args.only:
            process_track(spec)
    files = sorted(OUT_DIR.glob("*.mp3"))
    print(f"\nDONE: {len(files)} Beat-Aligned Studio Songs & SFX ready ({sum(f.stat().st_size for f in files)/1024:.1f} KB total)!", flush=True)


if __name__ == "__main__":
    main()
