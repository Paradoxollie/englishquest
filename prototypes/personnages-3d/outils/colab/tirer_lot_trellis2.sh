#!/bin/bash
cd /content
export ATTN_BACKEND=xformers
python /content/generer_lot_trellis2.py "$@" 2>&1 | grep -v -i -E 'warn|^\s*$'
ls -la /content/sorties
echo "TIRAGE LOT FINI"
