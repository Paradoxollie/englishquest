"""Tire une statuette d'un dessin détouré avec TRELLIS.2. À lancer SUR la machine Colab, après installer_trellis2.sh :

    python /content/generer_trellis2.py <dessin.png> <sortie.glb> [graine] [type] [triangles]

dessin : image RGBA déjà détourée (fond transparent) ; le détourage intégré, qui charge un modèle réservé,
n'est alors pas utilisé. type : 512, 1024, 1024_cascade (défaut) ou 1536_cascade. La statuette sort avec
sa peinture d'origine, dont l'atelier ne se sert pas : seule la forme compte, les dessins la repeignent.
C'est une coquille creuse à double paroi : `genere.refermer` en refait un volume plein sur le poste.
TRELLIS.2 charge aussi DINOv3 de Meta, réservé sur Hugging Face : le jeton d'un compte qui y a accès doit
être dans ~/.cache/huggingface/token sur la machine (machine.sh envoyer <jeton> /root/.cache/huggingface/token).
"""
import os
import sys
import time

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
    """Remplace le détourage intégré (RMBG-2.0, réservé et non commercial) : le dessin arrive déjà détouré."""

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

# Dans les versions récentes de transformers, les couches de DINOv3 sont rangées dans model.model ;
# TRELLIS.2 les cherche encore dans model.layer. (Correctif du 5 décembre 2026, transformers 5.24.)
from transformers import DINOv3ViTModel  # noqa: E402

if not hasattr(DINOv3ViTModel, "layer"):
    DINOv3ViTModel.layer = property(lambda self: getattr(self.model, "layer", None) or self.model.layers)

dessin, sortie = sys.argv[1], sys.argv[2]
graine = int(sys.argv[3]) if len(sys.argv) > 3 else 42
genre = sys.argv[4] if len(sys.argv) > 4 else "1024_cascade"
triangles = int(sys.argv[5]) if len(sys.argv) > 5 else 400000

t0 = time.time()
pipeline = Trellis2ImageTo3DPipeline.from_pretrained("microsoft/TRELLIS.2-4B")
pipeline.cuda()
print("modèle chargé en %.0f s" % (time.time() - t0), flush=True)

image = Image.open(dessin)
t0 = time.time()
mesh = pipeline.run(image, seed=graine, pipeline_type=genre)[0]
print("forme tirée en %.0f s : %d sommets, %d faces" % (time.time() - t0, len(mesh.vertices), len(mesh.faces)), flush=True)
mesh.simplify(16777216)
glb = o_voxel.postprocess.to_glb(
    vertices=mesh.vertices, faces=mesh.faces, attr_volume=mesh.attrs, coords=mesh.coords,
    attr_layout=mesh.layout, voxel_size=mesh.voxel_size, aabb=[[-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]],
    decimation_target=triangles, texture_size=2048, remesh=True, remesh_band=1, remesh_project=0, verbose=True)
glb.export(sortie, extension_webp=False)
print("STATUETTE", sortie, os.path.getsize(sortie), "octets", "| mémoire carte max %.1f Go" % (torch.cuda.max_memory_allocated() / 1e9))
