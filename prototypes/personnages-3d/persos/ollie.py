"""Ollie, le chihuahua noir à poil long : grandes oreilles frangées, panache sur le dos, foulard jaune."""
import math

import numpy as np

import visage as F
from animal import Quadrupede
from humain import V

PALETTE = {"pelage": "#232129", "poil": "#302e38", "reflet": "#45414f", "feu": "#c4a37e", "creme": "#e9d5b4",
           "truffe": "#161419", "oreille": "#7a5d5e", "foulard": "#f1b715"}


def peindre(t):
    """La face : le feu autour du museau et au-dessus des yeux, puis le poil en coups de pinceau
    (le sens du poil sur le front, les joues et sous les yeux) — repris de l'essai de retouche du 4 décembre."""
    t.remplir(t.ellipse(0, -38, 24, 14), "#b99a78", flou=5)
    for c in (-1, 1):
        t.remplir(t.ellipse(c * 25, -5, 15, 11, c * 12), "#413739", flou=8)
        t.remplir(t.ellipse(c * 19, -31, 16, 5, c * 12), "#887969", alpha=0.66, flou=7)
        t.remplir(t.ellipse(c * 19, 19.5, 4.8, 2.7, c * 16), "#b98a58", flou=2.6)
        for debut, milieu, fin, epaisseur, couleur in (
                ((6, 37), (15, 45), (29, 42), 1.4, "#302d34"), ((26, 40), (35, 40), (47, 29), 0.8, "#343137"),
                ((24, -16), (34, -16), (42, -12), 1.2, "#40393b"), ((33, -21), (44, -17), (51, -12), 0.65, "#453b39"),
                ((13, -32), (24, -34), (34, -28), 1.2, "#9d8b76"), ((22, -35), (29, -34), (38, -29), 0.65, "#87786c"),
                ((46, 6), (57, 9), (67, 16), 1.1, "#2c2930")):
            F.pinceau(t, [(c * x, y) for x, y in (debut, milieu, fin)], epaisseur, couleur)
    regard(t)


def regard(t, x=26, y=2):
    """Le regard d'Ollie, d'après le dessin : de grands yeux sombres et brillants, presque tout en iris, brun
    chaud tirant sur l'ambre vers le bas, la pupille large, un grand éclat, un cerne épais. La paupière du haut
    les couvre un peu et celle du bas remonte, comme dans un sourire ; il ne reste qu'un coin de blanc."""
    for c in (1, -1):
        cx = c * x
        haut = (y + 9.6) - 0.014 * (t.X - cx) ** 2
        bas = (y - 9.3) + 0.012 * (t.X - cx) ** 2
        oeil = np.maximum(np.maximum(t.ellipse(cx, y, 12.2, 11.2, c * 7), t.Y - haut), bas - t.Y)
        t.remplir(oeil, "#dfd0bb")
        ix, iy = cx - 0.8 * c, y - 0.2
        for forme, couleur, alpha, flou in (
                (t.ellipse(ix, iy, 11.0, 11.4), "#3a1e0f", 1.0, None),              # le bord sombre de l'iris
                (t.ellipse(ix, iy - 0.6, 9.6, 9.8), "#6d3f1c", 1.0, None),          # l'iris, brun chaud
                (t.ellipse(ix, iy - 4.4, 7.4, 4.4), "#a0672a", 0.85, 3.0),          # l'ambre, vers le bas
                (t.ellipse(ix, iy + 0.6, 6.3, 6.9), "#100c12", 1.0, None),          # la pupille
                (t.ellipse(ix + 3.6, iy + 4.0, 3.2, 3.2), "#ffffff", 1.0, None),    # le grand éclat
                (t.ellipse(ix - 3.8, iy - 3.8, 1.5, 1.5), "#fff4e2", 1.0, None)):   # le petit
            t.remplir(np.maximum(forme, oeil), couleur, alpha, flou)
        t.tracer(oeil, 1.9, "#100d13")
        t.remplir(np.maximum(np.abs(oeil) - 1.6, (y + 1.5) - t.Y), "#100d13")       # la paupière du haut, appuyée


def creer(nom, palette, sortie):
    """Le chihuahua nu, prêt à être habillé : mêmes proportions pour ses deux tenues."""
    q = Quadrupede(nom, palette, sortie, longueur=0.86, pattes=0.68, tete=0.92, port=0.55, finesse=True)
    q.clair = {"pelage": "poil"}
    q.filet = {"pelage": "reflet", "poil": "reflet"}
    return q


