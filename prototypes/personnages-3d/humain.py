"""Base commune des héros bipèdes d'English Quest.

Un personnage crée un `Humain`, appelle ses méthodes pour le corps (tête, torse,
bras, mains, jambes, chaussures, cape, jupe), ajoute ses pièces propres avec le
sculpteur `h.s`, puis `h.assembler()` et `h.animer()`. Les quatre mouvements
(course, saut, glissade, repos) sont les mêmes pour tous : seul le corps change.

Repère : le personnage regarde vers -Y, le haut est +Z, sa gauche est +X.
Les mesures sont en mètres pour une taille de 1,665 m (celle du premier Sam) et suivent `taille`.

Direction artistique : bande dessinée belge. Une tête présente (4,8 têtes de haut), un corps
élancé, un visage rond au petit menton, de grands yeux, un vrai nez rond, des aplats et un trait.
"""
import math
import random

import bpy
import numpy as np
from mathutils import Matrix, Vector

import atelier as A
from atelier import lisse, rx, ry, rz

TAU = 2 * math.pi
ENCRE = "#15132b"


def V(x, y, z):
    return Vector((x, y, z))


class Humain:
    def __init__(self, nom, palette, sortie, taille=1.665, tete=1.0, carrure=1.0, corpulence=1.0, bassin=1.0,
                 jambes=0.59, bras=1.0, cou=1.0, mains=1.0, graine=11, encre=ENCRE, reglages=None,
                 crane=(1.0, 1.0, 1.0), visage=0.84):
        """`palette` : {nom de matière: "#rrggbb"}. Les clés « peau » et « cheveux » servent au visage.
        `sortie` : dossier où ranger les images produites.

        tete : grosseur de la tête (1 = 4,8 têtes de haut ; 0,9 pour un adulte, 1,1 pour un enfant).
        crane : proportions de la tête (largeur, profondeur, hauteur) ; (0.95, 1, 1.05) = visage plus long.
        visage : hauteur du bas du visage par rapport au haut du crâne. 0,84 = grand front et menton court,
        ce qui rend le personnage mignon ; 1 = tête en œuf, plus adulte.
        carrure : largeur des épaules. corpulence : épaisseur du tronc et des membres.
        bassin : largeur des hanches. jambes : hauteur des hanches, en part de la hauteur du menton.
        cou : longueur du cou. bras : longueur des bras.
        reglages : options de matière par nom, par exemple {"bleu": {"trame": 0.1}}.
        """
        self.nom = nom
        self.fichier = nom.lower().replace(" ", "-")
        self.sortie = sortie
        sortie.mkdir(parents=True, exist_ok=True)
        self.haut = None        # sommet à cadrer (chapeau, cheveux) ; par défaut la taille plus 14 cm
        self.large = False      # personnage large (ailes, grande cape) : cadre plus large
        self.palette = dict(palette)
        self.reglages = reglages or {}
        self.encre = encre
        self.k = k = taille / 1.665
        self.taille = taille
        self.corpulence = corpulence
        self.carrure = carrure
        self.bassin = bassin
        self.echelle_mains = mains
        self.s = A.Sculpteur()
        self.images = {}
        self.hasard = random.Random(graine)
        self.os_en_plus = []
        self.chaines = {}
        self.hors_sol = ["cape"]
        self._jupes = {}
        self.allure = {"foulee": 1.0, "penche": 1.0, "bras": 1.0, "ecart_bras": 16.0, "repos": "detendu"}
        self.ligne = [(0, 41), (40, 41), (60, 31), (80, 12), (100, -2), (125, -22), (150, -36), (180, -40)]

        self._taille_fine = 1.0
        self._buste = 0.0
        rt = Vector((0.147 * crane[0], 0.160 * crane[1], 0.175 * crane[2])) * (k * tete)
        menton = taille - 2 * rt.z
        self._bas_visage = visage
        rt.z *= 2 / (1 + visage)            # le haut du crâne grandit, le bas raccourcit d'autant
        z_tete = taille - rt.z
        z_epaule = menton - 0.137 * k * cou
        z_hanche = menton * jambes
        ep = V(0.196 * k * carrure, 0.0, z_epaule)
        co = V(ep.x + 0.044 * k, 0.004 * k, ep.z - 0.193 * k * bras)
        po = V(co.x + 0.030 * k, -0.006 * k, co.z - 0.185 * k * bras)
        ha = V(0.088 * k * bassin, 0.0, z_hanche)
        ge = V(ha.x + 0.004 * k, -0.004 * k, z_hanche * 0.587)
        ch = V(ha.x + 0.007 * k, 0.002 * k, 0.118 * k)
        self.J = {"tete": V(0, 0, z_tete), "RT": rt, "menton": menton, "epaule": ep, "coude": co, "poignet": po,
                  "hanche": ha, "genou": ge, "cheville": ch, "orteil": V(ch.x, -0.170 * k, 0.03 * k)}
        self.R = {"bras": [0.062, 0.060, 0.053, 0.046], "avant_bras": [0.046, 0.050, 0.044, 0.038],
                  "cuisse": [0.088, 0.086, 0.072, 0.058], "tibia": [0.058, 0.064, 0.054, 0.045]}

    # --------------------------------------------------------------- repères
    def zt(self, f):
        """Hauteur dans le tronc : 0 aux hanches, 1 à la ligne des épaules."""
        return self.J["hanche"].z + f * (self.J["epaule"].z - self.J["hanche"].z)

    @staticmethod
    def cote(p, c):
        return Vector((p.x * c, p.y, p.z))

    def rayons(self, membre, facteur=1.0):
        return [r * self.k * self.corpulence * facteur for r in self.R[membre]]

    def rayon_a(self, membre, f):
        """Rayon d'un membre à la fraction f de sa longueur."""
        r = self.rayons(membre)
        return float(np.interp(f * (len(r) - 1), range(len(r)), r))

    def poids_torse(self, co):
        h = 1 - lisse(self.zt(0.16), self.zt(0.46), co.z)
        p = lisse(self.zt(0.46), self.zt(0.81), co.z)
        return {"hanches": h, "colonne": max(0.0, 1 - h - p), "poitrine": p}

    def racine_cheveux(self, lon_abs):
        return float(np.interp(lon_abs, [p[0] for p in self.ligne], [p[1] for p in self.ligne]))

    @staticmethod
    def direction(lon, lat):
        """Direction depuis le centre de la tête : lon 0 = le visage, positif vers la gauche ; lat = hauteur."""
        lo, la = math.radians(lon), math.radians(lat)
        return V(math.sin(lo) * math.cos(la), -math.cos(lo) * math.cos(la), math.sin(la))

    def sur_le_crane(self, d, saillie=0.0):
        """Point de la surface de la tête dans la direction d, décalé de `saillie` mètres vers l'extérieur."""
        q = self._machoire(d.copy())
        rt = self.J["RT"]
        return self.J["tete"] + V(q.x * rt.x, q.y * rt.y, q.z * rt.z) + d * saillie

    def sur_la_tete(self, lon, lat, saillie=0.0):
        """Même chose à partir d'angles en degrés. Rend le point et sa direction."""
        d = self.direction(lon, lat)
        return self.sur_le_crane(d, saillie), d

    # ------------------------------------------------------------------ tête
    def tete(self, peindre, ligne=None, machoire=0.1, menton=0.3, oreilles=True, nez=(0.020, 0.025, 0.020),
             hauteur_nez=-17, toile=(2048, 1024), relief=None):
        """Tête, visage peint, oreilles et nez. `peindre(t)` dessine le visage sur une `A.Toile`
        (degrés : 0 au milieu du visage, positif vers la gauche du personnage ; hauteur 0 aux yeux bas).
        `ligne` : racine des cheveux, liste de (angle depuis l'avant, hauteur en degrés).
        `machoire` : 0 = visage en cœur, joues pleines et menton fin, 1 = mâchoire carrée.
        `menton` : 0 = fuyant, 1 = avancé.
        `nez` : demi-largeur, saillie et demi-hauteur du bout du nez, qui descend en goutte depuis entre les yeux.
        `relief` : modelé du visage (arcades, orbites, pommettes, bouche, menton) ; 1 par défaut pour un visage
        humain, 0 pour une tête lisse (par défaut quand il n'y a pas de nez : animal, créature)."""
        if ligne:
            self.ligne = ligne
        self._machoire_k = (machoire, menton)
        self._relief = (1.0 if nez else 0.0) if relief is None else relief
        t = A.Toile(toile[0], toile[1], self.palette["peau"])
        if "cheveux" in self.palette:
            limite = np.interp(np.abs(t.X), [p[0] for p in self.ligne], [p[1] for p in self.ligne])
            t.remplir(-(t.Y - (limite + 3)), self.palette.get("cheveux_ombre", self.palette["cheveux"]))
        peindre(t)
        image = t.image("Visage de " + self.nom, str(self.sortie / (self.fichier + "-visage.png")))
        self.images["visage"] = image
        tete, rt, k = self.J["tete"], self.J["RT"], self.k
        self.s.boule(tete, rt, "visage", "tete", u=48, v=28, deforme=self._machoire, uv=True, trait=0.011)
        if nez and self._relief:
            # Le nez naît entre les yeux, s'élargit et finit en bout rond un peu retroussé : il se lit de profil.
            w, saillie, hh = (v * k for v in nez)
            haut, dh = self.sur_la_tete(0, hauteur_nez + 16)
            milieu, dm = self.sur_la_tete(0, hauteur_nez + 7)
            bout, d = self.sur_la_tete(0, hauteur_nez)
            self.s.tube([haut - dh * (w * 0.30), milieu + dm * (saillie * 0.34 - w * 0.60),
                         bout + d * (saillie * 0.86 - w * 0.95) + V(0, 0, hh * 0.12)],
                        [(w * 0.40, w * 0.34), (w * 0.72, w * 0.66), (w, min(w, hh) * 0.98)], "peau", "tete", seg=12,
                        lissage=9, avant=(0, -1, 0), trait=0.007)
        elif nez:
            bout, d = self.sur_la_tete(0, hauteur_nez)
            self.s.boule(bout - d * (nez[1] * k * 0.30), Vector(nez) * k, "peau", "tete", u=14, v=9, trait=0.006)
        if oreilles:
            for c in (1, -1):
                self.s.boule(tete + V(c * rt.x * 0.96, rt.y * 0.10, -rt.z * 0.09),
                             V(0.015, 0.026, 0.036) * k, "peau", "tete", u=12, v=8, trait=0.007)

    # Profil du bas du visage : largeur et profondeur selon l'angle sous l'horizontale des yeux.
    _ANGLES = [0, 15, 30, 45, 55, 65, 73, 80, 86, 90]
    _OVALE = [1.0, 0.955, 0.830, 0.655, 0.520, 0.380, 0.265, 0.164, 0.070, 0.0]
    _CARRE = [1.0, 0.975, 0.905, 0.800, 0.715, 0.590, 0.450, 0.305, 0.160, 0.0]
    _DOUX = [1.0, 0.966, 0.866, 0.707, 0.574, 0.423, 0.292, 0.174, 0.070, 0.0]
    _AVANCE = [1.0, 1.000, 0.990, 0.965, 0.940, 0.890, 0.800, 0.620, 0.340, 0.0]
    _NUQUE = [1.0, 0.950, 0.840, 0.680, 0.560, 0.430, 0.320, 0.200, 0.090, 0.0]
    # Visage en cœur : les joues restent pleines jusqu'à la bouche, puis la mâchoire file vers un menton fin.
    _COEUR = [1.0, 0.985, 0.920, 0.765, 0.610, 0.420, 0.280, 0.170, 0.078, 0.0]

    @staticmethod
    def _modele(lon, lat, menton):
        """Relief du visage, en part du rayon, à l'angle `lon` depuis le milieu du visage et à la hauteur `lat`."""
        def bosse(dx, dy, lx, ly):
            return math.exp(-(dx / lx) ** 2 - (dy / ly) ** 2)
        if lon > 110:
            return 0.0
        r = 0.020 * bosse(lon, lat - 16, 44, 6)               # arcades sourcilières
        r -= 0.024 * bosse(lon - 24, lat - 5, 13, 8)          # orbites
        r -= 0.030 * bosse(lon - 70, lat - 6, 15, 11)         # tempes
        r += 0.050 * bosse(lon - 47, lat + 17, 19, 12)        # pommettes
        r += 0.024 * bosse(lon, lat + 29, 21, 9)              # la bouche avance un peu
        r -= 0.016 * bosse(lon, lat + 46, 17, 6)              # creux sous la lèvre
        r += (0.095 + 0.045 * menton) * bosse(lon, lat + 72, 26, 15)      # menton
        return r

    def _machoire(self, p):
        m, c = getattr(self, "_machoire_k", (0.1, 0.3))
        relief = getattr(self, "_relief", 0.0)
        if relief:
            gonfle = 1 + relief * self._modele(abs(math.degrees(math.atan2(p.x, -p.y))),
                                               math.degrees(math.asin(max(-1.0, min(1.0, p.z)))), c)
        if p.z < 0:
            angle = math.degrees(math.asin(min(1.0, -p.z)))
            rond = math.cos(math.radians(angle))
            if rond > 1e-5:
                fin = self._COEUR if relief else self._OVALE
                large = np.interp(angle, self._ANGLES, fin) * (1 - m) + np.interp(angle, self._ANGLES, self._CARRE) * m
                if p.y < 0:
                    profond = np.interp(angle, self._ANGLES, self._DOUX) * (1 - c) + np.interp(angle, self._ANGLES, self._AVANCE) * c
                else:
                    profond = np.interp(angle, self._ANGLES, self._NUQUE)
                p.x *= large / rond
                p.y *= profond / rond
            p.z *= self._bas_visage
        if relief:
            p *= gonfle
        return p

    def cou(self, mat="peau", rayon=0.055):
        k = self.k
        self.s.tube([(0, 0.004 * k, self.zt(1.104)), (0, 0.0, self.J["menton"] + 0.045 * k)],
                    [rayon * k, rayon * 0.96 * k], mat, "cou", seg=14, trait=0.008)

    # --------------------------------------------------------------- cheveux
    def calotte(self, mat="cheveux", gonfle=1.05, finesse=(72, 44), ligne=None):
        """Chevelure de base : elle couvre le crâne au-dessus de la racine des cheveux.
        Avec `ligne` (liste de (angle depuis l'avant, hauteur)) et un `gonfle` plus grand, c'est un bonnet,
        un béret, un casque ou une capuche : la calotte couvre alors tout ce qui dépasse cette ligne."""
        bord = ligne or self.ligne

        def garder(p):
            lon = math.degrees(math.atan2(p.x, -p.y))
            lat = math.degrees(math.asin(max(-1, min(1, p.z))))
            return lat > float(np.interp(abs(lon), [q[0] for q in bord], [q[1] for q in bord]))
        k = self.k
        self.s.boule(self.J["tete"] + V(0, 0.004, 0.004) * k, self.J["RT"] * gonfle + V(0.004, 0.004, 0.004) * k,
                     mat, "tete", u=finesse[0], v=finesse[1], deforme=self._machoire, garder=garder, trait=0.008)

    def chevelure(self, mats=("cheveux",), couronne=(180, 66),
                  couches=((0.60, 1.00, 15, 0.034), (0.30, 0.74, 12, 0.036), (0.03, 0.44, 8, 0.036)),
                  gonflant=0.034, depasse=6, frange=0, balayage=14, ondes=1.0, ampleur=0.012, pointe=0.036,
                  desordre=1.0, devant_libre=0):
        """Chevelure courte à mi-longue, coiffée depuis la couronne. Les mèches sont posées en rangs comme
        des tuiles : chacune naît sous le rang du dessus, suit le crâne, s'en écarte et finit en boucle relevée.

        couronne : (angle, hauteur) du point d'où partent les cheveux (180 = l'arrière).
        couches : (départ, arrivée, nombre de mèches, rayon) ; 0 = la couronne, 1 = le bord des cheveux.
        gonflant : écart au crâne en bout de mèche. depasse : degrés au-delà de la racine ; frange : supplément
        sur le front. balayage : les cheveux tournent de tant de degrés. pointe : taille de la boucle finale.
        devant_libre : demi-angle du front laissé sans mèches, pour y poser une `houppe`."""
        h, k = self.hasard, self.k
        centre = self.direction(*couronne)
        haut = V(0, 0, 1)
        for rang, (depart, arrivee, nombre, rayon) in enumerate(couches):
            for i in range(nombre):
                lon = -180 + 360 * (i + 0.5 * (rang % 2)) / nombre + h.uniform(-7, 7) * desordre
                ecart = abs((lon + 180) % 360 - 180)
                if ecart < devant_libre:
                    continue
                bord = self.racine_cheveux(ecart) - depasse - frange * max(0.0, math.cos(math.radians(lon)))
                but = self.direction(lon + balayage * arrivee, bord)
                debut = centre.slerp(but, max(0.02, depart + h.uniform(-0.04, 0.04) * desordre))
                fin = centre.slerp(but, arrivee * h.uniform(0.93, 1.0))
                sens = fin - debut
                phase, r = h.uniform(0, TAU), rayon * k * h.uniform(0.88, 1.12)
                socle = (0.002 + 0.007 * rang + 0.007 * (i % 2)) * k
                pts = []
                for j in range(6):
                    f = j / 5
                    d = debut.slerp(fin, f)
                    cote = d.cross(sens)
                    cote = cote.normalized() if cote.length > 1e-6 else V(1, 0, 0)
                    pts.append(self.sur_le_crane(d, socle + gonflant * k * f ** 1.3)
                               + cote * (ampleur * k * f * math.sin(TAU * ondes * f + phase)))
                # La pointe s'écarte, remonte, puis revient : c'est la boucle.
                P = pointe * k * h.uniform(0.8, 1.2)
                vire = cote * (h.choice((-1, 1)) * h.uniform(0.5, 1.0) * P)
                monte = haut - fin * haut.dot(fin)          # vers le haut, le long du crâne : nul au sommet
                ecarte = 0.30 + 0.60 * (1 - max(0.0, fin.z))  # les mèches du dessus se dressent moins
                pts.append(pts[-1] + fin * (P * ecarte) + monte * (P * 0.55) + vire * 0.45)
                pts.append(pts[-1] + monte * (P * 0.55) - fin * (P * 0.22) + vire * 0.75)
                self.s.tube(pts, [r * 0.55, r * 0.9, r, r * 0.96, r * 0.86, r * 0.72, r * 0.54, r * 0.34],
                            h.choice(mats), "tete", seg=9, lissage=15, calotte=4, trait=0.008)

    def houppe(self, mats=("cheveux",), angles=(-44, -27, -10, 8, 26, 43), hauteur=0.060, rayon=0.034, recul=34,
               couche=1.0, sens=1):
        """Cheveux du front relevés puis rabattus en arrière : chaque mèche part de la racine des cheveux,
        monte, et retombe vers la couronne en finissant par une boucle. `hauteur` : volume au-dessus du front."""
        h, k = self.hasard, self.k
        for lon in angles:
            lon += h.uniform(-3, 3)
            lat0 = self.racine_cheveux(abs(lon)) + 1
            r = rayon * k * h.uniform(0.9, 1.1)
            H = hauteur * k * h.uniform(0.85, 1.1) * couche
            vire = sens * h.uniform(4, 12)
            pts = [self.sur_le_crane(self.direction(lon, lat0 - 3), -0.004 * k),
                   self.sur_le_crane(self.direction(lon, lat0 + 4), H * 0.55) + V(0, -0.012 * k, 0),
                   self.sur_le_crane(self.direction(lon + vire * 0.5, lat0 + recul * 0.42), H),
                   self.sur_le_crane(self.direction(lon + vire, lat0 + recul * 0.80), H * 0.86),
                   self.sur_le_crane(self.direction(lon + vire * 1.4, lat0 + recul), H * 0.52)]
            pts.append(pts[-1] + V(sens * 0.012 * k, 0.016 * k, 0.026 * k))
            self.s.tube(pts, [r * 0.82, r, r * 0.98, r * 0.82, r * 0.5, 0.006 * k], h.choice(mats), "tete", seg=10,
                        lissage=12, calotte=3, trait=0.007)

    def meche(self, lon, lat, longueur, rayon, mat="cheveux", elan=(0.0, 0.3, 0.5), boucle=0.5, sens=1,
              retour=0.0, seg=10, os="tete"):
        """Une mèche plantée sur le crâne. `elan` : direction ajoutée à la normale (x vers la gauche,
        y vers l'arrière, z vers le haut). `boucle` : part de la longueur qui part de côté ;
        `retour` : la pointe revient vers la tête, ce qui dessine une boucle."""
        base, d = self.sur_la_tete(lon, lat)
        g = (d + Vector(elan)).normalized()
        tg = d.cross(V(0, 0, 1))
        tg = (tg.normalized() if tg.length > 1e-3 else V(1, 0, 0)) * sens
        L, r = longueur * self.k, rayon * self.k
        pts = [base - d * 0.02 * self.k, base + g * (L * 0.30),
               base + g * (L * 0.62) + tg * (L * boucle * 0.24),
               base + g * (L * 0.88) + tg * (L * boucle * 0.60),
               base + g * L + tg * (L * boucle) - d * (L * retour)]
        return self.s.tube(pts, [r * 0.85, r, r * 0.74, r * 0.40, 0.007 * self.k], mat, os, seg=seg, lissage=7,
                           calotte=3, trait=0.007)

    def meches(self, rangs, longueur=(0.085, 0.115), rayon=(0.040, 0.052), elan=(0.0, 0.3, 0.5), boucle=(0.4, 0.6),
               mats=("cheveux",), retour=0.0, avant=0.55, desordre=0.2):
        """Chevelure en mèches : `rangs` est une liste de (hauteur en degrés, nombre de mèches).
        `avant` : les mèches du front partent d'autant vers l'avant. `mats` : matières tirées au sort."""
        h = self.hasard
        for lat, nombre in rangs:
            for i in range(nombre):
                lon = -180 + 360 * (i + 0.5 * ((lat // 2) % 2)) / nombre + h.uniform(-9, 9)
                if lat < self.racine_cheveux(abs((lon + 180) % 360 - 180)) - 3:
                    continue
                devant = max(0.0, math.cos(math.radians(lon))) * math.cos(math.radians(lat))
                haut = lisse(-20, 60, lat)
                e = (elan[0] + h.uniform(-desordre, desordre), elan[1] - avant * devant + h.uniform(-desordre, desordre),
                     elan[2] + h.uniform(-desordre / 2, desordre))
                self.meche(lon, lat + h.uniform(-5, 5), h.uniform(*longueur) * (0.75 + 0.5 * haut),
                           h.uniform(*rayon) * (0.8 + 0.3 * haut), mat=h.choice(mats), elan=e,
                           boucle=h.uniform(*boucle), sens=h.choice((-1, 1)), retour=retour)

    def boucles(self, rangs, rayon=(0.030, 0.042), saillie=0.012, mats=("cheveux",), aplati=0.85):
        """Chevelure frisée ou crépue : des boules serrées posées sur le crâne."""
        h = self.hasard
        for lat, nombre in rangs:
            for i in range(nombre):
                lon = -180 + 360 * (i + 0.5 * ((lat // 2) % 2)) / nombre + h.uniform(-6, 6)
                if lat < self.racine_cheveux(abs((lon + 180) % 360 - 180)) - 2:
                    continue
                r = h.uniform(*rayon) * self.k
                p, d = self.sur_la_tete(lon, lat + h.uniform(-4, 4), saillie * self.k)
                self.s.boule(p, (r, r, r * aplati), h.choice(mats), "tete", u=10, v=7, trait=0.006)

    def _trajet(self, depart, longueur, chute, vers=(0, 0.15, -1), n=4):
        """Ligne qui part du crâne en `depart` (angle, hauteur), s'en écarte puis s'incline vers `vers`."""
        base, d = self.sur_la_tete(*depart)
        fin = Vector(vers).normalized()
        pts = [base - d * 0.012 * self.k]
        for i in range(1, n + 1):
            sens = d.slerp(fin, min(1.0, (i / n) ** 0.7 * chute))
            pts.append(pts[-1] + sens * (longueur * self.k / n))
        return pts, d

    def queue_de_cheval(self, mat="cheveux", depart=(180, 42), longueur=0.34, rayon=0.060, chute=0.8,
                        vers=(0, 0.15, -1), elastique=None, meches=5, nom="queue"):
        """Queue de cheval portée par quatre os : elle part du crâne en `depart` (angle, hauteur),
        s'écarte vers l'arrière puis retombe. `chute` : 0 = toute droite, 1 = elle finit dans le sens `vers`."""
        k, h = self.k, self.hasard
        pts, d = self._trajet(depart, longueur, chute, vers)
        poids = self.chaine(nom, pts, "tete", genre="pendant")
        r = rayon * k
        self.s.tube(pts, [r * 0.55, r, r * 0.92, r * 0.66, r * 0.20], mat, poids, seg=12, lissage=10, calotte=3,
                    trait=0.008)
        axe = (pts[-1] - pts[0]).normalized()
        travers = V(1, 0, 0)
        autre = axe.cross(travers).normalized()
        for i in range(meches):
            a = TAU * i / meches + h.uniform(-0.3, 0.3)
            ecart = (travers * math.cos(a) + autre * math.sin(a)) * (r * 0.55)
            ligne = [pts[j] + ecart * w for j, w in enumerate((0.3, 0.8, 1.0, 0.95, 0.7))]
            ligne.append(ligne[-1] + (pts[-1] - pts[-2]).normalized() * (0.05 * k * h.uniform(0.5, 1.2)) + ecart * 0.5)
            self.s.tube(ligne, [r * 0.30, r * 0.50, r * 0.50, r * 0.40, r * 0.26, 0.006 * k], mat, poids, seg=8,
                        lissage=8, calotte=3, trait=0.007)
        if elastique:
            self.s.anneau(pts[0] + d * 0.034 * k, d, r * 0.62, (0.011 * k, 0.012 * k), elastique, "tete")
        return pts

    def tresse(self, mat="cheveux", depart=(150, -10), longueur=0.36, rayon=0.034, chute=1.0, vers=(0, -0.1, -1),
               nom="tresse", lien=None):
        """Tresse portée par quatre os : un chapelet de nœuds qui alternent d'un côté et de l'autre."""
        k = self.k
        pts, d = self._trajet(depart, longueur, chute, vers)
        poids = self.chaine(nom, pts, "tete", genre="pendant")
        ligne = A.catmull(pts, 11)
        r = rayon * k
        travers = V(1, 0, 0)
        for i, p in enumerate(ligne[1:-1]):
            f = i / max(1, len(ligne) - 3)
            g = r * (1.0 - 0.35 * f)
            self.s.boule(p + travers * ((-1) ** i) * g * 0.32, (g, g * 0.92, g * 0.80), mat, poids, u=10, v=7,
                         trait=0.006)
        if lien:
            self.s.anneau(ligne[-3], ligne[-1] - ligne[-3], r * 0.62, (0.008 * k, 0.012 * k), lien, poids)
        self.s.boule(ligne[-1], (r * 0.5, r * 0.5, r * 0.8), mat, poids, u=10, v=7, trait=0.006)
        return pts

    # ----------------------------------------------------------- accessoires
    def bandeau(self, mat, lat=30, hauteur=0.016, epaisseur=0.008, saillie=0.006, incline=0.0):
        """Bandeau ou sangle autour de la tête, à la hauteur `lat` (degrés). `saillie` : écart aux cheveux.
        `incline` : degrés ; positif, il remonte vers l'arrière."""
        k, rt, la, inc = self.k, self.J["RT"], math.radians(lat), math.radians(incline)
        centre = self.J["tete"] + V(0, 0, rt.z * math.sin(la))
        rayons = ((rt.x * 1.05 + 0.004 * k) * math.cos(la) + saillie * k, (rt.y * 1.05 + 0.004 * k) * math.cos(la) + saillie * k)
        self.s.anneau(centre, (0, -math.sin(inc), math.cos(inc)), rayons, (epaisseur * k, hauteur * k), mat, "tete",
                      trait=0.006, seg=8, tours=32)

    def lunettes(self, mat, x=24, y=10, rayon=0.031, section=0.0045, saillie=0.010, branches=True):
        """Lunettes rondes devant les yeux. `x`, `y` : place des yeux en degrés, comme sur le visage peint."""
        k, rt, tete = self.k, self.J["RT"], self.J["tete"]
        e = section * k
        centres = []
        for c in (1, -1):
            p, d = self.sur_la_tete(c * x, y, saillie * k)
            self.s.anneau(p, d, rayon * k, (e, e), mat, "tete", trait=0.004, seg=6, tours=20)
            centres.append(p)
        g, dr = centres
        milieu = (g + dr) / 2 + V(0, -0.012 * k, 0.006 * k)
        self.s.tube([g + V(-rayon * k * 0.9, -0.004 * k, 0.004 * k), milieu, dr + V(rayon * k * 0.9, -0.004 * k, 0.004 * k)],
                    [e] * 3, mat, "tete", seg=6, lissage=5, trait=0.004)
        if branches:
            for c, p in ((1, g), (-1, dr)):
                self.s.tube([p + V(c * rayon * k * 0.95, 0.004 * k, 0), tete + V(c * rt.x * 1.0, rt.y * 0.06, p.z - tete.z)],
                            [e, e], mat, "tete", seg=6, trait=0.004)

    def echarpe(self, mat, pans=1, longueur=0.42, largeur=0.042, tour=(0.088, 0.080), section=(0.028, 0.032), cote=1,
                nom="echarpe"):
        """Écharpe ou foulard : un tour de cou et un ou deux pans qui flottent dans le dos, portés par quatre os."""
        k = self.k
        z = self.zt(1.20)
        self.s.anneau((0, 0.008 * k, z), (0, -0.25, 1), (tour[0] * k, tour[1] * k), (section[0] * k, section[1] * k), mat,
                      "poitrine", trait=0.009, seg=12, tours=28)
        for i in range(pans):
            c = cote * (1 if i == 0 else -1)
            L = longueur * k * (1.0 if i == 0 else 0.78)
            x0, y0 = c * 0.050 * k, (tour[1] + 0.020 + 0.016 * i) * k
            pts = [V(x0 + c * 0.05 * k * j / 4, y0 + 0.05 * k * j / 4, z - L * j / 4) for j in range(5)]
            poids = self.chaine(nom + ("" if i == 0 else "b"), pts, "poitrine", genre="pendant")

            def surface(sg, t, x0=x0, y0=y0, c=c, L=L):
                demi = largeur * k * (0.75 + 0.45 * t)
                return V(x0 + sg * demi + c * 0.05 * k * t, y0 + 0.05 * k * t + 0.010 * k * math.cos(sg * math.pi) * t,
                         z - L * t - 0.012 * k * sg * t)
            self.s.etoffe(surface, 6, 12, 0.012 * k, mat, poids, trait=0.008)

    def veste(self, mat, haut=1.15, bas=0.34, ouverture=(22, 9), aise=0.012, epaisseur=0.012, evase=0.0):
        """Veste, gilet ou blouson : un tissu qui enveloppe le tronc depuis le dos jusqu'aux deux bords de devant.
        `ouverture` : demi-angles laissés ouverts devant, en haut et en bas, en degrés (0 : fermée).
        `haut`, `bas` : fractions du tronc (1,15 = au ras du cou).
        `evase` : élargissement vers le bas, en mètres. Les manches sont les bras, à habiller de la même matière."""
        k = self.k
        ouvert = ouverture if isinstance(ouverture, (tuple, list)) else (ouverture, ouverture)

        def surface(sg, t):
            f = haut + (bas - haut) * t
            a, b = self.largeur_torse(f)
            plus = (aise + evase * t) * k
            ang = math.radians(sg * (180 - (ouvert[0] + (ouvert[1] - ouvert[0]) * t)))
            return V((a + plus) * math.sin(ang), (b + plus) * math.cos(ang), self.zt(f))
        self.s.etoffe(surface, 28, 14, epaisseur * k, mat, self.poids_torse, trait=0.009)

    # ----------------------------------------------------------------- tronc
    def torse(self, mat, buste=0.0, taille_fine=1.0, ventre=1.0, anneaux=None, haut=1.208, bas=None, coupe=0.31):
        """Tronc d'un seul tenant, de l'entrejambe au col. `buste` : poitrine bombée (0 à 1).
        `bas` : matière du pantalon ou de la jupe, sous la fraction `coupe` du tronc (la taille, vers 0,31).
        `anneaux` remplace le profil : liste de (fraction du tronc, demi-largeur, demi-profondeur, avancée)."""
        k, c, ca, ba = self.k, self.corpulence, self.carrure, self.bassin
        self._taille_fine = tf = taille_fine
        self._buste = buste
        profil = anneaux or [
            (-0.149, 0.078, 0.072, 0.000), (-0.037, 0.142 * ba, 0.104 * c, 0.002), (0.136, 0.150 * ba, 0.108 * c, 0.004),
            (0.285, 0.128 * c * tf, 0.093 * c * ventre, 0.000), (0.409, 0.116 * c * tf, 0.086 * c * ventre, -0.002),
            (0.558, 0.136 * c, 0.097 * c, -0.006 - 0.004 * buste),
            (0.732, 0.176 * ca, 0.115 * c + 0.012 * buste, -0.013 - 0.016 * buste),
            (0.906, 0.196 * ca, 0.120 * c + 0.006 * buste, -0.013 - 0.008 * buste),
            (1.042, 0.190 * ca, 0.106 * c, -0.006),
            (1.130, 0.150 * (0.5 + 0.5 * ca), 0.088, 0.000), (1.185, 0.104, 0.076, 0.002),
            (haut, 0.072, 0.066, 0.003)]
        verts, faces = self.s.tube([(0, y * k, self.zt(f)) for f, a, b, y in profil],
                                   [(a * k, b * k) for f, a, b, y in profil],
                                   mat, self.poids_torse, seg=28, lissage=24, fin="plat", trait=0.011)
        if bas:
            m, z = self.s._mat(bas), self.zt(coupe)
            for face in faces:
                if face.calc_center_median().z < z:
                    face.material_index = m

    def ceinture(self, mat, f=0.31, hauteur=0.028, epaisseur=0.013, boucle=None, mat_boucle=None):
        """Ceinture à la fraction `f` du tronc. `boucle` : (demi-largeur, demi-hauteur) d'une boucle carrée."""
        k, c = self.k, self.corpulence
        a, b = self.largeur_torse(f)
        z = self.zt(f)
        self.s.tube([(a * 1.07 * math.cos(t), b * 1.08 * math.sin(t), z) for t in (TAU * i / 32 for i in range(32))],
                    [(epaisseur * k, hauteur * k)] * 32, mat, self.poids_torse, seg=10, ferme=True, avant=(0, 0, 1),
                    trait=0.008)
        if boucle:
            lx, lz = boucle[0] * k, boucle[1] * k
            y = -b * 1.08 - epaisseur * k
            coins = [(-lx, -lz), (0, -lz), (lx, -lz), (lx, 0), (lx, lz), (0, lz), (-lx, lz), (-lx, 0)]
            self.s.tube([(x, y, z + dz) for x, dz in coins], [0.010 * k] * 8, mat_boucle or mat, self.poids_torse,
                        seg=8, ferme=True, avant=(0, -1, 0), trait=0.007)
            self.s.boite((0, y + 0.004 * k, z), (lx, 0.006 * k, lz), mat_boucle or mat, self.poids_torse, arrondi=6,
                         trait=0.0)

    def largeur_torse(self, f):
        """Demi-largeur et demi-profondeur approximatives du tronc à la fraction f."""
        k, c, ca, ba = self.k, self.corpulence, self.carrure, self.bassin
        tf = self._taille_fine
        fs = [-0.037, 0.136, 0.285, 0.409, 0.558, 0.732, 0.906, 1.042, 1.130, 1.185, 1.208]
        a = [0.142 * ba, 0.150 * ba, 0.128 * c * tf, 0.116 * c * tf, 0.136 * c, 0.176 * ca, 0.196 * ca, 0.190 * ca,
             0.150 * (0.5 + 0.5 * ca), 0.104, 0.072]
        bu = self._buste
        b = [0.104 * c, 0.108 * c, 0.093 * c, 0.086 * c, 0.097 * c + 0.004 * bu, 0.115 * c + 0.028 * bu,
             0.120 * c + 0.014 * bu, 0.106 * c, 0.088, 0.076, 0.066]
        return float(np.interp(f, fs, a)) * k, float(np.interp(f, fs, b)) * k

    # ------------------------------------------------------------------ bras
    def bras(self, haut, bas=None, epaule=None, facteur=1.0):
        """Bras : `haut` habille l'épaule et le bras, `bas` l'avant-bras (par défaut la même matière ;
        « peau » pour des manches courtes)."""
        bas = bas or haut
        for c, sfx in ((1, "G"), (-1, "D")):
            ep, co, po = (self.cote(self.J[n], c) for n in ("epaule", "coude", "poignet"))
            r = 0.064 * self.k * self.corpulence * facteur
            self.s.boule(ep, (r, r, r), epaule or haut, "bras." + sfx, u=16, v=10, trait=0.010)
            self.s.tube([ep, co], self.rayons("bras", facteur), haut, "bras." + sfx, seg=14, lissage=8, trait=0.010)
            self.s.tube([co, po], self.rayons("avant_bras", facteur), bas, "avant_bras." + sfx, seg=14, lissage=8,
                        trait=0.010)

    def repere_main(self, c):
        """Axes de la main : a vers le bout des doigts, e vers le dos de la main, f vers le pouce (l'avant)."""
        co, po = self.cote(self.J["coude"], c), self.cote(self.J["poignet"], c)
        a = (po - co).normalized()
        e = V(c, 0, 0)
        e = (e - a * e.dot(a)).normalized()
        f = a.cross(e) * c
        return po, a, e, f

    def mains(self, mat="peau", pose="poing", taille=None):
        """Mains à quatre doigts et un pouce. pose : « poing » ou « ouverte »."""
        g = self.k * self.echelle_mains * (taille or 1.0)
        for c, sfx in ((1, "G"), (-1, "D")):
            po, a, e, f = self.repere_main(c)
            os = "main." + sfx
            rot = Matrix((e, f, a)).transposed()
            self.s.boite(po + a * 0.044 * g, (0.026 * g, 0.040 * g, 0.046 * g), mat, os, arrondi=2.8, rot=rot,
                         trait=0.009)
            if pose == "poing":
                doigt = [(0.066, 0.012), (0.098, 0.014), (0.112, -0.006), (0.098, -0.026), (0.074, -0.028)]
                pouce = [(0.030, 0.036, -0.004), (0.058, 0.052, -0.010), (0.084, 0.040, -0.026), (0.092, 0.018, -0.034)]
            else:
                doigt = [(0.074, 0.006), (0.112, 0.004), (0.142, -0.006), (0.164, -0.020)]
                pouce = [(0.030, 0.034, -0.002), (0.058, 0.060, -0.006), (0.086, 0.074, -0.010)]
            for i, df in enumerate((0.030, 0.010, -0.010, -0.030)):
                court = 1.0 if i in (1, 2) else (0.94 if i == 0 else 0.86)
                self.s.tube([po + a * (da * court * g) + e * (de * g) + f * (df * g) for da, de in doigt],
                            [0.0125 * g * (1.0 if i < 3 else 0.9)] * len(doigt), mat, os, seg=8, lissage=7, calotte=3,
                            trait=0.006)
            self.s.tube([po + a * (da * g) + f * (df * g) + e * (de * g) for da, df, de in pouce],
                        [0.0140 * g, 0.0135 * g, 0.0125 * g, 0.0110 * g][:len(pouce)], mat, os, seg=8, lissage=6,
                        calotte=3, trait=0.006)

    def gants(self, mat, depart=0.50, evase=1.22, bourrelet=True, pose="poing", taille=1.08):
        """Gants à crispin : ils couvrent l'avant-bras à partir de la fraction `depart` et s'évasent."""
        for c, sfx in ((1, "G"), (-1, "D")):
            co, po = self.cote(self.J["coude"], c), self.cote(self.J["poignet"], c)
            a = (po - co).normalized()
            haut = co + (po - co) * depart
            r0 = self.rayon_a("avant_bras", depart)
            r1 = self.rayon_a("avant_bras", 1.0)
            self.s.tube([haut, haut + (po - haut) * 0.4, po + a * 0.012 * self.k],
                        [r0 * evase, r0 * 1.06 + 0.004 * self.k, r1 + 0.007 * self.k], mat, "avant_bras." + sfx, seg=14,
                        lissage=6, debut="plat", trait=0.009)
            if bourrelet:
                self.s.anneau(haut, a, r0 * evase, (0.008 * self.k, 0.012 * self.k), mat, "avant_bras." + sfx)
        self.mains(mat, pose, taille)

    # ---------------------------------------------------------------- jambes
    def jambes(self, haut, bas=None, facteur=1.0):
        """Jambes : `haut` pour la cuisse, `bas` pour le mollet (par défaut la même matière)."""
        bas = bas or haut
        for c, sfx in ((1, "G"), (-1, "D")):
            ha, ge, ch = (self.cote(self.J[n], c) for n in ("hanche", "genou", "cheville"))
            self.s.tube([ha, ge], self.rayons("cuisse", facteur), haut, "cuisse." + sfx, seg=16, lissage=9, trait=0.010)
            self.s.tube([ge, ch], self.rayons("tibia", facteur), bas, "tibia." + sfx, seg=14, lissage=8, trait=0.010)

    def pieds(self, mat, semelle=None, longueur=0.244, largeur=0.058, hauteur=0.048, talon=0.0):
        """Pieds chaussés : un chausson arrondi et sa semelle."""
        k = self.k
        for c, sfx in ((1, "G"), (-1, "D")):
            ch = self.cote(self.J["cheville"], c)
            y = ch.y - longueur * k * 0.5 + 0.065 * k
            self.s.boite((ch.x, y, (0.004 + hauteur) * k), (largeur * k, longueur * k / 2, hauteur * k), mat,
                         "pied." + sfx, arrondi=3.0, trait=0.009)
            if semelle:
                self.s.boite((ch.x, y, 0.014 * k), ((largeur + 0.004) * k, (longueur / 2 + 0.005) * k, 0.016 * k),
                             semelle, "pied." + sfx, arrondi=5.0, trait=0.008)
                if talon:
                    self.s.boite((ch.x, ch.y + 0.045 * k, 0.014 * k), ((largeur + 0.002) * k, 0.045 * k, (0.016 + talon) * k),
                                 semelle, "pied." + sfx, arrondi=5.0, trait=0.008)

    def bottes(self, mat, hauteur=0.29, semelle=None, revers=True, ampleur=1.0, longueur=0.244):
        """Bottes : la tige monte jusqu'à `hauteur` mètres (pour 1,74 m) et finit par un revers."""
        k = self.k
        for c, sfx in ((1, "G"), (-1, "D")):
            ge, ch = self.cote(self.J["genou"], c), self.cote(self.J["cheville"], c)
            f = (ge.z - hauteur * k) / (ge.z - ch.z)
            haut = ge + (ch - ge) * f
            r0 = (self.rayon_a("tibia", f) + 0.011 * k) * ampleur
            r1 = (self.rayon_a("tibia", 1.0) + 0.016 * k) * ampleur
            self.s.tube([haut, haut + (ch - haut) * 0.45, ch - V(0, 0, 0.02 * k)], [r0, (r0 + r1) / 2, r1], mat,
                        "tibia." + sfx, seg=14, lissage=6, debut="plat", trait=0.009)
            if revers:
                self.s.anneau(haut, ge - ch, r0, (0.011 * k, 0.019 * k), mat, "tibia." + sfx)
        self.pieds(mat, semelle, longueur=longueur)

    # ------------------------------------------------------- pièces souples
    def chaine(self, nom, points, parent, genre="pendant", au_sol=False):
        """Ajoute une chaîne d'os souples (queue de cheval, tresse, écharpe, queue d'animal) et rend la
        fonction de poids à donner aux pièces qu'elle porte. genre : « cape », « pendant » ou « queue »."""
        P = [Vector(p) for p in points]
        noms = ["%s%d" % (nom, i + 1) for i in range(len(P) - 1)]
        for i, n in enumerate(noms):
            self.os_en_plus.append((n, P[i], P[i + 1], noms[i - 1] if i else parent))
        self.chaines[nom] = {"os": noms, "genre": genre}
        if not au_sol and nom not in self.hors_sol:
            self.hors_sol.append(nom)
        return A.poids_chaine(P, noms)

    def cape(self, mat, largeur=(0.165, 0.295), longueur=0.80, attache=None, recul=(0.094, 0.180), epaisseur=0.012,
             plis=2.5):
        """Cape dans le dos, portée par quatre os. `largeur` : demi-largeurs en haut et en bas."""
        k = self.k
        z0 = attache if attache is not None else self.zt(1.18)
        pts = [V(0, (recul[0] + (recul[1] - recul[0]) * (i / 4) ** 0.8) * k, z0 - longueur * k * i / 4) for i in range(5)]
        poids = self.chaine("cape", pts, "poitrine", genre="cape")

        def surface(sg, t):
            demi = (largeur[0] + (largeur[1] - largeur[0]) * t) * k
            pli = 0.022 * k * math.cos(sg * math.pi * plis) * t
            y = (recul[0] + (recul[1] - recul[0]) * t ** 0.8) * k + pli - 0.03 * k * sg * sg * (1 - t)
            z = z0 - longueur * k * t + 0.04 * k * math.cos(sg * math.pi * 1.5) * t * t - 0.02 * k * sg * sg * (1 - t)
            return V(sg * demi, y, z)
        self.s.etoffe(surface, 12, 16, epaisseur * k, mat, poids, trait=0.009)

    def jupe(self, mat, haut=0.30, bas=0.55, rayons_haut=None, rayons_bas=(0.26, 0.24), plis=10, creux=0.012,
             seg=40, anneaux=10, trait=0.009, nom="jupe"):
        """Jupe, robe, tunique ou pan de manteau fermé. `haut` : fraction du tronc où elle commence ;
        `bas` : hauteur du bord au-dessus du sol, en mètres (pour 1,665 m) ; `rayons_bas` : demi-largeur et
        demi-profondeur du bord. Quatre os la portent : les deux de devant suivent la jambe qui avance, les
        deux de derrière la jambe qui recule, si bien que les jambes ne la traversent pas en courant."""
        k, J = self.k, self.J
        z0, z1 = self.zt(haut), bas * k
        zh, zg = J["hanche"].z, J["genou"].z
        a0, b0 = rayons_haut or tuple(x * 1.04 for x in self.largeur_torse(haut))
        if rayons_haut:
            a0, b0 = a0 * k, b0 * k
        a1, b1 = rayons_bas[0] * k, rayons_bas[1] * k
        if nom not in self._jupes:
            self._jupes[nom] = z1 < zg - 0.05 * k
            self.hors_sol.append(nom)
            for c, sfx in ((1, "G"), (-1, "D")):
                tete = V(c * J["hanche"].x, 0, zh)
                for pre in ("A", "R"):
                    self.os_en_plus.append(("%s.%s%s" % (nom, pre, sfx), tete, tete - V(0, 0, 0.30 * k), "hanches"))
        secteurs = ((".AG", 45), (".AD", -45), (".RG", 135), (".RD", -135))

        def poids(co):
            libre = lisse(0.0, 1.0, (zh + 0.02 * k - co.z) / (0.12 * k))
            w = {n: v * (1 - libre) for n, v in self.poids_torse(co).items()}
            angle = math.atan2(co.x, -co.y)
            for suffixe, centre in secteurs:
                w[nom + suffixe] = libre * max(0.0, math.cos(angle - math.radians(centre))) ** 2
            return w

        def gabarit(z):
            """Demi-largeur et demi-profondeur du corps à la hauteur z : la jupe passe toujours autour."""
            ea, eb = self.largeur_torse((z - zh) / (J["epaule"].z - zh)) if z > zh - 0.03 * k else (0.0, 0.0)
            if z < zh + 0.06 * k:
                u = (zh - z) / (zh - zg)
                r = self.rayon_a("cuisse", min(1.0, max(0.0, u))) if u <= 1 else self.rayon_a("tibia", min(1.0, u - 1))
                ea, eb = max(ea, J["hanche"].x + r), max(eb, r)
            return ea + 0.014 * k, eb + 0.014 * k
        bm = self.s.bm
        rangs = []
        for j in range(anneaux + 1):
            t = j / anneaux
            e = t ** 0.85
            z = z0 + (z1 - z0) * t
            ga, gb = gabarit(z)
            a, b = max(a0 + (a1 - a0) * e, ga), max(b0 + (b1 - b0) * e, gb)
            rang = []
            for i in range(seg):
                th = TAU * i / seg
                onde = 1 - creux * k * t * (0.5 + 0.5 * math.cos(th * plis)) / max(a, 1e-6)
                rang.append(bm.verts.new((a * onde * math.cos(th), b * onde * math.sin(th) + 0.01 * k * t, z)))
            rangs.append(rang)
        faces = []
        for r0, r1 in zip(rangs[:-1], rangs[1:]):
            for i in range(seg):
                j = (i + 1) % seg
                faces.append(bm.faces.new([r0[i], r0[j], r1[j], r1[i]]))
        return self.s._finir([v for r in rangs for v in r], faces, mat, poids, trait)

    def _suivre_jupes(self, pose):
        """Complète une pose : chaque jupe s'ouvre devant la jambe qui avance et derrière celle qui recule."""
        J = self.J
        for nom, longue in self._jupes.items():
            for c, sfx in ((1, "G"), (-1, "D")):
                cuisse, tibia = pose.get("cuisse." + sfx), pose.get("tibia." + sfx)
                cuisse = Matrix.Identity(3) if cuisse is None else cuisse
                tibia = Matrix.Identity(3) if tibia is None else tibia
                ha, ge, ch = (self.cote(J[n], c) for n in ("hanche", "genou", "cheville"))
                genou = cuisse @ (ge - ha)
                pied = genou + cuisse @ tibia @ (ch - ge)
                vers_avant = math.degrees(math.atan2(-genou.y, -genou.z))
                ecart = max(0.0, math.degrees(math.atan2(c * genou.x, -genou.z)))
                avant, arriere = max(0.0, vers_avant), max(0.0, -vers_avant)
                if longue:
                    a = math.degrees(math.atan2(-pied.y, -pied.z))
                    avant, arriere = max(avant, a), max(arriere, -a)
                # Le tissu de derrière ne reste pas à plus de 25 degrés de la jambe qui avance (assis, il la suit).
                derriere = arriere * 0.9 if arriere > 0 else -max(0.0, avant - 25.0)
                pose[nom + ".A" + sfx] = rx(-avant * 0.9) @ ry(-c * ecart * 0.8)
                pose[nom + ".R" + sfx] = rx(derriere) @ ry(-c * ecart * 0.8)
        return pose

    # ------------------------------------------------------------ assemblage
    def matieres(self):
        mats = {}
        for nom in self.s.matieres:
            options = dict(self.reglages.get(nom, {}))
            if nom in self.images:
                mats[nom] = A.matiere_aplat(nom.capitalize(), image=self.images[nom], **options)
            else:
                mats[nom] = A.matiere_aplat(nom.capitalize(), self.palette[nom], **options)
        return mats

    def os_du_squelette(self):
        """Les os du personnage : (nom, tête, queue, parent). Les mêmes noms pour tous les héros."""
        J, k = self.J, self.k
        os = [("racine", (0, 0, 0), (0, 0, 0.20 * k), None),
              ("hanches", (0, 0, self.zt(0.06)), (0, 0, self.zt(0.31)), "racine"),
              ("colonne", (0, 0, self.zt(0.31)), (0, 0, self.zt(0.66)), "hanches"),
              ("poitrine", (0, 0, self.zt(0.66)), (0, 0, self.zt(1.15)), "colonne"),
              ("cou", (0, 0, self.zt(1.15)), (0, 0, J["menton"] + 0.01 * k), "poitrine"),
              ("tete", (0, 0, J["menton"] + 0.01 * k), (0, 0, self.taille), "cou")]
        for c, sfx in ((1, "G"), (-1, "D")):
            ep, co, po, ha, ge, ch, orteil = (self.cote(J[n], c) for n in
                                              ("epaule", "coude", "poignet", "hanche", "genou", "cheville", "orteil"))
            os += [("bras." + sfx, ep, co, "poitrine"), ("avant_bras." + sfx, co, po, "bras." + sfx),
                   ("main." + sfx, po, po + (po - co).normalized() * 0.11 * k, "avant_bras." + sfx),
                   ("cuisse." + sfx, ha, ge, "hanches"), ("tibia." + sfx, ge, ch, "cuisse." + sfx),
                   ("pied." + sfx, ch, orteil, "tibia." + sfx)]
        return os + self.os_en_plus

    def assembler(self):
        """Fabrique le maillage, le squelette et le contour encré."""
        self.corps = self.s.objet(self.nom, self.matieres())
        self.arm = A.squelette(self.nom + " · squelette", self.os_du_squelette())
        A.attacher(self.corps, self.arm)
        self.coque = A.contour(self.corps, A.matiere_trait(self.encre))
        A.attacher(self.coque, self.arm)
        ecartes = {g.index for g in self.corps.vertex_groups if any(g.name.startswith(p) for p in self.hors_sol)}
        self.masques = {self.corps.name: np.array([not any(g.group in ecartes and g.weight > 0.5 for g in v.groups)
                                                   for v in self.corps.data.vertices])}
        return self

    def triangles(self):
        return sum(len(p.vertices) - 2 for p in self.corps.data.polygons)

    # ------------------------------------------------------------ mouvements
    def animer(self, mouvements=None):
        """Enregistre les mouvements. Par défaut : course, saut, glissade et repos."""
        self.actions = {}
        for nom, images, fonction in (mouvements or MOUVEMENTS):
            self.actions[nom] = (images,) + A.cuire(self.arm, "%s · %s" % (self.nom, nom), images,
                                                    lambda i, n, f=fonction: self._suivre_jupes(f(self, i, n)),
                                                    au_sol=[self.corps],
                                                    masques=self.masques, boucle=nom != "saut",
                                                    douceur=2 if nom != "saut" else None)
        return self.actions


# ----------------------------------------------------------------- mouvements

CUISSE = [36, 12, -12, -40, -30, 20, 62, 54]     # vers l'avant, en degrés
PLI_GENOU = [12, 38, 22, 12, 85, 115, 95, 40]
PLI_CHEVILLE = [-2, 28, 30, 2, -20, -25, -10, 0]  # pointe relevée si positif

# Pièces souples : pour chaque genre et chaque mouvement, l'angle de chaque os (levé vers
# l'arrière si positif), l'ampleur de son ondulation et sa torsion.
SOUPLE = {
    "cape": {"course": ([50, 16, 4, -10], [6, 12, 15, 18], [24, 10, 8, 6]),
             "saut": ([[30, 10, 8, 6], [56, 14, 10, -6], [84, 16, 12, -12]], [0, 0, 0, 0], [24, 10, 4, 0]),
             "glissade": ([104, 10, -4, -10], [4, 7, 9, 11], [22, 8, 0, 0]),
             "repos": ([4, 3, 2, 1], [1.5, 2.5, 3.0, 3.5], [0, 0, 0, 0])},
    # Cape courte et raide (elle s'arrête en haut des cuisses) : elle se soulève moins qu'une grande cape.
    "capeline": {"course": ([22, 10, 5, 0], [4, 7, 9, 11], [10, 7, 5, 3]),
                 "saut": ([[12, 8, 6, 4], [28, 12, 8, 0], [44, 14, 10, -6]], [0, 0, 0, 0], [10, 6, 3, 0]),
                 "glissade": ([54, 10, 0, -6], [3, 5, 7, 8], [10, 6, 0, 0]),
                 "repos": ([3, 2, 2, 1], [1.5, 2.5, 3.0, 3.5], [0, 0, 0, 0])},
    "pendant": {"course": ([34, 14, 8, 4], [6, 10, 13, 15], [0, 0, 0, 0]),
                "saut": ([[18, 8, 6, 4], [40, 12, 8, 4], [62, 14, 10, 6]], [0, 0, 0, 0], [0, 0, 0, 0]),
                "glissade": ([70, 12, 4, 0], [3, 6, 8, 9], [0, 0, 0, 0]),
                "repos": ([1, 1, 1, 1], [1.2, 2.0, 2.6, 3.0], [0, 0, 0, 0])},
    "queue": {"course": ([14, 8, 4, 2], [7, 11, 14, 16], [0, 0, 0, 0]),
              "saut": ([[6, 6, 4, 2], [22, 10, 6, 4], [30, 12, 8, 4]], [0, 0, 0, 0], [0, 0, 0, 0]),
              "glissade": ([24, 10, 6, 2], [4, 6, 8, 9], [0, 0, 0, 0]),
              "repos": ([0, 0, 0, 0], [2.0, 3.0, 4.0, 5.0], [0, 0, 0, 0])},
}


def souples(h, mouvement, phase, u=0.0):
    """Rotations des pièces souples. `phase` : angle du cycle ; `u` : avancement du saut (0 à 1)."""
    pose = {}
    for chaine in h.chaines.values():
        base, ampleur, torsion = SOUPLE[chaine["genre"]][mouvement]
        for j, nom in enumerate(chaine["os"]):
            q = min(j, 3)
            if mouvement == "saut":
                a, b, c = (cle[q] for cle in base)
                angle = a + (b - a) * lisse(0, 0.5, u) if u < 0.5 else b + (c - b) * lisse(0.5, 1, u)
            else:
                angle = base[q] + ampleur[q] * math.sin(phase - 0.9 * j)
            if chaine["genre"] in ("queue", "panache") and mouvement == "repos":
                pose[nom] = rz(ampleur[q] * math.sin(phase - 0.7 * j))
            else:
                pose[nom] = rx(angle) @ rz(torsion[q])
    return pose


def pose_course(h, i, n):
    p = i / n
    al = h.allure
    pose = {}
    for sfx, cote, dec in (("G", 1, 0.0), ("D", -1, 0.5)):
        q = p + dec
        pose["cuisse." + sfx] = rx(-A.periodique(CUISSE, q) * al["foulee"])
        pose["tibia." + sfx] = rx(max(0.0, A.periodique(PLI_GENOU, q)))
        pose["pied." + sfx] = rx(-A.periodique(PLI_CHEVILLE, q))
        ph = TAU * q
        bras = (-52 * math.cos(ph) - 2) * al["bras"]
        coude = 94 - 20 * math.cos(ph)
        pose["bras." + sfx] = rx(-bras) @ ry(cote * 7) @ rz(-cote * al["ecart_bras"])
        pose["avant_bras." + sfx] = rx(-coude)
    c = math.cos(TAU * p)
    pose["hanches"] = rz(-5 * c)
    pose["colonne"] = rx(11 * al["penche"]) @ rz(8 * c)
    pose["poitrine"] = rx(9 * al["penche"]) @ rz(8 * c)
    pose["cou"] = rx(-10 * al["penche"]) @ rz(-5 * c)
    pose["tete"] = rx(-10 * al["penche"]) @ rz(-5 * c)
    pose.update(souples(h, "course", 2 * TAU * p))
    vol = 0.0
    for d in (0.0, 0.5):
        u = ((p - d) % 1.0 - 0.385) / 0.11
        if 0 < u < 1:
            vol = 0.08 * h.k * math.sin(math.pi * u) ** 2
    pose["vol"] = vol
    return pose


SAUT_MONTEE = {
    "cuisse.D": rx(-72), "tibia.D": rx(108), "pied.D": rx(12),
    "cuisse.G": rx(28), "tibia.G": rx(55), "pied.G": rx(35),
    "bras.D": rx(-150) @ ry(-6), "avant_bras.D": rx(-14),
    "bras.G": rx(42) @ ry(10), "avant_bras.G": rx(-55),
    "colonne": rx(-3), "poitrine": rx(-6), "cou": rx(-4), "tete": rx(-8),
}
SAUT_SOMMET = {
    "cuisse.D": rx(-82), "tibia.D": rx(120), "pied.D": rx(10),
    "cuisse.G": rx(-8), "tibia.G": rx(92), "pied.G": rx(30),
    "bras.D": rx(-138) @ ry(-6), "avant_bras.D": rx(-22),
    "bras.G": rx(30) @ ry(14), "avant_bras.G": rx(-70),
    "colonne": rx(4), "poitrine": rx(2), "cou": rx(-4), "tete": rx(-4),
}
SAUT_DESCENTE = {
    "cuisse.D": rx(-38), "tibia.D": rx(30), "pied.D": rx(-8),
    "cuisse.G": rx(8), "tibia.G": rx(52), "pied.G": rx(20),
    "bras.D": rx(-70) @ ry(-22), "avant_bras.D": rx(-35),
    "bras.G": rx(48) @ ry(26), "avant_bras.G": rx(-40),
    "colonne": rx(9), "poitrine": rx(6), "cou": rx(-6), "tete": rx(-6),
}


def pose_saut(h, i, n):
    u = i / (n - 1)
    if u < 0.5:
        pose = A.melanger(SAUT_MONTEE, SAUT_SOMMET, lisse(0.0, 0.5, u))
    else:
        pose = A.melanger(SAUT_SOMMET, SAUT_DESCENTE, lisse(0.5, 1.0, u))
    pose.update(souples(h, "saut", 0.0, u))
    pose["vol"] = 4 * 0.60 * h.k * u * (1 - u)
    return pose


def pose_glissade(h, i, n):
    o = TAU * i / n
    pose = {
        "hanches": rx(-38),
        "colonne": rx(6), "poitrine": rx(8), "cou": rx(10), "tete": rx(12 + 2 * math.sin(o)),
        "cuisse.D": rx(-56), "tibia.D": rx(8), "pied.D": rx(-6),
        "cuisse.G": rx(-105), "tibia.G": rx(95), "pied.G": rx(48),
        "bras.D": rx(30) @ ry(10), "avant_bras.D": rx(-6),
        "bras.G": rx(-82) @ ry(4), "avant_bras.G": rx(-22 - 3 * math.sin(o)),
    }
    pose.update(souples(h, "glissade", o))
    return pose


def pose_repos(h, i, n):
    o = TAU * i / n
    pose = {
        "hanches": rz(-6) @ ry(2.5), "colonne": rx(-2) @ ry(-2), "poitrine": rx(-3 - 1.2 * math.sin(o)) @ rz(4),
        "cou": rx(2), "tete": rx(-2) @ rz(5) @ ry(-2),
        "cuisse.G": rx(-4) @ ry(-5), "tibia.G": rx(8), "pied.G": rx(-4),
        "cuisse.D": rx(3) @ ry(6), "tibia.D": rx(3),
    }
    for sfx, cote in (("G", 1), ("D", -1)):
        pose["bras." + sfx] = rx(6) @ ry(-cote * (10 + 1.2 * math.sin(o))) @ rz(-cote * (h.allure["ecart_bras"] + 14))
        pose["avant_bras." + sfx] = rx(-42)
    if h.allure["repos"] == "heros":
        # Campé sur ses jambes, poings sur les hanches, torse bombé.
        pose.update({"hanches": rz(-4), "colonne": rx(-4), "poitrine": rx(-5 - 1.2 * math.sin(o)) @ rz(3),
                     "cou": rx(3), "tete": rx(0) @ rz(4),
                     "cuisse.G": ry(-9) @ rx(-2), "tibia.G": rx(4), "pied.G": ry(4) @ rz(-8),
                     "cuisse.D": ry(9) @ rx(2), "tibia.D": rx(3), "pied.D": ry(-4) @ rz(8)})
        for sfx, cote in (("G", 1), ("D", -1)):
            pose["bras." + sfx] = ry(-cote * (37 + 0.8 * math.sin(o))) @ rx(16)
            pose["avant_bras." + sfx] = ry(cote * 104) @ rx(-24)
            pose["main." + sfx] = ry(cote * 12)
    pose.update(souples(h, "repos", o))
    return pose


MOUVEMENTS = [("course", 20, pose_course), ("saut", 20, pose_saut),
              ("glissade", 12, pose_glissade), ("repos", 24, pose_repos)]
