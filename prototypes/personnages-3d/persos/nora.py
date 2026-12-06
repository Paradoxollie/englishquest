"""Nora, l'apprentie alchimiste : carré brun ondulé et barrettes, lunettes rondes, blouse sauge, tablier de cuir."""
import math

import numpy as np

import visage as F
from atelier import lisse
from humain import Humain, V, TAU

PALETTE = {"peau": "#f6b47e", "cheveux": "#93502b", "cheveux_ombre": "#5a3019", "caramel": "#b0663a",
           "barrette": "#ee8a3c", "monture": "#c9963c", "blouse": "#b3b88a", "tablier": "#9a4a26",
           "cuir": "#6e3820", "laiton": "#e6b54c", "pantalon": "#857036", "gant": "#8a4526", "botte": "#5a3420",
           "semelle": "#2e1a10", "fiole": "#4fcf3a", "verre": "#c9eeb0", "liege": "#c9a36a"}

# La jupe de la blouse : nom, haut (fraction du tronc), bas (mètres au-dessus du sol), rayons du bord.
BLOUSE = ("blouse", 0.30, 0.43, (0.232, 0.200))


def peindre(t):
    F.joues(t, couleur="#f08a76", force=0.45)
    F.sourcils(t, couleur="#5a3019", epaisseur=1.3, arc=2.8)
    F.yeux(t, iris="#7a4a22", cils=3.0, fard=1.8)
    F.taches(t, couleur="#d98a5c", points=((14, -13), (20, -16), (26, -13)), taille=0.7)
    F.sourire(t, largeur=16.5, hauteur=13, dents=4.8, levres="#d4553f")


def col(h, mat, ouvert=34, rayon=(0.074, 0.068), evase=0.046, hauteur=0.044, f=1.222, pointe=0.5, os="poitrine"):
    """Col rabattu : un tissu posé sur les épaules autour du cou, ouvert devant, avec deux pointes."""
    k = h.k

    def surface(sg, t):
        ang = math.radians(sg * (180 - ouvert))
        long = t * (1 + pointe * abs(sg) ** 5)
        return V((rayon[0] + evase * long) * k * math.sin(ang),
                 (rayon[1] + evase * long) * k * math.cos(ang) + 0.004 * k - 0.010 * k * long * abs(sg) ** 3,
                 h.zt(f) - hauteur * k * long ** 1.25)
    h.s.etoffe(surface, 22, 4, 0.010 * k, mat, os, trait=0.008)


def avance(h, f):
    """Le devant du tronc du kit dépasse `largeur_torse` : voici de combien, à la fraction f."""
    return float(np.interp(f, [0.409, 0.558, 0.732, 0.906, 1.042, 1.13], [0.002, 0.006, 0.013, 0.013, 0.006, 0.0])) * h.k


def devant(h, f, x, marge):
    """Point du devant du tronc à la fraction f et à l'abscisse x (mètres), écarté de `marge` mètres."""
    a, b = h.largeur_torse(f)
    u = max(-0.98, min(0.98, x / (a + marge)))
    return V(x, -(b + marge + avance(h, f)) * math.sqrt(1 - u * u), h.zt(f))


def dos(h, f, x, marge):
    """Même chose dans le dos, que `largeur_torse` place trop en arrière."""
    a, b = h.largeur_torse(f)
    u = max(-0.98, min(0.98, x / (a + marge)))
    creux = avance(h, f) + h._buste * h.k * float(np.interp(f, [0.409, 0.558, 0.732, 0.906, 1.042],
                                                           [0.0, 0.008, 0.032, 0.016, 0.0]))
    return V(x, (b + marge - creux) * math.sqrt(1 - u * u), h.zt(f))


def rayons_jupe(h, jupe, z):
    """Demi-largeur et demi-profondeur d'une jupe du kit à la hauteur z, et sa fraction de longueur :
    les mêmes règles que `Humain.jupe`, pour poser une pièce exactement par-dessus."""
    nom, haut, bas, bord = jupe
    k, J = h.k, h.J
    zh, zg = J["hanche"].z, J["genou"].z
    z0, z1 = h.zt(haut), bas * k
    t = min(1.0, max(0.0, (z0 - z) / (z0 - z1)))
    a0, b0 = (v * 1.04 for v in h.largeur_torse(haut))
    ea, eb = h.largeur_torse((z - zh) / (J["epaule"].z - zh)) if z > zh - 0.03 * k else (0.0, 0.0)
    if z < zh + 0.06 * k:
        u = (zh - z) / (zh - zg)
        r = h.rayon_a("cuisse", min(1.0, max(0.0, u))) if u <= 1 else h.rayon_a("tibia", min(1.0, u - 1))
        ea, eb = max(ea, J["hanche"].x + r), max(eb, r)
    e = t ** 0.85
    return (max(a0 + (bord[0] * k - a0) * e, ea + 0.014 * k), max(b0 + (bord[1] * k - b0) * e, eb + 0.014 * k), t)


