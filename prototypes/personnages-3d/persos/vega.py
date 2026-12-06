"""Vega, la navigatrice : tricorne étoilé, longue tresse argentée sur l'épaule, veste crème à boutons d'or,
grande cape de nuit, jupe longue et boussole d'or à la main."""
import math

from mathutils import Matrix

import visage as F
from humain import Humain, V
from persos.maya import sur_le_torse

PALETTE = {"peau": "#c98552", "cheveux": "#d9dae6", "cheveux_ombre": "#a3a6bd", "nuit": "#232a66", "jupe": "#283073",
           "or": "#eeb62a", "creme": "#f6e8c6", "blanc": "#fbf6ea", "cuir": "#9a5527", "semelle": "#3a2416"}


def peindre(t):
    F.joues(t, couleur="#c2583c", force=0.34)
    F.sourcils(t, couleur="#6a6c82", epaisseur=1.3, arc=2.8)
    F.yeux(t, iris="#5a3418", largeur=13.2, hauteur=9.6, taille_iris=7.5, cils=3, fard=1.8)
    F.sourire(t, largeur=14, hauteur=11, dents=4.2, levres="#c2473a")


def tricorne(h, mat="nuit", galon="or"):
    """Tricorne : une calotte, et un bord relevé sur trois côtés qui s'allonge en trois cornes (une devant,
    deux à l'arrière), ourlé d'un galon. Trois étoiles sur le côté gauche."""
    k, s = h.k, h.s
    h.calotte(mat, gonfle=1.19, ligne=[(0, 40), (70, 34), (130, 28), (180, 26)])

    def bord(sg, t):
        a = sg * math.pi
        corne = ((1 + math.cos(3 * a)) / 2) ** 1.4               # 1 aux trois cornes
        lat = 40 - 14 * (1 - math.cos(a)) / 2                    # la ligne du chapeau descend vers la nuque
        p, d = h.sur_la_tete(math.degrees(a), lat, 0.018 * k)
        dehors = V(d.x, d.y, 0).normalized()
        large = (0.066 + 0.090 * corne) * k
        leve = (0.118 - 0.086 * corne) * k
        return p + dehors * (large * t) + V(0, 0, leve * t ** 1.5 + 0.008 * k * t)
    s.etoffe(bord, 42, 5, 0.012 * k, mat, "tete", trait=0.009)
    s.tube([bord(-1 + 2 * i / 54, 1.0) for i in range(54)], [0.0085 * k] * 54, galon, "tete", seg=6, ferme=True,
           trait=0.006)
    for c in (1, -1):                                       # trois étoiles sur chaque côté relevé
        for sg, r in ((0.24, 0.013), (0.33, 0.011), (0.42, 0.009)):
            p = bord(c * sg, 0.62)
            dehors = V(p.x - h.J["tete"].x, p.y - h.J["tete"].y, 0).normalized()
            s.boule(p + dehors * (0.008 * k), V(r, r, r) * k, galon, "tete", u=8, v=6, trait=0.004)
    h.haut = h.J["tete"].z + h.J["RT"].z + 0.19 * k


def boussole(h, cote=1):
    """Boussole d'or tenue par son anneau, à plat dans le plan de la course."""
    k, s = h.k, h.s
    g = k * h.echelle_mains
    sfx = "G" if cote == 1 else "D"
    po, a, e, f = h.repere_main(cote)
    prise = po + a * 0.088 * g - e * 0.008 * g
    os = "main." + sfx
    s.anneau(prise + f * 0.040 * g, e, 0.020 * g, (0.006 * g, 0.006 * g), "or", os, trait=0.005, seg=6, tours=14)
    centre = prise + f * 0.128 * g
    repere = Matrix((f, a, e)).transposed()
    s.anneau(centre, e, 0.066 * g, (0.011 * g, 0.011 * g), "or", os, trait=0.006, seg=8, tours=24)
    s.boule(centre, V(0.062, 0.062, 0.008) * g, "creme", os, u=20, v=8, rot=repere, trait=0.0)
    for demi in ((0.050, 0.010), (0.010, 0.050)):
        s.boule(centre, V(demi[0], demi[1], 0.011) * g, "nuit", os, u=10, v=6, rot=repere, trait=0.0)
    s.boule(centre, V(0.012, 0.012, 0.014) * g, "or", os, u=8, v=6, rot=repere, trait=0.0)


