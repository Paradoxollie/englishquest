"""Silex, le dragon orange : cornes sombres, oreilles en nageoire, ailes rousses, long manteau sarcelle bordé
de fourrure, épaulières, foulard rouge et gantelet sombre. Un compagnon souriant, pas un monstre."""
import math

import numpy as np

import visage as F
from humain import Humain, V

PALETTE = {"peau": "#f07f2f", "ventre": "#f9b560", "nageoire": "#f9a54c", "corne": "#33293a", "bouche": "#5a1410",
           "langue": "#f0786a", "dent": "#fff6dc", "aile": "#a23c2b", "aile_os": "#cf5a2c", "manteau": "#3d9480",
           "fourrure": "#f8e6bd", "tunique": "#c9541c", "armure": "#eb9236", "cuivre": "#c9541c",
           "echarpe": "#b6342c", "pantalon": "#7f2313", "cuir": "#8a4a24", "gantelet": "#4a3a3c",
           "braise": "#f58a2c", "griffe": "#33293a"}
ROUX = "#8a2d12"

# Avancée du tronc selon la fraction de sa hauteur (les mêmes valeurs que le profil de `Humain.torse`).
_F = [-0.149, -0.037, 0.136, 0.285, 0.409, 0.558, 0.732, 0.906, 1.042, 1.130, 1.185, 1.208]
_Y = [0.000, 0.002, 0.004, 0.000, -0.002, -0.006, -0.013, -0.013, -0.006, 0.000, 0.002, 0.003]

# Contour d'une aile dans son plan : (vers le dehors, vers le haut), en mètres pour 1,665 m.
AILE = [(0.00, 0.00), (0.07, 0.17), (0.13, 0.36), (0.115, 0.44), (0.19, 0.37), (0.33, 0.30), (0.29, 0.17),
        (0.39, 0.04), (0.29, -0.05), (0.31, -0.24), (0.19, -0.20), (0.13, -0.36), (0.06, -0.22), (0.00, -0.18)]
# Contour d'une oreille en nageoire, à trois lobes.
NAGEOIRE = [(0.000, -0.045), (0.045, -0.070), (0.085, -0.050), (0.075, -0.015), (0.125, -0.005), (0.135, 0.035),
            (0.100, 0.050), (0.125, 0.095), (0.095, 0.125), (0.055, 0.105), (0.000, 0.065)]


def peindre(t):
    # Quelques écailles sur le front.
    for x, y in ((0, 47), (-15, 53), (15, 53), (-8, 62), (8, 62), (0, 71)):
        d = t.ellipse(x, y, 5.5, 4.5)
        t.remplir(np.maximum(np.abs(d) - 0.5, t.Y - y), "#c9541c")
    # Sourcils en arc ouvert et grands yeux d'ambre : un regard vif et gentil.
    F.sourcils(t, couleur=ROUX, x0=11, x1=37, y0=27.0, y1=27.5, epaisseur=1.9, arc=3.6)
    F.yeux(t, x=25, y=11, largeur=13.0, hauteur=11.5, iris="#f6b21f", taille_iris=8.4, paupiere=10.5, incline=5)
    for c in (1, -1):
        joue = t.ellipse(c * 26.5, -6.5, 16.0, 8.5, c * 6)
        t.remplir(joue, PALETTE["peau"])
        t.remplir(np.maximum(np.abs(joue) - 0.55, -3.0 - t.Y), ROUX)
    F.joues(t, couleur="#f4543a", x=41, y=-8, force=0.34, taille=(9.5, 6.0))


def sur_le_torse(h, f, angle, aise=0.0):
    """Point de la surface du tronc : fraction `f` de sa hauteur, angle en degrés (0 devant, positif à gauche)."""
    a, b = h.largeur_torse(f)
    y0 = float(np.interp(f, _F, _Y)) * h.k
    t = math.radians(angle)
    return V((a + aise) * math.sin(t), y0 - (b + aise) * math.cos(t), h.zt(f))


