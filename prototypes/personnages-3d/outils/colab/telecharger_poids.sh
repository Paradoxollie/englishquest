#!/bin/bash
# Télécharge sur la machine Colab les poids de TRELLIS.2 (16 Go, libres d'accès) pendant que le reste s'installe.
#   machine.sh faire telecharger_poids.sh      puis      machine.sh journal telecharger_poids
# Si un jeton Hugging Face est déjà sur la machine, vérifie aussi l'accès à DINOv3 (réservé par Meta).
cd /content
pip install -q huggingface_hub hf_transfer 2>&1 | tail -1
export HF_HUB_ENABLE_HF_TRANSFER=1
python - <<'EOF'
import time
from huggingface_hub import hf_hub_download, snapshot_download

t = time.time()
snapshot_download("microsoft/TRELLIS.2-4B")
for suffixe in ("json", "safetensors"):
    hf_hub_download("microsoft/TRELLIS-image-large", "ckpts/ss_dec_conv3d_16l8_fp16." + suffixe)
print("POIDS PRETS en %.0f s" % (time.time() - t), flush=True)
try:
    hf_hub_download("facebook/dinov3-vitl16-pretrain-lvd1689m", "config.json")
    snapshot_download("facebook/dinov3-vitl16-pretrain-lvd1689m", allow_patterns=["*.json", "*.safetensors"])
    print("DINOV3 ACCESSIBLE")
except Exception as e:
    print("DINOV3 REFUSE :", type(e).__name__, str(e)[:200])
EOF
du -sh ~/.cache/huggingface/hub 2>/dev/null
