"""Rowan, le pilote de planeur : bonnet d'aviateur crème, lunettes bleues relevées, blouson de cuir,
foulard rouge et planeur replié dans le dos, avec son fanion."""
import numpy as np
from mathutils import Matrix

import visage as F
from humain import Humain, V

PALETTE = {"peau": "#f4ac6e", "cheveux": "#2a2632", "cheveux_ombre": "#17151d", "bonnet": "#f6e2ab",
           "monture": "#2e5ea6", "verre": "#1b2646", "reflet": "#cfe3ee", "veste": "#a04a22", "tricot": "#2c3b6c",
           "pantalon": "#3c4d84", "rouge": "#f0432a", "cuir": "#6e4326", "laiton": "#e9a92c", "sangle": "#c9a268",
           "jaune": "#f8b62c", "bleu": "#3f5fb0", "bois": "#b07a35", "semelle": "#3a2416"}

# Avancée du tronc selon la hauteur (la base commune ne la rend pas) : sert à poser des pièces sur le torse.
_F = [-0.037, 0.136, 0.285, 0.409, 0.558, 0.732, 0.906, 1.042, 1.130, 1.185, 1.208]
_AVANCE = [0.002, 0.004, 0.000, -0.002, -0.006, -0.013, -0.013, -0.006, 0.000, 0.002, 0.003]

# Bord du bonnet : (angle depuis l'avant, hauteur). Il découvre le front, les tempes et la nuque.
BORD = [(0, 47), (35, 46), (58, 40), (72, 24), (82, 2), (90, -18), (120, -20), (150, -22), (180, -24)]


def peindre(t):
    F.joues(t, couleur="#f0806a", force=0.50)
    F.sourcils(t, couleur="#1b1820", x0=10, x1=34, y0=20.5, y1=22.0, epaisseur=1.7, arc=2.6)
    F.yeux(t, largeur=13.4, hauteur=9.8, taille_iris=7.6, iris="#6a3e1c")
    F.sourire(t)


