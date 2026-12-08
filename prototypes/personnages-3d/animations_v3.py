"""Animations v3 haute qualité pour les héros 3D d'English Quest.

Améliorations majeures par rapport aux mouvements procéduraux simples de `humain.py` :
- Clavicules (`clavicule.G/D`) pour des épaules vivantes et des aisselles propres (zéro écrasement).
- Fermeture des doigts (`doigts.G/D`) : vrais poings fermés en course et en saut, détente au repos, main
  d'appui ouverte en glissade.
- Articulation des orteils (`orteil.G/D`) : vraie poussée du pied en fin de foulée.
- Transfert de poids latéral du bassin, bascule pelvienne et contre-rotation épaules/hanches en course.
- Course 24 images, Saut 24 images (impulsion -> montée héroïque -> sommet -> réception), Glissade 18 images
  dynamique (main d'appui dégagée de la cape), Repos 36 images (contrapposto héroïque façon League of Legends).
- Solveur anti-clipping de cape : à chaque image, vérifie les intersections cape <-> corps/bras par BVH et
  relève ou écarte automatiquement les os de la cape si un membre s'en approche.
"""
import math

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import atelier as A

TAU = math.tau
rx, ry, rz, lisse = A.rx, A.ry, A.rz, A.lisse


# ------------------------------------------------------------------ utilitaires

def _hermite_cles(cles, u):
    """Interpole une liste de (t, valeur) dans [0, 1] avec lissage Catmull-Rom borné (pas d'overshoot)."""
    if u <= cles[0][0]:
        return cles[0][1]
    if u >= cles[-1][0]:
        return cles[-1][1]
    for i in range(len(cles) - 1):
        t0, v0 = cles[i]
        t1, v1 = cles[i + 1]
        if t0 <= u <= t1:
            f = (u - t0) / max(t1 - t0, 1e-6)
            s = f * f * (3.0 - 2.0 * f)
            return v0 + (v1 - v0) * s
    return cles[-1][1]


def _periodique_doux(valeurs, p):
    """Interpolation périodique douce sur [0, 1) par courbe de Catmull-Rom."""
    return A.periodique(valeurs, p)


# ------------------------------------------------------------------ 1. COURSE (24 images)
# Cycle athlétique 8 temps :
#   0.000 : contact talon/médio-pied G   (jambe G devant, jambe D pousse derrière)
#   0.125 : amorti / point bas G         (genou G fléchit, bassin bas et décalé à G)
#   0.250 : passage G                    (jambe G verticale, genou D monte vite)
#   0.375 : poussée / impulsion G        (jambe G tendue derrière, pointe D haute)
#   0.500 : contact D                    (symétrique)
#   0.625 : amorti / point bas D
#   0.750 : passage D
#   0.875 : poussée / impulsion D

# Angles positifs de CUISSE = vers l'avant (convertis en rx(-angle) ci-dessous).
_COURSE_CUISSE = [38.0, 20.0, -8.0, -40.0, -34.0, 18.0, 64.0, 56.0]
_COURSE_GENOU = [14.0, 40.0, 24.0, 12.0, 86.0, 114.0, 92.0, 34.0]
_COURSE_CHEVILLE = [8.0, 18.0, 22.0, -24.0, -28.0, -14.0, 2.0, 10.0]
_COURSE_ORTEIL = [0.0, 4.0, 10.0, 34.0, 8.0, 0.0, 0.0, 0.0]
_COURSE_BRAS = [-44.0, -34.0, -4.0, 36.0, 62.0, 46.0, 10.0, -26.0]
_COURSE_COUDE = [84.0, 78.0, 88.0, 104.0, 112.0, 102.0, 90.0, 86.0]

# Profils de course distincts par personnalité de héros (`heros`, `acrobate`, `aviatrice`, `colosse`) :
# - `acrobate` (Maya) : foulée bondissante genoux hauts, bras joyeux vifs, rebond élastique !
# - `aviatrice` (Sora) : sprint fusée penché en avant, bras profilés vers l'arrière en ailes d'avion !
# - `colosse` (Atlas) : charge lourde et puissante d'ours, large écart, fort roulis d'épaules, gros balancier !
_COURSE_STYLES = {
    "heros": dict(
        cuisse=_COURSE_CUISSE, genou=_COURSE_GENOU, bras=_COURSE_BRAS, coude=_COURSE_COUDE,
        hanche_ecart=2.5, lean_h=10.0, lean_c=7.0, lean_p=5.5, sway=0.020, bascule=4.0,
        torsion=9.5, vol=0.075, doigts=18.0, abduc_plus=0.0, tete_bob=1.8,
    ),
    "acrobate": dict(
        cuisse=[44.0, 24.0, -6.0, -38.0, -32.0, 26.0, 76.0, 66.0],
        genou=[12.0, 36.0, 20.0, 10.0, 92.0, 122.0, 96.0, 28.0],
        bras=[-38.0, -26.0, 6.0, 46.0, 70.0, 52.0, 16.0, -22.0],
        coude=[68.0, 62.0, 74.0, 92.0, 98.0, 88.0, 76.0, 70.0],
        hanche_ecart=3.5, lean_h=7.0, lean_c=4.5, lean_p=3.5, sway=0.026, bascule=5.8,
        torsion=12.0, vol=0.105, doigts=12.0, abduc_plus=5.0, tete_bob=3.2,
    ),
    "aviatrice": dict(
        cuisse=[42.0, 22.0, -10.0, -48.0, -40.0, 16.0, 60.0, 54.0],
        genou=[16.0, 42.0, 26.0, 14.0, 94.0, 118.0, 88.0, 36.0],
        # Bras profilés en ailes d'avion vers l'arrière (oscillation dynamique aérodynamique !)
        bras=[-66.0, -58.0, -42.0, -30.0, -38.0, -52.0, -62.0, -68.0],
        coude=[30.0, 26.0, 34.0, 44.0, 40.0, 34.0, 28.0, 28.0],
        hanche_ecart=3.0, lean_h=22.0, lean_c=11.0, lean_p=9.0, sway=0.015, bascule=3.0,
        torsion=6.5, vol=0.062, doigts=0.0, abduc_plus=12.0, tete_bob=1.0,
    ),
    "colosse": dict(
        cuisse=[32.0, 16.0, -6.0, -34.0, -26.0, 14.0, 52.0, 46.0],
        genou=[18.0, 44.0, 28.0, 14.0, 74.0, 98.0, 82.0, 38.0],
        bras=[-48.0, -36.0, -4.0, 40.0, 68.0, 50.0, 12.0, -28.0],
        coude=[62.0, 56.0, 66.0, 84.0, 90.0, 80.0, 68.0, 64.0],
        hanche_ecart=8.5, lean_h=14.0, lean_c=9.0, lean_p=7.0, sway=0.032, bascule=7.8,
        torsion=13.5, vol=0.048, doigts=20.0, abduc_plus=4.0, tete_bob=2.5,
    ),
    "skateur": dict(
        # Léo : course cool de skateur/surfeur — buste légèrement de biais, coudes bas et bras ouverts en équilibre !
        cuisse=[44.0, 24.0, -8.0, -42.0, -32.0, 24.0, 72.0, 60.0],
        genou=[18.0, 48.0, 30.0, 14.0, 92.0, 122.0, 98.0, 36.0],
        bras=[-58.0, -42.0, -6.0, 32.0, 52.0, 38.0, 4.0, -36.0],
        coude=[36.0, 32.0, 38.0, 48.0, 54.0, 46.0, 38.0, 34.0],
        hanche_ecart=5.5, lean_h=14.0, lean_c=7.0, lean_p=5.5, sway=0.028, bascule=6.5,
        torsion=16.0, vol=0.096, doigts=4.0, abduc_plus=14.0, tete_bob=4.2,
        bias_rz=14.0, tete_sniff=0.0, asym_bras=None,
    ),
    "messagere": dict(
        # Alma : sprint athlétique de coursière — corps très penché en attaque, bras pistons serrés et foulée rasante !
        cuisse=[48.0, 24.0, -14.0, -56.0, -46.0, 20.0, 74.0, 66.0],
        genou=[10.0, 36.0, 20.0, 8.0, 98.0, 128.0, 96.0, 28.0],
        bras=[-66.0, -52.0, -8.0, 54.0, 84.0, 64.0, 16.0, -40.0],
        coude=[112.0, 108.0, 116.0, 124.0, 128.0, 122.0, 114.0, 110.0],
        hanche_ecart=2.0, lean_h=19.0, lean_c=10.5, lean_p=8.5, sway=0.012, bascule=2.8,
        torsion=11.0, vol=0.072, doigts=18.0, abduc_plus=-2.0, tete_bob=0.8,
        bias_rz=0.0, tete_sniff=0.0, asym_bras=None,
    ),
    "limier": dict(
        # Basile : démarche de limier qui flaire la piste ! Tête penchée qui balaye gauche/droite, fort dandinement, main D repliée devant !
        cuisse=[28.0, 14.0, -4.0, -26.0, -20.0, 12.0, 44.0, 38.0],
        genou=[22.0, 44.0, 30.0, 18.0, 68.0, 86.0, 72.0, 38.0],
        bras=[-34.0, -24.0, 0.0, 26.0, 44.0, 32.0, 6.0, -20.0],
        coude=[74.0, 70.0, 76.0, 86.0, 92.0, 84.0, 76.0, 74.0],
        hanche_ecart=10.5, lean_h=16.0, lean_c=9.0, lean_p=8.0, sway=0.036, bascule=9.5,
        torsion=10.0, vol=0.036, doigts=12.0, abduc_plus=6.0, tete_bob=3.0,
        bias_rz=0.0, tete_sniff=14.0, asym_bras="limier",
    ),
    "apothicaire": dict(
        # Laura : course sautillante légère et aérienne — grand rebond joyeux, bras légers et ouverts, pas dansant !
        cuisse=[46.0, 26.0, -4.0, -34.0, -28.0, 28.0, 80.0, 68.0],
        genou=[12.0, 34.0, 18.0, 10.0, 88.0, 116.0, 90.0, 26.0],
        bras=[-30.0, -18.0, 12.0, 44.0, 62.0, 44.0, 16.0, -16.0],
        coude=[44.0, 40.0, 48.0, 58.0, 64.0, 56.0, 48.0, 44.0],
        hanche_ecart=3.0, lean_h=5.0, lean_c=3.0, lean_p=2.0, sway=0.026, bascule=6.2,
        torsion=9.5, vol=0.114, doigts=2.0, abduc_plus=11.0, tete_bob=4.0,
        bias_rz=0.0, tete_sniff=0.0, asym_bras=None,
    ),
}


