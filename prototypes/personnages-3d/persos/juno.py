"""Juno, la batteuse : crête de nattes violettes, veste violette, haut rouge à l'éclair, caisse claire à la hanche."""
import math

import atelier as A
import visage as F
from humain import Humain, V, TAU

PALETTE = {"peau": "#c0622e", "cheveux": "#9a3a98", "cheveux_ombre": "#9d4f2a", "lilas": "#b85ab4",
           "prune": "#6f2a78", "veste": "#8f3f9e", "doublure": "#f5deac", "haut": "#f0331f", "eclair": "#f6c967",
           "pantalon": "#6c244d", "ceinture": "#3d1230", "or": "#f2c14e", "sangle": "#3a3340",
           "caisse": "#e3261a", "peau_de_caisse": "#f5e6c0", "cercle": "#2a2440", "metal": "#cfc7ba",
           "basket": "#e3261a", "semelle": "#f5e6c0", "bois": "#f0c36a"}


def peindre(t):
    F.joues(t, couleur="#e2553a", force=0.30)
    F.sourcils(t, couleur="#1a1220", epaisseur=1.5, arc=3.0)
    F.yeux(t, iris="#4a2410", cils=3.4, fard=2.0)
    F.sourire(t, levres="#d8362a")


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
    côté `cote` (1 = gauche du personnage), devant comme dans le dos. Rend la fonction qui donne un point
    de la sangle et sa normale : 0 sur l'épaule, 0,5 à la hanche, le devant entre les deux."""
    k = h.k

    def ligne(t):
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
    return ligne


def natte(h, depart, arrivee, pend, rayon, mat, hauteur=0.055):
    """Une natte de la crête : elle naît sur le crâne dans la direction `depart`, passe par-dessus la tête
    jusqu'à la direction `arrivee`, puis pend de `pend` mètres. Son rayon change d'un nœud à l'autre."""
    k = h.k
    cles = [h.sur_le_crane(depart.slerp(arrivee, u), e * hauteur * k)
            for u, e in ((0.0, -0.2), (0.16, 0.6), (0.38, 1.0), (0.62, 1.0), (0.84, 0.86), (1.0, 0.76))]
    chute = V(0.10, 0.0, -1.0).normalized()
    cles.append(cles[-1] + chute * (0.5 * pend * k) + arrivee * (0.006 * k))
    cles.append(cles[-1] + chute * (0.5 * pend * k))
    r = rayon * k
    longueur = sum((b - a).length for a, b in zip(cles[:-1], cles[1:]))
    n = max(8, int(longueur / (r * 1.15)))
    rayons = [r * (1.0 if i % 2 else 0.74) for i in range(n)]
    rayons[0], rayons[-2], rayons[-1] = r * 0.6, r * 0.8, r * 0.5
    h.s.tube(A.catmull(cles, n), rayons, mat, "tete", seg=8, calotte=3, trait=0.007)