def construire(sortie):
    h = Humain("Rowan", PALETTE, sortie, taille=1.68, tete=1.0, carrure=1.04, cou=0.92)
    k, s = h.k, h.s
    h.large = True

    def sur_le_torse(x, f, ecart=0.0, dos=False):
        """Point posé sur le devant (ou le dos) du tronc : x en mètres, f en fraction du tronc."""
        a, b = h.largeur_torse(f)
        rond = max(0.0, 1 - (x * k / a) ** 2) ** 0.5
        y = float(np.interp(f, _F, _AVANCE)) * k + (b * rond + ecart * k) * (1 if dos else -1)
        return V(x * k, y, h.zt(f))

    def repere(d):
        """Axes d'une pièce posée sur la tête face à la direction d : horizontale, montante, sortante."""
        d = d.normalized()
        u = d.cross(V(0, 0, 1))
        u = u.normalized() if u.length > 1e-4 else V(1, 0, 0)
        return u, u.cross(d), d

    def bord(lon):
        return float(np.interp(abs((lon + 180) % 360 - 180), [p[0] for p in BORD], [p[1] for p in BORD]))

    def meche(trajet, rayons):
        """Mèche qui suit le crâne : `trajet` = (angle, hauteur, écart au crâne), `rayons` en mètres."""
        pts = [h.sur_la_tete(lo, la, sa * k)[0] for lo, la, sa in trajet]
        s.tube(pts, [r * k for r in rayons], "cheveux", "tete", seg=10, lissage=14, calotte=3, trait=0.007)

    # ------------------------------------------------------------------ tête
    h.tete(peindre, machoire=0.42, menton=0.50, oreilles=False)
    h.cou(rayon=0.056)
    h.calotte("cheveux", finesse=(120, 72))

    # Bonnet d'aviateur, ourlé d'un passepoil qui dessine un bord net.
    h.calotte("bonnet", gonfle=1.10, finesse=(120, 72), ligne=BORD)
    for lons in (range(-82, 83, 4), range(104, 257, 4)):
        s.tube([h.sur_la_tete(lo, bord(lo), 0.020 * k)[0] for lo in lons], [0.010 * k] * len(lons), "bonnet", "tete",
               seg=8, trait=0.006)

    # Grandes mèches noires qui s'échappent du bonnet sur le front : elles naissent sous les lunettes,
    # tombent en tournant vers la gauche et finissent par une pointe relevée.
    for lon0, lon1, bas, r in ((-50, -62, 34, 0.028), (-34, -43, 34, 0.032), (-20, -8, 33, 0.036),
                               (-4, 12, 32, 0.040), (14, 30, 33, 0.038), (32, 48, 34, 0.034), (48, 63, 35, 0.028)):
        pas = lon1 - lon0
        meche([(lon0, 45, 0.004), (lon0 + 0.3 * pas, 40, 0.020), (lon0 + 0.7 * pas, 36, 0.032), (lon1, bas, 0.034),
               (lon1 + 0.4 * pas, bas + 5, 0.048)], [r * 0.5, r * 0.9, r, r * 0.75, 0.007])
    # Pattes sur les tempes, devant les rabats.
    for c in (1, -1):
        meche([(c * 64, 35, 0.004), (c * 70, 23, 0.018), (c * 74, 9, 0.022), (c * 74, -3, 0.022), (c * 69, -12, 0.032)],
              [0.012, 0.022, 0.025, 0.019, 0.006])
    # Mèches folles derrière les rabats et sur la nuque : elles sortent sous le bord du bonnet.
    for c in (1, -1):
        for lon, longueur in ((110, 0.100), (128, 0.090)):
            h.meche(c * lon, bord(lon) - 3, longueur, 0.033, elan=(c * 0.35, 0.40, 0.15), boucle=0.5, sens=-c)
    for lon in (144, 158, 172, 188, 202, 216):
        cote = 1 if lon < 180 else -1
        h.meche(lon, bord(lon) - 5, 0.085, 0.034, elan=(cote * 0.15, 0.30, -0.75), boucle=0.45, sens=cote)

    # Grandes lunettes bleues relevées sur le front, tenues par une sangle de cuir.
    h.bandeau("cuir", lat=50, hauteur=0.016, epaisseur=0.007, saillie=0.012, incline=-6)
    nez = {}
    for c in (1, -1):
        p, normale = h.sur_la_tete(c * 36, 53, 0.036 * k)
        u, v, d = repere(normale * 0.55 + h.direction(c * 14, 30) * 0.45)
        ra, rb = 0.052 * k, 0.040 * k
        tour = [p + u * (ra * np.cos(a)) + v * (rb * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 24, endpoint=False)]
        s.tube(tour, [(0.010 * k, 0.016 * k)] * 24, "monture", "tete", seg=8, ferme=True, avant=d, trait=0.007)
        rot = Matrix((u, v, d)).transposed()
        s.boule(p + d * 0.004 * k, (ra * 0.90, rb * 0.88, 0.012 * k), "verre", "tete", u=16, v=8, rot=rot, trait=0.0)
        s.boule(p + d * 0.013 * k - u * 0.012 * k + v * 0.010 * k, (0.022 * k, 0.007 * k, 0.004 * k), "reflet", "tete",
                u=10, v=6, rot=rot, trait=0.0)
        nez[c] = p + u * (c * ra)
    milieu = (nez[1] + nez[-1]) / 2 + V(0, -0.006 * k, 0.006 * k)
    s.tube([nez[1], milieu, nez[-1]], [0.010 * k] * 3, "monture", "tete", seg=8, lissage=5, trait=0.006)

    # Rabats du bonnet : deux languettes souples qui pendent devant les oreilles et volent en courant.
    for c, sfx in ((1, "G"), (-1, "D")):
        p0 = h.sur_la_tete(c * 93, -4, 0.026 * k)[0]
        pts = [p0 + V(c * 0.003 * j, -0.003 * j, -0.040 * j) * k for j in range(5)]
        poids = h.chaine("rabat" + sfx, pts, "tete", genre="pendant")
        s.tube(pts, [(0.030 * k, 0.009 * k), (0.037 * k, 0.009 * k), (0.037 * k, 0.009 * k), (0.034 * k, 0.009 * k),
                     (0.027 * k, 0.008 * k)], "bonnet", poids, seg=12, lissage=9, avant=(c, 0, 0), trait=0.007)
        s.boule(pts[4] + V(c * 0.010, 0, 0.004) * k, V(0.006, 0.011, 0.011) * k, "laiton", poids, u=10, v=6, trait=0.004)

    # ----------------------------------------------------------------- corps
    h.torse("veste", bas="pantalon", coupe=0.30)
    h.bras("veste")
    h.mains("peau")
    h.jambes("pantalon", facteur=1.04)
    h.bottes("cuir", hauteur=0.20, semelle="semelle", revers=False)
    h.ceinture("tricot", f=0.37, hauteur=0.034, epaisseur=0.012)
    h.ceinture("cuir", f=0.24, hauteur=0.022, epaisseur=0.011, boucle=(0.028, 0.024), mat_boucle="laiton")
    # Poignets de tricot bleu marine.
    for c, sfx in ((1, "G"), (-1, "D")):
        co, po = h.cote(h.J["coude"], c), h.cote(h.J["poignet"], c)
        s.tube([co + (po - co) * 0.78, po + (po - co).normalized() * 0.006 * k],
               [h.rayon_a("avant_bras", 0.78) + 0.007 * k, h.rayon_a("avant_bras", 1.0) + 0.009 * k], "tricot",
               "avant_bras." + sfx, seg=14, debut="plat", fin="plat", trait=0.009)
    # Fermeture éclair et col du blouson.
    s.tube([sur_le_torse(0, f, 0.004) for f in (0.46, 0.62, 0.80, 0.95, 1.06)], [0.006 * k] * 5, "laiton",
           h.poids_torse, seg=6, lissage=10, trait=0.004)
    s.anneau((0, 0.010 * k, h.zt(1.150)), (0, -0.30, 1), (0.108 * k, 0.090 * k), (0.022 * k, 0.026 * k), "veste",
             "poitrine", trait=0.009, seg=12, tours=28)

    # Foulard rouge : un tour de cou, un nœud et deux pointes sur la poitrine.
    s.anneau((0, 0.004 * k, h.zt(1.235)), (0, -0.20, 1), (0.076 * k, 0.070 * k), (0.022 * k, 0.026 * k), "rouge",
             "poitrine", trait=0.008, seg=12, tours=28)
    noeud = V(0.012 * k, -0.096 * k, h.zt(1.185))
    s.boule(noeud, V(0.024, 0.018, 0.021) * k, "rouge", "poitrine", u=12, v=8, trait=0.007)
    for xs, fs in (((0.050, 0.092, 0.122), (1.07, 0.93, 0.83)), ((0.016, 0.022, 0.034), (1.04, 0.90, 0.77))):
        pts = [noeud] + [sur_le_torse(x, f, 0.016) for x, f in zip(xs, fs)]
        s.tube(pts, [(0.012 * k, 0.008 * k), (0.027 * k, 0.008 * k), (0.030 * k, 0.007 * k), (0.004 * k, 0.004 * k)],
               "rouge", "poitrine", seg=10, lissage=10, trait=0.007)

    # Bretelles du planeur : du ventre au dos en passant par-dessus l'épaule.
    for c in (1, -1):
        pts = [sur_le_torse(c * 0.070, 0.44, 0.006), sur_le_torse(c * 0.085, 0.62, 0.006),
               sur_le_torse(c * 0.100, 0.82, 0.006), sur_le_torse(c * 0.112, 0.98, 0.006),
               sur_le_torse(c * 0.118, 1.08, 0.008), V(c * 0.118 * k, 0.0, h.zt(1.170) + 0.008 * k),
               sur_le_torse(c * 0.115, 1.06, 0.008, dos=True), sur_le_torse(c * 0.100, 0.90, 0.006, dos=True),
               sur_le_torse(c * 0.080, 0.70, 0.006, dos=True)]
        s.tube(pts, [(0.018 * k, 0.006 * k)] * len(pts), "sangle", h.poids_torse, seg=8, lissage=22, debut="plat",
               fin="plat", trait=0.006)

    # Poste de radio rouge à la ceinture.
    s.boite((-0.166 * k, -0.020 * k, h.zt(0.13)), (0.018 * k, 0.028 * k, 0.040 * k), "rouge", "hanches", arrondi=4,
            trait=0.007)
    s.tube([(-0.166 * k, -0.034 * k, h.zt(0.13) + 0.036 * k), (-0.166 * k, -0.034 * k, h.zt(0.13) + 0.105 * k)],
           [0.004 * k] * 2, "cuir", "hanches", seg=6, trait=0.004)

    # ---------------------------------------------------------------- planeur
    # Replié dans le dos : deux ailes en éventail, baguettes réunies au sommet, toiles jaunes et bleues.
    def toile(a, b, c_, mat):
        u = b - a
        w = c_ - a
        v = w - u.normalized() * w.dot(u.normalized())
        s.plaque(a, u, v, [(0, 0), (u.length, 0), (w.dot(u.normalized()), v.length)], 0.008 * k, mat, "poitrine",
                 trait=0.007)

    for c in (1, -1):
        sommet = V(c * 0.33 * k, 0.44 * k, h.taille + 0.06 * k)
        epaule = V(c * 0.085 * k, 0.150 * k, h.zt(1.02))
        dehors = V(c * 0.25 * k, 0.40 * k, h.zt(0.98))
        dedans = V(c * 0.12 * k, 0.34 * k, h.zt(0.62))
        reins = V(c * 0.04 * k, 0.140 * k, h.zt(0.40))
        toile(sommet, epaule, dehors, "jaune")
        toile(sommet, dehors, dedans, "bleu")
        toile(sommet, dedans, reins, "jaune")
        for bout in (epaule, dehors, dedans, reins):
            s.tube([sommet, bout], [0.007 * k] * 2, "bois", "poitrine", seg=8, trait=0.005)
        s.boule(sommet, V(0.016, 0.016, 0.016) * k, "laiton", "poitrine", u=10, v=6, trait=0.005)

    # Mât et fanion rouge.
    pied, cime = V(0, 0.170 * k, h.zt(0.78)), V(-0.03 * k, 0.42 * k, h.taille + 0.27 * k)
    axe = (cime - pied).normalized()
    s.tube([pied, cime], [0.008 * k, 0.006 * k], "bois", "poitrine", seg=8, trait=0.005)
    s.boule(cime, V(0.013, 0.013, 0.013) * k, "laiton", "poitrine", u=10, v=6, trait=0.005)
    fanion = [(0.0, 0.0), (0.12, -0.010), (0.30, -0.052), (0.13, -0.062), (0.0, -0.088)]
    s.plaque(cime - axe * 0.016 * k, (-0.34, 0.94, 0.0), axe, [(x * k, y * k) for x, y in fanion], 0.008 * k, "rouge",
             "poitrine", trait=0.007)
    h.haut = h.taille + 0.34 * k
    return h