def gueule(s, centre, rayons, mat, menton, sourire=(26, 75), trait_levre=0.0050, os="tete"):
    """Museau souriant : une boule, un sourire relevé aux coins tracé dessus, et dessous une petite bouche
    ouverte (le fond sombre, un bout de langue, le menton). Rend la fonction qui donne un point du museau."""
    a, b, c = rayons

    def point(lon, lat):
        lo, la = math.radians(lon), math.radians(lat)
        return centre + V(a * math.sin(lo) * math.cos(la), -b * math.cos(lo) * math.cos(la), c * math.sin(la))
    s.boule(centre, rayons, mat, os, u=28, v=16, trait=0.009)
    monte, large = sourire
    ligne = [point(lon, -38 + monte * (abs(lon) / large) ** 1.6) for lon in np.linspace(-large, large, 21)]
    s.tube(ligne, [trait_levre] * len(ligne), "bouche", os, seg=6, trait=0.0)
    s.boule(centre + V(0, -0.535 * b, -0.735 * c), V(0.435 * a, 0.256 * b, 0.353 * c), "bouche", os, u=16, v=10, trait=0.0)
    s.boule(centre + V(0, -0.349 * b, -1.118 * c), V(0.500 * a, 0.535 * b, 0.324 * c), menton, os, u=18, v=10, trait=0.008)
    s.boule(centre + V(0, -0.651 * b, -0.926 * c), V(0.240 * a, 0.163 * b, 0.103 * c), "langue", os, u=12, v=8, trait=0.0)
    return point


