"""Zenith, la dame phalène : tête et collerette de fourrure crème, loup sombre aux grands yeux dorés,
deux antennes en plume d'or, robe violette et or, ailes de papillon sarcelle et violettes dans le dos."""
import math

import numpy as np

import humain
import visage as F
from atelier import lisse, rx, rz
from humain import Humain, V

TAU = 2 * math.pi
PALETTE = {"peau": "#f8dcb4", "cheveux": "#fcefd2", "cheveux_ombre": "#f0dcae",
           "or": "#f3c44e", "or_fonce": "#c9952c", "corsage": "#7b3a76", "robe": "#a8548d", "voile": "#5a488a",
           "vert": "#3f9c7c", "sarcelle": "#4a8f86", "aile": "#7d4690", "amethyste": "#b56cc4"}
MASQUE = "#2b2542"

# La fourrure descend bas sur les tempes et couvre les oreilles.
LIGNE = [(0, 41), (36, 41), (56, 30), (72, 10), (88, -12), (112, -30), (180, -42)]
BALAYAGE = 42          # les ailes partent vers l'arrière de tant de degrés : les bras passent devant


def peindre(t):
    F.joues(t, couleur="#f29a9a", force=0.42, y=-20)
    F.loup(t, MASQUE, x=25.5, y=6.5, taille=(32.5, 19.5), incline=14, fondu=10)
    t.remplir(np.maximum(np.abs(t.X) - (44 - t.Y) * 0.36, 16 - t.Y), MASQUE)      # pointe du loup sur le front
    # Grands yeux d'or : le blanc est un or pâle, l'iris un or soutenu, et une vraie pupille pour le regard.
    F.yeux(t, x=25.5, y=5.5, largeur=15.2, hauteur=11.4, iris="#eeb02f", taille_iris=8.8, incline=9, paupiere=7.6,
           cils=4.0, fard=2.0, blanc="#fdf2c4")
    F.sourire(t, y=-30, largeur=14.5, hauteur=11.5, dents=4.0, levres="#a8508a")


def _plumes(h):
    """Deux antennes en plume d'or : elles montent du front, s'écartent et retombent en panache.
    Le bord dentelé rappelle les barbes d'une plume."""
    k, s = h.k, h.s
    sommet = 0.0
    for c in (1, -1):
        base, d = h.sur_la_tete(c * 17, 58)
        L, n = 0.70 * k, 20
        pts = [base - d * 0.02 * k]
        for i in range(n):
            a = math.radians(12 + 126 * ((i + 0.5) / n) ** 1.8)
            pts.append(pts[-1] + V(c * math.sin(a), 0.08, math.cos(a)).normalized() * (L / n))

        def surface(sg, t, pts=pts):
            u = t * n
            i = min(int(u), n - 1)
            q = pts[i].lerp(pts[i + 1], u - i)
            travers = (pts[i + 1] - pts[i]).normalized().cross(V(0, -1, 0)).normalized()
            barbes = 1.0 - 0.24 * ((t * 10) % 1.0)
            demi = 0.050 * k * math.sin(math.pi * min(1.0, t) ** 0.85) ** 0.75 * barbes + 0.004 * k
            return q + travers * (sg * demi) + V(0, 0.016 * k * abs(sg), 0)
        s.etoffe(surface, 4, 50, 0.009 * k, "or", "tete", trait=0.007)
        s.tube([p + V(0, -0.006 * k, 0) for p in pts[::2]], [0.007 * k] * 10 + [0.003 * k], "or_fonce", "tete", seg=6,
               lissage=16, trait=0.003)
        sommet = max(sommet, max(p.z for p in pts) + 0.06 * k)
    return sommet


