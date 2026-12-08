"""Animations v3 biomécaniques variées et expressives pour les héros quadrupèdes d'English Quest
(Ollie, Ollie chef, Toby, Griff).

Axes mesurés exactement sur l'armature Blender (`-Y` = museau/avant, `+Z` = haut, `+X` = gauche du chien) :
- `epaule.G/D` : `rx(-a)` avance l'épaule (`-Y`), `rx(+a)` la recule (`+Y`).
- `avant.G/D`  : `rx(+a)` plie le coude en arrière sous le ventre (`+Y`), `rx(0)` tend l'avant-bras.
- `pied_av.G/D`: `rx(+a)` rabat la patte en l'air, `rx(-a)` relève les doigts.
- `cuisse.G/D` : `rx(-a)` ramène la cuisse sous le ventre (`-Y`), `rx(+a)` la propulse en arrière (`+Y`).
- `jarret.G/D` : ANATOMIE CANINE — `rx(-a)` PLIE le jarret vers l'avant (`-Y`, récupération en l'air),
                 `rx(+a)` TEND le jarret en arrière (`+Y`, propulsion !).
- `dos`        : `rx(-a)` lève l'avant (museau vers le haut), `rx(+a)` abaisse l'avant (museau vers le bas).
- `poitrail`   : `rx(-a)` relève le poitrail, `rx(+a)` l'abaisse.
- `bassin`     : `rx(+a)` relève/étend la croupe, `rx(-a)` la rentre sous le corps (dos rond).
- `cou`        : `rx(-a)` redresse le cou en arrière, `rx(+a)` allonge le cou vers l'avant/bas.
- `tete`       : `rx(-a)` lève le museau, `rx(+a)` baisse le museau.
- `oreille.G/D`: `rx(-a)` couche les oreilles en arrière (`+Y`), `rx(+a)` les pointe en avant.
- `queue1..4`  : `rx(-a)` tend la queue en arrière (`+Y`), `rz(±a)` la fait remuer de côté.
"""
import math

import atelier as A
from atelier import lisse, rx, ry, rz
from humain import TAU


def _interpoler(cles, u):
    if u <= cles[0][0]:
        return dict(cles[0][1])
    if u >= cles[-1][0]:
        return dict(cles[-1][1])
    for idx in range(len(cles) - 1):
        t0, p0 = cles[idx]
        t1, p1 = cles[idx + 1]
        if t0 <= u <= t1:
            return A.melanger(p0, p1, lisse(t0, t1, u))
    return dict(cles[-1][1])


def _courbe_cyclique(cles, t):
    """Interpolation cubique lisse (Catmull-Rom périodique) sur `[0, 1)` : mouvement 100 % fluide sans cassure."""
    t = t % 1.0
    n = len(cles)
    idx = n - 1
    for i in range(n):
        t_next = cles[(i + 1) % n][0]
        if i == n - 1:
            t_next += 1.0
        t_cur = cles[i][0]
        t_test = t + (1.0 if t < cles[0][0] else 0.0)
        if t_cur <= t_test <= t_next:
            idx = i
            break
    i0 = (idx - 1) % n
    i1 = idx
    i2 = (idx + 1) % n
    i3 = (idx + 2) % n

    t1 = cles[i1][0]
    t2 = cles[i2][0] + (1.0 if i2 == 0 else 0.0)
    t_eff = t + (1.0 if t < cles[0][0] else 0.0)
    u = (t_eff - t1) / max(t2 - t1, 1e-6)

    v0, v1, v2, v3 = cles[i0][1], cles[i1][1], cles[i2][1], cles[i3][1]
    u2 = u * u
    u3 = u2 * u
    out = []
    for k in range(len(v1)):
        p0, p1, p2, p3 = v0[k], v1[k], v2[k], v3[k]
        val = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * u
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3
        )
        out.append(val)
    return tuple(out)


def _oreilles(q, pose, recul=0.0, ecart=0.0, asym=0.0, asym_ecart=0.0):
    for sfx, c in (("G", 1.0), ("D", -1.0)):
        if ("oreille." + sfx) in q.noms_os:
            pose["oreille." + sfx] = rx(-(recul + c * asym)) @ ry(c * (ecart + c * asym_ecart))


def _queue(q, pose, bases, ondes_x, ondes_z, phase):
    """Anime la chaîne de queue (`queue1..4`) en onde progressive souple (jamais plantée dans le dos)."""
    for j in range(4):
        nom = "queue%d" % (j + 1)
        if nom not in q.noms_os:
            continue
        ax = bases[j] + ondes_x[j] * math.sin(phase - 0.55 * j)
        az = ondes_z[j] * math.sin(phase - 0.72 * j)
        pose[nom] = rx(-ax) @ rz(az)


# ------------------------------------------------------------------ 1. COURSE / VRAI GRAND GALOP AÉRIEN CANIN (20 images)
# Amplitude franche et élastique : vraie phase d'extension ouverte (pattes avant loin devant, arrière loin derrière)
# suivie d'un vrai regroupement souple sous le ventre (dos qui ondule, jarrets pliés dans le vrai sens canin).
_CYCLE_AVANT = [
    (0.00, (-42.0,   4.0,  24.0)),  # Prise d'appui loin devant, jambe fièrement tendue
    (0.20, ( -4.0,  14.0,  -8.0)),  # Milieu d'appui amorti sous l'épaule
    (0.39, ( 26.0,   6.0, -22.0)),  # Poussée franche vers l'arrière avant envol (0 croisement avec arrière !)
    (0.62, (  6.0,  64.0,  34.0)),  # Coude bien plié sous le poitrail en récupération aérienne
    (0.84, (-34.0,  26.0,  14.0)),  # Déploiement fluide vers l'avant
]

_CYCLE_ARRIERE = [
    (0.00, (-23.0, -20.0,  22.0)),  # Prise d'appui ramenée sous le ventre (passe proprement sans toucher l'avant !)
    (0.21, (  4.0,   4.0,  -6.0)),  # Milieu de poussée vigoureuse
    (0.43, ( 36.0,  22.0,  22.0)),  # Pleine propulsion tendue vers l'arrière !
    (0.67, (  4.0, -44.0,  26.0)),  # Récupération aérienne : jarret plié vers l'avant (vrai chien !)
    (0.86, (-21.0, -26.0,  22.0)),  # Retour rapide prêt à frapper le sol
]


