"""Basile, le basset détective : longues oreilles, pèlerine à carreaux, gilet moutarde, cravate et loupe."""
import math

import numpy as np
from mathutils import Matrix

import visage as F
from humain import Humain, V

PALETTE = {"peau": "#d9591c", "museau": "#f9d697", "oreille": "#b8431a", "truffe": "#1b1418", "bouche": "#3b0d03",
           "langue": "#e5675c", "cape": "#2d6360", "carreau": "#e56018", "gilet": "#e98917", "bouton": "#f6bd4f",
           "cravate": "#8a2c40", "chemise": "#fbf4de", "pantalon": "#983a17", "soulier": "#4a2412",
           "semelle": "#2b150b", "laiton": "#e5ac50", "verre": "#bcd6dc"}

# Tronc bedonnant : (fraction du tronc, demi-largeur, demi-profondeur, avancée), en mètres pour 1,665 m.
PROFIL = [(-0.149, 0.078, 0.072, 0.000), (-0.037, 0.159, 0.123, 0.002), (0.136, 0.172, 0.142, -0.006),
          (0.285, 0.180, 0.160, -0.018), (0.409, 0.177, 0.158, -0.020), (0.558, 0.170, 0.142, -0.016),
          (0.732, 0.172, 0.134, -0.013), (0.906, 0.186, 0.130, -0.011), (1.042, 0.180, 0.116, -0.006),
          (1.130, 0.147, 0.090, 0.000), (1.185, 0.104, 0.076, 0.002), (1.208, 0.072, 0.066, 0.003)]
PF, PA, PB, PY = (np.array([p[i] for p in PROFIL]) for i in range(4))
BRUN = "#5a1f08"


def peindre(t):
    # Liste claire : elle descend du sommet du crâne et s'élargit autour du museau.
    t.remplir(t.union(t.capsule((0, 66), (0, -4), 6.5), t.ellipse(0, -34, 33, 28), 12), PALETTE["museau"])
    # Sourcils en arc ; le gauche monte un peu : le détective a flairé quelque chose.
    for c, plus in ((1, 3.0), (-1, 0.0)):
        d = np.minimum(t.capsule((c * 10, 26.5 + plus), (c * 21, 30.0 + plus), 1.9),
                       t.capsule((c * 21, 30.0 + plus), (c * 34, 26.0 + plus * 0.5), 1.9))
        t.remplir(d, BRUN)
    F.yeux(t, x=23, y=10, largeur=12.5, hauteur=11.5, iris="#7a431c", taille_iris=8.2, incline=-3, paupiere=9.2)
    # Les joues remontent sous les yeux : le regard sourit, avec la paupière lourde du basset.
    for c in (1, -1):
        joue = t.ellipse(c * 24.5, -7.5, 15.5, 8.5, -c * 4)
        t.remplir(np.maximum(joue, -4.5 - t.Y), PALETTE["peau"])
        t.remplir(np.maximum(np.abs(joue) - 0.55, -4.0 - t.Y), BRUN)
    F.joues(t, couleur="#f79a63", x=39, y=-9, force=0.40, taille=(9, 5.5))


