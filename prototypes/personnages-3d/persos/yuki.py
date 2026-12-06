"""Yuki, la chouette harfang : plumage crème moucheté de gris-bleu, très grands yeux jaunes, petites lunettes
dorées posées sur le bec, écharpe cramoisie dont un pan vole derrière elle, lanterne dorée sur la poitrine.

Le corps est celui d'un bipède plié en oiseau : un œuf dodu qui porte une grosse tête sans cou, des ailes
repliées à la place des bras (elles suivent l'os du bras, sans coude ni main), des pattes courtes et des serres.
"""
import math
import random

import numpy as np
from mathutils import Matrix

import atelier as A
import visage as F
from atelier import rx, ry
from humain import MOUVEMENTS, Humain, V

TAU = 2 * math.pi
ENCRE = "#15132b"
PLUMAGE = "#fbf1e4"
BLANC = "#fffaf3"
TACHE = "#868a9f"
JAUNE, JAUNE_SOMBRE = "#fcd22e", "#eda51c"

PALETTE = {"peau": PLUMAGE, "plume": PLUMAGE, "bec": "#57555e", "serres": "#4a4851", "echarpe": "#a9213e",
           "or": "#eeb02a", "cuir": "#7a4a2a", "lueur": "#fff0a2", "mouchete": TACHE}
# Un plumage blanc garde une ombre claire, comme sur le dessin ; la lanterne garde une ombre chaude.
OMBRE_PLUME = (0.76, 0.77, 0.90)
REGLAGES = {"visage": {"ombre": OMBRE_PLUME}, "corps": {"ombre": OMBRE_PLUME}, "plume": {"ombre": OMBRE_PLUME},
            "lueur": {"ombre": (1.0, 0.70, 0.30)}}

# Profil du corps, du dessous au col : (hauteur, demi-largeur, demi-profondeur, avancée), en mètres pour k = 1.
PROFIL = np.array([
    (0.150, 0.000, 0.000, 0.006), (0.163, 0.130, 0.118, 0.006), (0.218, 0.250, 0.226, 0.008),
    (0.310, 0.338, 0.303, 0.008), (0.430, 0.384, 0.342, 0.002), (0.555, 0.388, 0.346, -0.006),
    (0.680, 0.364, 0.326, -0.014), (0.800, 0.326, 0.292, -0.016), (0.900, 0.286, 0.256, -0.012),
    (0.990, 0.262, 0.232, -0.004), (1.075, 0.185, 0.165, 0.000), (1.110, 0.000, 0.000, 0.000)])
# Trajet du pan d'écharpe qui vole, de la nuque à la frange (mètres pour k = 1).
TRAJET = np.array([(-0.10, 0.25, 1.085), (-0.17, 0.41, 1.080), (-0.215, 0.55, 1.025), (-0.235, 0.68, 0.985),
                   (-0.235, 0.80, 1.025)])


def courbe(P, u):
    """Courbe douce passant par les points P, lue à l'abscisse u (0 au premier point, 1 au dernier)."""
    m = len(P)
    x = min(1.0, max(0.0, u)) * (m - 1)
    i = min(int(x), m - 2)
    f = x - i
    p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, m - 1)]
    return 0.5 * ((2 * p1) + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f
                  + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)


class Corps:
    """Le corps en œuf. Il sait rendre un point de sa surface, pour y poser les ailes et y peindre les plumes.
    Les mesures qu'on lui donne sont pour k = 1 ; les points rendus sont à l'échelle du personnage."""
    Z_AILE = 0.42   # sous cette hauteur, l'enveloppe des ailes se resserre moins vite que le corps

    def __init__(self, k):
        self.k = k
        self.us = np.linspace(0.0, 1.0, 600)
        self.table = np.array([courbe(PROFIL, u) for u in self.us])
        self.table[:, 0] = np.maximum.accumulate(self.table[:, 0])

    def u_de(self, z):
        """Abscisse du profil (0 dessous, 1 au col) à la hauteur z."""
        return float(np.interp(z, self.table[:, 0], self.us))

    def coupe(self, z, ample=False):
        """Demi-largeur, demi-profondeur et avancée à la hauteur z. `ample` : enveloppe des ailes."""
        if ample and z < self.Z_AILE:
            a, b, y = self.coupe(self.Z_AILE)
            d = self.Z_AILE - z
            return a - 0.45 * d, b - 0.45 * d, y + 0.10 * d
        _, a, b, y = courbe(PROFIL, self.u_de(z))
        return float(a), float(b), float(y)

    def point(self, lon, z, saillie=0.0, ample=False):
        """Point de la surface et sa normale. lon : 0 = devant, positif vers la gauche du personnage."""
        a, b, y = self.coupe(z, ample)
        a1, b1, _ = self.coupe(z - 0.01, ample)
        a2, b2, _ = self.coupe(z + 0.01, ample)
        lo = math.radians(lon)
        sx, cy = math.sin(lo), -math.cos(lo)
        n = V(sx / max(a, 1e-4), cy / max(b, 1e-4), 0.0).normalized()
        pente = ((a2 - a1) + (b2 - b1)) / 0.04
        n = V(n.x, n.y, -pente).normalized()
        return (V(a * sx, b * cy + y, z) + n * saillie) * self.k, n