def habiller(q, plastron=True):
    """Ce que les deux tenues d'Ollie ont en commun : le chien lui-même.
    `plastron` : le poil clair de la gorge (à retirer quand un nœud occupe le poitrail)."""
    k, J, h = q.k, q.J, q.hasard
    q.tete(peindre)
    # Tête de chihuahua : crâne en pomme, museau court et fin.
    q.museau("feu", longueur=0.050, rayons=(0.056, 0.045), hauteur=-27, sourire="truffe", dessus="pelage",
             taille_truffe=(0.027, 0.020, 0.020), moustache="poil", effile=0.80)
    q.oreilles("pelage", interieur="oreille", place=(50, 42), longueur=0.262, largeur=0.102, ouverture=37, pointe=0.14)
    for c, sfx in ((1, "G"), (-1, "D")):
        # Franges : un éventail de longues mèches qui jaillit de derrière la base de l'oreille, la pointe relevée.
        base, bout = q._oreilles[sfx]
        axe = bout - base
        haut = axe.normalized()
        travers = axe.cross(V(0, -1, 0)).normalized() * c
        racine = base + axe * 0.04 + travers * (0.062 * k) + V(0, 0.018 * k, 0)
        for n, (pente, L, large) in enumerate(((-1.40, 0.085, 0.044), (-0.70, 0.105, 0.048), (-0.12, 0.100, 0.044))):
            q.touffe(racine + haut * (0.024 * k * n), travers + haut * pente + V(0, 0.25, 0), L, large,
                     ("pelage", "poil")[n % 2], "oreille." + sfx, courbe=haut * 0.42 + V(0, 0.10, 0))
        # Favoris : le poil des joues, vers le bas et l'arrière, la pointe qui rebique vers l'extérieur.
        for lon, lat, L in ((84, 6, 0.100), (87, -16, 0.115), (86, -38, 0.105)):
            p, d = q.sur_la_tete(c * lon, lat, -0.02 * k)
            q.touffe(p, d * 0.55 + V(0, 0.40, -0.80), L, 0.050, "pelage", "tete", courbe=(c * 0.38, 0.10, 0.30))
    q.tronc("pelage")
    q.cou("pelage", rayon=0.095)
    # Plastron : le poil clair de la gorge, court, qui s'arrête au-dessus du foulard. Rien d'autre ne pousse
    # sur le cou : le foulard ou la cape y passent sans rien traverser.
    if plastron:
        gorge, _ = q.sur_la_tete(0, -66, -0.02 * k)
        for x, mat, L in ((0.030, "feu", 0.046), (-0.030, "feu", 0.046), (0.0, "creme", 0.056)):
            q.boucle(gorge + V(x * k, 0.010 * k, 0.004 * k), V(x * 6, -0.45, -1.0), L, 0.046, mat, "tete",
                     crochet=(x * 5, -0.30, 0.12), normale=(0, -1, -0.3), epaisseur=0.5, trait=0.004)
    # Pattes fines, petits pieds crème à trois doigts.
    q.pattes("pelage", pieds="creme", epaisseur=0.86, petons=0.84, fin=0.86, doigts="pelage")
    for c, sfx in ((1, "G"), (-1, "D")):
        # Culottes : trois mèches en haut de la cuisse seulement ; le jarret et le bas de la patte restent nets.
        # Deux franges derrière le haut des pattes avant. Aucun filet clair sur ce poil-là.
        ha, ja = q.cote(J["hanche"], c), q.cote(J["jarret"], c)
        for f, L in ((0.02, 0.108), (0.30, 0.116), (0.56, 0.092)):
            q.boucle(ha + (ja - ha) * f + V(c * 0.012 * k, 0.050 * k, 0), V(c * 0.15, 0.85, -0.80), L, 0.060, "pelage",
                     "cuisse." + sfx, crochet=(0, 0.25, 0.42))
        ep, co = q.cote(J["epaule"], c), q.cote(J["coude"], c)
        for f, L in ((0.38, 0.084), (0.78, 0.076)):
            q.boucle(ep + (co - ep) * f + V(c * 0.008 * k, 0.034 * k, 0), V(c * 0.1, 0.75, -0.85), L, 0.048, "pelage",
                     "epaule." + sfx, crochet=(0, 0.25, 0.40))
        # Reflets du flanc : quelques filets fins, à peine plus clairs, couchés dans le sens du poil.
        for f, angle, longueur, largeur in ((1.05, 64, 0.40, 0.008), (0.62, 36, 0.52, 0.010), (0.12, 60, 0.50, 0.010),
                                            (-0.30, 30, 0.46, 0.009), (-0.36, 88, 0.42, 0.008)):
            trace = [q.sur_le_tronc(f - longueur * t, angle + 18 * t, c, 0.003 * k) for t in (0, 0.25, 0.5, 0.75, 1)]
            q.meche([p for p, n in trace], largeur * k, trace[2][1], "reflet", q.poids_corps, epaisseur=0.3, trait=0)
    # Poil du ventre : trois mèches couchées vers l'arrière.
    for f, L in ((0.50, 0.105), (0.00, 0.120), (-0.50, 0.110)):
        p, n = q.sur_le_tronc(f, 180, 1, -0.024 * k)
        q.boucle(p, V(0, 1.0, -0.50), L, 0.060, "pelage", q.poids_corps, crochet=(0, 0.20, 0.30), normale=(1, 0, 0),
                 epaisseur=0.85)
    # La queue : un gros panache enroulé en spirale au-dessus du dos. Son bout reste au-dessus du dos (et de
    # la cape), et en mouvement le panache ne fait que se dérouler vers l'arrière (genre « panache »).
    ar, zc = J["dos"].y + J["L"] / 2, J["dos"].z
    rayons = (0.050, 0.092, 0.112, 0.098, 0.060)
    pts, poids = q.queue("pelage", rayons=rayons, genre="panache", points=[
        (0, ar + 0.02 * k, zc - 0.01 * k), (0, ar + 0.15 * k, zc + 0.10 * k), (0, ar + 0.18 * k, zc + 0.28 * k),
        (0, ar + 0.045 * k, zc + 0.40 * k), (0, ar - 0.065 * k, zc + 0.32 * k)])
    q.panache("pelage", pts, poids, rayons=rayons, nombre=5, longueur=0.26, rayon=0.80, elan=1.25, chute=0.50)


