"""Iona, la danseuse des constellations : boucles blanches, deux longues tresses baguées de cuivre, robe
sarcelle à col droit et manches évasées, boutons en constellation, voile vert pâle dans le dos."""
import math

import visage as F
from humain import Humain, V
from persos.maya import sur_le_torse

PALETTE = {"peau": "#b56a3a", "cheveux": "#f4f1ea", "cheveux_ombre": "#c9c6c4", "robe": "#1f9a96", "sombre": "#16606a",
           "creme": "#f3e7c2", "cuivre": "#c9763a", "voile": "#bfe9ad", "or": "#eeb62a", "semelle": "#124048"}
ETOILES = ((1.10, 0.020), (1.02, -0.028), (0.94, 0.030), (0.85, -0.006), (0.76, 0.040), (0.64, 0.012), (0.52, 0.034))


def peindre(t):
    F.joues(t, couleur="#b8482e", force=0.34)
    F.sourcils(t, couleur="#5a3a2a", epaisseur=1.3, arc=3.0)
    F.yeux(t, iris="#4c9a48", largeur=13.4, hauteur=9.8, taille_iris=7.6, cils=3.2, fard=1.9)
    F.sourire(t, largeur=15, hauteur=12, dents=4.4, levres="#c8332e")


def construire(sortie):
    h = Humain("Iona", PALETTE, sortie, taille=1.66, tete=1.0, carrure=0.88, corpulence=0.94, bassin=1.04, cou=0.9,
               mains=0.95)
    k, s = h.k, h.s

    h.allure["repos"] = "heros"
    h.tete(peindre, machoire=0.0, menton=0.25, nez=(0.017, 0.023, 0.017))
    h.cou(rayon=0.050)

    # Cheveux blancs bouclés, courts sur le dessus, et deux longues tresses qui tombent devant les épaules.
    h.calotte("cheveux_ombre")
    h.boucles(((80, 5), (62, 10), (44, 14), (26, 17), (9, 18), (-8, 16)), rayon=(0.036, 0.047), saillie=0.016,
              mats=("cheveux", "cheveux", "cheveux_ombre"))
    for lon, lat, r in ((-40, 44, 0.034), (-20, 50, 0.038), (0, 52, 0.040), (20, 50, 0.038), (40, 44, 0.034),
                        (-58, 30, 0.032), (58, 30, 0.032)):      # les boucles qui retombent sur le front et les tempes
        p, d = h.sur_la_tete(lon, lat, 0.014 * k)
        s.boule(p, V(r, r, r * 0.85) * k, "cheveux", "tete", u=10, v=7, trait=0.006)
    for c, nom in ((1, "natte_g"), (-1, "natte_d")):
        h.tresse("cheveux", depart=(c * 108, -22), longueur=0.50, rayon=0.037, chute=1.0, vers=(c * 0.06, -0.50, -1),
                 nom=nom, lien="cuivre")
        p, d = h.sur_la_tete(c * 90, -24, 0.004 * k)            # créoles d'or
        s.anneau(p + V(0, -0.010 * k, -0.030 * k), (0, 1, 0), 0.017 * k, (0.005 * k, 0.005 * k), "or", "tete",
                 trait=0.005, seg=6, tours=14)

    h.torse("robe", buste=0.30, taille_fine=0.90)
    h.ceinture("sombre", hauteur=0.040, epaisseur=0.012)
    h.bras("robe", epaule="sombre")
    h.mains(pose="ouverte")
    rayon = h.rayons("avant_bras")[-1]
    for c, sfx in ((1, "G"), (-1, "D")):                   # manches évasées, ourlées de crème
        co, po = h.cote(h.J["coude"], c), h.cote(h.J["poignet"], c)
        a = (po - co).normalized()
        s.tube([co + (po - co) * 0.20, co + (po - co) * 0.60, po + a * 0.010 * k], [rayon * 1.25, rayon * 1.9, rayon * 2.8],
               "robe", "avant_bras." + sfx, seg=14, fin="plat", trait=0.009)
        s.anneau(po + a * 0.010 * k, a, rayon * 2.8, (0.007 * k, 0.010 * k), "creme", "avant_bras." + sfx, trait=0.006)
    h.jambes("sombre")
    h.bottes("sombre", hauteur=0.12, semelle="semelle", revers=False)
    h.jupe("robe", haut=0.30, bas=0.14, rayons_bas=(0.285, 0.255), plis=10, creux=0.014)
    h.veste("sombre", haut=1.16, bas=0.88, ouverture=(34, 62), aise=0.018, evase=0.030)      # la pèlerine
    h.cape("voile", largeur=(0.110, 0.230), longueur=0.94, recul=(0.100, 0.300), plis=1.5)

    # Le col droit et les boutons de cuivre, reliés comme une constellation.
    s.anneau(V(0, 0.004 * k, h.zt(1.228)), (0, -0.12, 1), (0.060 * k, 0.056 * k), (0.009 * k, 0.022 * k), "robe",
             "poitrine", trait=0.008, seg=10, tours=26)
    points = [sur_le_torse(h, f, x * k, 0.006 * k) for f, x in ETOILES]
    s.tube(points, [0.0038 * k] * len(points), "cuivre", h.poids_torse, seg=6, trait=0.0)
    for p in points:
        s.boule(p, V(0.012, 0.009, 0.012) * k, "cuivre", h.poids_torse, u=8, v=6, trait=0.005)
    return h
