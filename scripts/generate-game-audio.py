"""Generate the static English Quest recordings offline from their actual game scripts.

Two engines are available. The website has no speech-model dependency.

- kokoro (default): FFmpeg, kokoro-onnx 0.5.0 and the upstream v1.0 full-precision ONNX
  and voices-v1.0.bin in --model-dir.
- breeze: Breeze TTS 2 on a GPU through PyTorch (ROCm or CUDA). --model-dir is the
  checkpoint, --breeze-code the official inference code. Voices, their descriptions and
  the role of each speaker are in scripts/voix-breeze/distribution.json. Each voice is
  designed once from its description and saved next to that file; every line is then
  cloned from it so that a character keeps the same timbre across the games.
"""

import argparse
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np


ROOT = Path(__file__).resolve().parents[1]
SAMPLE_RATE = 24000
BRITISH = {"female_uk": "bf_emma", "male_uk": "bm_george"}
AMERICAN = {"female_us": "af_heart", "male_us": "am_michael"}
CAST = {**BRITISH, **AMERICAN}
PLACE_NAMES = {"Holborn": "hˈoʊbən", "Edinburgh": "ˈɛdɪnbəɹə"}
BREEZE_CAST = ROOT / "scripts" / "voix-breeze" / "distribution.json"


def finish(waveform, threshold=0.002):
    """Trim, level and pad one take so every engine fits the same pack."""
    waveform = np.asarray(waveform, dtype=np.float32).reshape(-1)
    active = np.flatnonzero(np.abs(waveform) > threshold)
    if len(active) < 240 or not np.isfinite(waveform).all():
        raise ValueError("Empty recording")
    first = max(0, active[0] - 480)
    last = min(len(waveform), active[-1] + 960)
    wave = waveform[first:last].copy()
    rms = np.sqrt(np.mean(wave ** 2))
    wave *= min(0.105 / rms, 0.79 / np.abs(wave).max())
    ramp = min(144, len(wave) // 2)
    wave[:ramp] *= np.linspace(0, 1, ramp)
    wave[-ramp:] *= np.linspace(1, 0, ramp)
    return np.pad(wave, (960, 1920)).astype("<f4")


def render(engine, tokenizer, voices, text, voice, speed):
    language = "en-gb" if voice.startswith("b") else "en-us"
    phonemes = tokenizer.phonemize(text.strip(), language)
    # London station and Scottish city names keep their local pronunciation.
    for spelling, local_ipa in PLACE_NAMES.items():
        if spelling in text:
            phonemes = phonemes.replace(tokenizer.phonemize(spelling, language), local_ipa)
    tokens = tokenizer.tokenize(phonemes)
    if not 0 < len(tokens) < len(voices[voice]):
        raise ValueError(f"Line outside model context: {text}")
    waveform = engine.run(["waveform"], {
        "input_ids": np.array([[0, *tokens, 0]], dtype=np.int64),
        "style": voices[voice][len(tokens)],
        "speed": np.array([speed], dtype=np.float32),
    })[0].reshape(-1)
    try:
        return finish(waveform)
    except ValueError as error:
        raise ValueError(f"Empty recording: {text}") from error


class BreezeVoices:
    """Breeze TTS 2 loaded once; voices designed on first use, then cloned line by line."""

    def __init__(self, model_dir, code_dir, cast_file, seed):
        os.environ.setdefault("MIOPEN_FIND_MODE", "FAST")  # ROCm: avoid long kernel searches
        os.environ.setdefault("MIOPEN_LOG_LEVEL", "1")
        os.environ.setdefault("HF_HUB_OFFLINE", "1")
        os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
        sys.path.insert(0, str(code_dir))
        from breeze_infer.runtime import (load_runtime, resolve_device, set_all_seeds,
                                          update_generation_config_for_breeze)
        from breeze_infer.templates import get_template, prepare_inputs, select_template_name
        from models.fast_streaming import FastBreezeStreamingRuntime, FastStreamingConfig

        self.cast_file = cast_file
        self.cast = json.loads(cast_file.read_text("utf-8"))
        self.seed = seed
        self._seeds, self._prepare = set_all_seeds, prepare_inputs
        self._template = lambda request: get_template(select_template_name(request))
        self.tokenizer, self.model, self.codec = load_runtime(
            model_dir, device=resolve_device(), attn_implementation="eager")
        update_generation_config_for_breeze(self.model)
        self.runtime = FastBreezeStreamingRuntime(self.model, self.codec, FastStreamingConfig(
            max_new_tokens=1500, max_seq_len=2048, fast_all=False, repetition_penalty=1.1),
            tokenizer=self.tokenizer)
        if self.runtime.sample_rate != SAMPLE_RATE:
            raise ValueError(f"Unexpected Breeze sample rate: {self.runtime.sample_rate}")

    def _generate(self, request, cfg, seed):
        self._seeds(seed)
        inputs = self._prepare(self.tokenizer, self.codec, self.model, [request], self._template(request),
                               guidance_scale=cfg, guidance_scale_ref=None, guidance_scale_ins=None)
        chunks = [chunk.audio for chunk in
                  self.runtime.iter_audio_chunks(inputs, request_id=request["id"], seed=seed)]
        return np.concatenate(chunks).astype(np.float32).reshape(-1)

    def voice_file(self, name):
        voice = self.cast["voix"][name]
        path = self.cast_file.with_name(f"{name}.wav")
        if not path.exists():
            import soundfile as sf
            casting_seed = voice.get("audition", {}).get("graine", self.seed)
            audio = self._generate({"id": f"casting-{name}", "text": voice["casting"], "speaker": "S0",
                                    "instruction": voice["description"]}, 4.0, casting_seed)
            sf.write(path, audio, SAMPLE_RATE, subtype="PCM_16")
            print(f"voice designed: {name}", flush=True)
        return path, voice["casting"]

    def role(self, speaker, profile):
        roles = self.cast["roles"]
        for key in (f"{speaker}|{profile}", speaker, profile):
            if key in roles:
                return roles[key]
        raise KeyError(f"No Breeze voice for {speaker} ({profile})")

    def speak(self, text, voice, slow=False):
        """slow: slower, carefully articulated take for pronunciation practice (« Prononcer » buttons, dictation)."""
        text = text.strip()
        if text[-1] not in ".!?":
            text += "."  # a bare word reads more naturally as a short sentence
        reference, transcript = self.voice_file(voice)
        words = len(text.split())
        request = {"id": voice, "text": text, "speaker": "S0", "ref_audio_path": str(reference), "ref_text": transcript}
        if slow:
            request["instruction"] = self.cast["consigne_lente"]
        # A runaway take (babbling past the text) is far longer than the words allow.
        longest = (2.5 + 1.1 * words) if slow else (1.6 + 0.75 * words)
        for attempt in range(4):
            audio = self._generate(request, 4.0 if slow else 1.0, self.seed + attempt)
            if 0.25 < len(audio) / SAMPLE_RATE < longest:
                return finish(audio, threshold=0.004)
            print(f"retake ({len(audio) / SAMPLE_RATE:.1f} s): {text}", flush=True)
        raise ValueError(f"No usable Breeze take: {text}")


def encode(destination, audio):
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_suffix(".tmp.mp3")
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SAMPLE_RATE),
        "-ac", "1", "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "64k",
        "-write_xing", "1", str(temporary),
    ], input=audio.astype("<f4").tobytes(), check=True)
    temporary.replace(destination)