def _collerette(h):
    """Grande collerette de fourrure : deux rangs de touffes pointues autour du cou et sur les épaules."""
    k, s, hz = h.k, h.s, h.hasard
    rangs = ((1.20, 9, (0.064, 0.060), 0.105, 0.046, -0.05), (1.10, 12, (0.088, 0.076), 0.155, 0.056, 0.38))
    for z_f, nombre, (ra, rb), longueur, r, plonge in rangs:
        z = h.zt(z_f)
        for i in range(nombre):
            a = TAU * (i + 0.5) / nombre + hz.uniform(-0.07, 0.07)
            dehors = V(math.sin(a), -math.cos(a), 0)
            base = V(ra * k * dehors.x, rb * k * dehors.y + 0.006 * k, z)
            sens = (dehors + V(0, 0, -plonge)).normalized()
            L = longueur * k * hz.uniform(0.85, 1.15)
            rr = r * k * hz.uniform(0.9, 1.1)
            pts = [base, base + sens * L * 0.40, base + sens * L * 0.80, base + sens * L - V(0, 0, 0.010 * k)]
            s.tube(pts, [rr * 0.85, rr, rr * 0.60, 0.007 * k], "cheveux", "poitrine", seg=9, lissage=9, calotte=3,
                   trait=0.008)


def _rayon(contour, foyer, angle):
    """Distance du foyer au contour dans une direction (le contour est étoilé autour du foyer)."""
    dx, dy = math.cos(angle), math.sin(angle)
    loin = 0.0
    for i in range(len(contour)):
        (x0, y0), (x1, y1) = contour[i], contour[(i + 1) % len(contour)]
        ex, ey, px, py = x1 - x0, y1 - y0, x0 - foyer[0], y0 - foyer[1]
        det = ex * dy - ey * dx
        if abs(det) < 1e-9:
            continue
        r, f = (ex * py - ey * px) / det, (dx * py - dy * px) / det
        if r > 0 and -1e-6 <= f <= 1 + 1e-6:
            loin = max(loin, r)
    return loin


def _arrondir(contour, passes=2):
    """Adoucit un contour fermé en coupant ses coins."""
    for _ in range(passes):
        doux = []
        for i in range(len(contour)):
            (x0, y0), (x1, y1) = contour[i], contour[(i + 1) % len(contour)]
            doux += [(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1), (0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1)]
        contour = doux
    return contour


# Contours des ailes dans leur plan (x vers l'extérieur, y vers le haut), en mètres pour 1,665 m.
AILE_HAUT = _arrondir([(0.00, -0.04), (0.01, 0.18), (0.07, 0.40), (0.18, 0.55), (0.32, 0.61), (0.46, 0.58),
                       (0.56, 0.48), (0.60, 0.33), (0.58, 0.17), (0.49, 0.04), (0.34, -0.04), (0.16, -0.07)])
AILE_BAS = _arrondir([(0.00, 0.03), (0.16, 0.04), (0.33, -0.03), (0.44, -0.14), (0.46, -0.29), (0.40, -0.44),
                      (0.28, -0.56), (0.15, -0.60), (0.05, -0.52), (0.00, -0.30)])


def _charniere(h, c):
    b = math.radians(BALAYAGE)
    return V(c * 0.035 * h.k, 0.100 * h.k, h.zt(0.80)), V(c * math.cos(b), math.sin(b), 0), V(c * math.sin(b), -math.cos(b), 0)


def _aile(h, c, os, contour, foyer, secteurs, couleurs, recul=0.0):
    """Une aile plate : un fond d'or, puis des cellules de couleur entre lesquelles l'or dessine les nervures."""
    k, s = h.k, h.s
    origine, u, devant = _charniere(h, c)
    origine = origine - devant * (recul * k)

    def piece(points, epaisseur, mat, trait):
        s.plaque(origine, u, (0, 0, 1), [(x * k, y * k) for x, y in points], epaisseur * k, mat, os, trait=trait)

    def arc(a0, a1, f):
        points = []
        for j in range(7):
            a = math.radians(a0 + (a1 - a0) * (0.07 + 0.86 * j / 6))
            r = f * _rayon(contour, foyer, a)
            points.append((foyer[0] + r * math.cos(a), foyer[1] + r * math.sin(a)))
        return points
    piece(contour, 0.010, "or", 0.008)
    for (a0, a1), (dedans, dehors) in zip(secteurs, couleurs):
        piece(arc(a0, a1, 0.52) + arc(a0, a1, 0.15)[::-1], 0.018, dedans, 0.002)
        piece(arc(a0, a1, 0.91) + arc(a0, a1, 0.58)[::-1], 0.018, dehors, 0.002)