def pose_course_v3(h, i, n):
    p = i / n
    ph = TAU * p
    c1 = math.cos(ph)         # +1 au contact G (p=0), -1 au contact D (p=0.5)
    s1 = math.sin(ph)         # +1 au passage G (p=0.25), -1 au passage D (p=0.75)
    c2 = math.cos(2.0 * ph)   # 2x par cycle (rebond à chaque foulée)
    s2 = math.sin(2.0 * ph)

    pose = {}
    k = h.k
    st = _COURSE_STYLES.get(getattr(h, "style_anim", "heros"), _COURSE_STYLES["heros"])
    ecart_bras = getattr(h, "ecart_bras_course", 14.0) + st["abduc_plus"]

    for sfx, cote, dec in (("G", 1, 0.0), ("D", -1, 0.5)):
        q = (p + dec) % 1.0
        cuisse = _periodique_doux(st["cuisse"], q)
        genou = max(4.0, _periodique_doux(st["genou"], q))
        cheville = _periodique_doux(_COURSE_CHEVILLE, q)
        orteil = max(0.0, _periodique_doux(_COURSE_ORTEIL, q))

        pose["cuisse." + sfx] = rx(-cuisse) @ ry(-cote * st["hanche_ecart"])
        pose["tibia." + sfx] = rx(genou)
        pose["pied." + sfx] = rx(-cheville)
        pose["orteil." + sfx] = rx(-orteil)

        bras = _periodique_doux(st["bras"], q)
        coude = _periodique_doux(st["coude"], q)
        clav_avance = 6.0 * (bras / 62.0)
        clav_hausse = 3.0 + 2.5 * max(0.0, bras / 62.0)
        pose["clavicule." + sfx] = rz(cote * clav_avance) @ ry(-cote * clav_hausse)

        recul = max(0.0, -bras / 55.0)
        abduction = ecart_bras + 6.0 * recul
        rot_int = -cote * (8.0 + 6.0 * max(0.0, bras / 62.0))
        if st.get("asym_bras") == "limier" and sfx == "D":
            # Basile garde sa patte droite repliée devant le gilet comme s'il tenait sa loupe tout en courant !
            pose["bras." + sfx] = rx(-46.0 + 8.0 * c1) @ ry(-cote * (ecart_bras + 2.0)) @ rz(rot_int)
            pose["avant_bras." + sfx] = rx(-108.0 + 6.0 * s1) @ rz(cote * 10.0)
        else:
            pose["bras." + sfx] = rx(-bras) @ ry(-cote * abduction) @ rz(rot_int)
            pose["avant_bras." + sfx] = rx(-coude) @ rz(cote * 6.0)
        pose["main." + sfx] = rz(cote * 4.0)
        pose["doigts." + sfx] = ry(cote * st["doigts"])

    sway_x = st["sway"] * k * math.sin(ph + 0.35)
    bascule_y = -st["bascule"] * math.sin(ph + 0.35)
    torsion_hanches = -st["torsion"] * c1
    bias_rz = st.get("bias_rz", 0.0)
    tete_sniff = st.get("tete_sniff", 0.0)
    pose["hanches:loc"] = Vector((sway_x, 0.0, 0.0))
    pose["hanches"] = rx(st["lean_h"] + 2.5 * s2) @ ry(bascule_y) @ rz(torsion_hanches + bias_rz)

    pose["colonne"] = rx(st["lean_c"] - 1.5 * c2) @ ry(-bascule_y * 0.6) @ rz(st["torsion"] * c1 - bias_rz * 0.35)
    pose["poitrine"] = rx(st["lean_p"] - 1.0 * c2) @ ry(-bascule_y * 0.4) @ rz((st["torsion"] - 0.5) * c1 - bias_rz * 0.35)

    comp_lean = -(st["lean_h"] + st["lean_c"] + st["lean_p"]) * 0.46
    pose["cou"] = rx(comp_lean + 1.0 * s2 + tete_sniff * 0.4) @ rz(-4.5 * c1 - bias_rz * 0.15)
    pose["tete"] = rx(comp_lean + st["tete_bob"] * s2 + tete_sniff * 0.6) @ ry(4.5 * s1 if getattr(h, "style_anim", "") == "apothicaire" else 0.0) @ rz((-4.5 * c1 - bias_rz * 0.15) + (12.0 * s1 if tete_sniff else 0.0))

    vol = 0.0
    for d in (0.0, 0.5):
        u = ((p - d) % 1.0 - 0.34) / 0.16
        if 0.0 < u < 1.0:
            vol = st["vol"] * k * (math.sin(math.pi * u) ** 1.6)
    pose["vol"] = vol

    base_cape = (46.0, 14.0, 6.0, -10.0)
    onde_cape = (4.0, 9.0, 14.0, 18.0)
    torsion_cape = (6.0 * c1, 8.0 * math.cos(ph - 0.5), 10.0 * math.cos(ph - 1.0), 12.0 * math.cos(ph - 1.5))
    for j in range(4):
        ang = base_cape[j] + onde_cape[j] * math.sin(2.0 * ph - 0.85 * j)
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(torsion_cape[j])

    return pose


# ------------------------------------------------------------------ 2. SAUT (24 images)
# Saut de super-héros en 4 temps :
#   u = 0.00 : impulsion (flexion rapide puis poussée explosive)
#   u = 0.28 : montée héroïque (genou D très haut, poing D levé vers le ciel, poitrine fière)
#   u = 0.55 : sommet aérien (suspension expressive, bras équilibrés)
#   u = 1.00 : préparation d'atterrissage (jambes vers le sol, bras en avant)

_SAUT_POSES = [
    (0.00, {
        "hanches": rx(16) @ rz(-6),
        "colonne": rx(10) @ rz(4), "poitrine": rx(8) @ rz(4),
        "cou": rx(-12), "tete": rx(-14),
        "cuisse.D": rx(-52) @ ry(4), "tibia.D": rx(76), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(18) @ ry(-4), "tibia.G": rx(24), "pied.G": rx(-34), "orteil.G": rx(-28),
        "clavicule.D": ry(6) @ rz(-4), "bras.D": rx(-75) @ ry(22), "avant_bras.D": rx(-78), "doigts.D": ry(-18),
        "clavicule.G": ry(-4) @ rz(4), "bras.G": rx(38) @ ry(-18), "avant_bras.G": rx(-52), "doigts.G": ry(18),
    }),
    (0.28, {
        "hanches": rx(-6) @ rz(-10),
        "colonne": rx(-4) @ rz(8), "poitrine": rx(-6) @ rz(8),
        "cou": rx(-4) @ rz(-4), "tete": rx(-8) @ rz(-4),
        "cuisse.D": rx(-88) @ ry(5), "tibia.D": rx(114), "pied.D": rx(-18), "orteil.D": rx(0),
        "cuisse.G": rx(28) @ ry(-5), "tibia.G": rx(58), "pied.G": rx(-30), "orteil.G": rx(0),
        "clavicule.D": ry(12) @ rz(-4), "bras.D": rx(-124) @ ry(20), "avant_bras.D": rx(-24), "doigts.D": ry(-20),
        "clavicule.G": ry(-6) @ rz(6), "bras.G": rx(34) @ ry(-22), "avant_bras.G": rx(-68), "doigts.G": ry(18),
    }),
    (0.58, {
        "hanches": rx(2) @ rz(-6),
        "colonne": rx(2) @ rz(5), "poitrine": rx(2) @ rz(5),
        "cou": rx(-3) @ rz(-3), "tete": rx(-5) @ rz(-3),
        "cuisse.D": rx(-74) @ ry(6), "tibia.D": rx(102), "pied.D": rx(-12), "orteil.D": rx(0),
        "cuisse.G": rx(-12) @ ry(-6), "tibia.G": rx(88), "pied.G": rx(-20), "orteil.G": rx(0),
        "clavicule.D": ry(10) @ rz(-4), "bras.D": rx(-112) @ ry(22), "avant_bras.D": rx(-30), "doigts.D": ry(-18),
        "clavicule.G": ry(-8) @ rz(4), "bras.G": rx(26) @ ry(-24), "avant_bras.G": rx(-62), "doigts.G": ry(16),
    }),
    (1.00, {
        "hanches": rx(12) @ rz(-2),
        "colonne": rx(8) @ rz(2), "poitrine": rx(6) @ rz(2),
        "cou": rx(-8), "tete": rx(-10),
        "cuisse.D": rx(-42) @ ry(4), "tibia.D": rx(36), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(10) @ ry(-4), "tibia.G": rx(54), "pied.G": rx(-12), "orteil.G": rx(0),
        "clavicule.D": ry(6), "bras.D": rx(-62) @ ry(24), "avant_bras.D": rx(-48), "doigts.D": ry(-14),
        "clavicule.G": ry(-6), "bras.G": rx(36) @ ry(-26), "avant_bras.G": rx(-58), "doigts.G": ry(14),
    }),
]


def _interpoler_poses(cles, u):
    if u <= cles[0][0]:
        return dict(cles[0][1])
    if u >= cles[-1][0]:
        return dict(cles[-1][1])
    for idx in range(len(cles) - 1):
        t0, p0 = cles[idx]
        t1, p1 = cles[idx + 1]
        if t0 <= u <= t1:
            f = lisse(t0, t1, u)
            return A.melanger(p0, p1, f)
    return dict(cles[-1][1])


# Saut étoile / bond gymnaste ultra-expressif (Maya — `acrobate`) : deux bras grand ouverts en V joyeux !
_SAUT_ACROBATE = [
    (0.00, {
        "hanches": rx(18) @ rz(4), "colonne": rx(10), "poitrine": rx(8),
        "cou": rx(-12), "tete": rx(-14),
        "cuisse.D": rx(-56) @ ry(5), "tibia.D": rx(84), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(-52) @ ry(-5), "tibia.G": rx(80), "pied.G": rx(10), "orteil.G": rx(0),
        "clavicule.D": ry(6), "bras.D": rx(34) @ ry(24), "avant_bras.D": rx(-56), "doigts.D": ry(0),
        "clavicule.G": ry(-6), "bras.G": rx(34) @ ry(-24), "avant_bras.G": rx(-56), "doigts.G": ry(0),
    }),
    (0.30, {
        "hanches": rx(-10) @ rz(8), "colonne": rx(-6) @ rz(-4), "poitrine": rx(-8) @ rz(-4),
        "cou": rx(-4), "tete": rx(-8) @ ry(6),
        "cuisse.D": rx(-74) @ ry(14), "tibia.D": rx(38), "pied.D": rx(-24), "orteil.D": rx(0),
        "cuisse.G": rx(36) @ ry(-14), "tibia.G": rx(66), "pied.G": rx(-28), "orteil.G": rx(0),
        "clavicule.D": ry(14), "bras.D": rx(-134) @ ry(38), "avant_bras.D": rx(-10), "doigts.D": ry(0),
        "clavicule.G": ry(-14), "bras.G": rx(-134) @ ry(-38), "avant_bras.G": rx(-10), "doigts.G": ry(0),
    }),
    (0.62, {
        "hanches": rx(-4) @ rz(4), "colonne": rx(-2), "poitrine": rx(-4),
        "cou": rx(-4), "tete": rx(-6) @ ry(-4),
        "cuisse.D": rx(-56) @ ry(18), "tibia.D": rx(62), "pied.D": rx(-18), "orteil.D": rx(0),
        "cuisse.G": rx(-48) @ ry(-18), "tibia.G": rx(68), "pied.G": rx(-18), "orteil.G": rx(0),
        "clavicule.D": ry(10), "bras.D": rx(-116) @ ry(48), "avant_bras.D": rx(-14), "doigts.D": ry(0),
        "clavicule.G": ry(-10), "bras.G": rx(-116) @ ry(-48), "avant_bras.G": rx(-14), "doigts.G": ry(0),
    }),
    (1.00, {
        "hanches": rx(14), "colonne": rx(8), "poitrine": rx(6),
        "cou": rx(-8), "tete": rx(-10),
        "cuisse.D": rx(-38) @ ry(5), "tibia.D": rx(46), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(-28) @ ry(-5), "tibia.G": rx(42), "pied.G": rx(6), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-34) @ ry(26), "avant_bras.D": rx(-32), "doigts.D": ry(0),
        "clavicule.G": ry(-4), "bras.G": rx(-34) @ ry(-26), "avant_bras.G": rx(-32), "doigts.G": ry(0),
    }),
]