def dialogue(record, speak_line):
    parts = []
    starts = []
    elapsed = 0
    for i, line in enumerate(record["lines"]):
        if i:
            pause = np.zeros(round(0.29 * SAMPLE_RATE), dtype="<f4")
            parts.append(pause)
            elapsed += len(pause)
        starts.append(round(elapsed / SAMPLE_RATE, 3))
        audio = speak_line(line)
        parts.append(audio)
        elapsed += len(audio)
    return np.concatenate(parts), starts


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--model-dir", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=ROOT / "public" / "audio")
    parser.add_argument("--engine", choices=["kokoro", "breeze"], default="kokoro")
    parser.add_argument("--breeze-code", type=Path, help="Breeze TTS inference code (breeze-tts repository)")
    parser.add_argument("--breeze-cast", type=Path, default=BREEZE_CAST,
                        help="casting JSON, next to the selected reference WAVs; defaults to scripts/voix-breeze/distribution.json")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--only", nargs="+", metavar="ID",
                        help="regenerate only these words or messages; the others must already be in --output")
    parser.add_argument("--part", choices=["games", "library", "all"], default="games",
                        help="games: Spell Strike and Echo Signal; library: the words of the other games' listen buttons")
    parser.add_argument("--sample", type=int, metavar="N",
                        help="library: record only N entries drawn at random (fixed by --seed), for a listening test")
    parser.add_argument("--resume", action="store_true",
                        help="keep the words and messages already in --output and record only the missing ones")
    parser.add_argument("--files", nargs="+", metavar="PATH",
                        help="record again only these files, relative to --output (e.g. mots/lent/friend.mp3); "
                             "@list.txt reads them from a file")
    parser.add_argument("--samples-only", action="store_true")
    parser.add_argument("--accent", choices=["british", "american"], default="american")
    opts = parser.parse_args()
    text = subprocess.check_output(["node", "scripts/audit-audio-coverage.cjs", "--json"], cwd=ROOT)
    scripts = json.loads(text[text.index(b"{"):])

    if opts.engine == "breeze":
        if opts.samples_only or opts.accent != "american":
            parser.error("--engine breeze uses the American cast of scripts/voix-breeze/distribution.json")
        if not opts.breeze_code:
            parser.error("--engine breeze requires --breeze-code")
        breeze = BreezeVoices(opts.model_dir, opts.breeze_code, opts.breeze_cast, opts.seed)
        dictation = breeze.cast["dictee"]

        def speak_word(script, _speed, slow=False):
            return breeze.speak(script, dictation, slow)

        def speak_line(line):
            return breeze.speak(line["text"], breeze.role(line["speaker"], line.get("voiceProfile", "female_us")))
    else:
        import onnxruntime as ort
        from kokoro_onnx.tokenizer import Tokenizer

        settings = ort.SessionOptions()
        settings.intra_op_num_threads = 4
        settings.inter_op_num_threads = 1
        settings.add_session_config_entry("session.intra_op.allow_spinning", "0")
        engine = ort.InferenceSession(str(opts.model_dir / "kokoro-v1.0.onnx"), settings,
                                      providers=["CPUExecutionProvider"])
        tokenizer = Tokenizer()
        with np.load(opts.model_dir / "voices-v1.0.bin") as archive:
            voices = {voice: archive[voice] for voice in CAST.values()}

        def render_line(text, voice, speed):
            return render(engine, tokenizer, voices, text, voice, speed)

        if opts.samples_only:
            word = next(item for item in scripts["spellStrike"] if item["id"] == "wednesday")
            cafe = next(item for item in scripts["echoSignal"] if item["id"] == "l1-cafe-order")
            for label, female, male in [("britannique", "bf_emma", "bm_george"),
                                        ("americain", "af_heart", "am_michael")]:
                pair = {"male_uk": male, "male_us": male, "female_uk": female, "female_us": female}
                scene, _ = dialogue(cafe, lambda line: render_line(
                    line["text"], pair[line.get("voiceProfile", "female_us")], 0.97))
                pieces = [render_line(word["text"], female, 0.96),
                          np.zeros(8400), render_line(word["contextSentence"], female, 0.98),
                          np.zeros(16800), scene]
                encode(opts.output / f"essai-{label}.mp3", np.concatenate(pieces))
            return

        cast = CAST if opts.accent == "american" else {**CAST, "female_us": "bf_emma", "male_us": "bm_george"}

        def speak_word(script, speed, slow=False):
            return render_line(script, cast["female_us"], speed - 0.1 if slow else speed)

        def speak_line(line):
            return render_line(line["text"], cast[line.get("voiceProfile", "female_us")], 0.97)

    # --files lists output paths to record again (for example the takes rejected by the transcription check).
    listed = []
    for item in opts.files or []:  # « @liste.txt » reads one path per line
        listed += Path(item[1:]).read_text("utf-8").split() if item.startswith("@") else [item]
    redo = {Path(f).as_posix().removeprefix("./") for f in listed}
    if redo:
        opts.part = "all"

    def todo(relative, *also_done):
        """Whether to record output/relative now, given --files, --resume and the files already there."""
        if redo:
            return relative in redo
        paths = [opts.output / relative, *also_done]
        return not (opts.resume and all(p.exists() and p.stat().st_size > 0 for p in paths))

    if opts.part in ("library", "all"):
        library = scripts["wordLibrary"]
        if opts.sample:
            import random
            library = random.Random(opts.seed).sample(library, min(opts.sample, len(library)))
        folder = opts.output / "mots"
        for i, entry in enumerate(library, 1):
            if todo(f"mots/{entry['slug']}.mp3"):
                encode(folder / f"{entry['slug']}.mp3", speak_word(entry["text"], 0.95))
            if entry.get("slow") and todo(f"mots/lent/{entry['slug']}.mp3"):
                encode(folder / "lent" / f"{entry['slug']}.mp3", speak_word(entry["text"], 0.95, slow=True))
            if i % 100 == 0:
                print(f"{i}/{len(library)} library entries", flush=True)
        # The site reads this list to know which words have a recording, without probing for 404s.
        normal = [e for e in scripts["wordLibrary"] if (folder / f"{e['slug']}.mp3").exists()]
        slow = [e for e in scripts["wordLibrary"] if e.get("slow") and (folder / "lent" / f"{e['slug']}.mp3").exists()]
        stamp = hashlib.sha256()
        for sub, entries in (("", normal), ("lent/", slow)):
            for e in entries:
                data = (folder / sub / (e['slug'] + '.mp3')).read_bytes()
                stamp.update(f"{sub}{e['slug']}:{len(data)};".encode())
                stamp.update(data)
        index = {"revision": stamp.hexdigest()[:12], "normal": [e["slug"] for e in normal], "lent": [e["slug"] for e in slow]}
        (folder / "index.json").write_text(json.dumps(index, separators=(",", ":")) + "\n", "utf-8")
        print(f"library: {len(normal)}/{len(scripts['wordLibrary'])} recorded, {len(slow)} slow", flush=True)
        if opts.part == "library":
            return

    manifest_file = opts.output / "recordings.json"
    # Line starts are saved after each message so that an interrupted run can resume.
    progress_file = opts.output / "dialogue-starts.json"
    previous = {}
    if (opts.only or opts.resume or redo) and manifest_file.exists():
        previous = json.loads(manifest_file.read_text("utf-8"))
    if progress_file.exists() and (opts.resume or redo or opts.only):
        previous.setdefault("dialogues", {}).update(json.loads(progress_file.read_text("utf-8")))
    wanted = set(opts.only or [])
    known = {item["id"] for item in scripts["spellStrike"]} | {item["id"] for item in scripts["echoSignal"]}
    if wanted - known:
        parser.error("unknown ids: " + ", ".join(sorted(wanted - known)))

    for i, word in enumerate(scripts["spellStrike"], 1):
        if wanted and word["id"] not in wanted:
            continue
        # The dictated word is the slow, articulated take; its example sentence is read normally.
        for name, script, speed, slow in [(word["id"], word["text"], 0.95, True),
                                          (word["id"] + "-sentence", word["contextSentence"], 0.98, False)]:
            if todo(f"spell-strike/{name}.mp3"):
                encode(opts.output / "spell-strike" / f"{name}.mp3", speak_word(script, speed, slow=slow))
        if i % 25 == 0 or wanted:
            print(f"{i} words and example sentences ({word['id']})", flush=True)
    starts_by_id = dict(previous.get("dialogues", {}))
    for i, scenario in enumerate(scripts["echoSignal"], 1):
        if wanted and scenario["id"] not in wanted:
            continue
        relative = f"echo-signal/{scenario['id']}.mp3"
        if redo and relative not in redo:
            continue
        # Resuming keeps a message only if its line starts were saved with it.
        if not redo and opts.resume and scenario["id"] in starts_by_id and (opts.output / relative).exists():
            continue
        audio, starts = dialogue(scenario, speak_line)
        encode(opts.output / "echo-signal" / (scenario["id"] + ".mp3"), audio)
        starts_by_id[scenario["id"]] = starts
        progress_file.write_text(json.dumps(starts_by_id, ensure_ascii=False), "utf-8")
        if i % 10 == 0 or wanted:
            print(f"{i} dialogues ({scenario['id']})", flush=True)

    expected = [opts.output / "spell-strike" / f"{name}.mp3" for w in scripts["spellStrike"]
                for name in (w["id"], w["id"] + "-sentence")]
    expected += [opts.output / "echo-signal" / (s["id"] + ".mp3") for s in scripts["echoSignal"]]
    if (opts.only or redo) and not all(f.exists() for f in expected):
        print("partial pack: recordings.json not written", flush=True)
        return
    # The revision covers every file in the order checked by audit-audio-coverage.cjs.
    digest = hashlib.sha256()
    for word in scripts["spellStrike"]:
        for name in (word["id"], word["id"] + "-sentence"):
            digest.update((opts.output / "spell-strike" / f"{name}.mp3").read_bytes())
    for scenario in scripts["echoSignal"]:
        digest.update((opts.output / "echo-signal" / (scenario["id"] + ".mp3")).read_bytes())
    missing = [s["id"] for s in scripts["echoSignal"] if s["id"] not in starts_by_id]
    if missing:
        raise SystemExit("Missing line starts for: " + ", ".join(missing))
    manifest = {
        "revision": digest.hexdigest()[:12], "sourceDigest": scripts["sourceDigest"], "accent": opts.accent,
        "engine": "breeze-tts-2" if opts.engine == "breeze" else "kokoro-82m-v1.0",
        "words": [w["id"] for w in scripts["spellStrike"]],
        "sentences": [w["id"] for w in scripts["spellStrike"]],
        "dialogues": {s["id"]: starts_by_id[s["id"]] for s in scripts["echoSignal"]},
    }
    temp = manifest_file.with_suffix(".tmp")
    temp.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", "utf-8")
    temp.replace(manifest_file)
    print(f"revision {manifest['revision']}", flush=True)


if __name__ == "__main__":
    main()
    if sys.platform == "win32" and "torch" in sys.modules:
        # On Windows the ROCm runtime can hang interpreter shutdown once the files are written.
        import ctypes
        kernel32 = ctypes.windll.kernel32
        kernel32.GetCurrentProcess.restype = ctypes.c_void_p
        kernel32.TerminateProcess.argtypes = [ctypes.c_void_p, ctypes.c_uint]
        sys.stdout.flush()
        kernel32.TerminateProcess(kernel32.GetCurrentProcess(), 0)
