"""Traits de visage à peindre sur la toile d'une tête (`A.Toile`).

Les coordonnées sont en degrés sur la tête : x = 0 au milieu du visage, positif vers
la gauche du personnage ; y = 0 à mi-hauteur de la tête. Les traits sont placés bas, sous un grand
front, comme dans la bande dessinée belge : sourcils vers y = 22, yeux vers 5, nez vers -17 (c'est
un volume, il n'est pas peint), bouche vers -31. Chaque fonction peint les deux côtés à la fois.
"""
import math

import numpy as np

from atelier import srgb

ENCRE = "#15132b"


def joues(t, couleur="#f29a86", x=33, y=-19, force=0.40, taille=(10, 6.5)):
    for c in (1, -1):
        t.remplir(t.ellipse(c * x, y, *taille), couleur, alpha=force, flou=5)


def taches(t, couleur="#d98a5c", points=((13, -13.5), (18, -16.5), (23, -13), (28, -16.5), (33, -13.5), (21, -20), (9, -16)),
           taille=0.85):
    """Taches de rousseur : `points` pour un côté, repris en miroir."""
    for c in (1, -1):
        for x, y in points:
            t.remplir(t.ellipse(c * x, y, taille, taille), couleur)


def yeux(t, x=24, y=5, largeur=12.8, hauteur=9.4, iris="#3f7fd0", taille_iris=7.2, incline=5, paupiere=6.0,
         cils=0.0, regard=(0.0, 0.0), blanc="#ffffff", trait=ENCRE, epaisseur=0.9, fard=1.15):
    """Grands yeux en amande : l'iris repose sur la paupière du bas et celle du haut le recouvre un peu,
    ce qui donne un regard doux. `paupiere` : hauteur de la paupière au-dessus du centre (plus petit : œil
    plus fermé). `cils` : longueur de cils au coin extérieur (0 : aucun). `fard` : épaisseur du trait de la
    paupière du haut (1,8 pour un regard maquillé). `regard` : décalage de l'iris."""
    for c in (1, -1):
        haut = (y + paupiere) - 0.012 * (t.X - c * x) ** 2
        globe = np.maximum(t.ellipse(c * x, y, largeur, hauteur, c * incline), t.Y - haut)
        t.remplir(globe, blanc)
        ix, iy = c * x - 0.6 * c + regard[0], y - 0.8 + regard[1]
        t.remplir(np.maximum(t.ellipse(ix, iy, taille_iris, taille_iris * 1.1), globe), iris)
        t.remplir(np.maximum(t.ellipse(ix, iy, taille_iris * 0.53, taille_iris * 0.62), globe), "#17121c")
        t.remplir(np.maximum(t.ellipse(ix + 2.6, iy + 2.6, taille_iris * 0.29, taille_iris * 0.29), globe), "#ffffff")
        t.remplir(np.maximum(t.ellipse(ix - 2.4, iy - 3.0, taille_iris * 0.13, taille_iris * 0.13), globe), "#ffffff")
        t.tracer(globe, epaisseur, trait)
        # Paupière supérieure appuyée.
        t.remplir(np.maximum(np.abs(globe) - fard, (y + 1.9) - t.Y), trait)
        if cils:
            ex = c * (x + largeur * 0.92)
            t.remplir(t.capsule((ex, y + 2.0), (ex + c * cils, y + 2.0 + cils * 0.9), 0.7), trait)


def sourcils(t, couleur="#3a2418", x0=10, x1=35, y0=21.5, y1=22.5, epaisseur=1.5, arc=2.4):
    """Sourcils : du côté du nez (x0, y0) vers la tempe (x1, y1). `arc` les bombe vers le haut."""
    for c in (1, -1):
        if arc:
            xm, ym = (x0 + x1) / 2, (y0 + y1) / 2 + arc
            d = np.minimum(t.capsule((c * x0, y0), (c * xm, ym), epaisseur), t.capsule((c * xm, ym), (c * x1, y1), epaisseur))
        else:
            d = t.capsule((c * x0, y0), (c * x1, y1), epaisseur)
        t.remplir(d, couleur)


def loup(t, couleur, x=25, y=5.5, taille=(28.5, 16.5), incline=9, fondu=9, trait=ENCRE, epaisseur=1.7):
    """Masque de héros : deux amandes qui se rejoignent sur le nez."""
    masque = t.union(t.ellipse(x, y, taille[0], taille[1], incline), t.ellipse(-x, y, taille[0], taille[1], -incline), fondu)
    t.remplir(masque, couleur)
    t.tracer(masque, epaisseur, trait)
    return masque