# Saut plané d'aviatrice en ailes d'avion (Sora — `aviatrice`) : bras grand étendus en ailes + tangage aérien !
_SAUT_AVIATRICE = [
    (0.00, {
        "hanches": rx(24), "colonne": rx(12), "poitrine": rx(10),
        "cou": rx(-18), "tete": rx(-20),
        "cuisse.D": rx(-48) @ ry(4), "tibia.D": rx(76), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(20) @ ry(-4), "tibia.G": rx(34), "pied.G": rx(-28), "orteil.G": rx(-20),
        "clavicule.D": ry(6), "bras.D": rx(44) @ ry(34), "avant_bras.D": rx(-22), "doigts.D": ry(0),
        "clavicule.G": ry(-6), "bras.G": rx(44) @ ry(-34), "avant_bras.G": rx(-22), "doigts.G": ry(0),
    }),
    (0.32, {
        "hanches": rx(18) @ ry(10), "colonne": rx(8) @ ry(4), "poitrine": rx(6) @ ry(4),
        "cou": rx(-16) @ ry(-6), "tete": rx(-18) @ ry(-8),
        "cuisse.D": rx(-22) @ ry(6), "tibia.D": rx(114), "pied.D": rx(-28), "orteil.D": rx(0),
        "cuisse.G": rx(-14) @ ry(-6), "tibia.G": rx(108), "pied.G": rx(-26), "orteil.G": rx(0),
        "clavicule.D": ry(10), "bras.D": rx(-10) @ ry(74), "avant_bras.D": rx(-10), "doigts.D": ry(0),
        "clavicule.G": ry(-10), "bras.G": rx(-10) @ ry(-74), "avant_bras.G": rx(-10), "doigts.G": ry(0),
    }),
    (0.65, {
        "hanches": rx(14) @ ry(-10), "colonne": rx(6) @ ry(-4), "poitrine": rx(4) @ ry(-4),
        "cou": rx(-12) @ ry(6), "tete": rx(-14) @ ry(8),
        "cuisse.D": rx(-34) @ ry(6), "tibia.D": rx(104), "pied.D": rx(-20), "orteil.D": rx(0),
        "cuisse.G": rx(-24) @ ry(-6), "tibia.G": rx(98), "pied.G": rx(-20), "orteil.G": rx(0),
        "clavicule.D": ry(8), "bras.D": rx(-6) @ ry(76), "avant_bras.D": rx(-10), "doigts.D": ry(0),
        "clavicule.G": ry(-8), "bras.G": rx(-6) @ ry(-76), "avant_bras.G": rx(-10), "doigts.G": ry(0),
    }),
    (1.00, {
        "hanches": rx(18), "colonne": rx(10), "poitrine": rx(8),
        "cou": rx(-12), "tete": rx(-14),
        "cuisse.D": rx(-44) @ ry(5), "tibia.D": rx(42), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(12) @ ry(-5), "tibia.G": rx(48), "pied.G": rx(-12), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(22) @ ry(44), "avant_bras.D": rx(-24), "doigts.D": ry(0),
        "clavicule.G": ry(-4), "bras.G": rx(22) @ ry(-44), "avant_bras.G": rx(-24), "doigts.G": ry(0),
    }),
]

# Grand bond rugissant d'ours / smash massif (Atlas — `colosse`) : deux bras levés puis double impact au sol !
_SAUT_COLOSSE = [
    (0.00, {
        "hanches": rx(26), "colonne": rx(14), "poitrine": rx(12),
        "cou": rx(-14), "tete": rx(-18),
        "cuisse.D": rx(-62) @ ry(12), "tibia.D": rx(92), "pied.D": rx(14), "orteil.D": rx(0),
        "cuisse.G": rx(-62) @ ry(-12), "tibia.G": rx(92), "pied.G": rx(14), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(36) @ ry(28), "avant_bras.D": rx(-48), "doigts.D": ry(-20),
        "clavicule.G": ry(-4), "bras.G": rx(36) @ ry(-28), "avant_bras.G": rx(-48), "doigts.G": ry(20),
    }),
    (0.32, {
        "hanches": rx(-8), "colonne": rx(-6), "poitrine": rx(-8),
        "cou": rx(-4), "tete": rx(-12),
        "cuisse.D": rx(-66) @ ry(14), "tibia.D": rx(98), "pied.D": rx(-16), "orteil.D": rx(0),
        "cuisse.G": rx(-62) @ ry(-14), "tibia.G": rx(94), "pied.G": rx(-16), "orteil.G": rx(0),
        "clavicule.D": ry(14), "bras.D": rx(-126) @ ry(34), "avant_bras.D": rx(-34), "doigts.D": ry(-20),
        "clavicule.G": ry(-14), "bras.G": rx(-126) @ ry(-34), "avant_bras.G": rx(-34), "doigts.G": ry(20),
    }),
    (0.68, {
        "hanches": rx(10), "colonne": rx(8), "poitrine": rx(8),
        "cou": rx(-8), "tete": rx(-10),
        "cuisse.D": rx(-54) @ ry(12), "tibia.D": rx(76), "pied.D": rx(0), "orteil.D": rx(0),
        "cuisse.G": rx(-50) @ ry(-12), "tibia.G": rx(72), "pied.G": rx(0), "orteil.G": rx(0),
        "clavicule.D": ry(10), "bras.D": rx(-94) @ ry(36), "avant_bras.D": rx(-52), "doigts.D": ry(-20),
        "clavicule.G": ry(-10), "bras.G": rx(-94) @ ry(-36), "avant_bras.G": rx(-52), "doigts.G": ry(20),
    }),
    (1.00, {
        "hanches": rx(22), "colonne": rx(14), "poitrine": rx(12),
        "cou": rx(-14), "tete": rx(-14),
        "cuisse.D": rx(-48) @ ry(12), "tibia.D": rx(66), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(-48) @ ry(-12), "tibia.G": rx(66), "pied.G": rx(10), "orteil.G": rx(0),
        "clavicule.D": ry(6), "bras.D": rx(-52) @ ry(26), "avant_bras.D": rx(-42), "doigts.D": ry(-20),
        "clavicule.G": ry(-6), "bras.G": rx(-52) @ ry(-26), "avant_bras.G": rx(-42), "doigts.G": ry(20),
    }),
]

# Saut « Indy Grab 180 » de skateur (Léo — `skateur`) : corps pivoté à 40°, genoux groupés haut, main D qui va attraper la basket !
_SAUT_SKATEUR = [
    (0.00, {
        "hanches": rx(22) @ rz(16), "colonne": rx(10) @ rz(-6), "poitrine": rx(8) @ rz(-6),
        "cou": rx(-12), "tete": rx(-14),
        "cuisse.D": rx(-58) @ ry(6), "tibia.D": rx(86), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(-50) @ ry(-6), "tibia.G": rx(80), "pied.G": rx(10), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(34) @ ry(32), "avant_bras.D": rx(-38), "doigts.D": ry(0),
        "clavicule.G": ry(-4), "bras.G": rx(-28) @ ry(-32), "avant_bras.G": rx(-42), "doigts.G": ry(0),
    }),
    (0.34, {
        "hanches": rx(12) @ ry(-14) @ rz(42), "colonne": rx(10) @ rz(-14), "poitrine": rx(12) @ rz(-16),
        "cou": rx(-10) @ rz(-8), "tete": rx(-12) @ ry(10) @ rz(-12),
        "cuisse.D": rx(-118) @ ry(18), "tibia.D": rx(132), "pied.D": rx(14), "orteil.D": rx(0),
        "cuisse.G": rx(-102) @ ry(-16), "tibia.G": rx(124), "pied.G": rx(10), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-32) @ ry(10), "avant_bras.D": rx(-14), "doigts.D": ry(-12),
        "clavicule.G": ry(-14), "bras.G": rx(-128) @ ry(-62), "avant_bras.G": rx(-10), "doigts.G": ry(0),
    }),
    (0.68, {
        "hanches": rx(10) @ ry(-10) @ rz(32), "colonne": rx(8) @ rz(-10), "poitrine": rx(8) @ rz(-12),
        "cou": rx(-8) @ rz(-6), "tete": rx(-10) @ ry(6) @ rz(-8),
        "cuisse.D": rx(-104) @ ry(14), "tibia.D": rx(118), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(-82) @ ry(-14), "tibia.G": rx(102), "pied.G": rx(6), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-26) @ ry(16), "avant_bras.D": rx(-18), "doigts.D": ry(0),
        "clavicule.G": ry(-12), "bras.G": rx(-108) @ ry(-54), "avant_bras.G": rx(-16), "doigts.G": ry(0),
    }),
    (1.00, {
        "hanches": rx(16) @ rz(6), "colonne": rx(8), "poitrine": rx(6),
        "cou": rx(-10), "tete": rx(-12),
        "cuisse.D": rx(-46) @ ry(6), "tibia.D": rx(54), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(-38) @ ry(-6), "tibia.G": rx(50), "pied.G": rx(8), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-18) @ ry(30), "avant_bras.D": rx(-32), "doigts.D": ry(0),
        "clavicule.G": ry(-4), "bras.G": rx(-18) @ ry(-30), "avant_bras.G": rx(-32), "doigts.G": ry(0),
    }),
]