def pose_course_q3(q, i, n):
    """Vrai grand galop rotatif canin (`chiot` = Ollie bondissant) OU course rasante fluide de renard (`renard` = Toby) !"""
    t = i / n
    a = TAU * t
    foulee = q.allure.get("foulee", 1.0)
    style = getattr(q, "style_anim", "chiot")
    pose = {}

    # 4 temps asymétriques naturels : ar.G (0.00), ar.D (0.16), av.D (0.48), av.G (0.64).
    for sfx, c, dec in (("G", 1.0, 0.64), ("D", -1.0, 0.48)):
        ep, av, pi = _courbe_cyclique(_CYCLE_AVANT, t + dec)
        pose["epaule." + sfx] = rx(ep * foulee) @ ry(-c * (6.5 if style == "renard" else 8.0))
        pose["avant." + sfx] = rx(av * (0.90 if style == "renard" else 1.0))
        pose["pied_av." + sfx] = rx(pi)

    for sfx, c, dec in (("G", 1.0, 0.00), ("D", -1.0, 0.16)):
        cu, ja, pi = _courbe_cyclique(_CYCLE_ARRIERE, t + dec)
        pose["cuisse." + sfx] = rx(cu * foulee) @ ry(-c * 4.0)
        pose["jarret." + sfx] = rx(ja)
        pose["pied_ar." + sfx] = rx(pi)

    c_reg = math.cos(a - 0.50)
    s_reg = math.sin(a - 0.50)
    if style == "chef":
        # Ollie Maître-Chef : petit galop-trot guilleret de grand chef qui lève très haut les pattes avant tout en gardant la toque droite !
        for sfx, c, dec in (("G", 1.0, 0.00), ("D", -1.0, 0.50)):
            ep, av, pi = _courbe_cyclique(_CYCLE_AVANT, t + dec)
            pose["epaule." + sfx] = rx((ep * 0.85 - 10.0) * foulee) @ ry(-c * 6.0)
            pose["avant." + sfx] = rx(min(92.0, av * 1.38 + 14.0))
            pose["pied_av." + sfx] = rx(pi + 8.0)
        for sfx, c, dec in (("G", 1.0, 0.50), ("D", -1.0, 0.00)):
            cu, ja, pi = _courbe_cyclique(_CYCLE_ARRIERE, t + dec)
            pose["cuisse." + sfx] = rx(cu * 0.90 * foulee) @ ry(-c * 4.5)
            pose["jarret." + sfx] = rx(ja * 1.10)
            pose["pied_ar." + sfx] = rx(pi)
        reb2 = math.sin(2.0 * a)
        dos_x = -6.5 + 3.0 * reb2
        poit_x = -11.0 + 2.5 * reb2
        bass_x = 3.0 - 3.5 * reb2
        pose["dos"] = rx(dos_x) @ ry(4.0 * math.sin(a)) @ rz(3.5 * math.cos(a))
        pose["poitrail"] = rx(poit_x) @ rz(-3.0 * math.cos(a))
        pose["bassin"] = rx(bass_x) @ ry(-3.5 * math.sin(a))
        comp_tete = -(dos_x + poit_x) * 0.90
        pose["cou"] = rx(comp_tete * 0.45 - 4.0) @ rz(-2.5 * math.cos(a))
        pose["tete"] = rx(comp_tete * 0.55 - 2.0) @ ry(5.0 * math.sin(a)) @ rz(4.0 * math.sin(a))
        _oreilles(q, pose, recul=8.0 + 6.0 * reb2, ecart=7.0 + 3.0 * reb2, asym=3.5 * math.sin(a))
        _queue(q, pose, bases=(10.0, 6.0, 4.0, 3.0), ondes_x=(3.5, 4.5, 6.0, 7.5),
               ondes_z=(18.0, 24.0, 28.0, 32.0), phase=a)
        pose["vol"] = 0.068 * q.k * (max(0.0, reb2) ** 1.35)
        return pose

    if style == "renard":
        # Course rasante et allongée de renard éclaireur : dos plus horizontal, museau tendu devant, queue horizontale en balancier !
        dos_x = -3.8 * c_reg + 1.8
        poit_x = -3.5 * c_reg + 2.5
        bass_x = -9.5 * c_reg + 1.0
        pose["dos"] = rx(dos_x) @ ry(2.4 * math.sin(a)) @ rz(2.6 * math.sin(a + 0.6))
        pose["poitrail"] = rx(poit_x) @ rz(-2.2 * math.sin(a + 0.6))
        pose["bassin"] = rx(bass_x) @ ry(-2.2 * math.sin(a))
        comp_tete = -(dos_x + poit_x) * 0.72
        pose["cou"] = rx(comp_tete * 0.55 + 6.0)
        pose["tete"] = rx(comp_tete * 0.45 - 5.5) @ ry(-1.2 * math.sin(a)) @ rz(1.2 * math.sin(a))
        _oreilles(q, pose, recul=10.0 + 6.0 * math.sin(a - 0.9), ecart=4.0 + 2.0 * c_reg, asym=2.0 * s_reg)
        _queue(q, pose, bases=(36.0, 24.0, 16.0, 10.0), ondes_x=(4.0, 5.5, 7.0, 8.5),
               ondes_z=(5.0, 7.5, 10.0, 12.0), phase=a - 0.85)
        pose["vol"] = 0.064 * q.k * (max(0.0, -c_reg) ** 1.55)
        return pose

    dos_x = -6.0 * c_reg - 4.5        # [-10.5° .. +1.5°]
    poit_x = -6.5 * c_reg - 4.0       # Poitrail qui s'élève à chaque bond !
    bass_x = -10.5 * c_reg - 1.5      # [-12° .. +9°] : croupe qui se regroupe puis s'étire loin derrière
    pose["dos"] = rx(dos_x) @ ry(3.2 * math.sin(a)) @ rz(2.2 * math.sin(a + 0.6))
    pose["poitrail"] = rx(poit_x) @ rz(-2.0 * math.sin(a + 0.6))
    pose["bassin"] = rx(bass_x) @ ry(-2.8 * math.sin(a))

    comp_tete = -(dos_x + poit_x) * 0.68
    pose["cou"] = rx(comp_tete * 0.48 + 2.0)
    pose["tete"] = rx(comp_tete * 0.52 - 3.5) @ ry(-1.8 * math.sin(a)) @ rz(1.6 * math.sin(a))

    _oreilles(q, pose, recul=18.0 + 10.0 * math.sin(a - 1.05), ecart=7.0 + 3.5 * c_reg, asym=2.2 * s_reg)
    _queue(q, pose, bases=(22.0, 13.0, 8.0, 5.5), ondes_x=(5.5, 7.0, 8.5, 10.0),
           ondes_z=(6.0, 8.5, 11.0, 13.5), phase=a - 0.85)

    pose["vol"] = 0.088 * q.k * (max(0.0, -c_reg) ** 1.45)
    return pose


