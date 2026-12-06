"""Base commune des héros à quatre pattes d'English Quest (chien, renard, griffon).

Même principe que `humain.py` : le personnage crée un `Quadrupede`, appelle ses méthodes pour le
tronc, la tête, le museau, les oreilles, les pattes et la queue, ajoute ses pièces propres avec le
sculpteur `q.s`, puis `q.assembler()` et `q.animer()`. Les quatre mouvements portent les mêmes noms
que ceux des héros debout : course (un galop), saut, glissade (à plat ventre) et repos.

Repère : l'animal regarde vers -Y, le haut est +Z, sa gauche est +X. Il est modelé à la taille d'un
héros (un mètre environ aux oreilles) pour que le trait garde la même épaisseur que sur les humains ;
le jeu le met à son échelle.
"""
import math
import random

import numpy as np
from mathutils import Vector

import atelier as A
import humain
import visage as F
from atelier import lisse, rx, ry, rz
from humain import ENCRE, TAU, V


class Quadrupede:
    matieres = humain.Humain.matieres
    triangles = humain.Humain.triangles
    chaine = humain.Humain.chaine
    direction = staticmethod(humain.Humain.direction)
    cote = staticmethod(humain.Humain.cote)

    def __init__(self, nom, palette, sortie, echelle=1.0, longueur=1.0, pattes=1.0, tete=1.0, corpulence=1.0,
                 port=1.0, graine=5, encre=ENCRE, reglages=None, finesse=False):
        """`palette` : {nom de matière: "#rrggbb"} ; la clé « pelage » sert de fond au visage peint.

        echelle : taille d'ensemble. longueur : longueur du tronc. pattes : hauteur des pattes.
        tete : grosseur de la tête (1 = grosse tête de chiot). corpulence : épaisseur du tronc et des pattes.
        port : hauteur du port de tête (1 = tête haute, 0,6 = tête dans le prolongement du dos).
        finesse : le poil est fait de mèches en virgule au trait fin, le pavillon des oreilles est peint, la
        queue porte un plumet de mèches, le sourire est un trait fin. `self.clair` donne alors, pour une
        matière, celle de ses mèches claires, et `self.filet` celle du filet clair posé sur chaque mèche.
        """
        self.nom = nom
        self.fichier = nom.lower().replace(" ", "-")
        self.sortie = sortie
        sortie.mkdir(parents=True, exist_ok=True)
        self.palette = dict(palette)
        self.reglages = reglages or {}
        self.encre = encre
        self.k = k = echelle
        self.corpulence = corpulence
        self.finesse = finesse
        self.clair = {}
        self.filet = {}                             # matière -> matière du filet clair posé sur ses mèches
        self.s = A.Sculpteur()
        self.images = {}
        self.hasard = random.Random(graine)
        self.os_en_plus = []
        self.chaines = {}
        self.hors_sol = ["queue", "cape", "foulard", "aile"]
        self.allure = {"foulee": 1.0}
        self.large = True
        self._oreilles = {}
        zc = 0.56 * k * pattes                      # hauteur de la ligne du dos
        L = 0.48 * k * longueur                     # de l'épaule à la hanche
        ym = 0.13 * k                               # le milieu du dos, pour que l'animal soit centré dans l'image
        av, ar = ym - L / 2, ym + L / 2
        rt = Vector((0.200, 0.205, 0.190)) * (k * tete)
        centre = V(0, av - 0.20 * k, zc + 0.30 * port * k + rt.z * 0.2)
        self.J = {"dos": V(0, ym, zc), "L": L, "tete": centre, "RT": rt, "cou": V(0, av - 0.04 * k, zc + 0.07 * k),
                  "epaule": V(0.100 * k, av, zc - 0.05 * k), "coude": V(0.100 * k, av + 0.012 * k, zc * 0.46),
                  "patte_av": V(0.100 * k, av - 0.015 * k, 0.055 * k),
                  "hanche": V(0.105 * k, ar, zc - 0.06 * k), "jarret": V(0.105 * k, ar + 0.075 * k * pattes, zc * 0.44),
                  "patte_ar": V(0.105 * k, ar + 0.015 * k, 0.055 * k)}
        self.taille = centre.z + rt.z
        self.haut = self.taille + 0.10 * k

    # --------------------------------------------------------------- repères
    def sur_la_tete(self, lon, lat, saillie=0.0):
        """Point de la tête dans la direction (lon, lat) en degrés, et cette direction. lon 0 = la face."""
        d = self.direction(lon, lat)
        rt = self.J["RT"]
        return self.J["tete"] + V(d.x * rt.x, d.y * rt.y, d.z * rt.z) + d * saillie, d

    def poids_corps(self, co):
        L, y = self.J["L"], co.y - self.J["dos"].y
        avant = lisse(0.03 * L, 0.40 * L, -y)
        arriere = lisse(0.03 * L, 0.40 * L, y)
        return {"poitrail": avant, "bassin": arriere, "dos": max(0.0, 1 - avant - arriere)}

    # ------------------------------------------------------------------ tête
    def tete(self, peindre, fond=None, toile=(2048, 1024)):
        """Tête ronde au visage peint. `peindre(t)` dessine les yeux et les marques sur une `A.Toile`
        (degrés : 0 au milieu de la face, positif vers la gauche de l'animal ; 0 à mi-hauteur)."""
        t = A.Toile(toile[0], toile[1], fond or self.palette["pelage"])
        peindre(t)
        self.images["visage"] = t.image("Visage de " + self.nom, str(self.sortie / (self.fichier + "-visage.png")))
        self.s.boule(self.J["tete"], self.J["RT"], "visage", "tete", u=48, v=28, uv=True, trait=0.011)

    def museau(self, mat, longueur=0.120, rayons=(0.082, 0.066), hauteur=-22, pique=0.14, truffe="truffe",
               taille_truffe=(0.032, 0.024, 0.024), sourire=None, effile=0.78, dessus=None, moustache=None):
        """Museau : un volume qui avance depuis le bas de la face, la truffe au bout.
        `sourire` : matière d'un trait de bouche relevé aux coins. `effile` : finesse du bout.
        `dessus` : matière du chanfrein, quand le dessus du museau est d'une autre couleur.
        `moustache` : matière de trois petits points par joue. Rend le bout."""
        k = self.k
        base, d = self.sur_la_tete(0, hauteur)
        sens = V(0, -1, -pique).normalized()
        a, b = rayons[0] * k, rayons[1] * k
        bout = base + sens * (longueur * k)
        self.s.tube([base - sens * (0.07 * k), base + sens * (longueur * k * 0.45), bout],
                    [(a * 1.12, b * 1.10), (a, b), (a * effile, b * effile)], mat, "tete", seg=16, lissage=7,
                    avant=(0, 0, 1), trait=0.009)
        if dessus:
            haut = V(0, 0, b * 0.46)
            self.s.tube([base - sens * (0.07 * k) + haut, base + sens * (longueur * k * 0.45) + haut * 0.95,
                         bout + haut * 0.80 * effile],
                        [(a * 0.86, b * 0.70), (a * 0.74, b * 0.62), (a * effile * 0.66, b * effile * 0.56)], dessus, "tete",
                        seg=14, lissage=7, avant=(0, 0, 1), trait=0.0)
        if truffe:
            self.s.boule(bout + V(0, -a * effile * 0.55, b * effile * 0.50), Vector(taille_truffe) * k, truffe, "tete",
                         u=12, v=8, trait=0.006)
        if (sourire or moustache) and self.finesse:
            # Le sourire suit l'arrondi du bout du museau, du milieu jusqu'au coin des joues.
            af, bf = a * effile, b * effile
            vers_nez, vers_haut, bombe = V(0, -1, -pique).normalized(), V(0, -pique, 1).normalized(), (af + bf) / 2

            def sur_le_bout(c, angle, hauteur):
                r, tour = math.radians(angle), math.sqrt(1 - hauteur ** 2)
                return bout + V(c * af * tour * math.sin(r), 0, 0) + vers_nez * (bombe * tour * math.cos(r)) + vers_haut * (bf * hauteur)
            for c in (1, -1):
                if sourire:
                    ligne = [sur_le_bout(c, ang, h) for ang, h in ((0, -0.27), (24, -0.42), (49, -0.46), (72, -0.34), (89, -0.17))]
                    ligne.append(bout - vers_nez * (0.022 * k) + V(c * a * 0.91, 0, 0) + vers_haut * (0.002 * k))
                    self.s.tube(ligne, [r * k for r in (0.0026, 0.0030, 0.0035, 0.0036, 0.0034, 0.0015)], sourire, "tete",
                                seg=8, lissage=14, trait=0)
                if moustache:
                    for ang, h in ((39, 0.02), (55, 0.15), (67, 0.01)):
                        self.s.boule(sur_le_bout(c, ang, h), V(0.0016, 0.0016, 0.0015) * k, moustache, "tete", u=6, v=4, trait=0)
        elif sourire:
            y, z = bout.y - a * effile * 0.62, bout.z - b * effile * 0.30
            for c in (1, -1):
                self.s.tube([(0, y - 0.004 * k, z - 0.010 * k), (c * a * 0.42, y + 0.022 * k, z - 0.030 * k),
                             (c * a * 0.86, y + 0.070 * k, z - 0.010 * k)], [0.0055 * k] * 3, sourire, "tete", seg=6,
                            lissage=6, trait=0.0)
        return bout

    def oreilles(self, mat, interieur=None, place=(44, 50), longueur=0.26, largeur=0.100, ouverture=26, penche=4,
                 epaisseur=0.024, pointe=0.18):
        """Oreilles dressées. `place` : (angle depuis la face, hauteur) sur la tête ; `ouverture` : écart
        vers l'extérieur ; `penche` : inclinaison vers l'avant, en degrés. Chacune a son os."""
        k = self.k
        for c, sfx in ((1, "G"), (-1, "D")):
            base, d = self.sur_la_tete(c * place[0], place[1], -0.03 * k)
            o, p = math.radians(ouverture), math.radians(penche)
            axe = V(c * math.sin(o), -math.sin(p), math.cos(o) * math.cos(p)).normalized()
            Lo, w, e = longueur * k, largeur * k, epaisseur * k
            pts = [base, base + axe * (Lo * 0.36), base + axe * (Lo * 0.74), base + axe * Lo]
            self.s.tube(pts, [(w * 0.78, e), (w, e), (w * 0.60, e * 0.8), (w * pointe, e * 0.5)], mat, "oreille." + sfx,
                        seg=12, lissage=9, avant=(0, -1, 0), trait=0.009)
            if interieur:
                dedans = [q + V(0, -e * 0.75, 0) for q in (pts[0] + axe * (Lo * 0.10), pts[1], pts[2] - axe * (Lo * 0.04))]
                self.s.tube(dedans, [(w * 0.50, e * 0.5), (w * 0.66, e * 0.5), (w * 0.26, e * 0.4)], interieur,
                            "oreille." + sfx, seg=10, lissage=7, avant=(0, -1, 0), trait=0.0)
            self._oreilles[sfx] = (base, base + axe * Lo)
            self.haut = max(self.haut, (base + axe * Lo).z + 0.07 * k)
        if self.finesse and interieur:
            self._duvet(interieur, largeur * k)

    def _duvet(self, mat, largeur):
        """Peint le pavillon des oreilles : une ombre au fond, et des mèches de duvet qui partent des bords."""
        fond = self.palette[mat]

        def nuance(f):                      # f < 0 fonce la couleur du pavillon, f > 0 l'éclaircit
            r, g, b = (int(fond[i:i + 2], 16) for i in (1, 3, 5))
            return "#%02x%02x%02x" % tuple(round(v * (1 + f) if f < 0 else v + (255 - v) * f) for v in (r, g, b))
        t = A.Toile(384, 384, fond)
        t.remplir(t.ellipse(0, -45, 93, 30), nuance(-0.28), alpha=0.85, flou=19)
        t.remplir(t.ellipse(-10, 4, 57, 34, 12), nuance(0.14), alpha=0.48, flou=20)
        for cote, hauteurs in ((-1, (-54, -37, -17, 7)), (1, (-62, -44, -30, -10, 11))):
            for i, y in enumerate(hauteurs):
                bout = (34, 48, 41)[i % 3]
                F.pinceau(t, [(cote * 126, y - 10), (cote * 81, y - 8), (cote * bout, y + 9)], 2.8 if i % 2 else 4.0,
                          nuance(-0.28))
                F.pinceau(t, [(cote * 123, y - 7), (cote * 86, y - 5), (cote * (bout + 12), y + 9)], 1.2, nuance(0.20))
        self.images[mat] = t.image("Duvet des oreilles de " + self.nom, str(self.sortie / (self.fichier + "-oreilles.png")))
        numero = self.s.matieres.index(mat)
        for face in self.s.bm.faces:
            if face.material_index != numero:
                continue
            cote = 1 if face.verts[0].co.x > 0 else -1
            base, bout = self._oreilles["G" if cote == 1 else "D"]
            axe = bout - base
            travers = axe.cross(V(0, -1, 0)).normalized() * cote
            for boucle in face.loops:
                p = boucle.vert.co - base
                boucle[self.s.uv].uv = (0.5 + p.dot(travers) / (2 * largeur), p.dot(axe) / axe.length_squared)

    # ----------------------------------------------------------------- corps
    def tronc(self, mat, anneaux=None):
        """Tronc d'un seul tenant, de la croupe au poitrail. `anneaux` remplace le profil : liste de
        (position le long du dos de -1 = croupe à 1 = poitrail, hauteur ajoutée, demi-largeur, demi-hauteur)."""
        k, c, L = self.k, self.corpulence, self.J["L"]
        ym, zc = self.J["dos"].y, self.J["dos"].z
        profil = anneaux or [(-1.46, -0.035, 0.070, 0.080), (-1.12, -0.005, 0.125, 0.135), (-0.36, -0.012, 0.128, 0.132),
                             (0.36, -0.005, 0.135, 0.145), (1.08, 0.012, 0.132, 0.150), (1.44, 0.035, 0.085, 0.105)]
        centres = [V(0, ym - f * L / 2, zc + dz * k) for f, dz, a, b in profil]
        rayons = [Vector((a * k * c, b * k * c)) for f, dz, a, b in profil]
        self._tronc = (A.catmull(centres, 81), A.catmull(rayons, 81))
        self.s.tube(centres, [tuple(r) for r in rayons], mat, self.poids_corps, seg=24, lissage=20, avant=(0, 0, 1),
                    trait=0.011)

    def sur_le_tronc(self, f, angle, cote=1, saillie=0.0):
        """Point de la surface du tronc et sa normale. `f` : position le long du dos (-1 = croupe, 1 = poitrail) ;
        `angle` : 0 sur le dos, 90 sur le flanc, 180 sous le ventre ; `cote` : 1 à gauche, -1 à droite."""
        centres, rayons = self._tronc
        y = self.J["dos"].y - f * self.J["L"] / 2
        i = min(range(len(centres)), key=lambda j: abs(centres[j].y - y))
        a, b = rayons[i]
        r = math.radians(angle)
        n = V(cote * math.sin(r) / a, 0, math.cos(r) / b).normalized()
        return centres[i] + V(cote * a * math.sin(r), 0, b * math.cos(r)) + n * saillie, n

    def cou(self, mat, rayon=0.085):
        k = self.k
        base, tete = self.J["cou"], self.J["tete"]
        r = rayon * k * self.corpulence
        self.s.tube([base + V(0, 0.04 * k, -0.05 * k), (base + tete) / 2 + V(0, 0.015 * k, 0), tete + V(0, 0.04 * k, -0.06 * k)],
                    [r * 1.30, r, r * 0.95], mat, "cou", seg=14, lissage=6, trait=0.009)

    def pattes(self, mat, bas=None, pieds=None, epaisseur=1.0, petons=1.0, fin=1.0, doigts=None):
        """Quatre pattes : `mat` pour le haut, `bas` pour le bas (chaussettes), `pieds` pour les pieds.
        `epaisseur` grossit les pattes, `petons` les pieds seuls. `fin` : moins de 1 affine le bas des pattes.
        `doigts` : matière de deux petits traits qui séparent les doigts sur chaque pied."""
        g = self.k * self.corpulence * epaisseur
        k = self.k
        bas = bas or mat
        pieds = pieds or bas
        f = g * fin
        for c, sfx in ((1, "G"), (-1, "D")):
            ep, co, pa, ha, ja, pr = (self.cote(self.J[n], c) for n in
                                      ("epaule", "coude", "patte_av", "hanche", "jarret", "patte_ar"))
            self.s.tube([ep + V(0, 0, 0.03 * k), co], [0.062 * g, 0.056 * g, 0.046 * g, 0.040 * g], mat, "epaule." + sfx,
                        seg=12, lissage=7, trait=0.009)
            self.s.tube([co, pa + V(0, 0, 0.02 * k)], [0.040 * g, 0.037 * f, 0.034 * f], bas, "avant." + sfx, seg=12,
                        lissage=6, trait=0.009)
            self._pied(pa, g * petons, pieds, "pied_av." + sfx, doigts)
            self.s.tube([ha + V(0, -0.01 * k, 0.03 * k), (ha + ja) / 2 + V(0, 0.012 * k, 0), ja],
                        [0.080 * g, 0.070 * g, 0.050 * g, 0.040 * g], mat, "cuisse." + sfx, seg=12, lissage=8, trait=0.009)
            self.s.tube([ja, pr + V(0, 0, 0.02 * k)], [0.040 * g, 0.036 * f, 0.034 * f], bas, "jarret." + sfx, seg=12,
                        lissage=6, trait=0.009)
            self._pied(pr, g * petons, pieds, "pied_ar." + sfx, doigts)

    def _pied(self, cheville, g, mat, os, doigts=None):
        """Un pied rond ; avec `doigts`, deux traits fins y dessinent trois doigts."""
        k = self.k
        centre, r = cheville + V(0, -0.024 * k, -0.008 * k), V(0.046, 0.064, 0.040) * g
        self.s.boule(centre, r, mat, os, u=12, v=8, trait=0.008)
        if doigts:
            for x in (-0.34, 0.34):
                large = math.sqrt(1 - x * x) * 1.02
                trace = [centre + V(x * r.x, -math.cos(math.radians(a)) * r.y * large, math.sin(math.radians(a)) * r.z * large)
                         for a in (52, 24, -6)]
                self.s.tube(trace, [0.0034 * k, 0.0042 * k, 0.0030 * k], doigts, os, seg=5, lissage=6, trait=0)

    def queue(self, mat, points=None, rayons=(0.045, 0.070, 0.080, 0.066, 0.022), genre="queue", pointe=None):
        """Queue portée par quatre os. `points` : cinq points depuis la croupe (par défaut, un panache
        relevé au-dessus du dos). `pointe` : la queue se prolonge en pointe qui retombe. Rend les points et la fonction de poids, pour y ajouter des poils."""
        k, L = self.k, self.J["L"]
        ar, zc = self.J["dos"].y + L / 2, self.J["dos"].z
        pts = [Vector(p) for p in points] if points else [
            V(0, ar + 0.10 * k, zc + 0.01 * k), V(0, ar + 0.21 * k, zc + 0.15 * k), V(0, ar + 0.22 * k, zc + 0.33 * k),
            V(0, ar + 0.12 * k, zc + 0.46 * k), V(0, ar - 0.02 * k, zc + 0.45 * k)]
        poids = self.chaine("queue", pts, "bassin", genre=genre)
        if pointe:
            centres = A.catmull(pts, 33)
            sections = A.catmull([Vector((r * k, r * k)) for r in rayons], len(centres))
            sens, gros = (centres[-1] - centres[-2]).normalized(), rayons[-1] * k
            for avance, chute, part in ((0.035, 0.006, 1.0), (0.070, 0.020, 0.74), (0.100, 0.043, 0.40), (0.118, 0.068, 0.07)):
                centres.append(pts[-1] + (sens * avance + V(0, 0, -chute)) * k)
                sections.append((gros * part, gros * part))
            self.s.tube(centres, sections, mat, poids, seg=20, trait=0.005 * k)
        else:
            self.s.tube(pts, [r * k for r in rayons], mat, poids, seg=12, lissage=12, trait=0.009)
        self.haut = max(self.haut, max(p.z for p in pts) + 0.14 * k)
        return pts, poids

    # ----------------------------------------------------------------- poils
    def touffe(self, base, sens, longueur, rayon, mat, os, courbe=(0, 0, 0)):
        """Mèche de poil en flammèche : elle part de `base` dans le sens donné et s'incurve de `courbe`.
        En finesse, c'est une mèche en virgule (`boucle`), avec son filet clair."""
        base, sens = Vector(base), Vector(sens).normalized()
        if self.finesse:
            self.boucle(base, sens, longueur * 1.05, rayon * 1.20, mat, os, crochet=courbe, reflet=self.filet.get(mat))
            return
        Lm, r = longueur * self.k, rayon * self.k
        c = Vector(courbe) * Lm
        pts = [base - sens * (r * 0.7), base + sens * (Lm * 0.22) + c * 0.05, base + sens * (Lm * 0.52) + c * 0.28,
               base + sens * (Lm * 0.80) + c * 0.62, base + sens * Lm + c]
        self.s.tube(pts, [r * 0.85, r, r * 0.74, r * 0.40, 0.007 * self.k], mat, os, seg=8, lissage=7, trait=0.007)

    def boucle(self, base, sens, longueur, largeur, mat, os, crochet=(0, 0, 0), normale=None, epaisseur=0.6,
               reflet=None, trait=0.005):
        """Mèche en virgule : large à la base, elle part dans `sens`, se recourbe de `crochet` (en longueurs)
        et finit en pointe. `normale` : vers où regarde son plat (par défaut, vers le côté).
        `reflet` : matière d'un filet clair posé sur ce plat."""
        k = self.k
        base, sens, pli = Vector(base), Vector(sens).normalized(), Vector(crochet)
        L, w = longueur * k, largeur * k
        if normale is None:
            cote = V(1 if base.x >= 0 else -1, 0, 0)
            normale = cote - sens * cote.dot(sens)
            if normale.length < 0.35:
                normale = V(0, -1, 0) - sens * V(0, -1, 0).dot(sens)
        normale = Vector(normale).normalized()
        self.virgule([base + sens * (L * u - 0.3 * w) + pli * (L * u * u) for u in (0.0, 0.24, 0.50, 0.77, 1.0)], w,
                     normale, mat, os, epaisseur, reflet, trait)

    def virgule(self, ligne, largeur, normale, mat, os, epaisseur=0.6, reflet=None, trait=0.005):
        """La même mèche, donnée par les cinq points de son axe : une flammèche aplatie.
        `normale` : une direction pour toute la mèche, ou une par point."""
        w = largeur
        normales = [Vector(n).normalized() for n in normale] if isinstance(normale, list) else [Vector(normale).normalized()] * 5
        formes = (0.60, 1.0, 0.80, 0.42, 0.03)
        self.s.tube(ligne, [(w * f, w * f * epaisseur) for f in formes], mat, os, seg=8, lissage=9, fin="plat",
                    avant=normales[2], trait=trait)
        if reflet:
            axe = A.catmull([Vector(p) for p in ligne], 17)
            gras = A.catmull([Vector((f, 0)) for f in formes], 17)
            sens = A.catmull(normales, 17)
            fil = [axe[i] + sens[i].normalized() * (w * gras[i].x * epaisseur * 0.94 + 0.0015 * self.k) for i in (3, 6, 9, 12, 14)]
            self.s.tube(fil, [(w * g, w * g * 0.4) for g in (0.03, 0.10, 0.11, 0.08, 0.01)], reflet, os, seg=6,
                        lissage=8, debut="plat", fin="plat", avant=normales[2], trait=0)

    def meche(self, points, largeur, normale, mat, os, epaisseur=0.32, trait=0.0025):
        """Mèche plate au trait fin : un ruban effilé aux deux bouts, sa face tournée vers `normale`."""
        self.s.tube(points, [(largeur * f, largeur * f * epaisseur) for f in (0.34, 0.94, 1.0, 0.54, 0.035)], mat, os,
                    seg=6 if largeur < 0.025 * self.k else 8, lissage=9, debut="plat", fin="plat", avant=normale, trait=trait)

    def collerette(self, mat, nombre=9, longueur=0.15, rayon=0.048, ouverture=135, os="poitrail"):
        """Poil du poitrail : des mèches autour de la base du cou, qui retombent vers le bas et l'arrière."""
        k, h = self.k, self.hasard
        centre = self.J["cou"] + V(0, 0.01 * k, 0.0)
        for i in range(nombre):
            a = math.radians(-ouverture + 2 * ouverture * i / (nombre - 1))
            base = centre + V(math.sin(a) * 0.105 * k, -math.cos(a) * 0.085 * k, -0.01 * k)
            sens = V(math.sin(a) * 0.55, -math.cos(a) * 0.35 + 0.25, -1.0)
            self.touffe(base, sens, longueur * h.uniform(0.8, 1.15), rayon * h.uniform(0.9, 1.1), mat, os,
                        courbe=(0, 0.18, 0.05))

    def panache(self, mat, pts, poids, rayons=(0.07,), nombre=5, longueur=0.20, rayon=0.066, eventail=(-0.6, 0.0, 0.6),
                chute=0.30, elan=0.6, mats=None, pointe=None, style=None):
        """Longs poils de la queue, en fontaine : à chaque étape, un éventail de grandes flammèches part de sa
        surface vers l'extérieur de la courbe, dans le sens de l'enroulement, et retombe. `rayons` : ceux donnés
        à `queue`. `mats` : matières des étapes successives, de la croupe au bout (la liste se répète si elle est
        trop courte). `pointe` : matière de la dernière mèche.
        `style` : « flammes » (ci-dessus) ; « fils », de longues mèches plates qui suivent l'enroulement de la
        queue et dépassent de son bout ; « plume », des couronnes de mèches en virgule (`nombre` étages de
        mèches longues de `longueur` et larges de `rayon`) ; par défaut « plume » quand le personnage est en finesse."""
        h, k = self.hasard, self.k
        mats = mats or [mat]
        style = style or ("plume" if self.finesse else "flammes")
        if style == "fils":
            return self._fils(pts, poids, rayons, [mat, self.clair.get(mat, mat)] if len(mats) < 2 else list(mats))
        if style == "plume":
            return self._plume(mat, pts, poids, rayons, nombre, longueur, rayon, elan, chute)
        ligne = A.catmull(pts, nombre + 2)
        centre = Vector((0, 0, 0))
        for p in ligne:
            centre += p / len(ligne)
        for i in range(1, len(ligne)):
            p = ligne[i]
            u = i / (len(ligne) - 1) * (len(rayons) - 1)
            a = min(int(u), len(rayons) - 2) if len(rayons) > 1 else 0
            gros = (rayons[a] + (rayons[a + 1] - rayons[a]) * (u - a) if len(rayons) > 1 else rayons[0]) * k
            tangente = (ligne[i] - ligne[i - 1]).normalized()
            dehors = V(0, p.y - centre.y, p.z - centre.z).normalized()
            for c in eventail:
                cote = (dehors + V(c * 1.3, 0, 0)).normalized()
                self.touffe(p + cote * (gros * 0.45), dehors + V(c, 0, 0) + tangente * elan,
                            longueur * h.uniform(0.85, 1.15), rayon * h.uniform(0.9, 1.1), mats[(i - 1) % len(mats)], poids,
                            courbe=dehors * 0.15 + V(0, 0, -chute))
        # La pointe : une dernière mèche dans le prolongement, qui retombe.
        bout = (ligne[-1] - ligne[-2]).normalized()
        self.touffe(ligne[-1], bout, longueur * 0.9, rayon, pointe or mats[-1], poids, courbe=(0, 0, -chute * 1.6))

    def _plume(self, mat, pts, poids, rayons, nombre, longueur, largeur, elan, chute):
        """Plumet : la queue est un gros volume lisse, enroulé et plein ; `nombre` larges mèches en tuiles suivent
        le bord extérieur de l'enroulement (`longueur` : la part de la queue que chacune couvre ; `largeur` et
        `elan` : sa grosseur et le décollement de sa pointe, en rayons de la queue), le bout s'enroule en dedans
        de `chute`, et des filets clairs suivent le sens du poil."""
        k, h = self.k, self.hasard
        n = 80
        ligne = A.catmull(pts, n + 1)
        rayons = list(rayons) if len(rayons) > 1 else [rayons[0]] * 2
        gros = A.catmull([Vector((r * k, 0)) for r in rayons], n + 1)
        clair, filet = self.clair.get(mat, mat), self.filet.get(mat)

        def repere(u, angle):
            i = round(min(1.0, max(0.0, u)) * n)
            tangente = (ligne[min(i + 1, n)] - ligne[max(i - 1, 0)]).normalized()
            dehors = V(0, tangente.z, -tangente.y)
            r = math.radians(angle)
            return ligne[i], tangente, dehors * math.cos(r) + V(math.sin(r), 0, 0), gros[i].x

        for j in range(nombre):
            # Sur la crête : de larges mèches en tuiles, qui suivent l'enroulement et dont la pointe se décolle.
            u0 = 0.06 + (0.96 - longueur - 0.06) * j / max(1, nombre - 1)
            points = []
            for t in (0.0, 0.24, 0.50, 0.77, 1.0):
                p, tangente, radial, g = repere(u0 + longueur * t, 0)
                points.append(p + radial * (g * (0.25 + elan * t * t)))
            g = repere(u0 + longueur * 0.4, 0)[3]
            self.virgule(points, g * largeur, V(1, 0, 0), mat, poids, epaisseur=1.3, trait=0.007)
        # Le bout s'enroule vers l'intérieur et finit en pointe.
        p, tangente, radial, g = repere(1.0, 0)
        self.boucle(p - tangente * (g * 0.5), tangente + radial * 0.10, g * 2.5 / k, g * 1.04 / k, mat, poids,
                    crochet=-radial * chute + tangente * 0.05, normale=(1, 0, 0), epaisseur=1.0, trait=0.007)
        # Le cœur de l'enroulement est plein : pas de jour au milieu du panache.
        tour = ligne[n // 4:]
        centre = Vector((0, 0, 0))
        for p in tour:
            centre += p / len(tour)
        creux = min((p - centre).length for p in tour)
        self.s.boule(centre, V(max(r for r in rayons) * k * 0.82, creux, creux), mat, poids, u=16, v=10, trait=0.0)
        if filet:
            for c in (1, -1):
                for debut, fin, angle in ((0.08, 0.50, 54), (0.22, 0.74, 88), (0.40, 0.92, 44), (0.52, 1.0, 108)):
                    trace = [repere(debut + (fin - debut) * t, c * (angle - 14 * t)) for t in (0, 0.25, 0.5, 0.75, 1)]
                    self.meche([p + radial * (g + 0.003 * k) for p, tangente, radial, g in trace], 0.012 * k, trace[2][2],
                               filet, poids, epaisseur=0.3, trait=0)

    def _fils(self, pts, poids, rayons, mats):
        """Vingt longues mèches plates posées sur la queue : elles suivent son arc en tournant un peu autour
        d'elle, les dernières prolongent la tangente et retombent. Les mèches claires portent un reflet."""
        k = self.k
        ligne = A.catmull(pts, 81)
        rayons = list(rayons) if len(rayons) > 1 else [rayons[0]] * 2
        sections = A.catmull([Vector((r * k, 0)) for r in rayons], len(ligne))
        reflet = "reflet" if "reflet" in self.palette else None

        def surface(u, angle, relief):
            i = round(min(1, u) * (len(ligne) - 1))
            tangente = (ligne[min(i + 1, len(ligne) - 1)] - ligne[max(i - 1, 0)]).normalized()
            dehors = V(0, tangente.z, -tangente.y)
            normale = dehors * math.cos(angle) + V(math.sin(angle), 0, 0)
            avance = max(0, u - 1) * 0.72 * k
            return ligne[i] + normale * (sections[i].x + relief) + tangente * avance + V(0, 0, -4.5 * avance ** 2 / k), normale

        for cote in (-1, 1):
            for debut, fin, angle, torsion, largeur, relief, teinte in (
                    (0.02, 0.43, 76, -28, 0.039, 0.024, 0), (0.10, 0.51, 113, -17, 0.028, 0.022, 1),
                    (0.18, 0.62, 38, -20, 0.048, 0.047, 0), (0.27, 0.77, 89, -35, 0.046, 0.023, 1),
                    (0.42, 0.83, 34, -24, 0.041, 0.045, 0), (0.43, 0.94, 122, -18, 0.042, 0.017, 0),
                    (0.54, 1.08, 79, -32, 0.050, 0.021, 1), (0.60, 1.13, 18, -5, 0.048, 0.030, 0),
                    (0.68, 1.20, 116, -29, 0.038, 0.018, 0), (0.75, 1.17, 52, 18, 0.032, 0.018, 1)):
                points, normales = [], []
                for f in (0.0, 0.25, 0.50, 0.78, 1.0):
                    p, n = surface(debut + (fin - debut) * f, math.radians(cote * (angle + torsion * f)),
                                   (-0.020 * (1 - f) + relief * f ** 2) * k)
                    points.append(p)
                    normales.append(n)
                self.meche(points, largeur * k, normales[0], mats[teinte % len(mats)], poids, epaisseur=0.55, trait=0.002 * k)
                if teinte and reflet:
                    self.meche([p + n * (e * largeur * k) for p, n, e in zip(points, normales, (0.10, 0.50, 0.53, 0.26, 0.0))],
                               0.006 * k, normales[0], reflet, poids, trait=0)

    # ----------------------------------------------------------------- ailes
    def ailes(self, mat, dessous=None, attache=(0.085, -0.02, 0.10), envergure=0.56, leve=52, recul=28, plumes=7,
              longueur=(0.22, 0.46), dents=0.20):
        """Deux ailes relevées, chacune sur son os : un bras, et dessous deux nappes de plumes au bord
        dentelé — les grandes (`dessous`) et les couvertures (`mat`), plus courtes, par-dessus.
        `attache` : décalage depuis le garrot (x vers l'extérieur, y vers l'arrière, z vers le haut).
        `leve`, `recul` : angles du bras, en degrés. `dents` : profondeur des échancrures entre les plumes."""
        k, J = self.k, self.J
        dessous = dessous or mat
        garrot = V(0, J["dos"].y - J["L"] / 2 + 0.03 * k, J["dos"].z)
        e, r = math.radians(leve), math.radians(recul)
        for c, sfx in ((1, "G"), (-1, "D")):
            base = garrot + V(c * attache[0] * k, attache[1] * k, attache[2] * k)
            axe = V(c * math.cos(e) * math.cos(r), math.cos(e) * math.sin(r), math.sin(e)).normalized()
            bout = base + axe * (envergure * k)
            os = "aile." + sfx
            self.os_en_plus.append((os, base, bout, "poitrail"))

            def bord(f, base=base, axe=axe):                  # le bras de l'aile, légèrement arqué
                return base + axe * (envergure * k * f) + V(0, -0.05 * k, 0.05 * k) * math.sin(math.pi * f)

            def nappe(part, avance, c=c, bord=bord):
                def surface(sg, t):
                    f = (sg + 1) / 2
                    chute = V(c * (0.05 + 0.62 * f), 0.50, -1.0 + 0.80 * f).normalized()
                    Lp = (longueur[0] + (longueur[1] - longueur[0]) * f ** 0.8) * (1 - 0.30 * f ** 6) * k * part
                    dent = 1 - dents * (1 - abs(math.sin(math.pi * plumes * f)) ** 0.6)
                    return bord(f) + V(0, avance * k, 0) + chute * (Lp * t * (1 - (1 - dent) * t))
                return surface
            self.s.etoffe(nappe(1.0, 0.012), plumes * 6, 5, 0.014 * k, dessous, os, trait=0.008)
            self.s.etoffe(nappe(0.50, -0.010), plumes * 6, 4, 0.014 * k, mat, os, trait=0.007)
            self.s.tube([bord(0.0), bord(0.35), bord(0.7), bord(1.0)], [0.052 * k, 0.046 * k, 0.036 * k, 0.020 * k], mat, os,
                        seg=10, lissage=8, trait=0.009)
            self.haut = max(self.haut, bout.z + 0.10 * k)

    # ------------------------------------------------------------ assemblage
    def assembler(self):
        """Fabrique le maillage, le squelette et le contour encré."""
        J, k, L = self.J, self.k, self.J["L"]
        ym, zc = J["dos"].y, J["dos"].z
        self.corps = self.s.objet(self.nom, self.matieres())
        nuque = J["tete"] + V(0, 0.05 * k, -0.11 * k)
        os = [("racine", (0, 0, 0), (0, 0, 0.20 * k), None),
              ("dos", (0, ym + 0.03 * k, zc), (0, ym - 0.08 * k, zc), "racine"),
              ("poitrail", (0, ym - 0.08 * k, zc), (0, ym - L / 2 - 0.05 * k, zc + 0.03 * k), "dos"),
              ("cou", J["cou"], nuque, "poitrail"),
              ("tete", nuque, J["tete"] + V(0, 0, J["RT"].z), "cou"),
              ("bassin", (0, ym + 0.03 * k, zc), (0, ym + L / 2 + 0.08 * k, zc - 0.01 * k), "dos")]
        for sfx, (base, bout) in self._oreilles.items():
            os.append(("oreille." + sfx, base, bout, "tete"))
        for c, sfx in ((1, "G"), (-1, "D")):
            ep, co, pa, ha, ja, pr = (self.cote(J[n], c) for n in ("epaule", "coude", "patte_av", "hanche", "jarret", "patte_ar"))
            devant = V(0, -0.08 * k, -0.02 * k)
            os += [("epaule." + sfx, ep, co, "poitrail"), ("avant." + sfx, co, pa, "epaule." + sfx),
                   ("pied_av." + sfx, pa, pa + devant, "avant." + sfx),
                   ("cuisse." + sfx, ha, ja, "bassin"), ("jarret." + sfx, ja, pr, "cuisse." + sfx),
                   ("pied_ar." + sfx, pr, pr + devant, "jarret." + sfx)]
        os += self.os_en_plus
        self.arm = A.squelette(self.nom + " · squelette", os)
        A.attacher(self.corps, self.arm)
        self.coque = A.contour(self.corps, A.matiere_trait(self.encre))
        A.attacher(self.coque, self.arm)
        ecartes = {g.index for g in self.corps.vertex_groups if any(g.name.startswith(p) for p in self.hors_sol)}
        self.masques = {self.corps.name: np.array([not any(g.group in ecartes and g.weight > 0.5 for g in v.groups)
                                                   for v in self.corps.data.vertices])}
        return self

    # ------------------------------------------------------------ mouvements
    def animer(self, mouvements=None):
        """Enregistre les mouvements. On peut n'en demander que certains, par leur nom ; ce sont toujours
        ceux des quadrupèdes qui sont joués."""
        voulus = [m[0] for m in mouvements] if mouvements else [m[0] for m in MOUVEMENTS]
        table = {m[0]: m for m in MOUVEMENTS}
        self.actions = {}
        for nom in voulus:
            _, images, fonction = table[nom]
            self.actions[nom] = (images,) + A.cuire(self.arm, "%s · %s" % (self.nom, nom), images,
                                                    lambda i, n, f=fonction: f(self, i, n), au_sol=[self.corps],
                                                    masques=self.masques, boucle=nom != "saut")
        return self.actions


# ----------------------------------------------------------------- mouvements
# Signes : pour une patte qui pend, rx(-a) l'envoie vers l'avant, rx(a) vers l'arrière.
# « poitrail » rx(a) baisse l'avant du corps, « bassin » rx(a) lève la croupe, « dos » rx(a) pique du nez.
# Une oreille dressée ou une queue relevée part vers l'arrière avec rx(-a).

def _oreilles(q, pose, angle, ecart=0.0):
    for sfx, c in (("G", 1), ("D", -1)):
        if sfx in q._oreilles:
            pose["oreille." + sfx] = rx(-angle) @ ry(c * ecart)


def _ailes(q, pose, leve, repli=0.0):
    """`leve` : les ailes montent (degrés) ; `repli` : elles se couchent vers l'arrière."""
    if any(o[0] == "aile.G" for o in q.os_en_plus):
        for sfx, c in (("G", 1), ("D", -1)):
            pose["aile." + sfx] = ry(-c * leve) @ rx(-repli)


# Un panache enroulé au-dessus du dos : il ne fait que se dérouler un peu vers l'arrière (angles jamais
# négatifs), pour que son bout ne plonge pas dans le dos.
humain.SOUPLE["panache"] = {"course": ([9, 6, 4, 3], [5, 5, 4, 3], [0, 0, 0, 0]),
                            "saut": ([[4, 4, 3, 2], [14, 8, 5, 3], [20, 9, 6, 3]], [0, 0, 0, 0], [0, 0, 0, 0]),
                            "glissade": ([14, 8, 5, 3], [3, 4, 4, 3], [0, 0, 0, 0]),
                            "repos": ([0, 0, 0, 0], [2.0, 3.0, 4.0, 5.0], [0, 0, 0, 0])}

# Une cape couchée sur le dos : elle se soulève à peine.
humain.SOUPLE["drape"] = {"course": ([8, 6, 5, 4], [4, 7, 9, 11], [0, 0, 0, 0]),
                          "saut": ([[3, 3, 2, 2], [12, 8, 6, 4], [-5, -3, -2, 0]], [0, 0, 0, 0], [0, 0, 0, 0]),
                          "glissade": ([5, 4, 3, 2], [2, 3, 4, 5], [0, 0, 0, 0]),
                          "repos": ([0, 0, 0, 0], [1.0, 1.5, 2.0, 2.5], [0, 0, 0, 0])}


def pose_course(q, i, n):
    """Galop : les pattes avant se tendent ensemble pendant que les pattes arrière poussent, puis tout se regroupe.
    L'image du milieu du cycle est la plus étirée."""
    a = TAU * (i / n + 0.5)
    c0, s0 = math.cos(a), math.sin(a)
    foulee = q.allure["foulee"]
    pose = {}
    for sfx, dec in (("G", 0.0), ("D", 0.07)):
        ph = a + TAU * dec
        avant = 46 * math.cos(ph) * foulee
        pli = 64 * max(0.0, -math.sin(ph)) ** 0.8          # repliée pendant qu'elle revient vers l'avant
        pose["epaule." + sfx] = rx(-avant - 8)
        pose["avant." + sfx] = rx(pli)
        pose["pied_av." + sfx] = rx(avant * 0.45 - pli * 0.5)
        ph2 = ph + math.pi
        arriere = 44 * math.cos(ph2) * foulee
        pli2 = 50 * max(0.0, -math.sin(ph2)) ** 0.8
        pose["cuisse." + sfx] = rx(-arriere + 4)
        pose["jarret." + sfx] = rx(pli2 - 8 * math.cos(ph2))
        pose["pied_ar." + sfx] = rx(arriere * 0.45 - pli2 * 0.5)
    pose["poitrail"] = rx(-8 * c0 + 2)
    pose["bassin"] = rx(10 * c0 - 3)
    pose["dos"] = rx(5 * s0)
    pose["cou"] = rx(7 * c0 - 3)
    pose["tete"] = rx(-5 * c0 - 5 * s0 + 2)
    _oreilles(q, pose, 16 + 9 * math.sin(a - 0.8), 4)
    _ailes(q, pose, 6 + 16 * s0, 6)
    pose.update(humain.souples(q, "course", a))
    pose["vol"] = 0.08 * q.k * max(0.0, c0) ** 2
    return pose


SAUT_MONTEE = {
    "dos": rx(-24), "poitrail": rx(-6), "bassin": rx(6), "cou": rx(8), "tete": rx(6),
    "epaule.G": rx(-58), "avant.G": rx(86), "pied_av.G": rx(-20), "epaule.D": rx(-46), "avant.D": rx(94), "pied_av.D": rx(-20),
    "cuisse.G": rx(48), "jarret.G": rx(10), "pied_ar.G": rx(30), "cuisse.D": rx(40), "jarret.D": rx(16), "pied_ar.D": rx(30),
}
SAUT_SOMMET = {
    "dos": rx(-4), "poitrail": rx(4), "bassin": rx(-10), "cou": rx(0), "tete": rx(0),
    "epaule.G": rx(-66), "avant.G": rx(52), "pied_av.G": rx(0), "epaule.D": rx(-56), "avant.D": rx(62), "pied_av.D": rx(0),
    "cuisse.G": rx(-22), "jarret.G": rx(58), "pied_ar.G": rx(-10), "cuisse.D": rx(-12), "jarret.D": rx(64), "pied_ar.D": rx(-10),
}
SAUT_DESCENTE = {
    "dos": rx(20), "poitrail": rx(2), "bassin": rx(4), "cou": rx(-14), "tete": rx(-8),
    "epaule.G": rx(-46), "avant.G": rx(6), "pied_av.G": rx(20), "epaule.D": rx(-36), "avant.D": rx(10), "pied_av.D": rx(20),
    "cuisse.G": rx(30), "jarret.G": rx(34), "pied_ar.G": rx(10), "cuisse.D": rx(22), "jarret.D": rx(40), "pied_ar.D": rx(10),
}


def pose_saut(q, i, n):
    u = i / (n - 1)
    if u < 0.5:
        pose = A.melanger(SAUT_MONTEE, SAUT_SOMMET, lisse(0.0, 0.5, u))
    else:
        pose = A.melanger(SAUT_SOMMET, SAUT_DESCENTE, lisse(0.5, 1.0, u))
    _oreilles(q, pose, 26 - 30 * lisse(0.5, 1.0, u), 6)
    _ailes(q, pose, 26 - 52 * lisse(0.25, 0.85, u))
    pose.update(humain.souples(q, "saut", 0.0, u))
    pose["vol"] = 4 * 0.55 * q.k * u * (1 - u)
    return pose


def pose_glissade(q, i, n):
    """À plat ventre : les pattes avant tendues devant, les pattes arrière étirées derrière, le menton au ras du sol."""
    o = TAU * i / n
    pose = {"poitrail": rx(3), "bassin": rx(-3), "cou": rx(40), "tete": rx(-34 + 2 * math.sin(o))}
    for sfx, c in (("G", 1), ("D", -1)):
        pose["epaule." + sfx] = rx(-84 + 3 * c) @ ry(-c * 8)
        pose["avant." + sfx] = rx(4)
        pose["pied_av." + sfx] = rx(62)
        pose["cuisse." + sfx] = rx(72 - 3 * c) @ ry(-c * 10)
        pose["jarret." + sfx] = rx(32)
        pose["pied_ar." + sfx] = rx(40)
    _oreilles(q, pose, 34 + 3 * math.sin(o), 10)
    _ailes(q, pose, -6 + 2 * math.sin(o), 26)
    pose.update(humain.souples(q, "glissade", o))
    return pose


def pose_repos(q, i, n):
    """Debout, la tête penchée comme un chien qui écoute, la queue qui remue."""
    o = TAU * i / n
    s = math.sin(o)
    pose = {"poitrail": rx(-1.2 * s), "cou": rx(-3 + 1.5 * s), "tete": ry(7 + 2 * s) @ rz(10),
            "epaule.G": rx(-3), "epaule.D": rx(3), "cuisse.G": rx(3), "cuisse.D": rx(-3)}
    _oreilles(q, pose, 2 * math.sin(2 * o), 3 + 2 * math.sin(2 * o))
    _ailes(q, pose, 3 * s)
    pose.update(humain.souples(q, "repos", 2 * o))
    return pose


MOUVEMENTS = [("course", 16, pose_course), ("saut", 20, pose_saut),
              ("glissade", 12, pose_glissade), ("repos", 24, pose_repos)]
