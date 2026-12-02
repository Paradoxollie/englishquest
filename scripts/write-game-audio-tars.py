"""Write sorted, reproducible USTAR archives for game-audio-packs.cjs."""
import gzip
import io
import json
import sys
import tarfile
from pathlib import Path

audio, stage = map(Path, sys.argv[1:])
for shard in json.load(sys.stdin):
    with (stage / shard["name"]).open("wb") as target:
        with gzip.GzipFile(filename="", fileobj=target, mode="wb", mtime=0, compresslevel=6) as compressed:
            with tarfile.open(fileobj=compressed, mode="w|", format=tarfile.USTAR_FORMAT) as archive:
                for name in shard["files"]:
                    data = (audio / name).read_bytes()
                    info = tarfile.TarInfo(name)
                    info.mode = 0o644
                    info.size = len(data)
                    archive.addfile(info, io.BytesIO(data))
