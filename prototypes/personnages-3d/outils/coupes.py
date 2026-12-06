"""Mesure une statuette générée par tranches horizontales, pour poser le squelette sans le lire à l'œil.

    blender -b --python prototypes/personnages-3d/outils/coupes.py -- <modele.glb> [hauteur] [z1 z2 ...]

Le modèle est placé comme dans `genere.importer` (mêmes axes que la planche de `reperes.py` : x positif à la
gauche du personnage, y négatif vers l'avant). Pour chaque hauteur, les sommets du côté gauche sont groupés
en morceaux séparés (jambe, bras, cape, tronc) ; chaque ligne donne le milieu et l'étendue du morceau en x et
en y. Sans hauteurs données, une tranche tous les 5 cm.
"""
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import genere  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
entree = os.path.abspath(args[0])
hauteur = float(args[1]) if len(args) > 1 else 1.70
niveaux = [float(a) for a in args[2:]] or [round(0.05 * i, 2) for i in range(1, int(hauteur / 0.05) + 1)]

bpy.ops.wm.read_factory_settings(use_empty=True)
obj = genere.importer(entree, hauteur)
co = np.array([v.co[:] for v in obj.data.vertices])
print("BOITE", co.min(axis=0).round(3), co.max(axis=0).round(3))
PAS = 0.012
for z in niveaux:
    tranche = co[(np.abs(co[:, 2] - z) < 0.008) & (co[:, 0] > -0.02)]
    if len(tranche) < 8:
        print("z %.2f : rien" % z)
        continue
    cases = {}
    for p in tranche:
        cases.setdefault((int(np.floor(p[0] / PAS)), int(np.floor(p[1] / PAS))), []).append(p)
    vues, morceaux = set(), []
    for depart in cases:
        if depart in vues:
            continue
        pile, groupe = [depart], []
        vues.add(depart)
        while pile:
            c = pile.pop()
            groupe.extend(cases[c])
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    v = (c[0] + dx, c[1] + dy)
                    if v in cases and v not in vues:
                        vues.add(v)
                        pile.append(v)
        g = np.array(groupe)
        if len(g) >= 12:
            morceaux.append(g)
    morceaux.sort(key=lambda g: g[:, 0].mean())
    texte = " | ".join("x %+.3f (%+.2f à %+.2f)  y %+.3f (%+.2f à %+.2f)" % (
        (g[:, 0].min() + g[:, 0].max()) / 2, g[:, 0].min(), g[:, 0].max(),
        (g[:, 1].min() + g[:, 1].max()) / 2, g[:, 1].min(), g[:, 1].max()) for g in morceaux)
    print("z %.2f : %s" % (z, texte))
