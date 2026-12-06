"""Fabrique un personnage : construction, mouvements, rendus, fichier Blender et GLB.

    blender -b --python prototypes/personnages-3d/fabriquer.py -- <personnage> [etape] [EEVEE|CYCLES]

Le personnage est décrit dans `persos/<personnage>.py` par une fonction `construire(sortie)`.
Les étapes sont décrites dans `production.py` ; par défaut « tout ».
Les sorties vont dans `output/personnages-3d/<personnage>/`.
"""
import importlib
import pathlib
import sys

ICI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

import bpy  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if not args:
    raise SystemExit("Indiquer le personnage : fabriquer.py -- sam [etape]")
NOM = args[0]
ETAPE = args[1] if len(args) > 1 else "tout"
MOTEUR = args[2] if len(args) > 2 else "EEVEE"
SORTIE = ICI.parents[1] / "output" / "personnages-3d" / NOM

bpy.ops.wm.read_factory_settings(use_empty=True)

import production  # noqa: E402

fiche = importlib.import_module("persos." + NOM.replace("-", "_"))
personnage = fiche.construire(SORTIE)
personnage.assembler()
production.produire(personnage, ETAPE, MOTEUR)