def construire(sortie):
    h = Humain("Vega", PALETTE, sortie, taille=1.66, tete=1.0, carrure=0.88, corpulence=0.94, bassin=1.04, cou=0.9,
               mains=0.95)
    k, s = h.k, h.s

    h.allure["repos"] = "heros"
    h.tete(peindre, machoire=0.0, menton=0.25, nez=(0.017, 0.023, 0.017))
    h.cou(rayon=0.050)

    # Cheveux argentés tirés vers l'arrière, quelques mèches autour du visage, et une grosse tresse
    # qui passe par-dessus l'épaule droite.
    h.calotte("cheveux_ombre")
    h.chevelure(mats=("cheveux",), couronne=(180, 40), couches=((0.40, 1.0, 15, 0.036), (0.05, 0.60, 9, 0.036)),
                gonflant=0.012, frange=8, balayage=8, ondes=0.5, ampleur=0.006, pointe=0.012, desordre=0.5)
    h.tresse("cheveux", depart=(-112, -24), longueur=0.58, rayon=0.047, chute=1.0, vers=(-0.10, -0.50, -1), lien="or")
    tricorne(h)

    h.torse("creme", buste=0.28, taille_fine=0.92, bas="jupe")
    h.ceinture("cuir", boucle=(0.028, 0.024), mat_boucle="or")
    h.bras("creme")
    h.mains()
    for c, sfx in ((1, "G"), (-1, "D")):                   # revers de manche galonnés
        po, a, e, f = h.repere_main(c)
        s.anneau(po - a * 0.030 * k, a, h.rayons("avant_bras")[-1] * 1.25, (0.009 * k, 0.020 * k), "creme",
                 "avant_bras." + sfx, trait=0.007)
        s.anneau(po - a * 0.052 * k, a, h.rayons("avant_bras")[-1] * 1.28, (0.006 * k, 0.006 * k), "or",
                 "avant_bras." + sfx, trait=0.005)
    h.jambes("jupe")
    h.bottes("cuir", hauteur=0.18, semelle="semelle", revers=False)
    h.jupe("jupe", haut=0.30, bas=0.13, rayons_bas=(0.29, 0.26), plis=10, creux=0.014)
    h.cape("nuit", largeur=(0.180, 0.360), longueur=1.04, recul=(0.094, 0.250))

    # Le devant de la veste : un galon d'or au milieu, deux rangs de boutons, un jabot blanc.
    s.tube([sur_le_torse(h, f, 0.0, 0.004 * k) for f in (1.10, 0.95, 0.80, 0.65, 0.50, 0.36)], [0.006 * k] * 6, "or",
           h.poids_torse, seg=6, trait=0.004)
    for f in (0.92, 0.74, 0.56):
        for c in (1, -1):
            s.boule(sur_le_torse(h, f, c * 0.046 * k, 0.004 * k), V(0.012, 0.008, 0.012) * k, "or", h.poids_torse, u=8,
                    v=6, trait=0.005)
    for f, r in ((1.13, 0.030), (1.06, 0.026)):
        s.boule(sur_le_torse(h, f, 0.0, 0.010 * k), V(r * 1.15, r * 0.55, r) * k, "blanc", "poitrine", u=12, v=8,
                trait=0.007)

    # Le tour de cou de la cape et ses deux agrafes d'or.
    s.anneau(V(0, 0.012 * k, h.zt(1.200)), (0, -0.395, 1), (0.098 * k, 0.084 * k), (0.020 * k, 0.018 * k), "nuit",
             "poitrine", trait=0.009, seg=12, tours=28)
    for c in (1, -1):
        s.boule(sur_le_torse(h, 1.090, c * 0.078 * k, 0.006 * k), V(0.024, 0.014, 0.024) * k, "or", "poitrine", u=12,
                v=8, trait=0.007)

    # La sacoche à la ceinture et la boussole.
    s.boite((-0.172 * k, -0.035 * k, h.zt(0.13)), (0.028 * k, 0.046 * k, 0.050 * k), "cuir", "hanches", arrondi=3,
            trait=0.008)
    s.boule(V(-0.203 * k, -0.035 * k, h.zt(0.16)), V(0.006, 0.012, 0.012) * k, "or", "hanches", u=8, v=6, trait=0.004)
    boussole(h, 1)
    return h
