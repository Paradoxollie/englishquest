"""Vérifie sur la machine Colab que le module d'attention choisi fonctionne avec ce PyTorch et cette carte."""
import os
import sys

os.environ.setdefault("ATTN_BACKEND", "xformers")
sys.path.insert(0, "/content/TRELLIS.2")
import torch

print("torch", torch.__version__, "| carte", torch.cuda.get_device_name(0))
import xformers
import xformers.ops as xops

print("xformers", xformers.__version__)
q = torch.randn(1, 700, 8, 64, device="cuda", dtype=torch.float16)
masque = xops.fmha.BlockDiagonalMask.from_seqlens([300, 400], [300, 400])
sortie = xops.memory_efficient_attention(q, q, q, masque)
print("attention à longueurs variables :", tuple(sortie.shape), sortie.dtype, "fini" if torch.isfinite(sortie).all() else "NON FINI")
from trellis2.modules import attention as dense
from trellis2.modules.sparse import config as clairseme

print("dense :", getattr(dense.config, "BACKEND", "?"), "| clairsemée :", clairseme.ATTN, "| convolution :", getattr(clairseme, "CONV", "?"))
from trellis2.pipelines import Trellis2ImageTo3DPipeline  # noqa: F401
import o_voxel  # noqa: F401

print("IMPORTS TRELLIS2 OK")