# Saut de haie olympique (Alma — `messagere`) : jambe avant tendue à l'horizontale + bras opposé tendu vers la pointe du pied !
_SAUT_MESSAGERE = [
    (0.00, {
        "hanches": rx(20) @ rz(-6), "colonne": rx(12), "poitrine": rx(10),
        "cou": rx(-14), "tete": rx(-16),
        "cuisse.D": rx(-50) @ ry(4), "tibia.D": rx(76), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(26) @ ry(-4), "tibia.G": rx(22), "pied.G": rx(-30), "orteil.G": rx(-24),
        "clavicule.D": ry(4), "bras.D": rx(-54) @ ry(18), "avant_bras.D": rx(-90), "doigts.D": ry(-14),
        "clavicule.G": ry(-4), "bras.G": rx(48) @ ry(-18), "avant_bras.G": rx(-68), "doigts.G": ry(14),
    }),
    (0.34, {
        "hanches": rx(24) @ rz(-12), "colonne": rx(16) @ rz(8), "poitrine": rx(14) @ rz(10),
        "cou": rx(-20) @ rz(-4), "tete": rx(-22) @ rz(-4),
        "cuisse.D": rx(-102) @ ry(2), "tibia.D": rx(12), "pied.D": rx(6), "orteil.D": rx(0),
        "cuisse.G": rx(56) @ ry(-14), "tibia.G": rx(108), "pied.G": rx(-28), "orteil.G": rx(0),
        "clavicule.D": ry(6), "bras.D": rx(54) @ ry(28), "avant_bras.D": rx(-74), "doigts.D": ry(-12),
        "clavicule.G": ry(-10), "bras.G": rx(-106) @ ry(-14), "avant_bras.G": rx(-10), "doigts.G": ry(12),
    }),
    (0.68, {
        "hanches": rx(16) @ rz(-8), "colonne": rx(12) @ rz(4), "poitrine": rx(10) @ rz(6),
        "cou": rx(-14), "tete": rx(-16),
        "cuisse.D": rx(-86) @ ry(4), "tibia.D": rx(22), "pied.D": rx(0), "orteil.D": rx(0),
        "cuisse.G": rx(28) @ ry(-10), "tibia.G": rx(94), "pied.G": rx(-20), "orteil.G": rx(0),
        "clavicule.D": ry(6), "bras.D": rx(34) @ ry(24), "avant_bras.D": rx(-62), "doigts.D": ry(-10),
        "clavicule.G": ry(-8), "bras.G": rx(-84) @ ry(-18), "avant_bras.G": rx(-22), "doigts.G": ry(10),
    }),
    (1.00, {
        "hanches": rx(16), "colonne": rx(10), "poitrine": rx(8),
        "cou": rx(-10), "tete": rx(-12),
        "cuisse.D": rx(-38) @ ry(4), "tibia.D": rx(34), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(12) @ ry(-4), "tibia.G": rx(46), "pied.G": rx(-10), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-34) @ ry(20), "avant_bras.D": rx(-54), "doigts.D": ry(-10),
        "clavicule.G": ry(-4), "bras.G": rx(24) @ ry(-20), "avant_bras.G": rx(-54), "doigts.G": ry(10),
    }),
]

# Saut comique « enjambée de flaque » de détective (Basile — `limier`) : jambes écartées en étoile + 2 bras en moulinet !
_SAUT_LIMIER = [
    (0.00, {
        "hanches": rx(18), "colonne": rx(8), "poitrine": rx(8),
        "cou": rx(-10), "tete": rx(-12),
        "cuisse.D": rx(-46) @ ry(12), "tibia.D": rx(72), "pied.D": rx(12), "orteil.D": rx(0),
        "cuisse.G": rx(-46) @ ry(-12), "tibia.G": rx(72), "pied.G": rx(12), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(28) @ ry(28), "avant_bras.D": rx(-60), "doigts.D": ry(-10),
        "clavicule.G": ry(-4), "bras.G": rx(28) @ ry(-28), "avant_bras.G": rx(-60), "doigts.G": ry(10),
    }),
    (0.35, {
        "hanches": rx(-12) @ ry(6), "colonne": rx(-6), "poitrine": rx(-8),
        "cou": rx(8), "tete": rx(12) @ ry(-4),
        "cuisse.D": rx(-58) @ ry(24), "tibia.D": rx(82), "pied.D": rx(-12), "orteil.D": rx(0),
        "cuisse.G": rx(-52) @ ry(-24), "tibia.G": rx(78), "pied.G": rx(-12), "orteil.G": rx(0),
        "clavicule.D": ry(12), "bras.D": rx(-22) @ ry(68), "avant_bras.D": rx(-34), "doigts.D": ry(-6),
        "clavicule.G": ry(-12), "bras.G": rx(-46) @ ry(-66), "avant_bras.G": rx(-34), "doigts.G": ry(6),
    }),
    (0.70, {
        "hanches": rx(-6) @ ry(-6), "colonne": rx(-2), "poitrine": rx(-4),
        "cou": rx(6), "tete": rx(8) @ ry(4),
        "cuisse.D": rx(-50) @ ry(20), "tibia.D": rx(64), "pied.D": rx(-6), "orteil.D": rx(0),
        "cuisse.G": rx(-46) @ ry(-20), "tibia.G": rx(62), "pied.G": rx(-6), "orteil.G": rx(0),
        "clavicule.D": ry(10), "bras.D": rx(-46) @ ry(62), "avant_bras.D": rx(-38), "doigts.D": ry(-6),
        "clavicule.G": ry(-10), "bras.G": rx(-18) @ ry(-64), "avant_bras.G": rx(-38), "doigts.G": ry(6),
    }),
    (1.00, {
        "hanches": rx(14), "colonne": rx(6), "poitrine": rx(6),
        "cou": rx(-8), "tete": rx(-8),
        "cuisse.D": rx(-38) @ ry(10), "tibia.D": rx(48), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(-36) @ ry(-10), "tibia.G": rx(46), "pied.G": rx(8), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-20) @ ry(26), "avant_bras.D": rx(-44), "doigts.D": ry(-8),
        "clavicule.G": ry(-4), "bras.G": rx(-20) @ ry(-26), "avant_bras.G": rx(-44), "doigts.G": ry(8),
    }),
]

# Grand jeté gracieux d'apothicaire (Laura — `apothicaire`) : dos cambré, un bras levé en courbe gracieuse, l'autre en arabesque !
_SAUT_APOTHICAIRE = [
    (0.00, {
        "hanches": rx(14), "colonne": rx(6), "poitrine": rx(4),
        "cou": rx(-8), "tete": rx(-10),
        "cuisse.D": rx(-48) @ ry(4), "tibia.D": rx(76), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(16) @ ry(-4), "tibia.G": rx(42), "pied.G": rx(-18), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(20) @ ry(24), "avant_bras.D": rx(-46), "doigts.D": ry(0),
        "clavicule.G": ry(-4), "bras.G": rx(20) @ ry(-24), "avant_bras.G": rx(-46), "doigts.G": ry(0),
    }),
    (0.34, {
        "hanches": rx(-12) @ rz(10), "colonne": rx(-10) @ rz(-6), "poitrine": rx(-12) @ rz(-6),
        "cou": rx(-4), "tete": rx(-6) @ ry(8),
        "cuisse.D": rx(-84) @ ry(6), "tibia.D": rx(98), "pied.D": rx(-30), "orteil.D": rx(0),
        "cuisse.G": rx(48) @ ry(-6), "tibia.G": rx(34), "pied.G": rx(-34), "orteil.G": rx(0),
        "clavicule.D": ry(14), "bras.D": rx(-148) @ ry(18), "avant_bras.D": rx(-26), "doigts.D": ry(0),
        "clavicule.G": ry(-10), "bras.G": rx(-18) @ ry(-74), "avant_bras.G": rx(-14), "doigts.G": ry(0),
    }),
    (0.68, {
        "hanches": rx(-6) @ rz(6), "colonne": rx(-6) @ rz(-4), "poitrine": rx(-8) @ rz(-4),
        "cou": rx(-4), "tete": rx(-6) @ ry(-6),
        "cuisse.D": rx(-68) @ ry(6), "tibia.D": rx(84), "pied.D": rx(-24), "orteil.D": rx(0),
        "cuisse.G": rx(30) @ ry(-6), "tibia.G": rx(50), "pied.G": rx(-26), "orteil.G": rx(0),
        "clavicule.D": ry(12), "bras.D": rx(-134) @ ry(24), "avant_bras.D": rx(-28), "doigts.D": ry(0),
        "clavicule.G": ry(-10), "bras.G": rx(-22) @ ry(-66), "avant_bras.G": rx(-16), "doigts.G": ry(0),
    }),
    (1.00, {
        "hanches": rx(12), "colonne": rx(6), "poitrine": rx(4),
        "cou": rx(-8), "tete": rx(-10),
        "cuisse.D": rx(-38) @ ry(4), "tibia.D": rx(44), "pied.D": rx(8), "orteil.D": rx(0),
        "cuisse.G": rx(10) @ ry(-4), "tibia.G": rx(40), "pied.G": rx(-6), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(-24) @ ry(26), "avant_bras.D": rx(-32), "doigts.D": ry(0),
        "clavicule.G": ry(-4), "bras.G": rx(-24) @ ry(-26), "avant_bras.G": rx(-32), "doigts.G": ry(0),
    }),
]

_SAUT_PAR_STYLE = {
    "heros": (_SAUT_POSES, 0.58),
    "acrobate": (_SAUT_ACROBATE, 0.65),
    "aviatrice": (_SAUT_AVIATRICE, 0.62),
    "colosse": (_SAUT_COLOSSE, 0.52),
    "skateur": (_SAUT_SKATEUR, 0.64),
    "messagere": (_SAUT_MESSAGERE, 0.62),
    "limier": (_SAUT_LIMIER, 0.50),
    "apothicaire": (_SAUT_APOTHICAIRE, 0.62),
}


def pose_saut_v3(h, i, n):
    u = i / max(n - 1, 1)
    cles, amp_vol = _SAUT_PAR_STYLE.get(getattr(h, "style_anim", "heros"), (_SAUT_POSES, 0.58))
    pose = _interpoler_poses(cles, u)
    # Arc parabolique de saut (Word Run retire l'envol pour laisser la physique du jeu le porter).
    pose["vol"] = 4.0 * amp_vol * h.k * u * (1.0 - u)
    # Cape : s'étire vers le bas à la montée, se soulève en parachute à la descente !
    c1 = _hermite_cles([(0.0, 36.0), (0.35, 58.0), (0.70, 86.0), (1.0, 96.0)], u)
    c2 = _hermite_cles([(0.0, 10.0), (0.50, 16.0), (1.0, 20.0)], u)
    c3 = _hermite_cles([(0.0, 6.0), (0.50, 8.0), (1.0, -4.0)], u)
    c4 = _hermite_cles([(0.0, 4.0), (0.50, -6.0), (1.0, -14.0)], u)
    for j, ang in enumerate((c1, c2, c3, c4)):
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(6.0 * (1.0 - j / 4.0))
    return pose


# ------------------------------------------------------------------ 3. GLISSADE (22 images, 4 styles uniques !)
# - `heros` (Sam) : glissade baseball athlétique 1 jambe tendue + main d'appui
# - `acrobate` (Maya) : glissade surf acrobatique de côté (buste pivoté 38°, bras surfeur, cape au vent !)
# - `aviatrice` (Sora) : glissade rasante deux genoux en avant + bras en ailes jet-V derrière !
# - `colosse` (Atlas) : glissade luge brise-glace deux bottes parallèles devant + deux bras écartés en force !

