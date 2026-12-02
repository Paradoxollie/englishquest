from pathlib import Path
import difflib
import hashlib
import importlib.util
import json
import re
import subprocess
import os
import imageio_ffmpeg
import espeakng_loader
import numpy as np
import onnxruntime as ort
import soundfile as sf
from faster_whisper import WhisperModel
from kokoro_onnx.tokenizer import Tokenizer

root = Path.cwd()
work = Path("build/course-media")
tools = work / "bin"
tools.mkdir(parents=True,exist_ok=True)
(tools/"ffmpeg").symlink_to(imageio_ffmpeg.get_ffmpeg_exe())
os.environ["PATH"] = str(tools.resolve())+os.pathsep+os.environ.get("PATH","")
os.environ["PHONEMIZER_ESPEAK_LIBRARY"] = str(espeakng_loader.get_library_path())

source = root / "scripts/generate-game-audio.py"
spec = importlib.util.spec_from_file_location("game_audio", source)
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)
voices_by_role = {
    "Maya": "af_heart", "Sam": "am_michael", "Guide": "bm_george",
    "Documentaliste": "bf_emma", "Organisation": "bf_emma", "Bénévole": "bm_george",
    "Créatrice": "af_bella", "Visiteuse": "bf_isabella", "Placier": "bm_george",
}
settings = ort.SessionOptions()
settings.intra_op_num_threads = 3
settings.inter_op_num_threads = 1
session = ort.InferenceSession(str(work / "kokoro-v1.0.onnx"), settings, providers=["CPUExecutionProvider"])
class VoiceSession:
    def __init__(self, session):
        self.session = session
        self.token_key = next(p.name for p in session.get_inputs() if p.name in {"input_ids","tokens"})
        self.wave_key = session.get_outputs()[0].name
    def run(self, _outputs, inputs):
        inputs[self.token_key] = inputs.pop("input_ids")
        return self.session.run([self.wave_key],inputs)
engine = VoiceSession(session)
print("Voice model inputs", [(x.name,x.shape) for x in session.get_inputs()],flush=True)
tokenizer = Tokenizer()
with np.load(work / "voices-v1.0.bin") as archive:
    voices = {name: archive[name] for name in set(voices_by_role.values())}
whisper = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=3)
words = dict(zip("200 40 30 20 10 9 8 5 4 3 2 1".split(), "two_hundred forty thirty twenty ten nine eight five four three two one".split()))
def tokens(text):
    text = text.lower().replace("’","'").replace("'","").replace("didnt used to","didnt use to")
    for old,new in (("recognize","recognise"),("theater","theatre"),("weekday","week day"),("timetable","time table"),("rooftop","roof top")):
        text = text.replace(old,new)
    text = re.sub(r"\d+",lambda m:words.get(m[0],m[0]).replace("_"," "),text)
    return re.findall(r"[a-z]+",text)
def transcribe(x):
    samples = np.interp(np.arange(round(x.size * 16000 / gen.SAMPLE_RATE)) * gen.SAMPLE_RATE / 16000, np.arange(x.size), x).astype(np.float32)
    return " ".join(s.text.strip() for s in whisper.transcribe(samples, language="en", beam_size=5, condition_on_previous_text=False, temperature=0)[0])
scenes = json.loads((root / "lib/courses/listening-recordings.json").read_text())
assert len(scenes) == 35
scenes = {k:v for k,v in scenes.items() if k == '52'}
seen = set()
changes = []
count = 0
for n, scene in scenes.items():
    rate = .92 if int(n)<=20 else .97 if int(n)<=40 else 1.0
    def render(line):
        voice = voices_by_role[line["speaker"]]
        expected = line["text"]
        best = None
        for speed in [rate,rate*.94,rate*1.04]:
            x = gen.render(engine,tokenizer,voices,expected,voice,speed)
            x = (np.clip(x,-1,.99996)*32768).astype("<i2").astype(np.float32)/32768
            heard = transcribe(x)
            predicted,observed = tokens(expected),tokens(heard)
            ratio = difflib.SequenceMatcher(None,predicted,observed).ratio()
            if best is None or ratio > best[0]:
                best = (ratio,x,heard)
            if ratio == 1: break
        if best[0] < 1:
            changes.append({"course":int(n),"expected":expected,"heard":best[2],"score":round(best[0],3)})
        return best[1]
    audio,_ = gen.dialogue(scene,render)
    destination = work / "final" / f"mission-{int(n):02}.mp3"
    gen.encode(destination,audio)
    decoded,sr = sf.read(destination,dtype="float32")
    assert sr==24000 and decoded.ndim==1 and np.isfinite(decoded).all() and np.sqrt(np.mean(decoded**2))>.009
    digest = hashlib.sha256(destination.read_bytes()).hexdigest()
    assert digest not in seen
    seen.add(digest)
    count += len(scene["lines"])
    print("Decoded",n,round(len(decoded)/sr,1),flush=True)
assert count == 2 and len(seen)==1
print("QA_RECORDINGS "+json.dumps({"new":len(seen),"lines":count,"differences":changes},ensure_ascii=False),flush=True)
