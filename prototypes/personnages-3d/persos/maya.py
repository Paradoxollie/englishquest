"""Maya, l'héroïne à la bulle : costume rouge, cape, gants et bottes jaunes, bandeau, chignon afro et lunettes rondes."""
import math

import numpy as np

import visage as F
from humain import Humain, V

PALETTE = {"rouge": "#ee2a1c", "jaune": "#f9d716", "semelle": "#c9a010", "peau": "#e98a48",
           "cheveux": "#2a1e1b", "cheveux_ombre": "#150f0f", "creme": "#f8e8cc", "monture": "#4a2216"}
BANDEAU = 56          # hauteur du bandeau au-dessus du front, en degrés


def peindre(t):
    F.joues(t, couleur="#d9503a", force=0.38)
    F.sourcils(t, couleur="#1a100e", epaisseur=1.3, arc=2.8)
    F.yeux(t, iris="#5a2e16", largeur=13.4, hauteur=9.9, taille_iris=7.6, cils=3, fard=1.8)
    F.sourire(t, largeur=15, hauteur=12, dents=4.4, levres="#c8281e")


_F = [-0.037, 0.136, 0.285, 0.409, 0.558, 0.732, 0.906, 1.042, 1.130, 1.185, 1.208]


def sur_le_torse(h, f, x=0.0, ecart=0.0):
    """Point posé sur le devant du tronc : `f` fraction du tronc, `x` écart au milieu en mètres
    (positif vers la gauche du personnage), `ecart` distance à la surface."""
    bu = h._buste
    a, b = h.largeur_torse(f)
    y0 = float(np.interp(f, _F, [0.002, 0.004, 0.0, -0.002, -0.006 - 0.004 * bu, -0.013 - 0.016 * bu,
                                  -0.013 - 0.008 * bu, -0.006, 0.0, 0.002, 0.003])) * h.k
    r = max(-0.97, min(0.97, x / (a + ecart)))
    return V(x, y0 - (b + ecart) * math.sqrt(1 - r * r), h.zt(f))


def coiffure(h):
    """Cheveux crépus tirés vers le haut : une calotte lisse au bord festonné, un bandeau jaune d'une
    oreille à l'autre, et un gros chignon afro en nuage posé sur le haut de la tête."""
    k, s, ha = h.k, h.s, h.hasard
    tete, rt = h.J["tete"], h.J["RT"]
    h.calotte("cheveux")

    # Bord festonné : une seule rangée de boucles le long de la racine, tout autour de la tête.
    for lon in range(-175, 176, 14):
        p, d = h.sur_la_tete(lon + ha.uniform(-2, 2), h.racine_cheveux(abs(lon)) + 3, 0.004 * k)
        r = ha.uniform(0.025, 0.029) * k
        s.boule(p, (r, r, r * 0.9), "cheveux", "tete", u=12, v=8, trait=0.006)

    # Bandeau : un ruban plat qui passe sur le haut du front et descend derrière les oreilles.
    sommet = h.direction(0, BANDEAU)
    travers = V(1, 0, 0)
    normale = travers.cross(sommet).normalized()
    pts = []
    for i in range(25):
        a = math.radians(-78 + 156 * i / 24)
        pts.append(h.sur_le_crane(sommet * math.cos(a) + travers * math.sin(a), 0.022 * k))
    s.tube(pts, [(0.010 * k, 0.027 * k)] * len(pts), "jaune", "tete", seg=10, avant=normale, trait=0.007)

    # Chignon afro : un cœur rond bordé de gros lobes, comme un nuage, posé derrière le bandeau.
    centre = tete + V(0, 0.094 * k, rt.z + 0.012 * k)
    rayon = V(0.140, 0.124, 0.104) * k          # plus large que haut : un pouf, pas un chignon dressé
    s.boule(centre, rayon, "cheveux", "tete", u=20, v=12, trait=0.007)
    nombre = 26
    for i in range(nombre):
        z = 1 - 2 * (i + 0.5) / nombre
        r, a = math.sqrt(1 - z * z), i * 2.39996
        d = V(r * math.cos(a), r * math.sin(a), z)
        p = centre + V(d.x * rayon.x, d.y * rayon.y, d.z * rayon.z) * 0.95
        q = p - tete
        if V(q.x / rt.x, q.y / rt.y, q.z / rt.z).length < 0.80:
            continue                      # lobe noyé dans le crâne : inutile
        g = ha.uniform(0.046, 0.053) * k
        s.boule(p, (g, g, g), "cheveux", "tete", u=12, v=8, trait=0.007)
    h.haut = centre.z + rayon.z + 0.052 * k + 0.05


def bulle(h):
    """Bulle de bande dessinée sur la poitrine : un ovale et sa pointe, qui épousent le buste."""
    k, s = h.k, h.s
    f0, demi_f, demi_x, ecart = 0.790, 0.146, 0.088 * k, 0.008 * k

    def ovale(sg, t):
        u, v = sg, 1 - 2 * t
        x, y = u * math.sqrt(1 - v * v / 2), v * math.sqrt(1 - u * u / 2)
        return sur_le_torse(h, f0 + demi_f * y, demi_x * x, ecart)

    def pointe(sg, t):
        x = -0.36 - 0.30 * t + sg * 0.25 * (1 - 0.92 * t)
        y = -0.72 - 0.86 * t
        return sur_le_torse(h, f0 + demi_f * y, demi_x * x, ecart)
    s.etoffe(ovale, 16, 16, 0.010 * k, "creme", h.poids_torse, trait=0.008)
    s.etoffe(pointe, 4, 6, 0.010 * k, "creme", h.poids_torse, trait=0.008)


def construire(sortie):
    h = Humain("Maya", PALETTE, sortie, taille=1.58, tete=1.10, carrure=0.88, corpulence=0.94, bassin=1.04, cou=0.9,
               mains=0.95)
    k, s = h.k, h.s

    h.allure["repos"] = "heros"
    h.tete(peindre, machoire=0.0, menton=0.25, nez=(0.017, 0.023, 0.017))
    h.cou(rayon=0.050)
    coiffure(h)
    h.lunettes("monture", x=24, y=5.5, rayon=0.049, section=0.0036, saillie=0.014)

    h.torse("rouge", buste=0.30, taille_fine=0.92)
    h.ceinture("jaune", boucle=(0.036, 0.028))
    h.bras("rouge")
    h.gants("jaune", depart=0.40, evase=1.18)
    h.jambes("rouge")
    h.bottes("jaune", hauteur=0.27, semelle="semelle")
    h.cape("jaune")

    # Tour de cou de la cape et ses deux attaches rondes, sur les clavicules.
    centre, ra, rb = V(0, 0.012 * k, h.zt(1.200)), 0.098 * k, 0.084 * k
    s.anneau(centre, (0, -0.395, 1), (ra, rb), (0.022 * k, 0.020 * k), "jaune", "poitrine", trait=0.009, seg=12, tours=28)
    for c in (1, -1):
        s.boule(sur_le_torse(h, 1.085, c * 0.080 * k, 0.004 * k), V(0.027, 0.014, 0.027) * k, "jaune", "poitrine", u=14,
                v=8, trait=0.008)

    bulle(h)
    return h