# ------------------------------------------------------------------ peinture

def croissant(t, x, y, rx_, ry_, couleur, epais=0.80):
    """Bout de plume sombre, en croissant ouvert vers le haut (`epais` : 0,8 fin, 1,3 presque plein).
    Peint dans une petite fenêtre de la toile."""
    i0 = max(0, int((x - 1.5 * rx_ + 180) / 360 * t.w))
    i1 = min(t.w, int((x + 1.5 * rx_ + 180) / 360 * t.w) + 2)
    j0 = max(0, int((y - 1.5 * ry_ + 90) / 180 * t.h))
    j1 = min(t.h, int((y + 1.5 * ry_ + 90) / 180 * t.h) + 2)
    if i1 <= i0 or j1 <= j0:
        return
    X, Y = t.X[j0:j1, i0:i1], t.Y[j0:j1, i0:i1]
    m = min(rx_, ry_)
    plein = (np.sqrt(((X - x) / rx_) ** 2 + ((Y - y) / ry_) ** 2) - 1) * m
    creux = (np.sqrt(((X - x) / (rx_ * 1.15)) ** 2 + ((Y - (y + epais * ry_)) / ry_) ** 2) - 1) * m
    c = np.clip(0.5 - np.maximum(plein, -creux) / t.aa, 0, 1)[..., None]
    t.px[j0:j1, i0:i1] = t.px[j0:j1, i0:i1] * (1 - c) + np.array(A.srgb(couleur), dtype=np.float32) * c


def yeux(t, x=26.5, y=2.5, large=16.5, haut=15.5):
    """Très grands yeux ronds : tout l'œil est jaune, la pupille est grande et porte deux reflets."""
    for c in (1, -1):
        cx = c * x
        paupiere = (y + 15.1) - 0.004 * (t.X - cx) ** 2
        globe = np.maximum(t.ellipse(cx, y, large, haut, c * 5), t.Y - paupiere)
        t.remplir(globe, JAUNE)
        # Ombre de la paupière : un croissant plus soutenu en haut de l'œil.
        t.remplir(np.maximum(globe, -t.ellipse(cx, y - 3.0, large, haut, c * 5)), JAUNE_SOMBRE)
        px, py = cx - c * 0.9, y - 0.6
        t.remplir(np.maximum(t.ellipse(px, py, 8.3, 9.1), globe), "#17121c")
        t.remplir(np.maximum(t.ellipse(px + 3.5, py + 4.0, 3.0, 3.0), globe), "#ffffff")
        t.remplir(np.maximum(t.ellipse(px - 3.4, py - 4.3, 1.4, 1.4), globe), "#ffffff")
        t.tracer(globe, 1.5, ENCRE)
        t.remplir(np.maximum(np.abs(globe) - 1.4, (y + 6.5) - t.Y), ENCRE)
        # Trois cils au coin extérieur.
        for dx, dy, ax, ay in ((10.4, 12.0, 3.0, 4.4), (13.4, 9.0, 4.2, 3.4), (15.6, 5.2, 4.6, 1.8)):
            t.remplir(t.capsule((cx + c * dx, y + dy), (cx + c * (dx + ax), y + dy + ay), 0.75), ENCRE)


