"""Prepare the PC recordings used by Mind the Track and verify their provenance."""
import argparse
import hashlib
import importlib.util
import io
import json
import os
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
AUDIO = HERE / "audio"
INDEX = AUDIO / "takes.json"
CACHE = Path(os.environ.get("EQ_KOKORO_DIR", r"D:\Caches\EnglishQuest-audio"))
ENGINE = "fishaudio-drama-3"
VOICES = ('australie_f', 'australie_m', 'ca_toronto_m', 'ca_vancouver_f', 'conteuse_uk', 'dictee_uk_f', 'dictee_uk_m', 'ecosse_f', 'ecosse_m', 'gare_femme_uk', 'gare_grave_uk', 'gare_homme_uk', 'ie_conteur_m', 'ie_jeune_m', 'in_jeune_f', 'irlande_f', 'jeune_uk_f', 'jeune_uk_m', 'ke_podcast_f', 'nz_jeune_m', 'nz_radio_f', 'prof_uk', 'prof_us_f', 'prof_us_m', 'uk_liverpool_f', 'uk_newcastle_m', 'uk_radio_m', 'uk_senior_f', 'us_east_f', 'us_east_m', 'us_senior_f', 'us_senior_m', 'us_south_f', 'us_south_m', 'us_west_m', 'za_guide_m', 'za_jeune_f')
# Same public catalogues and archive assignment as scripts/game-audio-packs.cjs.
PACKS = {"public/audio/mots": ("voice-packs", "mots", 12),
         "public/essais/beat-and-speak/audio": ("soundcaster-voices", "audio", 8)}
os.environ.setdefault("HF_HUB_OFFLINE", "1")


def load_script(name, filename):
    spec = importlib.util.spec_from_file_location(name, filename)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def sha(data):
    return hashlib.sha256(data).hexdigest()


def approved_master(master):
    path = Path(master)
    pack, folder, count = PACKS[path.parent.as_posix()]
    member = f"{folder}/{path.name}"
    bucket = int(sha(member.encode())[:8], 16) % count
    name = f"{folder}-{bucket:02}.tar.gz"
    directory = ROOT / "media" / pack
    index = json.loads((directory / "index.json").read_text(encoding="utf-8"))
    data = (directory / name).read_bytes()
    if sha(data) != index[name]["sha256"]:
        raise ValueError(f"{name}: approved archive checksum mismatch")
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
        return archive.extractfile(member).read()


def duration(path):
    import numpy as np
    info = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
                                    "stream=codec_name,channels,sample_rate", "-of", "json", str(path)])
    streams = json.loads(info)["streams"]
    if not streams or (streams[0]["codec_name"], streams[0]["channels"], streams[0]["sample_rate"]) != ("mp3", 1, "24000"):
        raise ValueError(f"{path.name}: expected a mono 24 kHz MP3")
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-xerror", "-i", str(path), "-f", "f32le", "-"])
    wave = np.frombuffer(raw, dtype="<f4")
    if not (0.18 * 24000 < len(wave) < 12 * 24000 and np.isfinite(wave).all() and np.max(np.abs(wave)) > 0.025):
        raise ValueError(f"{path.name}: invalid signal or unexpected duration")
    return round(len(wave) / 24000, 3)


def local_recorder():
    import numpy as np
    import onnxruntime as ort
    from kokoro_onnx.tokenizer import Tokenizer
    gen = load_script("quest_game_voice", ROOT / "scripts/generate-game-audio.py")
    studio = load_script("soundcaster_voice", ROOT / "prototypes/beat-and-speak/generate-voices.py")
    settings = ort.SessionOptions()
    settings.intra_op_num_threads = 2
    settings.inter_op_num_threads = 1
    engine = ort.InferenceSession(str(CACHE / (ENGINE + ".onnx")), settings, providers=["CPUExecutionProvider"])
    with np.load(CACHE / "voices-v1.0.bin") as archive:
        voices = {name: archive[name] for name in VOICES}
    tokenizer = Tokenizer()

    def record(clip, path):
        wave = gen.render(engine, tokenizer, voices, clip["text"], clip["voice"], 0.95)
        studio.encode_mp3(path, studio.finish_wave(np, wave))
    return record


def prepare(check):
    from filelock import FileLock
    clips = json.loads((HERE / "audio-manifest.json").read_text(encoding="utf-8"))["clips"]
    AUDIO.mkdir(exist_ok=True)
    work = ROOT / "output/mind-the-track"
    work.mkdir(parents=True, exist_ok=True)
    with FileLock(str(work / "prepare-audio.lock")), tempfile.TemporaryDirectory(dir=work) as scratch:
        takes = json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else {}
        record = None
        imported = recorded = kept = 0
        for clip in clips:
            ident = clip["id"]
            dest = AUDIO / (ident + ".mp3")
            take = takes.get(ident, {})
            master = clip.get("master")
            wanted = {"source": master or ENGINE, "text": clip["text"]}
            reference = None
            if master:
                if "voice" in clip:
                    raise ValueError(f"{ident}: choose one reference or local voice")
                reference = approved_master(master)
            else:
                if clip.get("voice") not in VOICES:
                    raise ValueError(f"{ident}: missing local voice")
                wanted["voice"] = clip["voice"]
            matches = (all(take.get(k) == v for k, v in wanted.items()) and dest.is_file()
                       and sha(dest.read_bytes()) == take.get("sha256")
                       and (reference is None or sha(reference) == take["sha256"]))
            if matches and isinstance(take.get("duration"), (int, float)) and 0.18 < take["duration"] < 12:
                if not check or duration(dest) == take["duration"]:
                    kept += 1
                    continue
            if check:
                raise ValueError(f"{ident}: source, recording or decoded duration differs")
            stage = Path(scratch) / dest.name
            if reference is not None:
                stage.write_bytes(reference)
                imported += 1
            else:
                if record is None:
                    record = local_recorder()
                record(clip, stage)
                recorded += 1
            takes[ident] = {**wanted, "duration": duration(stage), "sha256": sha(stage.read_bytes())}
            index_tmp = Path(scratch) / "takes.json"
            index_tmp.write_text(json.dumps(takes, indent=2, ensure_ascii=False, sort_keys=True) + "\n", encoding="utf-8")
            stage.replace(dest)
            index_tmp.replace(INDEX)
        print(f"{len(clips)} recordings: {imported} from reference packs, {recorded} recorded locally, {kept} verified.", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--kokoro", action="store_true", help=argparse.SUPPRESS)
    args = parser.parse_args()
    if not args.check and importlib.util.find_spec("kokoro_onnx") is None:
        python = CACHE / "venv/Scripts/python.exe"
        if not python.exists() or python.resolve() == Path(sys.executable).resolve():
            raise SystemExit("Run with the English Quest audio environment.")
        subprocess.run([str(python), "-B", "-X", "utf8", str(Path(__file__))], check=True)
    else:
        prepare(args.check)