def construire(sortie):
    h = Humain("Juno", PALETTE, sortie, taille=1.60, tete=1.05, carrure=0.90, corpulence=0.96, bassin=1.04, cou=0.9,
               mains=0.95)
    k, s, J = h.k, h.s, h.J
    tete, rt, zh = J["tete"], J["RT"], J["hanche"].z
    h.haut = h.taille + 0.19 * k

    # Crâne rasé sur les côtés : la tête est peinte d'un brun ras au-dessus de la racine des cheveux.
    h.tete(peindre, machoire=0.30, menton=0.40)
    h.cou(rayon=0.050)

    # Crête : une bande de cheveux du front à la nuque, d'où partent les nattes. Elles naissent du côté
    # droit, passent par-dessus la tête et retombent toutes du côté gauche.
    def crete(p):
        lon = math.degrees(math.atan2(p.x, -p.y))
        lat = math.degrees(math.asin(max(-1, min(1, p.z))))
        return -0.38 < p.x < 0.30 and lat > h.racine_cheveux(abs(lon)) - 1
    s.boule(tete + V(0, 0.004, 0.004) * k, rt * 1.05 + V(0.004, 0.004, 0.004) * k, "prune", "tete", u=72, v=44,
            deforme=h._machoire, garder=crete, trait=0.008)

    def faite(m, cote=-0.30):
        """Direction d'un point de la crête : m = 0 devant, 90 au sommet, 180 derrière ; décalé vers la droite."""
        d = h.direction(0, m) if m <= 90 else h.direction(180, 180 - m)
        return (d + V(cote, 0, 0)).normalized()
    violets = ("cheveux", "lilas", "cheveux", "prune")
    dessous = ((46, 60, 22, 0.070), (58, 72, 16, 0.090), (70, 84, 12, 0.100), (82, 96, 10, 0.110),
               (94, 108, 8, 0.110), (106, 120, 6, 0.100), (118, 132, 4, 0.100), (130, 144, 0, 0.090),
               (142, 156, -6, 0.080), (154, 166, -14, 0.070), (166, 174, -22, 0.060), (178, 180, -30, 0.050))
    for i, (m, lon, lat, pend) in enumerate(dessous):
        natte(h, faite(m), h.direction(lon, lat), pend, 0.022, violets[i % 4])
    dessus = ((52, 62, 44), (74, 86, 40), (96, 110, 38), (118, 134, 36), (140, 156, 30))
    for i, (m, lon, lat) in enumerate(dessus):
        natte(h, faite(m, -0.40), h.direction(lon, lat), 0.035, 0.023, violets[(i + 1) % 4], hauteur=0.098)

    # Boucles d'oreilles dorées : un clou à droite, un anneau à gauche.
    lobe = V(rt.x * 0.99, rt.y * 0.10, -rt.z * 0.09 - 0.040 * k)
    s.boule(tete + V(-lobe.x, lobe.y, lobe.z), (0.016 * k, 0.016 * k, 0.016 * k), "or", "tete", u=12, v=8, trait=0.006)
    s.anneau(tete + lobe + V(0, 0, -0.014 * k), (0, 1, 0), 0.019 * k, (0.005 * k, 0.005 * k), "or", "tete",
             trait=0.005, seg=6, tours=16)

    # Haut rouge, pantalon prune, veste courte ouverte aux manches roulées sur une doublure crème.
    h.torse("haut", buste=0.20, taille_fine=0.92, bas="pantalon")
    h.veste("veste", haut=1.15, bas=0.50, ouverture=(30, 26), aise=0.017)
    col(h, "veste", ouvert=44)
    h.ceinture("ceinture", f=0.31, hauteur=0.022, epaisseur=0.011)
    h.bras("veste", bas="peau")
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co = h.cote(J["epaule"], c), h.cote(J["coude"], c)
        s.anneau(co + (ep - co) * 0.14, co - ep, h.rayon_a("bras", 0.86) + 0.005 * k, (0.012 * k, 0.024 * k),
                 "doublure", "bras." + sfx, trait=0.008)
    h.mains("peau")
    h.jambes("pantalon", facteur=1.08)
    h.bottes("basket", hauteur=0.27, semelle="semelle", revers=False)

    # Éclair jaune sur le haut, du côté gauche : la sangle passe à sa droite.
    eclair = [(-0.004, 0.080), (0.036, 0.080), (0.010, 0.016), (0.040, 0.016), (-0.024, -0.085), (-0.004, -0.012),
              (-0.036, -0.012)]
    a, b = h.largeur_torse(0.78)
    s.plaque((0.036 * k, -(b + 0.021 * k), h.zt(0.78)), (1, 0, 0), (0, -0.08, 1),
             [(x * 0.68 * k, y * 0.68 * k) for x, y in eclair], 0.010 * k, "eclair", h.poids_torse, trait=0.007)

    # Sangle de la caisse claire, de l'épaule droite à la hanche gauche, avec son anneau doré.
    sangle = bandouliere(h, "sangle", f_bas=0.07, marge=(0.030, 0.014))
    p, n = sangle(0.27)
    s.anneau(p + n * 0.006 * k, n, 0.018 * k, (0.005 * k, 0.005 * k), "or", h.poids_torse, trait=0.005, seg=6, tours=16)
    bas = sangle(0.5)[0]

    # Caisse claire rouge, contre la hanche gauche et penchée vers l'extérieur : les cuisses passent
    # à côté d'elle sans la toucher.
    axe = V(0.34, -0.28, 1.0).normalized()
    R, H = 0.108 * k, 0.104 * k
    C = V(bas.x + R * 1.12, -0.035 * k, zh - 0.068 * k)
    u = axe.cross(V(0, 1, 0)).normalized()
    v = axe.cross(u)
    s.tube([C - axe * (H / 2), C + axe * (H / 2)], [R, R], "caisse", "hanches", seg=28, debut="plat", fin="plat",
           trait=0.009)
    for sens in (1, -1):
        s.tube([C + axe * (sens * (H / 2 - 0.002 * k)), C + axe * (sens * (H / 2 + 0.012 * k))], [R * 0.97, R * 0.97],
               "peau_de_caisse", "hanches", seg=28, debut="plat", fin="plat", trait=0.006)
        s.anneau(C + axe * (sens * (H / 2 + 0.003 * k)), axe, R + 0.003 * k, (0.007 * k, 0.011 * k), "cercle",
                 "hanches", trait=0.007, seg=8, tours=28)
    for i in range(6):
        ang = TAU * (i + 0.5) / 6
        cote = (u * math.cos(ang) + v * math.sin(ang)) * (R + 0.004 * k)
        s.tube([C + cote - axe * (H / 2), C + cote + axe * (H / 2)], [0.006 * k, 0.006 * k], "metal", "hanches", seg=6,
               trait=0.005)
    # Crochet doré entre la sangle et le cercle de la caisse.
    s.anneau(bas + V(0.018 * k, -0.004 * k, -0.004 * k), (0, 1, 0), 0.020 * k, (0.006 * k, 0.006 * k), "or", "hanches",
             trait=0.005, seg=6, tours=14)

    # Les deux baguettes, glissées dans la poche arrière droite.
    a, b = h.largeur_torse(0.05)
    for dx, penche in ((-0.066, -0.10), (-0.092, -0.26)):
        pied = V(dx * k, b + 0.018 * k, h.zt(-0.02))
        bout = pied + V(penche * 0.24 * k, 0.030 * k, 0.24 * k)
        s.tube([pied, bout], [0.0085 * k, 0.0065 * k], "bois", "hanches", seg=8, trait=0.005)
        s.boule(bout, (0.011 * k, 0.011 * k, 0.014 * k), "bois", "hanches", u=10, v=7, trait=0.005)
    return h
