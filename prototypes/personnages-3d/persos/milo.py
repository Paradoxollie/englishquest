"""Milo, le jeune scribe : tunique marine galonnée d'or, épaulières, cape turquoise et grande plume d'or dans le dos."""
import math

import numpy as np
from mathutils import Matrix

import visage as F
from humain import Humain, V

PALETTE = {"peau": "#cf7038", "cheveux": "#2a1d19", "cheveux_ombre": "#150f0e", "marine": "#283259",
           "or": "#f4b50d", "creme": "#f6e4ad", "turquoise": "#2acdbf", "pantalon": "#ddae70",
           "cuir": "#9d5a25", "semelle": "#4a2a12", "encre": "#101c3c"}


def peindre(t):
    F.joues(t, couleur="#c2452c", force=0.36)
    F.sourcils(t, couleur="#170f0c", epaisseur=1.6, arc=2.6)
    F.yeux(t, iris="#4f2a14")
    F.sourire(t)


_F = [-0.037, 0.136, 0.285, 0.409, 0.558, 0.732, 0.906, 1.042, 1.130, 1.185, 1.208]


def sur_le_torse(h, f, x=0.0, ecart=0.0):
    """Point posé sur le devant du tronc : `f` fraction du tronc, `x` écart au milieu en mètres
    (positif vers la gauche du personnage), `ecart` distance à la surface."""
    bu = h._buste
    a, b = h.largeur_torse(f)
    y0 = float(np.interp(f, _F, [0.002, 0.004, 0.0, -0.002, -0.006 - 0.004 * bu, -0.013 - 0.016 * bu,
                                  -0.013 - 0.008 * bu, -0.006, 0.0, 0.002, 0.003])) * h.k
    r = max(-0.97, min(0.97, x / (a + ecart)))
    return V(x, y0 - (b + ecart) * math.sqrt(1 - r * r), h.zt(f))


def tunique(h):
    """Tunique marine : le haut est le tronc, le bas une jupe courte fendue d'un galon d'or et ourlée d'or."""
    k, s = h.k, h.s
    h.torse("marine", bas="pantalon", coupe=0.10)
    bas = 0.575
    verts, faces = h.jupe("marine", haut=0.31, bas=bas, rayons_bas=(0.225, 0.205), plis=8, creux=0.007, seg=80,
                          anneaux=10)
    galon = s._mat("or")
    ourlet = bas * k + (h.zt(0.31) - bas * k) / 10 * 1.05
    for face in faces:
        c = face.calc_center_median()
        if c.z < ourlet or (c.y < 0 and abs(c.x) < 0.012 * k):
            face.material_index = galon

    # Galon du milieu, du col à la ceinture.
    def bande(sg, t):
        return sur_le_torse(h, 1.13 + (0.33 - 1.13) * t, sg * 0.012 * k, 0.006 * k)
    s.etoffe(bande, 2, 16, 0.009 * k, "or", h.poids_torse, trait=0.006)

    # Col droit, liseré d'or.
    z_col = h.zt(1.208) + 0.008 * k
    s.anneau((0, 0.004 * k, z_col), (0, 0, 1), (0.064 * k, 0.060 * k), (0.009 * k, 0.016 * k), "marine",
             "poitrine", trait=0.008, seg=8, tours=24)
    s.anneau((0, 0.004 * k, z_col + 0.016 * k), (0, 0, 1), (0.065 * k, 0.061 * k), (0.006 * k, 0.006 * k), "or",
             "poitrine", trait=0.005, seg=6, tours=24)

    h.ceinture("cuir", f=0.31, boucle=(0.030, 0.026), mat_boucle="or")
    # Bourse à la ceinture, sur la hanche droite.
    a = math.radians(-52)
    ra, rb = h.largeur_torse(0.16)
    centre = V((ra + 0.030 * k) * math.sin(a), -(rb + 0.030 * k) * math.cos(a), h.zt(0.31) - 0.068 * k)
    rot = Matrix.Rotation(a, 3, "Z")
    s.boite(centre, (0.040 * k, 0.026 * k, 0.046 * k), "cuir", "hanches", arrondi=3, rot=rot, trait=0.008)
    s.boule(centre + rot @ V(0, -0.027 * k, 0.004 * k), V(0.009, 0.006, 0.009) * k, "or", "hanches", u=10, v=6, trait=0.004)


