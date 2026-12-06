"""Marionnette découpée dans un dessin du site.

Le dessin de course d'un héros est découpé en pièces (tête, tronc, bras, jambes, cape…). Ce que le dessin
ne montre pas (l'épaule sous le bras, le haut de la cuisse) est repeint, chaque pièce reçoit un os, et les
mouvements des modèles 3D sont reportés sur ces os. Les pièces sont étagées et bombées en profondeur : de
face on voit le dessin, et dès que le héros pivote un peu les pièces glissent les unes devant les autres.

Coordonnées : les points sont donnés en pixels du dessin (x vers la droite, y vers le bas). Le héros
regarde vers la droite. Dans Blender : X vers l'avant du héros, Z vers le haut, -Y vers le spectateur.
"""
import json
import math
import pathlib

import bpy
import numpy as np
from mathutils import Vector

import atelier as A
import humain

TAU = math.tau
ENCRE = 0.32           # quand sa couleur la plus vive est en dessous, un pixel est du trait
SOMBRE = 0.55          # trait et bord adouci du trait
PROCHE = 0.22          # écart de couleur que la découpe franchit sans s'arrêter


# ------------------------------------------------------------------- images

def charger(chemin):
    """Image -> tableau (h, w, 4) entre 0 et 1, première ligne en haut."""
    img = bpy.data.images.load(str(chemin), check_existing=False)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    return px.reshape(h, w, 4)[::-1].copy()


def enregistrer(px, chemin, nom="image"):
    h, w = px.shape[:2]
    img = bpy.data.images.new(nom, w, h, alpha=True)
    img.alpha_mode = "STRAIGHT"
    img.pixels.foreach_set(np.ascontiguousarray(px[::-1], dtype=np.float32).ravel())
    img.filepath_raw = str(chemin)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def dilater(m, n=1):
    m = m.copy()
    for k in range(n):
        p = np.pad(m, 1)
        m = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        if k % 2:      # un tour sur deux en diagonale aussi, pour un bord arrondi
            m |= p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
    return m


def eroder(m, n=1):
    return ~dilater(~m, n)


def flou(a, sigma):
    if sigma <= 0:
        return a
    r = max(1, int(3 * sigma + 0.5))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2).astype(np.float32)
    k /= k.sum()
    for axe in (0, 1):
        marge = [(r, r) if i == axe else (0, 0) for i in range(a.ndim)]
        p = np.pad(a, marge, mode="edge")
        n = a.shape[axe]
        a = sum(k[j] * (p[j:j + n] if axe == 0 else p[:, j:j + n]) for j in range(2 * r + 1))
    return a


def etendre(rgb, valide):
    """Prolonge les couleurs des pixels valides sur toute l'image, de proche en proche."""
    niveaux = []
    c = (rgb * valide[..., None]).astype(np.float32)
    p = valide.astype(np.float32)
    while True:
        niveaux.append((c, p))
        if max(c.shape[:2]) <= 1:
            break
        hh, ww = (c.shape[0] + 1) // 2, (c.shape[1] + 1) // 2
        cp = np.zeros((hh * 2, ww * 2, 3), np.float32)
        cp[:c.shape[0], :c.shape[1]] = c
        pp = np.zeros((hh * 2, ww * 2), np.float32)
        pp[:p.shape[0], :p.shape[1]] = p
        c, p = cp.reshape(hh, 2, ww, 2, 3).sum((1, 3)), pp.reshape(hh, 2, ww, 2).sum((1, 3))
    c, p = niveaux[-1]
    plein = c / np.maximum(p, 1e-6)[..., None]
    for c, p in reversed(niveaux[:-1]):
        haut = flou(np.repeat(np.repeat(plein, 2, 0), 2, 1)[:c.shape[0], :c.shape[1]], 0.8)
        plein = np.where(p[..., None] > 0, c / np.maximum(p, 1e-6)[..., None], haut)
    return np.where(valide[..., None], rgb, flou(plein, 1.2))


