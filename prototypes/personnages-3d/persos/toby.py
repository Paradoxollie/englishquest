"""Toby, le renard facteur : casquette de tweed, sacoche de cuir pleine de lettres, grande queue à bout crème."""
import math

import visage as F
from animal import Quadrupede
from humain import V

PALETTE = {"pelage": "#f0661c", "roux": "#d9521a", "creme": "#fbe6bd", "brun": "#4d2614", "truffe": "#1c1210",
           "tweed": "#9c6c42", "tweed_ombre": "#74492a", "cuir": "#8a4a22", "cuir_ombre": "#6a3516", "laiton": "#e2b23a",
           "lettre": "#fbf3dc"}


def peindre(t):
    # Le masque crème du bas de la face, qui remonte sur les joues.
    bas = t.union(t.ellipse(0, -46, 40, 30), t.union(t.ellipse(38, -24, 20, 15, 25), t.ellipse(-38, -24, 20, 15, -25), 6), 6)
    t.remplir(bas, "#fbe6bd", flou=2)
    F.joues(t, couleur="#f39a70", x=36, y=-20, force=0.35)
    F.sourcils(t, couleur="#5a2410", x0=13, x1=35, y0=24, y1=27, epaisseur=1.5, arc=2.4)
    F.yeux(t, x=25, y=2, largeur=13.2, hauteur=13.2, iris="#7a3e16", taille_iris=10.0, paupiere=10.4, incline=6, fard=1.7)


def casquette(q):
    """Casquette plate : une calotte large et basse, une visière courte, un bouton."""
    k, s = q.k, q.s
    rt, tete = q.J["RT"], q.J["tete"]
    s.boule(tete + V(0, -0.020 * k, rt.z * 0.76), V(rt.x * 1.00, rt.y * 1.06, rt.z * 0.40), "tweed", "tete", u=20, v=10,
            trait=0.010)
    s.boule(tete + V(0, -rt.y * 0.92, rt.z * 0.60), V(rt.x * 0.66, rt.y * 0.40, 0.022 * k), "tweed_ombre", "tete", u=14,
            v=6, trait=0.009)
    s.boule(tete + V(0, -0.020 * k, rt.z * 1.16), V(0.020, 0.020, 0.012) * k, "tweed_ombre", "tete", u=8, v=5, trait=0.006)


def sacoche(q):
    """Sacoche sur le flanc droit, sa bandoulière en travers du corps, deux lettres qui dépassent."""
    k, s, J = q.k, q.s, q.J
    zc = J["dos"].z
    flanc = V(-(0.150 * q.corpulence + 0.045) * k, J["dos"].y + 0.03 * k, zc - 0.065 * k)
    s.boite(flanc, V(0.042, 0.105, 0.085) * k, "cuir", "dos", arrondi=3.0, trait=0.009)
    s.boite(flanc + V(-0.012 * k, 0, 0.040 * k), V(0.040, 0.110, 0.050) * k, "cuir_ombre", "dos", arrondi=3.0, trait=0.008)
    s.boite(flanc + V(-0.050 * k, 0, 0.005 * k), V(0.008, 0.022, 0.030) * k, "laiton", "dos", arrondi=3.0, trait=0.006)
    for dy, incl in ((-0.035, -12), (0.030, 10)):
        r = math.radians(incl)
        s.plaque(flanc + V(0.012 * k, dy * k, 0.125 * k), (0, math.cos(r), math.sin(r)), (0, -math.sin(r), math.cos(r)),
                 [(-0.052 * k, -0.040 * k), (0.052 * k, -0.040 * k), (0.052 * k, 0.040 * k), (-0.052 * k, 0.040 * k)],
                 0.008 * k, "lettre", "dos", trait=0.007)
    # La bandoulière : un tour du corps, en biais, de la sacoche à l'épaule gauche.
    s.anneau(V(0, J["dos"].y - 0.10 * k, zc - 0.005 * k), (0.42, -1, 0.30), (0.150 * k * q.corpulence, 0.160 * k * q.corpulence),
             (0.008 * k, 0.024 * k), "cuir", q.poids_corps, trait=0.007, seg=8, tours=32)


