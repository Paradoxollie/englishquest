"""K7, le robot radiocassette : une grosse tête-radio orange à poignée sarcelle, deux haut-parleurs, de grands
yeux jaunes et un large sourire sur son écran ; une cassette et un bouton lecture sur le torse, des pinces grises.

Tout est fait de formes simples (boîtes, boules, tubes, anneaux) : il n'a pas de visage peint.
Une grosse tête sur un petit corps trapu : `tete=1.3` raccourcit le corps, et la radio suit cette mesure."""
import math

from atelier import ry
from humain import Humain, V

PALETTE = {"orange": "#f96a0a", "sarcelle": "#0f636b", "sarcelle_fonce": "#0a4450", "creme": "#f7e6aa",
           "metal": "#c3b692", "metal_fonce": "#8f8868", "jaune": "#fae326", "ecran": "#0b0f26",
           "grille": "#1b1c2c", "rouge": "#e23a1e"}
TETE = 1.30


def _annele(h, a, b, rayon, os, bagues=3):
    """Membre annelé : un tube de métal clair et ses bagues plus sombres."""
    k, s = h.k, h.s
    s.tube([a, b], [rayon, rayon], "metal", os, seg=12, trait=0.008)
    for i in range(bagues):
        s.anneau(a + (b - a) * ((i + 1) / (bagues + 1)), b - a, rayon, (0.007 * k, 0.011 * k), "metal_fonce", os,
                 trait=0.004, seg=6, tours=16)


def _tete(h):
    """La radiocassette : boîtier, écran, yeux, sourire, haut-parleurs, cadran, boutons et poignée.
    Les mesures sont données pour un boîtier de 52 cm de large, puis mises à l'échelle de la tête (g)."""
    k, s = h.k, h.s
    g = k * TETE * 1.04
    c = h.J["tete"]
    L, P, H = 0.260 * g, 0.125 * g, 0.145 * g
    s.boite(c, (L, P, H), "orange", "tete", arrondi=9, coupes=8, trait=0.011)
    yf = c.y - P

    def p(x, y, z):
        """Point devant la façade : x vers la gauche du robot, y en avant de la façade, z au-dessus du centre."""
        return V(x * g, yf - y * g, c.z + z * g)

    # Écran sombre : c'est son visage.
    s.boite(p(0, 0.001, -0.014), (0.120 * g, 0.010 * g, 0.106 * g), "ecran", "tete", arrondi=7, coupes=4, trait=0.004)
    for cote in (1, -1):
        # Grand œil jaune, pupille ovale tournée un peu vers le nez, reflet clair, sourcil arrondi : l'air gai.
        s.boite(p(cote * 0.059, 0.012, 0.024), (0.045 * g, 0.006 * g, 0.043 * g), "jaune", "tete", arrondi=5,
                trait=0.004)
        s.boule(p(cote * 0.051, 0.017, 0.016), (0.019 * g, 0.004 * g, 0.028 * g), "ecran", "tete", u=14, v=8, trait=0.0)
        s.boule(p(cote * 0.051 + 0.007, 0.020, 0.029), (0.0065 * g, 0.003 * g, 0.0075 * g), "creme", "tete", u=8, v=5,
                trait=0.0)
        s.tube([p(cote * 0.102, 0.012, 0.075), p(cote * 0.059, 0.012, 0.087), p(cote * 0.018, 0.012, 0.077)],
               [0.006 * g] * 3, "orange", "tete", seg=6, lissage=7, trait=0.003)
    # Large sourire : une rangée de dents jaunes le long d'un arc relevé aux coins.
    dents, demi = 9, 0.096
    for i in range(dents):
        x = -demi + 2 * demi * (i + 0.5) / dents
        u = x / demi
        pente = 2 * 0.026 * u / demi
        s.boite(p(x, 0.012, -0.082 + 0.026 * u * u), (demi / dents * 0.86 * g, 0.005 * g, 0.017 * g), "jaune", "tete",
                arrondi=5, coupes=2, rot=ry(-math.degrees(math.atan(pente))), trait=0.003)

    for cote in (1, -1):
        # Haut-parleur : une grille ronde et sombre dans son cerclage clair.
        q = p(cote * 0.187, 0.0, -0.020)
        s.boule(q, (0.045 * g, 0.012 * g, 0.045 * g), "grille", "tete", u=20, v=10, trait=0.003)
        s.anneau(q - V(0, 0.004 * g, 0), (0, 1, 0), 0.047 * g, (0.008 * g, 0.008 * g), "creme", "tete", trait=0.005,
                 seg=8, tours=24)
        s.boule(q - V(0, 0.010 * g, 0), (0.016 * g, 0.006 * g, 0.016 * g), "metal_fonce", "tete", u=12, v=6, trait=0.0)
        # Attache de la poignée sur le flanc du boîtier.
        s.boule((cote * (L + 0.012 * g), c.y, c.z + 0.030 * g), (0.026 * g, 0.062 * g, 0.074 * g), "sarcelle", "tete",
                u=16, v=10, trait=0.009)
        s.boule((cote * (L + 0.036 * g), c.y, c.z + 0.030 * g), (0.008 * g, 0.022 * g, 0.022 * g), "creme", "tete",
                u=10, v=6, trait=0.004)
    # Cadran et boutons au-dessus de l'écran.
    s.boite(p(-0.052, 0.0, 0.117), (0.062 * g, 0.006 * g, 0.012 * g), "creme", "tete", arrondi=5, coupes=2, trait=0.004)
    s.boite(p(-0.032, 0.004, 0.117), (0.009 * g, 0.004 * g, 0.008 * g), "rouge", "tete", arrondi=4, coupes=2, trait=0.0)
    for x in (0.066, 0.120):
        s.boule(p(x, 0.002, 0.117), (0.020 * g, 0.012 * g, 0.020 * g), "creme", "tete", u=12, v=7, trait=0.005)
    # Dos du boîtier : trappe à piles et trois fentes d'aération.
    yd = c.y + P
    s.boite((0, yd, c.z - 0.050 * g), (0.105 * g, 0.006 * g, 0.045 * g), "sarcelle", "tete", arrondi=6, coupes=2,
            trait=0.005)
    for i in range(3):
        s.boite((0, yd, c.z + (0.040 + 0.030 * i) * g), (0.120 * g, 0.005 * g, 0.008 * g), "sarcelle_fonce", "tete",
                arrondi=4, coupes=2, trait=0.003)
    # Poignée : une anse plate qui passe au-dessus du boîtier.
    X, z0, Z = L + 0.022 * g, c.z + 0.040 * g, 0.172 * g
    s.tube([V(X * math.cos(a), c.y, z0 + Z * math.sin(a)) for a in (math.pi * i / 16 for i in range(17))],
           [(0.016 * g, 0.040 * g)] * 17, "sarcelle", "tete", seg=10, debut="plat", fin="plat", trait=0.010)
    # Cou annelé.
    _annele(h, V(0, 0, h.zt(1.08)), V(0, 0, c.z - H + 0.012 * g), 0.052 * k, "cou", bagues=2)


