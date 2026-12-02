from concurrent.futures import ThreadPoolExecutor
from hashlib import md5
from html.parser import HTMLParser
from pathlib import Path
import urllib.request, json, time
base="https://englishquest-omega.vercel.app"
meta=json.loads(Path("scripts/tests/public-media-list.json").read_text())
known={r["path"].replace("public/","/",1):r for r in meta["assets"]}
tracks=meta["lessons"]
class Lesson(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=set();self.stamps=set();self.clips=[];self.quiz=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a:self.ids.add(a["id"])
        if "data-course-art" in a:self.stamps.add(a["data-course-art"])
        if a.get("data-testid")=="quiz":self.quiz=True
        if tag=="audio":self.clips.append(a["src"].split("?")[0])
def fetch(path):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(base+path,headers={"User-Agent":"EnglishQuest-classroom-course-check"}),timeout=25) as f:
                assert f.status==200,path
                return f.headers.get_content_type(),f.read()
        except Exception:
            if attempt==2:raise
            time.sleep(1+attempt)
def page(n):
    path="/cours/"+str(n);mt,raw=fetch(path);assert mt=="text/html",path
    text=raw.decode();p=Lesson();p.feed(text)
    assert p.stamps=={str(n)} and p.quiz and {"section-le-journal-du-lycee","ecoute","entrainement"}<=p.ids,path
    assert "Lire sans son" in text and "Comparer avec deux modèles" in text and "Lire la transcription anglaise" in text,path
    assert p.clips==tracks[str(n)],(n,p.clips)
    return p.clips
def asset(path):
    mt,data=fetch(path);art=path.endswith(".webp");digest=md5(data).hexdigest()
    assert mt==("image/webp" if art else "audio/mpeg") and len(data)>1000,path
    assert (data[:4]==b"RIFF" and data[8:12]==b"WEBP") if art else (data[:3]==b"ID3" or data[0]==255),path
    if path in known:assert len(data)==known[path]["size"] and digest==known[path]["md5"],path
    return path,digest
with ThreadPoolExecutor(max_workers=4) as pool:
    recordings=[x for lesson in pool.map(page,range(1,71)) for x in lesson]
    assert len(recordings)==len(set(recordings))==73
    art=[p for p in known if p.endswith(".webp")]
    got=dict(pool.map(asset,recordings+art))
assert len(art)==15 and len(set(got[p] for p in recordings))==73
for path in ["/tous-les-cours","/tous-les-cours/parcours"]:
    _,data=fetch(path);s=data.decode();p=Lesson();p.feed(s);assert len(p.stamps)==70,path
    if path.endswith("parcours"):assert all("/art/parcours/chapitre-"+str(i)+".webp" in s for i in range(1,8))
print("PASS PUBLIC MEDIA: 70 complete lesson responses, both navigation pages, 73 different MP3 byte streams, 15 correct WebP images and 50 matching published asset checksums.")
