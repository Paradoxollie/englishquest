"""Sam dessiné : la marionnette découpée dans son dessin de course (celui de Word Run et de Hero Surge).

Les points sont en pixels du dessin. « P » : le côté près du spectateur (bras qui part en arrière, jambe
en avant). « L » : le côté loin. La jambe du fond est une copie assombrie de celle de devant : dans le
dessin elle est raccourcie par la perspective, et la marionnette boiterait.
"""
import math

import marionnette as M

TAU = math.tau
DESSIN = "public/essais/word-run/art/heroes/sam-run.webp"

EP, CO, POIGNET = (286, 214), (203, 236), (185, 268)              # bras de devant : épaule, coude, poignet
EP_L, CO_L, POIGNET_L = (346, 222), (368, 273), (388, 244)        # bras du fond (l'épaule est cachée)
HA, GE, CH, POINTE = (250, 324), (346.5, 356), (367.5, 449.5), (432, 456)
TALON, MILIEU, PLANTE = (366, 496), (399, 478), (432, 458)        # la semelle
SEMELLE = math.degrees(math.atan2(TALON[1] - PLANTE[1], PLANTE[0] - TALON[0]))
LOIN = (7, 1)
COU, SOMMET = (318, 176), (313, 88)
CAPE = [(276, 184), (228, 196), (182, 210), (136, 232), (90, 262)]
BLEU, BLEU_HANCHE, BLEU_BRAS = (285, 262), (240, 318), (358, 264)


def plus(p, d):
    return (p[0] + d[0], p[1] + d[1])


def en_plus(m, mouvement, i, n):
    """Ce que le modèle 3D ne donne pas : la cape, les cheveux, un léger hochement de tête."""
    p = i / n
    out = {"cape%d" % (j + 1): -leve for j, leve in enumerate(M.ecarts_souples("cape", mouvement, i, n))}
    if mouvement == "course":
        out["tete"] = 2.0 * math.sin(2 * TAU * p + 0.6)
        out["cheveux"] = 5.0 * math.sin(2 * TAU * p - 0.9)
    elif mouvement == "saut":
        out["cheveux"] = 9.0 - 22.0 * i / (n - 1)
    elif mouvement == "glissade":
        out["cheveux"] = -8.0 + 2.0 * math.sin(TAU * p)
    else:
        out["cheveux"] = 1.5 * math.sin(TAU * p - 0.8)
    return out


def repos(m, i, n):
    """En garde, prêt à repartir : un pied devant, les poings fermés, la poitrine qui respire."""
    souffle = math.sin(TAU * i / n)
    monde = {
        "tronc": 5 + 1.0 * souffle, "tete": 3 + 0.6 * math.sin(TAU * i / n - 0.6),
        "cuisse_P": m.vers("cuisse_P", -90 + 26), "tibia_P": m.vers("tibia_P", -90 - 10), "pied_P": -SEMELLE,
        "cuisse_L": m.vers("cuisse_L", -90 - 20), "tibia_L": m.vers("tibia_L", -90 - 42), "pied_L": -22 - SEMELLE,
        "bras_P": m.vers("bras_P", -112 - 2 * souffle), "avant_P": m.vers("avant_P", -48 + 2 * souffle),
        "bras_L": m.vers("bras_L", -78 + 2 * souffle), "avant_L": m.vers("avant_L", 12 + 3 * souffle),
    }
    return monde, {}, 0.0


