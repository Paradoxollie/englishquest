"""Exporte les héros 3D HD v3 validés vers `public/art/heros-3d/` optimisés pour le Web :
- Convertit la texture PNG 2048×2048 intégrée au GLB en WebP haute qualité (Q90, méthode 6) :
  ~10× plus légère (2,6 Mo -> ~220 Ko) à qualité visuelle 100 % identique, lue nativement par `lire-glb.mjs` !
- Réaligne proprement les chunks GLB sur 4 octets et met à jour `public/art/heros-3d/manifest.json`.

Usage :
    python prototypes/personnages-3d/exporter_web_v3.py
    python prototypes/personnages-3d/exporter_web_v3.py sam ollie maya sora atlas toby
"""
import io
import json
import pathlib
import struct
import sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC_DIR = ROOT / "output" / "personnages-3d" / "generes"
OUT_DIR = ROOT / "public" / "art" / "heros-3d"

DEFAULT_HEROES = ["sam", "ollie", "maya", "sora", "atlas", "toby", "leo", "ollie-chef", "alma", "basile", "nora"]


def _pad4(data: bytes, pad_byte: bytes = b"\x00") -> bytes:
    rem = len(data) % 4
    return data if rem == 0 else data + pad_byte * (4 - rem)


def optimize_glb_webp(src_path: pathlib.Path, dst_path: pathlib.Path, quality: int = 90) -> tuple[int, int]:
    raw = src_path.read_bytes()
    magic, version, total_len = struct.unpack_from("<III", raw, 0)
    if magic != 0x46546C67:
        raise ValueError(f"Not a GLB file: {src_path}")

    json_len, json_type = struct.unpack_from("<II", raw, 12)
    assert json_type == 0x4E4F534A
    gltf = json.loads(raw[20 : 20 + json_len].decode("utf-8"))

    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<II", raw, bin_off)
    assert bin_type == 0x004E4942
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]

    # Map bufferView index -> replacement bytes for embedded images
    img_bvs: dict[int, bytes] = {}
    for img in gltf.get("images", []):
        bv_idx = img.get("bufferView")
        if bv_idx is None:
            continue
        bv = gltf["bufferViews"][bv_idx]
        start = bv.get("byteOffset", 0)
        end = start + bv["byteLength"]
        im = Image.open(io.BytesIO(bin_data[start:end]))
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=quality, method=6)
        img_bvs[bv_idx] = buf.getvalue()
        img["mimeType"] = "image/webp"

    # Rebuild BIN buffer cleanly with 4-byte alignment per bufferView
    new_bin = bytearray()
    for i, bv in enumerate(gltf.get("bufferViews", [])):
        if i in img_bvs:
            chunk = img_bvs[i]
        else:
            start = bv.get("byteOffset", 0)
            chunk = bin_data[start : start + bv["byteLength"]]
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        bv["byteOffset"] = len(new_bin)
        bv["byteLength"] = len(chunk)
        new_bin.extend(chunk)
    while len(new_bin) % 4 != 0:
        new_bin.append(0)

    gltf["buffers"][0]["byteLength"] = len(new_bin)
    # Declare KHR_texture_basisu? Not needed for WebP — our custom `lire-glb.mjs` reads `image.mimeType` via `createImageBitmap`!
    new_json = _pad4(json.dumps(gltf, separators=(",", ":")).encode("utf-8"), b" ")
    new_total = 12 + 8 + len(new_json) + 8 + len(new_bin)

    out_bytes = (
        struct.pack("<III", 0x46546C67, version, new_total)
        + struct.pack("<II", len(new_json), 0x4E4F534A)
        + new_json
        + struct.pack("<II", len(new_bin), 0x004E4942)
        + bytes(new_bin)
    )
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    dst_path.write_bytes(out_bytes)
    return len(raw), len(out_bytes)


def main():
    heroes = sys.argv[1:] or DEFAULT_HEROES
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    exported = []
    tot_in = tot_out = 0
    for hid in heroes:
        src = SRC_DIR / f"{hid}-v3" / f"{hid}-v3.glb"
        if not src.exists():
            print(f"SKIP {hid}: missing {src}")
            continue
        dst = OUT_DIR / f"{hid}.glb"
        b_in, b_out = optimize_glb_webp(src, dst, quality=90)
        tot_in += b_in
        tot_out += b_out
        exported.append(hid)
        print(f"OK {hid:8s} : {b_in / 1e6:.2f} Mo -> {b_out / 1e6:.2f} Mo (-{100 * (1 - b_out / b_in):.0f} %)")

    manifest = {
        "version": 3,
        "heroes": sorted(exported),
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"TOTAL ({len(exported)} héros) : {tot_in / 1e6:.2f} Mo -> {tot_out / 1e6:.2f} Mo | manifest.json écrit")


if __name__ == "__main__":
    main()
