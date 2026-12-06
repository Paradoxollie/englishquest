#!/bin/bash
# Prépare d'un coup une machine Colab pour tirer des statuettes avec TRELLIS.2 (une quinzaine de minutes) :
# ouvre la machine, installe TRELLIS.2, charge ses poids, dépose le jeton Hugging Face et envoie le script de tirage.
#
#   wsl -d eq-colab -u eq -- bash /mnt/d/Englishquest/englishquest/prototypes/personnages-3d/outils/colab/preparer.sh [cartes...]
#
# La dernière ligne dit MACHINE PRETE ou ce qui a manqué. Penser à « machine.sh fermer » une fois les statuettes rapportées.
ICI="$(dirname "$(readlink -f "$0")")"
M="bash $ICI/machine.sh"

attendre() {  # attendre <nom du journal> <motif de fin> <essais de 20 s>
    local n=0 r=""
    while [ "$n" -lt "$3" ]; do
        sleep 20
        r="$($M dire "tail -n 6 /content/journal-$1.txt | cut -c1-200" 2000 60 2>&1)"
        echo "$r" | grep -q -E "$2" && break
        n=$((n + 1))
    done
    echo "$r" | grep -v '^\[code' | tail -n 4
    echo "$r" | grep -q -E "$2"
}

$M etat | grep -q "\[eq3d\]" || $M ouvrir "${@:-L4 A100 G4}" || exit 1
$M faire "$ICI/installer_trellis2.sh" | tail -1
attendre installer_trellis2 "INSTALLATION (FINIE|ECHOUEE)" 60 || { echo "INSTALLATION TROP LONGUE"; exit 1; }
$M dire "grep -c 'INSTALLATION FINIE' /content/journal-installer_trellis2.txt" 200 60 | grep -q '^1' || { echo "INSTALLATION ECHOUEE"; exit 1; }
$M faire "$ICI/telecharger_poids.sh" | tail -1
attendre telecharger_poids "POIDS PRETS|Error|Traceback" 45 || { echo "POIDS NON CHARGES"; exit 1; }
$M jeton | tail -2
$M envoyer "$ICI/generer_trellis2.py" | tail -1
$M envoyer "$ICI/tirer_trellis2.sh" | tail -1
$M etat | tail -3
echo "MACHINE PRETE"