def pose_glissade_v3(h, i, n):
    o = TAU * i / n
    s1 = math.sin(o)
    c1 = math.cos(o)
    s2 = math.sin(2.0 * o)
    style = getattr(h, "style_anim", "heros")

    if style == "acrobate":
        pose = {
            "hanches": rx(-32.0 + 1.5 * s1) @ ry(-8.0) @ rz(-38.0),
            "colonne": rx(8.0 + 1.0 * c1) @ rz(16.0),
            "poitrine": rx(8.0 + 1.2 * s1) @ rz(18.0),
            "cou": rx(8.0) @ rz(6.0),
            "tete": rx(10.0 + 2.0 * s1) @ ry(-4.0) @ rz(12.0),
            "cuisse.D": rx(-56.0 + 2.0 * s1) @ ry(16.0),
            "tibia.D": rx(8.0 + 2.0 * c1),
            "pied.D": rx(-16.0 + 3.0 * s1),
            "orteil.D": rx(0.0),
            "cuisse.G": rx(-92.0 - 2.0 * s1) @ ry(-14.0),
            "tibia.G": rx(108.0 + 3.0 * s1),
            "pied.G": rx(34.0),
            "orteil.G": rx(0.0),
            "clavicule.D": ry(10.0) @ rz(8.0),
            "bras.D": rx(36.0) @ ry(48.0 + 3.0 * s1) @ rz(14.0),
            "avant_bras.D": rx(-16.0 + 3.0 * c1),
            "main.D": rx(10.0),
            "doigts.D": ry(0.0),
            "clavicule.G": ry(-6.0) @ rz(-6.0),
            "bras.G": rx(-78.0 + 3.0 * s1) @ ry(-22.0) @ rz(-8.0),
            "avant_bras.G": rx(-14.0 - 3.0 * c1),
            "main.G": rz(4.0),
            "doigts.G": ry(0.0),
        }
        base_cape = (114.0, 16.0, -4.0, -10.0)
        onde_cape = (4.0, 8.0, 12.0, 16.0)
        for j in range(4):
            ang = base_cape[j] + onde_cape[j] * math.sin(o - 0.8 * j) + 2.5 * s2
            pose["cape%d" % (j + 1)] = rx(ang) @ rz(18.0 - 2.5 * j)
        return pose

    if style == "aviatrice":
        return {
            "hanches": rx(-56.0 + 1.5 * s1) @ ry(4.0 * s1) @ rz(6.0),
            "colonne": rx(14.0 + 1.0 * c1) @ rz(-3.0),
            "poitrine": rx(16.0 + 1.0 * s1) @ rz(-3.0),
            "cou": rx(14.0),
            "tete": rx(16.0 + 1.5 * s1) @ ry(-3.0 * s1),
            # Glissade rasante deux genoux regroupés en avant façon jet-skid !
            "cuisse.D": rx(-74.0 + 2.0 * s1) @ ry(8.0),
            "tibia.D": rx(114.0 + 2.0 * c1),
            "pied.D": rx(24.0),
            "orteil.D": rx(0.0),
            "cuisse.G": rx(-78.0 - 2.0 * s1) @ ry(-8.0),
            "tibia.G": rx(110.0 - 2.0 * c1),
            "pied.G": rx(24.0),
            "orteil.G": rx(0.0),
            # Deux bras profilés en ailes V vers l'arrière !
            "clavicule.D": ry(8.0) @ rz(6.0),
            "bras.D": rx(38.0 + 2.0 * s1) @ ry(42.0 + 2.5 * c1) @ rz(10.0),
            "avant_bras.D": rx(-12.0),
            "main.D": rx(8.0),
            "doigts.D": ry(0.0),
            "clavicule.G": ry(-8.0) @ rz(-6.0),
            "bras.G": rx(38.0 - 2.0 * s1) @ ry(-42.0 - 2.5 * c1) @ rz(-10.0),
            "avant_bras.G": rx(-12.0),
            "main.G": rx(8.0),
            "doigts.G": ry(0.0),
        }

    if style == "skateur":
        # Glissade « powerslide » latéral de skateur : buste pivoté à 55°, main G qui frôle le bitume, bras D levé haut !
        return {
            "hanches": rx(-24.0 + 1.5 * s1) @ ry(-14.0) @ rz(54.0),
            "colonne": rx(12.0 + 1.0 * c1) @ rz(-22.0),
            "poitrine": rx(12.0 + 1.0 * s1) @ rz(-20.0),
            "cou": rx(8.0) @ rz(-8.0),
            "tete": rx(8.0 + 2.0 * s1) @ ry(6.0) @ rz(-14.0),
            "cuisse.G": rx(-52.0 + 2.0 * s1) @ ry(-20.0),
            "tibia.G": rx(14.0 + 2.0 * c1),
            "pied.G": rx(-18.0), "orteil.G": rx(0.0),
            "cuisse.D": rx(-94.0 - 2.0 * s1) @ ry(18.0),
            "tibia.D": rx(108.0 + 3.0 * s1),
            "pied.D": rx(28.0), "orteil.D": rx(0.0),
            "clavicule.G": ry(-10.0) @ rz(-8.0),
            "bras.G": rx(14.0) @ ry(-34.0 - 3.0 * s1) @ rz(-12.0),
            "avant_bras.G": rx(-10.0 + 2.0 * c1), "main.G": rx(18.0), "doigts.G": ry(0.0),
            "clavicule.D": ry(14.0) @ rz(6.0),
            "bras.D": rx(-118.0 + 3.0 * s1) @ ry(42.0) @ rz(10.0),
            "avant_bras.D": rx(-16.0 - 3.0 * c1), "main.D": rz(-6.0), "doigts.D": ry(0.0),
        }

    if style == "messagere":
        # Glissade parkour ultra-rasante sous barrière : corps quasi couché, bras D en flèche vers l'avant !
        return {
            "hanches": rx(-60.0 + 1.5 * s1) @ ry(-6.0) @ rz(24.0),
            "colonne": rx(10.0 + 1.0 * c1) @ rz(-10.0),
            "poitrine": rx(10.0 + 1.0 * s1) @ rz(-10.0),
            "cou": rx(16.0),
            "tete": rx(22.0 + 1.8 * s1) @ rz(-6.0),
            "cuisse.G": rx(-34.0 + 2.0 * s1) @ ry(-6.0),
            "tibia.G": rx(6.0 + 2.0 * c1),
            "pied.G": rx(-20.0), "orteil.G": rx(0.0),
            "cuisse.D": rx(-98.0 - 2.0 * s1) @ ry(14.0),
            "tibia.D": rx(116.0 + 3.0 * s1),
            "pied.D": rx(36.0), "orteil.D": rx(0.0),
            "clavicule.G": ry(-8.0) @ rz(-8.0),
            "bras.G": rx(46.0) @ ry(-28.0 - 2.5 * s1) @ rz(-14.0),
            "avant_bras.G": rx(-14.0 + 3.0 * c1), "main.G": rx(14.0), "doigts.G": ry(0.0),
            "clavicule.D": ry(10.0) @ rz(4.0),
            "bras.D": rx(-104.0 + 3.0 * s1) @ ry(12.0) @ rz(8.0),
            "avant_bras.D": rx(-10.0 - 2.0 * c1), "main.D": rz(-4.0), "doigts.D": ry(-10.0),
        }

    if style == "limier":
        # Glissade comique de détective « peau de banane » : deux talons en l'air devant + 2 bras en l'air effarés !
        return {
            "hanches": rx(-46.0 + 1.5 * s1) @ ry(5.0 * c1),
            "colonne": rx(8.0 + 1.0 * c1),
            "poitrine": rx(8.0 + 1.2 * s1),
            "cou": rx(12.0),
            "tete": rx(16.0 + 2.5 * s1) @ ry(-5.0 * c1),
            "cuisse.D": rx(-76.0 + 2.5 * s1) @ ry(12.0),
            "tibia.D": rx(12.0 + 2.0 * c1),
            "pied.D": rx(24.0), "orteil.D": rx(0.0),
            "cuisse.G": rx(-72.0 - 2.5 * s1) @ ry(-12.0),
            "tibia.G": rx(14.0 - 2.0 * c1),
            "pied.G": rx(24.0), "orteil.G": rx(0.0),
            "clavicule.D": ry(14.0),
            "bras.D": rx(-116.0 + 5.0 * s1) @ ry(44.0 + 4.0 * c1),
            "avant_bras.D": rx(-24.0), "main.D": rz(-4.0), "doigts.D": ry(0.0),
            "clavicule.G": ry(-14.0),
            "bras.G": rx(-116.0 - 5.0 * s1) @ ry(-44.0 - 4.0 * c1),
            "avant_bras.G": rx(-24.0), "main.G": rz(4.0), "doigts.G": ry(0.0),
        }

    if style == "apothicaire":
        # Glissade gracieuse de patineuse (Laura) : genou D bas devant, jambe G tendue loin DERRIÈRE, bras en arabesque !
        return {
            "hanches": rx(14.0 + 1.5 * s1) @ ry(6.0) @ rz(-26.0),
            "colonne": rx(12.0 + 1.0 * c1) @ rz(12.0),
            "poitrine": rx(10.0 + 1.0 * s1) @ rz(12.0),
            "cou": rx(-10.0),
            "tete": rx(-12.0 + 1.8 * s1) @ ry(-4.0) @ rz(8.0),
            "cuisse.D": rx(-104.0 + 2.0 * s1) @ ry(8.0),
            "tibia.D": rx(118.0 + 2.0 * c1),
            "pied.D": rx(14.0), "orteil.D": rx(0.0),
            "cuisse.G": rx(52.0 - 2.0 * s1) @ ry(-8.0),
            "tibia.G": rx(14.0 - 2.0 * c1),
            "pied.G": rx(-24.0), "orteil.G": rx(0.0),
            "clavicule.D": ry(10.0),
            "bras.D": rx(-62.0 + 2.0 * s1) @ ry(38.0 + 2.5 * c1),
            "avant_bras.D": rx(-14.0), "main.D": rx(6.0), "doigts.D": ry(0.0),
            "clavicule.G": ry(-10.0),
            "bras.G": rx(36.0 - 2.0 * s1) @ ry(-56.0 - 2.5 * c1),
            "avant_bras.G": rx(-14.0), "main.G": rx(6.0), "doigts.G": ry(0.0),
        }

    if style == "colosse":
        return {
            "hanches": rx(-38.0 + 1.8 * s1) @ ry(3.5 * c1) @ rz(0.0),
            "colonne": rx(8.0 + 1.0 * c1),
            "poitrine": rx(10.0 + 1.2 * s1),
            "cou": rx(10.0),
            "tete": rx(12.0 + 2.0 * s1),
            # Glissade luge brise-glace : les deux grosses bottes projetées tout droit devant en parallèle !
            "cuisse.D": rx(-62.0 + 2.0 * s1) @ ry(10.0),
            "tibia.D": rx(14.0 + 2.0 * c1),
            "pied.D": rx(-16.0),
            "orteil.D": rx(0.0),
            "cuisse.G": rx(-60.0 - 2.0 * s1) @ ry(-10.0),
            "tibia.G": rx(14.0 - 2.0 * c1),
            "pied.G": rx(-16.0),
            "orteil.G": rx(0.0),
            # Deux gros bras écartés en balancier de force sur les côtés !
            "clavicule.D": ry(10.0),
            "bras.D": rx(-10.0 + 2.5 * s1) @ ry(56.0 + 3.0 * c1) @ rz(8.0),
            "avant_bras.D": rx(-24.0),
            "main.D": rz(-4.0),
            "doigts.D": ry(-18.0),
            "clavicule.G": ry(-10.0),
            "bras.G": rx(-10.0 - 2.5 * s1) @ ry(-56.0 - 3.0 * c1) @ rz(-8.0),
            "avant_bras.G": rx(-24.0),
            "main.G": rz(4.0),
            "doigts.G": ry(18.0),
        }

    pose = {
        "hanches": rx(-46.0 + 1.5 * s1) @ ry(5.0) @ rz(-14.0),
        "colonne": rx(10.0 + 1.0 * c1) @ rz(6.0),
        "poitrine": rx(12.0 + 1.2 * s1) @ rz(6.0),
        "cou": rx(10.0),
        "tete": rx(14.0 + 2.0 * s1) @ rz(4.0),

        # Jambe avant tendue (D) et jambe repliée (G) avec léger mouvement dynamique.
        "cuisse.D": rx(-46.0 + 2.0 * s1) @ ry(6.0),
        "tibia.D": rx(10.0 + 2.0 * c1),
        "pied.D": rx(-12.0 + 3.0 * s1),
        "orteil.D": rx(0.0),

        "cuisse.G": rx(-102.0 - 2.0 * s1) @ ry(-12.0),
        "tibia.G": rx(98.0 + 3.0 * s1),
        "pied.G": rx(36.0),
        "orteil.G": rx(0.0),

        # Bras arrière (D) : dégagé sur le côté-arrière (+ry) pour contourner totalement la cape !
        "clavicule.D": ry(8.0) @ rz(6.0),
        "bras.D": rx(22.0) @ ry(34.0 + 2.5 * s1) @ rz(16.0),
        "avant_bras.D": rx(-20.0 + 3.0 * c1),
        "main.D": rx(14.0),
        "doigts.D": ry(0.0),     # main droite/ouverte d'équilibre, 0 écrasement !

        # Bras avant (G) : tendu vers l'avant en équilibre (dégagé du visage !), doigts légèrement fléchis.
        "clavicule.G": ry(-4.0) @ rz(-4.0),
        "bras.G": rx(-52.0 + 3.0 * s1) @ ry(-16.0) @ rz(-10.0),
        "avant_bras.G": rx(-22.0 - 3.0 * c1),
        "main.G": rz(4.0),
        "doigts.G": ry(14.0),
    }
    # Cape : soulevée nettement au-dessus du sol et dégagée du bras D, battement vivant.
    base_cape = (108.0, 14.0, -4.0, -10.0)
    onde_cape = (4.0, 7.0, 11.0, 15.0)
    for j in range(4):
        ang = base_cape[j] + onde_cape[j] * math.sin(o - 0.8 * j) + 2.5 * s2
        # Légère déviation vers la gauche (+rz) pour s'écarter encore davantage du bras D (à droite).
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(10.0 - 2.0 * j)
    return pose


