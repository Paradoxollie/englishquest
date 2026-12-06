"""Leo, le skateur : bonnet moutarde, mèche noire en bataille, sweat à capuche marine et crème, planche dans le dos."""
import math

import numpy as np
from mathutils import Matrix

from atelier import lisse

import visage as F
from humain import Humain, V

PALETTE = {"peau": "#ea8b47", "cheveux": "#231a1c", "cheveux_ombre": "#120d10", "moutarde": "#f4a521",
           "marine": "#283059", "bord": "#1d2342", "creme": "#f6dcb2", "pantalon": "#5a5456",
           "semelle": "#f8efdc", "planche": "#c26a2a", "metal": "#b3a694"}
# Bord du bonnet : (angle depuis l'avant, hauteur). Haut sur le front, il descend derrière les oreilles.
BONNET = [(0, 46), (40, 42), (75, 26), (105, 12), (140, 3), (180, -1)]


def peindre(t):
    F.joues(t, couleur="#dc5f3c", force=0.38)
    F.sourcils(t, couleur="#17111a", epaisseur=1.8, arc=2.2)
    F.yeux(t, iris="#4a2a16")
    F.sourire(t)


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


def bonnet(h):
    """Bonnet souple : une calotte haute dont le sommet part en arrière, et son revers roulé."""
    k, s = h.k, h.s
    tete, rt = h.J["tete"], h.J["RT"]
    centre = tete + V(0, 0.008, 0.004) * k
    R = V(rt.x * 1.11 + 0.004 * k, rt.y * 1.11 + 0.004 * k, rt.z * 1.38)

    def bord(lon):
        return float(np.interp(abs(lon), [p[0] for p in BONNET], [p[1] for p in BONNET]))

    def forme(p):
        p = h._machoire(p)
        p.y += 0.16 * lisse(0.75, 1.0, p.z)          # seul le sommet part en arrière
        return p

    def garder(p):
        lon = math.degrees(math.atan2(p.x, -p.y))
        return math.degrees(math.asin(max(-1, min(1, p.z)))) > bord(lon)
    s.boule(centre, R, "moutarde", "tete", u=56, v=32, deforme=forme, garder=garder, trait=0.008)
    pts = []
    for i in range(44):
        lon = -180 + 360 * i / 44
        d = h.direction(lon, bord(lon) + 5)
        q = forme(d.copy())
        pts.append(centre + V(q.x * R.x, q.y * R.y, q.z * R.z) + d * 0.004 * k)
    s.tube(pts, [(0.011 * k, 0.026 * k)] * len(pts), "moutarde", "tete", seg=10, ferme=True, avant=(0, 0, 1), trait=0.008)


def epi(h, lon, lat, balaie, leve, rayon, ecart=0.048):
    """Mèche de la frange : elle sort de sous le bonnet, suit le front en tournant de `balaie` degrés vers la
    gauche du personnage, monte de `leve` degrés et finit en pointe relevée devant le revers."""
    k = h.k
    r = rayon * k
    pts = [h.sur_la_tete(lon, lat, -0.015 * k)[0]]
    for f in (0.30, 0.60, 0.85, 1.00):
        pts.append(h.sur_la_tete(lon + balaie * f, lat + leve * f * f, (0.010 + ecart * f) * k)[0])
    h.s.tube(pts, [r * 0.85, r, r * 0.80, r * 0.48, 0.006 * k], "cheveux", "tete", seg=10, lissage=9, calotte=3,
             trait=0.007)


def sweat(h):
    """Sweat à capuche : corps marine, empiècements crème sur les épaules et les manches, poche kangourou,
    cordons, bords-côtes et capuche rabattue dans le dos."""
    k, s, J = h.k, h.s, h.J
    ample = 1.10
    h.torse("marine", taille_fine=1.16, bas="pantalon", coupe=0.14)
    h.ceinture("bord", f=0.165, hauteur=0.030, epaisseur=0.014)
    h.bras("marine", facteur=ample)
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co, po = (h.cote(J[n], c) for n in ("epaule", "coude", "poignet"))
        bras, avant = "bras." + sfx, "avant_bras." + sfx
        axe = (co - ep).normalized()
        dehors = V(c, 0, 0)
        dehors = (dehors - axe * dehors.dot(axe)).normalized()
        travers = axe.cross(dehors)

        # Empiècement crème : il coiffe le dessus de l'épaule puis descend en pointe le long de la manche.
        longueur, rond = (co - ep).length, 0.075 * k

        def bande(sg, t, ep=ep, axe=axe, dehors=dehors, travers=travers, longueur=longueur, rond=rond):
            le_long = -0.88 * rond + t * (0.84 * longueur + 0.88 * rond)
            if le_long < 0:
                r = math.sqrt(rond * rond - le_long * le_long)
            else:
                r = h.rayon_a("bras", le_long / longueur) * ample + 0.0065 * k
            a = math.radians(sg * (66 - 34 * t))
            return ep + axe * le_long + (dehors * math.cos(a) + travers * math.sin(a)) * r
        s.etoffe(bande, 8, 12, 0.007 * k, "creme", bras, trait=0.005)
        # Bord-côte du poignet.
        a = (po - co).normalized()
        s.anneau(po - a * 0.014 * k, a, h.rayon_a("avant_bras", 1.0) * ample + 0.003 * k, (0.009 * k, 0.020 * k), "bord",
                 avant, trait=0.008)
    h.mains("peau")

    # Capuche rabattue dans le dos et son col autour du cou.
    s.boule((0, 0.098 * k, h.zt(1.02)), V(0.122, 0.052, 0.105) * k, "marine", "poitrine", u=18, v=12, trait=0.010)
    s.anneau((0, 0.012 * k, h.zt(1.200)), (0, -0.395, 1), (0.100 * k, 0.086 * k), (0.030 * k, 0.027 * k), "marine",
             "poitrine", trait=0.009, seg=12, tours=28)

    # Cordons crème et leurs embouts.
    for c in (1, -1):
        pts = [sur_le_torse(h, f, c * x * k, 0.009 * k) for f, x in ((1.09, 0.034), (0.98, 0.038), (0.87, 0.041), (0.77, 0.043))]
        s.tube(pts, [0.0065 * k] * 4, "creme", h.poids_torse, seg=8, lissage=8, trait=0.005)
        s.boule(pts[-1] - V(0, 0.002 * k, 0.010 * k), V(0.011, 0.011, 0.015) * k, "creme", h.poids_torse, u=10, v=7, trait=0.005)

    # Poche kangourou : une pièce marine bordée d'un passepoil crème en haut et sur les deux entrées.
    def poche(sg, t, ecart=0.010 * k):
        f = 0.56 + (0.25 - 0.56) * t
        a, _ = h.largeur_torse(f)
        return sur_le_torse(h, f, sg * a * (0.42 + 0.34 * t), ecart)
    s.etoffe(poche, 12, 6, 0.012 * k, "marine", h.poids_torse, trait=0.009)
    tour = [poche(sg, t, 0.015 * k) for sg, t in ((-1, 1), (-1, 0.5), (-1, 0.04), (-0.5, 0), (0, 0), (0.5, 0),
                                                   (1, 0.04), (1, 0.5), (1, 1))]
    s.tube(tour, [0.0065 * k] * len(tour), "creme", h.poids_torse, seg=8, lissage=26, trait=0.005)