# ------------------------------------------------------------------ 2. TROT JOYEUX À 2 TEMPS DIAGONAUX (24 images)
# Allure moyenne trottinante ultra mignonne, totalement différente du galop : paires diagonales (av.G+ar.D / av.D+ar.G),
# pas guillerets, tête fière, queue haute qui frétille joyeusement !
_TROT_AV = [
    (0.00, (-22.0,   6.0,  14.0)),
    (0.24, (  0.0,  10.0,  -4.0)),
    (0.48, ( 18.0,   8.0, -14.0)),
    (0.72, (  2.0,  46.0,  26.0)),
    (0.88, (-18.0,  22.0,  12.0)),
]

_TROT_AR = [
    (0.00, (-18.0, -14.0,  16.0)),
    (0.24, (  2.0,   2.0,  -4.0)),
    (0.48, ( 20.0,  14.0,  14.0)),
    (0.72, (  2.0, -34.0,  20.0)),
    (0.88, (-16.0, -22.0,  16.0)),
]


def pose_trot_q3(q, i, n):
    """Trot guilleret à 2 temps diagonaux (`av.G + ar.D` puis `av.D + ar.G`) : allure fière et joyeuse !"""
    t = i / n
    a = TAU * t
    rebond = math.sin(2.0 * a)
    pose = {}

    for sfx, c, dec in (("G", 1.0, 0.00), ("D", -1.0, 0.50)):
        ep, av, pi = _courbe_cyclique(_TROT_AV, t + dec)
        pose["epaule." + sfx] = rx(ep) @ ry(-c * 4.0)
        pose["avant." + sfx] = rx(av)
        pose["pied_av." + sfx] = rx(pi)

    for sfx, c, dec in (("G", 1.0, 0.50), ("D", -1.0, 0.00)):
        cu, ja, pi = _courbe_cyclique(_TROT_AR, t + dec)
        pose["cuisse." + sfx] = rx(cu) @ ry(-c * 4.5)
        pose["jarret." + sfx] = rx(ja)
        pose["pied_ar." + sfx] = rx(pi)

    pose["dos"] = rx(-3.5 + 1.8 * rebond) @ ry(3.0 * math.sin(a)) @ rz(2.5 * math.cos(a))
    pose["poitrail"] = rx(-4.0 + 1.5 * rebond) @ rz(-2.0 * math.cos(a))
    pose["bassin"] = rx(2.0 - 2.0 * rebond) @ ry(-3.0 * math.sin(a))
    pose["cou"] = rx(-3.0 - 1.5 * rebond) @ rz(-2.0 * math.cos(a))
    pose["tete"] = rx(-3.5 - 1.5 * rebond) @ ry(-2.5 * math.sin(a)) @ rz(3.0 * math.sin(a))

    _oreilles(q, pose, recul=6.0 + 4.5 * rebond, ecart=5.0 + 2.0 * rebond, asym=3.0 * math.sin(a))
    # Queue fièrement dressée qui remue gaiment au rythme du trot !
    _queue(q, pose, bases=(10.0, 6.0, 4.0, 3.0), ondes_x=(2.5, 3.5, 4.5, 5.5),
           ondes_z=(14.0, 19.0, 24.0, 28.0), phase=a)
    pose["vol"] = 0.028 * q.k * (max(0.0, rebond) ** 1.3)
    return pose


# ------------------------------------------------------------------ 3. SAUT CANIN COMPLET EN 4 PHASES (28 images)
# Désormais `douceur=None` -> VRAIE parabole verticale de 0.62 m !
# 0.00 appel tendu -> 0.28 envol plein ciel -> 0.56 apogée -> 0.84 descente -> 1.00 réception amortie !
_SAUT_Q3 = [
    # u=0.00 : Impulsion vers le haut (ressort arrière + museau dressé vers le ciel !)
    (0.00, {
        "dos": rx(-16), "poitrail": rx(-10), "bassin": rx(10), "cou": rx(8), "tete": rx(4),
        "epaule.G": rx(-52) @ ry(-7), "avant.G": rx(34), "pied_av.G": rx(16),
        "epaule.D": rx(-46) @ ry(7),  "avant.D": rx(38), "pied_av.D": rx(16),
        "cuisse.G": rx(42) @ ry(-5),  "jarret.G": rx(24), "pied_ar.G": rx(26),
        "cuisse.D": rx(36) @ ry(5),   "jarret.D": rx(22), "pied_ar.D": rx(24),
    }),
    # u=0.28 : Plein envol ascendant — grand arc héroïque de petit chien joyeux !
    (0.28, {
        "dos": rx(-28), "poitrail": rx(-14), "bassin": rx(14), "cou": rx(15), "tete": rx(10),
        "epaule.G": rx(-64) @ ry(-8), "avant.G": rx(12), "pied_av.G": rx(14),
        "epaule.D": rx(-58) @ ry(8),  "avant.D": rx(18), "pied_av.D": rx(14),
        "cuisse.G": rx(54) @ ry(-6),  "jarret.G": rx(28), "pied_ar.G": rx(30),
        "cuisse.D": rx(48) @ ry(6),   "jarret.D": rx(26), "pied_ar.D": rx(28),
    }),
    # u=0.56 : Sommet en apesanteur — corps à l'horizontale, pattes arrière qui se replient déjà vers l'avant !
    (0.56, {
        "dos": rx(-3), "poitrail": rx(-3), "bassin": rx(-8), "cou": rx(0), "tete": rx(-2),
        "epaule.G": rx(-48) @ ry(-7), "avant.G": rx(18), "pied_av.G": rx(14),
        "epaule.D": rx(-42) @ ry(7),  "avant.D": rx(22), "pied_av.D": rx(14),
        "cuisse.G": rx(-14) @ ry(-5), "jarret.G": rx(-40), "pied_ar.G": rx(26),
        "cuisse.D": rx(-8) @ ry(5),   "jarret.D": rx(-36), "pied_ar.D": rx(26),
    }),
    # u=0.84 : Plongée de réception — pattes avant tendues vers le sol pour amortir en douceur !
    (0.84, {
        "dos": rx(18), "poitrail": rx(6), "bassin": rx(-12), "cou": rx(-15), "tete": rx(-10),
        "epaule.G": rx(-40) @ ry(-6), "avant.G": rx(6),  "pied_av.G": rx(18),
        "epaule.D": rx(-34) @ ry(6),  "avant.D": rx(8),  "pied_av.D": rx(18),
        "cuisse.G": rx(-28) @ ry(-5), "jarret.G": rx(-28), "pied_ar.G": rx(24),
        "cuisse.D": rx(-22) @ ry(5),  "jarret.D": rx(-24), "pied_ar.D": rx(24),
    }),
    # u=1.00 : Amorti élastique au sol (coudes fléchis, prêt à repartir au galop !)
    (1.00, {
        "dos": rx(8), "poitrail": rx(10), "bassin": rx(-4), "cou": rx(-10), "tete": rx(-8),
        "epaule.G": rx(-26) @ ry(-6), "avant.G": rx(34), "pied_av.G": rx(-6),
        "epaule.D": rx(-20) @ ry(6),  "avant.D": rx(30), "pied_av.D": rx(-6),
        "cuisse.G": rx(-18) @ ry(-5), "jarret.G": rx(-18), "pied_ar.G": rx(10),
        "cuisse.D": rx(-14) @ ry(5),  "jarret.D": rx(-16), "pied_ar.D": rx(10),
    }),
]


