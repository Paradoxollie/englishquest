"""Sam en 3D : construction, squelette, mouvements et rendus.

    blender -b --python sam.py -- <dossier de sortie> <etape> [EEVEE|CYCLES]

Étapes : « modele » (tour du personnage), « poses » (contrôle des mouvements),
« tout » (modèle, mouvements, planches, fichier Blender et export GLB).
"""
import math
import pathlib
import random
import sys

ICI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402
import atelier as A  # noqa: E402
from atelier import rx, ry, rz, lisse  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SORTIE = pathlib.Path(args[0]) if args else ICI.parents[1] / "output" / "personnages-3d" / "sam"
ETAPE = args[1] if len(args) > 1 else "tout"
MOTEUR = args[2] if len(args) > 2 else "EEVEE"
SORTIE.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)

# ------------------------------------------------------------------ couleurs
BLEU = "#2463be"
ROUGE = "#e8452b"
ROUGE_FONCE = "#b8301d"
SEMELLE = "#8f2a1a"
PEAU = "#f6c7a0"
CHEVEUX = "#ee7b1e"
CREME = "#f7edd2"
MASQUE = "#2f73cf"
TRAIT = "#17131f"

# Hauteur de la racine des cheveux selon l'angle autour de la tête (degrés).
LIGNE = [(0, 41), (40, 41), (60, 31), (80, 12), (100, -2), (125, -22), (150, -36), (180, -40)]


def racine_cheveux(lon_abs):
    return float(np.interp(lon_abs, [p[0] for p in LIGNE], [p[1] for p in LIGNE]))


def peindre_visage(chemin):
    t = A.Toile(2048, 1024, PEAU)
    limite = np.interp(np.abs(t.X), [p[0] for p in LIGNE], [p[1] for p in LIGNE])
    t.remplir(-(t.Y - (limite + 3)), CHEVEUX)
    for c in (1, -1):
        t.remplir(t.ellipse(c * 33, -15, 10, 6.5), "#f29a86", alpha=0.40, flou=5)
    # Loup : deux grandes amandes qui se rejoignent sur le nez et filent vers les tempes.
    masque = t.union(t.ellipse(25, 10, 28, 15.5, 9), t.ellipse(-25, 10, 28, 15.5, -9), 9)
    t.remplir(masque, MASQUE)
    t.tracer(masque, 1.7, TRAIT)
    for c in (1, -1):
        paupiere = 14.6 - 0.012 * (t.X - c * 24) ** 2
        blanc = np.maximum(t.ellipse(c * 24, 9.6, 11.8, 9.2, c * 5), t.Y - paupiere)
        t.remplir(blanc, "#ffffff")
        t.remplir(np.maximum(t.ellipse(c * 23.4, 9.8, 6.2, 6.9), blanc), "#3f7fd0")
        t.remplir(np.maximum(t.ellipse(c * 23.4, 9.8, 3.3, 3.9), blanc), "#1a1420")
        t.remplir(np.maximum(t.ellipse(c * 23.4 + 2.6, 12.2, 1.8, 1.8), blanc), "#ffffff")
        t.tracer(blanc, 0.9, TRAIT)
        t.remplir(np.maximum(np.abs(blanc) - 1.15, 11.5 - t.Y), TRAIT)
        t.remplir(t.capsule((c * 9, 30.5), (c * 35, 33.5), 1.5), "#b9541a")
        for x, y in [(13, -9.5), (18, -12.5), (23, -9), (28, -12.5), (33, -9.5), (21, -16), (9, -12)]:
            t.remplir(t.ellipse(c * x, y, 0.85, 0.85), "#d98a5c")
    haut = -24.5 + 6.0 * (t.X / 18.5) ** 2
    bouche = np.maximum(t.ellipse(0, -26, 18.5, 15), t.Y - haut)
    t.remplir(bouche, "#4a1512")
    t.remplir(np.maximum(bouche, (haut - 5.2) - t.Y), "#fffaf0")
    t.remplir(np.maximum(bouche + 0.3, t.ellipse(0, -38.5, 10, 5.5)), "#e5675c")
    t.tracer(bouche, 1.2, TRAIT)
    for c in (1, -1):
        t.remplir(t.capsule((c * 18.8, -19.6), (c * 21.4, -16.6), 0.6), TRAIT)
    return t.image("Visage de Sam", chemin)


