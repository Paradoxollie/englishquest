"""Atlas, l'ours polaire grimpeur : fourrure crème, baudrier, épaulière de glace et corde orange."""
import math

import numpy as np
from mathutils import Matrix, Vector

import atelier as A
import visage as F
from humain import Humain, V

PALETTE = {"peau": "#fbf1d7", "museau": "#fffaf0", "truffe": "#1d1a2b", "bouche": "#4a1512", "langue": "#e5675c",
           "oreille": "#d3bdd3", "sangle": "#5d5c96", "pantalon": "#39427c", "laiton": "#e5ac50",
           "corde": "#ed7019", "glace": "#6fd0e2", "glace_claire": "#c5eff2", "plaque": "#1f95b8",
           "griffe": "#2b2740"}

# Avancée du tronc selon la fraction de sa hauteur (les mêmes valeurs que le profil de `Humain.torse`).
_F = [-0.149, -0.037, 0.136, 0.285, 0.409, 0.558, 0.732, 0.906, 1.042, 1.130, 1.185, 1.208]
_Y = [0.000, 0.002, 0.004, 0.000, -0.002, -0.006, -0.013, -0.013, -0.006, 0.000, 0.002, 0.003]


def peindre(t):
    # Sourcils épais du dessin, en arc ouvert : un regard franc et gai.
    F.sourcils(t, couleur="#2b2740", x0=9, x1=32, y0=26.5, y1=27.0, epaisseur=2.1, arc=3.4)
    F.yeux(t, x=22, y=11, largeur=12.5, hauteur=11.5, iris="#8a5226", taille_iris=8.2, paupiere=10.5, incline=3)
    # Les joues remontent sous les yeux : le regard rit.
    for c in (1, -1):
        joue = t.ellipse(c * 23.5, -6.5, 15.5, 8.5, c * 6)
        t.remplir(joue, PALETTE["peau"])
        t.remplir(np.maximum(np.abs(joue) - 0.55, -3.0 - t.Y), "#2b2740")
    F.joues(t, couleur="#f2a9a4", x=37, y=-8, force=0.45, taille=(10, 6.0))


def sur_le_torse(h, f, angle, aise=0.0):
    """Point de la surface du tronc : fraction `f` de sa hauteur, angle en degrés (0 devant, positif à gauche)."""
    a, b = h.largeur_torse(f)
    y0 = float(np.interp(f, _F, _Y)) * h.k
    t = math.radians(angle)
    return V((a + aise) * math.sin(t), y0 - (b + aise) * math.cos(t), h.zt(f))


def sangle(h, etapes, demi, mat, aise=0.012, epaisseur=0.012, pas=40, trait=0.008):
    """Sangle plaquée sur le tronc. `etapes` : liste de (fraction du tronc, angle) par où elle passe.
    Rend les centres et les (fraction, angle) de chaque pas, pour y poser une boucle."""
    k = h.k
    ligne = A.catmull([Vector((f, a)) for f, a in etapes], pas + 1)
    centres = [sur_le_torse(h, p.x, p.y, aise * k) for p in ligne]
    z0, z1 = h.zt(0), h.zt(1)

    def surface(sg, t):
        j = min(pas, max(0, round(t * pas)))
        tg = centres[min(pas, j + 1)] - centres[max(0, j - 1)]
        ang = math.radians(ligne[j].y)
        dehors = V(math.sin(ang), -math.cos(ang), 0.0)
        q = centres[j] + tg.cross(dehors).normalized() * (sg * demi * k)
        # Le bord est ramené sur le tronc : la sangle en épouse le galbe.
        f = (q.z - z0) / (z1 - z0)
        a, b = h.largeur_torse(f)
        y0 = float(np.interp(f, _F, _Y)) * k
        a, b = a + aise * k, b + aise * k
        th = math.atan2(q.x / a, -(q.y - y0) / b)
        return V(a * math.sin(th), y0 - b * math.cos(th), q.z)
    h.s.etoffe(surface, 4, pas, epaisseur * k, mat, h.poids_torse, trait=trait)
    return centres, ligne


