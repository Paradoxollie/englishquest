"""Sam, le héros au livre ouvert : costume bleu, loup, gants, bottes et cape rouge orangé."""
import math

import visage as F
from humain import Humain

PALETTE = {"bleu": "#2274c6", "rouge": "#f04a26", "semelle": "#96301a", "peau": "#f6c78f",
           "cheveux": "#f07a26", "cheveux_ombre": "#cc591c", "creme": "#f8edcb"}
MASQUE = "#3183d6"


def peindre(t):
    F.joues(t, force=0.40)
    F.sourcils(t, couleur="#b9541a", y0=25.5, y1=28, arc=1.5)
    F.loup(t, MASQUE)
    F.yeux(t, iris="#3f7fd0")
    F.taches(t)
    F.sourire(t)


def construire(sortie):
    h = Humain("Sam", PALETTE, sortie, cou=0.90)
    k, s = h.k, h.s

    h.allure["repos"] = "heros"
    h.tete(peindre, machoire=0.28, menton=0.35)
    h.cou(rayon=0.058)
    # Tignasse rousse en flammèches, comme sur le dessin : elle part vers le haut et l'arrière.
    h.calotte("cheveux")
    h.meches(((78, 3), (60, 7), (44, 10), (28, 11), (10, 10), (-8, 8), (-26, 6)))

    h.torse("bleu")
    h.ceinture("rouge", boucle=(0.040, 0.030))
    h.bras("bleu")
    h.gants("rouge")
    h.jambes("bleu")
    h.bottes("rouge", semelle="semelle")
    h.cape("rouge")

    # Col roulé de la cape, relevé dans la nuque.
    s.anneau((0, 0.012 * k, h.zt(1.208)), (0, -0.395, 1), (0.100 * k, 0.086 * k), (0.031 * k, 0.028 * k), "rouge",
             "poitrine", trait=0.009, seg=12, tours=28)

    # Livre ouvert sur la poitrine : deux pages qui se rejoignent au pli.
    page = [(0.003, 0.046), (0.048, 0.057), (0.108, 0.050), (0.108, -0.044), (0.048, -0.038), (0.003, -0.058)]
    page = [(x * k, y * k) for x, y in page]
    a = math.radians(11)
    for c in (1, -1):
        s.plaque((0, -0.135 * k, h.zt(0.806)), (c * math.cos(a), math.sin(a), 0), (0, -0.11, 1), page, 0.010 * k,
                 "creme", "poitrine", trait=0.007)
    return h