visage = peindre_visage(SORTIE / "sam-visage.png")
MATIERES = {
    "bleu": A.matiere_aplat("Costume", BLEU),
    "rouge": A.matiere_aplat("Cuir rouge", ROUGE),
    "rouge_fonce": A.matiere_aplat("Rouge sombre", ROUGE_FONCE),
    "semelle": A.matiere_aplat("Semelle", SEMELLE),
    "peau": A.matiere_aplat("Peau", PEAU),
    "visage": A.matiere_aplat("Visage", image=visage),
    "cheveux": A.matiere_aplat("Cheveux", CHEVEUX),
    "creme": A.matiere_aplat("Livre", CREME),
}

# ------------------------------------------------------------------- mesures
TETE = Vector((0, 0, 1.490))
RT = Vector((0.147, 0.160, 0.175))
EPAULE = Vector((0.196, 0.0, 1.178))
COUDE = Vector((0.240, 0.004, 0.985))
POIGNET = Vector((0.270, -0.006, 0.800))
HANCHE = Vector((0.088, 0.0, 0.775))
GENOU = Vector((0.092, -0.004, 0.455))
CHEVILLE = Vector((0.095, 0.002, 0.118))
ORTEIL = Vector((0.095, -0.170, 0.03))
CAPE = [Vector((0, 0.095, 1.250)), Vector((0, 0.125, 1.050)), Vector((0, 0.150, 0.850)),
        Vector((0, 0.168, 0.650)), Vector((0, 0.180, 0.450))]


def miroir(p, cote):
    return Vector((p.x * cote, p.y, p.z))


def machoire(p):
    if p.z < 0:
        k = (-p.z) ** 1.5
        p.x *= 1 - 0.34 * k
        p.y *= 1 - (0.10 if p.y < 0 else 0.26) * k
    return p


def poids_torse(co):
    h = 1 - lisse(0.84, 0.96, co.z)
    p = lisse(0.96, 1.10, co.z)
    return {"hanches": h, "colonne": max(0.0, 1 - h - p), "poitrine": p}


def poids_cape(co):
    t = min(1.0, max(0.0, (CAPE[0].z - co.z) / (CAPE[0].z - CAPE[4].z)))
    u = t * 4 - 0.5
    i0 = math.floor(u)
    f = u - i0
    w = {}
    for i, val in ((i0, 1 - f), (i0 + 1, f)):
        nom = "cape%d" % (min(3, max(0, i)) + 1)
        w[nom] = w.get(nom, 0.0) + val
    return w


def anneau(s, centre, axe, rayon, section, mat, os, trait=0.007, seg=10, tours=20):
    """Bourrelet circulaire autour d'un membre : revers de gant, de botte."""
    axe = Vector(axe).normalized()
    u = axe.cross(Vector((0, 1, 0)))
    if u.length < 1e-4:
        u = axe.cross(Vector((1, 0, 0)))
    u.normalize()
    v = axe.cross(u)
    pts = [Vector(centre) + (u * math.cos(a) + v * math.sin(a)) * rayon
           for a in (2 * math.pi * k / tours for k in range(tours))]
    s.tube(pts, [section] * tours, mat, os, seg=seg, ferme=True, avant=axe, trait=trait)


# ------------------------------------------------------------------ sculpture
s = A.Sculpteur()

# Tête, cou, nez, oreilles.
s.boule(TETE, RT, "visage", "tete", u=48, v=28, deforme=machoire, uv=True, trait=0.011)
s.tube([(0, 0.004, 1.22), (0, 0.0, 1.36)], [0.055, 0.053], "peau", "cou", seg=14, trait=0.008)
s.boule(TETE + Vector((0, -0.153, -0.033)), (0.018, 0.023, 0.019), "peau", "tete", u=12, v=8, trait=0.006)
for cote in (1, -1):
    s.boule(TETE + Vector((cote * 0.141, 0.016, -0.004)), (0.015, 0.026, 0.036), "peau", "tete", u=12, v=8,
            trait=0.007)


# Cheveux : une calotte, puis des mèches en flammèches.
def dans_les_cheveux(p):
    lon = math.degrees(math.atan2(p.x, -p.y))
    lat = math.degrees(math.asin(max(-1, min(1, p.z))))
    return lat > racine_cheveux(abs(lon))


