"""Fabrique une marionnette dessinée : découpe du dessin, squelette, mouvements, fichier Blender et GLB.

    blender -b --python prototypes/personnages-3d/fabriquer_marionnette.py -- <héros> [étape]

Le héros est décrit dans `marionnettes/<héros>.py`. Étapes :
  decoupe  seulement la découpe, avec deux images de contrôle (pièces en couleurs, pièces repeintes)
  poses    la planche des mouvements et la vue de biais
  glb      le fichier Blender et le fichier de jeu
  tout     tout ce qui précède, plus la planche complète de la course (par défaut)
Les mouvements viennent de `outils/releve_mouvements.py`. Sorties : `output/personnages-3d/marionnettes/<héros>/`.
"""
import importlib
import pathlib
import sys

ICI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

import bpy  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if not args:
    raise SystemExit("Indiquer le héros : fabriquer_marionnette.py -- sam [etape]")
NOM = args[0]
ETAPE = args[1] if len(args) > 1 else "tout"
RACINE = ICI.parents[1]
SORTIE = RACINE / "output" / "personnages-3d" / "marionnettes" / NOM

bpy.ops.wm.read_factory_settings(use_empty=True)

fiche = importlib.import_module("marionnettes." + NOM.replace("-", "_"))
fiche.construire(SORTIE, RACINE).produire(ETAPE)