# ------------------------------------------------------------------ 4. REPOS VIVANT MULTI-TEMPS (72 images = 3 s !)
# Posture héroïque naturelle et charismatique façon League of Legends / BD franco-belge :
# - Appui contrapposto souple et confiant, bras tombant NATURELLEMENT le long du corps.
# - Cycle de 3 secondes (fini le métronome !) : respiration calme, coup d'œil curieux à gauche,
#   léger redressement confiant au centre, coup d'œil à droite et brise douce dans la cape.

def pose_repos_v3(h, i, n):
    t = i / n
    o = TAU * t
    resp = math.sin(2.0 * o)
    resp2 = math.sin(2.0 * o - 0.65)
    reg_g = math.exp(-((t - 0.22) / 0.12) ** 2)
    reg_d = math.exp(-((t - 0.78) / 0.12) ** 2)
    reg_c = math.exp(-((t - 0.50) / 0.10) ** 2)
    regard_z = reg_g - 0.85 * reg_d
    penche_y = 0.75 * reg_g - 0.65 * reg_d
    k = h.k

    pose = {
        "hanches:loc": Vector((-0.010 * k, 0.0, -0.004 * k * resp)),
        "hanches": rx(1.0) @ ry(-2.2) @ rz(-6.0 + 1.8 * regard_z),
        "colonne": rx(-1.5 - 1.0 * resp - 1.2 * reg_c) @ ry(1.8) @ rz(3.0 + 2.5 * regard_z),
        "poitrine": rx(-2.8 - 2.0 * resp - 1.8 * reg_c) @ ry(1.2) @ rz(3.5 + 3.5 * regard_z),
        "cou": rx(1.8 + 0.8 * resp - 1.5 * reg_c) @ rz(-1.5 + 4.5 * regard_z),
        "tete": rx(-1.0 + 1.4 * resp2 - 2.0 * reg_c) @ ry(-1.2 + 4.5 * penche_y) @ rz(3.0 + 9.0 * regard_z),

        # Jambes bien campées, écart naturel, genoux souples (100 % ancrées au sol).
        "cuisse.G": rx(-6.5) @ ry(-4.5) @ rz(4.0),
        "tibia.G": rx(10.0),
        "pied.G": rx(-3.5) @ ry(1.5),
        "orteil.G": rx(0.0),

        "cuisse.D": rx(3.5) @ ry(4.2) @ rz(-4.5),
        "tibia.D": rx(4.5),
        "pied.D": rx(-7.0) @ ry(-1.5),
        "orteil.D": rx(0.0),

        # Épaules détendues, bras naturels le long des hanches, MAINS DROITES/NATURELLES (0 doigt écrasé !).
        "clavicule.G": ry(2.0 - 1.5 * resp) @ rz(1.5),
        "bras.G": rx(-3.0 + 1.2 * resp2 - 2.0 * reg_c) @ ry(-9.5 - getattr(h, "ecart_bras_repos_g", 0.0) - 1.0 * resp) @ rz(-4.0),
        "avant_bras.G": rx(-18.0 - 2.0 * resp2 - 3.0 * reg_c) @ rz(2.0),
        "main.G": ry(-3.0) @ rz(4.0),
        "doigts.G": ry(0.0),

        "clavicule.D": ry(-2.0 + 1.5 * resp) @ rz(-1.5),
        "bras.D": rx(-1.0 + 1.2 * resp2 - 2.0 * reg_c) @ ry(9.5 + getattr(h, "ecart_bras_repos_d", 0.0) + 1.0 * resp) @ rz(4.0),
        "avant_bras.D": rx(-22.0 - 2.0 * resp2 - 3.0 * reg_c) @ rz(-2.0),
        "main.D": ry(3.0) @ rz(-4.0),
        "doigts.D": ry(0.0),
    }
    # Brise légère dans la cape (retombe souplement derrière le dos au repos).
    base_cape = (12.0, 6.0, 3.5, 2.0)
    onde_cape = (2.0, 3.5, 5.0, 7.0)
    for j in range(4):
        ang = base_cape[j] + onde_cape[j] * math.sin(2.0 * o - 0.75 * j)
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(2.5 * math.sin(o - 0.5 * j))
    return pose


# ------------------------------------------------------------------ 4b. MARCHE HÉROÏQUE DÉCONTRACTÉE (28 images)
# Équivalent bipède du trot d'Ollie : démarche fière, souple et naturelle (distincte du sprint !).

_MARCHE_CUISSE = [24.0, 12.0, -4.0, -18.0, -14.0, 4.0, 26.0, 28.0]
_MARCHE_GENOU = [6.0, 16.0, 10.0, 10.0, 38.0, 52.0, 32.0, 10.0]
_MARCHE_CHEVILLE = [10.0, 2.0, 8.0, -14.0, -16.0, -6.0, 4.0, 10.0]
_MARCHE_BRAS = [-22.0, -16.0, -2.0, 16.0, 26.0, 20.0, 4.0, -14.0]
_MARCHE_COUDE = [22.0, 18.0, 20.0, 30.0, 38.0, 34.0, 26.0, 22.0]


def pose_marche_v3(h, i, n):
    """Marche héroïque souple et confiante : buste droit, déroulé naturel du pied et léger balancement de cape."""
    p = i / n
    ph = TAU * p
    c1 = math.cos(ph)
    s2 = math.sin(2.0 * ph)
    k = h.k
    pose = {}

    for sfx, cote, dec in (("G", 1, 0.0), ("D", -1, 0.5)):
        q = (p + dec) % 1.0
        cuisse = _periodique_doux(_MARCHE_CUISSE, q)
        genou = max(3.0, _periodique_doux(_MARCHE_GENOU, q))
        cheville = _periodique_doux(_MARCHE_CHEVILLE, q)
        pose["cuisse." + sfx] = rx(-cuisse) @ ry(-cote * 3.0)
        pose["tibia." + sfx] = rx(genou)
        pose["pied." + sfx] = rx(-cheville)
        pose["orteil." + sfx] = rx(-max(0.0, -cheville * 0.6))

        bras = _periodique_doux(_MARCHE_BRAS, q)
        coude = _periodique_doux(_MARCHE_COUDE, q)
        pose["clavicule." + sfx] = rz(cote * 3.0 * (bras / 26.0)) @ ry(-cote * 1.5)
        recul = max(0.0, -bras / 22.0)
        ab_extra = getattr(h, "ecart_bras_repos_g", 0.0) if sfx == "G" else getattr(h, "ecart_bras_repos_d", 0.0)
        pose["bras." + sfx] = rx(-bras) @ ry(-cote * (11.0 + ab_extra + 4.0 * recul)) @ rz(-cote * 4.0)
        pose["avant_bras." + sfx] = rx(-coude) @ rz(cote * 3.0)
        pose["main." + sfx] = rz(cote * 3.0)
        pose["doigts." + sfx] = ry(0.0)

    sway_x = 0.016 * k * math.sin(ph + 0.35)
    bascule_y = -3.0 * math.sin(ph + 0.35)
    pose["hanches:loc"] = Vector((sway_x, 0.0, 0.0))
    pose["hanches"] = rx(2.5 + 1.0 * s2) @ ry(bascule_y) @ rz(-5.5 * c1)
    pose["colonne"] = rx(1.0) @ ry(-bascule_y * 0.6) @ rz(5.0 * c1)
    pose["poitrine"] = rx(-1.0) @ ry(-bascule_y * 0.4) @ rz(5.0 * c1)
    pose["cou"] = rx(-1.0) @ rz(-2.5 * c1)
    pose["tete"] = rx(-1.5 + 1.0 * s2) @ rz(-2.5 * c1)

    base_cape = (20.0, 8.0, 4.0, 2.0)
    onde_cape = (2.5, 5.0, 7.5, 10.0)
    for j in range(4):
        ang = base_cape[j] + onde_cape[j] * math.sin(2.0 * ph - 0.8 * j)
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(5.0 * math.cos(ph - 0.5 * j))
    return pose


# ------------------------------------------------------------------ 5. ESQUIVE / DASH AÉRODYNAMIQUE PENCHÉ (18 images)
# Fente éclair en 3 temps (impulsion -> fusée penchée en vol rasant -> reprise agile) avec cape tendue !

