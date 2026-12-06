"""Fabrique un héros v3 à partir d'une statuette générée (sans cape) :
    blender -b --python prototypes/personnages-3d/fabriquer_v3.py -- <personnage> [etape] [argile]

Étapes :
  argile-vues  rend les 4 vues argile (face, dos, droite, gauche) sur le maillage v3 retopologisé
  modele       tour et portrait en pose de construction
  gros-plans   7 vues rapprochées de contrôle
  poses        planche de contrôle des 4 mouvements
  tout         tout + fichier Blender + GLB v3 (`PeintBD`)
  glb          fichier Blender + GLB v3 seulement
"""
import importlib
import pathlib
import sys

ICI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

import bpy  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if not args:
    raise SystemExit("Indiquer le personnage : fabriquer_v3.py -- sam-v3 [etape] [argile]")
NOM = args[0]
ETAPE = args[1] if len(args) > 1 else "tout"
SORTIE = ICI.parents[1] / "output" / "personnages-3d" / "generes" / NOM

bpy.ops.wm.read_factory_settings(use_empty=True)

import atelier as A  # noqa: E402
import genere_v3 as G3  # noqa: E402
import production  # noqa: E402

fiche = importlib.import_module("generes." + NOM.replace("-", "_"))

if ETAPE == "argile-vues":
    fiche.rendre_argiles()
    raise SystemExit(0)

if ETAPE == "reperes":
    import numpy as np
    obj, _ = G3.importer_v3(fiche.MODELE, **fiche.REGLAGES_MAILLAGE)
    co = np.array([v.co[:] for v in obj.data.vertices], dtype=np.float32)
    print("BOITE_V3", co.min(axis=0).round(3), co.max(axis=0).round(3))
    PAS = 0.012
    for z in [round(0.05 * i, 2) for i in range(1, 35)]:
        tranche = co[(np.abs(co[:, 2] - z) < 0.009) & (co[:, 0] > -0.02)]
        if len(tranche) < 6:
            continue
        cases = {}
        for p in tranche:
            cases.setdefault((int(np.floor(p[0] / PAS)), int(np.floor(p[1] / PAS))), []).append(p)
        vues_c, morceaux = set(), []
        for depart in cases:
            if depart in vues_c:
                continue
            pile, groupe = [depart], []
            vues_c.add(depart)
            while pile:
                c = pile.pop()
                groupe.extend(cases[c])
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        v = (c[0] + dx, c[1] + dy)
                        if v in cases and v not in vues_c:
                            vues_c.add(v)
                            pile.append(v)
            g = np.array(groupe)
            if len(g) >= 8:
                morceaux.append(g)
        morceaux.sort(key=lambda g: g[:, 0].mean())
        txt = " | ".join("x %+.3f (%+.2f..%+.2f) y %+.3f (%+.2f..%+.2f)" % (
            (g[:, 0].min() + g[:, 0].max()) / 2, g[:, 0].min(), g[:, 0].max(),
            (g[:, 1].min() + g[:, 1].max()) / 2, g[:, 1].min(), g[:, 1].max()) for g in morceaux)
        print("z %.2f : %s" % (z, txt))
    raise SystemExit(0)

personnage = fiche.construire(SORTIE, peint="argile" not in args)
personnage.assembler()

if ETAPE == "gros-plans":
    personnage._finaliser_maillage_et_contour()
    if hasattr(personnage, "gros_plans"):
        personnage.gros_plans()
        print("TERMINE", personnage.fichier, ETAPE)
        raise SystemExit(0)
    st = production.Studio(personnage, "EEVEE")
    k = personnage.k
    z_tete, poignet = personnage.J["tete"].z, personnage.J["poignet"]
    plans = [
        (0, (0, 0, z_tete), 0.50),
        (38, (0, 0, z_tete), 0.50),
        (90, (0, 0, z_tete), 0.50),
        (-28, (0, 0, personnage.zt(0.75)), 0.72),
        (180, (0, 0, personnage.zt(0.2)), 1.05),
        (128, (0, 0, personnage.zt(0.2)), 1.05),
        (-20, (poignet.x, poignet.y, poignet.z - 0.10 * k), 0.50),
    ]
    chemins = []
    for i, (angle, centre, champ) in enumerate(plans):
        A.viser(st.cam, angle, centre, champ, (540, 540), elevation=2)
        chemin = SORTIE / "gros-plans" / ("plan-%d.png" % i)
        A.rendre(chemin)
        chemins.append(chemin)
    A.planche(chemins, len(plans), SORTIE / (personnage.fichier + "-gros-plans.png"))
    print("TERMINE", personnage.fichier, ETAPE)
    raise SystemExit(0)

# Production complète avec exporteur GLB v3 (`PeintBD` préservé !)
st = production.Studio(personnage, "EEVEE")
if ETAPE == "modele":
    personnage._finaliser_maillage_et_contour()
    st.tour()
    st.portrait()
    print("TRIANGLES", personnage.triangles())
    raise SystemExit(0)

personnage.animer()
images_repos, action_repos, creneau_repos = personnage.actions["repos"]


def au_repos():
    A.jouer(personnage.arm, action_repos, creneau_repos)
    st.scene.frame_set(1)


if ETAPE == "poses":
    vues = (
        st.film("course", (0, 3, 6, 9, 12, 15, 18, 21), dossier="controle")
        + st.film("saut", (0, 6, 12, 18, 23), dossier="controle")
        + st.film("glissade", (0, 9), dossier="controle")
        + st.film("repos", (0,), angle=30, dossier="controle")
    )
    A.planche(vues, 8, personnage.sortie / (personnage.fichier + "-poses.png"))
    print("TERMINE", personnage.fichier, ETAPE)
    raise SystemExit(0)

if ETAPE in ("fiche", "tout"):
    au_repos()
    st.tour()
    st.portrait()
    st.grandes_vues()

if ETAPE == "tout":
    for nom, colonnes in (("course", 8), ("saut", 8), ("glissade", 6)):
        vues = st.film(nom, range(personnage.actions[nom][0]))
        A.planche(vues, colonnes, personnage.sortie / ("%s-%s.png" % (personnage.fichier, nom)))
        A.planche(vues, colonnes, personnage.sortie / ("%s-%s-jeu.png" % (personnage.fichier, nom)), fond=None)
    st.film("course", range(60), angle=lambda k: 90 + k * 6, taille=(420, 420),
            champ=st.haut + 1.05 * personnage.k, centre=(0, 0.10 * personnage.k, 0.98 * personnage.k),
            dossier="tour-complet", elevation=6)

if ETAPE in ("tout", "glb"):
    for image in personnage.images.values():
        image.pack()
    au_repos()
    st.scene.frame_start, st.scene.frame_end = 1, images_repos
    st.scene.render.fps = 30
    bpy.ops.wm.save_as_mainfile(filepath=str(personnage.sortie / (personnage.nom + ".blend")), compress=True)
    G3.exporter_glb_v3(
        personnage.sortie / (personnage.fichier + ".glb"),
        personnage.arm, personnage.corps, personnage.coque, personnage.actions,
        personnage.images.get("peint"),
    )

print("TRIANGLES", personnage.triangles(), "COQUE", len(personnage.coque.data.polygons))
print("TERMINE", personnage.fichier, ETAPE)