def carreaux(s, faces, nu, nv, mat, colonnes, lignes):
    """Repeint en `mat` une colonne sur `colonnes[0]` et une ligne sur `lignes[0]` d'une étoffe : des carreaux."""
    m = s._mat(mat)
    for j in range(nv):
        for i in range(nu):
            if i % colonnes[0] == colonnes[1] or j % lignes[0] == lignes[1]:
                faces[2 * (j * nu + i)].material_index = m
                faces[2 * (j * nu + i) + 1].material_index = m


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
    tete = 1.18
    h = Humain("Basile", PALETTE, sortie, taille=1.56, tete=tete, carrure=0.96, corpulence=1.18, bassin=1.12,
               jambes=0.52, cou=0.75, mains=1.10, crane=(1.04, 1.06, 1.0), visage=0.90)
    k, s, J = h.k, h.s, h.J
    K = k * tete                      # échelle des pièces de la tête
    h.allure.update({"foulee": 0.90})

    def largeur(f):
        return float(np.interp(f, PF, PA)) * k, float(np.interp(f, PF, PB)) * k, float(np.interp(f, PF, PY)) * k

    def tronc(f, angle, aise=0.0):
        """Point de la surface du tronc : angle en degrés, 0 devant, positif vers la gauche."""
        a, b, y0 = largeur(f)
        th = math.radians(angle)
        return V((a + aise) * math.sin(th), y0 - (b + aise) * math.cos(th), h.zt(f))

    # ------------------------------------------------------------------ tête
    h.tete(peindre, oreilles=False, nez=None, machoire=0.55, menton=0.2)
    h.cou("peau", rayon=0.062)
    # Long museau clair, grosse truffe, sourire qui remonte loin sur les joues, points de moustache.
    p, d = h.sur_la_tete(0, -27)
    cm = p + V(0, -0.034 * K, 0)
    R = V(0.082, 0.104, 0.066) * K
    museau = gueule(s, cm, R, "museau", "museau", sourire=(31, 96), trait_levre=0.0048 * K)
    s.boule(cm + V(0, -R.y * 0.90, R.z * 0.40), V(0.045, 0.031, 0.033) * K, "truffe", "tete", u=16, v=10, trait=0.006)
    s.tube([museau(0, 2), museau(0, -18), museau(0, -38)], [0.0040 * K] * 3, "bouche", "tete", seg=6, lissage=7, trait=0.0)
    for c in (1, -1):
        for lon, lat in ((34, -6), (48, -2), (42, -17)):
            s.boule(museau(c * lon, lat), V(0.0055, 0.0055, 0.0055) * K, "bouche", "tete", u=6, v=4, trait=0.0)
    # Très longues oreilles : quatre os chacune, elles pendent devant les épaules et volent en courant.
    for c, sfx in ((1, "G"), (-1, "D")):
        p0, d = h.sur_la_tete(c * 86, 22, -0.010 * K)
        pts = [p0] + [p0 + V(c * x, y, z) * K for x, y, z in ((0.034, -0.012, -0.050), (0.046, -0.040, -0.150),
                                                             (0.040, -0.075, -0.255), (0.030, -0.095, -0.350))]
        poids = h.chaine("oreille" + sfx, pts, "tete", genre="pendant")
        s.tube(pts, [(0.030 * K, 0.014 * K), (0.052 * K, 0.017 * K), (0.068 * K, 0.018 * K), (0.066 * K, 0.018 * K),
                     (0.042 * K, 0.015 * K)], "oreille", poids, seg=12, lissage=12, avant=(c, 0, 0), trait=0.009)

    # ----------------------------------------------------------------- corps
    h.torse("gilet", bas="pantalon", coupe=0.22, anneaux=PROFIL)
    h.bras("cape")
    h.mains("museau")
    h.jambes("pantalon")
    h.pieds("soulier", semelle="semelle")
    for c, sfx in ((1, "G"), (-1, "D")):
        co, po = h.cote(J["coude"], c), h.cote(J["poignet"], c)
        s.anneau(po - (po - co).normalized() * 0.012 * k, po - co, h.rayon_a("avant_bras", 1.0) + 0.006 * k,
                 (0.010 * k, 0.018 * k), "chemise", "avant_bras." + sfx, trait=0.007)

    # Col de chemise, plastron en V, cravate et boutons du gilet.
    s.anneau((0, 0.002 * k, h.zt(1.165)), (0, -0.22, 1), (0.078 * k, 0.070 * k), (0.016 * k, 0.022 * k), "chemise",
             "poitrine", trait=0.007, seg=10, tours=24)

    def plastron(sg, t):
        return tronc(1.135 - 0.40 * t, sg * (21 * (1 - t) + 1.0), 0.004 * k)
    s.etoffe(plastron, 8, 10, 0.006 * k, "chemise", h.poids_torse, trait=0.005)

    def cravate(sg, t):
        f = 1.085 - 0.43 * t
        demi = (0.015 + 0.022 * t) * k if t < 0.82 else (0.033 * (1 - t) / 0.18 + 0.002) * k
        a, b, y0 = largeur(f)
        return tronc(f, math.degrees(math.asin(max(-1.0, min(1.0, sg * demi / a)))), 0.012 * k)
    s.etoffe(cravate, 4, 12, 0.008 * k, "cravate", h.poids_torse, trait=0.006)
    s.boule(tronc(1.085, 0, 0.014 * k), V(0.024, 0.016, 0.022) * k, "cravate", "poitrine", u=12, v=8, trait=0.006)
    for f in (0.56, 0.44, 0.32):
        s.boule(tronc(f, 0, 0.004 * k), V(0.013, 0.010, 0.013) * k, "bouton", h.poids_torse, u=8, v=6, trait=0.005)

    # ------------------------------------------------------------- pèlerine
    # Le manteau enveloppe le tronc et s'ouvre sur le ventre ; les carreaux sont repeints dans l'étoffe.
    haut, bas, ouvert, nu, nv = 1.13, 0.27, (9, 47), 48, 18

    def manteau(sg, t):
        f = haut + (bas - haut) * t
        a, b, y0 = largeur(f)
        plus = (0.016 + 0.022 * t) * k
        ang = math.radians(sg * (180 - (ouvert[0] + (ouvert[1] - ouvert[0]) * t)))
        return V((a + plus) * math.sin(ang), y0 + (b + plus) * math.cos(ang), h.zt(f))
    verts, faces = s.etoffe(manteau, nu, nv, 0.012 * k, "cape", h.poids_torse, trait=0.009)
    carreaux(s, faces, nu, nv, "carreau", (6, 2), (5, 2))
    # Les deux boutons dorés du col et leur cordon.
    attaches = [manteau(sg, 0.16) + V(sg * 0.004 * k, -0.012 * k, 0) for sg in (1, -1)]
    for q in attaches:
        s.boule(q, V(0.016, 0.012, 0.016) * k, "laiton", "poitrine", u=10, v=6, trait=0.005)
    milieu = (attaches[0] + attaches[1]) / 2 + V(0, -0.016 * k, -0.012 * k)
    s.tube([attaches[0], milieu, attaches[1]], [0.006 * k] * 3, "cravate", "poitrine", seg=6, lissage=7, trait=0.004)

    # Les pans qui couvrent les bras : une cloche sur chaque bras, bordée d'orange.
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co = h.cote(J["epaule"], c), h.cote(J["coude"], c)
        r = h.rayon_a("bras", 0.0)
        fin = ep + (co - ep) * 0.92
        verts, faces = s.tube([ep + V(0, 0, 0.012 * k), ep + (co - ep) * 0.45, fin], [r * 1.22, r * 1.52, r * 1.82],
                              "cape", "bras." + sfx, seg=16, lissage=9, fin="plat", trait=0.010)
        m = s._mat("carreau")
        rangs = (len(faces) - 2 * 16) // 16
        for i in range(rangs * 16):
            rang, colonne = divmod(i, 16)
            if colonne % 4 == 1 or rang == rangs - 4:
                faces[i].material_index = m
        s.anneau(fin, co - ep, r * 1.82, (0.010 * k, 0.014 * k), "carreau", "bras." + sfx, trait=0.007, seg=8, tours=20)

    # La pèlerine du dos, portée par quatre os : elle se soulève en courant.
    z0, longueur, recul, demi = h.zt(1.16), 0.42 * k, (0.115 * k, 0.250 * k), (0.160 * k, 0.290 * k)
    pts = [V(0, recul[0] + (recul[1] - recul[0]) * (i / 4) ** 0.8, z0 - longueur * i / 4) for i in range(5)]
    poids = h.chaine("cape", pts, "poitrine", genre="cape")

    def dos(sg, t):
        pli = 0.020 * k * math.cos(sg * math.pi * 2.5) * t
        y = recul[0] + (recul[1] - recul[0]) * t ** 0.8 + pli - 0.035 * k * sg * sg * (1 - t)
        z = z0 - longueur * t + 0.035 * k * math.cos(sg * math.pi * 1.5) * t * t - 0.02 * k * sg * sg * (1 - t)
        return V(sg * (demi[0] + (demi[1] - demi[0]) * t), y, z)
    verts, faces = s.etoffe(dos, 16, 14, 0.012 * k, "cape", poids, trait=0.009)
    carreaux(s, faces, 16, 14, "carreau", (5, 2), (5, 3))

    # Queue portée bas, au bout clair.
    zq = h.zt(0.03)
    pts = [V(0, y * k, zq + z * k) for y, z in ((0.120, 0.0), (0.200, -0.016), (0.270, -0.006), (0.330, 0.026),
                                                (0.372, 0.072))]
    poids = h.chaine("queue", pts, "hanches", genre="queue")
    s.tube(pts, [0.034 * k, 0.030 * k, 0.025 * k, 0.020 * k, 0.013 * k], "peau", poids, seg=10, lissage=10, trait=0.008)
    s.boule(pts[-1] + V(0, 0.006, 0.010) * k, V(0.015, 0.017, 0.020) * k, "museau", poids, u=10, v=6, trait=0.006)

    # ----------------------------------------------------------------- loupe
    # Tenue dans le poing droit, à plat dans le plan de la course : elle ne croise jamais le corps.
    g = k * h.echelle_mains
    po, a, e, f = h.repere_main(-1)
    prise = po + a * 0.088 * g - e * 0.008 * g
    s.tube([prise - f * 0.034 * g, prise + f * 0.105 * g], [0.012 * g, 0.010 * g], "laiton", "main.D", seg=8, trait=0.006)
    centre = prise + f * 0.168 * g
    s.anneau(centre, e, 0.060 * g, (0.009 * g, 0.009 * g), "laiton", "main.D", trait=0.006, seg=8, tours=24)
    s.boule(centre, V(0.056, 0.056, 0.006) * g, "verre", "main.D", u=20, v=8, rot=Matrix((f, a, e)).transposed(),
            trait=0.0)
    return h
