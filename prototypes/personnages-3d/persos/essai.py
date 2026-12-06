"""Personnage d'essai : il sert seulement à vérifier les pièces de la base commune."""
import visage as F
from humain import Humain, V

PALETTE = {"peau": "#c98a5a", "cheveux": "#3a2418", "bonnet": "#e2a52b", "haut": "#3f7f5c", "jupe": "#6b3fa0",
           "collant": "#2b2b3c", "soulier": "#8a4f2d", "semelle": "#3a2416", "monture": "#2a2a2a", "lien": "#d5553f"}


def peindre(t):
    F.joues(t)
    F.sourcils(t)
    F.yeux(t, iris="#5a3a1c", cils=3, fard=1.8)
    F.narines(t)
    F.sourire_ferme(t, levres="#c9584b")


def construire(sortie):
    h = Humain("Essai", PALETTE, sortie, taille=1.58, carrure=0.9, bassin=1.05)
    k = h.k
    h.tete(peindre, machoire=0.0)
    h.cou(rayon=0.050)
    h.calotte("cheveux")
    h.boucles(((20, 12), (0, 12), (-18, 10)), rayon=(0.030, 0.040))
    h.calotte("bonnet", gonfle=1.13, ligne=[(0, 34), (90, 26), (180, 10)])
    h.bandeau("bonnet", lat=30, hauteur=0.022, epaisseur=0.012, saillie=0.016, incline=8)
    h.lunettes("monture")
    for c in (1, -1):
        h.tresse(depart=(c * 125, -18), longueur=0.30, nom="tresse" + ("G" if c > 0 else "D"), lien="lien",
                 vers=(c * 0.15, -0.1, -1))
    h.torse("haut", buste=0.4, taille_fine=0.9, bas="jupe")
    h.bras("haut", bas="peau")
    h.mains("peau", pose="ouverte")
    h.jambes("collant")
    h.jupe("jupe", haut=0.32, bas=0.50)
    h.pieds("soulier", semelle="semelle")
    return h
