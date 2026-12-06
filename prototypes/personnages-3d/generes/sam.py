"""Sam, le héros de départ : statuette tirée par TRELLIS.2 (licence MIT) d'un dessin de ChatGPT en volume,
puis repeinte avec quatre dessins de ChatGPT faits sur cette statuette, dans le style du site.

Les sources sont dans output/personnages-3d/generes/sam/v2 : `sam-volume-face.png` (le dessin de départ),
`sam-trellis2.glb` (la statuette), `sam-<vue>-argile.png` (les vues grises) et `sam-<vue>.png` (les coloriages).
Les repères viennent de `outils/coupes.py`, dans le repère avancé de 9,5 cm : la cape pend jusqu'aux cuisses
et fausse le centrage automatique. TRELLIS.2 rend une coquille creuse à double paroi, qui ne se laisse ni
alléger ni lester : elle est refaite en volume plein par cubes de 3 mm (`refaire`, `joint`).
"""
import pathlib

from genere import Genere

SOURCES = pathlib.Path(__file__).resolve().parents[3] / "output" / "personnages-3d" / "generes" / "sam" / "v2"

REPERES = {"crane": 1.60, "menton": 1.27,
           "epaule": (0.150, 0.040, 1.130), "coude": (0.232, 0.045, 0.970), "poignet": (0.335, 0.023, 0.810),
           "hanche": (0.075, 0.000, 0.800), "genou": (0.106, 0.025, 0.470), "cheville": (0.140, 0.050, 0.120),
           "orteil": (0.165, -0.130, 0.035)}


def construire(sortie, peint=True):
    vues = {0: SOURCES / "sam-face.png", 180: SOURCES / "sam-dos.png", 90: SOURCES / "sam-droite.png",
            -90: SOURCES / "sam-gauche.png"} if peint else None
    h = Genere("Sam", sortie, SOURCES / "sam-trellis2.glb", REPERES, hauteur=1.70, avance=0.095, refaire=0.003, joint=0.002, vues=vues,
               aplat={},
               cape={"haut": 1.12, "bas": 0.61, "recul": (0.125, 0.220), "genre": "cape"},
               coupe=1.00, nuque=(1.26, 1.30), devant_tete=0.005, mains=0.86,
               plaques=((-0.105, 0.105, 1.045, 1.185, 0.25),),
               encre_dessin=0.5, visage=(0.12, -0.02, 1.27, 1.49), ceintures=((0.815, 0.875),),
               nez=(0.0, 1.39, 0.05, 0.07, -0.105, 0.72))
    h.allure["repos"] = "detendu"
    return h