def gueule(s, centre, rayons, mat, menton, sourire=(26, 75), trait_levre=0.0050, os="tete"):
    """Museau souriant : une boule, un sourire relevé aux coins tracé dessus, et dessous une petite bouche
    ouverte (le fond sombre, un bout de langue, le menton). Rend la fonction qui donne un point du museau."""
    a, b, c = rayons

    def point(lon, lat):
        lo, la = math.radians(lon), math.radians(lat)
        return centre + V(a * math.sin(lo) * math.cos(la), -b * math.cos(lo) * math.cos(la), c * math.sin(la))
    s.boule(centre, rayons, mat, os, u=28, v=16, trait=0.009)
    monte, large = sourire
    ligne = [point(lon, -38 + monte * (abs(lon) / large) ** 1.6) for lon in np.linspace(-large, large, 19)]
    s.tube(ligne, [trait_levre] * len(ligne), "bouche", os, seg=6, trait=0.0)
    s.boule(centre + V(0, -0.535 * b, -0.735 * c), V(0.435 * a, 0.256 * b, 0.353 * c), "bouche", os, u=16, v=10, trait=0.0)
    s.boule(centre + V(0, -0.349 * b, -1.118 * c), V(0.500 * a, 0.535 * b, 0.324 * c), menton, os, u=18, v=10, trait=0.008)
    s.boule(centre + V(0, -0.651 * b, -0.926 * c), V(0.240 * a, 0.163 * b, 0.103 * c), "langue", os, u=12, v=8, trait=0.0)
    return point


