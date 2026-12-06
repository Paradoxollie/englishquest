"""Sora, l'aviatrice : blouson rouge brique, écharpe crème, lunettes relevées, queue de cheval."""
import visage as F
from humain import Humain, V

PALETTE = {"peau": "#f4a96c", "cheveux": "#24406a", "cheveux_ombre": "#131d33", "veste": "#bd4428",
           "chemise": "#fbf4de", "echarpe": "#f6e7c6", "pantalon": "#4a5d71", "cuir": "#7a4a28",
           "laiton": "#c58a45", "verre": "#bfd0c8", "semelle": "#3a2416"}


def peindre(t):
    F.joues(t, couleur="#ee7f6a", force=0.45)
    F.sourcils(t, couleur="#141c30", epaisseur=1.3, arc=2.8)
    F.yeux(t, iris="#4a2c1c", cils=3.2, fard=1.8)
    F.sourire(t, largeur=15, hauteur=12, dents=4.4, levres="#d5553f")


def construire(sortie):
    h = Humain("Sora", PALETTE, sortie, taille=1.60, carrure=0.88, corpulence=0.94, bassin=1.03, cou=0.9, mains=0.95)
    k, s = h.k, h.s

    h.tete(peindre, machoire=0.0, menton=0.25, nez=(0.017, 0.023, 0.017))
    h.cou(rayon=0.050)

    # Cheveux tirés vers une queue de cheval haute : les mèches partent de l'attache, suivent le crâne
    # et finissent en pointes souples autour du visage et sur la nuque.
    h.calotte("cheveux_ombre")
    h.chevelure(mats=("cheveux",), couronne=(180, 50), couches=((0.45, 1.0, 17, 0.031), (0.05, 0.62, 11, 0.033)),
                gonflant=0.016, frange=15, balayage=8, ondes=0.4, ampleur=0.005, pointe=0.022, desordre=0.6)
    h.queue_de_cheval(depart=(180, 50), longueur=0.36, rayon=0.062, chute=0.85, elastique="cuir")

    # Lunettes d'aviatrice relevées sur les cheveux, tenues par une sangle.
    h.bandeau("cuir", lat=48, hauteur=0.013, incline=-10, saillie=0.022)
    for c in (1, -1):
        p, d = h.sur_la_tete(c * 22, 50, 0.040 * k)
        s.anneau(p, d, 0.035 * k, (0.009 * k, 0.015 * k), "laiton", "tete", trait=0.006, seg=8, tours=20)
        s.boule(p + d * 0.004 * k, V(0.031, 0.013, 0.031) * k, "verre", "tete", u=14, v=8, trait=0.0)

    h.torse("chemise", buste=0.30, taille_fine=0.92, bas="pantalon")
    h.veste("veste", bas=0.44, ouverture=(26, 12), aise=0.014)
    h.ceinture("cuir", boucle=(0.024, 0.020), mat_boucle="laiton")
    h.bras("veste")
    h.gants("cuir", depart=0.80, evase=1.12, bourrelet=False, taille=1.0)
    h.jambes("pantalon", facteur=1.06)
    h.bottes("cuir", hauteur=0.21, semelle="semelle", revers=False)
    h.echarpe("echarpe", pans=2, longueur=0.46)

    # Sacoche à la ceinture et poche de pantalon.
    s.boite((-0.150 * k, -0.02 * k, h.zt(0.16)), (0.030 * k, 0.050 * k, 0.050 * k), "cuir", "hanches", arrondi=3, trait=0.008)
    s.boite((0.118 * k, -0.01 * k, h.J["genou"].z + 0.16 * k), (0.022 * k, 0.050 * k, 0.050 * k), "pantalon", "cuisse.G",
            arrondi=3, trait=0.007)
    return h