_ESQUIVE_POSES = [
    (0.00, {
        "hanches": rx(24) @ ry(8) @ rz(-8), "colonne": rx(10) @ rz(4), "poitrine": rx(10) @ rz(6),
        "cou": rx(-16), "tete": rx(-18) @ ry(-6),
        "cuisse.D": rx(-46) @ ry(5), "tibia.D": rx(66), "pied.D": rx(10), "orteil.D": rx(0),
        "cuisse.G": rx(16) @ ry(-5), "tibia.G": rx(28), "pied.G": rx(-18), "orteil.G": rx(-14),
        "clavicule.D": ry(6) @ rz(8), "bras.D": rx(34) @ ry(24) @ rz(10), "avant_bras.D": rx(-24), "doigts.D": ry(-16),
        "clavicule.G": ry(-6) @ rz(-8), "bras.G": rx(28) @ ry(-24) @ rz(-10), "avant_bras.G": rx(-28), "doigts.G": ry(16),
    }),
    (0.45, {
        "hanches": rx(36) @ ry(14) @ rz(-10), "colonne": rx(14) @ rz(6), "poitrine": rx(12) @ rz(6),
        "cou": rx(-22), "tete": rx(-26) @ ry(-12) @ rz(4),
        "cuisse.D": rx(-62) @ ry(6), "tibia.D": rx(84), "pied.D": rx(12), "orteil.D": rx(-10),
        "cuisse.G": rx(38) @ ry(-6), "tibia.G": rx(46), "pied.G": rx(-28), "orteil.G": rx(-20),
        "clavicule.D": ry(8) @ rz(10), "bras.D": rx(52) @ ry(26) @ rz(14), "avant_bras.D": rx(-16), "doigts.D": ry(-18),
        "clavicule.G": ry(-8) @ rz(-10), "bras.G": rx(46) @ ry(-26) @ rz(-14), "avant_bras.G": rx(-20), "doigts.G": ry(18),
    }),
    (1.00, {
        "hanches": rx(12) @ ry(0) @ rz(-4), "colonne": rx(6) @ rz(2), "poitrine": rx(4) @ rz(2),
        "cou": rx(-8), "tete": rx(-10),
        "cuisse.D": rx(-34) @ ry(4), "tibia.D": rx(34), "pied.D": rx(4), "orteil.D": rx(0),
        "cuisse.G": rx(12) @ ry(-4), "tibia.G": rx(22), "pied.G": rx(-12), "orteil.G": rx(0),
        "clavicule.D": ry(4), "bras.D": rx(16) @ ry(16), "avant_bras.D": rx(-38), "doigts.D": ry(-12),
        "clavicule.G": ry(-4), "bras.G": rx(-22) @ ry(-16), "avant_bras.G": rx(-46), "doigts.G": ry(12),
    }),
]


def pose_esquive_v3(h, i, n):
    u = i / max(n - 1, 1)
    pose = _interpoler_poses(_ESQUIVE_POSES, u)
    pic = math.sin(math.pi * u)
    pose["vol"] = 0.14 * h.k * (pic ** 1.35)
    for j, base in enumerate((38.0, 10.0, 4.0, -4.0)):
        ang = base + 8.0 * pic + (2.5 + 2.5 * j) * math.sin(TAU * u * 2.0 - 0.8 * j)
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(-8.0 * pic)
    return pose


# ------------------------------------------------------------------ 6. ATTAQUE / TIR HÉROÏQUE (22 images, Hero Surge)
# Coup d'énergie / lancement héroïque : armement vif -> projection dynamique avec petit bond d'élan -> retour fluide !

_ATTAQUE_POSES = [
    (0.00, {
        "hanches": rx(4) @ rz(-18), "colonne": rx(2) @ rz(-10), "poitrine": rx(2) @ rz(-12),
        "cou": rz(18), "tete": rz(20),
        "cuisse.G": rx(-18) @ ry(-6), "tibia.G": rx(26), "pied.G": rx(-8), "orteil.G": rx(0),
        "cuisse.D": rx(12) @ ry(6), "tibia.D": rx(12), "pied.D": rx(-16), "orteil.D": rx(0),
        "clavicule.D": ry(6) @ rz(10), "bras.D": rx(22) @ ry(24), "avant_bras.D": rx(-82), "doigts.D": ry(-18),
        "clavicule.G": ry(-4) @ rz(-6), "bras.G": rx(-30) @ ry(-18), "avant_bras.G": rx(-46), "doigts.G": ry(14),
    }),
    (0.36, {
        "hanches": rx(10) @ rz(14), "colonne": rx(6) @ rz(12), "poitrine": rx(8) @ rz(16),
        "cou": rz(-18), "tete": rx(-6) @ rz(-20),
        "cuisse.G": rx(-28) @ ry(-6), "tibia.G": rx(34), "pied.G": rx(-6), "orteil.G": rx(0),
        "cuisse.D": rx(22) @ ry(6), "tibia.D": rx(14), "pied.D": rx(-22), "orteil.D": rx(0),
        "clavicule.D": ry(10) @ rz(-14), "bras.D": rx(-92) @ ry(14), "avant_bras.D": rx(-6), "doigts.D": ry(0),
        "clavicule.G": ry(-6) @ rz(10), "bras.G": rx(32) @ ry(-24), "avant_bras.G": rx(-66), "doigts.G": ry(18),
    }),
    (1.00, {
        "hanches": rx(2) @ rz(-4), "colonne": rx(-1) @ rz(2), "poitrine": rx(-2) @ rz(3),
        "cou": rz(-1), "tete": rz(2),
        "cuisse.G": rx(-8) @ ry(-5), "tibia.G": rx(12), "pied.G": rx(-4), "orteil.G": rx(0),
        "cuisse.D": rx(4) @ ry(5), "tibia.D": rx(6), "pied.D": rx(-8), "orteil.D": rx(0),
        "clavicule.D": ry(-2), "bras.D": rx(-10) @ ry(11), "avant_bras.D": rx(-24), "doigts.D": ry(0),
        "clavicule.G": ry(2), "bras.G": rx(4) @ ry(-10), "avant_bras.G": rx(-20), "doigts.G": ry(0),
    }),
]


def pose_attaque_v3(h, i, n):
    u = i / max(n - 1, 1)
    pose = _interpoler_poses(_ATTAQUE_POSES, u)
    onde = math.sin(math.pi * u)
    pose["vol"] = 0.08 * h.k * (math.sin(math.pi * max(0.0, min(1.0, (u - 0.15) / 0.55))) ** 1.6)
    for j, base in enumerate((20.0, 12.0, 7.0, 4.0)):
        pose["cape%d" % (j + 1)] = rx(base + 22.0 * onde) @ rz((14.0 - 2.5 * j) * onde)
    return pose


# ------------------------------------------------------------------ 7. VICTOIRE / SAUTS DE JOIE HÉROÏQUES (36 images)
# Miroir direct de la victoire d'Ollie : deux bonds joyeux alternés poings au ciel avec cape qui claque !