def _decor(h, c, os, contour, foyer):
    """Un croissant de lune et deux étoiles d'or sur l'aile du haut, comme sur le dessin."""
    k, s = h.k, h.s
    origine, u, _ = _charniere(h, c)

    def place(angle, f):
        a = math.radians(angle)
        r = f * _rayon(contour, foyer, a)
        return foyer[0] + r * math.cos(a), foyer[1] + r * math.sin(a)

    def piece(points):
        s.plaque(origine, u, (0, 0, 1), [(x * k, y * k) for x, y in points], 0.026 * k, "or", os, trait=0.002)
    (mx, my), R1, R2, d = place(47, 0.745), 0.052, 0.042, 0.025
    x = (R1 * R1 - R2 * R2 + d * d) / (2 * d)
    y = math.sqrt(R1 * R1 - x * x)
    t0, t1 = math.atan2(y, x), math.atan2(y, x - d)
    lune = [(mx + R1 * math.cos(a), my + R1 * math.sin(a)) for a in np.linspace(t0, TAU - t0, 17)]
    lune += [(mx + d + R2 * math.cos(a), my + R2 * math.sin(a)) for a in np.linspace(TAU - t1, t1, 13)[1:-1]]
    piece(lune)
    for angle, f, r in ((25, 0.36, 0.034), (67, 0.36, 0.030)):
        ex, ey = place(angle, f)
        piece([(ex + (r if j % 2 == 0 else r * 0.34) * math.cos(TAU * j / 8),
                ey + (r if j % 2 == 0 else r * 0.34) * math.sin(TAU * j / 8)) for j in range(8)])


def _ailes(h):
    """Quatre ailes rigides, chacune sur son os : les mouvements les font battre (voir `_battre`)."""
    k = h.k
    haut = [(-8, 14), (14, 36), (36, 58), (58, 78), (78, 98)]
    bas = [(0, -22), (-22, -44), (-44, -64), (-64, -82), (-82, -97)]
    for c, sfx in ((1, "G"), (-1, "D")):
        origine, u, _ = _charniere(h, c)
        for nom in ("aile_haut.", "aile_bas."):
            h.os_en_plus.append((nom + sfx, origine, origine + u * 0.30 * k, "poitrine"))
        _aile(h, c, "aile_bas." + sfx, AILE_BAS, (0.05, -0.04), bas,
              [("sarcelle", "aile"), ("sarcelle", "aile"), ("aile", "sarcelle"), ("sarcelle", "aile"),
               ("sarcelle", "aile")], recul=0.016)
        _aile(h, c, "aile_haut." + sfx, AILE_HAUT, (0.05, 0.03), haut,
              [("aile", "aile"), ("aile", "sarcelle"), ("aile", "sarcelle"), ("aile", "sarcelle"),
               ("aile", "sarcelle")])
        _decor(h, c, "aile_haut." + sfx, AILE_HAUT, (0.05, 0.03))
    h.hors_sol.append("aile")


def _battre(h):
    """Ajoute le battement des ailes aux mouvements communs. Les ailes du bas se relèvent vers l'arrière
    en course, en saut et surtout en glissade, où elles traîneraient sinon sous le sol."""
    base = h.animer

    def avec_ailes(nom, fonction):
        def pose_de(hh, i, n):
            pose = fonction(hh, i, n)
            o = TAU * i / n
            if nom == "course":
                ouvre, leve = 6 + 9 * math.sin(2 * o), 24 + 6 * math.sin(2 * o - 0.6)
            elif nom == "saut":
                u = i / (n - 1)
                ouvre, leve = -6 - 8 * math.sin(math.pi * u), 22 + 40 * u
            elif nom == "glissade":
                ouvre, leve = 14 + 2 * math.sin(o), 98
            else:
                ouvre, leve = 4 * math.sin(o), 3 + 2 * math.sin(o)
            for c, sfx in ((1, "G"), (-1, "D")):
                pose["aile_haut." + sfx] = rz(c * ouvre)
                pose["aile_bas." + sfx] = rx(leve) @ rz(c * ouvre * 0.6)
            return pose
        return pose_de

    def animer(mouvements=None):
        return base([(nom, n, avec_ailes(nom, f)) for nom, n, f in (mouvements or humain.MOUVEMENTS)])
    h.animer = animer


