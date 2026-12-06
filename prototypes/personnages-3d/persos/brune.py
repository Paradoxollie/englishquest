"""Brune, la gardienne des clés : béret et manteau matelassé bordeaux, épaulières dorées, ceinture verte,
grand bouclier rond à serrure porté dans le dos et trousseau de clés à la ceinture."""
import math

import numpy as np
from mathutils import Matrix

import visage as F
from atelier import lisse
from humain import Humain, V

PALETTE = {"peau": "#f6b47c", "roux": "#d9601f", "roux_ombre": "#b0441a", "gris": "#cfc4b8",
           "beret": "#a32a31", "manteau": "#9b262b", "pantalon": "#7c171c", "creme": "#f6dda2",
           "or": "#e3a83f", "laiton": "#9c6418", "vert": "#2b7f5f", "serrure": "#1b130f",
           "cuir": "#5e321b", "semelle": "#2e170d"}

# Racine des cheveux : une frange basse sur le front, les côtés couverts jusqu'à la mâchoire.
LIGNE = [(0, 34), (44, 34), (62, 22), (78, 0), (94, -18), (120, -30), (180, -40)]


def peindre(t):
    F.joues(t, couleur="#ee7c5c", force=0.50, x=35, taille=(12, 8))
    F.sourcils(t, couleur="#4c1c10", x0=9, x1=36, y0=21.5, y1=24.0, epaisseur=2.5, arc=2.6)
    F.yeux(t, iris="#2f6f66", cils=2.4, fard=1.6)
    F.taches(t, couleur="#c9602f", taille=1.25,
             points=((12, -12.5), (18, -16), (24, -12), (30, -16), (36, -12.5), (42, -16), (21, -20.5), (33, -20.5),
                     (7, -15.5)))
    F.sourire(t, largeur=20.5, hauteur=14, dents=5.2)


def _carre(h):
    """Coupe au carré : une coque ronde qui descend jusqu'à la mâchoire, puis de grosses mèches qui partent
    de sous le béret, suivent la coque et rebiquent vers l'extérieur. Les mèches des tempes sont grises."""
    k, s, hz = h.k, h.s, h.hasard
    T, rt = h.J["tete"], h.J["RT"]
    R = V(rt.x * 1.21, rt.y * 1.12, rt.z * 1.03)
    recul = 0.008 * k
    bord = [(0, 33), (46, 33), (61, 22), (73, 0), (84, -30), (180, -38)]

    def point(lon, lat, saillie=0.0):
        d = h.direction(lon, lat)
        return T + V(d.x * R.x, d.y * R.y + recul, d.z * R.z) + d * saillie

    def garder(p):
        lon = math.degrees(math.atan2(p.x, -p.y))
        lat = math.degrees(math.asin(max(-1, min(1, p.z))))
        return lat > float(np.interp(abs(lon), [q[0] for q in bord], [q[1] for q in bord]))

    s.boule(T + V(0, recul, 0), R, "roux_ombre", "tete", u=56, v=32, garder=garder, trait=0.008)

    # Côtés et nuque : de larges mèches plates descendent du béret jusqu'à la mâchoire et rebiquent.
    # Celle qui borde le visage est grise, plus fine.
    for a, large in ((65, 0.030), (79, 0.046), (96, 0.050), (114, 0.050), (132, 0.050), (150, 0.050), (167, 0.050),
                     (180, 0.046)):
        for c in ((1, -1) if a < 180 else (1,)):
            lon = c * a + hz.uniform(-2.0, 2.0)
            bas = -29 if a < 70 else -35 + hz.uniform(-2, 2)
            mat = "gris" if a < 70 else "roux"
            r = large * k * hz.uniform(0.95, 1.05)
            pts = [point(lon, lat, e * k) for lat, e in ((56, -0.014), (32, -0.002), (8, 0.004), (-14, 0.008),
                                                         (bas, 0.014))]
            dehors = V(math.sin(math.radians(lon)), -math.cos(math.radians(lon)), 0)
            pts.append(pts[-1] + dehors * 0.040 * k + V(0, 0, 0.014 * k))
            s.tube(pts, [(r * f, r * f * 0.50) for f in (0.7, 1, 1.05, 1, 0.86, 0.36)], mat, "tete", seg=10,
                   lissage=14, calotte=3, avant=dehors, trait=0.007)

    # Frange : des mèches courtes, toutes peignées vers la gauche du personnage.
    for lon in (-52, -38, -24, -10, 4, 18, 32, 46):
        r = 0.034 * k * hz.uniform(0.93, 1.07)
        pts = [point(lon - 4, 60, -0.012 * k), point(lon, 46, 0.0), point(lon + 5, 36, 0.004 * k),
               point(lon + 9, 28, 0.004 * k)]
        s.tube(pts, [r * 0.8, r, r * 0.9, r * 0.45], "roux", "tete", seg=10, lissage=10, calotte=3, trait=0.007)


