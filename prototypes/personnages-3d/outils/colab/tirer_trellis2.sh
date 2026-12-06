#!/bin/bash
# Tire une ou plusieurs statuettes sur la machine Colab. À lancer SUR la machine :
#   machine.sh faire tirer_trellis2.sh <dessin.png> <prefixe> <type> <graine> [graine...]
# Les fichiers sortent dans /content/sorties/<prefixe>-<type>-g<graine>.glb ; la dernière ligne du journal est TIRAGE FINI.
cd /content
mkdir -p sorties
dessin="$1"; prefixe="$2"; genre="$3"; shift 3
export ATTN_BACKEND=xformers
for graine in "$@"; do
    echo "=== $prefixe $genre graine $graine"
    python /content/generer_trellis2.py "/content/$dessin" "/content/sorties/$prefixe-$genre-g$graine.glb" "$graine" "$genre" 2>&1 | grep -v -i -E 'warn|^\s*$' | tail -30
done
ls -la /content/sorties | cut -c20-120
echo "TIRAGE FINI"
