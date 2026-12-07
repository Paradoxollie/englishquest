"""Tire un lot de statuettes TRELLIS.2 en ne chargeant le modèle qu'une seule fois en VRAM.
Protège CHAQUE personnage (inférence ET o_voxel.postprocess.to_glb) par repli automatique en 1024_cascade."""
import gc
import os
import sys
import time
import traceback

os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"
try:
    import flash_attn  # noqa: F401
except Exception:
    os.environ.setdefault("ATTN_BACKEND", "xformers")
sys.path.insert(0, "/content/TRELLIS.2")

from PIL import Image  # noqa: E402
import torch  # noqa: E402
from trellis2.pipelines import Trellis2ImageTo3DPipeline, rembg as detourage  # noqa: E402
import o_voxel  # noqa: E402


class SansDetourage:
    def __init__(self, *a, **k):
        pass
    def to(self, *a, **k):
        return self
    def cpu(self):
        return self
    def cuda(self):
        return self
    def __call__(self, image):
        raise RuntimeError("Le dessin doit être une image RGBA déjà détourée.")


detourage.BiRefNet = SansDetourage
from transformers import DINOv3ViTModel  # noqa: E402
if not hasattr(DINOv3ViTModel, "layer"):
    DINOv3ViTModel.layer = property(lambda self: getattr(self.model, "layer", None) or self.model.layers)

items = sys.argv[1:]
if not items:
    raise SystemExit("Usage: generer_lot_trellis2.py nom:genre:graine ...")

os.makedirs("/content/sorties", exist_ok=True)
t0 = time.time()
pipeline = Trellis2ImageTo3DPipeline.from_pretrained("microsoft/TRELLIS.2-4B")
pipeline.cuda()
print("MODELE CHARGE en %.0f s" % (time.time() - t0), flush=True)


def generer_un(nom, genre, graine):
    dessin = f"/content/{nom}-face.png"
    sortie = f"/content/sorties/{nom}-trellis2.glb"
    image = Image.open(dessin)
    t1 = time.time()
    mesh = pipeline.run(image, seed=graine, pipeline_type=genre)[0]
    print("forme tirée (%s, %s) en %.0f s : %d sommets, %d faces" % (nom, genre, time.time() - t1, len(mesh.vertices), len(mesh.faces)), flush=True)
    # Si le maillage brut dépasse 16M faces sur L4, `simplify` OOM -> mieux vaut replier en 1024_cascade !
    if len(mesh.faces) > 16000000 and genre == "1536_cascade":
        del mesh
        gc.collect()
        torch.cuda.empty_cache()
        raise RuntimeError("Maillage > 16M faces en 1536_cascade -> repli 1024_cascade")
    mesh.simplify(16777216)
    glb = o_voxel.postprocess.to_glb(
        vertices=mesh.vertices, faces=mesh.faces, attr_volume=mesh.attrs, coords=mesh.coords,
        attr_layout=mesh.layout, voxel_size=mesh.voxel_size, aabb=[[-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]],
        decimation_target=400000, texture_size=2048, remesh=True, remesh_band=1, remesh_project=0, verbose=False)
    glb.export(sortie, extension_webp=False)
    print(f"STATUETTE {nom} {os.path.getsize(sortie)} octets | VRAM max {torch.cuda.max_memory_allocated()/1e9:.1f} Go", flush=True)
    del mesh, glb
    gc.collect()
    torch.cuda.empty_cache()


for spec in items:
    nom, genre, graine_s = spec.split(":")
    graine = int(graine_s)
    print(f"=== DEBUT {nom} ({genre}, g{graine}) ===", flush=True)
    try:
        generer_un(nom, genre, graine)
    except Exception as exc:
        print(f"REPLI {nom} ({genre} -> 1024_cascade) : {exc}", flush=True)
        gc.collect()
        torch.cuda.empty_cache()
        try:
            generer_un(nom, "1024_cascade", graine)
        except Exception as exc2:
            print(f"ECHEC {nom} : {exc2}", flush=True)
            traceback.print_exc()
            gc.collect()
            torch.cuda.empty_cache()

print("LOT TRELLIS2 TERMINE", flush=True)