def _tronc(h):
    """Torse en trapèze, cassette, bouton lecture, ceinture et bassin."""
    k, s = h.k, h.s
    poids = h.poids_torse
    z0, z1 = h.zt(0.33), h.zt(1.13)
    L, P, y = 0.215 * k, 0.125 * k, 0.004 * k
    sommets, _ = s.boite((0, y, (z0 + z1) / 2), (L, P, (z1 - z0) / 2), "sarcelle", poids, arrondi=6, coupes=7,
                         trait=0.011)
    for v in sommets:
        v.co.x *= 0.68 + 0.32 * (v.co.z - z0) / (z1 - z0)     # épaules larges, taille étroite
    yf = y - P

    # Cassette crème : étiquette, deux bobines sombres et petite fenêtre entre elles.
    zc = h.zt(0.79)
    s.boite((0, yf - 0.004 * k, zc), (0.120 * k, 0.012 * k, 0.064 * k), "creme", poids, arrondi=6, trait=0.006)
    s.boite((0, yf - 0.013 * k, zc + 0.004 * k), (0.096 * k, 0.006 * k, 0.038 * k), "metal", poids, arrondi=6, coupes=2,
            trait=0.003)
    s.boite((0, yf - 0.018 * k, zc + 0.004 * k), (0.017 * k, 0.004 * k, 0.013 * k), "ecran", poids, arrondi=4, coupes=2,
            trait=0.0)
    for cote in (1, -1):
        s.boule((cote * 0.052 * k, yf - 0.018 * k, zc + 0.004 * k), (0.024 * k, 0.005 * k, 0.024 * k), "ecran", poids,
                u=14, v=6, trait=0.0)
        s.boule((cote * 0.052 * k, yf - 0.022 * k, zc + 0.004 * k), (0.010 * k, 0.004 * k, 0.010 * k), "creme", poids,
                u=10, v=5, trait=0.0)
    # Bouton lecture orange avec son triangle jaune, et un voyant rouge.
    zb = h.zt(0.50)
    s.boite((-0.014 * k, yf - 0.004 * k, zb), (0.070 * k, 0.012 * k, 0.038 * k), "orange", poids, arrondi=5, trait=0.006)
    s.plaque((-0.014 * k, yf - 0.017 * k, zb), (1, 0, 0), (0, 0, 1),
             [(-0.020 * k, -0.025 * k), (0.030 * k, 0), (-0.020 * k, 0.025 * k)], 0.006 * k, "jaune", poids, trait=0.003)
    s.boite((0.100 * k, yf - 0.002 * k, zb), (0.018 * k, 0.008 * k, 0.012 * k), "rouge", poids, arrondi=4, coupes=2,
            trait=0.004)

    # Taille annelée (cachée au repos), ceinture à boucle crème et bassin orange.
    s.tube([(0, 0, h.zt(0.0)), (0, 0, h.zt(0.45))], [(0.120 * k, 0.092 * k)] * 2, "metal", poids, seg=14, trait=0.008)
    zc = h.zt(0.24)
    s.anneau((0, y, zc), (0, 0, 1), (0.158 * k, 0.127 * k), (0.013 * k, 0.034 * k), "sarcelle_fonce", poids, trait=0.008,
             seg=8, tours=28)
    s.boite((0, yf - 0.014 * k, zc), (0.044 * k, 0.010 * k, 0.030 * k), "creme", poids, arrondi=5, trait=0.006)
    s.boite((0, yf - 0.022 * k, zc), (0.025 * k, 0.005 * k, 0.015 * k), "metal", poids, arrondi=5, coupes=2, trait=0.003)
    for cote in (1, -1):
        s.boule((cote * 0.098 * k, yf - 0.014 * k, zc), (0.011 * k,) * 3, "creme", poids, u=8, v=6, trait=0.003)
    s.boite((0, 0, h.zt(-0.04)), (0.160 * k, 0.114 * k, 0.100 * k), "orange", "hanches", arrondi=3.2, coupes=5,
            trait=0.010)


