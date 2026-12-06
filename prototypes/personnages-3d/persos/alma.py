"""Alma, la guide de terrain : cheveux courts poivre et sel, veste verte aux manches roulées, sacoche rouge."""
import math

import visage as F
from atelier import lisse
from humain import Humain, V

PALETTE = {"peau": "#f0a05c", "cheveux": "#2d3138", "cheveux_ombre": "#1e2127", "argent": "#c8c5c1",
           "veste": "#588f74", "chemise": "#f8e6b4", "pantalon": "#404973",
           "sacoche": "#f05a42", "rabat": "#d9432f", "laiton": "#f2b94e", "brassard": "#f8be5c",
           "cuir": "#8a4a24", "semelle": "#4c2410"}


def peindre(t):
    F.joues(t, couleur="#ea6a52", force=0.42)
    F.sourcils(t, couleur="#1f2228", epaisseur=1.6, arc=2.8)
    F.yeux(t, x=23.5, iris="#6b3d1c", largeur=13.0, hauteur=9.8, taille_iris=7.5, cils=3.0, fard=1.8)
    # Pattes d'oie : un petit trait au coin de chaque œil, la seule ride d'Alma.
    for c in (1, -1):
        t.remplir(t.capsule((c * 42.0, 3.0), (c * 45.0, 4.0), 0.38), "#c97a3e")
    F.sourire(t, levres="#dd4c38")


def meche_coiffee(h, lon, lat, arc, rayon, mat, gonfle=0.040, onde=0.010, cote=1, pas=6):
    """Une grande mèche couchée sur le crâne, qui suit le sens du coiffage : du front vers le sommet,
    du sommet vers l'arrière, puis vers le bas sur la nuque. Elle part du point (lon, lat), parcourt
    `arc` degrés en ondulant, s'écarte du crâne de `gonfle` mètres et finit par une pointe relevée."""
    k = h.k
    d = h.direction(lon, lat)
    profil = (-0.25, 0.75, 1.0, 0.92, 0.80, 0.72, 0.80)
    pts = []
    for i in range(pas + 1):
        coiffage = V(0, 1, -(0.3 + 1.0 * lisse(-0.2, 0.9, d.y)))
        sens = coiffage - d * coiffage.dot(d)
        sens = sens.normalized() if sens.length > 1e-3 else V(0, 0, -1)
        travers = d.cross(sens)
        pts.append(h.sur_le_crane(d, gonfle * k * profil[i]) + travers * (onde * k * cote * math.sin(math.pi * i / 2)))
        if i < pas:
            d = (d + sens * math.tan(math.radians(arc / pas))).normalized()
    pts.append(pts[-1] + d * (0.024 * k) + sens * (0.018 * k))
    r = rayon * k
    h.s.tube(pts, [r * 0.6, r, r, r * 0.95, r * 0.86, r * 0.72, r * 0.5, r * 0.18], mat, "tete", seg=9, lissage=18,
             calotte=3, trait=0.008)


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


def bandouliere(h, mat, f_haut=1.203, f_bas=0.05, cote=1, marge=(0.026, 0.032), largeur=0.024, epaisseur=0.008):
    """Sangle en travers du tronc : elle passe sur l'épaule opposée à `cote` et descend à la hanche du
    côté `cote` (1 = gauche du personnage), devant comme dans le dos. Rend le point bas de la boucle."""
    k = h.k

    def ligne(t):
        # t de 0 à 0,5 : descente sur le devant ; de 0,5 à 1 : remontée dans le dos.
        u = 2 * t if t <= 0.5 else 2 * (1 - t)
        g = (1 - math.cos(math.pi * u)) / 2
        f = f_haut + (f_bas - f_haut) * g
        m = (marge[0] + (marge[1] - marge[0]) * g) * k
        a, b = h.largeur_torse(f)
        a, b = a + m, b + m
        a0 = h.largeur_torse(f_haut)[0] + marge[0] * k
        a1 = h.largeur_torse(f_bas)[0] + marge[1] * k
        x = max(-a, min(a, -a0 + (a1 + a0) * g))
        y = b * math.sqrt(max(0.0, 1 - (x / a) ** 2))
        if t <= 0.5:
            # Le devant du tronc est bombé : la sangle avance d'autant.
            bombe = max(0.0, 1 - abs(f - 0.82) / 0.42)
            y = -(y + (0.013 + 0.012 * h._buste) * k * bombe * (y / b))
        normale = V(x / a ** 2, y / b ** 2, 2.2 * max(0.0, f - 1.05) / a)
        return V(cote * x, y, h.zt(f)), V(cote * normale.x, normale.y, normale.z).normalized()

    def surface(sg, t):
        p, n = ligne(t)
        avant, apres = ligne(max(0.0, t - 0.004))[0], ligne(min(1.0, t + 0.004))[0]
        travers = (apres - avant).cross(n)
        travers = travers.normalized() if travers.length > 1e-9 else V(0, 0, 1)
        return p + travers * (sg * largeur * k / 2)
    h.s.etoffe(surface, 2, 72, epaisseur * k, mat, h.poids_torse, trait=0.007)
    return ligne(0.5)[0]