def construire(sortie):
    tete = 1.15
    h = Humain("Silex", PALETTE, sortie, taille=1.68, tete=tete, carrure=0.98, corpulence=0.92, bassin=0.98,
               jambes=0.58, cou=1.05, mains=1.05, crane=(1.0, 1.04, 0.98), visage=0.90)
    k, s, J = h.k, h.s, h.J
    K = k * tete                      # échelle des pièces de la tête
    h.allure["repos"] = "heros"
    h.large = True

    # ------------------------------------------------------------------ tête
    h.tete(peindre, oreilles=False, nez=None, machoire=0.3, menton=0.3)
    h.cou("peau", rayon=0.052)
    # Long museau arrondi : naseaux, sourire qui remonte jusqu'aux joues, quatre petites dents qui dépassent.
    p, d = h.sur_la_tete(0, -25)
    cm = p + V(0, -0.040 * K, 0)
    monte, large = 34, 104
    museau = gueule(s, cm, V(0.076, 0.106, 0.062) * K, "peau", "ventre", sourire=(monte, large), trait_levre=0.0046 * K)
    for c in (1, -1):
        bosse = museau(c * 24, 44)
        s.boule(bosse, V(0.018, 0.020, 0.014) * K, "peau", "tete", u=10, v=6, trait=0.006)
        s.boule(bosse + V(c * 0.002, -0.014, 0.003) * K, V(0.0065, 0.0065, 0.0065) * K, "corne", "tete", u=6, v=4, trait=0.0)
        for lon, rayon, longueur in ((30, 0.0095, 0.024), (60, 0.0075, 0.017)):
            racine = museau(c * lon, -38 + monte * (lon / large) ** 1.6)
            s.tube([racine + V(0, 0, 0.005 * K), racine + V(0, -0.002 * K, -longueur * K)], [rayon * K, rayon * K * 0.28],
                   "dent", "tete", seg=8, calotte=3, trait=0.004)
    # Deux cornes sombres, recourbées vers l'arrière, et deux petites derrière.
    sommet = 0.0
    for c in (1, -1):
        base, d = h.sur_la_tete(c * 32, 62, -0.012 * K)
        pts = [base] + [base + V(c * x, y, z) * K for x, y, z in ((0.012, 0.035, 0.060), (0.030, 0.085, 0.100),
                                                                 (0.045, 0.140, 0.120), (0.050, 0.185, 0.155))]
        s.tube(pts, [0.031 * K, 0.027 * K, 0.020 * K, 0.013 * K, 0.006 * K], "corne", "tete", seg=10, lissage=10,
               trait=0.008)
        sommet = max(sommet, pts[-1].z)
        base, d = h.sur_la_tete(c * 62, 40, -0.010 * K)
        s.tube([base, base + V(c * 0.030, 0.035, 0.030) * K, base + V(c * 0.048, 0.080, 0.045) * K],
               [0.020 * K, 0.014 * K, 0.005 * K], "corne", "tete", seg=8, lissage=6, trait=0.007)
        # Oreille en nageoire, ouverte vers l'arrière.
        o, d = h.sur_la_tete(c * 84, 4, -0.012 * K)
        s.plaque(o, V(c * 0.74, 0.67, 0), V(0, 0, 1), [(x * K, y * K) for x, y in NAGEOIRE], 0.012 * K, "nageoire",
                 "tete", trait=0.008)
    h.haut = sommet + 0.05
    # Crête de trois pointes rondes derrière la tête.
    for lat, longueur in ((50, 0.050), (22, 0.056), (-6, 0.050)):
        base, d = h.sur_la_tete(180, lat, -0.012 * K)
        s.tube([base, base + (d + V(0, 0, 0.35)).normalized() * longueur * K], [0.024 * K, 0.006 * K], "aile", "tete",
               seg=8, calotte=3, trait=0.007)

    # ----------------------------------------------------------------- corps
    h.torse("tunique", taille_fine=0.96, bas="pantalon", coupe=0.16)
    h.bras("manteau")
    avant = set(s.bm.faces)
    h.mains("peau")
    # La main gauche porte le gantelet sombre : ses faces sont repeintes (le kit habille les deux mains pareil).
    m = s._mat("gantelet")
    for face in s.bm.faces:
        if face not in avant and face.calc_center_median().x > 0:
            face.material_index = m
    h.jambes("pantalon")
    h.pieds("peau", longueur=0.25, largeur=0.062, hauteur=0.050)
    for c, sfx in ((1, "G"), (-1, "D")):
        ch = h.cote(J["cheville"], c)
        bout = ch.y + 0.065 * k - 0.25 * k
        for dx in (-0.036, 0.0, 0.036):
            s.boule((ch.x + dx * k, bout + 0.004 * k, 0.030 * k), V(0.013, 0.022, 0.013) * k, "griffe", "pied." + sfx,
                    u=8, v=6, trait=0.004)
        s.anneau(ch + V(0, 0, 0.030 * k), (0, 0, 1), h.rayon_a("tibia", 1.0) + 0.010 * k, (0.010 * k, 0.018 * k),
                 "pantalon", "tibia." + sfx, trait=0.008)

    # Manteau : il enveloppe le tronc et s'ouvre devant sur la tunique.
    haut, bas, ouvert = 1.12, 0.30, (24.0, 10.0)

    def manteau(sg, t, plus=0.0):
        f = haut + (bas - haut) * t
        a, b = h.largeur_torse(f)
        aise = (0.013 + plus) * k
        ang = math.radians(sg * (180 - (ouvert[0] + (ouvert[1] - ouvert[0]) * t)))
        return V((a + aise) * math.sin(ang), float(np.interp(f, _F, _Y)) * k + (b + aise) * math.cos(ang), h.zt(f))
    s.etoffe(manteau, 28, 14, 0.012 * k, "manteau", h.poids_torse, trait=0.009)
    # Bordure de fourrure : elle descend les deux bords de devant et fait le tour du col.
    bord = ([manteau(-1, 0.84 * (1 - i / 8), 0.008) for i in range(8)]
            + [manteau(-1 + 2 * i / 16, 0, 0.012) for i in range(17)]
            + [manteau(1, 0.84 * i / 8, 0.008) for i in range(1, 9)])
    s.tube(bord, [0.019 * k] * 8 + [0.030 * k] * 17 + [0.019 * k] * 8, "fourrure", h.poids_torse, seg=10, lissage=56,
           trait=0.009)
    # Les pans du manteau : une jupe qui suit les jambes, avec sa bordure devant et son ourlet de fourrure.
    seg, anneaux = 40, 10
    verts, faces = h.jupe("manteau", haut=0.30, bas=0.52, rayons_bas=(0.235, 0.205), plis=8, creux=0.006, seg=seg,
                          anneaux=anneaux)
    m = s._mat("fourrure")
    for j in range(anneaux):
        for i in (29, 30):
            faces[j * seg + i].material_index = m
    ourlet = verts[-seg:]

    def poids_ourlet(co):
        proche = min(ourlet, key=lambda q: (q.co - co).length_squared)
        return {s.os[i]: w for i, w in proche[s.poids].items()}
    s.tube([q.co.copy() for q in ourlet], [0.021 * k] * seg, "fourrure", poids_ourlet, seg=8, ferme=True, avant=(0, 0, 1),
           trait=0.009)
    # Ceinture de cuir à grosse boucle ronde, et deux pattes à boucle en travers de la tunique.
    a, b = h.largeur_torse(0.31)
    s.anneau((0, 0, h.zt(0.31)), (0, 0, 1), (a + 0.024 * k, b + 0.024 * k), (0.011 * k, 0.026 * k), "cuir",
             h.poids_torse, trait=0.008, seg=8, tours=32)
    s.boule((0, -b - 0.040 * k, h.zt(0.31)), V(0.042, 0.012, 0.042) * k, "armure", h.poids_torse, u=16, v=8, trait=0.007)
    s.boule((0, -b - 0.046 * k, h.zt(0.31)), V(0.022, 0.010, 0.022) * k, "cuivre", h.poids_torse, u=12, v=6, trait=0.0)
    for f in (0.74, 0.57):
        q = sur_le_torse(h, f, 0, 0.018 * k)
        s.boite(q, (0.058 * k, 0.008 * k, 0.013 * k), "cuir", h.poids_torse, arrondi=5, trait=0.007)
        s.boite(q + V(0, -0.004 * k, 0), (0.015 * k, 0.010 * k, 0.018 * k), "armure", h.poids_torse, arrondi=5, trait=0.005)

    # Foulard rouge : le tour de cou et sa pointe sur la poitrine, dans l'échancrure du col.
    h.echarpe("echarpe", pans=0)
    s.boule(sur_le_torse(h, 1.03, 0, 0.012 * k), V(0.054, 0.022, 0.060) * k, "echarpe", "poitrine", u=14, v=10, trait=0.008)

    # Manches : revers de fourrure à droite, gantelet à gauche (crispin, liserés de braise, pointes aux jointures).
    for c, sfx in ((1, "G"), (-1, "D")):
        co, po = h.cote(J["coude"], c), h.cote(J["poignet"], c)
        axe = (po - co).normalized()
        if c < 0:
            s.anneau(po - axe * 0.022 * k, axe, h.rayon_a("avant_bras", 1.0) + 0.014 * k, (0.020 * k, 0.026 * k),
                     "fourrure", "avant_bras.D", trait=0.008)
            continue
        depart = co + (po - co) * 0.42
        r0, r1 = h.rayon_a("avant_bras", 0.42), h.rayon_a("avant_bras", 1.0)
        s.tube([depart, depart + (po - depart) * 0.45, po + axe * 0.012 * k],
               [r0 * 1.32, r0 * 1.12 + 0.004 * k, r1 + 0.008 * k], "gantelet", "avant_bras.G", seg=14, lissage=6,
               debut="plat", trait=0.009)
        s.anneau(depart, axe, r0 * 1.32, (0.016 * k, 0.020 * k), "fourrure", "avant_bras.G", trait=0.008)
        for part in (0.62, 0.84):
            s.anneau(co + (po - co) * part, axe, h.rayon_a("avant_bras", part) * 1.12 + 0.008 * k,
                     (0.004 * k, 0.005 * k), "braise", "avant_bras.G", trait=0.0, seg=6)
        g = k * h.echelle_mains
        po, a, e, f = h.repere_main(1)
        for df in (-0.024, 0.0, 0.024):
            pied = po + a * 0.086 * g + e * 0.022 * g + f * df * g
            s.tube([pied, pied + a * 0.040 * g + e * 0.014 * g], [0.0095 * g, 0.0025 * g], "gantelet", "main.G", seg=6,
                   calotte=3, trait=0.005)

    # Épaulières : une coque qui suit à moitié le bras, une lame dessous, deux rivets.
    r = h.rayon_a("bras", 0.0) + 0.002 * k
    for c, sfx in ((1, "G"), (-1, "D")):
        ep = h.cote(J["epaule"], c)
        moitie = {"poitrine": 0.5, "bras." + sfx: 0.5}
        s.boule(ep + V(c * 0.012, 0, 0.016) * k, (r + 0.042 * k, r + 0.038 * k, r + 0.028 * k), "armure",
                lambda co, w=moitie: w, u=20, v=12, trait=0.010, garder=lambda q, c=c: q.z > -0.12 and c * q.x > -0.55)
        s.boule(ep + V(c * 0.026, 0, -0.034) * k, (r + 0.032 * k, r + 0.032 * k, r + 0.030 * k), "armure", "bras." + sfx,
                u=20, v=12, trait=0.009, garder=lambda q, c=c: -0.45 < q.z < 0.30 and c * q.x > -0.25)
        for dy in (-0.045, 0.045):
            s.boule(ep + V(c * (0.012 + 0.036), dy, 0.016) * k + V(c * r * 0.80, 0, 0), V(0.009, 0.009, 0.009) * k,
                    "cuivre", lambda co, w=moitie: w, u=8, v=6, trait=0.003)

    # ----------------------------------------------------------------- ailes
    # Deux ailes à demi ouvertes dans le dos : une membrane découpée, le bras de l'aile et ses doigts.
    for c in (1, -1):
        o = V(c * 0.070 * k, 0.100 * k, h.zt(0.80))
        u = V(c * 0.80, 0.60, 0)

        def pt(x, y, o=o, u=u):
            return o + u * (x * k) + V(0, 0, y * k)
        s.plaque(o, u, V(0, 0, 1), [(x * k, y * k) for x, y in AILE], 0.010 * k, "aile", "poitrine", trait=0.009)
        s.tube([pt(-0.01, -0.02), pt(0.07, 0.17), pt(0.13, 0.36)], [0.024 * k, 0.018 * k, 0.014 * k], "aile_os",
               "poitrine", seg=8, lissage=7, trait=0.007)
        for bout in ((0.33, 0.30), (0.39, 0.04), (0.31, -0.24), (0.13, -0.36)):
            s.tube([pt(0.13, 0.36), pt(*bout)], [0.012 * k, 0.005 * k], "aile_os", "poitrine", seg=6, trait=0.005)
        s.tube([pt(0.13, 0.36), pt(0.112, 0.455)], [0.013 * k, 0.004 * k], "corne", "poitrine", seg=6, trait=0.005)

    # ----------------------------------------------------------------- queue
    zh = J["hanche"].z
    pts = [V(0, 0.085 * k, zh + 0.01 * k), V(0, 0.25 * k, zh - 0.14 * k), V(0, 0.42 * k, zh - 0.32 * k),
           V(0, 0.58 * k, zh - 0.43 * k), V(0, 0.74 * k, zh - 0.38 * k)]
    poids = h.chaine("queue", pts, "hanches", genre="queue")
    s.tube(pts, [0.060 * k, 0.052 * k, 0.040 * k, 0.027 * k, 0.014 * k], "peau", poids, seg=12, lissage=12, trait=0.009)
    s.boule(pts[-1] + V(0, 0.036 * k, 0.018 * k), V(0.011, 0.046, 0.034) * k, "aile", poids, u=12, v=8, trait=0.007)
    return h