def poids_jupe(h, nom):
    """Les poids d'une jupe du kit : le haut suit le tronc, le bas suit les quatre os de la jupe `nom`."""
    k, zh = h.k, h.J["hanche"].z

    def poids(co):
        libre = lisse(0.0, 1.0, (zh + 0.02 * k - co.z) / (0.12 * k))
        w = {n: v * (1 - libre) for n, v in h.poids_torse(co).items()}
        angle = math.atan2(co.x, -co.y)
        for suffixe, centre in ((".AG", 45), (".AD", -45), (".RG", 135), (".RD", -135)):
            w[nom + suffixe] = libre * max(0.0, math.cos(angle - math.radians(centre))) ** 2
        return w
    return poids


def sur_la_jupe(h, jupe, angle, z, ecart):
    """Point posé sur la jupe, à `angle` degrés du devant (positif vers la gauche) et à la hauteur z."""
    a, b, t = rayons_jupe(h, jupe, z)
    r = math.radians(angle)
    return V((a + ecart) * math.sin(r), -(b + ecart) * math.cos(r) + 0.01 * h.k * t, z)


def pan(h, mat, jupe, demi_angle, z_haut, z_bas, ecart, centre=0.0, epaisseur=0.010, nu=14, nv=10):
    """Pan de tissu posé sur le devant d'une jupe du kit et porté par les mêmes os : un tablier, une poche."""
    def surface(sg, t):
        ouverture = demi_angle[0] + (demi_angle[1] - demi_angle[0]) * t
        return sur_la_jupe(h, jupe, centre + sg * ouverture, z_haut + (z_bas - z_haut) * t, ecart)
    h.s.etoffe(surface, nu, nv, epaisseur * h.k, mat, poids_jupe(h, jupe[0]), trait=0.008)


def meche_posee(h, cles, rayon, mat):
    """Une mèche qui suit le crâne : `cles` est une suite de (angle, hauteur, écart au crâne en mètres)."""
    k = h.k
    pts = [h.sur_la_tete(lon, lat, s * k)[0] for lon, lat, s in cles]
    d = h.direction(cles[-1][0], cles[-1][1])
    pts.append(pts[-1] + d * (0.020 * k) + V(0, 0, 0.014 * k))
    r = rayon * k
    h.s.tube(pts, [r * 0.6, r, r, r * 0.95, r * 0.85, r * 0.65, r * 0.25], mat, "tete", seg=9, lissage=18, calotte=3,
             trait=0.008)


