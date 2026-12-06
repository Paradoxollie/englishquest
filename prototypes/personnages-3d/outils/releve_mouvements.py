"""Relève les mouvements d'un personnage 3D vus de profil, pour les reporter sur une marionnette dessinée.

    blender -b --python prototypes/personnages-3d/outils/releve_mouvements.py -- sam sortie.json

Le personnage est reconstruit en mémoire, puis, pour chaque mouvement et chaque image, la tête et la queue
de chaque os sont projetées sur le plan de profil (x vers l'avant du personnage, y vers le haut, en mètres).
`repos` donne la pose de construction.
"""
import importlib
import json
import pathlib
import sys

ICI = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ICI))

import bpy  # noqa: E402

nom, sortie = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)

import atelier as A  # noqa: E402

h = importlib.import_module("persos." + nom.replace("-", "_")).construire(ICI.parents[1] / "output" / "personnages-3d" / nom)
h.assembler()
h.animer()
scene = bpy.context.scene


def profil(v):
    return [round(-v.y, 5), round(v.z, 5)]


releve = {"repos": {b.name: profil(b.head_local) + profil(b.tail_local) for b in h.arm.data.bones}, "mouvements": {}}
for mouvement, (images, action, creneau) in h.actions.items():
    A.jouer(h.arm, action, creneau)
    liste = []
    for i in range(images):
        scene.frame_set(i + 1)
        bpy.context.view_layer.update()
        liste.append({pb.name: profil(pb.head) + profil(pb.tail) for pb in h.arm.pose.bones})
    releve["mouvements"][mouvement] = liste
    print("MOUVEMENT", mouvement, len(liste))
with open(sortie, "w", encoding="utf-8") as f:
    json.dump(releve, f)
print("TERMINE releve")