# Saut de renard « mulotage / pounce » (Toby — `renard`) : grand bond vertical puis plongeon museau & pattes avant piquées !
_SAUT_RENARD_Q3 = [
    (0.00, {
        "dos": rx(-20), "poitrail": rx(-12), "bassin": rx(14), "cou": rx(10), "tete": rx(6),
        "epaule.G": rx(-36) @ ry(-6), "avant.G": rx(58), "pied_av.G": rx(24),
        "epaule.D": rx(-34) @ ry(6),  "avant.D": rx(58), "pied_av.D": rx(24),
        "cuisse.G": rx(46) @ ry(-5),  "jarret.G": rx(26), "pied_ar.G": rx(28),
        "cuisse.D": rx(44) @ ry(5),   "jarret.D": rx(26), "pied_ar.D": rx(28),
    }),
    (0.28, {
        "dos": rx(-34), "poitrail": rx(-16), "bassin": rx(18), "cou": rx(18), "tete": rx(12),
        "epaule.G": rx(-48) @ ry(-6), "avant.G": rx(68), "pied_av.G": rx(28),
        "epaule.D": rx(-48) @ ry(6),  "avant.D": rx(68), "pied_av.D": rx(28),
        "cuisse.G": rx(56) @ ry(-5),  "jarret.G": rx(30), "pied_ar.G": rx(30),
        "cuisse.D": rx(54) @ ry(5),   "jarret.D": rx(30), "pied_ar.D": rx(30),
    }),
    (0.56, {
        "dos": rx(10), "poitrail": rx(8), "bassin": rx(-14), "cou": rx(-6), "tete": rx(-4),
        "epaule.G": rx(-58) @ ry(-5), "avant.G": rx(10), "pied_av.G": rx(20),
        "epaule.D": rx(-58) @ ry(5),  "avant.D": rx(10), "pied_av.D": rx(20),
        "cuisse.G": rx(22) @ ry(-5),  "jarret.G": rx(12), "pied_ar.G": rx(22),
        "cuisse.D": rx(20) @ ry(5),   "jarret.D": rx(12), "pied_ar.D": rx(22),
    }),
    (0.82, {
        "dos": rx(26), "poitrail": rx(12), "bassin": rx(-16), "cou": rx(-20), "tete": rx(-14),
        "epaule.G": rx(-46) @ ry(-5), "avant.G": rx(4),  "pied_av.G": rx(22),
        "epaule.D": rx(-46) @ ry(5),  "avant.D": rx(4),  "pied_av.D": rx(22),
        "cuisse.G": rx(-22) @ ry(-5), "jarret.G": rx(-34), "pied_ar.G": rx(24),
        "cuisse.D": rx(-22) @ ry(5),  "jarret.D": rx(-34), "pied_ar.D": rx(24),
    }),
    (1.00, {
        "dos": rx(10), "poitrail": rx(10), "bassin": rx(-6), "cou": rx(-12), "tete": rx(-8),
        "epaule.G": rx(-28) @ ry(-5), "avant.G": rx(36), "pied_av.G": rx(-6),
        "epaule.D": rx(-24) @ ry(5),  "avant.D": rx(34), "pied_av.D": rx(-6),
        "cuisse.G": rx(-20) @ ry(-5), "jarret.G": rx(-20), "pied_ar.G": rx(10),
        "cuisse.D": rx(-16) @ ry(5),  "jarret.D": rx(-18), "pied_ar.D": rx(10),
    }),
]


# Bond pirouette joyeux de petit chef (Ollie Maître-Chef — `chef`) : pattes avant repliées sous le menton + ruade ballet arrière + twist joyeux !
_SAUT_CHEF_Q3 = [
    (0.00, {
        "dos": rx(-14), "poitrail": rx(-12), "bassin": rx(10), "cou": rx(10), "tete": rx(6),
        "epaule.G": rx(-24) @ ry(-6), "avant.G": rx(76), "pied_av.G": rx(24),
        "epaule.D": rx(-24) @ ry(6),  "avant.D": rx(76), "pied_av.D": rx(24),
        "cuisse.G": rx(38) @ ry(-8),  "jarret.G": rx(20), "pied_ar.G": rx(24),
        "cuisse.D": rx(38) @ ry(8),   "jarret.D": rx(20), "pied_ar.D": rx(24),
    }),
    (0.32, {
        "dos": rx(-16) @ ry(14) @ rz(12), "poitrail": rx(-14) @ rz(-6), "bassin": rx(18) @ ry(-10), "cou": rx(12) @ rz(-6), "tete": rx(8) @ ry(-10),
        "epaule.G": rx(-18) @ ry(-14), "avant.G": rx(92), "pied_av.G": rx(28),
        "epaule.D": rx(-18) @ ry(14),  "avant.D": rx(92), "pied_av.D": rx(28),
        "cuisse.G": rx(64) @ ry(-16),  "jarret.G": rx(28), "pied_ar.G": rx(34),
        "cuisse.D": rx(54) @ ry(16),   "jarret.D": rx(24), "pied_ar.D": rx(30),
    }),
    (0.62, {
        "dos": rx(-6) @ ry(-14) @ rz(-10), "poitrail": rx(-8) @ rz(6), "bassin": rx(4) @ ry(8), "cou": rx(4) @ rz(4), "tete": rx(2) @ ry(10),
        "epaule.G": rx(-34) @ ry(-12), "avant.G": rx(66), "pied_av.G": rx(20),
        "epaule.D": rx(-34) @ ry(12),  "avant.D": rx(66), "pied_av.D": rx(20),
        "cuisse.G": rx(28) @ ry(-12),  "jarret.G": rx(-16), "pied_ar.G": rx(24),
        "cuisse.D": rx(24) @ ry(12),   "jarret.D": rx(-16), "pied_ar.D": rx(24),
    }),
    (0.86, {
        "dos": rx(12), "poitrail": rx(4), "bassin": rx(-10), "cou": rx(-12), "tete": rx(-8),
        "epaule.G": rx(-36) @ ry(-6), "avant.G": rx(14), "pied_av.G": rx(16),
        "epaule.D": rx(-34) @ ry(6),  "avant.D": rx(14), "pied_av.D": rx(16),
        "cuisse.G": rx(-22) @ ry(-6), "jarret.G": rx(-26), "pied_ar.G": rx(20),
        "cuisse.D": rx(-20) @ ry(6),  "jarret.D": rx(-26), "pied_ar.D": rx(20),
    }),
    (1.00, {
        "dos": rx(6), "poitrail": rx(6), "bassin": rx(-4), "cou": rx(-8), "tete": rx(-6),
        "epaule.G": rx(-22) @ ry(-6), "avant.G": rx(28), "pied_av.G": rx(-4),
        "epaule.D": rx(-20) @ ry(6),  "avant.D": rx(26), "pied_av.D": rx(-4),
        "cuisse.G": rx(-16) @ ry(-5), "jarret.G": rx(-16), "pied_ar.G": rx(8),
        "cuisse.D": rx(-14) @ ry(5),  "jarret.D": rx(-16), "pied_ar.D": rx(8),
    }),
]