def _bras(h):
    """Épaule orange, bras annelé, gros avant-bras sarcelle et pince grise en C."""
    k, s = h.k, h.s
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co, po = (h.cote(h.J[n], c) for n in ("epaule", "coude", "poignet"))
        _annele(h, ep, co, 0.045 * k, "bras." + sfx)
        s.boite(ep + V(c * 0.032 * k, 0, 0.012 * k), (0.094 * k, 0.092 * k, 0.082 * k), "orange", "bras." + sfx,
                arrondi=3.4, coupes=5, trait=0.010)
        s.boule(ep + V(c * 0.124 * k, 0, 0.012 * k), (0.008 * k, 0.018 * k, 0.018 * k), "metal", "bras." + sfx, u=10, v=6,
                trait=0.004)
        s.boule(co, (0.052 * k,) * 3, "metal", "bras." + sfx, u=14, v=9, trait=0.008)
        a = (po - co).normalized()
        s.tube([co + a * 0.035 * k, co + a * 0.080 * k, po - a * 0.035 * k, po + a * 0.006 * k],
               [0.066 * k, 0.082 * k, 0.080 * k, 0.068 * k], "sarcelle", "avant_bras." + sfx, seg=14, lissage=8,
               debut="plat", fin="plat", trait=0.010)

        po, a, e, f = h.repere_main(c)
        os = "main." + sfx
        s.tube([po, po + a * 0.034 * k], [0.038 * k, 0.038 * k], "metal", os, seg=10, trait=0.007)
        base = po + a * 0.058 * k
        s.boule(base, (0.050 * k,) * 3, "metal", os, u=14, v=9, trait=0.008)
        s.boule(base + e * 0.044 * k, (0.015 * k,) * 3, "metal_fonce", os, u=8, v=6, trait=0.003)
        g = (f * 0.85 + e * 0.5).normalized()          # plan de la pince : visible de face comme de profil
        for sens in (1, -1):
            pts = [base + g * sens * 0.024 * k, base + a * 0.046 * k + g * sens * 0.076 * k,
                   base + a * 0.108 * k + g * sens * 0.078 * k, base + a * 0.146 * k + g * sens * 0.044 * k]
            s.tube(pts, [0.028 * k, 0.027 * k, 0.023 * k, 0.015 * k], "metal", os, seg=8, lissage=9, calotte=3,
                   trait=0.007)


def _jambes(h):
    """Rotule de hanche orange, cuisse annelée, genou orange, jambe sarcelle évasée et gros pied orange."""
    k, s = h.k, h.s
    for c, sfx in ((1, "G"), (-1, "D")):
        ha, ge, ch = (h.cote(h.J[n], c) for n in ("hanche", "genou", "cheville"))
        _annele(h, ha, ge, 0.062 * k, "cuisse." + sfx, bagues=3)
        s.boule(ha, (0.078 * k,) * 3, "orange", "cuisse." + sfx, u=14, v=9, trait=0.009)
        s.boule(ge, (0.068 * k,) * 3, "orange", "tibia." + sfx, u=14, v=9, trait=0.009)
        s.tube([ge + (ch - ge) * 0.14, ge + (ch - ge) * 0.52, ch - V(0, 0, 0.020 * k)],
               [0.064 * k, 0.082 * k, 0.092 * k], "sarcelle", "tibia." + sfx, seg=14, lissage=8, debut="plat",
               trait=0.010)
    h.pieds("orange", semelle="metal_fonce", longueur=0.280, largeur=0.082, hauteur=0.062)


def construire(sortie):
    h = Humain("K7", PALETTE, sortie, taille=1.40, tete=TETE, carrure=1.15, bassin=1.25, jambes=0.50, cou=0.70)
    h.allure["ecart_bras"] = 22.0
    _tete(h)
    _tronc(h)
    _bras(h)
    _jambes(h)
    return h
