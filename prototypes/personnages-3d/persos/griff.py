"""Griff, le griffon : tête d'aigle dorée, bec jaune, collier turquoise, grandes ailes, corps de lion sombre."""
import math

import visage as F
from animal import Quadrupede
from humain import V

PALETTE = {"pelage": "#3d2b2d", "plume": "#bf771c", "or": "#eaa829", "brun": "#96581a", "bec": "#f6ba22",
           "bec_bout": "#4a3530", "collier": "#e9b530", "turquoise": "#2ba79b", "truffe": "#2a1f20"}


def peindre(t):
    t.remplir(t.ellipse(0, -34, 40, 24), "#eaa829", flou=5)
    F.sourcils(t, couleur="#6b3d12", x0=14, x1=42, y0=21, y1=25, epaisseur=2.4, arc=1.6)
    F.yeux(t, x=29, y=4, largeur=13.2, hauteur=12.4, iris="#d8791a", taille_iris=9.4, paupiere=8.0, incline=8, fard=1.9,
           blanc="#fff6dc")


def construire(sortie):
    q = Quadrupede("Griff", PALETTE, sortie, longueur=0.95, pattes=0.80, tete=0.96, port=0.80, corpulence=1.15)
    k, J, s = q.k, q.J, q.s
    q.tete(peindre, fond=PALETTE["plume"])
    # Le bec : large à la base, crochu au bout, un sourire au coin.
    bout = q.museau("bec", longueur=0.120, rayons=(0.070, 0.062), hauteur=-16, pique=0.30, truffe=None, effile=0.46,
                    sourire="bec_bout")
    s.tube([bout + V(0, 0.012 * k, 0.014 * k), bout + V(0, -0.030 * k, -0.004 * k), bout + V(0, -0.034 * k, -0.050 * k)],
           [0.027 * k, 0.021 * k, 0.006 * k], "bec_bout", "tete", seg=8, lissage=6, trait=0.006)
    # Les plumes de la tête : une crête vers l'arrière, des favoris.
    for lon, lat, L in ((0, 62, 0.13), (28, 54, 0.13), (-28, 54, 0.13), (0, 88, 0.15), (55, 40, 0.12), (-55, 40, 0.12),
                        (150, 55, 0.15), (-150, 55, 0.15), (180, 25, 0.16), (120, 20, 0.14), (-120, 20, 0.14)):
        p, d = q.sur_la_tete(lon, lat, -0.015 * k)
        q.touffe(p, d * 0.6 + V(0, 1.0, 0.45), L, 0.050, "or" if lat > 50 else "plume", "tete", courbe=(0, 0, -0.15))
    for c in (1, -1):
        for lat, L in ((-18, 0.12), (-44, 0.13)):
            p, d = q.sur_la_tete(c * 92, lat, -0.015 * k)
            q.touffe(p, d * 0.5 + V(0, 0.7, -0.6), L, 0.050, "or", "tete")
    q.tronc("pelage")
    q.cou("plume", rayon=0.105)
    # La collerette de plumes dorées : deux rangs autour du cou, qui descendent sur le poitrail.
    cou, tete = J["cou"], J["tete"]
    axe = (tete - cou).normalized()
    for rang, (f, L, r, mat, n) in enumerate(((0.30, 0.14, 0.062, "or", 9), (0.02, 0.15, 0.070, "plume", 11))):
        c0 = cou + (tete - cou) * f
        for i in range(n):
            a = math.radians(360 * (i + 0.5 * rang) / n)
            dehors = V(math.sin(a), -math.cos(a), 0)
            q.touffe(c0 + dehors * (0.085 * k), dehors * 0.75 - axe * 0.9 + V(0, 0.15, -0.35), L, r,
                     mat if i % 2 else ("plume" if mat == "or" else "brun"),
                     "cou" if rang == 0 else "poitrail", courbe=(0, 0.05, -0.12))
    # Le collier d'or et ses pierres turquoise.
    milieu = cou + (tete - cou) * 0.50
    u = axe.cross(V(0, 1, 0)).normalized()
    v = axe.cross(u).normalized()
    s.anneau(milieu, axe, 0.122 * k, (0.010 * k, 0.028 * k), "collier", "cou", trait=0.008, seg=8, tours=28)
    for i in range(10):
        a = math.radians(36 * i)
        s.boule(milieu + (u * math.cos(a) + v * math.sin(a)) * (0.131 * k), V(0.016, 0.016, 0.016) * k, "turquoise", "cou",
                u=8, v=5, trait=0.004)
    q.pattes("pelage", epaisseur=1.18, petons=1.10)
    for c, sfx in ((1, "G"), (-1, "D")):
        # Le poil doré à l'arrière des pattes et sous le ventre, comme sur le dessin.
        for haut, bas, os in (("epaule", "coude", "epaule."), ("hanche", "jarret", "cuisse.")):
            a, b = q.cote(J[haut], c), q.cote(J[bas], c)
            for f in (0.35, 0.85):
                q.touffe(a + (b - a) * f + V(0, 0.045 * k, 0), V(c * 0.1, 0.7, -1.0), 0.10, 0.044, "or", os + sfx)
    for f in (-0.36, 0.0, 0.34):
        q.touffe(J["dos"] + V(0, f * J["L"], -0.125 * k), V(0, 1.0, -0.8), 0.10, 0.054, "or", q.poids_corps)
    q.ailes("or", dessous="brun", recul=38, envergure=0.52)
    # La queue de lion : longue et fine, un toupet doré au bout.
    ar, zc = J["dos"].y + J["L"] / 2, J["dos"].z
    pts, poids = q.queue("pelage", rayons=(0.040, 0.032, 0.028, 0.026, 0.030), points=[
        (0, ar + 0.05 * k, zc - 0.03 * k), (0, ar + 0.24 * k, zc - 0.12 * k), (0, ar + 0.40 * k, zc - 0.04 * k),
        (0, ar + 0.47 * k, zc + 0.15 * k), (0, ar + 0.41 * k, zc + 0.32 * k)])
    sens = (pts[4] - pts[3]).normalized()
    for dx, dy, L in ((0, 0, 0.16), (0.7, 0, 0.12), (-0.7, 0, 0.12), (0, 0.7, 0.12), (0, -0.7, 0.13)):
        q.touffe(pts[4], sens + V(dx, dy, 0), L, 0.050, "or", poids, courbe=(0, -0.25, 0.1))
    return q