def construire(sortie):
    h = Humain("Alma", PALETTE, sortie, taille=1.66, tete=1.0, carrure=0.90, corpulence=1.0, bassin=1.05, cou=0.9,
               mains=0.95)
    k, s, J = h.k, h.s, h.J

    h.tete(peindre, machoire=0.32, menton=0.45, nez=(0.018, 0.024, 0.018))
    h.cou(rayon=0.051)

    # Cheveux courts et ondulés, noirs avec des mèches grises : de grandes mèches relevées sur le front
    # et rejetées en arrière, posées en rangs du front à la nuque comme des tuiles.
    N, G = "cheveux", "argent"
    h.calotte("cheveux")
    rangs = (
        # (départ : angle, hauteur au-dessus de la racine ou hauteur fixe), arc, rayon, gonflant, matière
        [(lon, None, 58, 0.046, 0.052, m) for lon, m in ((-50, N), (-30, G), (-10, N), (10, N), (30, G), (50, N))]
        + [(lon, None, 50, 0.040, 0.036, m) for lon, m in ((-83, N), (-67, G), (67, G), (83, N))]
        + [(lon, lat, 58, 0.046, 0.044, m) for lon, lat, m in ((-70, 62, N), (-28, 78, G), (28, 78, N), (70, 62, N))]
        + [(lon, 30, 50, 0.042, 0.036, m) for lon, m in ((-100, N), (100, N))]
        + [(lon, lat, 55, 0.042, 0.036, m) for lon, lat, m in ((-150, 28, G), (180, 35, N), (150, 28, N))]
        + [(lon, -2, 30, 0.036, 0.030, m) for lon, m in ((-118, N), (118, G))])
    for i, (lon, lat, arc, rayon, gonfle, mat) in enumerate(rangs):
        if lat is None:
            lat = h.racine_cheveux(abs(lon)) + 2
        meche_coiffee(h, lon, lat, arc, rayon, mat, gonfle=gonfle, cote=1 if i % 2 else -1)

    # Veste de terrain fermée jusqu'à la poitrine, ouverte au col sur une chemise crème ; elle s'arrête
    # aux hanches, là où les cuisses commencent, pour que la course ne la traverse pas.
    h.torse("chemise", buste=0.24, taille_fine=0.94, bas="pantalon")
    h.jupe("veste", haut=0.30, bas=0.778, rayons_bas=(0.176, 0.140), plis=6, creux=0.004, nom="basque")
    h.veste("veste", haut=0.76, bas=0.22, ouverture=0, aise=0.018, evase=0.006)
    h.veste("veste", haut=1.15, bas=0.76, ouverture=(21, 1), aise=0.018)
    col(h, "veste")

    # Manches roulées au coude.
    h.bras("veste", bas="peau")
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co = h.cote(J["epaule"], c), h.cote(J["coude"], c)
        s.anneau(co + (ep - co) * 0.14, co - ep, h.rayon_a("bras", 0.86) + 0.005 * k, (0.012 * k, 0.024 * k), "veste",
                 "bras." + sfx, trait=0.008)
    h.mains("peau")

    # Brassard jaune sur le bras gauche : une pièce de tissu qui épouse le bras.
    ep, co = J["epaule"], J["coude"]
    axe = (co - ep).normalized()
    dehors = (V(1, 0, 0) - axe * axe.x).normalized()
    devant = axe.cross(dehors)

    def brassard(sg, t):
        f = 0.36 + 0.24 * t
        r = h.rayon_a("bras", f) + 0.005 * k
        ang = math.radians(sg * 58)
        return ep + (co - ep) * f + (dehors * math.cos(ang) + devant * math.sin(ang)) * r
    s.etoffe(brassard, 8, 3, 0.008 * k, "brassard", "bras.G", trait=0.007)

    h.jambes("pantalon", facteur=1.05)
    h.bottes("cuir", hauteur=0.275, semelle="semelle", revers=False)

    # Sacoche rouge en bandoulière, sur la hanche gauche.
    bas = bandouliere(h, "sacoche")
    x, y, z = bas.x + 0.040 * k, 0.004 * k, J["hanche"].z - 0.058 * k
    s.boite((x, y, z), (0.048 * k, 0.106 * k, 0.090 * k), "sacoche", "hanches", arrondi=3.2, trait=0.009)
    s.boite((x + 0.010 * k, y, z + 0.032 * k), (0.046 * k, 0.110 * k, 0.062 * k), "rabat", "hanches", arrondi=3.2,
            trait=0.008)
    s.boite((x + 0.054 * k, y, z - 0.014 * k), (0.008 * k, 0.020 * k, 0.024 * k), "laiton", "hanches", arrondi=4,
            trait=0.006)
    # Anneaux de laiton qui tiennent la sangle.
    for dy in (-0.070, 0.070):
        s.anneau((bas.x + 0.006 * k, y + dy * k, z + 0.094 * k), (1, 0, 0), 0.016 * k, (0.005 * k, 0.005 * k),
                 "laiton", "hanches", trait=0.005, seg=6, tours=14)
    return h
