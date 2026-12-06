#!/bin/bash
# Pilote une machine Google Colab depuis le petit Linux du poste (WSL « eq-colab »).
#
#   wsl -d eq-colab -u eq -- bash /mnt/d/Englishquest/englishquest/prototypes/personnages-3d/outils/colab/machine.sh <action> [...]
#
#   ouvrir [cartes...]     demande une machine « eq3d », en essayant les cartes dans l'ordre (défaut : A100 L4 G4 H100)
#   etat                   machines ouvertes, crédit restant et consommation à l'heure
#   fermer                 rend la machine : plus rien n'est consommé, et tout ce qui était dessus est perdu
#   envoyer <fichier> [destination]      copie un fichier du poste vers /content de la machine
#   prendre <fichier distant> <fichier>  rapporte un fichier de la machine
#   faire <script.sh>      envoie un script et le lance en arrière-plan ; son journal est /content/journal-<nom>.txt
#   journal <nom> [lignes] dernières lignes du journal d'un script lancé par « faire »
#   dire '<commande>'      lance une commande courte sur la machine et affiche sa sortie
#   jeton [fichier]        dépose le jeton Hugging Face du poste sur la machine et vérifie l'accès à DINOv3
#
# Une machine ouverte consomme des unités de calcul tant qu'elle n'est pas fermée : toujours finir par « fermer ».
set -u
C="$HOME/.local/bin/colab"
S=eq3d
export COLUMNS=160

dire() {
    # Passe par le noyau Python de la machine : une seule ligne de shell, sortie affichée telle quelle.
    printf '%s\n' "import subprocess, sys" \
        "r = subprocess.run($(python3 -c 'import sys, json; print(json.dumps(sys.argv[1]))' "$1"), shell=True, capture_output=True, text=True, errors='replace', executable='/bin/bash')" \
        "sys.stdout.write(r.stdout[-${2:-6000}:]); sys.stdout.write(r.stderr[-2000:])" \
        "print('[code %d]' % r.returncode)" | "$C" exec -s "$S" --timeout "${3:-120}"
}

case "${1:-}" in
ouvrir)
    shift
    for carte in "${@:-A100 L4 G4 H100}"; do
        for c in $carte; do
            echo "== $c"
            timeout 420 "$C" new -s "$S" --gpu "$c" > /tmp/ouvrir.log 2>&1
            tail -2 /tmp/ouvrir.log | cut -c1-200
            if grep -q READY /tmp/ouvrir.log; then echo "OUVERTE $c"; exit 0; fi
        done
    done
    echo "AUCUNE CARTE LIBRE"; exit 1 ;;
etat)
    timeout 60 "$C" sessions 2>&1 | head -6
    timeout 60 "$C" usage 2>&1 | tail -3 ;;
fermer)
    timeout 120 "$C" stop -s "$S" 2>&1 | tail -2
    timeout 60 "$C" usage 2>&1 | tail -3 ;;
envoyer)
    timeout 900 "$C" upload -s "$S" "$2" "${3:-/content/$(basename "$2")}" 2>&1 | tail -2 ;;
prendre)
    timeout 1800 "$C" download -s "$S" "$2" "$3" 2>&1 | tail -2 ;;
faire)
    nom="$(basename "$2" .sh)"
    timeout 300 "$C" upload -s "$S" "$2" "/content/$nom.sh" 2>&1 | tail -1
    # Une commande simple, entrées et sorties détachées : sinon l'appel attend la fin du script.
    dire "setsid nohup bash /content/$nom.sh ${*:3} > /content/journal-$nom.txt 2>&1 < /dev/null & echo lancé" ;;
journal)
    dire "tail -n ${3:-25} /content/journal-$2.txt | cut -c1-300" 9000 ;;
dire)
    dire "$2" "${3:-6000}" "${4:-120}" ;;
jeton)
    # Dépose sur la machine le jeton Hugging Face du poste, sans jamais l'afficher, puis vérifie l'accès à DINOv3.
    f="${2:-/mnt/d/Englishquest/englishquest/output/outils-locaux/hf-token.txt}"
    umask 077
    sed '1s/^\xef\xbb\xbf//' "$f" | tr -d '\r\n \t' > /tmp/jeton-hf
    [ -s /tmp/jeton-hf ] || { echo "JETON VIDE"; rm -f /tmp/jeton-hf; exit 1; }
    dire "mkdir -p /root/.cache/huggingface" > /dev/null
    timeout 120 "$C" upload -s "$S" /tmp/jeton-hf /root/.cache/huggingface/token 2>&1 | sed 's/Uploaded.*/jeton déposé sur la machine/' | tail -1
    rm -f /tmp/jeton-hf
    dire "python -c \"from huggingface_hub import hf_hub_download, snapshot_download; hf_hub_download('facebook/dinov3-vitl16-pretrain-lvd1689m', 'config.json'); snapshot_download('facebook/dinov3-vitl16-pretrain-lvd1689m', allow_patterns=['*.json', '*.safetensors']); print('DINOV3 ACCESSIBLE')\" 2>&1 | tail -1 | cut -c1-240" 3000 300 ;;
*)
    sed -n '2,16p' "$0" ;;
esac