def peindre(t):
    """Visage : disque facial blanc, mouchetures autour, grands yeux, petit bec ouvert sur un sourire."""
    disque = t.union(t.union(t.ellipse(25, 3, 30, 27), t.ellipse(-25, 3, 30, 27), 12), t.ellipse(0, -26, 38, 26), 16)
    t.remplir(disque, BLANC)
    t.tracer(disque, 0.9, "#e6d8c9")
    hasard = random.Random(3)
    for rang, lat in enumerate((70, 58, 46, 34, 22, 10, -2, -14, -26)):
        nombre = max(6, round(21 * math.cos(math.radians(lat))))
        for i in range(nombre):
            lon = -180 + 360 * (i + 0.5 * (rang % 2) + hasard.uniform(-0.3, 0.3)) / nombre
            la = lat + hasard.uniform(-4.0, 4.0)
            grosseur = hasard.uniform(0.75, 1.15)
            # Le front et le dessus sont bien mouchetés, les côtés et la nuque plus clairsemés.
            if abs(lon) > 171 or hasard.random() < (0.12 if la > 30 else 0.34):
                continue
            j = min(t.h - 1, int((la + 90) / 180 * t.h))
            i_px = min(t.w - 1, int((lon + 180) / 360 * t.w))
            if disque[j, i_px] < 5.5:
                continue
            croissant(t, lon, la, 3.0 * grosseur / math.cos(math.radians(la)), 2.0 * grosseur, TACHE, epais=1.15)
    yeux(t)
    # Bec ouvert : la mandibule du bas et la langue sont peintes, le bec du haut est un volume.
    F.sourire(t, y=-29.5, largeur=7.6, hauteur=6.6, dents=0, langue="#f2938b", fond="#8c1f2e", fossettes=False)


def peindre_corps(t, corps):
    """Plumage du corps : quelques rangs de croissants gris-bleu, en quinconce."""
    hasard = random.Random(7)
    for rang, z in enumerate((0.28, 0.37, 0.46, 0.55, 0.64, 0.73, 0.82)):
        a, _, _ = corps.coupe(z)
        par_metre = 180 * (corps.u_de(z + 0.01) - corps.u_de(z - 0.01)) / 0.02   # degrés de toile par mètre de haut
        lat = corps.u_de(z) * 180 - 90
        nombre = max(6, round(TAU * a / 0.185))
        for i in range(nombre):
            lon = -180 + 360 * (i + 0.5 * (rang % 2) + hasard.uniform(-0.27, 0.27)) / nombre
            grosseur = hasard.uniform(0.8, 1.2)
            if abs(lon) > 171 or hasard.random() < 0.12:
                continue
            croissant(t, lon, lat + hasard.uniform(-0.022, 0.022) * par_metre, 0.025 * grosseur / (a * math.pi / 180),
                      0.014 * grosseur * par_metre, TACHE, epais=0.9)


# ---------------------------------------------------------------- mouvements

def battre(nom, pose, i, n):
    """Remplace les rotations des bras. Une aile est rigide : elle ne plie pas au coude, et elle s'ouvre sur
    le côté au lieu de passer devant la tête (le bras levé du saut traverserait la grosse tête)."""
    p = i / n
    for sfx, c, dec in (("G", 1, 0.0), ("D", -1, 0.5)):
        if nom == "course":
            aile = rx(17 * math.cos(TAU * (p + dec))) @ ry(-c * (9 + 4 * math.cos(2 * TAU * p)))
        elif nom == "saut":
            u = i / (n - 1)
            aile = rx(8 - 14 * u) @ ry(-c * (30 + 46 * math.sin(math.pi * min(1.0, u * 1.15))))
        elif nom == "glissade":
            aile = rx(26) @ ry(-c * (30 + 3 * math.sin(TAU * p)))
        else:
            aile = rx(3) @ ry(-c * (1 + 1.5 * math.sin(TAU * p)))
        pose["bras." + sfx] = aile
        pose["avant_bras." + sfx] = Matrix.Identity(3)
        pose.pop("main." + sfx, None)
    return pose


# -------------------------------------------------------------- construction