def _beret(h):
    """Grand béret penché vers la droite et l'arrière du personnage, avec sa petite queue."""
    k, s = h.k, h.s
    T, rt = h.J["tete"], h.J["RT"]
    n = V(-0.26, 0.20, 1.0).normalized()
    rot = V(0, 0, 1).rotation_difference(n).to_matrix()
    base = T + n * (rt.z * 0.66) + V(0, 0.008 * k, 0)
    s.anneau(base, n, (rt.x * 1.02, rt.y * 0.96), (0.012 * k, 0.018 * k), "beret", "tete", trait=0.007, seg=8, tours=28)
    centre = base + n * (0.050 * k) + V(-0.038 * k, 0.026 * k, 0)
    s.boule(centre, (0.222 * k, 0.218 * k, 0.068 * k), "beret", "tete", u=32, v=16, rot=rot, trait=0.009)
    s.tube([centre + n * 0.058 * k, centre + n * 0.094 * k], [0.009 * k, 0.007 * k], "beret", "tete", seg=8,
           trait=0.005)


def _epaulieres(h):
    """Épaulières dorées : une coupole sur l'épaule et une lame sur le haut du bras. Elles suivent le bras."""
    k, s = h.k, h.s
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, coude = h.cote(h.J["epaule"], c), h.cote(h.J["coude"], c)
        os = "bras." + sfx
        axe = V(c * 0.42, 0, 1).normalized()
        rot = V(0, 0, 1).rotation_difference(axe).to_matrix()
        centre = ep + V(c * 0.016 * k, 0, 0.012 * k)
        R = V(0.114, 0.110, 0.090) * k
        s.boule(centre, R, "or", os, u=24, v=14, rot=rot, garder=lambda p: p.z > -0.30, trait=0.009)
        s.anneau(centre - axe * (0.30 * R.z), axe, (R.x * 0.954, R.y * 0.954), (0.009 * k, 0.011 * k), "laiton", os,
                 trait=0.006, seg=8, tours=24)
        d = (coude - ep).normalized()
        s.tube([ep + d * 0.050 * k, ep + d * 0.128 * k], [0.095 * k, 0.101 * k], "or", os, seg=16, debut="plat",
               fin="plat", trait=0.008)
        s.anneau(ep + d * 0.128 * k, d, 0.101 * k, (0.008 * k, 0.010 * k), "laiton", os, trait=0.006, seg=8, tours=24)
        for az in (-58, 0, 58):
            a, e = math.radians(az), math.radians(-4)
            p = V(c * math.cos(e) * math.cos(a) * R.x, math.sin(a) * math.cos(e) * R.y, math.sin(e) * R.z)
            s.boule(centre + rot @ p, (0.013 * k,) * 3, "laiton", os, u=8, v=6, trait=0.004)


def _bouclier(h):
    """Grand bouclier rond porté dans le dos : bord de laiton, rivets, cœur vert et serrure."""
    k, s = h.k, h.s
    R = 0.265 * k
    C = V(0, 0.232 * k, h.zt(0.50))
    os = "poitrine"
    s.boule(C, (R, 0.034 * k, R), "or", os, u=40, v=16, trait=0.010)
    s.anneau(C, (0, 1, 0), R * 0.985, (0.015 * k, 0.018 * k), "laiton", os, trait=0.008, seg=8, tours=36)
    s.anneau(C + V(0, 0.027 * k, 0), (0, 1, 0), R * 0.52, (0.011 * k, 0.010 * k), "laiton", os, trait=0.005, seg=8,
             tours=28)
    s.boule(C + V(0, 0.022 * k, 0), (R * 0.47, 0.020 * k, R * 0.47), "vert", os, u=24, v=10, trait=0.004)
    trou = [(0.034 * math.cos(a), 0.028 + 0.034 * math.sin(a)) for a in (math.radians(x) for x in range(-50, 231, 20))]
    trou += [(-0.030, -0.070), (0.030, -0.070)]
    s.plaque(C + V(0, 0.043 * k, 0), (-1, 0, 0), (0, 0, 1), [(x * k, y * k) for x, y in trou], 0.010 * k, "serrure",
             os, trait=0.004)
    for i in range(10):
        a = math.tau * (i + 0.5) / 10
        s.boule(C + V(R * 0.76 * math.cos(a), 0.022 * k, R * 0.76 * math.sin(a)), (0.015 * k,) * 3, "laiton", os,
                u=8, v=6, trait=0.004)


