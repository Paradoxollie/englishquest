"""Essai de pelage et d'expression sur l'Ollie de Claude, pour la même armature."""
import math

import bpy
import numpy as np
from mathutils import Vector

import atelier as A
import visage as F
from animal import Quadrupede
from humain import V
from persos import ollie


PALETTE = {
    **ollie.PALETTE, "pelage": "#211f26", "poil": "#353239", "reflet": "#464148",
    "feu": "#bba78e", "creme": "#e6dac7", "oreille": "#705859", "truffe": "#161419",
}


def pinceau(toile, points, largeur, couleur):
    """Un coup de pinceau effilé sur la texture, en degrés de longitude et latitude."""
    courbe = np.asarray(points, dtype=float)
    bas, haut = courbe.min(axis=0) - largeur - 1, courbe.max(axis=0) + largeur + 1
    x0, x1 = np.searchsorted(toile.X[0], [bas[0], haut[0]])
    y0, y1 = np.searchsorted(toile.Y[:, 0], [bas[1], haut[1]])
    zone = np.s_[y0:y1, x0:x1]
    x, y = toile.X[zone], toile.Y[zone]
    distance = np.full(x.shape, np.inf)
    t = np.linspace(0, 1, 17)[:, None]
    ligne = (1 - t)**2 * courbe[0] + 2 * t * (1 - t) * courbe[1] + t**2 * courbe[2]
    for i, (p, q) in enumerate(zip(ligne, ligne[1:])):
        dx, dy = q - p
        f = np.clip(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1)
        rayon = largeur * np.sin(math.pi * (i + f) / (len(ligne) - 1))**0.72
        distance = np.minimum(distance, np.hypot(x - p[0] - f * dx, y - p[1] - f * dy) - rayon)
    alpha = np.clip(0.5 - distance / toile.aa, 0, 1)[..., None]
    toile.px[zone] = toile.px[zone] * (1 - alpha) + np.asarray(A.srgb(couleur)) * alpha


def peindre_visage(t):
    t.remplir(t.ellipse(0, -38, 24, 14), "#af9981", flou=5)
    for c in (-1, 1):
        t.remplir(t.ellipse(c * 25, -5, 15, 11, c * 12), "#413739", flou=8)
        t.remplir(t.ellipse(c * 19, -31, 16, 5, c * 12), "#887969", alpha=0.66, flou=7)
        t.remplir(t.ellipse(c * 20, 23, 4.1, 2.4, c * 18), "#a48d75", flou=2.8)
        for debut, milieu, fin, epaisseur, couleur in (
            ((6, 37), (15, 45), (29, 42), 1.4, "#302d34"),
            ((26, 40), (35, 40), (47, 29), 0.8, "#343137"),
            ((24, -16), (34, -16), (42, -12), 1.2, "#40393b"),
            ((33, -21), (44, -17), (51, -12), 0.65, "#453b39"),
            ((13, -32), (24, -34), (34, -28), 1.2, "#9d8b76"),
            ((22, -35), (29, -34), (38, -29), 0.65, "#87786c"),
            ((46, 6), (57, 9), (67, 16), 1.1, "#2c2930"),
        ):
            pinceau(t, [(c * x, y) for x, y in (debut, milieu, fin)], epaisseur, couleur)
    F.yeux(t, x=26, y=2, largeur=12.8, hauteur=10.6, iris="#70472b", taille_iris=10.0,
           paupiere=9.9, incline=7, blanc="#ded1be", trait="#17151b", fard=1.0)