def _surjupe(h, mat, haut, bas, rayons_bas, ouverture, aise=0.016, nom="jupe", lisere=None):
    """Jupe de dessus ouverte devant, portée par les os de la jupe `nom` (à créer d'abord avec `h.jupe`).
    `ouverture` : demi-angles de la fente, en haut et en bas."""
    k, J = h.k, h.J
    z0, z1 = h.zt(haut), bas * k
    zh, zg = J["hanche"].z, J["genou"].z
    a0, b0 = (x * 1.04 + aise * k for x in h.largeur_torse(haut))
    a1, b1 = rayons_bas[0] * k, rayons_bas[1] * k
    secteurs = ((".AG", 45), (".AD", -45), (".RG", 135), (".RD", -135))

    def poids(co):
        libre = lisse(0.0, 1.0, (zh + 0.02 * k - co.z) / (0.12 * k))
        w = {n: v * (1 - libre) for n, v in h.poids_torse(co).items()}
        angle = math.atan2(co.x, -co.y)
        for suffixe, centre in secteurs:
            w[nom + suffixe] = libre * max(0.0, math.cos(angle - math.radians(centre))) ** 2
        return w

    def gabarit(z):
        ea, eb = h.largeur_torse((z - zh) / (J["epaule"].z - zh)) if z > zh - 0.03 * k else (0.0, 0.0)
        if z < zh + 0.06 * k:
            u = (zh - z) / (zh - zg)
            r = h.rayon_a("cuisse", min(1.0, max(0.0, u))) if u <= 1 else h.rayon_a("tibia", min(1.0, u - 1))
            ea, eb = max(ea, J["hanche"].x + r), max(eb, r)
        return ea + (0.014 + aise) * k, eb + (0.014 + aise) * k

    def surface(sg, t):
        z = z0 + (z1 - z0) * t
        e = t ** 0.85
        ga, gb = gabarit(z)
        a, b = max(a0 + (a1 - a0) * e, ga), max(b0 + (b1 - b0) * e, gb)
        ang = math.radians(sg * (180 - (ouverture[0] + (ouverture[1] - ouverture[0]) * t)))
        return V(a * math.sin(ang), b * math.cos(ang) + 0.01 * k * t, z)
    h.s.etoffe(surface, 40, 14, 0.010 * k, mat, poids, trait=0.009)
    if lisere:
        for sg in (1, -1):
            h.s.tube([surface(sg, t) for t in np.linspace(0, 1, 12)], [0.010 * k] * 12, lisere, poids, seg=6, trait=0.004)
        h.s.tube([surface(sg, 1.0) for sg in np.linspace(-1, 1, 41)], [0.010 * k] * 41, lisere, poids, seg=6, trait=0.004)