def construire(sortie):
    h = Humain("Yuki", PALETTE, sortie, taille=1.10, tete=2.00, crane=(1.30, 1.04, 0.94), visage=0.90, jambes=0.30,
               cou=0.73, bassin=1.5, reglages=REGLAGES)
    k, s, J = h.k, h.s, h.J
    h.large = True
    h.allure.update({"foulee": 0.9, "penche": 0.8})
    corps = Corps(k)

    # Articulations d'oiseau : l'épaule est posée sur le flanc, la patte est courte sous le ventre.
    J["epaule"] = corps.point(78, J["epaule"].z / k, 0.005)[0]
    J["coude"] = corps.point(88, 0.66, 0.03, ample=True)[0]
    J["poignet"] = corps.point(100, 0.44, 0.03, ample=True)[0]
    J["genou"] = V(0.136, -0.004, 0.185) * k
    J["cheville"] = V(0.140, 0.004, 0.075) * k
    J["orteil"] = V(0.140, -0.125, 0.020) * k

    # Les ailes battent à la place des bras dans les quatre mouvements communs.
    def animer(mouvements=None):
        adaptes = [(nom, images, (lambda hh, i, n, nom=nom, f=f: battre(nom, f(hh, i, n), i, n)))
                   for nom, images, f in (mouvements or MOUVEMENTS)]
        return Humain.animer(h, adaptes)
    h.animer = animer

    # ------------------------------------------------------------------ tête
    h.tete(peindre, machoire=0.35, menton=0.0, oreilles=False, nez=None)

    # Petit bec crochu, gris sombre.
    base, d = h.sur_la_tete(0, -8)
    bas = V(0, 0, -1)
    s.tube([base - d * 0.020 * k, base + d * 0.026 * k + bas * 0.010 * k, base + d * 0.042 * k + bas * 0.038 * k,
            base + d * 0.034 * k + bas * 0.066 * k],
           [(0.046 * k, 0.036 * k), (0.042 * k, 0.033 * k), (0.026 * k, 0.022 * k), (0.004 * k, 0.004 * k)],
           "bec", "tete", seg=12, lissage=9, avant=(0, 0, 1), calotte=3, trait=0.007)

    # Petites lunettes rondes posées sur le bec : deux cercles dorés et un pont, sans branches.
    verres = []
    for c in (1, -1):
        p, d = h.sur_la_tete(c * 11.5, -8, 0.036 * k)
        s.anneau(p, (d + V(0, -1.2, 0)).normalized(), 0.042 * k, (0.0065 * k, 0.0065 * k), "or", "tete",
                 trait=0.004, seg=8, tours=24)
        verres.append(p)
    g, dr = verres
    s.tube([g + V(-0.030, -0.004, 0.030) * k, (g + dr) / 2 + V(0, -0.030, 0.050) * k, dr + V(0.030, -0.004, 0.030) * k],
           [0.006 * k] * 3, "or", "tete", seg=6, lissage=7, trait=0.004)

    # Petite huppe : trois plumes qui rebiquent au sommet du crâne.
    for lon, lat, longueur, sens in ((0, 86, 0.062, 1), (-26, 76, 0.046, -1), (26, 76, 0.046, 1)):
        h.meche(lon, lat, longueur, 0.025, mat="plume", elan=(0.0, 0.55, 0.45), boucle=0.30, sens=sens)

    # ----------------------------------------------------------------- corps
    def oeuf(p):
        u = (math.asin(max(-1.0, min(1.0, p.z))) + math.pi / 2) / math.pi
        z, a, b, y = courbe(PROFIL, u)
        r = math.hypot(p.x, p.y)
        if r < 1e-9:
            return V(0.0, y, z)
        return V(a * p.x / r, b * p.y / r + y, z)
    s.boule((0, 0, 0), (k, k, k), "corps", h.poids_torse, u=56, v=36, deforme=oeuf, uv=True, trait=0.011)
    toile = A.Toile(2048, 1024, PLUMAGE)
    peindre_corps(toile, corps)
    h.images["corps"] = toile.image("Plumage de " + h.nom, str(sortie / (h.fichier + "-corps.png")))

    # Pattes courtes et duveteuses, serres sombres à trois doigts devant et un derrière.
    for c, sfx in ((1, "G"), (-1, "D")):
        ha, ge, ch = (h.cote(J[n], c) for n in ("hanche", "genou", "cheville"))
        s.tube([ha, ge], [0.084 * k, 0.088 * k, 0.076 * k, 0.062 * k], "plume", "cuisse." + sfx, seg=14, lissage=8,
               trait=0.010)
        s.tube([ge, ch], [0.068 * k, 0.062 * k, 0.050 * k, 0.040 * k], "plume", "tibia." + sfx, seg=12, lissage=8,
               trait=0.010)
        talon = V(ch.x, ch.y, 0.031 * k)
        s.boule(talon, V(0.040, 0.046, 0.029) * k, "serres", "pied." + sfx, u=12, v=8, trait=0.007)
        for angle, longueur in ((-32, 0.112), (0, 0.136), (32, 0.112), (180, 0.056)):
            a = math.radians(angle)
            sens = V(math.sin(a), -math.cos(a), 0)
            L = longueur * k
            s.tube([talon, talon + sens * L * 0.5 - V(0, 0, 0.005 * k), talon + sens * L * 0.85 - V(0, 0, 0.008 * k),
                    talon + sens * L - V(0, 0, 0.024 * k)],
                   [0.027 * k, 0.025 * k, 0.020 * k, 0.005 * k], "serres", "pied." + sfx, seg=8, lissage=7, calotte=3,
                   trait=0.007)

    # Queue : trois grandes plumes plates en éventail, sous le dos.
    for angle in (-25, 0, 25):
        a = math.sin(math.radians(angle))
        s.tube([V(0.08 * a, 0.20, 0.37) * k, V(0.17 * a, 0.33, 0.290) * k, V(0.23 * a, 0.42, 0.245) * k],
               [(0.046 * k, 0.030 * k), (0.062 * k, 0.026 * k), (0.046 * k, 0.018 * k)], "plume", "hanches", seg=10,
               lissage=7, avant=(0, 0.6, 0.8), calotte=3, trait=0.008)

    # ----------------------------------------------------------------- ailes
    def aile(c, sg, t, saillie=0.0):
        """Point de l'aile gauche (c = 1) ou droite : sg de -1 (bord avant) à 1 (bord arrière), t de l'épaule
        (0) à la pointe (1 ; les grandes plumes vont un peu plus loin). Rend le point et sa normale."""
        z = 0.945 - 0.500 * t
        large = 25.0 * float(np.interp(t, [0.0, 0.10, 0.28, 0.55, 0.80, 1.0, 1.25], [0.40, 0.78, 1.0, 0.97, 0.76, 0.48, 0.20]))
        lon = 76 + 30 * t ** 1.4 + sg * large
        bombe = 0.012 + 0.018 * math.sqrt(max(0.0, 1 - sg * sg))
        return corps.point(c * lon, z, bombe + saillie, ample=True)

    def moucheture(c, os, sg, t, saillie):
        """Bout de plume sombre posé sur l'aile : un petit trait courbe, sans contour."""
        ds = 0.024 / max(0.02, 25.0 * math.pi / 180 * 0.37 * float(np.interp(t, [0.0, 0.28, 0.8, 1.2], [0.6, 1.0, 0.76, 0.3])))
        pts = [aile(c, sg - ds, t - 0.012, saillie)[0], aile(c, sg, t + 0.012, saillie)[0],
               aile(c, sg + ds, t - 0.012, saillie)[0]]
        s.tube(pts, [(0.0045 * k, 0.0035 * k), (0.0075 * k, 0.0035 * k), (0.0045 * k, 0.0035 * k)], "mouchete", os,
               seg=6, lissage=5, avant=aile(c, sg, t)[1], calotte=2, trait=0.0)

    for c, sfx in ((1, "G"), (-1, "D")):
        os = "bras." + sfx
        # L'aile repliée, d'un seul tenant, puis la couverture de l'épaule qui la recouvre aux deux tiers.
        s.etoffe(lambda sg, t, c=c: aile(c, sg, t)[0], 8, 14, 0.022 * k, "plume", os, trait=0.009)
        s.etoffe(lambda sg, t, c=c: aile(c, sg * 0.92, 0.02 + (0.64 - 0.13 * sg * sg) * t, 0.038)[0], 8, 10,
                 0.022 * k, "plume", os, trait=0.009)
        for sg, t in ((-0.42, 0.19), (0.36, 0.15), (-0.02, 0.30), (-0.50, 0.43), (0.44, 0.41), (0.0, 0.53)):
            moucheture(c, os, sg, t, 0.053)
        # Trois grandes plumes arrondies forment la pointe ; leur racine est cachée sous la couverture.
        for s0, s1, t1 in ((-0.56, -0.70, 0.98), (0.0, 0.05, 1.22), (0.56, 0.80, 1.10)):
            pts, normale = [], None
            for f in (0.0, 0.34, 0.67, 1.0):
                p, nn = aile(c, s0 + (s1 - s0) * f, 0.50 + (t1 - 0.50) * f, 0.020)
                pts.append(p)
                normale = normale or nn
            e = 0.011 * k
            s.tube(pts, [(0.036 * k, e), (0.050 * k, e), (0.048 * k, e), (0.030 * k, e * 0.8)], "plume", os, seg=10,
                   lissage=8, avant=normale, calotte=3, trait=0.008)
            moucheture(c, os, s0 + (s1 - s0) * 0.80, 0.50 + (t1 - 0.50) * 0.80, 0.035)

    # --------------------------------------------------------------- écharpe
    # Deux tours épais autour du cou, puis un long pan qui vole derrière, porté par quatre os.
    s.anneau((0, 0.004 * k, 1.030 * k), (0, -0.16, 1), (0.300 * k, 0.272 * k), (0.066 * k, 0.080 * k), "echarpe",
             "poitrine", trait=0.010, seg=12, tours=32)
    s.anneau((0.008 * k, -0.004 * k, 0.950 * k), (0.12, -0.26, 1), (0.310 * k, 0.280 * k), (0.052 * k, 0.056 * k),
             "echarpe", "poitrine", trait=0.010, seg=10, tours=32)
    s.boule(V(-0.12, 0.275, 1.075) * k, V(0.078, 0.066, 0.082) * k, "echarpe", "poitrine", u=14, v=9, trait=0.009)
    poids = h.chaine("echarpe", [V(*p) * k for p in TRAJET], "poitrine", genre="queue")

    def pan(sg, t):
        centre = V(*courbe(TRAJET, t)) * k
        phase = TAU * (1.0 * t - 0.10)
        demi = (0.068 + 0.022 * t) * k
        roulis = 0.50 * math.cos(phase) * min(1.0, 2.5 * t)
        return centre + V(sg * demi * math.sin(roulis) - 0.028 * k * math.sin(phase) * t, 0.0,
                          sg * demi * math.cos(roulis))
    s.etoffe(pan, 6, 18, 0.016 * k, "echarpe", poids, trait=0.009)
    # Frange dorée au bout du pan.
    for i in range(7):
        sg = -0.88 + 1.76 * i / 6
        bout = pan(sg, 1.0)
        sens = (bout - pan(sg, 0.93)).normalized()
        s.tube([bout - sens * 0.012 * k, bout + sens * 0.034 * k, bout + sens * 0.070 * k - V(0, 0, 0.012 * k)],
               [0.0135 * k, 0.0125 * k, 0.007 * k], "or", poids, seg=6, lissage=5, calotte=2, trait=0.006)

    # -------------------------------------------------------------- lanterne
    # Elle pend à une sangle de cuir qui sort de l'écharpe, et repose sur le ventre.
    y0, g = -0.468 * k, 1.16

    def L(x, z, y=0.0):
        return V(x * g * k, y0 + y * g * k, (0.800 + (z - 0.800) * g) * k)
    r = g * k
    s.tube([V(0, -0.290, 0.880) * k, V(0, -0.350, 0.840) * k, L(0, 0.800)], [(0.027 * k, 0.008 * k)] * 3, "cuir",
           "poitrine", seg=8, lissage=6, trait=0.007)
    s.anneau(L(0, 0.776), (0, 1, 0), 0.027 * r, (0.0075 * r, 0.0075 * r), "or", "poitrine", trait=0.005, seg=8, tours=18)
    s.boule(L(0, 0.746), V(0.019, 0.019, 0.015) * r, "or", "poitrine", u=10, v=7, trait=0.006)
    s.tube([L(0, 0.744), L(0, 0.730), L(0, 0.710), L(0, 0.700)], [0.015 * r, 0.044 * r, 0.078 * r, 0.084 * r], "or",
           "poitrine", seg=12, fin="plat", trait=0.007)
    _, faces = s.tube([L(0, 0.702), L(0, 0.578)], [0.066 * r, 0.066 * r], "lueur", "poitrine", seg=6, debut="plat",
                      fin="plat", trait=0.006)
    for face in faces:
        face.smooth = False
    for i in range(6):
        a = TAU * i / 6
        x, y = -0.069 * math.cos(a), -0.069 * math.sin(a)
        s.tube([L(x, 0.704, y), L(x, 0.576, y)], [0.0075 * r] * 2, "or", "poitrine", seg=6, trait=0.005)
    s.tube([L(0, 0.580), L(0, 0.566), L(0, 0.552)], [0.084 * r, 0.078 * r, 0.050 * r], "or", "poitrine", seg=12,
           debut="plat", trait=0.007)
    return h
