"""Fabrique un héros à partir d'une statuette générée : squelette, mouvements, rendus, fichier Blender et GLB.

    blender -b --python prototypes/personnages-3d/fabriquer_genere.py -- <personnage> [etape] [argile]

Le personnage est décrit dans `generes/<personnage>.py`. Les étapes sont celles de `production.py`
(modele, fiche, poses, tout, glb), plus `gros-plans` : sept vues rapprochées de contrôle. `argile` : sans les dessins, en gris, pour juger la forme et les
mouvements seuls. Les sorties vont dans `output/personnages-3d/generes/<personnage>/`.
"""
import importlib
import pathlib
import sys

ICI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

import bpy  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if not args:
    raise SystemExit("Indiquer le personnage : fabriquer_genere.py -- sam [etape] [argile]")
NOM = args[0]
ETAPE = args[1] if len(args) > 1 else "tout"
SORTIE = ICI.parents[1] / "output" / "personnages-3d" / "generes" / NOM

bpy.ops.wm.read_factory_settings(use_empty=True)

import production  # noqa: E402

fiche = importlib.import_module("generes." + NOM.replace("-", "_"))
personnage = fiche.construire(SORTIE, peint="argile" not in args)
personnage.assembler()
if ETAPE == "gros-plans":
    # Vues rapprochées au repos de construction : tête de face, de trois quarts et de profil, torse, dos, main.
    import atelier as A  # noqa: E402
    st = production.Studio(personnage, "EEVEE")
    k = personnage.k
    z_tete, poignet = personnage.J["tete"].z, personnage.J["poignet"]
    plans = [(0, (0, 0, z_tete), 0.52), (40, (0, 0, z_tete), 0.52), (90, (0, 0, z_tete), 0.52),
             (-30, (0, 0, personnage.zt(0.75)), 0.70), (180, (0, 0, personnage.zt(0.2)), 1.05),
             (125, (0, 0, personnage.zt(0.2)), 1.05), (-20, (poignet.x, poignet.y, poignet.z - 0.10 * k), 0.52)]
    chemins = []
    for i, (angle, centre, champ) in enumerate(plans):
        A.viser(st.cam, angle, centre, champ, (520, 520), elevation=2)
        chemin = SORTIE / "gros-plans" / ("plan-%d.png" % i)
        A.rendre(chemin)
        chemins.append(chemin)
    A.planche(chemins, len(plans), SORTIE / (personnage.fichier + "-gros-plans.png"))
    print("TERMINE", personnage.fichier, ETAPE)
else:
    production.produire(personnage, ETAPE, "EEVEE")