def pose_saut_q3(q, i, n):
    u = i / max(n - 1, 1)
    style = getattr(q, "style_anim", "chiot")
    u_air = min(u / 0.94, 1.0)
    if style == "chef":
        pose = _interpoler(_SAUT_CHEF_Q3, u)
        pose["vol"] = 4.0 * 0.64 * q.k * u_air * (1.0 - u_air)
        _oreilles(q, pose, recul=8.0 + 16.0 * math.sin(math.pi * u_air), ecart=10.0 + 4.0 * math.sin(math.pi * u_air))
        _queue(q, pose, bases=(14.0 + 8.0 * math.sin(math.pi * u_air), 10.0, 6.0, 4.0),
               ondes_x=(3.5, 4.5, 6.0, 7.5), ondes_z=(14.0, 18.0, 22.0, 26.0), phase=TAU * u)
        return pose

    if style == "renard":
        pose = _interpoler(_SAUT_RENARD_Q3, u)
        pose["vol"] = 4.0 * 0.68 * q.k * u_air * (1.0 - u_air)
        _oreilles(q, pose, recul=6.0 + 16.0 * math.sin(math.pi * u_air), ecart=6.0 + 4.0 * math.sin(math.pi * u_air))
        # Grosse queue touffue dressée haut en balancier pendant le plongeon du renard !
        _queue(q, pose, bases=(14.0 - 8.0 * u_air, 10.0 - 4.0 * u_air, 6.0, 4.0),
               ondes_x=(3.0, 4.0, 5.5, 7.0), ondes_z=(6.0, 8.5, 11.0, 14.0), phase=TAU * u)
        return pose
    pose = _interpoler(_SAUT_Q3, u)
    pose["vol"] = 4.0 * 0.62 * q.k * u_air * (1.0 - u_air)
    _oreilles(q, pose, recul=14.0 + 24.0 * math.sin(math.pi * u_air), ecart=10.0 + 4.0 * math.sin(math.pi * u_air))
    _queue(q, pose, bases=(24.0 + 14.0 * math.sin(math.pi * u_air), 16.0 + 6.0 * u, 10.0, 6.5),
           ondes_x=(3.5, 4.5, 6.0, 7.5), ondes_z=(5.0, 7.5, 10.0, 12.5), phase=TAU * u)
    return pose


# ------------------------------------------------------------------ 4. GLISSADE (24 images, 2 styles distincts !)
# - `chiot` (Ollie) : « super-chiot / sploot » à plat ventre, 4 pattes allongées tout droit
# - `renard` (Toby) : dérapage malin de côté en chasse-neige + queue haute en gouvernail !