def construire(sortie):
    h = Humain("Zenith", PALETTE, sortie, taille=1.66, tete=1.0, carrure=0.88, corpulence=0.92, bassin=1.05,
               cou=0.95, mains=0.95)
    k, s = h.k, h.s
    h.large = True
    h.allure["foulee"] = 0.8          # petits pas : la robe longue reste souple

    h.tete(peindre, ligne=LIGNE, machoire=0.0, menton=0.25, oreilles=False, nez=(0.015, 0.021, 0.015))
    h.cou(rayon=0.046)
    # Fourrure de la tête : une calotte et de grandes mèches souples, plus deux toupets sur les côtés.
    h.calotte("cheveux", gonfle=1.06)
    h.meches(((72, 4), (50, 7), (28, 9), (6, 9), (-16, 7)), longueur=(0.110, 0.150), rayon=(0.046, 0.058),
             elan=(0.0, 0.25, 0.35), boucle=(0.15, 0.30), avant=0.25, desordre=0.10)
    for c in (1, -1):
        h.meche(c * 60, 42, 0.18, 0.058, elan=(c * 0.55, 0.1, 0.7), boucle=0.2, sens=c)
    h.haut = _plumes(h) + 0.05

    def devant(f, angle, saillie=0.006):
        """Point du devant du corsage, à la fraction f du tronc et à `angle` degrés du milieu."""
        a, b = h.largeur_torse(f)
        avance = float(np.interp(f, [0.29, 0.41, 0.56, 0.73, 0.91, 1.04], [0.0, 0.002, 0.006, 0.013, 0.013, 0.006])) * k
        g = math.radians(angle)
        return V((a + saillie * k) * math.sin(g), -(b + avance + saillie * k) * math.cos(g), h.zt(f))

    h.torse("corsage", buste=0.35, taille_fine=0.86, bas="robe")
    # Encolure en V et joyau d'améthyste.
    for c in (1, -1):
        s.tube([devant(1.04, c * 48), devant(0.92, c * 30), devant(0.80, c * 12), devant(0.72, 0, 0.004)],
               [0.008 * k] * 4, "or", h.poids_torse, seg=6, lissage=10, trait=0.004)
        p = devant(0.86, c * 44, 0.012)
        s.boule(p, (0.026 * k, 0.018 * k, 0.030 * k), "vert", h.poids_torse, u=12, v=8, trait=0.005)
        s.anneau(p, (c * 0.55, -1, 0.2), 0.027 * k, (0.007 * k, 0.007 * k), "or", h.poids_torse, trait=0.004, seg=6,
                 tours=16)
    joyau = devant(0.70, 0, 0.004)
    for demi, epaisseur, mat in (((0.028, 0.050), 0.012, "or"), ((0.017, 0.034), 0.024, "amethyste")):
        s.plaque(joyau, (1, 0, 0), (0, 0, 1), [(0, demi[1] * k), (demi[0] * k, 0), (0, -demi[1] * k), (-demi[0] * k, 0)],
                 epaisseur * k, mat, h.poids_torse, trait=0.004)

    h.bras("peau")
    h.mains("peau", pose="ouverte")
    for c, sfx in ((1, "G"), (-1, "D")):
        po, a, e, _ = h.repere_main(c)
        s.tube([po - a * 0.080 * k, po - a * 0.012 * k], [0.051 * k, 0.044 * k], "or", "avant_bras." + sfx, seg=14,
               debut="plat", fin="plat", trait=0.008)
        s.boule(po - a * 0.046 * k + e * 0.046 * k, (0.016 * k,) * 3, "vert", "avant_bras." + sfx, u=10, v=7, trait=0.004)

    # Robe : un fourreau rose violacé, et par-dessus une jupe violette ouverte devant, bordée d'or.
    # Elle s'arrête à la cheville : plus longue, son bord passerait sous le sol au départ du saut.
    h.jambes("robe")
    h.jupe("robe", haut=0.30, bas=0.135, rayons_bas=(0.185, 0.175), plis=8, creux=0.012)
    _surjupe(h, "voile", haut=0.31, bas=0.115, rayons_bas=(0.255, 0.245), ouverture=(8, 30), lisere="or")
    h.ceinture("or", f=0.33, hauteur=0.022, epaisseur=0.014)
    _, b = h.largeur_torse(0.33)
    boucle = V(0, -(b * 1.08 + 0.022 * k), h.zt(0.33))
    s.plaque(boucle + V(0, 0.006 * k, -0.028 * k), (1, 0, 0), (0, 0, 1),
             [(-0.040 * k, 0.020 * k), (0.040 * k, 0.020 * k), (0, -0.070 * k)], 0.010 * k, "or", h.poids_torse, trait=0.005)
    s.boule(boucle, (0.027 * k, 0.016 * k, 0.033 * k), "vert", h.poids_torse, u=12, v=8, trait=0.005)
    s.anneau(boucle + V(0, 0.004 * k, 0), (0, 1, 0), (0.036 * k, 0.030 * k), (0.008 * k, 0.008 * k), "or", h.poids_torse,
             trait=0.004, seg=6, tours=18)
    h.pieds("corsage", semelle="or")

    _collerette(h)
    _ailes(h)
    _battre(h)
    return h