def _poids_jupe(h, nom="jupe"):
    """Les mêmes poids que la jupe de la base : une pièce posée dessus la suit sans la traverser."""
    k, zh = h.k, h.J["hanche"].z
    secteurs = ((".AG", 45), (".AD", -45), (".RG", 135), (".RD", -135))

    def poids(co):
        libre = lisse(0.0, 1.0, (zh + 0.02 * k - co.z) / (0.12 * k))
        w = {n: v * (1 - libre) for n, v in h.poids_torse(co).items()}
        angle = math.atan2(co.x, -co.y)
        for suffixe, centre in secteurs:
            w[nom + suffixe] = libre * max(0.0, math.cos(angle - math.radians(centre))) ** 2
        return w
    return poids


def _cles(h, bas, rayons_bas):
    """Trousseau pendu à la ceinture, sur le devant droit du manteau : un anneau et trois clés.
    Il porte les poids du pan de manteau : il le suit quand la jambe avance, sans le traverser."""
    k, s, J = h.k, h.s, h.J
    poids = _poids_jupe(h)
    z0, z1, zh, zg = h.zt(0.30), bas * k, J["hanche"].z, J["genou"].z
    a0, b0 = (x * 1.04 for x in h.largeur_torse(0.30))

    def sur_le_pan(azimut, z, saillie):
        """Point posé sur le pan (mêmes rayons que `h.jupe`) et direction vers l'extérieur."""
        t = (z0 - z) / (z0 - z1)
        e = max(0.0, t) ** 0.85
        ea, eb = h.largeur_torse((z - zh) / (J["epaule"].z - zh)) if z > zh - 0.03 * k else (0.0, 0.0)
        if z < zh + 0.06 * k:
            r = h.rayon_a("cuisse", min(1.0, max(0.0, (zh - z) / (zh - zg))))
            ea, eb = max(ea, J["hanche"].x + r), max(eb, r)
        a = max(a0 + (rayons_bas[0] * k - a0) * e, ea + 0.014 * k)
        b = max(b0 + (rayons_bas[1] * k - b0) * e, eb + 0.014 * k)
        g = math.radians(azimut)
        dehors = V(math.sin(g) / a, -math.cos(g) / b, 0).normalized()
        return V(a * math.sin(g), -b * math.cos(g) + 0.01 * k * t, z) + dehors * saillie, dehors

    azimut, zr = -36, h.zt(0.33) - 0.084 * k
    centre, n = sur_le_pan(azimut, zr, 0.018 * k)
    s.anneau(centre, n, 0.033 * k, (0.0065 * k, 0.0065 * k), "or", poids, trait=0.005, seg=6, tours=18)
    for i, ecart in enumerate((-14, 0, 14)):
        L = (0.150 if ecart == 0 else 0.126) * k
        e = (0.016 + 0.005 * i) * k
        pts = [sur_le_pan(azimut + ecart * j / 3, zr - 0.030 * k - L * j / 3, e)[0] for j in range(4)]
        s.tube(pts, [0.0078 * k] * 4, "or", poids, seg=6, trait=0.005)
        s.anneau(pts[0] + V(0, 0, 0.004 * k), n, 0.017 * k, (0.006 * k, 0.006 * k), "or", poids, trait=0.004, seg=6,
                 tours=14)
        _, n3 = sur_le_pan(azimut + ecart, zr - 0.030 * k - L, e)
        travers = V(0, 0, 1).cross(n3).normalized()
        s.boite(pts[-1] + travers * 0.016 * k + V(0, 0, 0.014 * k), (0.014 * k, 0.005 * k, 0.013 * k), "or", poids,
                arrondi=5, coupes=2, rot=Matrix((travers, n3, V(0, 0, 1))).transposed(), trait=0.004)