def pose_glissade_q3(q, i, n):
    """Glissade rasante à plat ventre (`chiot`) OU dérapage latéral malin en chasse-neige (`renard`) !"""
    o = TAU * i / n
    s1 = math.sin(o)
    c1 = math.cos(o)
    s2 = math.sin(2.0 * o)
    if getattr(q, "style_anim", "chiot") == "chef":
        # Glissade rigolote sur le derrière sur le carrelage de cuisine : assise sur l'arrière-train, poitrail relevé,
        # pattes avant levées en équilibre et toque blanche bien droite vers le ciel !
        pose = {
            "dos": rx(-22.0 + 2.0 * s2) @ ry(5.0 * s1) @ rz(4.0 * c1),
            "poitrail": rx(-14.0 + 1.5 * s2) @ rz(-3.0 * c1),
            "bassin": rx(-28.0 - 1.5 * s2) @ ry(-4.0 * s1),
            "cou": rx(18.0 - 1.5 * s2) @ rz(-2.0 * c1),
            "tete": rx(14.0 + 1.5 * s2) @ ry(-5.0 * s1) @ rz(3.0 * s1),
            "epaule.G": rx(-54.0 + 6.0 * s1) @ ry(-22.0),
            "avant.G": rx(32.0 + 4.0 * c1), "pied_av.G": rx(18.0),
            "epaule.D": rx(-54.0 - 6.0 * s1) @ ry(22.0),
            "avant.D": rx(32.0 - 4.0 * c1), "pied_av.D": rx(18.0),
            "cuisse.G": rx(-58.0 - 2.0 * s1) @ ry(-16.0),
            "jarret.G": rx(-14.0), "pied_ar.G": rx(-12.0),
            "cuisse.D": rx(-54.0 + 2.0 * s1) @ ry(16.0),
            "jarret.D": rx(-14.0), "pied_ar.D": rx(-12.0),
        }
        _oreilles(q, pose, recul=16.0 + 4.0 * s2, ecart=14.0 + 3.0 * c1, asym=4.0 * s1)
        _queue(q, pose, bases=(10.0, 8.0, 6.0, 4.0), ondes_x=(3.0, 4.0, 5.5, 7.0),
               ondes_z=(16.0, 22.0, 26.0, 30.0), phase=2.0 * o)
        return pose
    if getattr(q, "style_anim", "chiot") == "renard":
        pose = {
            "dos": rx(8.0 + 1.5 * s2) @ ry(18.0 + 2.5 * s1) @ rz(-14.0 + 2.0 * c1),
            "poitrail": rx(14.0 + 1.5 * s2) @ rz(8.0),
            "bassin": rx(-12.0 - 1.5 * s2) @ ry(-12.0),
            "cou": rx(-18.0 - 1.5 * s2) @ rz(10.0),
            "tete": rx(-10.0 + 2.0 * s2) @ ry(-14.0 - 2.0 * s1) @ rz(8.0),
            # Pattes avant plantées en chasse-neige de freinage !
            "epaule.G": rx(-58.0 + 3.0 * s1) @ ry(-18.0),
            "avant.G": rx(16.0),
            "pied_av.G": rx(-16.0),
            "epaule.D": rx(-50.0 - 3.0 * s1) @ ry(14.0),
            "avant.D": rx(24.0),
            "pied_av.D": rx(-14.0),
            # Pattes arrière repliées sous le flanc en dérapage agile !
            "cuisse.G": rx(-34.0 - 3.0 * s1) @ ry(-14.0),
            "jarret.G": rx(-34.0),
            "pied_ar.G": rx(24.0),
            "cuisse.D": rx(-26.0 + 3.0 * s1) @ ry(12.0),
            "jarret.D": rx(-30.0),
            "pied_ar.D": rx(22.0),
        }
        _oreilles(q, pose, recul=22.0 + 4.0 * s2, ecart=10.0 + 3.0 * c1, asym=6.0)
        # Grosse queue panachée relevée en gouvernail de dérapage !
        _queue(q, pose, bases=(8.0, 5.0, 3.0, 2.0), ondes_x=(2.5, 3.5, 5.0, 6.5),
               ondes_z=(14.0, 19.0, 24.0, 28.0), phase=2.0 * o)
        return pose
    pose = {
        "dos": rx(2.0 + 1.5 * s2) @ ry(6.0 * s1) @ rz(4.5 * c1),
        "poitrail": rx(10.0 + 1.5 * s2) @ rz(-3.0 * c1),
        "bassin": rx(-8.0 - 1.5 * s2) @ ry(-4.0 * s1),
        "cou": rx(-18.0 - 1.5 * s2) @ rz(-2.5 * c1),
        "tete": rx(-13.0 + 2.0 * s2) @ ry(-4.5 * s1) @ rz(2.5 * s1),
        # Pattes avant allongées tout droit devant (écartées pour bien raser le sol !)
        "epaule.G": rx(-74.0 + 4.0 * s1) @ ry(-16.0),
        "avant.G": rx(6.0),
        "pied_av.G": rx(28.0 + 4.0 * s1),
        "epaule.D": rx(-70.0 - 4.0 * s1) @ ry(16.0),
        "avant.D": rx(8.0),
        "pied_av.D": rx(28.0 - 4.0 * s1),
        # Pattes arrière tendues tout droit derrière (« super-chiot sploot » !)
        "cuisse.G": rx(66.0 - 4.0 * s1) @ ry(-15.0),
        "jarret.G": rx(26.0),
        "pied_ar.G": rx(30.0),
        "cuisse.D": rx(62.0 + 4.0 * s1) @ ry(15.0),
        "jarret.D": rx(26.0),
        "pied_ar.D": rx(30.0),
    }
    _oreilles(q, pose, recul=38.0 + 5.0 * s2, ecart=16.0 + 3.0 * c1, asym=3.5 * s1)
    _queue(q, pose, bases=(32.0, 20.0, 13.0, 8.5), ondes_x=(3.0, 4.5, 6.0, 7.5),
           ondes_z=(8.0, 12.0, 16.0, 20.0), phase=2.0 * o)
    return pose


# ------------------------------------------------------------------ 5. REPOS VIVANT & CURIEUX MULTI-TEMPS (72 images = 3 s !)
# Fini le métronome mécanique ! Cycle de 3 secondes avec :
# - respiration calme, 4 pattes 100 % ancrées au sol (zéro glissement),
# - petit penchement de tête curieux à gauche (oreille dressée!), regard joyeux au centre,
#   puis coup d'œil malicieux à droite + battement de queue vif et varié !

def pose_repos_q3(q, i, n):
    """Repos naturel, vivant et varié sur 3 s : regards curieux gauche/droite, penchement de tête de chiot et panache joyeux."""
    t = i / n
    o = TAU * t
    resp = math.sin(2.0 * o)  # 2 respirations calmes sur 3 s
    # Profil de curiosité asymétrique : regarde à gauche (t~0.22), revient alerte (t~0.52), penche à droite (t~0.78).
    reg_g = math.exp(-((t - 0.22) / 0.12) ** 2)
    reg_d = math.exp(-((t - 0.78) / 0.12) ** 2)
    reg_c = math.exp(-((t - 0.50) / 0.09) ** 2)
    curieux_z = reg_g - 0.85 * reg_d
    penche_y = 0.95 * reg_g - 0.75 * reg_d
    leve_tete = 0.6 * reg_c + 0.35 * (reg_g + reg_d)

    pose = {
        "dos": rx(0.8 * resp - 1.2 * reg_c),
        "poitrail": rx(-1.8 * resp - 1.5 * reg_c) @ rz(2.5 * curieux_z),
        "bassin": rx(1.4 * resp) @ rz(-1.5 * curieux_z),
        "cou": rx(-2.5 + 1.0 * resp - 3.5 * leve_tete) @ rz(6.5 * curieux_z),
        "tete": rx(-1.8 + 1.2 * resp - 4.0 * leve_tete) @ ry(10.5 * penche_y) @ rz(11.0 * curieux_z),
        # 4 pattes calmement posées au sol (0 dérapage !)
        "epaule.G": rx(-2.0) @ ry(-2.5), "avant.G": rx(4.0),  "pied_av.G": rx(-2.0),
        "epaule.D": rx(1.0) @ ry(2.5),   "avant.D": rx(2.0),  "pied_av.D": rx(-3.0),
        "cuisse.G": rx(-1.5) @ ry(-3.0), "jarret.G": rx(-2.0), "pied_ar.G": rx(2.0),
        "cuisse.D": rx(1.5) @ ry(3.0),   "jarret.D": rx(1.5),  "pied_ar.D": rx(-2.0),
    }
    # Oreilles expressives : l'oreille du côté curieux se dresse et pivote délicatement !
    _oreilles(q, pose, recul=2.5 + 2.0 * resp - 4.0 * reg_c, ecart=3.5 + 3.0 * reg_c,
              asym=6.5 * curieux_z, asym_ecart=4.0 * penche_y)
    # Battement de queue joyeux qui accélère légèrement au moment alerte central !
    wag_amp = 1.0 + 0.45 * reg_c
    _queue(q, pose, bases=(12.5 - 3.0 * reg_c, 7.5, 5.0, 4.0), ondes_x=(1.8, 2.4, 3.0, 3.6),
           ondes_z=(11.0 * wag_amp, 16.0 * wag_amp, 21.0 * wag_amp, 26.0 * wag_amp), phase=4.0 * o)
    return pose