s.boule(TETE + Vector((0, 0.004, 0.004)), RT * 1.05 + Vector((0.004, 0.004, 0.004)), "cheveux", "tete",
        u=72, v=44, deforme=machoire, garder=dans_les_cheveux, trait=0.008)
random.seed(11)
HAUT = Vector((0, 0, 1))
for lat, nombre in ((78, 3), (60, 7), (44, 10), (28, 11), (10, 10), (-8, 8), (-26, 6)):
    for k in range(nombre):
        lon = -180 + 360 * (k + 0.5 * ((lat // 2) % 2)) / nombre + random.uniform(-9, 9)
        if lat < racine_cheveux(abs((lon + 180) % 360 - 180)) - 3:
            continue
        lo, la = math.radians(lon), math.radians(lat + random.uniform(-5, 5))
        d = Vector((math.sin(lo) * math.cos(la), -math.cos(lo) * math.cos(la), math.sin(la)))
        base = TETE + Vector((d.x * RT.x, d.y * RT.y, d.z * RT.z))
        devant = max(0.0, -d.y)
        g = (d + Vector((0, 0.30 - 0.55 * devant, 0.50)) + Vector((random.uniform(-.2, .2),
             random.uniform(-.2, .2), random.uniform(-.1, .2)))).normalized()
        tg = d.cross(HAUT)
        tg = (tg.normalized() if tg.length > 1e-3 else Vector((1, 0, 0))) * random.choice((-1, 1))
        haut_de_tete = lisse(-20, 60, lat)
        L = random.uniform(0.085, 0.115) * (0.75 + 0.5 * haut_de_tete)
        r = random.uniform(0.040, 0.052) * (0.8 + 0.3 * haut_de_tete)
        pts = [base - d * 0.02, base + g * (L * 0.30), base + g * (L * 0.62) + tg * (L * 0.12),
               base + g * (L * 0.88) + tg * (L * 0.30), base + g * L + tg * (L * 0.50)]
        s.tube(pts, [r * 0.85, r, r * 0.74, r * 0.40, 0.007], "cheveux", "tete", seg=10, lissage=7,
               calotte=3, trait=0.007)

# Torse d'un seul tenant, de l'entrejambe au col.
torse = [(0.715, 0.078, 0.072, 0.000), (0.76, 0.142, 0.104, 0.002), (0.83, 0.150, 0.108, 0.004),
         (0.89, 0.128, 0.093, 0.000), (0.94, 0.116, 0.086, -0.002), (1.00, 0.136, 0.097, -0.006),
         (1.07, 0.176, 0.115, -0.013), (1.14, 0.196, 0.120, -0.013), (1.195, 0.190, 0.106, -0.006),
         (1.235, 0.150, 0.088, 0.000), (1.262, 0.098, 0.072, 0.002)]
s.tube([(0, y, z) for z, a, b, y in torse], [(a, b) for z, a, b, y in torse], "bleu", poids_torse,
       seg=28, lissage=24, fin="plat", trait=0.011)

# Ceinture et boucle.
s.tube([(0.136 * math.cos(a), 0.100 * math.sin(a), 0.90) for a in (2 * math.pi * k / 32 for k in range(32))],
       [(0.013, 0.028)] * 32, "rouge", poids_torse, seg=10, ferme=True, avant=(0, 0, 1), trait=0.008)
s.boite((0, -0.113, 0.90), (0.042, 0.012, 0.036), "rouge", poids_torse, arrondi=6, trait=0.007)
s.boite((0, -0.122, 0.90), (0.024, 0.008, 0.019), "rouge_fonce", poids_torse, arrondi=6, trait=0.0)

# Livre ouvert sur la poitrine.
page = [(0.003, 0.046), (0.048, 0.057), (0.108, 0.050), (0.108, -0.044), (0.048, -0.038), (0.003, -0.058)]
inclinaison = Vector((0, -0.11, 1))
for cote in (1, -1):
    a = math.radians(11)
    s.plaque((0, -0.135, 1.100), (cote * math.cos(a), math.sin(a), 0), inclinaison, page, 0.010,
             "creme", "poitrine", trait=0.007)

# Col et cape.
s.tube([(0.100 * math.cos(a), 0.012 + 0.086 * math.sin(a), 1.262 + 0.034 * math.sin(a))
        for a in (2 * math.pi * k / 28 for k in range(28))],
       [(0.031, 0.028)] * 28, "rouge", "poitrine", seg=12, ferme=True, avant=(0, 0, 1), trait=0.009)


def cape(sg, t):
    largeur = 0.165 + 0.13 * t
    pli = 0.022 * math.cos(sg * math.pi * 2.5) * t
    y = 0.093 + 0.085 * t ** 0.8 + pli - 0.03 * sg * sg * (1 - t)
    z = CAPE[0].z - 0.80 * t + 0.04 * math.cos(sg * math.pi * 1.5) * t * t - 0.02 * sg * sg * (1 - t)
    return Vector((sg * largeur, y, z))


s.etoffe(cape, 12, 16, 0.012, "rouge", poids_cape, trait=0.009)

# Bras, gants, jambes, bottes.
for cote, sfx in ((1, "G"), (-1, "D")):
    ep, co, po = miroir(EPAULE, cote), miroir(COUDE, cote), miroir(POIGNET, cote)
    s.boule(ep, (0.064, 0.064, 0.064), "bleu", "bras." + sfx, u=16, v=10, trait=0.010)
    s.tube([ep, co], [0.062, 0.060, 0.053, 0.046], "bleu", "bras." + sfx, seg=14, lissage=8, trait=0.010)
    s.tube([co, po], [0.046, 0.050, 0.044, 0.038], "bleu", "avant_bras." + sfx, seg=14, lissage=8, trait=0.010)
    axe = (po - co).normalized()
    revers = co + (po - co) * 0.52
    s.tube([revers, po + axe * 0.012], [0.054, 0.051, 0.046, 0.044], "rouge", "avant_bras." + sfx, seg=14,
           lissage=6, debut="plat", trait=0.009)
    anneau(s, revers, axe, 0.052, (0.008, 0.012), "rouge", "avant_bras." + sfx)
    poing = po + axe * 0.050
    s.boite(poing, (0.040, 0.047, 0.049), "rouge", "main." + sfx, arrondi=2.6, trait=0.009)
    s.boule(poing + Vector((-cote * 0.026, -0.036, 0.008)), (0.017, 0.022, 0.026), "rouge", "main." + sfx,
            u=10, v=8, trait=0.007)

    ha, ge, ch = miroir(HANCHE, cote), miroir(GENOU, cote), miroir(CHEVILLE, cote)
    s.tube([ha, ge], [0.088, 0.086, 0.072, 0.058], "bleu", "cuisse." + sfx, seg=16, lissage=9, trait=0.010)
    s.tube([ge, ch], [0.058, 0.064, 0.054, 0.045], "bleu", "tibia." + sfx, seg=14, lissage=8, trait=0.010)
    haut_botte = Vector((ch.x, 0.0, 0.290))
    s.tube([haut_botte, ch - Vector((0, 0, 0.02))], [0.073, 0.068, 0.062, 0.060], "rouge", "tibia." + sfx,
           seg=14, lissage=6, debut="plat", trait=0.009)
    anneau(s, haut_botte, (0, 0, 1), 0.071, (0.011, 0.018), "rouge", "tibia." + sfx)
    s.boite((ch.x, -0.055, 0.052), (0.058, 0.122, 0.048), "rouge", "pied." + sfx, arrondi=3.0, trait=0.009)
    s.boite((ch.x, -0.055, 0.014), (0.062, 0.127, 0.016), "semelle", "pied." + sfx, arrondi=5.0, trait=0.008)

corps = s.objet("Sam", MATIERES)

# ------------------------------------------------------------------ squelette
OS = [("racine", (0, 0, 0), (0, 0, 0.20), None),
      ("hanches", (0, 0, 0.80), (0, 0, 0.90), "racine"),
      ("colonne", (0, 0, 0.90), (0, 0, 1.04), "hanches"),
      ("poitrine", (0, 0, 1.04), (0, 0, 1.24), "colonne"),
      ("cou", (0, 0, 1.24), (0, 0, 1.32), "poitrine"),
      ("tete", (0, 0, 1.32), (0, 0, 1.62), "cou")]
for cote, sfx in ((1, "G"), (-1, "D")):
    ep, co, po = miroir(EPAULE, cote), miroir(COUDE, cote), miroir(POIGNET, cote)
    ha, ge, ch = miroir(HANCHE, cote), miroir(GENOU, cote), miroir(CHEVILLE, cote)
    OS += [("bras." + sfx, ep, co, "poitrine"), ("avant_bras." + sfx, co, po, "bras." + sfx),
           ("main." + sfx, po, po + (po - co).normalized() * 0.11, "avant_bras." + sfx),
           ("cuisse." + sfx, ha, ge, "hanches"), ("tibia." + sfx, ge, ch, "cuisse." + sfx),
           ("pied." + sfx, ch, miroir(ORTEIL, cote), "tibia." + sfx)]
for i in range(4):
    OS.append(("cape%d" % (i + 1), CAPE[i], CAPE[i + 1], "cape%d" % i if i else "poitrine"))
arm = A.squelette("Sam · squelette", OS)
A.attacher(corps, arm)
coque = A.contour(corps, A.matiere_trait(TRAIT))
A.attacher(coque, arm)

# La cape ne compte pas pour poser le personnage au sol.
indices_cape = {g.index for g in corps.vertex_groups if g.name.startswith("cape")}
SANS_CAPE = {corps.name: np.array([not any(g.group in indices_cape for g in v.groups)
                                   for v in corps.data.vertices])}

# ---------------------------------------------------------------- mouvements
TAU = 2 * math.pi
CUISSE = [36, 12, -12, -40, -30, 20, 62, 54]     # vers l'avant, en degrés
PLI_GENOU = [12, 38, 22, 12, 85, 115, 95, 40]
PLI_CHEVILLE = [-2, 28, 30, 2, -20, -25, -10, 0]  # pointe relevée si positif


def pose_course(i, n):
    p = i / n
    pose = {}
    for sfx, cote, dec in (("G", 1, 0.0), ("D", -1, 0.5)):
        q = p + dec
        pose["cuisse." + sfx] = rx(-A.periodique(CUISSE, q))
        pose["tibia." + sfx] = rx(max(0.0, A.periodique(PLI_GENOU, q)))
        pose["pied." + sfx] = rx(-A.periodique(PLI_CHEVILLE, q))
        ph = TAU * q
        bras = -52 * math.cos(ph) - 2
        coude = 94 - 20 * math.cos(ph)
        pose["bras." + sfx] = rx(-bras) @ ry(cote * 7) @ rz(-cote * 16)
        pose["avant_bras." + sfx] = rx(-coude)
    c = math.cos(TAU * p)
    pose["hanches"] = rz(-5 * c)
    pose["colonne"] = rx(11) @ rz(8 * c)
    pose["poitrine"] = rx(9) @ rz(8 * c)
    pose["cou"] = rx(-10) @ rz(-5 * c)
    pose["tete"] = rx(-10) @ rz(-5 * c)
    o = 2 * TAU * p
    pose["cape1"] = rx(50 + 6 * math.sin(o)) @ rz(24)
    pose["cape2"] = rx(16 + 12 * math.sin(o - 0.9)) @ rz(10)
    pose["cape3"] = rx(4 + 15 * math.sin(o - 1.8)) @ rz(8)
    pose["cape4"] = rx(-10 + 18 * math.sin(o - 2.7)) @ rz(6)
    vol = 0.0
    for d in (0.0, 0.5):
        u = ((p - d) % 1.0 - 0.385) / 0.11
        if 0 < u < 1:
            vol = 0.08 * math.sin(math.pi * u) ** 2
    pose["vol"] = vol
    return pose


SAUT_MONTEE = {
    "cuisse.D": rx(-72), "tibia.D": rx(108), "pied.D": rx(12),
    "cuisse.G": rx(28), "tibia.G": rx(55), "pied.G": rx(35),
    "bras.D": rx(-150) @ ry(-6), "avant_bras.D": rx(-14),
    "bras.G": rx(42) @ ry(10), "avant_bras.G": rx(-55),
    "colonne": rx(-3), "poitrine": rx(-6), "cou": rx(-4), "tete": rx(-8),
    "cape1": rx(30) @ rz(22), "cape2": rx(10) @ rz(8), "cape3": rx(8), "cape4": rx(6),
}
SAUT_SOMMET = {
    "cuisse.D": rx(-82), "tibia.D": rx(120), "pied.D": rx(10),
    "cuisse.G": rx(-8), "tibia.G": rx(92), "pied.G": rx(30),
    "bras.D": rx(-138) @ ry(-6), "avant_bras.D": rx(-22),
    "bras.G": rx(30) @ ry(14), "avant_bras.G": rx(-70),
    "colonne": rx(4), "poitrine": rx(2), "cou": rx(-4), "tete": rx(-4),
    "cape1": rx(56) @ rz(24), "cape2": rx(14) @ rz(10), "cape3": rx(10), "cape4": rx(-6),
}
SAUT_DESCENTE = {
    "cuisse.D": rx(-38), "tibia.D": rx(30), "pied.D": rx(-8),
    "cuisse.G": rx(8), "tibia.G": rx(52), "pied.G": rx(20),
    "bras.D": rx(-70) @ ry(-22), "avant_bras.D": rx(-35),
    "bras.G": rx(48) @ ry(26), "avant_bras.G": rx(-40),
    "colonne": rx(9), "poitrine": rx(6), "cou": rx(-6), "tete": rx(-6),
    "cape1": rx(84) @ rz(24), "cape2": rx(16) @ rz(10), "cape3": rx(12), "cape4": rx(-12),
}


def pose_saut(i, n):
    u = i / (n - 1)
    if u < 0.5:
        pose = A.melanger(SAUT_MONTEE, SAUT_SOMMET, lisse(0.0, 0.5, u))
    else:
        pose = A.melanger(SAUT_SOMMET, SAUT_DESCENTE, lisse(0.5, 1.0, u))
    pose["vol"] = 4 * 0.60 * u * (1 - u)
    return pose


def pose_glissade(i, n):
    o = TAU * i / n
    return {
        "hanches": rx(-38),
        "colonne": rx(6), "poitrine": rx(8), "cou": rx(10), "tete": rx(12 + 2 * math.sin(o)),
        "cuisse.D": rx(-56), "tibia.D": rx(8), "pied.D": rx(-6),
        "cuisse.G": rx(-105), "tibia.G": rx(95), "pied.G": rx(48),
        "bras.D": rx(30) @ ry(10), "avant_bras.D": rx(-6),
        "bras.G": rx(-82) @ ry(4), "avant_bras.G": rx(-22 - 3 * math.sin(o)),
        "cape1": rx(104 + 4 * math.sin(o)) @ rz(22), "cape2": rx(10 + 7 * math.sin(o - 0.9)) @ rz(8),
        "cape3": rx(-4 + 9 * math.sin(o - 1.8)), "cape4": rx(-10 + 11 * math.sin(o - 2.7)),
    }


def pose_repos(i, n):
    o = TAU * i / n
    pose = {
        "hanches": rz(-6) @ ry(2.5), "colonne": rx(-2) @ ry(-2), "poitrine": rx(-3 - 1.2 * math.sin(o)) @ rz(4),
        "cou": rx(2), "tete": rx(-2) @ rz(5) @ ry(-2),
        "cuisse.G": rx(-4) @ ry(-5), "tibia.G": rx(8), "pied.G": rx(-4),
        "cuisse.D": rx(3) @ ry(6), "tibia.D": rx(3),
        "cape1": rx(4 + 1.5 * math.sin(o)), "cape2": rx(3 + 2.5 * math.sin(o - 0.8)),
        "cape3": rx(2 + 3.0 * math.sin(o - 1.6)), "cape4": rx(1 + 3.5 * math.sin(o - 2.4)),
    }
    for sfx, cote in (("G", 1), ("D", -1)):
        pose["bras." + sfx] = rx(6) @ ry(-cote * (10 + 1.2 * math.sin(o))) @ rz(-cote * 30)
        pose["avant_bras." + sfx] = rx(-42)
    return pose


MOUVEMENTS = [("course", 20, pose_course), ("saut", 20, pose_saut),
              ("glissade", 12, pose_glissade), ("repos", 24, pose_repos)]

# ---------------------------------------------------------------------- rendu
cam = A.studio(MOTEUR)
scene = bpy.context.scene
CENTRE = (0, 0.02, 0.92)


def tour(nom, taille=(440, 700), angles=(0, 35, 90, 145, 180)):
    chemins = []
    for angle in angles:
        A.viser(cam, angle, CENTRE, 2.02, taille)
        chemin = SORTIE / "vues" / ("%s-%03d.png" % (nom, angle))
        A.rendre(chemin)
        chemins.append(chemin)
    A.planche(chemins, len(angles), SORTIE / (nom + ".png"))


def portrait(nom):
    A.viser(cam, 14, (0, 0, 1.47), 0.66, (700, 700), elevation=2)
    A.rendre(SORTIE / "vues" / (nom + ".png"))
    A.planche([SORTIE / "vues" / (nom + ".png")], 1, SORTIE / (nom + ".png"))


if ETAPE == "modele":
    tour("sam-tour")
    portrait("sam-portrait")
    print("TRIANGLES", sum(len(p.vertices) - 2 for p in corps.data.polygons))
    sys.exit(0)

ACTIONS = {}
for nom, images, fonction in MOUVEMENTS:
    ACTIONS[nom] = (images,) + A.cuire(arm, "Sam · " + nom, images, fonction, au_sol=[corps], masques=SANS_CAPE,
                                       boucle=nom != "saut")


def film(nom, images_voulues, angle=90, taille=(384, 384), champ=2.6, centre=(0, 0.28, 1.05), dossier=None,
         elevation=2):
    """Rend des images d'un mouvement et les range dans un dossier."""
    images, action, creneau = ACTIONS[nom]
    A.jouer(arm, action, creneau)
    chemins = []
    for k, i in enumerate(images_voulues):
        scene.frame_set(i % images + 1)
        A.viser(cam, angle(k) if callable(angle) else angle, centre, champ, taille, elevation=elevation)
        chemin = SORTIE / (dossier or nom) / ("%s-%02d.png" % (nom, k))
        A.rendre(chemin)
        chemins.append(chemin)
    return chemins


if ETAPE == "poses":
    vues = (film("course", (0, 3, 5, 8, 10, 13, 15, 18), dossier="controle")
            + film("saut", (0, 5, 10, 15, 19), dossier="controle")
            + film("glissade", (0, 6), dossier="controle")
            + film("repos", (0,), angle=30, dossier="controle"))
    A.planche(vues, 8, SORTIE / "sam-poses.png")
    sys.exit(0)

if ETAPE == "grand":  # deux grandes images de course, pour les planches de comparaison
    film("course", (8,), taille=(900, 900), champ=2.3, centre=(0, 0.22, 0.95), dossier="grand-profil")
    film("course", (8,), angle=42, taille=(900, 900), champ=2.3, centre=(0, 0.22, 0.95), dossier="grand-trois-quarts")
    sys.exit(0)

# -------------------------------------------------------------------- sorties
images_repos, action_repos, creneau_repos = ACTIONS["repos"]
if ETAPE != "glb":  # « glb » refait seulement le fichier Blender et l'export
    A.jouer(arm, action_repos, creneau_repos)
    scene.frame_set(1)
    tour("sam-tour")
    portrait("sam-portrait")

    for nom, colonnes in (("course", 10), ("saut", 10), ("glissade", 6)):
        vues = film(nom, range(ACTIONS[nom][0]))
        A.planche(vues, colonnes, SORTIE / ("sam-%s.png" % nom))
        A.planche(vues, colonnes, SORTIE / ("sam-%s-jeu.png" % nom), fond=None)
    film("course", range(60), angle=lambda k: 90 + k * 6, taille=(420, 420), champ=2.9, centre=(0, 0.10, 0.98),
         dossier="tour-complet", elevation=6)
    film("repos", range(images_repos), angle=28, taille=(420, 420), champ=2.2, centre=(0, 0.04, 0.95),
         dossier="repos", elevation=4)

# Fichier Blender modifiable : il s'ouvre sur Sam au repos, mouvements rangés par piste.
visage.pack()
A.jouer(arm, action_repos, creneau_repos)
scene.frame_start, scene.frame_end = 1, images_repos
scene.render.fps = 30
bpy.ops.wm.save_as_mainfile(filepath=str(SORTIE / "Sam.blend"), compress=True)

# Export GLB pour le navigateur : couleurs simples, contour en coque, quatre mouvements.
A.exporter_glb(SORTIE / "sam.glb", arm, corps, coque, ACTIONS, visage)
print("TRIANGLES", sum(len(p.vertices) - 2 for p in corps.data.polygons))
print("TERMINE")