def construire(sortie):
    tete = 1.26
    h = Humain("Atlas", PALETTE, sortie, taille=1.76, tete=tete, carrure=1.24, corpulence=1.28, bassin=1.16,
               jambes=0.56, bras=1.08, cou=0.55, mains=1.22, crane=(1.14, 1.02, 0.95), visage=0.94)
    k, s, J = h.k, h.s, h.J
    K = k * tete                      # échelle des pièces de la tête
    h.allure.update({"repos": "heros", "foulee": 0.92, "ecart_bras": 20.0})

    def touffe(base, sens, longueur, rayon, os):
        """Touffe de fourrure : un cône souple qui part de `base` dans le sens donné."""
        sens = Vector(sens).normalized()
        s.tube([base, base + sens * (longueur * 0.5) + V(0, 0, 0.006 * k), base + sens * longueur],
               [rayon, rayon * 0.86, rayon * 0.14], "peau", os, seg=8, lissage=6, calotte=3, trait=0.008)

    # ------------------------------------------------------------------ tête
    h.tete(peindre, oreilles=False, nez=None, machoire=0.85, menton=0.2)
    h.cou("peau", rayon=0.090)
    # Petites oreilles rondes, tournées vers l'extérieur.
    for c in (1, -1):
        p, d = h.sur_la_tete(c * 50, 50, 0.010 * K)
        rot = A.rz(c * 24)
        s.boule(p, V(0.050, 0.026, 0.050) * K, "peau", "tete", u=16, v=10, rot=rot, trait=0.008)
        s.boule(p + rot @ V(0, -0.016 * K, -0.004 * K), V(0.030, 0.014, 0.030) * K, "oreille", "tete", u=12, v=8,
                rot=rot, trait=0.0)
    # Museau rond, la truffe au bout, et dessous un sourire avec une petite bouche ouverte.
    p, d = h.sur_la_tete(0, -28)
    cm = p + V(0, -0.022 * K, 0)
    museau = gueule(s, cm, V(0.092, 0.086, 0.068) * K, "museau", "museau", trait_levre=0.0048 * K)
    s.boule(cm + V(0, -0.086 * 0.88, 0.068 * 0.42) * K, V(0.040, 0.027, 0.028) * K, "truffe", "tete", u=16, v=10,
            trait=0.006)
    s.tube([museau(0, 6), museau(0, -16), museau(0, -38)], [0.0040 * K] * 3, "bouche", "tete", seg=6, lissage=7, trait=0.0)
    # Touffes de fourrure sur les joues.
    for c in (1, -1):
        for lon, lat, L in ((80, -14, 0.070), (84, -32, 0.066), (72, -48, 0.056)):
            h.meche(c * lon, lat, L * tete, 0.036 * tete, mat="peau", elan=(c * 0.35, 0.0, -0.55), boucle=0.0)

    # ----------------------------------------------------------------- corps
    h.torse("peau", taille_fine=1.12, bas="pantalon", coupe=0.30)
    h.ceinture("sangle", f=0.31, hauteur=0.030, epaisseur=0.014, boucle=(0.036, 0.028), mat_boucle="laiton")
    h.bras("peau", facteur=1.10)
    h.mains("peau")
    h.jambes("pantalon", facteur=1.04)
    h.pieds("peau", longueur=0.26, largeur=0.078, hauteur=0.056)
    # Petite queue ronde.
    s.boule(sur_le_torse(h, 0.06, 180, 0.012 * k), V(0.046, 0.042, 0.046) * k, "peau", "hanches", u=12, v=8, trait=0.008)
    for c, sfx in ((1, "G"), (-1, "D")):
        ch = h.cote(J["cheville"], c)
        # Bas de pantalon et griffes des pattes.
        s.anneau(ch + V(0, 0, 0.035 * k), (0, 0, 1), h.rayon_a("tibia", 1.0) * 1.04 + 0.012 * k,
                 (0.012 * k, 0.020 * k), "pantalon", "tibia." + sfx, trait=0.008)
        bout = ch.y + 0.065 * k - 0.26 * k
        for dx in (-0.045, 0.0, 0.045):
            s.boule((ch.x + dx * k, bout + 0.004 * k, 0.034 * k), V(0.015, 0.024, 0.015) * k, "griffe", "pied." + sfx,
                    u=8, v=6, trait=0.004)
        # Poche à soufflet sur la cuisse, fermée par un bouton.
        ha, ge = h.cote(J["hanche"], c), h.cote(J["genou"], c)
        milieu = ha + (ge - ha) * 0.50
        x = milieu.x + c * (h.rayon_a("cuisse", 0.50) * 1.04 + 0.004 * k)
        s.boite((x, -0.004 * k, milieu.z), (0.020 * k, 0.058 * k, 0.062 * k), "pantalon", "cuisse." + sfx, arrondi=4,
                trait=0.008)
        s.boite((x + c * 0.004 * k, -0.004 * k, milieu.z + 0.044 * k), (0.022 * k, 0.064 * k, 0.022 * k), "pantalon",
                "cuisse." + sfx, arrondi=4, trait=0.007)
        s.boule((x + c * 0.026 * k, -0.004 * k, milieu.z + 0.036 * k), V(0.009, 0.009, 0.009) * k, "laiton",
                "cuisse." + sfx, u=8, v=6, trait=0.003)
        # Fourrure des coudes et des avant-bras : trois touffes tournées vers l'arrière.
        ep, co, po = (h.cote(J[n], c) for n in ("epaule", "coude", "poignet"))
        axe = (po - co).normalized()
        dehors, arriere = V(c, 0, 0), V(0, 1, 0)
        touffe(ep + (co - ep) * 0.80 + arriere * 0.045 * k, arriere * 0.9 + (co - ep).normalized() * 0.6 + dehors * 0.2,
               0.085 * k, 0.036 * k, "bras." + sfx)
        for part, longueur in ((0.14, 0.085), (0.40, 0.072), (0.64, 0.060)):
            touffe(co + (po - co) * part + (dehors * 0.4 + arriere * 0.9).normalized() * 0.030 * k,
                   dehors * 0.40 + arriere * 0.80 + axe * 0.55, longueur * k, 0.034 * k, "avant_bras." + sfx)

    # Fourrure du poitrail : une collerette de touffes au bas du cou, deux autres sur le pectoral droit.
    for f, angles in ((1.05, (-52, -31, -10, 11, 32, 150, 180, 210)), (0.90, (-38, -17))):
        for angle in angles:
            a = math.radians(angle)
            vers = V(math.sin(a), -math.cos(a), 0)
            touffe(sur_le_torse(h, f, angle, -0.012 * k), vers * 0.70 + V(0, 0, -1), 0.115 * k, 0.040 * k, "poitrine")

    # -------------------------------------------------------------- baudrier
    # La sangle part de la hanche droite, monte en travers du torse, passe l'épaule gauche et revient par le dos.
    centres, ligne = sangle(h, [(0.36, -82), (0.62, -24), (0.90, 26), (1.08, 56), (1.165, 90), (1.08, 124),
                                (0.90, 154), (0.62, 204), (0.36, 262)], 0.030, "sangle", pas=48)
    j = min(range(len(ligne)), key=lambda i: abs(ligne[i].y - 6))
    tg = (centres[j + 1] - centres[j - 1]).normalized()
    dehors = V(0, -1, 0)
    travers = tg.cross(dehors).normalized()
    rot = Matrix((travers, dehors, tg)).transposed()
    s.boite(centres[j] + dehors * 0.008 * k, (0.042 * k, 0.008 * k, 0.030 * k), "laiton", "poitrine", arrondi=5, rot=rot,
            trait=0.007)
    s.boite(centres[j] + dehors * 0.010 * k, (0.026 * k, 0.009 * k, 0.015 * k), "sangle", "poitrine", arrondi=5, rot=rot,
            trait=0.0)
    # Mousqueton pendu à la ceinture, devant à gauche.
    p = sur_le_torse(h, 0.235, 34, 0.022 * k)
    a = math.radians(34)
    s.anneau(p, (math.sin(a), -math.cos(a), 0), (0.036 * k, 0.022 * k), (0.007 * k, 0.007 * k), "laiton", "hanches",
             trait=0.005, seg=6, tours=16)

    # Corde lovée à la hanche droite : elle reste à plat sur le côté, hors du passage de la cuisse.
    a = math.radians(-84)
    dehors = V(math.sin(a), -math.cos(a), 0)
    centre = sur_le_torse(h, 0.17, -84, 0.072 * k)
    for i, (ra, rb, dy, dz) in enumerate(((0.086, 0.064, 0.0, 0.0), (0.074, 0.054, 0.008, -0.008),
                                          (0.080, 0.058, -0.008, 0.004))):
        s.anneau(centre + dehors * (0.010 * k * i) + V(0, dy, dz) * k, dehors + V(0, 0.10 * (i - 1), 0.06 * (1 - i)),
                 (ra * k, rb * k), (0.015 * k, 0.015 * k), "corde", "hanches", trait=0.007, seg=8, tours=20)
    # Le tour de corde qui tient le rouleau.
    haut_corde = centre + V(0, 0, 0.074 * k) + dehors * 0.010 * k
    s.anneau(haut_corde, (0, 1, 0), (0.032 * k, 0.030 * k), (0.012 * k, 0.012 * k), "corde", "hanches", trait=0.006,
             seg=8, tours=14)

    # --------------------------------------------------------------- épaulière
    ep = J["epaule"]
    r = h.rayon_a("bras", 0.0) * 1.10 + 0.004 * k
    s.boule(ep + V(0.014, 0, 0.022) * k, (r + 0.050 * k, r + 0.042 * k, r + 0.030 * k), "plaque", "poitrine", u=20, v=12,
            trait=0.010, garder=lambda q: q.z > -0.08 and q.x > -0.60)
    for dy in (-0.07, 0.07):
        s.boule(ep + V(0.014 + 0.050, dy, 0.022) * k + V(r * 0.78, 0, 0), V(0.011, 0.011, 0.011) * k, "laiton", "poitrine",
                u=8, v=6, trait=0.003)

    def cristal(base, direction, longueur, rayon, mat):
        d = Vector(direction).normalized()
        verts, faces = s.tube([base, base + d * (longueur * 0.55), base + d * longueur],
                              [rayon * 0.80, rayon, rayon * 0.10], mat, "poitrine", seg=5, calotte=2, trait=0.009)
        for face in faces:
            face.smooth = False

    cristal(ep + V(0.050, 0.012, 0.070) * k, (0.42, 0.05, 1.0), 0.27 * k, 0.058 * k, "glace")
    cristal(ep + V(0.095, -0.012, 0.050) * k, (1.0, -0.08, 0.55), 0.23 * k, 0.052 * k, "glace_claire")
    cristal(ep + V(0.040, -0.062, 0.060) * k, (0.34, -0.75, 0.80), 0.16 * k, 0.042 * k, "glace_claire")
    cristal(ep + V(0.055, 0.062, 0.060) * k, (0.55, 0.65, 0.80), 0.18 * k, 0.046 * k, "glace")
    return h