def manches(h):
    """Manches crème, épaulières d'or à deux lames et brassards d'or."""
    k, s, J = h.k, h.s, h.J
    h.bras("creme", facteur=1.05)
    for c, sfx in ((1, "G"), (-1, "D")):
        ep, co, po = (h.cote(J[n], c) for n in ("epaule", "coude", "poignet"))
        bras, avant = "bras." + sfx, "avant_bras." + sfx
        # L'épaulière tient à la fois au buste et au bras : elle accompagne le bras sans le suivre tout à fait.
        s.boule(ep + V(c * 0.008, 0, 0.034) * k, V(0.094, 0.088, 0.044) * k, "or",
                lambda co, b=bras: {b: 0.5, "poitrine": 0.5}, u=18, v=10, trait=0.010)
        s.boule(ep + V(c * 0.030, 0, -0.004) * k, V(0.082, 0.082, 0.036) * k, "or", bras, u=16, v=9, trait=0.009)
        s.boule(ep + V(c * 0.040, 0, -0.042) * k, V(0.072, 0.074, 0.032) * k, "or", bras, u=16, v=9, trait=0.009)
        a = (po - co).normalized()
        haut = co + (po - co) * 0.42
        r0 = h.rayon_a("avant_bras", 0.42) * 1.05 + 0.008 * k
        r1 = h.rayon_a("avant_bras", 1.0) * 1.05 + 0.007 * k
        s.tube([haut, co + (po - co) * 0.72, po - a * 0.004 * k], [r0, (r0 + r1) / 2, r1], "or", avant, seg=14,
               debut="plat", fin="plat", trait=0.009)
        s.anneau(haut, a, r0, (0.007 * k, 0.010 * k), "or", avant)
        s.anneau(po - a * 0.008 * k, a, r1, (0.006 * k, 0.009 * k), "or", avant)
    h.mains("peau")


def plume(h):
    """Grande plume d'or portée en travers du dos, la pointe trempée d'encre vers le haut.
    Elle a son propre os, enfant de la poitrine : elle suit le buste sans gêner la pose au sol."""
    k, s = h.k, h.s
    pied = V(-0.10 * k, 0.112 * k, h.zt(1.06))
    axe = V(-0.74, 0.28, 0.61).normalized()
    large = V(-axe.z, 0, axe.x).normalized()          # largeur de la plume, dans le plan du dos
    dos = axe.cross(large)
    if dos.y < 0:
        dos = -dos
    L, W = 0.78 * k, 0.105 * k
    h.os_en_plus.append(("plume", pied, pied + axe * 0.30 * k, "poitrine"))
    h.hors_sol.append("plume")

    def barbes(sg, t):
        # Les barbes pointent vers le bout et se séparent en six crans de chaque côté ; un côté est plus étroit.
        cran = (t * 6 + (0.0 if sg >= 0 else 0.5)) % 1.0
        demi = W * (0.05 + 0.95 * math.sin(math.pi * t ** 0.70) ** 0.80) * (0.78 + 0.22 * cran)
        demi *= 1.0 if sg >= 0 else 0.74
        le_long = L * (0.17 + 0.86 * t) + 0.060 * k * abs(sg) * (1 - t)
        return pied + axe * le_long + large * (sg * demi + 0.07 * k * t * t) + dos * (0.022 * k * sg * sg)
    verts, faces = s.etoffe(barbes, 8, 48, 0.012 * k, "or", "plume", trait=0.009)
    encre = s._mat("encre")
    for face in faces:
        if (face.calc_center_median() - pied).dot(axe) > L * (0.17 + 0.86 * 0.86):
            face.material_index = encre
    tige = [pied - axe * 0.05 * k] + [pied + axe * (L * (0.17 + 0.86 * t)) + large * (0.07 * k * t * t)
                                      for t in (-0.2, 0.0, 0.25, 0.5, 0.75, 0.97)]
    s.tube(tige, [0.012 * k, 0.012 * k, 0.011 * k, 0.010 * k, 0.008 * k, 0.006 * k, 0.004 * k], "creme", "plume",
           seg=8, lissage=14, trait=0.006)
    h.haut = max(h.taille + 0.14 * k, pied.z + axe.z * L * 1.04 + 0.03 * k) + 0.05
    h.large = True


def construire(sortie):
    h = Humain("Milo", PALETTE, sortie, taille=1.55, tete=1.08, cou=0.92)
    k, s = h.k, h.s

    h.tete(peindre, machoire=0.30, menton=0.40)
    h.cou(rayon=0.054)
    # Boucles serrées : des mèches courtes et rondes dont la pointe revient vers la tête.
    h.calotte("cheveux_ombre")
    h.meches(((80, 4), (62, 8), (46, 11), (30, 12), (14, 11), (-4, 9), (-22, 7)), longueur=(0.060, 0.080),
             rayon=(0.040, 0.050), elan=(0.0, 0.10, 0.35), boucle=(0.75, 1.05), retour=0.45, avant=0.50, desordre=0.22)

    tunique(h)
    manches(h)
    h.jambes("pantalon", facteur=1.06)
    h.bottes("cuir", hauteur=0.23, semelle="semelle")
    # La cape pend un peu à l'écart du dos : la tunique évasée passe dessous sans la traverser.
    h.cape("turquoise", largeur=(0.170, 0.300), longueur=0.76, recul=(0.094, 0.275))

    # Tour de cou de la cape et ses deux fermoirs d'or.
    centre, ra, rb = V(0, 0.014 * k, h.zt(1.150)), 0.112 * k, 0.094 * k
    s.anneau(centre, (0, -0.395, 1), (ra, rb), (0.024 * k, 0.021 * k), "turquoise", "poitrine", trait=0.009, seg=12,
             tours=28)
    for c in (1, -1):
        s.boule(sur_le_torse(h, 1.055, c * 0.076 * k, 0.004 * k), V(0.027, 0.014, 0.027) * k, "or", "poitrine", u=14,
                v=8, trait=0.008)

    plume(h)
    return h