# ------------------------------------------------------------------ 6. ESQUIVE / DASH LATÉRAL « ZOOMIE » (16 images, Hero Surge)
# Totalement différent du galop : fente aérodynamique rasante avec vrai penchant (banking 18°),
# poussée éclair en un seul bond rasant et oreilles plaquées !

_ESQUIVE_Q3 = [
    # u=0.00 : Impulsion basse penchée sur le côté (prête à fuser !)
    (0.00, {
        "dos": rx(6) @ ry(12) @ rz(-6), "poitrail": rx(8) @ rz(6), "bassin": rx(-6) @ ry(-8),
        "cou": rx(-12) @ rz(8), "tete": rx(-6) @ ry(-8) @ rz(6),
        "epaule.G": rx(-26) @ ry(-12), "avant.G": rx(46), "pied_av.G": rx(8),
        "epaule.D": rx(-10) @ ry(12),  "avant.D": rx(52), "pied_av.D": rx(12),
        "cuisse.G": rx(-24) @ ry(-8),  "jarret.G": rx(-30), "pied_ar.G": rx(18),
        "cuisse.D": rx(-16) @ ry(8),   "jarret.D": rx(-26), "pied_ar.D": rx(16),
    }),
    # u=0.45 : Pleine fusée horizontale penchée (banking 18° !) — ultra aérodynamique !
    (0.45, {
        "dos": rx(-6) @ ry(18) @ rz(-10), "poitrail": rx(-6) @ rz(10), "bassin": rx(12) @ ry(-12),
        "cou": rx(-6) @ rz(12), "tete": rx(-4) @ ry(-14) @ rz(8),
        "epaule.G": rx(-66) @ ry(-14), "avant.G": rx(8),  "pied_av.G": rx(22),
        "epaule.D": rx(-54) @ ry(14),  "avant.D": rx(18), "pied_av.D": rx(20),
        "cuisse.G": rx(54) @ ry(-10),  "jarret.G": rx(26), "pied_ar.G": rx(28),
        "cuisse.D": rx(46) @ ry(10),   "jarret.D": rx(24), "pied_ar.D": rx(26),
    }),
    # u=1.00 : Reprise d'appui agile prête à courir !
    (1.00, {
        "dos": rx(-2) @ ry(0) @ rz(0), "poitrail": rx(-2), "bassin": rx(-4),
        "cou": rx(-4), "tete": rx(-4),
        "epaule.G": rx(-34) @ ry(-6), "avant.G": rx(22), "pied_av.G": rx(6),
        "epaule.D": rx(-18) @ ry(6),  "avant.D": rx(30), "pied_av.D": rx(8),
        "cuisse.G": rx(-16) @ ry(-5), "jarret.G": rx(-24), "pied_ar.G": rx(14),
        "cuisse.D": rx(-10) @ ry(5),  "jarret.D": rx(-20), "pied_ar.D": rx(14),
    }),
]


def pose_esquive_q3(q, i, n):
    """Dash éclair rasant avec virage penché (« zoomie ») : silhouette tendue et penchée 100 % reconnaissable."""
    u = i / max(n - 1, 1)
    pose = _interpoler(_ESQUIVE_Q3, u)
    pic = math.sin(math.pi * u)
    _oreilles(q, pose, recul=28.0 + 14.0 * pic, ecart=12.0 + 4.0 * pic, asym=6.0 * pic)
    _queue(q, pose, bases=(32.0, 20.0, 13.0, 8.5), ondes_x=(3.0, 4.5, 6.0, 7.5),
           ondes_z=(-14.0 * pic, -18.0 * pic, -22.0 * pic, -26.0 * pic), phase=TAU * u)
    pose["vol"] = 0.13 * q.k * (pic ** 1.35)
    return pose


# ------------------------------------------------------------------ 7. ATTAQUE / RÉVÉRENCE JOUEUSE + COUP DE PATTE (24 images)
# Vraie attitude canine ultra expressive :
# - Phase 1 : vrai « play-bow » (avant au ras du sol, arrière-train haut, queue qui frétille à toute vitesse !)
# - Phase 2 : bond explosif vers l'avant + grand coup de patte gauche + aboiement joyeux !
# - Phase 3 : réception souple et retour en garde !