def construire(sortie):
    h = Humain("Nora", PALETTE, sortie, taille=1.58, tete=1.05, carrure=0.86, corpulence=0.94, bassin=1.03, cou=0.9,
               mains=0.95)
    k, s, J = h.k, h.s, h.J
    zh = J["hanche"].z

    h.tete(peindre, machoire=0.0, menton=0.25, nez=(0.017, 0.023, 0.017))
    h.cou(rayon=0.049)

    # Carré ondulé : de longues mèches partent de la raie, à droite, et descendent jusqu'à la mâchoire
    # où leurs pointes se retroussent. Le bord du carré remplace un instant la racine des cheveux.
    brun = ("cheveux", "cheveux", "caramel")
    h.calotte("cheveux_ombre")
    racine = h.ligne
    h.ligne = [(0, 40), (28, 39), (44, 30), (58, 8), (72, -20), (90, -38), (125, -46), (180, -50)]
    h.chevelure(mats=brun, couronne=(-55, 74), couches=((0.04, 1.0, 16, 0.044), (0.03, 0.50, 9, 0.042)),
                gonflant=0.040, depasse=0, balayage=10, ondes=1.4, ampleur=0.013, pointe=0.040, desordre=0.6,
                devant_libre=28)
    h.ligne = racine
    # La grande mèche du front, balayée de la raie vers la tempe gauche.
    meche_posee(h, ((-52, 66, -0.008), (-28, 56, 0.030), (0, 46, 0.040), (26, 40, 0.040), (46, 31, 0.038),
                    (58, 15, 0.036), (63, 3, 0.040)), 0.040, "cheveux")
    meche_posee(h, ((-54, 70, -0.008), (-30, 64, 0.040), (-4, 57, 0.058), (22, 51, 0.062), (44, 43, 0.058),
                    (60, 30, 0.052), (68, 16, 0.050)), 0.038, "caramel")
    # Deux barrettes au-dessus de la tempe droite.
    for lat in (46, 36):
        s.tube([h.sur_la_tete(-41, lat + 4, 0.060 * k)[0], h.sur_la_tete(-65, lat - 4, 0.062 * k)[0]],
               [0.011 * k, 0.011 * k], "barrette", "tete", seg=8, calotte=3, trait=0.006)

    h.lunettes("monture", x=24, y=5.5, rayon=0.041, section=0.0048, saillie=0.011)

    # Blouse sauge : le tronc, puis une jupe qui descend au genou et suit les jambes.
    h.torse("blouse", buste=0.25, taille_fine=0.92, bas="pantalon", coupe=0.20)
    h.jupe("blouse", haut=BLOUSE[1], bas=BLOUSE[2], rayons_bas=BLOUSE[3], plis=8, creux=0.008, nom=BLOUSE[0])
    col(h, "blouse", ouvert=40, evase=0.032, hauteur=0.036)

    # Tablier de cuir : une bavette sur la poitrine, un pan sur le devant de la blouse et une grande poche.
    m = 0.014 * k

    def bavette(sg, t):
        return devant(h, 0.93 - 0.57 * t, sg * (0.060 + 0.038 * t) * k, m)
    s.etoffe(bavette, 10, 10, 0.010 * k, "tablier", h.poids_torse, trait=0.008)
    pan(h, "tablier", BLOUSE, (60, 54), h.zt(0.35), 0.50 * k, 0.016 * k)
    pan(h, "cuir", BLOUSE, (25, 27), zh - 0.085 * k, zh - 0.215 * k, 0.027 * k, centre=9, nu=8, nv=5)

    # Bretelles : elles montent de la bavette, passent sur les épaules et se croisent dans le dos.
    for c in (1, -1):
        pts = [devant(h, f, c * x * k, m + 0.004 * k) for f, x in ((0.88, 0.052), (1.00, 0.075), (1.08, 0.095),
                                                                 (1.13, 0.108), (1.16, 0.115))]
        pts.append(V(c * 0.118 * k, 0.0, h.zt(1.175) + 0.020 * k))
        pts += [dos(h, f, c * x * k, 0.014 * k) for f, x in ((1.16, 0.115), (1.13, 0.108), (1.05, 0.090),
                                                            (0.90, 0.062), (0.72, 0.028), (0.54, -0.004),
                                                            (0.37, -0.034))]
        s.tube(pts, [(0.015 * k, 0.006 * k)] * len(pts), "cuir", h.poids_torse, seg=8, lissage=30, trait=0.007)
        boucle = devant(h, 0.97, c * 0.064 * k, m + 0.012 * k)
        s.boite(boucle, (0.017 * k, 0.006 * k, 0.015 * k), "laiton", h.poids_torse, arrondi=4, trait=0.005)

    # Ceinture du tablier, par-dessus la blouse, avec sa boucle de laiton.
    f = 0.335
    a, b = h.largeur_torse(f)
    a, b, z = a + 0.024 * k, b + 0.024 * k, h.zt(f)
    s.tube([(a * math.cos(t), b * math.sin(t), z) for t in (TAU * i / 32 for i in range(32))],
           [(0.012 * k, 0.026 * k)] * 32, "cuir", h.poids_torse, seg=10, ferme=True, avant=(0, 0, 1), trait=0.008)
    y = -b - 0.012 * k
    lx, lz = 0.028 * k, 0.024 * k
    coins = [(-lx, -lz), (0, -lz), (lx, -lz), (lx, 0), (lx, lz), (0, lz), (-lx, lz), (-lx, 0)]
    s.tube([(x, y, z + dz) for x, dz in coins], [0.009 * k] * 8, "laiton", h.poids_torse, seg=8, ferme=True,
           avant=(0, -1, 0), trait=0.006)

    # Manches roulées au coude, gants de cuir.
    h.bras("blouse", bas="peau")
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co = h.cote(J["epaule"], c), h.cote(J["coude"], c)
        s.anneau(co + (ep - co) * 0.14, co - ep, h.rayon_a("bras", 0.86) + 0.005 * k, (0.012 * k, 0.024 * k), "blouse",
                 "bras." + sfx, trait=0.008)
    h.gants("gant", depart=0.70, evase=1.18, bourrelet=True, taille=1.0)

    h.jambes("pantalon", facteur=1.04)
    h.bottes("botte", hauteur=0.25, semelle="semelle", revers=False)

    # Fiole verte accrochée au tablier, sur le devant droit : elle suit le même os que lui.
    angle = -43
    centre = sur_la_jupe(h, BLOUSE, angle, zh - 0.080 * k, 0.062 * k)
    suit = poids_jupe(h, BLOUSE[0])(sur_la_jupe(h, BLOUSE, angle, zh - 0.14 * k, 0.03 * k))

    def porte(co):
        return suit
    s.boule(centre, (0.040 * k, 0.040 * k, 0.040 * k), "fiole", porte, u=16, v=10, trait=0.008)
    goulot = centre + V(0, 0, 0.034 * k)
    s.tube([goulot, goulot + V(0, 0, 0.040 * k)], [0.015 * k, 0.014 * k], "verre", porte, seg=10, debut="plat",
           fin="plat", trait=0.006)
    s.anneau(goulot + V(0, 0, 0.014 * k), (0, 0, 1), 0.018 * k, (0.006 * k, 0.008 * k), "cuir", porte, trait=0.005,
             seg=6, tours=12)
    s.tube([goulot + V(0, 0, 0.040 * k), goulot + V(0, 0, 0.060 * k)], [0.012 * k, 0.014 * k], "liege", porte, seg=10,
           debut="plat", trait=0.006, calotte=2)
    return h