def pose_victoire_v3(h, i, n):
    """Célébration héroïque différenciée par personnalité (`heros`, `acrobate`, `aviatrice`, `colosse`) !"""
    t = i / n
    a = TAU * t
    saut = max(0.0, math.sin(2.0 * a))
    tasse = max(0.0, -math.sin(2.0 * a))
    cote = math.sin(a)
    d_haut = max(0.0, cote) * saut
    g_haut = max(0.0, -cote) * saut
    style = getattr(h, "style_anim", "heros")

    if style == "acrobate":
        # Double saut étoile super joyeux : les deux bras grands ouverts en V + jambes écartées en l'air !
        pose = {
            "hanches": rx(8.0 * tasse - 8.0 * saut) @ ry(5.0 * cote * saut) @ rz(10.0 * cote * saut),
            "colonne": rx(5.0 * tasse - 6.0 * saut) @ rz(-5.0 * cote),
            "poitrine": rx(4.0 * tasse - 7.0 * saut) @ rz(-5.0 * cote),
            "cou": rx(-4.0 * tasse - 4.0 * saut),
            "tete": rx(-8.0 * saut - 2.0) @ ry(8.0 * cote),
            "cuisse.G": rx(-22.0 * tasse - 18.0 * saut) @ ry(-6.0 - 16.0 * saut),
            "tibia.G": rx(40.0 * tasse + 28.0 * saut),
            "pied.G": rx(-12.0 * tasse - 22.0 * saut), "orteil.G": rx(0.0),
            "cuisse.D": rx(-22.0 * tasse - 18.0 * saut) @ ry(6.0 + 16.0 * saut),
            "tibia.D": rx(40.0 * tasse + 28.0 * saut),
            "pied.D": rx(-12.0 * tasse - 22.0 * saut), "orteil.D": rx(0.0),
            "clavicule.D": ry(14.0 * saut), "bras.D": rx(-134.0 * saut - 22.0 * tasse) @ ry(22.0 + 26.0 * saut),
            "avant_bras.D": rx(-10.0 * saut - 44.0 * tasse), "main.D": rz(-4.0), "doigts.D": ry(0.0),
            "clavicule.G": ry(-14.0 * saut), "bras.G": rx(-134.0 * saut - 22.0 * tasse) @ ry(-22.0 - 26.0 * saut),
            "avant_bras.G": rx(-10.0 * saut - 44.0 * tasse), "main.G": rz(4.0), "doigts.G": ry(0.0),
        }
        pose["vol"] = 0.29 * h.k * (saut ** 1.35)
    elif style == "aviatrice":
        # Bond d'aviatrice ailes déployées qui s'incline joyeusement à gauche puis à droite !
        pose = {
            "hanches": rx(6.0 * tasse + 6.0 * saut) @ ry(12.0 * cote * saut) @ rz(8.0 * cote),
            "colonne": rx(4.0 * tasse + 4.0 * saut) @ ry(5.0 * cote * saut),
            "poitrine": rx(3.0 * tasse + 4.0 * saut) @ ry(5.0 * cote * saut),
            "cou": rx(-6.0 * saut) @ ry(-8.0 * cote * saut),
            "tete": rx(-8.0 * saut) @ ry(-10.0 * cote * saut),
            "cuisse.G": rx(-16.0 * tasse - 24.0 * saut) @ ry(-6.0),
            "tibia.G": rx(30.0 * tasse + 86.0 * saut), "pied.G": rx(-18.0 * saut), "orteil.G": rx(0.0),
            "cuisse.D": rx(-16.0 * tasse - 24.0 * saut) @ ry(6.0),
            "tibia.D": rx(30.0 * tasse + 86.0 * saut), "pied.D": rx(-18.0 * saut), "orteil.D": rx(0.0),
            "clavicule.D": ry(10.0 * saut), "bras.D": rx(-16.0 * saut - 12.0 * tasse) @ ry(24.0 + 54.0 * saut),
            "avant_bras.D": rx(-10.0 * saut - 36.0 * tasse), "main.D": rz(-4.0), "doigts.D": ry(0.0),
            "clavicule.G": ry(-10.0 * saut), "bras.G": rx(-16.0 * saut - 12.0 * tasse) @ ry(-24.0 - 54.0 * saut),
            "avant_bras.G": rx(-10.0 * saut - 36.0 * tasse), "main.G": rz(4.0), "doigts.G": ry(0.0),
        }
        pose["vol"] = 0.25 * h.k * (saut ** 1.35)
    elif style == "skateur":
        # Bond de victoire skateur avec torsion stylée et poing levé !
        pose = {
            "hanches": rx(8.0 * tasse - 6.0 * saut) @ ry(8.0 * cote * saut) @ rz(18.0 * cote * saut),
            "colonne": rx(5.0 * tasse - 5.0 * saut) @ rz(-8.0 * cote),
            "poitrine": rx(4.0 * tasse - 6.0 * saut) @ rz(-8.0 * cote),
            "cou": rx(-4.0 * tasse - 3.0 * saut),
            "tete": rx(-6.0 * saut - 2.0) @ ry(8.0 * cote),
            "cuisse.G": rx(-22.0 * tasse - 48.0 * saut) @ ry(-8.0),
            "tibia.G": rx(42.0 * tasse + 82.0 * saut), "pied.G": rx(-12.0 * saut), "orteil.G": rx(0.0),
            "cuisse.D": rx(-22.0 * tasse - 24.0 * saut) @ ry(8.0),
            "tibia.D": rx(42.0 * tasse + 56.0 * saut), "pied.D": rx(-12.0 * saut), "orteil.D": rx(0.0),
            "clavicule.D": ry(12.0 * saut), "bras.D": rx(-128.0 * d_haut - 52.0 * g_haut - 18.0 * tasse) @ ry(24.0 + 14.0 * saut),
            "avant_bras.D": rx(-22.0 * d_haut - 46.0 * g_haut - 40.0 * tasse), "main.D": rz(-4.0), "doigts.D": ry(-10.0),
            "clavicule.G": ry(-12.0 * saut), "bras.G": rx(-128.0 * g_haut - 52.0 * d_haut - 18.0 * tasse) @ ry(-24.0 - 14.0 * saut),
            "avant_bras.G": rx(-22.0 * g_haut - 46.0 * d_haut - 40.0 * tasse), "main.G": rz(4.0), "doigts.G": ry(10.0),
        }
        pose["vol"] = 0.27 * h.k * (saut ** 1.35)
    elif style == "limier":
        # Petit saut distingué de détective satisfait (« Élémentaire ! ») !
        pose = {
            "hanches": rx(8.0 * tasse - 5.0 * saut) @ ry(3.0 * cote) @ rz(6.0 * cote),
            "colonne": rx(4.0 * tasse - 4.0 * saut),
            "poitrine": rx(3.0 * tasse - 5.0 * saut),
            "cou": rx(-3.0 * tasse - 3.0 * saut),
            "tete": rx(-6.0 * saut - 2.0) @ ry(6.0 * cote),
            "cuisse.G": rx(-18.0 * tasse - 22.0 * saut) @ ry(-8.0),
            "tibia.G": rx(34.0 * tasse + 46.0 * saut), "pied.G": rx(-8.0 * saut), "orteil.G": rx(0.0),
            "cuisse.D": rx(-18.0 * tasse - 22.0 * saut) @ ry(8.0),
            "tibia.D": rx(34.0 * tasse + 46.0 * saut), "pied.D": rx(-8.0 * saut), "orteil.D": rx(0.0),
            "clavicule.D": ry(8.0 * saut), "bras.D": rx(-104.0 * d_haut - 36.0 * g_haut - 14.0 * tasse) @ ry(20.0 + 10.0 * saut),
            "avant_bras.D": rx(-32.0 * d_haut - 58.0 * g_haut - 44.0 * tasse), "main.D": rz(-4.0), "doigts.D": ry(-10.0),
            "clavicule.G": ry(-8.0 * saut), "bras.G": rx(-104.0 * g_haut - 36.0 * d_haut - 14.0 * tasse) @ ry(-20.0 - 10.0 * saut),
            "avant_bras.G": rx(-32.0 * g_haut - 58.0 * d_haut - 44.0 * tasse), "main.G": rz(4.0), "doigts.G": ry(10.0),
        }
        pose["vol"] = 0.19 * h.k * (saut ** 1.35)
    elif style == "colosse":
        # Double flex musclé d'ours polaire avec gros bond solide !
        pose = {
            "hanches": rx(10.0 * tasse - 8.0 * saut) @ ry(4.0 * cote) @ rz(6.0 * cote),
            "colonne": rx(6.0 * tasse - 8.0 * saut),
            "poitrine": rx(6.0 * tasse - 10.0 * saut),
            "cou": rx(-4.0 * tasse - 4.0 * saut),
            "tete": rx(-10.0 * saut - 2.0) @ ry(5.0 * cote),
            "cuisse.G": rx(-24.0 * tasse - 28.0 * saut) @ ry(-12.0),
            "tibia.G": rx(44.0 * tasse + 56.0 * saut), "pied.G": rx(-10.0 * saut), "orteil.G": rx(0.0),
            "cuisse.D": rx(-24.0 * tasse - 28.0 * saut) @ ry(12.0),
            "tibia.D": rx(44.0 * tasse + 56.0 * saut), "pied.D": rx(-10.0 * saut), "orteil.D": rx(0.0),
            "clavicule.D": ry(10.0 * saut), "bras.D": rx(-68.0 * saut - 16.0 * tasse) @ ry(32.0 + 36.0 * saut),
            "avant_bras.D": rx(-106.0 * saut - 34.0 * tasse), "main.D": rz(-6.0), "doigts.D": ry(-20.0),
            "clavicule.G": ry(-10.0 * saut), "bras.G": rx(-68.0 * saut - 16.0 * tasse) @ ry(-32.0 - 36.0 * saut),
            "avant_bras.G": rx(-106.0 * saut - 34.0 * tasse), "main.G": rz(6.0), "doigts.G": ry(20.0),
        }
        pose["vol"] = 0.20 * h.k * (saut ** 1.35)
    else:
        pose = {
            "hanches": rx(6.0 * tasse - 6.0 * saut) @ ry(4.0 * cote * saut) @ rz(8.0 * cote),
            "colonne": rx(4.0 * tasse - 5.0 * saut) @ rz(-5.0 * cote),
            "poitrine": rx(4.0 * tasse - 6.0 * saut) @ rz(-5.0 * cote),
            "cou": rx(-4.0 * tasse - 3.0 * saut) @ rz(3.0 * cote),
            "tete": rx(-6.0 * saut - 2.0) @ ry(6.0 * cote) @ rz(5.0 * cote),
            "cuisse.G": rx(-18.0 * tasse - 26.0 * saut) @ ry(-6.0 - 4.0 * saut),
            "tibia.G": rx(34.0 * tasse + 58.0 * saut),
            "pied.G": rx(-12.0 * tasse - 18.0 * saut), "orteil.G": rx(0.0),
            "cuisse.D": rx(-18.0 * tasse - 26.0 * saut) @ ry(6.0 + 4.0 * saut),
            "tibia.D": rx(34.0 * tasse + 58.0 * saut),
            "pied.D": rx(-12.0 * tasse - 18.0 * saut), "orteil.D": rx(0.0),
            "clavicule.D": ry(12.0 * d_haut + 4.0 * saut) @ rz(-4.0 * d_haut),
            "bras.D": rx(-138.0 * d_haut - 78.0 * g_haut - 18.0 * tasse) @ ry(18.0 + 10.0 * saut),
            "avant_bras.D": rx(-18.0 * d_haut - 52.0 * g_haut - 46.0 * tasse), "main.D": rz(-4.0), "doigts.D": ry(-18.0),
            "clavicule.G": ry(-12.0 * g_haut - 4.0 * saut) @ rz(4.0 * g_haut),
            "bras.G": rx(-138.0 * g_haut - 78.0 * d_haut - 18.0 * tasse) @ ry(-18.0 - 10.0 * saut),
            "avant_bras.G": rx(-18.0 * g_haut - 52.0 * d_haut - 46.0 * tasse), "main.G": rz(4.0), "doigts.G": ry(18.0),
        }
        pose["vol"] = 0.24 * h.k * (saut ** 1.35)
    for j, base in enumerate((26.0, 14.0, 8.0, 4.0)):
        ang = base + 30.0 * saut + (4.0 + 4.0 * j) * math.sin(2.0 * a - 0.7 * j)
        pose["cape%d" % (j + 1)] = rx(ang) @ rz(10.0 * cote * saut)
    return pose


MOUVEMENTS_V3 = [
    ("course", 24, pose_course_v3),
    ("marche", 28, pose_marche_v3),
    ("saut", 28, pose_saut_v3),
    ("glissade", 22, pose_glissade_v3),
    ("repos", 72, pose_repos_v3),
    ("esquive", 18, pose_esquive_v3),
    ("attaque", 22, pose_attaque_v3),
    ("victoire", 36, pose_victoire_v3),
]


# ------------------------------------------------------------------ anti-clipping cape

def degager_cape(arm, corps, cape_obj, pose, convertir, max_tours=8):
    """Vérifie si la cape séparée touche le corps (bras/dos/jambes) dans cette pose et, le cas échéant,
    relève progressivement `cape1`..`cape2` (et écarte légèrement en Z si besoin) jusqu'à zéro intersection."""
    if cape_obj is None:
        return pose
    pose = dict(pose)
    if "cape1" not in pose:
        return pose

    dg = bpy.context.evaluated_depsgraph_get()
    # On ignore la bande supérieure du col (attachée à `poitrine`, donc immobile par rapport à `cape1`).
    co_init = np.array([v.co[:] for v in cape_obj.data.vertices], dtype=np.float32)
    z_col = float(co_init[:, 2].max()) - 0.115
    polys_cape_libres = [
        i for i, p in enumerate(cape_obj.data.polygons)
        if all(co_init[vi, 2] < z_col for vi in p.vertices)
    ]
    if not polys_cape_libres:
        return pose

    for tour in range(max_tours):
        A.poser(arm, convertir(pose))
        dg.update()
        ev_c = corps.evaluated_get(dg)
        me_c = ev_c.to_mesh()
        bvh_corps = BVHTree.FromPolygons(
            [Vector(v.co) for v in me_c.vertices],
            [tuple(p.vertices) for p in me_c.polygons],
        )
        ev_k = cape_obj.evaluated_get(dg)
        me_k = ev_k.to_mesh()
        bvh_cape = BVHTree.FromPolygons(
            [Vector(v.co) for v in me_k.vertices],
            [tuple(me_k.polygons[i].vertices) for i in polys_cape_libres],
        )
        ov = bvh_corps.overlap(bvh_cape)
        ev_c.to_mesh_clear()
        ev_k.to_mesh_clear()
        if len(ov) == 0:
            break
        # Relève légèrement le départ de la cape vers l'arrière (+rx) par petits pas de 5°.
        pose["cape1"] = rx(5.0) @ pose["cape1"]
        if "cape2" in pose:
            pose["cape2"] = rx(2.5) @ pose["cape2"]
    return pose