class Grille:
    """Formes simples tracées sur la grille des pixels du dessin."""

    def __init__(self, w, h):
        self.X, self.Y = np.meshgrid(np.arange(w, dtype=np.float32) + 0.5, np.arange(h, dtype=np.float32) + 0.5)

    def disque(self, c, r):
        return (self.X - c[0]) ** 2 + (self.Y - c[1]) ** 2 <= r * r

    def capsule(self, a, b, r):
        dx, dy = b[0] - a[0], b[1] - a[1]
        t = np.clip(((self.X - a[0]) * dx + (self.Y - a[1]) * dy) / max(dx * dx + dy * dy, 1e-6), 0, 1)
        return (self.X - (a[0] + t * dx)) ** 2 + (self.Y - (a[1] + t * dy)) ** 2 <= r * r

    def trait(self, points, largeur):
        m = self.disque(points[0], largeur / 2)
        for a, b in zip(points, points[1:]):
            m |= self.capsule(a, b, largeur / 2)
        return m

    def polygone(self, points):
        dedans = np.zeros(self.X.shape, bool)
        for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1]):
            if y0 == y1:
                continue
            croise = ((y0 <= self.Y) != (y1 <= self.Y)) & (self.X < x0 + (self.Y - y0) * (x1 - x0) / (y1 - y0))
            dedans ^= croise
        return dedans

    def forme(self, ajout):
        genre = ajout[0]
        if genre == "disque":
            return self.disque(ajout[1], ajout[2])
        if genre == "capsule":
            return self.capsule(ajout[1], ajout[2], ajout[3])
        return self.polygone(list(ajout[1]))