class OllieRetouche(Quadrupede):
    def animer(self, mouvements=None):
        actions = super().animer(mouvements)
        # Le .blend est enregistré avant l'ajout des pistes NLA destinées au GLB.
        for _, action, _ in actions.values():
            action.use_fake_user = True
        cam = bpy.context.scene.camera
        if cam:
            centre = (0, 0.035, 0.495)
            A.viser(cam, 43, centre, 1.45, (840, 840), elevation=5)
            for area in bpy.context.screen.areas:
                if area.type == "VIEW_3D":
                    vue = area.spaces.active
                    vue.region_3d.view_location = centre
                    vue.region_3d.view_rotation = cam.rotation_euler.to_quaternion()
                    vue.region_3d.view_distance = 1.85
                    vue.region_3d.view_perspective = "ORTHO"
                    vue.shading.type = "MATERIAL"
                    vue.overlay.show_overlays = False
        return actions

    def tete(self, peindre, fond=None, toile=(2048, 1024)):
        super().tete(peindre_visage, fond, toile)

    def meche(self, points, largeur, normale, mat, os, epaisseur=0.32, trait=0.0025):
        profil = (0.34, 0.94, 1.0, 0.54, 0.035)
        sections = [(largeur * f, largeur * f * epaisseur) for f in profil]
        self.s.tube(points, sections, mat, os, seg=6 if largeur < 0.025 * self.k else 8,
                    lissage=9, debut="plat", fin="plat",
                    avant=normale, trait=trait)

    def oreilles(self, mat, **options):
        super().oreilles(mat, **options)
        # Peindre le duvet sur la face interne, depuis son bord jusque dans le pavillon.
        t = A.Toile(384, 384, self.palette["oreille"])
        t.remplir(t.ellipse(0, -45, 93, 30), "#524149", alpha=0.85, flou=19)
        t.remplir(t.ellipse(-10, 4, 57, 34, 12), "#896b66", alpha=0.48, flou=20)
        for cote, hauteurs in ((-1, (-54, -37, -17, 7)), (1, (-62, -44, -30, -10, 11))):
            for i, y in enumerate(hauteurs):
                bout = (34, 48, 41)[i % 3]
                pinceau(t, [(cote * 126, y - 10), (cote * 81, y - 8), (cote * bout, y + 9)],
                        2.8 if i % 2 else 4.0, "#524147")
                pinceau(t, [(cote * 123, y - 7), (cote * 86, y - 5), (cote * (bout + 12), y + 9)],
                        1.2, "#94736b")
        self.images["oreille"] = t.image("Duvet des oreilles", str(self.sortie / "duvet-oreilles.png"))
        largeur = options["largeur"] * self.k
        mat_interne = self.s.matieres.index(options["interieur"])
        for face in self.s.bm.faces:
            if face.material_index != mat_interne:
                continue
            cote = 1 if face.verts[0].co.x > 0 else -1
            sfx = "G" if cote == 1 else "D"
            base, bout = self._oreilles[sfx]
            axe = bout - base
            travers = axe.cross(V(0, -1, 0)).normalized() * cote
            for boucle in face.loops:
                p = boucle.vert.co - base
                boucle[self.s.uv].uv = (0.5 + p.dot(travers) / (2 * largeur), p.dot(axe) / axe.length_squared)

    def touffe(self, base, sens, longueur, rayon, mat, os, courbe=(0, 0, 0)):
        if os not in ("oreille.G", "oreille.D", "tete"):
            return super().touffe(base, sens, longueur, rayon, mat, os, courbe)
        cote = 1 if base.x > 0 else -1
        oreille = os.startswith("oreille")
        normale = V(0.30 * cote, -1, 0.14).normalized()
        sens = Vector(sens).normalized()
        longueur *= self.k
        largeur = rayon * self.k * (0.78 if oreille else 0.87)
        for secondaire in (False, True):
            depart = base - sens * 0.017 * self.k
            depart += normale * (0.005 if secondaire else -0.002) * self.k
            axe = sens * longueur * (0.85 if secondaire else 1.1)
            pli = Vector(courbe) + V(0.05 * cote, 0.14, -0.44 if secondaire else -0.24)
            points = [depart + axe * u + pli * longueur * u**2
                      + V(0, 0, (0.15 if secondaire else 0.10) * longueur * math.sin(math.pi * u))
                      for u in (0, 0.26, 0.50, 0.77, 1.0)]
            self.meche(points, largeur * (0.47 if secondaire else 1), normale,
                       "poil" if secondaire else "pelage", os)

    def queue(self, mat, points, rayons, genre="queue"):
        pts = [Vector(p) for p in points]
        poids = self.chaine("queue", pts, "bassin", genre=genre)
        centres = A.catmull(pts, 33)
        sections = A.catmull([Vector((r * self.k, r * self.k)) for r in rayons], len(centres))
        tangent = (centres[-1] - centres[-2]).normalized()
        for avance, chute, rayon in ((0.035, 0.006, 0.046), (0.070, 0.02, 0.034),
                                    (0.100, 0.043, 0.018), (0.118, 0.068, 0.003)):
            centres.append(pts[-1] + (tangent * avance + V(0, 0, -chute)) * self.k)
            sections.append((rayon * self.k, rayon * self.k))
        self.s.tube(centres, sections, mat, poids, seg=20, trait=0.005 * self.k)
        self.haut = max(self.haut, max(p.z for p in pts) + 0.14 * self.k)
        return pts, poids

    def panache(self, mat, pts, poids, rayons, **options):
        # Le poil suit l'arc déjà porté par les quatre os de la queue. Les pointes libres
        # prolongent la tangente puis retombent légèrement à l'intérieur de la boucle.
        ligne = A.catmull(pts, 81)
        sections = A.catmull([Vector((r * self.k, 0)) for r in rayons], len(ligne))

        def surface(u, angle, relief):
            i = round(min(1, u) * (len(ligne) - 1))
            tangent = (ligne[min(i + 1, len(ligne) - 1)] - ligne[max(i - 1, 0)]).normalized()
            dehors = V(0, tangent.z, -tangent.y)
            normale = dehors * math.cos(angle) + V(math.sin(angle), 0, 0)
            point = ligne[i] + normale * (sections[i].x + relief)
            avance = max(0, u - 1) * 0.72 * self.k
            point += tangent * avance + V(0, 0, -4.5 * avance**2 / self.k)
            return point, normale

        for cote in (-1, 1):
            for debut, fin, angle, torsion, largeur, relief, teinte in (
                (0.02, 0.43, 76, -28, 0.039, 0.024, "pelage"),
                (0.10, 0.51, 113, -17, 0.028, 0.022, "poil"),
                (0.18, 0.62, 38, -20, 0.048, 0.047, "pelage"),
                (0.27, 0.77, 89, -35, 0.046, 0.023, "poil"),
                (0.42, 0.83, 34, -24, 0.041, 0.045, "pelage"),
                (0.43, 0.94, 122, -18, 0.042, 0.017, "pelage"),
                (0.54, 1.08, 79, -32, 0.050, 0.021, "poil"),
                (0.60, 1.13, 18, -5, 0.048, 0.030, "pelage"),
                (0.68, 1.20, 116, -29, 0.038, 0.018, "pelage"),
                (0.75, 1.17, 52, 18, 0.032, 0.018, "poil"),
            ):
                points, normales = [], []
                for f in (0.0, 0.25, 0.50, 0.78, 1.0):
                    a = math.radians(cote * (angle + torsion * f))
                    saillie = -0.020 * (1 - f) + relief * f**2
                    p, normale = surface(debut + (fin - debut) * f, a, saillie * self.k)
                    points.append(p)
                    normales.append(normale)
                self.meche(points, largeur * self.k, normales[0], teinte, poids,
                           epaisseur=0.55, trait=0.002 * self.k)
                if teinte == "poil":
                    reflet = [p + n * (e * largeur * self.k) for p, n, e in
                              zip(points, normales, (0.10, 0.50, 0.53, 0.26, 0.0))]
                    self.meche(reflet, 0.006 * self.k, normales[0], "reflet", poids, trait=0)

    def museau(self, mat, **options):
        # Le sourire suit le volume arrondi du museau, jusqu'au coin des joues.
        options["sourire"] = None
        bout = super().museau(mat, **options)
        a, b = [v * self.k for v in options["rayons"]]
        effile = options.get("effile", 0.78)
        af, bf = a * effile, b * effile
        pente = options.get("pique", 0.14)
        vers_nez = V(0, -1, -pente).normalized()
        vers_haut = V(0, -pente, 1).normalized()
        capuchon = (af + bf) / 2
        for cote in (-1, 1):
            points = []
            for angle, hauteur in ((0, -0.27), (24, -0.42), (49, -0.46), (72, -0.34), (89, -0.17)):
                rad = math.radians(angle)
                tour = math.sqrt(1 - hauteur**2)
                points.append(bout + V(cote * af * tour * math.sin(rad), 0, 0)
                              + vers_nez * capuchon * tour * math.cos(rad) + vers_haut * bf * hauteur)
            points.append(bout - vers_nez * 0.022 * self.k + V(cote * a * 0.91, 0, 0) + vers_haut * 0.002 * self.k)
            self.s.tube(points, [r * self.k for r in (0.0026, 0.0030, 0.0035, 0.0036, 0.0034, 0.0015)],
                        "truffe", "tete", seg=8, lissage=14, trait=0)
            for angle, hauteur in ((39, 0.02), (55, 0.15), (67, 0.01)):
                rad = math.radians(angle)
                tour = math.sqrt(1 - hauteur**2)
                p = (bout + V(cote * af * tour * math.sin(rad), 0, 0)
                     + vers_nez * capuchon * tour * math.cos(rad) + vers_haut * bf * hauteur)
                self.s.boule(p, V(0.0016, 0.0016, 0.0015) * self.k, "poil", "tete", u=6, v=4, trait=0)
        return bout


def construire(sortie):
    q = OllieRetouche("Ollie-retouche", PALETTE, sortie, longueur=0.86, pattes=0.72, tete=0.92, port=0.50)
    ollie.habiller(q)
    ollie.foulard(q)
    return q