_ATTAQUE_Q3 = [
    # u=0.00 : Départ alerte
    (0.00, {
        "dos": rx(4), "poitrail": rx(4), "bassin": rx(4), "cou": rx(-6), "tete": rx(-4),
        "epaule.G": rx(-14) @ ry(-5), "avant.G": rx(18), "pied_av.G": rx(0),
        "epaule.D": rx(-10) @ ry(5),  "avant.D": rx(16), "pied_av.D": rx(0),
        "cuisse.G": rx(2) @ ry(-4),   "jarret.G": rx(2), "pied_ar.G": rx(-2),
        "cuisse.D": rx(2) @ ry(4),    "jarret.D": rx(2), "pied_ar.D": rx(-2),
    }),
    # u=0.26 : Grand « play-bow » de vrai chien — les 4 pattes restent bien ancrées au sol (coudes bas, croupe fière !).
    (0.26, {
        "dos": rx(10), "poitrail": rx(18), "bassin": rx(12), "cou": rx(-16), "tete": rx(-16),
        "epaule.G": rx(-56) @ ry(-12), "avant.G": rx(60), "pied_av.G": rx(8),
        "epaule.D": rx(-52) @ ry(12),  "avant.D": rx(56), "pied_av.D": rx(8),
        "cuisse.G": rx(-14) @ ry(-5),  "jarret.G": rx(-4), "pied_ar.G": rx(8),
        "cuisse.D": rx(-14) @ ry(5),   "jarret.D": rx(-4), "pied_ar.D": rx(8),
    }),
    # u=0.54 : Grand bond vif + coup de patte avant gauche dynamique !
    (0.54, {
        "dos": rx(-20) @ rz(-8), "poitrail": rx(-14) @ rz(-8), "bassin": rx(10) @ rz(6),
        "cou": rx(10) @ rz(10), "tete": rx(6) @ ry(-6) @ rz(10),
        "epaule.G": rx(-68) @ ry(-10) @ rz(14), "avant.G": rx(10), "pied_av.G": rx(18),
        "epaule.D": rx(-22) @ ry(10),           "avant.D": rx(52), "pied_av.D": rx(14),
        "cuisse.G": rx(36) @ ry(-6),            "jarret.G": rx(20), "pied_ar.G": rx(20),
        "cuisse.D": rx(30) @ ry(6),             "jarret.D": rx(18), "pied_ar.D": rx(18),
    }),
    # u=0.80 : Réception amortie dynamique
    (0.80, {
        "dos": rx(6), "poitrail": rx(6), "bassin": rx(-4), "cou": rx(-8), "tete": rx(-6),
        "epaule.G": rx(-24) @ ry(-6), "avant.G": rx(32), "pied_av.G": rx(-4),
        "epaule.D": rx(-16) @ ry(6),  "avant.D": rx(26), "pied_av.D": rx(-4),
        "cuisse.G": rx(-12) @ ry(-4), "jarret.G": rx(-14), "pied_ar.G": rx(8),
        "cuisse.D": rx(-10) @ ry(4),  "jarret.D": rx(-12), "pied_ar.D": rx(8),
    }),
    # u=1.00 : Retour calme en garde naturelle
    (1.00, {
        "dos": rx(0), "poitrail": rx(0), "bassin": rx(0), "cou": rx(-2.5), "tete": rx(-1.8),
        "epaule.G": rx(-2) @ ry(-2.5), "avant.G": rx(4),  "pied_av.G": rx(-2),
        "epaule.D": rx(1) @ ry(2.5),   "avant.D": rx(2),  "pied_av.D": rx(-3),
        "cuisse.G": rx(-1.5) @ ry(-3), "jarret.G": rx(-2), "pied_ar.G": rx(2),
        "cuisse.D": rx(1.5) @ ry(3),   "jarret.D": rx(1.5), "pied_ar.D": rx(-2),
    }),
]


def pose_attaque_q3(q, i, n):
    u = i / max(n - 1, 1)
    pose = _interpoler(_ATTAQUE_Q3, u)
    # Envol franc pendant le bond (u in [0.30..0.78]) !
    u_bond = max(0.0, min(1.0, (u - 0.30) / 0.48))
    pic = math.sin(math.pi * u_bond)
    _oreilles(q, pose, recul=4.0 + 18.0 * pic, ecart=12.0 * pic, asym=5.0 * pic)
    _queue(q, pose, bases=(14.0 + 12.0 * pic, 8.0, 5.0, 4.0),
           ondes_x=(3.5, 4.5, 5.5, 6.5), ondes_z=(18.0, 22.0, 26.0, 30.0), phase=TAU * u * 3.0)
    pose["vol"] = 0.19 * q.k * (pic ** 1.5)
    return pose


# ------------------------------------------------------------------ 8. VICTOIRE / SAUTS DE JOIE (36 images, boucle joyeuse !)
# Deux petits bonds joyeux alternés gauche/droite avec battement de queue endiablé, oreilles qui dansent et pattes qui sautillent !

def pose_victoire_q3(q, i, n):
    """Danse de victoire adorable : petits bonds joyeux alternés gauche/droite et frétillement de fête !"""
    t = i / n
    a = TAU * t
    # Deux bonds joyeux par cycle (un penché à gauche, un penché à droite) !
    saut_onde = max(0.0, math.sin(2.0 * a))
    cote = math.sin(a)  # +1 au 1er bond, -1 au 2e bond
    tasse = max(0.0, -math.sin(2.0 * a))  # Petit appel souple entre les deux bonds

    pose = {
        "dos": rx(-14.0 * saut_onde + 6.0 * tasse) @ ry(7.0 * cote * saut_onde) @ rz(6.0 * cote),
        "poitrail": rx(-10.0 * saut_onde + 6.0 * tasse) @ rz(5.0 * cote),
        "bassin": rx(8.0 * saut_onde - 4.0 * tasse) @ rz(-6.0 * cote),
        "cou": rx(4.0 * saut_onde - 8.0 * tasse) @ rz(6.0 * cote),
        "tete": rx(-4.0 - 4.0 * saut_onde) @ ry(9.0 * cote) @ rz(8.0 * cote),
        "epaule.G": rx(-46.0 * saut_onde - 10.0 * tasse - 8.0 * max(0.0, cote)) @ ry(-8.0),
        "avant.G": rx(36.0 * saut_onde + 24.0 * tasse),
        "pied_av.G": rx(16.0 * saut_onde),
        "epaule.D": rx(-46.0 * saut_onde - 10.0 * tasse - 8.0 * max(0.0, -cote)) @ ry(8.0),
        "avant.D": rx(36.0 * saut_onde + 24.0 * tasse),
        "pied_av.D": rx(16.0 * saut_onde),
        "cuisse.G": rx(24.0 * saut_onde - 14.0 * tasse) @ ry(-5.0),
        "jarret.G": rx(16.0 * saut_onde - 18.0 * tasse),
        "pied_ar.G": rx(18.0 * saut_onde),
        "cuisse.D": rx(24.0 * saut_onde - 14.0 * tasse) @ ry(5.0),
        "jarret.D": rx(16.0 * saut_onde - 18.0 * tasse),
        "pied_ar.D": rx(18.0 * saut_onde),
    }
    _oreilles(q, pose, recul=8.0 * saut_onde - 4.0 * tasse, ecart=10.0 * saut_onde + 4.0, asym=6.0 * cote)
    _queue(q, pose, bases=(9.0, 5.5, 4.0, 3.0), ondes_x=(3.0, 4.0, 5.0, 6.0),
           ondes_z=(20.0, 26.0, 32.0, 36.0), phase=4.0 * a)
    pose["vol"] = 0.24 * q.k * (saut_onde ** 1.35)
    return pose


MOUVEMENTS_Q3 = [
    ("course", 20, pose_course_q3),
    ("trot", 24, pose_trot_q3),
    ("saut", 28, pose_saut_q3),
    ("glissade", 24, pose_glissade_q3),
    ("repos", 72, pose_repos_q3),
    ("esquive", 16, pose_esquive_q3),
    ("attaque", 24, pose_attaque_q3),
    ("victoire", 36, pose_victoire_q3),
]