def decaler(a, dy, dx):
    """Tableau dont chaque case reçoit la valeur de sa voisine (y - dy, x - dx)."""
    out = np.zeros_like(a)
    h, w = a.shape[:2]
    out[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = a[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return out


def angle(seg):
    return math.degrees(math.atan2(seg[3] - seg[1], seg[2] - seg[0]))


def ecart(a, b):
    return (a - b + 180) % 360 - 180


# ---------------------------------------------------------------- marionnette

class Marionnette:
    def __init__(self, nom, dessin, sortie, echelle=1 / 300, origine=(256, 500), pas=8, titre=None):
        self.nom, self.titre = nom, titre or nom.capitalize()
        self.sortie = pathlib.Path(sortie)
        self.sortie.mkdir(parents=True, exist_ok=True)
        self.px = charger(dessin)
        self.h, self.w = self.px.shape[:2]
        assert self.h % pas == 0 and self.w % pas == 0
        self.g = Grille(self.w, self.h)
        self.s, self.origine, self.pas = echelle, origine, pas
        self.pieces, self.barrieres, self.rebuts, self.os, self.appuis = [], [], [], [], []
        self.cibles, self.echanges = {}, {}
        self.repos = None
        self.en_plus = None
        self.actions = {}

    # ---------------------------------------------------------- description
    def piece(self, nom, graines=(), os=None, ajouts=(), z=0.0, bombe=0.03, copie=None, decalage=(0, 0),
              teinte=None, net=2):
        """Pièces données du fond vers le devant. `graines` : traits tracés à l'intérieur de la pièce.
        `ajouts` : ce que le dessin cache, (forme…, trait, couleur) ; `trait` vrai pour border d'encre,
        `couleur` : un point du dessin où prendre la couleur (sinon la couleur voisine).
        `copie` : reprend une autre pièce, déplacée de `decalage` et assombrie par `teinte`.
        `net` : épaisseur (pixels) sous laquelle un lambeau au contact d'une autre pièce est retiré ; 0 garde tout."""
        self.pieces.append(dict(nom=nom, graines=list(graines), os=os or nom, ajouts=list(ajouts), z=z, bombe=bombe,
                                copie=copie, decalage=decalage, teinte=teinte, net=net))

    def barriere(self, points, largeur=2.0):
        self.barrieres.append((list(points), largeur))

    def jeter(self, points):
        self.rebuts.append(list(points))

    def un_os(self, nom, tete, queue, parent="tronc"):
        self.os.append((nom, tete, queue, parent))

    def appui(self, os, point):
        self.appuis.append((os, point))

    # --------------------------------------------------------------- découpe
    def decouper(self):
        rgb, alpha = self.px[..., :3], self.px[..., 3]
        clarte = rgb.max(2)
        opaque = alpha > 0.5
        mur = np.zeros(opaque.shape, bool)
        for points, largeur in self.barrieres:
            mur |= self.g.trait(points, largeur)
        libre = opaque & (clarte >= ENCRE) & ~mur
        vraies = [p for p in self.pieces if not p["copie"]]
        marques = np.zeros(opaque.shape, np.int16)
        REBUT = len(vraies) + 1
        for k, p in enumerate(vraies, 1):
            for graine in p["graines"]:
                marques[self.g.trait(graine, 2.0) & libre] = k
        for graine in self.rebuts:
            marques[self.g.trait(graine, 2.0) & libre] = REBUT
        sens = ((0, 1), (0, -1), (1, 0), (-1, 0))
        permis = {}
        for dy, dx in sens:
            voisin = decaler(rgb, dy, dx)
            permis[dy, dx] = libre & decaler(libre, dy, dx) & (np.sqrt(((rgb - voisin) ** 2).sum(2)) < PROCHE)
        # 1. Chaque graine gagne de proche en proche les pixels de sa couleur, sans franchir le trait.
        # 2. Les zones tramées, où la couleur varie trop, sont gagnées ensuite, toujours sans franchir le trait.
        # 3. Le trait et les îlots vont à la pièce la plus proche.
        franchissable = {s: libre & decaler(libre, *s) for s in sens}
        for passage in (permis, franchissable, {s: opaque for s in sens}):
            for _ in range(4000):
                change = False
                for dy, dx in sens:
                    candidat = decaler(marques, dy, dx)
                    m = (marques == 0) & (candidat > 0) & passage[dy, dx]
                    if m.any():
                        marques[m] = candidat[m]
                        change = True
                if not change:
                    break
        # 4. Du devant vers le fond, chaque pièce prend tout le trait qui la borde.
        sombre = opaque & (clarte < SOMBRE)
        trait = opaque & (clarte < ENCRE)
        pris = np.zeros(opaque.shape, bool)
        for k in range(len(vraies), 0, -1):
            m = marques == k
            vol = trait & dilater(m, 5) & ~m & ~pris & (marques > 0)
            marques[vol] = k
            pris |= marques == k
        self.marques, self.sombre, self.mur = marques, sombre, mur
        self.visible = {p["nom"]: marques == k for k, p in enumerate(vraies, 1)}
        encre = self.px[opaque & (clarte < 0.25)][:, :3]
        self.encre = np.median(encre, axis=0) if len(encre) else np.array([0.1, 0.08, 0.08], np.float32)
        return self

    def couleur_en(self, point, rayon=2):
        x, y = int(point[0]), int(point[1])
        zone = self.px[y - rayon:y + rayon + 1, x - rayon:x + rayon + 1, :3].reshape(-1, 3)
        return np.median(zone, axis=0)

    # -------------------------------------------------------------- peinture
    def peindre(self):
        """Complète chaque pièce : ce qui passe sous les pièces de devant, les calottes des articulations."""
        rgb = self.px[..., :3]
        grain = flou(np.random.default_rng(7).normal(0, 1, rgb.shape[:2]).astype(np.float32), 0.6)[..., None] * 0.045
        self.images, self.pleins = {}, {}
        vraies = [p for p in self.pieces if not p["copie"]]
        for rang, p in enumerate(vraies):
            vis = self.visible[p["nom"]]
            devant = np.zeros(vis.shape, bool)
            for q in vraies[rang + 1:]:
                devant |= self.visible[q["nom"]]
            bordure = vis & dilater(devant, 2)                # le bord qui touche une pièce de devant est repeint
            vis = vis & ~bordure
            if p["net"]:                                      # au contact d'une autre pièce, pas de lambeaux
                autres = (self.marques > 0) & ~self.visible[p["nom"]]
                franc = dilater(eroder(vis, p["net"]), p["net"]) & vis
                lambeaux = vis & ~franc & dilater(autres, 7)
                vis, bordure = vis & ~lambeaux, bordure | lambeaux
            plein = vis | (dilater(vis, 7) & (devant | bordure))   # la pièce continue un peu sous ses voisines
            avec_trait = np.zeros(vis.shape, bool)
            sans_trait = np.zeros(vis.shape, bool)
            valide = eroder(vis, 2) & ~self.sombre & (rgb.min(2) < 0.72)      # ni trait, ni reflet blanc
            if valide.sum() < 30:
                valide = vis & ~self.sombre
            aplats = []
            for ajout in p["ajouts"]:
                *forme, trait, couleur = ajout
                m = self.g.forme(forme)
                plein |= m
                if trait:
                    avec_trait |= m
                else:
                    sans_trait |= m
                voisins = valide & dilater(m, 8)
                if couleur is not None:
                    aplats.append((m, self.couleur_en(couleur)))
                elif forme[0] != "polygone" and voisins.sum() >= 12:
                    aplats.append((m, np.median(rgb[voisins], axis=0)))   # la couleur de la pièce près de là
            image = etendre(rgb, valide)
            for m, c in aplats:
                douceur = flou((m & ~vis).astype(np.float32), 1.5)[..., None]
                image = image * (1 - douceur) + c * douceur
            image = np.clip(image + grain, 0, 1)
            image = np.where(vis[..., None], rgb, image)
            bord = plein & ~eroder(plein, 2) & ~vis & avec_trait & ~dilater(sans_trait, 2)
            encre = np.clip(flou(bord.astype(np.float32), 0.6) * 1.9, 0, 1)[..., None] * (~vis)[..., None]
            image = image * (1 - encre) + self.encre * encre
            a = np.clip((flou(plein.astype(np.float32), 0.65) - 0.25) / 0.5, 0, 1)
            image = etendre(image, plein)                     # la couleur déborde : pas de liseré au bord
            self.images[p["nom"]] = np.dstack([image, a]).astype(np.float32)
            self.pleins[p["nom"]] = plein
        for p in self.pieces:
            if p["copie"]:
                source = self.images[p["copie"]].copy()
                if p["teinte"] is not None:
                    source[..., :3] *= np.array(p["teinte"], np.float32)
                self.images[p["nom"]] = source
                self.pleins[p["nom"]] = self.pleins[p["copie"]]
        return self

    def controle(self):
        """Deux images pour vérifier la découpe : les pièces en couleurs sur le dessin, puis l'atlas."""
        teintes = np.array([[0.9, 0.1, 0.1], [0.1, 0.7, 0.2], [0.1, 0.3, 0.95], [0.95, 0.8, 0.1], [0.8, 0.2, 0.9],
                            [0.1, 0.8, 0.85], [1.0, 0.5, 0.1], [0.5, 0.9, 0.1], [0.45, 0.3, 0.9], [0.95, 0.35, 0.6],
                            [0.2, 0.55, 0.5], [0.6, 0.45, 0.2], [0.35, 0.35, 0.35], [0.7, 0.7, 0.95]], np.float32)
        base = self.px[..., :3] * self.px[..., 3:4] + 0.6 * (1 - self.px[..., 3:4])
        couleur = teintes[(self.marques - 1) % len(teintes)]
        vue = np.where((self.marques > 0)[..., None], base * 0.45 + couleur * 0.55, base)
        vue[self.mur] = 1.0
        vue = np.repeat(np.repeat(vue, 2, 0), 2, 1)
        enregistrer(np.dstack([vue, np.ones(vue.shape[:2], np.float32)]), self.sortie / (self.nom + "-decoupe.png"))
        fond = np.array([0.58, 0.74, 0.62], np.float32)
        atlas = self.atlas[..., :3] * self.atlas[..., 3:4] + fond * (1 - self.atlas[..., 3:4])
        enregistrer(np.dstack([atlas, np.ones(atlas.shape[:2], np.float32)]), self.sortie / (self.nom + "-pieces.png"))

    # ----------------------------------------------------------------- atlas
    def ranger(self, largeur=1024, marge=3, ecart=10):
        """Range les pièces dans une seule image, assez écartées pour ne pas baver l'une sur l'autre en petit."""
        cadres = {}
        for p in self.pieces:
            ys, xs = np.nonzero(dilater(self.pleins[p["nom"]], marge))
            cadres[p["nom"]] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        x = y = rangee = 0
        places = {}
        for nom in sorted(cadres, key=lambda n: cadres[n][1] - cadres[n][3]):
            x0, y0, x1, y1 = cadres[nom]
            w, h = x1 - x0, y1 - y0
            if x + w > largeur:
                x, y, rangee = 0, y + rangee + ecart, 0
            places[nom] = (x, y)
            x += w + ecart
            rangee = max(rangee, h)
        hauteur = int(math.ceil((y + rangee) / 64) * 64)
        atlas = np.zeros((hauteur, largeur, 4), np.float32)
        for nom, (ax, ay) in places.items():
            x0, y0, x1, y1 = cadres[nom]
            atlas[ay:ay + y1 - y0, ax:ax + x1 - x0] = self.images[nom][y0:y1, x0:x1]
        self.atlas, self.cadres, self.places = atlas, cadres, places
        chemin = self.sortie / (self.nom + "-atlas.png")
        enregistrer(atlas, chemin)
        self.image = bpy.data.images.load(str(chemin))
        self.image.name = self.titre + " · pièces"
        return self

    # --------------------------------------------------------------- volumes
    def monde(self, x, y, profondeur=0.0):
        return Vector(((x - self.origine[0]) * self.s, -profondeur, (self.origine[1] - y) * self.s))

    def poids(self, p, pts):
        """{os: poids par sommet} pour une pièce. Rigide par défaut ; « chaine » et « souple » se déforment."""
        regle = p["os"]
        if isinstance(regle, str):
            return {regle: np.ones(len(pts), np.float32)}
        if regle[0] == "chaine":            # ("chaine", [os…], [points…]) : une étoffe le long d'une ligne
            _, noms, ligne = regle
            ligne = np.array(ligne, np.float32)
            meilleur, t = np.full(len(pts), 1e9, np.float32), np.zeros(len(pts), np.float32)
            for j in range(len(ligne) - 1):
                a, d = ligne[j], ligne[j + 1] - ligne[j]
                u = np.clip(((pts - a) @ d) / (d @ d), 0, 1)
                dist = np.hypot(*(pts - (a + u[:, None] * d)).T)
                mieux = dist < meilleur
                meilleur[mieux], t[mieux] = dist[mieux], (j + u)[mieux]
            out = {}
            for j, nom in enumerate(noms):
                out[nom] = np.clip(1 - np.abs(t - (j + 0.5)), 0, 1)
            out[noms[0]] = np.where(t < 0.5, 1.0, out[noms[0]])
            out[noms[-1]] = np.where(t > len(noms) - 0.5, 1.0, out[noms[-1]])
            return out
        _, fixe, mobile, base, pointe, force = regle   # ("souple", os fixe, os mobile, base, pointe, force)
        d = np.array(pointe, np.float32) - np.array(base, np.float32)
        u = np.clip(((pts - np.array(base, np.float32)) @ d) / (d @ d), 0, 1)
        w = (u * u * (3 - 2 * u) * force).astype(np.float32)
        return {fixe: 1 - w, mobile: w}

    def assembler(self):
        self.decouper().peindre().ranger()
        g, s = self.pas, self.s
        ah, aw = self.atlas.shape[:2]
        os_blender = [("racine", Vector((0, 0, 0)), Vector((0, 0, 0.2)), None)]
        for nom, tete, queue, parent in self.os:
            os_blender.append((nom, self.monde(*tete), self.monde(*queue), parent or "racine"))
        self.arm = A.squelette(self.titre + " · squelette", os_blender)
        self.parents = {nom: parent or "racine" for nom, _, _, parent in self.os}
        self.axes = {nom: math.degrees(math.atan2(tete[1] - queue[1], queue[0] - tete[0])) for nom, tete, queue, _ in self.os}
        self.matiere = self.matiere_rendu()
        self.objets = []
        for rang, p in enumerate(self.pieces):
            plein = dilater(self.pleins[p["nom"]], 2)
            cellules = plein.reshape(self.h // g, g, self.w // g, g).any((1, 3))
            noeuds, faces = {}, []
            for j, i in zip(*np.nonzero(cellules)):
                coins = ((i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j))
                faces.append([noeuds.setdefault(c, len(noeuds)) for c in coins])
            pts = np.array(sorted(noeuds, key=noeuds.get), np.float32) * g
            relief = np.sqrt(np.clip((flou(self.pleins[p["nom"]].astype(np.float32), 6.0) - 0.5) * 2, 0, 1))
            xi = np.clip(pts[:, 0].astype(int), 0, self.w - 1)
            yi = np.clip(pts[:, 1].astype(int), 0, self.h - 1)
            profondeur = p["z"] + p["bombe"] * relief[yi, xi]
            dx, dy = p["decalage"]
            x0, y0 = self.cadres[p["nom"]][:2]
            ax, ay = self.places[p["nom"]]
            verts = [self.monde(x + dx, y + dy, z) for (x, y), z in zip(pts, profondeur)]
            uv = np.stack([(ax + pts[:, 0] - x0) / aw, 1 - (ay + pts[:, 1] - y0) / ah], 1)
            maille = bpy.data.meshes.new("%02d %s" % (rang + 1, p["nom"]))
            maille.from_pydata(verts, [], faces)
            maille.update()
            couche = maille.uv_layers.new(name="UV")
            boucles = np.empty(len(maille.loops), np.int32)
            maille.loops.foreach_get("vertex_index", boucles)
            couche.data.foreach_set("uv", uv[boucles].astype(np.float32).ravel())
            maille.materials.append(self.matiere)
            objet = bpy.data.objects.new(maille.name, maille)
            bpy.context.scene.collection.objects.link(objet)
            for os, w in self.poids(p, pts + np.array([dx, dy], np.float32)).items():
                groupe = objet.vertex_groups.new(name=os)
                for k in np.nonzero(w > 0.001)[0]:
                    groupe.add([int(k)], float(w[k]), "REPLACE")
            A.attacher(objet, self.arm)
            self.objets.append(objet)
        self.sens = 1.0 if (A.ry(10) @ Vector((1, 0, 0))).z > 0 else -1.0
        return self

    def triangles(self):
        return sum(2 * len(o.data.polygons) for o in self.objets)

    def matiere_rendu(self):
        """Le dessin tel quel, sans lumière : il s'éclaire tout seul, là où l'image n'est pas transparente."""
        mat = bpy.data.materials.new("Dessin · rendu")
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        sortie = nt.nodes.new("ShaderNodeOutputMaterial")
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = self.image
        tex.extension = "CLIP"
        lumiere = nt.nodes.new("ShaderNodeEmission")
        vide = nt.nodes.new("ShaderNodeBsdfTransparent")
        melange = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(tex.outputs["Color"], lumiere.inputs["Color"])
        nt.links.new(tex.outputs["Alpha"], melange.inputs["Fac"])
        nt.links.new(vide.outputs[0], melange.inputs[1])
        nt.links.new(lumiere.outputs[0], melange.inputs[2])
        nt.links.new(melange.outputs[0], sortie.inputs["Surface"])
        mat.use_backface_culling = False
        return mat

    # ------------------------------------------------------------ mouvements
    def suivre(self, os, source, mode="absolu", reglage=None):
        """Relie un os de la marionnette à un os du modèle 3D.
        absolu : même direction que l'os 3D. ecart : s'écarte du dessin comme l'os 3D s'écarte de sa course
        moyenne. semelle : la semelle (dessinée à `reglage` degrés) suit celle du pied 3D."""
        self.cibles[os] = (mode, source, reglage)

    def direction(self, image, source):
        if isinstance(source, str):
            return angle(image[source])
        a, b = source                      # du début d'un os à la fin d'un autre
        return angle(image[a][:2] + image[b][2:])

    def lire_releve(self, chemin):
        with open(chemin, encoding="utf-8") as f:
            self.releve = json.load(f)
        course = self.releve["mouvements"]["course"]
        self.moyennes = {}
        for os, (mode, source, _) in self.cibles.items():
            if mode == "ecart":
                angles = [math.radians(self.direction(f, source)) for f in course]
                self.moyennes[os] = math.degrees(math.atan2(sum(map(math.sin, angles)), sum(map(math.cos, angles))))
        repos = self.releve["repos"]
        jambe3d = sum(math.hypot(repos[n][2] - repos[n][0], repos[n][3] - repos[n][1]) for n in ("cuisse.D", "tibia.D"))
        longueurs = {nom: math.hypot(q[0] - t[0], q[1] - t[1]) for nom, t, q, _ in self.os}
        self.rapport = (longueurs["cuisse_P"] + longueurs["tibia_P"]) * self.s / jambe3d

        def bas(f):
            return min(f[n][k] for n in ("pied.D", "pied.G") for k in (1, 3))
        self.sol3d = min(bas(f) for f in course)
        self.bas3d = bas

    def vers(self, os, phi):
        """Rotation qui amène l'os dans la direction phi (degrés, 0 vers l'avant, 90 vers le haut)."""
        return ecart(phi, self.axes[os])

    def angles(self, mouvement, i, n):
        """Rotation de chaque os par rapport au dessin, en degrés, sens inverse des aiguilles."""
        if mouvement == "repos" and self.repos:
            monde, locaux, vol = self.repos(self, i, n)
        else:
            f = self.releve["mouvements"][mouvement][i]
            monde, locaux = {}, {}
            for os, (mode, source, reglage) in self.cibles.items():
                if isinstance(source, str):
                    source = self.echanges.get(mouvement, {}).get(source, source)
                phi = self.direction(f, source)
                if mode == "absolu":
                    monde[os] = ecart(phi, self.axes[os])
                elif mode == "ecart":
                    monde[os] = ecart(phi, self.moyennes[os])
                else:
                    monde[os] = ecart(phi, angle(self.releve["repos"][source])) - reglage
            vol = max(0.0, self.bas3d(f) - self.sol3d) * self.rapport if mouvement != "glissade" else 0.0
        if self.en_plus:
            for os, valeur in self.en_plus(self, mouvement, i, n).items():
                if os in monde:
                    monde[os] += valeur
                else:
                    locaux[os] = locaux.get(os, 0.0) + valeur
        return monde, locaux, vol

    def pose(self, monde, locaux):
        pose = {}
        for nom, _, _, parent in self.os:
            if nom in monde:
                d = monde[nom] - monde.get(parent or "racine", 0.0)
            else:
                d = locaux.get(nom, 0.0)
            pose[nom] = A.ry(self.sens * d)
        return pose

    def point_bas(self):
        bas = 1e9
        for os, point in self.appuis:
            b = self.arm.data.bones[os]
            bas = min(bas, (self.arm.pose.bones[os].matrix @ b.matrix_local.inverted() @ self.monde(*point)).z)
        return bas

    def cuire(self, mouvement, images, boucle=True):
        arm = self.arm
        arm.animation_data_create()
        action = bpy.data.actions.new("%s · %s" % (self.titre, mouvement))
        arm.animation_data.action = action
        for i in range(images + (1 if boucle else 0)):
            monde, locaux, vol = self.angles(mouvement, i % images, images)
            pose = self.pose(monde, locaux)
            A.poser(arm, pose)
            bpy.context.view_layer.update()
            pose["racine:loc"] = Vector((0, 0, vol - self.point_bas()))
            A.poser(arm, pose)
            for pb in arm.pose.bones:
                pb.keyframe_insert("rotation_quaternion", frame=i + 1, group=pb.name)
                pb.keyframe_insert("location", frame=i + 1, group=pb.name)
        creneau = arm.animation_data.action_slot
        arm.animation_data.action = None
        A.poser(arm, {})
        self.actions[mouvement] = (images, action, creneau)

    def animer(self, releve):
        self.lire_releve(releve)
        for mouvement, images, _ in humain.MOUVEMENTS:
            self.cuire(mouvement, images, boucle=mouvement != "saut")
        return self

    # ---------------------------------------------------------------- rendus
    def filmer(self, mouvement, images_voulues, dossier, taille=(420, 420), champ=2.1, centre=(0.05, 0.78), lacet=0.0):
        scene = bpy.context.scene
        images, action, creneau = self.actions[mouvement]
        A.jouer(self.arm, action, creneau)
        self.arm.rotation_euler = (0, 0, math.radians(lacet))
        self.cam.location = (centre[0], -12, centre[1])
        self.cam.rotation_euler = (math.pi / 2, 0, 0)
        self.cam.data.ortho_scale = champ
        self.cam.data.clip_end = 60
        scene.render.resolution_x, scene.render.resolution_y = taille
        chemins = []
        for k, i in enumerate(images_voulues):
            scene.frame_set(i % images + 1)
            chemin = self.sortie / dossier / ("%s-%02d.png" % (mouvement, k))
            A.rendre(chemin)
            chemins.append(chemin)
        self.arm.rotation_euler = (0, 0, 0)
        return chemins

    def produire(self, etape="tout"):
        if etape == "decoupe":
            self.decouper().peindre().ranger().controle()
            print("TERMINE", self.nom, etape)
            return
        self.assembler()
        self.controle()
        self.animer(self.sortie.parent / "mouvements-bipede.json")
        self.cam = A.studio("EEVEE", 32)
        if etape in ("poses", "tout"):
            vues = (self.filmer("course", (0, 3, 5, 8, 10, 13, 15, 18), "controle")
                    + self.filmer("saut", (0, 6, 12, 19), "controle", champ=2.7, centre=(0.05, 1.05))
                    + self.filmer("glissade", (0, 6), "controle")
                    + self.filmer("repos", (0, 12), "controle"))
            A.planche(vues, 8, self.sortie / (self.nom + "-poses.png"))
            biais = self.filmer("course", (0, 5, 10, 15), "biais", lacet=-28) + self.filmer("course", (0, 5, 10, 15), "biais+", lacet=28)
            A.planche(biais, 8, self.sortie / (self.nom + "-biais.png"))
        if etape == "tout":
            vues = self.filmer("course", range(self.actions["course"][0]), "course")
            A.planche(vues, 10, self.sortie / (self.nom + "-course.png"))
        if etape in ("tout", "glb"):
            self.exporter()
        print("TRIANGLES", self.triangles())
        print("TERMINE", self.nom, etape)

    # ---------------------------------------------------------------- export
    def exporter(self):
        """Fichier Blender (un mouvement par piste) puis GLB pour les jeux."""
        arm = self.arm
        arm.animation_data.action = None
        for nom, (images, action, creneau) in self.actions.items():
            piste = arm.animation_data.nla_tracks.new()
            piste.name = nom
            bande = piste.strips.new(nom, 1, action)
            if creneau is not None:
                bande.action_slot = creneau
        self.image.pack()
        scene = bpy.context.scene
        scene.frame_start, scene.frame_end = 1, self.actions["course"][0]
        scene.render.fps = 30
        bpy.ops.wm.save_as_mainfile(filepath=str(self.sortie / (self.titre + " dessiné.blend")), compress=True)
        jeu = bpy.data.materials.new("Dessin")
        jeu.use_nodes = True
        nt = jeu.node_tree
        bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = self.image
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
        jeu.use_backface_culling = False
        for o in self.objets:
            o.data.materials[0] = jeu
        A.poser(arm, {})
        for o in bpy.context.scene.objects:
            o.select_set(o is arm or o in self.objets)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.export_scene.gltf(filepath=str(self.sortie / (self.nom + ".glb")), export_format="GLB", use_selection=True,
                                  export_animations=True, export_animation_mode="NLA_TRACKS",
                                  export_anim_slide_to_zero=True, export_extras=False,
                                  export_image_format="AUTO", export_yup=True)


def ecarts_souples(genre, mouvement, i, n, reference="course"):
    """De combien chaque maillon d'une pièce souple se lève par rapport à sa course moyenne (degrés)."""
    base, ampleur, _ = humain.SOUPLE[genre][mouvement]
    repere = humain.SOUPLE[genre][reference][0]
    out = []
    for j in range(4):
        if mouvement == "saut":
            u = i / (n - 1)
            a, b, c = (cle[j] for cle in base)
            valeur = a + (b - a) * A.lisse(0, 0.5, u) if u < 0.5 else b + (c - b) * A.lisse(0.5, 1, u)
        else:
            phase = TAU * i / n * (2 if mouvement == "course" else 1)
            valeur = base[j] + ampleur[j] * math.sin(phase - 0.9 * j)
        out.append(valeur - repere[j])
    return out
