#!/bin/bash
# Installe TRELLIS.2 (Microsoft, licence MIT) sur la machine Colab. À lancer SUR la machine :
#   machine.sh faire installer_trellis2.sh      puis      machine.sh journal installer_trellis2
# Sans conda : tout va dans le Python de Colab, avec le PyTorch déjà présent. Les extensions compilées
# (CuMesh, FlexGEMM, o-voxel, nvdiffrast) prennent une dizaine de minutes. La dernière ligne du journal
# dit INSTALLATION FINIE ou INSTALLATION ECHOUEE, avec les étapes en défaut.
cd /content
echo "=== machine"
python --version
python -c "import torch, torchvision; print('torch', torch.__version__, 'cuda', torch.version.cuda, 'torchvision', torchvision.__version__)"
nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
(which nvcc && nvcc --version | tail -1) || echo "pas de nvcc"
df -h /content | tail -1
export CUDA_HOME=${CUDA_HOME:-/usr/local/cuda}
export MAX_JOBS=$(nproc)
rate=""

etape() {  # etape <nom> <commande...>
    local nom="$1"; shift
    echo "=== $nom"
    if "$@" > "/content/etape-$nom.txt" 2>&1; then echo "ok $nom"; else echo "ECHEC $nom"; grep -i -E -A4 'error[: ]|fatal' "/content/etape-$nom.txt" | cut -c1-400 | head -40; rate="$rate $nom"; fi
}

[ -d TRELLIS.2 ] || git clone -q -b main https://github.com/microsoft/TRELLIS.2.git --recursive
cd TRELLIS.2
git log -1 --format='TRELLIS.2 %h %cd' --date=short

etape base pip install -q imageio imageio-ffmpeg tqdm easydict opencv-python-headless ninja trimesh transformers pandas lpips zstandard kornia timm huggingface_hub plyfile hf_transfer
etape utils3d pip install -q "git+https://github.com/EasternJournalist/utils3d.git@9a4eb15e4021b67b12c460c7057d642626897ec8"
mkdir -p /tmp/extensions
# Le PyTorch récent de Colab exige C++20 ; les extensions demandent encore C++17 dans leur setup.py.
CPP20=0
grep -q "C++20 or later" "$(python -c 'import torch, os; print(os.path.dirname(torch.__file__))')/include/ATen/ATen.h" 2>/dev/null && CPP20=1
echo "C++20 exigé par PyTorch : $CPP20"
norme() {  # norme <dossier> : passe le dossier d'une extension en C++20 si PyTorch l'exige
    [ "$CPP20" = 1 ] && grep -rl --include=setup.py --include=CMakeLists.txt -e 'c++17' "$1" | xargs -r sed -i 's/c++17/c++20/g'
    return 0
}
[ -d /tmp/extensions/nvdiffrast ] || git clone -q -b v0.4.0 https://github.com/NVlabs/nvdiffrast.git /tmp/extensions/nvdiffrast
etape nvdiffrast pip install -q /tmp/extensions/nvdiffrast --no-build-isolation
[ -d /tmp/extensions/CuMesh ] || git clone -q https://github.com/JeffreyXiang/CuMesh.git /tmp/extensions/CuMesh --recursive
norme /tmp/extensions/CuMesh
etape cumesh pip install /tmp/extensions/CuMesh --no-build-isolation --no-deps
[ -d /tmp/extensions/FlexGEMM ] || git clone -q https://github.com/JeffreyXiang/FlexGEMM.git /tmp/extensions/FlexGEMM --recursive
norme /tmp/extensions/FlexGEMM
etape flexgemm pip install /tmp/extensions/FlexGEMM --no-build-isolation --no-deps
rm -rf /tmp/extensions/o-voxel && cp -r o-voxel /tmp/extensions/o-voxel
norme /tmp/extensions/o-voxel
grep -n -A12 'dependencies' /tmp/extensions/o-voxel/pyproject.toml | head -16
etape ovoxel pip install /tmp/extensions/o-voxel --no-build-isolation --no-deps
# L'attention : flash-attn s'il existe déjà compilé pour ce PyTorch, sinon xformers (ATTN_BACKEND=xformers).
# xformers récent s'appuie sur le paquet mslk, à prendre dans l'index de PyTorch pour la même version de CUDA.
CU=$(python -c 'import torch; print("cu" + torch.version.cuda.replace(".", ""))')
etape attention bash -c "pip install -q flash-attn --only-binary :all: || (pip install -q xformers --no-deps && pip install -q -U mslk --index-url https://download.pytorch.org/whl/$CU)"

echo "=== contrôle des modules"
python - <<'EOF'
import importlib
for nom in ("torch", "cumesh", "flex_gemm", "o_voxel", "nvdiffrast.torch", "utils3d", "flash_attn", "xformers", "transformers"):
    try:
        importlib.import_module(nom)
        print("  ok   ", nom)
    except Exception as e:
        print("  ABSENT", nom, "->", type(e).__name__, str(e)[:120])
EOF
if [ -z "$rate" ]; then echo "INSTALLATION FINIE"; else echo "INSTALLATION ECHOUEE :$rate"; fi