def construire(sortie, racine):
    m = M.Marionnette("sam", racine / DESSIN, sortie, echelle=1 / 300, origine=(262, 497), titre="Sam")

    # Là où deux pièces de même couleur se touchent sans trait, on coupe à la main.
    m.barriere([(279, 172), (270, 196)])                                   # la cape et le col
    m.barriere([(294, 193), (290, 236)])                                   # l'épaule
    m.barriere([(367.5, 247), (367, 296)])                                 # le coude du fond
    m.barriere([(253.5, 311), (246.6, 349)])                               # la hanche
    m.barriere([(253.6, 312.6), (270, 311), (286, 310), (306, 309.5)])     # le pli de l'aine
    m.barriere([(366, 348.5), (326.5, 364)])                               # le genou
    m.barriere([(384, 441.5), (351, 457.5)])                               # la cheville
    m.jeter([(232, 352), (212, 378), (180, 392), (150, 398), (120, 405), (100, 425), (90, 445)])   # jambe du fond
    m.jeter([(226, 342), (240, 350), (256, 361)])
    m.jeter([(236, 340), (250, 352), (262, 358)])

    # Les pièces, du fond vers le devant.
    m.piece("bras_L", [[(357, 263), (363, 280)]], z=-0.10, bombe=0.02,
            ajouts=[("capsule", EP_L, CO_L, 12, True, BLEU_BRAS), ("disque", CO_L, 12, True, BLEU_BRAS)])
    m.piece("avant_L", [[(374, 270), (380, 262)], [(387, 248), (395, 215)], [(386, 207), (410, 212)]], z=-0.095,
            bombe=0.02, ajouts=[("disque", CO_L, 10.5, False, (374, 270))])
    m.piece("cape", [[(262, 177), (220, 172), (170, 180), (130, 200), (110, 225)], [(120, 270), (160, 250), (175, 235)],
                     [(240, 250), (243, 254)], [(155, 225), (178, 222)]],
            os=("chaine", ["cape1", "cape2", "cape3", "cape4"], CAPE), z=-0.06, bombe=0.0,
            ajouts=[("polygone", [(186, 214), (262, 184), (290, 186), (292, 236), (268, 273), (246, 279), (205, 292),
                                  (165, 291), (168, 262), (180, 236)], True, (240, 252)),
                    ("disque", (284, 186), 14, False, None)])
    sombre = (0.74, 0.76, 0.86)
    m.piece("cuisse_L", copie="cuisse_P", decalage=LOIN, teinte=sombre, z=-0.05, bombe=0.025)
    m.piece("tibia_L", copie="tibia_P", decalage=LOIN, teinte=sombre, z=-0.045, bombe=0.025)
    m.piece("pied_L", copie="pied_P", decalage=LOIN, teinte=sombre, z=-0.04, bombe=0.025)
    m.piece("tronc", [[(232, 322), (240, 303), (262, 304)], [(262, 284), (300, 296)], [(285, 272), (292, 250)],
                      [(300, 188), (290, 180)], [(347, 203), (348, 206)], [(326, 192), (322, 184)], [(305, 240), (335, 252)]],
            z=0.0, bombe=0.05,
            ajouts=[("polygone", [(262, 238), (262, 220), (270, 205), (283, 196), (297, 195), (302, 232)], True, BLEU),
                    ("disque", HA, 24, True, BLEU_HANCHE), ("disque", (320, 178), 12, False, (326, 192)),
                    ("polygone", [(250, 311), (308, 309), (302, 322), (272, 332), (250, 334)], False, BLEU_HANCHE)])
    m.piece("tete", [[(280, 128), (300, 105), (330, 98), (352, 115)], [(300, 152), (306, 148)], [(322, 141), (326, 141)],
                     [(335, 160), (338, 172)]],
            os=("souple", "tete", "cheveux", (318, 126), (284, 94), 0.9), z=0.02, bombe=0.06, net=0)
    m.piece("cuisse_P", [[(262, 330), (300, 338), (335, 345)]], z=0.06, bombe=0.02,
            ajouts=[("disque", HA, 16, False, None), ("disque", GE, 18, True, None)])
    m.piece("tibia_P", [[(352, 372), (357, 410), (360, 432)]], z=0.065, bombe=0.02,
            ajouts=[("disque", GE, 16, False, None), ("disque", CH, 15, True, None)])
    m.piece("pied_P", [[(372, 470), (400, 462), (425, 453)]], z=0.07, bombe=0.02,
            ajouts=[("disque", CH, 13, False, None)])
    m.piece("bras_P", [[(278, 212), (245, 216), (215, 226)]], z=0.10, bombe=0.02,
            ajouts=[("disque", EP, 15, False, None), ("disque", CO, 13, True, None)])
    m.piece("avant_P", [[(203, 247), (190, 268), (178, 290)], [(166, 288), (196, 297)]], z=0.105, bombe=0.02)

    # Le squelette.
    m.un_os("tronc", (254, 322), (322, 198), None)
    m.un_os("tete", COU, SOMMET)
    m.un_os("cheveux", (316, 122), (290, 90), "tete")
    m.un_os("bras_L", EP_L, CO_L)
    m.un_os("avant_L", CO_L, POIGNET_L, "bras_L")
    for j in range(4):
        m.un_os("cape%d" % (j + 1), CAPE[j], CAPE[j + 1], "cape%d" % j if j else "tronc")
    for sfx, d in (("L", LOIN), ("P", (0, 0))):
        m.un_os("cuisse_" + sfx, plus(HA, d), plus(GE, d))
        m.un_os("tibia_" + sfx, plus(GE, d), plus(CH, d), "cuisse_" + sfx)
        m.un_os("pied_" + sfx, plus(CH, d), plus(POINTE, d), "tibia_" + sfx)
        for point in (TALON, MILIEU, PLANTE):
            m.appui("pied_" + sfx, plus(point, d))
    m.un_os("bras_P", EP, CO)
    m.un_os("avant_P", CO, POIGNET, "bras_P")
    m.appui("tronc", (228, 336))            # la fesse, pour la glissade
    m.appui("avant_P", (176, 304))          # le poing qui s'appuie au sol

    # Les mouvements : chaque os suit celui du modèle 3D, vu de profil.
    m.suivre("tronc", ("hanches", "poitrine"), "ecart")
    m.suivre("tete", "tete", "ecart")
    m.suivre("bras_P", "bras.D")
    m.suivre("avant_P", "avant_bras.D")
    m.suivre("bras_L", "bras.G")
    m.suivre("avant_L", "avant_bras.G")
    for sfx, cote in (("P", "D"), ("L", "G")):
        m.suivre("cuisse_" + sfx, "cuisse." + cote)
        m.suivre("tibia_" + sfx, "tibia." + cote)
        m.suivre("pied_" + sfx, "pied." + cote, "semelle", SEMELLE)
    # Au saut, c'est le bras du fond qui se lève : celui de devant passerait devant le visage.
    m.echanges["saut"] = {"bras.D": "bras.G", "bras.G": "bras.D", "avant_bras.D": "avant_bras.G", "avant_bras.G": "avant_bras.D"}
    m.en_plus = en_plus
    m.repos = repos
    return m