def construire(sortie):
    q = Quadrupede("Toby", PALETTE, sortie, longueur=0.92, pattes=0.68, tete=0.94, port=0.55)
    k, J = q.k, q.J
    q.tete(peindre)
    q.museau("creme", longueur=0.150, rayons=(0.074, 0.058), hauteur=-23, pique=0.10, effile=0.50, dessus="pelage",
             sourire="brun", taille_truffe=(0.030, 0.024, 0.024))
    q.oreilles("pelage", interieur="creme", place=(41, 48), longueur=0.27, largeur=0.108, ouverture=20, pointe=0.10)
    for c in (1, -1):
        # Les favoris du renard : trois mèches par joue, roux en haut, crème en bas.
        for lon, lat, L, mat in ((84, -12, 0.11, "pelage"), (92, -34, 0.13, "creme"), (82, -56, 0.11, "creme")):
            p, d = q.sur_la_tete(c * lon, lat, -0.02 * k)
            q.touffe(p, d + V(0, 0.30, -0.6), L, 0.056, mat, "tete", courbe=(c * 0.10, 0.1, 0))
    q.tronc("pelage")
    q.cou("pelage", rayon=0.088)
    # Le plastron crème : un volume sur le poitrail et des mèches qui retombent.
    av = J["dos"].y - J["L"] / 2
    q.s.boule(V(0, av - 0.105 * k, J["dos"].z + 0.005 * k), V(0.092, 0.078, 0.135) * k, "creme", "poitrail", u=14, v=10,
              trait=0.008)
    q.collerette("creme", nombre=5, longueur=0.14, rayon=0.058, ouverture=62)
    q.pattes("pelage", bas="brun", pieds="brun", petons=0.85)
    for c, sfx in ((1, "G"), (-1, "D")):
        ha, ja = q.cote(J["hanche"], c), q.cote(J["jarret"], c)
        for f in (0.2, 0.6):
            q.touffe(ha + (ja - ha) * f + V(0, 0.050 * k, 0), V(c * 0.15, 0.7, -1.0), 0.10, 0.050, "pelage", "cuisse." + sfx)
    for f in (-0.40, 0.0, 0.38):
        q.touffe(J["dos"] + V(0, f * J["L"], -0.110 * k), V(0, 1.0, -0.8), 0.09, 0.054, "creme", q.poids_corps)
    # La queue : un grand panache roux, le bout crème.
    ar, zc = J["dos"].y + J["L"] / 2, J["dos"].z
    rayons = (0.055, 0.105, 0.138, 0.122, 0.060)
    pts, poids = q.queue("pelage", rayons=rayons, points=[
        (0, ar + 0.03 * k, zc - 0.02 * k), (0, ar + 0.20 * k, zc - 0.01 * k), (0, ar + 0.38 * k, zc + 0.09 * k),
        (0, ar + 0.50 * k, zc + 0.27 * k), (0, ar + 0.51 * k, zc + 0.46 * k)])
    # Le bout crème : il prolonge l'enroulement et finit en pointe.
    sens = (pts[4] - pts[3]).normalized()
    q.s.tube([pts[3].lerp(pts[4], 0.10), pts[4], pts[4] + sens * (0.09 * k) + V(0, -0.02 * k, 0),
              pts[4] + sens * (0.17 * k) + V(0, -0.07 * k, -0.01 * k)],
             [0.130 * k, 0.098 * k, 0.056 * k, 0.010 * k], "creme", poids, seg=12, lissage=8, trait=0.009)
    q.panache("pelage", pts[:3] + [pts[2].lerp(pts[3], 0.55)], poids, rayons=rayons[:4], nombre=4, longueur=0.16,
              rayon=0.078, eventail=(-0.5, 0.0, 0.5), elan=2.0, chute=0.0, mats=("pelage", "roux"), pointe="pelage")
    casquette(q)
    sacoche(q)
    return q