def sourire(t, y=-30, largeur=18.5, hauteur=14, dents=5.2, langue="#e5675c", fond="#4a1512", trait=ENCRE,
            fossettes=True, levres=None):
    """Grand sourire ouvert : rangée de dents en haut, langue en bas. `levres` : couleur du rouge à lèvres."""
    haut = (y + 1.5) + 6.0 * (t.X / largeur) ** 2
    bouche = np.maximum(t.ellipse(0, y, largeur, hauteur), t.Y - haut)
    if levres:
        t.remplir(bouche - 1.6, levres)
    t.remplir(bouche, fond)
    if dents:
        t.remplir(np.maximum(bouche, (haut - dents) - t.Y), "#fffaf0")
    if langue:
        t.remplir(np.maximum(bouche + 0.3, t.ellipse(0, y - hauteur * 0.83, largeur * 0.54, hauteur * 0.37)), langue)
    t.tracer(bouche, 1.2, trait)
    if fossettes:
        for c in (1, -1):
            t.remplir(t.capsule((c * (largeur + 0.3), y + 6.4), (c * (largeur + 2.9), y + 9.4), 0.6), trait)


def sourire_ferme(t, y=-32, largeur=14, creux=5.0, epaisseur=1.2, trait=ENCRE, levres=None, lippe=3.0):
    """Sourire bouche fermée : un arc relevé aux coins. `levres` : couleur, pour des lèvres dessinées."""
    arc = y - creux + creux * (t.X / largeur) ** 2
    d = np.maximum(np.abs(t.Y - arc) - epaisseur / 2, np.abs(t.X) - largeur)
    if levres:
        t.remplir(np.maximum(np.abs(t.Y - (arc - lippe * 0.35)) - lippe, np.abs(t.X) - largeur * 0.8), levres, flou=2.0)
    t.remplir(d, trait)


def narines(t, y=-15, ecart=4.0, trait=ENCRE, taille=0.9):
    for c in (1, -1):
        t.remplir(t.ellipse(c * ecart, y, taille * 1.3, taille), trait, alpha=0.75)


def barbe(t, couleur, y=-38, largeur=34, hauteur=26, haut=-26):
    """Barbe ou museau clair : une grande tache sur le bas du visage."""
    t.remplir(np.maximum(t.ellipse(0, y, largeur, hauteur), t.Y - haut), couleur)


def pinceau(t, points, largeur, couleur, alpha=1.0):
    """Coup de pinceau effilé aux deux bouts, le long d'une courbe à trois points (départ, milieu, arrivée),
    en degrés. Sert aux mèches de poil ou de cheveux peintes, aux plis, aux rides du sourire."""
    courbe = np.asarray(points, dtype=float)
    bas, haut = courbe.min(axis=0) - largeur - 1, courbe.max(axis=0) + largeur + 1
    x0, x1 = np.searchsorted(t.X[0], [bas[0], haut[0]])
    y0, y1 = sorted(np.searchsorted(t.Y[:, 0] if t.Y[0, 0] < t.Y[-1, 0] else -t.Y[:, 0],
                                    [bas[1], haut[1]] if t.Y[0, 0] < t.Y[-1, 0] else [-haut[1], -bas[1]]))
    zone = np.s_[y0:y1, x0:x1]
    x, y = t.X[zone], t.Y[zone]
    if not x.size:
        return
    distance = np.full(x.shape, np.inf)
    u = np.linspace(0, 1, 17)[:, None]
    ligne = (1 - u) ** 2 * courbe[0] + 2 * u * (1 - u) * courbe[1] + u ** 2 * courbe[2]
    for i, (p, q) in enumerate(zip(ligne, ligne[1:])):
        dx, dy = q - p
        f = np.clip(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        rayon = largeur * np.sin(math.pi * (i + f) / (len(ligne) - 1)) ** 0.72
        distance = np.minimum(distance, np.hypot(x - p[0] - f * dx, y - p[1] - f * dy) - rayon)
    c = np.clip(0.5 - distance / t.aa, 0, 1)[..., None] * alpha
    t.px[zone] = t.px[zone] * (1 - c) + np.asarray(srgb(couleur), dtype=np.float32) * c