def construire(sortie):
    h = Humain("Brune", PALETTE, sortie, taille=1.50, tete=1.0, carrure=1.12, corpulence=1.30, bassin=1.25,
               jambes=0.52, cou=0.80, crane=(1.10, 1.0, 0.98))
    k, s = h.k, h.s
    h.allure["ecart_bras"] = 22.0

    h.tete(peindre, ligne=LIGNE, machoire=0.52, menton=0.18, oreilles=False, nez=(0.020, 0.024, 0.019))
    h.cou(rayon=0.060)
    _carre(h)
    _beret(h)

    # Chemisier crème sous le manteau fermé jusqu'à la taille ; le pan du manteau descend à mi-cuisse.
    h.torse("creme", buste=0.25, ventre=1.14, bas="pantalon")
    h.veste("manteau", haut=1.16, bas=0.36, ouverture=(15, 1), aise=0.026)
    BAS, RAYONS = 0.555, (0.272, 0.240)
    h.jupe("manteau", haut=0.30, bas=BAS, rayons_bas=RAYONS, plis=8, creux=0.006, anneaux=8)
    # Galon crème au bas du manteau : une bande posée sur le bord du pan, portée par les mêmes os.
    z_galon, z_taille = (BAS + 0.042) * k, h.zt(0.30)
    e = ((z_taille - z_galon) / (z_taille - BAS * k)) ** 0.85
    a0, b0 = (x * 1.04 / k for x in h.largeur_torse(0.30))
    h.jupe("creme", haut=(z_galon - h.zt(0)) / (h.zt(1) - h.zt(0)), bas=BAS - 0.004,
           rayons_haut=(a0 + (RAYONS[0] - a0) * e + 0.006, b0 + (RAYONS[1] - b0) * e + 0.011),
           rayons_bas=(RAYONS[0] + 0.006, RAYONS[1] + 0.011), plis=8, creux=0.0, anneaux=2, trait=0.006)

    def devant(sg, t, plus):
        """Point du bord de la veste (sg = 1 ou -1), décalé de `plus` degrés vers le côté."""
        f = 1.16 + (0.36 - 1.16) * t
        a, b = h.largeur_torse(f)
        ang = math.radians(sg * (180 - (15 + (1 - 15) * t) - plus))
        return V((a + 0.034 * k) * math.sin(ang), (b + 0.034 * k) * math.cos(ang), h.zt(f))
    for sg in (1, -1):
        s.tube([devant(sg, t, 0) for t in np.linspace(0.0, 0.92, 9)], [0.0075 * k] * 9, "creme", h.poids_torse, seg=6,
               trait=0.004)
        for t in (0.34, 0.60):
            s.boule(devant(sg, t, 15) + V(0, -0.004 * k, 0), (0.018 * k,) * 3, "or", h.poids_torse, u=10, v=7,
                    trait=0.005)
    # Col montant du chemisier.
    s.anneau((0, 0.002 * k, h.zt(1.185)), (0, -0.2, 1), (0.078 * k, 0.072 * k), (0.014 * k, 0.024 * k), "creme",
             "poitrine", trait=0.007, seg=10, tours=24)

    h.bras("manteau")
    for c, sfx in ((1, "G"), (-1, "D")):
        po, a, _, _ = h.repere_main(c)
        s.anneau(po - a * 0.022 * k, a, h.rayon_a("avant_bras", 1.0) + 0.008 * k, (0.012 * k, 0.022 * k), "creme",
                 "avant_bras." + sfx, trait=0.007)
    h.mains("peau", pose="poing")
    _epaulieres(h)

    # Large ceinture d'étoffe verte, nouée sur la hanche droite : un pan retombe le long du manteau.
    h.ceinture("vert", f=0.33, hauteur=0.046, epaisseur=0.027, boucle=(0.034, 0.030), mat_boucle="or")
    a, _ = h.largeur_torse(0.33)
    z0, L = h.zt(0.33), 0.32 * k
    x0 = -(a * 1.07 + 0.034 * k)
    s.boule((x0 + 0.012 * k, 0.010 * k, z0), (0.036 * k, 0.040 * k, 0.040 * k), "vert", h.poids_torse, u=12, v=8,
            trait=0.007)
    poids = h.chaine("pan", [V(x0 - 0.075 * k * i / 4, 0.012 * k, z0 - L * i / 4) for i in range(5)], "hanches",
                     genre="pendant")

    def pan(sg, t):
        demi = (0.040 + 0.014 * t) * k
        return V(x0 - 0.075 * k * t - 0.006 * k * math.cos(sg * math.pi) * t, 0.012 * k + sg * demi, z0 - L * t)
    s.etoffe(pan, 6, 12, 0.014 * k, "vert", poids, trait=0.008)

    h.jambes("pantalon", facteur=1.08)
    h.bottes("cuir", hauteur=0.19, semelle="semelle", ampleur=1.06)
    _bouclier(h)
    _cles(h, BAS, RAYONS)
    return h