def planche(h):
    """Planche à roulettes portée en travers du dos, roues vers l'extérieur.
    Elle a son propre os, enfant de la poitrine : elle suit le buste sans gêner la pose au sol."""
    k, s = h.k, h.s
    a = math.radians(32)
    axe = V(-math.sin(a), 0.13, math.cos(a)).normalized()       # le nez dépasse au-dessus de l'épaule droite
    large = V(math.cos(a), 0, math.sin(a))
    large = (large - axe * large.dot(axe)).normalized()
    dos = large.cross(axe)
    if dos.y < 0:
        dos = -dos
    centre = V(0.0, 0.168 * k, h.zt(0.66))
    h.os_en_plus.append(("planche", centre, centre + axe * 0.20 * k, "poitrine"))
    h.hors_sol.append("planche")
    rot = Matrix((large, dos, axe)).transposed()
    s.boite(centre, (0.098 * k, 0.011 * k, 0.320 * k), "planche", "planche", arrondi=3.2, coupes=5, rot=rot, trait=0.009)
    for bout in (1, -1):
        essieu = centre + axe * (bout * 0.195 * k) + dos * 0.022 * k
        s.boite(essieu, (0.052 * k, 0.014 * k, 0.024 * k), "metal", "planche", arrondi=3, rot=rot, trait=0.006)
        for c in (1, -1):
            roue = essieu + large * (c * 0.080 * k) + dos * 0.016 * k
            s.tube([roue - large * 0.017 * k, roue + large * 0.017 * k], [0.030 * k, 0.030 * k], "moutarde", "planche",
                   seg=12, debut="plat", fin="plat", trait=0.007)


def construire(sortie):
    h = Humain("Leo", PALETTE, sortie, taille=1.58, tete=1.07, cou=0.95)
    k, s = h.k, h.s

    h.tete(peindre, machoire=0.36, menton=0.45)
    h.cou(rayon=0.054)
    # Cheveux noirs courts sous le bonnet ; devant, une touffe en épis balayée vers la gauche.
    h.calotte("cheveux")
    for lon, balaie, leve, rayon, ecart in ((-36, 30, 10, 0.028, 0.046), (-22, 36, 14, 0.031, 0.048),
                                            (-8, 40, 17, 0.033, 0.050), (6, 40, 19, 0.033, 0.056),
                                            (20, 40, 21, 0.031, 0.064), (34, 38, 20, 0.029, 0.070),
                                            (48, 30, 16, 0.025, 0.066)):
        epi(h, lon, 39 if lon < 40 else 34, balaie, leve, rayon, ecart)
    # Pattes fines devant les oreilles et petites mèches de la nuque, qui finissent le bord des cheveux.
    for c in (1, -1):
        h.meche(c * 74, 15, 0.048, 0.018, elan=(-c * 0.80, -0.10, -1.3), boucle=0.20, sens=c)
        for a in range(106, 181, 15):
            h.meche(c * a, h.racine_cheveux(a) + 8, 0.050, 0.030, elan=(0.0, -0.25, -0.9), boucle=0.18, sens=c)
    bonnet(h)

    sweat(h)
    h.jambes("pantalon", facteur=1.08)
    h.pieds("moutarde", semelle="semelle")
    for c, sfx in ((1, "G"), (-1, "D")):
        ch = h.cote(h.J["cheville"], c)
        s.boite((ch.x, ch.y - 0.142 * k, 0.050 * k), (0.054 * k, 0.042 * k, 0.045 * k), "semelle", "pied." + sfx,
                arrondi=3.0, trait=0.007)
    planche(h)
    return h