def tour_de_cou(q, mat, section=(0.019, 0.034)):
    """Le tour de cou d'un foulard ou d'une cape : un anneau penché comme un collier, qui passe sur le garrot,
    descend devant les épaules et ferme sous la gorge. Il a les poids du tronc, donc il le suit exactement :
    rien ne le traverse en mouvement. Rend `bord(a)`, un point de l'anneau (a = 0 sous la gorge, pi sur le garrot)."""
    k, s = q.k, q.s
    haut, _ = q.sur_le_tronc(0.84, 0, 1, 0.020 * k)
    bas = V(0, q.J["cou"].y - 0.098 * k, q.J["dos"].z - 0.022 * k)
    centre, leve = (haut + bas) / 2, (haut - bas).normalized()
    ra, rb = 0.134 * k, (haut - bas).length / 2
    s.anneau(centre, (0, -leve.z, leve.y), (ra, rb), (section[0] * k, section[1] * k), mat, q.poids_corps, trait=0.008,
             seg=10, tours=32)

    def bord(a):
        return centre + V(math.sin(a) * ra, 0, 0) - leve * (math.cos(a) * rb)
    return bord


def foulard(q, mat="foulard"):
    """Foulard noué : le tour de cou, la pointe sur le poitrail, le nœud sur le garrot et ses deux bouts
    couchés sur le dos, posés sur la surface du tronc."""
    k, s = q.k, q.s
    bord = tour_de_cou(q, mat)
    bas = bord(0) + V(0, -0.020 * k, -0.145 * k)

    def pointe(sg, t):
        haut = bord(sg * math.radians(74)) + V(0, -0.012 * k, -0.012 * k)
        p = haut.lerp(bas, t)
        p.y -= 0.022 * k * math.sin(math.pi * t) * (1 - sg * sg)
        return p
    s.etoffe(pointe, 10, 8, 0.012 * k, mat, "poitrail", trait=0.008)
    noeud, _ = q.sur_le_tronc(0.80, 0, 1, 0.030 * k)
    s.boule(noeud, V(0.036, 0.030, 0.026) * k, mat, q.poids_corps, u=10, v=7, trait=0.007)
    for c in (1, -1):
        trace = [q.sur_le_tronc(0.76 - 0.46 * t, 8 + 34 * t, c, 0.017 * k) for t in (0.0, 0.24, 0.50, 0.77, 1.0)]
        q.virgule([p for p, n in trace], 0.046 * k, [n for p, n in trace], mat, q.poids_corps, epaisseur=0.36,
                  trait=0.006)


def construire(sortie):
    q = creer("Ollie", PALETTE, sortie)
    habiller(q)
    foulard(q)
    return q
