"""Héros dont la forme vient d'un générateur image→3D, et non plus d'un modelage par code.

Le dessin du héros en pose neutre (bras écartés) est confié à un générateur (`outils/image_vers_3d.py`),
qui rend une statuette. Ce module en fait un personnage de l'atelier : même squelette, mêmes mouvements,
même contour encré et même export que les héros de `humain.py`.

    fiche (generes/<nom>.py)  ->  Genere(...)  ->  assembler()  ->  production.produire(...)

La statuette arrive bras écartés ; les mouvements de l'atelier partent de bras le long du corps. Le
squelette est donc posé sur la statuette telle qu'elle est, puis les bras et les jambes sont ramenés à
la pose de départ de l'atelier et cette pose devient la pose de repos.
"""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import atelier as A
from humain import ENCRE, Humain, V


CADRE = (1024, 1536)      # taille des vues à colorier


def cadre(hauteur):
    """Champ et centre de la caméra sans perspective des vues à colorier : le personnage occupe 88 % de la
    hauteur de l'image, pieds à 6 % du bas."""
    champ_vertical = hauteur / 0.88
    return champ_vertical, (0.0, 0.0, hauteur / 2)


def refermer(obj, pas, joint=0.003):
    """Fait d'une statuette creuse un volume plein, à la surface fermée et d'un seul tenant.

    TRELLIS.2 rend une coquille à double paroi (3 à 4 mm entre les deux), percée de petits trous et semée
    de faces internes : la moitié des triangles sont à l'intérieur, l'allègement se répartit mal et les
    poids automatiques de Blender échouent. La coquille est d'abord gonflée de `joint` mètres, ce qui
    bouche ses trous ; reconstruite par cubes de `pas` mètres, elle devient pleine ; elle est ensuite
    dégonflée d'autant et reconstruite une seconde fois, ce qui efface les plis du dégonflage. Les creux
    de moins de deux `joint` de large sont comblés. Les miettes détachées (moins de 2 % des sommets) sont
    ôtées. La surface avant et après est affichée : un volume plein en a à peu près la moitié."""
    def aire():
        return sum(p.area for p in obj.data.polygons)

    def gonfler(d):
        mesh = obj.data
        n = len(mesh.vertices)
        co = np.empty(n * 3, dtype=np.float32)
        normales = np.empty(n * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        mesh.vertices.foreach_get("normal", normales)
        mesh.vertices.foreach_set("co", co + d * normales)
        mesh.update()

    def cubes():
        mod = obj.modifiers.new("Refaire", "REMESH")
        mod.mode = "VOXEL"
        mod.voxel_size = pas
        mod.adaptivity = 0.0
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)

    avant = aire()
    gonfler(joint)
    cubes()
    gonfler(-joint)
    cubes()

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    reste, total, miettes = set(bm.verts), len(bm.verts), []
    while reste:
        pile = [reste.pop()]
        ile = list(pile)
        while pile:
            for e in pile.pop().link_edges:
                for v in e.verts:
                    if v in reste:
                        reste.discard(v)
                        pile.append(v)
                        ile.append(v)
        if len(ile) < 0.02 * total:
            miettes.extend(ile)
    if miettes:
        bmesh.ops.delete(bm, geom=miettes, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    print("SURFACE refaite : %.2f m² avant, %.2f m² après" % (avant, aire()))


def importer(chemin, hauteur, tourner=0.0, triangles=None, miroir=False, avance=0.0, refaire=None,
             joint=0.003):
    """Charge la statuette, la tourne face à −Y, la pose pieds au sol et la met à la hauteur voulue.

    `tourner` : degrés autour de la verticale si le générateur ne la rend pas de face.
    `triangles` : nombre de triangles à garder (None : tout garder).
    `avance` : mètres ajoutés en y après le centrage, quand une cape qui pend jusqu'aux cuisses fausse l'axe
    trouvé tout seul (le mesurer avec outils/coupes.py : c'est l'opposé du y du milieu des cuisses). Les
    dessins se reportent d'une boîte à l'autre : ce décalage ne change rien à la peinture.
    `refaire` : taille en mètres des cubes (0,003 convient) si la statuette est creuse et doit être refaite
    en volume plein avant l'allègement ; `joint` : de combien elle est gonflée pour boucher ses trous. Voir
    `refermer`.

    Le placement se fait sur la statuette entière, avant tout allègement : `outils/coupes.py`, qui ne
    l'allège pas, mesure donc dans le même repère que la fabrication.
    """
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(chemin))
    mailles = [o for o in bpy.data.objects if o not in avant and o.type == "MESH"]
    for o in bpy.context.scene.objects:
        o.select_set(o in mailles)
    bpy.context.view_layer.objects.active = mailles[0]
    if len(mailles) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    for o in [o for o in bpy.data.objects if o not in avant and o is not obj]:
        bpy.data.objects.remove(o)
    obj.rotation_mode = "XYZ"
    obj.rotation_euler.z += math.radians(tourner)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # La peinture d'origine de la statuette ne sert pas : sans cela elle resterait la matière de ses faces.
    obj.data.materials.clear()

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    if miroir:
        bmesh.ops.scale(bm, vec=(-1, 1, 1), verts=bm.verts)
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()

    co = np.empty(len(obj.data.vertices) * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    bas, haut = co[:, 2].min(), co[:, 2].max()
    k = hauteur / (haut - bas)
    # L'axe du corps se prend sur les cuisses (entre 38 et 46 % de la hauteur, près du milieu) : ni les
    # mains ni la pointe des pieds ne le décalent. Les hanches tombent ainsi à y = 0, sauf sous une cape
    # qui descend jusque-là (voir `avance`).
    h = haut - bas
    large = (co[:, 0].min() + co[:, 0].max()) / 2
    cuisses = co[(co[:, 2] > bas + 0.38 * h) & (co[:, 2] < bas + 0.46 * h) & (np.abs(co[:, 0] - large) < 0.15 * h)]
    milieu_x = (cuisses[:, 0].min() + cuisses[:, 0].max()) / 2
    milieu_y = (cuisses[:, 1].min() + cuisses[:, 1].max()) / 2
    co = (co - (milieu_x, milieu_y, bas)) * k
    co[:, 1] += avance
    obj.data.vertices.foreach_set("co", co.ravel())
    obj.data.update()

    if refaire:
        refermer(obj, refaire, joint)
    if triangles and len(obj.data.polygons) > triangles:
        mod = obj.modifiers.new("Alléger", "DECIMATE")
        mod.ratio = triangles / len(obj.data.polygons)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


# Direction des membres au repos dans humain.py, côté gauche (x positif) : de l'épaule au poignet et de la
# hanche à la cheville. Les mouvements de l'atelier supposent cette pose de départ.
REPOS = {"bras": Vector((0.074, -0.002, -0.378)), "jambe": Vector((0.007, 0.002, -0.658))}


def lisse(a, b, x):
    """Passage en douceur de 0 (en a) à 1 (en b), sur des tableaux."""
    t = np.clip((np.asarray(x, dtype=np.float32) - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def voisins(mesh):
    aretes = np.empty(len(mesh.edges) * 2, dtype=np.int64)
    mesh.edges.foreach_get("vertices", aretes)
    return aretes.reshape(-1, 2)


def iles(n, aretes, garde):
    """Numérote les morceaux reliés entre eux parmi les sommets `garde` (−1 ailleurs)."""
    suivants = [[] for _ in range(n)]
    for a, b in aretes[garde[aretes[:, 0]] & garde[aretes[:, 1]]]:
        suivants[a].append(b)
        suivants[b].append(a)
    numero = np.full(n, -1, dtype=np.int64)
    courant = 0
    for depart in np.nonzero(garde)[0]:
        if numero[depart] >= 0:
            continue
        pile = [depart]
        numero[depart] = courant
        while pile:
            s = pile.pop()
            for t in suivants[s]:
                if numero[t] < 0:
                    numero[t] = courant
                    pile.append(t)
        courant += 1
    return numero, courant


def charger(chemin):
    """Image en tableau (lignes du bas vers le haut, comme les coordonnées de texture)."""
    image = bpy.data.images.load(str(chemin))
    w, h = image.size
    px = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(px)
    bpy.data.images.remove(image)
    return px.reshape(h, w, 4)[:, :, :3].copy()


def decaler(t, dy, dx, vide=0):
    """Tableau décalé d'un pixel, sans retour par le bord opposé."""
    r = np.full_like(t, vide)
    h, w = t.shape[:2]
    r[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = t[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return r


CROIX = ((0, 1), (0, -1), (1, 0), (-1, 0))


def detourer(px, ecart=0.16):
    """Rend le masque du personnage : tout ce que le fond uni ne touche pas depuis les bords de l'image."""
    fond = np.median(np.concatenate([px[:6].reshape(-1, 3), px[-6:].reshape(-1, 3)]), axis=0)
    teinte = fond - fond.mean()
    if float(teinte @ teinte) > 0.1:
        # Fond vif (vert d'incrustation) : tout pixel qui tire nettement vers cette teinte est du fond, même
        # enfermé entre deux mèches. Le personnage ne doit donc porter aucune couleur voisine.
        return ((px - px.mean(axis=2, keepdims=True)) @ teinte) / float(teinte @ teinte) < 0.35
    pareil = np.abs(px - fond).max(axis=2) < ecart
    atteint = np.zeros(pareil.shape, dtype=bool)
    atteint[0], atteint[-1], atteint[:, 0], atteint[:, -1] = pareil[0], pareil[-1], pareil[:, 0], pareil[:, -1]
    while True:
        plus = atteint.copy()
        for dy, dx in CROIX:
            plus |= decaler(atteint, dy, dx, False)
        plus &= pareil
        if plus.sum() == atteint.sum():
            break
        atteint = plus
    return ~atteint


def etaler(px, valide, tours):
    """Étend les couleurs valides sur les pixels voisins qui ne le sont pas, de proche en proche."""
    px, valide = px.copy(), valide.copy()
    for _ in range(tours):
        somme = np.zeros_like(px)
        nombre = np.zeros(valide.shape, dtype=np.float32)
        for dy, dx in CROIX:
            v = decaler(valide, dy, dx, False)
            somme += decaler(px, dy, dx) * v[..., None]
            nombre += v
        nouveau = ~valide & (nombre > 0)
        if not nouveau.any():
            break
        px[nouveau] = somme[nouveau] / nombre[nouveau][:, None]
        valide |= nouveau
    return px, valide


class Genere(Humain):
    """Personnage dont le corps est une statuette générée.

    `modele` : le fichier GLB rendu par le générateur. `reperes` : les articulations relevées sur la
    statuette avec `outils/reperes.py`, en mètres, côté gauche du personnage (x positif) :
    crane, menton (hauteurs), epaule, coude, poignet, hanche, genou, cheville, orteil (x, y, z).
    `vues` : {angle: dessin} — 0 la face, 180 le dos, 90 et −90 les profils. Chaque dessin montre le
    personnage entier sur un fond uni, dans la pose de la statuette.
    `cape` : {"haut", "bas" : hauteurs où elle se détache du dos et où elle finit ; "recul" : (y en haut,
    y en bas)} si le personnage en porte une. `coupe` : hauteur sous laquelle bras, cape et corps sont des
    morceaux séparés de la statuette (juste sous les aisselles).
    `nuque` : (hauteur du bas de la tête devant, hauteur derrière) ; au-dessus, tout suit la tête.
    `rentrer` : de combien de pixels du dessin les surfaces de côté vont chercher leur couleur vers
    l'intérieur. `part_profils` : poids des dessins de profil face à ceux de face et de dos (1 : égal ;
    0,6 : le visage reste pris sur le dessin de face jusqu'aux oreilles). `lissage_choix` : passes de lissage
    du choix du dessin par triangle.
    `aplat` : réglages de l'ombre ajoutée par l'atelier ; par défaut une ombre légère, sans liseré.
    `frange` : mètres autour de ce qui passe devant (main, cape) où un dessin n'est pas cru, car il déborde.
    `plaques` : (x0, x1, z0, z1, reste) d'un emblème en relief sur le devant, à aplatir ; reste : part gardée.
    `refaire`, `joint` : statuette creuse à refaire en volume plein, voir `refermer`.
    `encre_dessin` : part gardée du noir des dessins (traits, hachures, aplats noirs) ; le reste prend la
    teinte de la couleur qu'il recouvre, en plus sombre. `visage` : (demi-largeur, y le plus en arrière,
    z bas, z haut) de la zone du visage, qui garde tout son noir (yeux, bouche) sauf vue de dos.
    `ceintures` : (z bas, z haut) de ce qui fait le tour du tronc et doit continuer là où les dessins ne
    le voient pas. `nez` : (x, z, demi-largeur, demi-hauteur, y du plan du visage, facteur) pour réduire
    ce qui dépasse du visage.
    `rasant` : en dessous de cette part de face (0 à 1), un triangle est trop de biais pour tous les dessins :
    il prend une teinte franche de la palette au lieu d'un dessin étiré. `devant_tete` : sur la tête, en avant
    de ce y, les profils ne servent pas (leur œil et leur bouche feraient double emploi avec la face).
    Retouches de forme, faites après la peinture pour que le dessin suive : `mains` (1 : telles quelles ;
    0,8 : un cinquième plus petites) et `reliefs`, des bosses sur le devant de la tête, chacune
    (x, hauteur, demi-largeur, demi-hauteur vers le haut, vers le bas, saillie en mètres) : nez, menton…
    `cape` accepte aussi "genre" (voir humain.SOUPLE) et "finesse" (1 : épaisseur d'origine ; 0,5 : moitié).
    `avance` : voir `importer` ; les repères se donnent alors dans le repère avancé (y mesuré + avance).
    """

    def __init__(self, nom, sortie, modele, reperes, hauteur=1.70, triangles=30000, tourner=0.0, vues=None,
                 cape=None, coupe=None, nuque=None, encre=ENCRE, trait=0.007, rentrer=12.0, couleur="#c9c5bd",
                 part_profils=0.6, lissage_choix=6, aplat=None, part_coque=0.4, rasant=0.22, devant_tete=-0.02,
                 mains=1.0, reliefs=(), avance=0.0, refaire=None, joint=0.003, frange=0.012, plaques=(),
                 encre_dessin=0.5, visage=None, ceintures=(), nez=None):
        super().__init__(nom, {}, sortie, taille=reperes["crane"], encre=encre)
        self.avance, self.refaire, self.joint = avance, refaire, joint
        self.frange, self.plaques = frange, plaques
        self.encre_dessin, self.visage, self.ceintures, self.nez = encre_dessin, visage, ceintures, nez
        self.modele, self.hauteur, self.nb_triangles, self.tourner = modele, hauteur, triangles, tourner
        self.vues, self.reglage_cape, self.coupe, self.nuque = vues or {}, cape, coupe, nuque
        self.epaisseur_trait, self.rentrer, self.couleur = trait, rentrer, couleur
        self.part_profils, self.lissage_choix, self.part_coque = part_profils, lissage_choix, part_coque
        self.rasant, self.devant_tete, self.mains, self.reliefs = rasant, devant_tete, mains, reliefs
        self.sommets_cape = None
        self.sommets_bras = None
        # Réglages de l'aplat posé sur la peinture (voir atelier.matiere_aplat).
        self.aplat = {"ombre": (0.80, 0.81, 0.90), "trame": 0.0, "lisere": 1.0} if aplat is None else aplat
        menton, crane = reperes["menton"], reperes["crane"]
        self.J = {"tete": V(0, 0, (menton + crane) / 2), "RT": Vector((0.15, 0.16, (crane - menton) / 2)),
                  "menton": menton}
        for n in ("epaule", "coude", "poignet", "hanche", "genou", "cheville", "orteil"):
            self.J[n] = Vector(reperes[n])
        self.haut = hauteur + 0.04
        self.redresse = {}
        for sfx, c in (("G", 1), ("D", -1)):
            ep, po, ha, ch = (self.cote(self.J[n], c) for n in ("epaule", "poignet", "hanche", "cheville"))
            self.redresse["bras." + sfx] = (po - ep).rotation_difference(self.cote(REPOS["bras"], c)).to_matrix()
            self.redresse["cuisse." + sfx] = (ch - ha).rotation_difference(self.cote(REPOS["jambe"], c)).to_matrix()
        if cape:
            y0, y1 = cape["recul"]
            pts = [V(0, y0 + (y1 - y0) * i / 4, cape["haut"] + (cape["bas"] - cape["haut"]) * i / 4) for i in range(5)]
            self.poids_cape = self.chaine("cape", pts, "poitrine", genre=cape.get("genre", "cape"))

    # ------------------------------------------------------------ assemblage
    def assembler(self):
        self.corps = importer(self.modele, self.hauteur, self.tourner, self.nb_triangles, avance=self.avance,
                              refaire=self.refaire, joint=self.joint)
        self.corps.name = self.nom
        self.arm = A.squelette(self.nom + " · squelette", self.os_du_squelette())
        self._poids()
        self._peindre()
        self._retoucher()
        couche = self.corps.data.attributes.new("trait", "FLOAT", "POINT")
        couche.data.foreach_set("value", np.full(len(self.corps.data.vertices), self.epaisseur_trait * self.k,
                                                 dtype=np.float32))
        A.attacher(self.corps, self.arm)
        self.coque = A.contour(self.corps, A.matiere_trait(self.encre))
        # Le trait n'a pas besoin de la finesse du corps : sa coque est allégée avant d'être attachée.
        allege = self.coque.modifiers.new("Alléger", "DECIMATE")
        allege.ratio = self.part_coque
        bpy.context.view_layer.objects.active = self.coque
        bpy.ops.object.modifier_apply(modifier=allege.name)
        A.attacher(self.coque, self.arm)
        ecartes = {g.index for g in self.corps.vertex_groups if any(g.name.startswith(p) for p in self.hors_sol)}
        self.masques = {self.corps.name: np.array([not any(g.group in ecartes and g.weight > 0.5 for g in v.groups)
                                                   for v in self.corps.data.vertices])}
        return self

    # ----------------------------------------------------------------- poids
    def _poids(self):
        """Poids automatiques de Blender, puis ce que la forme impose : la tête et les cheveux suivent la
        tête d'un bloc, les bras ne tirent pas sur le tronc, la cape suit sa chaîne d'os."""
        corps, arm, J = self.corps, self.arm, self.J
        mesh = corps.data
        souples = [n for c in self.chaines.values() for n in c["os"]]
        for b in arm.data.bones:
            b.use_deform = b.name != "racine" and b.name not in souples
        for o in bpy.context.scene.objects:
            o.select_set(o in (corps, arm))
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.parent_set(type="ARMATURE_AUTO")
        noms = [b.name for b in arm.data.bones]
        rang = {n: i for i, n in enumerate(noms)}
        n = len(mesh.vertices)
        W = np.zeros((n, len(noms)), dtype=np.float32)
        index = {g.index: rang[g.name] for g in corps.vertex_groups if g.name in rang}
        for v in mesh.vertices:
            for g in v.groups:
                if g.group in index:
                    W[v.index, index[g.group]] = g.weight
        sans = float((W.sum(axis=1) < 0.01).mean())
        print("POIDS automatiques : %.1f %% de sommets sans poids" % (100 * sans))
        if sans > 0.02:
            raise SystemExit("Les poids automatiques ont échoué sur cette statuette (maillage troué ?).")
        for b in arm.data.bones:
            b.use_deform = True
        for mod in list(corps.modifiers):
            corps.modifiers.remove(mod)
        corps.parent = None

        co = np.empty(n * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        aretes = voisins(mesh)

        def seul(lignes, os, part=None):
            """Fait suivre un seul os aux sommets `lignes` (part : 0 garde les poids, 1 remplace)."""
            part = np.ones(n, dtype=np.float32) if part is None else part
            f = np.where(lignes, part, 0.0)[:, None]
            cible = np.zeros_like(W)
            cible[:, rang[os]] = 1.0
            return W * (1 - f) + cible * f

        if self.coupe:
            numero, nombre = iles(n, aretes, co[:, 2] < self.coupe)
            bras = {sfx: [rang[b + "." + sfx] for b in ("bras", "avant_bras", "main")] for sfx in "GD"}
            for i in range(nombre):
                lignes = numero == i
                if lignes.sum() < 30:
                    continue
                centre = co[lignes].mean(axis=0)
                bas, haut = co[lignes][:, 2].min(), co[lignes][:, 2].max()
                if abs(centre[0]) > J["epaule"].x * 0.95 and bas > J["genou"].z:
                    genre = "bras " + ("G" if centre[0] > 0 else "D")
                    self.sommets_bras = lignes if self.sommets_bras is None else (self.sommets_bras | lignes)
                    garde = bras[genre[-1]] + [rang["poitrine"]]
                    autres = [j for j in range(len(noms)) if j not in garde]
                    W[np.ix_(lignes, autres)] = 0
                    vides = lignes & (W.sum(axis=1) < 1e-4)
                    W[vides, bras[genre[-1]][0]] = 1
                elif self.reglage_cape and centre[1] > self.reglage_cape["recul"][0] * 0.6 and bas > J["genou"].z:
                    genre = "cape"
                    self.sommets_cape = lignes if self.sommets_cape is None else (self.sommets_cape | lignes)
                    libre = lisse(self.coupe, self.coupe - 0.10 * self.k, co[:, 2])
                    for s in np.nonzero(lignes)[0]:
                        W[s] = 0
                        W[s, rang["poitrine"]] = 1 - libre[s]
                        for os, w in self.poids_cape(Vector(co[s])).items():
                            W[s, rang[os]] += w * libre[s]
                else:
                    genre = "corps"
                print("  morceau %-7s %6d sommets, centre (%.2f, %.2f, %.2f), de %.2f à %.2f m"
                      % (genre, lignes.sum(), *centre, bas, haut))
        if self.nuque:
            devant, derriere = self.nuque
            seuil = devant + (derriere - devant) * lisse(0.02, 0.09, co[:, 1])
            part = lisse(0.0, 0.05 * self.k, co[:, 2] - seuil)
            W = seul(part > 0, "tete", part)

        # Deux passes de lissage adoucissent les raccords sans mêler ce qui ne se touche pas.
        for _ in range(2):
            somme = np.zeros_like(W)
            nombre = np.zeros(n, dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(somme, aretes[:, a], W[aretes[:, b]])
                np.add.at(nombre, aretes[:, a], 1)
            W = 0.5 * W + 0.5 * somme / np.maximum(nombre, 1)[:, None]
        # Quatre os au plus par sommet (limite des moteurs de jeu), puis somme ramenée à 1.
        petits = np.argsort(W, axis=1)[:, :-4]
        np.put_along_axis(W, petits, 0, axis=1)
        W /= np.maximum(W.sum(axis=1, keepdims=True), 1e-9)
        corps.vertex_groups.clear()
        for j, nom in enumerate(noms):
            lignes = np.nonzero(W[:, j] > 0.004)[0]
            if not len(lignes):
                continue
            groupe = corps.vertex_groups.new(name=nom)
            for s in lignes:
                groupe.add([int(s)], float(W[s, j]), "REPLACE")

    # --------------------------------------------------------------- peinture
    def _peindre(self):
        """Reporte les dessins sur la statuette. La texture est faite des dessins eux-mêmes, côte à côte :
        chaque triangle prend le dessin qui le voit le mieux ; ce qu'aucun dessin ne voit (l'envers de la
        cape, le dos sous la cape) prend l'aplat du voisin visible le plus proche."""
        corps = self.corps
        mesh = corps.data
        if not self.vues:
            mesh.materials.append(A.matiere_aplat("Argile", self.couleur))
            return
        n = len(mesh.vertices)
        co = np.empty(n * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        normales = np.array([v.normal[:] for v in mesh.vertices], dtype=np.float32)
        nf = len(mesh.polygons)
        tri = np.empty(nf * 3, dtype=np.int64)
        mesh.polygons.foreach_get("vertices", tri)
        tri = tri.reshape(-1, 3)
        centres = co[tri].mean(axis=1)
        nfaces = np.empty(nf * 3, dtype=np.float32)
        mesh.polygons.foreach_get("normal", nfaces)
        nfaces = nfaces.reshape(-1, 3)
        arbre = BVHTree.FromPolygons([Vector(p) for p in co], [tuple(int(i) for i in t) for t in tri])

        # Épaisseur de matière sous chaque sommet : on ne rentre jamais de plus du tiers (doigts, mèches).
        epais = np.full(n, 1.0, dtype=np.float32)
        for s in range(n):
            touche = arbre.ray_cast(Vector(co[s] - normales[s] * 0.002), Vector(-normales[s]))
            if touche[0] is not None:
                epais[s] = touche[3]

        angles = sorted(self.vues)
        hauteur_image = largeur_image = None
        dessins, aplats, uv_vues, notes, visibles, bandes = [], [], [], [], [], []
        for a in angles:
            px = charger(self.vues[a])
            h, w = px.shape[:2]
            if hauteur_image is None:
                hauteur_image, largeur_image = h, w
            elif (h, w) != (hauteur_image, largeur_image):
                raise SystemExit("Les dessins doivent tous avoir la même taille.")
            masque = detourer(px)
            ys, xs = np.nonzero(masque)
            cadre_px = (int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1)
            bandes.append((max(0, cadre_px[0] - 28), min(w, cadre_px[1] + 28)))   # colonnes gardées dans l'atlas
            rad = math.radians(a)
            regard = np.array((math.sin(rad), math.cos(rad), 0.0), dtype=np.float32)
            droite = np.array((math.cos(rad), -math.sin(rad), 0.0), dtype=np.float32)
            # Les sommets de côté sont rentrés vers l'intérieur de la forme : ils prennent l'aplat, pas le
            # trait de contour ni le liseré du dessin. Le trait est refait par la coque encrée.
            de_face = np.abs(normales @ regard)
            plan = normales - np.outer(normales @ regard, regard)
            plan /= np.maximum(np.linalg.norm(plan, axis=1, keepdims=True), 1e-6)
            px_par_m = (cadre_px[3] - cadre_px[2]) / self.hauteur
            rentre = np.minimum(self.rentrer / px_par_m, 0.33 * epais) * (1 - lisse(0.35, 0.85, de_face))
            points = co - plan * rentre[:, None]
            s = points @ droite
            s0, s1 = float((co @ droite).min()), float((co @ droite).max())
            u = cadre_px[0] + (s - s0) / (s1 - s0) * (cadre_px[1] - cadre_px[0])
            v = cadre_px[2] + points[:, 2] / self.hauteur * (cadre_px[3] - cadre_px[2])
            uv_vues.append(np.stack([u, v], axis=1))
            dedans = masque[np.clip(v.astype(int), 0, h - 1), np.clip(u.astype(int), 0, w - 1)].mean()
            print("VUE %4d : cadre %s, %.1f %% des sommets tombent dans le dessin" % (a, cadre_px, 100 * dedans))

            # Le dessin, étendu au-delà de son bord : le trait de contour laisse place à la couleur voisine.
            fond = ~masque
            bord = fond.copy()
            for _ in range(9):
                plus = bord.copy()
                for dy, dx in CROIX:
                    plus |= decaler(bord, dy, dx, False)
                bord = plus
            # Trois pixels de frange, où le dessin se mêle au fond, sont écartés.
            net = ~fond
            for _ in range(3):
                net = net & np.logical_and.reduce([decaler(net, dy, dx, False) for dy, dx in CROIX])
            clair = px.max(axis=2) > 0.42
            # Le trait de contour est souvent plus épais que la bande du bord : ce qui en reste, sombre et
            # collé à elle, la rejoint.
            for _ in range(14):
                plus = np.zeros_like(bord)
                for dy, dx in CROIX:
                    plus |= decaler(bord, dy, dx, False)
                plus &= ~clair & ~bord
                if not plus.any():
                    break
                bord |= plus
            # Toute la bande du bord est refaite depuis l'intérieur, et depuis ses couleurs seulement : ni le
            # trait de contour, ni son halo clair, ni une hachure qui le touche ne bavent sur les côtés.
            sans_encre, _ = etaler(px, net & ~bord & clair, 90)
            dedans = net & ~bord
            dessin = np.where(dedans[..., None], px, sans_encre)
            aplat, _ = etaler(px, net & clair, 90)
            for _ in range(2):
                aplat = (aplat + sum(decaler(aplat, dy, dx) for dy, dx in CROIX)) / 5
            aplats.append(aplat)
            if self.encre_dessin < 1.0:
                # Le noir des dessins est allégé : un trait garde sa place mais prend la teinte de la couleur
                # qu'il recouvre, assombrie. Le visage garde le sien, sauf vu de dos.
                clarte_dessin = dessin.max(axis=2)
                noirceur = np.clip(1.0 - clarte_dessin / np.maximum(aplat.max(axis=2), 1e-3), 0.0, 1.0)
                garde = np.full((h, w), self.encre_dessin, dtype=np.float32)
                if self.visage and a % 360 != 180:
                    demi, y_arriere, z_bas, z_haut = self.visage
                    ss = [float(np.dot((x, y, 0.0), droite)) for x in (-demi, demi) for y in (-2.0, y_arriere)]
                    ua, ub = (cadre_px[0] + (np.clip((min(ss), max(ss)), s0, s1) - s0) / (s1 - s0) * (cadre_px[1] - cadre_px[0]))
                    va, vb = (cadre_px[2] + np.array((z_bas, z_haut)) / self.hauteur * (cadre_px[3] - cadre_px[2]))
                    colonnes, lignes_px = np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)
                    zone = np.outer(lisse(va - 10, va + 10, lignes_px) * lisse(vb + 10, vb - 10, lignes_px),
                                    lisse(ua - 10, ua + 10, colonnes) * lisse(ub + 10, ub - 10, colonnes))
                    garde = garde + (1.0 - garde) * zone
                cible = aplat * (1.0 - garde * noirceur)[..., None]
                dessin = dessin + (cible - dessin) * lisse(0.50, 0.38, clarte_dessin)[..., None]
            dessins.append(dessin)

            # Ce que cette vue voit vraiment : rien entre le triangle et l'œil.
            # Sur la tête, le dessin de face garde la main plus loin vers les tempes : un visage ne se
            # raccorde pas bien entre deux dessins.
            sur_la_tete = centres[:, 2] > (self.nuque[0] if self.nuque else 1e9)
            part = np.where(sur_la_tete, self.part_profils * 0.7, self.part_profils)
            part = np.where(sur_la_tete & (centres[:, 1] < self.devant_tete), 0.0, part)
            brute = -(nfaces @ regard)
            note = brute * (1.0 if a % 180 == 0 else part)
            vu = np.zeros(nf, dtype=bool)
            vers_oeil = Vector(-regard)

            def devant(point):
                """Vrai si une autre partie du corps passe entre ce point et l'œil, à plus de 2 cm de lui.
                Ressortir de la forme où l'on se trouve ne compte pas."""
                parcouru = 0.0
                for _ in range(3):
                    lieu, normale, _, distance = arbre.ray_cast(point, vers_oeil)
                    if lieu is None:
                        return False
                    parcouru += distance
                    if normale.dot(vers_oeil) < 0 and parcouru > 0.02:
                        return True
                    point = lieu + vers_oeil * 1e-4
                return False

            # Autour de ce qui passe devant (une main devant la hanche, la cape devant un bras), le dessin
            # déborde toujours de quelques pixels et tacherait ce qui est derrière : un triangle n'est tenu
            # pour vu que si rien ne passe devant lui à moins de `frange` mètres dans l'image.
            ecarts = [Vector(droite * dx + np.array((0.0, 0.0, dz), dtype=np.float32)) * self.frange
                      for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1), (0.7, 0.7), (-0.7, 0.7), (0.7, -0.7), (-0.7, -0.7))]
            for f in np.nonzero(note > 0.02)[0]:
                depart = Vector(centres[f] + nfaces[f] * 0.003)
                vu[f] = arbre.ray_cast(depart, vers_oeil)[0] is None
                if vu[f] and self.frange:
                    vu[f] = not any(devant(depart + e) for e in ecarts)
            notes.append(np.where(vu, note, -1.0))
            visibles.append(np.where(vu, brute, -1.0))

        notes = np.stack(notes, axis=1)
        cache = notes.max(axis=1) <= 0
        # Le choix du dessin est lissé de triangle en triangle : chaque dessin couvre une plage d'un seul
        # tenant, au lieu d'un damier là où la surface est bosselée (mèches, oreilles).
        paires = np.array([fs for fs in self._faces_voisines(mesh) if len(fs) == 2], dtype=np.int64)
        vues_ok = notes > 0
        lisses = np.where(vues_ok, notes, 0.0).astype(np.float32)
        for _ in range(self.lissage_choix):
            somme = lisses.copy()
            nombre = np.ones(nf, dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(somme, paires[:, a], lisses[paires[:, b]])
                np.add.at(nombre, paires[:, a], 1)
            lisses = np.where(vues_ok, somme / nombre[:, None], 0.0)
        choix = np.where(vues_ok, lisses, -1.0).argmax(axis=1)
        de_face = np.take_along_axis(np.stack(visibles, axis=1), choix[:, None], axis=1)[:, 0]
        plat = cache | (de_face < self.rasant)
        print("PEINTURE : %d triangles, %.1f %% cachés à tous les dessins, %.1f %% trop de biais"
              % (nf, 100 * cache.mean(), 100 * (plat & ~cache).mean()))

        # Teinte d'aplat de chaque triangle vu par un dessin, puis palette de quelques teintes franches.
        teintes = np.zeros((nf, 3), dtype=np.float32)
        for k in range(len(angles)):
            faces = np.nonzero((choix == k) & ~cache)[0]
            c = uv_vues[k][tri[faces]].mean(axis=1)
            teintes[faces] = aplats[k][np.clip(c[:, 1].astype(int), 0, hauteur_image - 1),
                                       np.clip(c[:, 0].astype(int), 0, largeur_image - 1)]
        palette = self._palette(teintes[~cache])
        print("PALETTE :", " ".join("#%02x%02x%02x" % tuple(int(round(255 * float(x))) for x in c) for c in palette))
        # Chaque triangle se range sous la teinte de même nuance, quelle que soit sa clarté : l'ombre d'un
        # orange reste un orange, elle ne devient pas un rouge. Trop sombre pour avoir une nuance, c'est un
        # reste d'encre : le triangle prendra la teinte de ses voisins.
        clarte = teintes.max(axis=1, keepdims=True)
        nuances = teintes / np.maximum(clarte, 1e-6)
        reperes = palette / palette.max(axis=1, keepdims=True)
        etiquette = ((nuances[:, None, :] - reperes[None]) ** 2).sum(axis=2).argmin(axis=1)
        etiquette[cache | (clarte[:, 0] < 0.45)] = -1

        # Les triangles cachés prennent la teinte du triangle visible le plus proche le long de la surface,
        # sans passer de la cape au corps : l'envers de la cape reste de la couleur de la cape.
        par_arete = self._par_arete
        polys = mesh.polygons
        voisines = [[g for cle in polys[f].edge_keys for g in par_arete[cle] if g != f] for f in range(nf)]
        piece = np.zeros(nf, dtype=bool) if self.sommets_cape is None else self.sommets_cape[tri].all(axis=1)
        for meme_piece in (True, False):
            front = [f for f in range(nf) if etiquette[f] >= 0]
            while front:
                suivant = []
                for f in front:
                    for g in voisines[f]:
                        if etiquette[g] < 0 and (not meme_piece or piece[g] == piece[f]):
                            etiquette[g] = etiquette[f]
                            suivant.append(g)
                front = suivant
        etiquette[etiquette < 0] = 0
        # Une ceinture fait le tour du tronc : là où la cape ou une main la cachent à tous les dessins, elle
        # prend la teinte qu'elle a là où on la voit.
        if self.ceintures:
            au_bras = np.zeros(nf, dtype=bool) if self.sommets_bras is None else self.sommets_bras[tri].any(axis=1)
            tronc = ~piece & ~au_bras
            for z_bas, z_haut in self.ceintures:
                tour = tronc & (centres[:, 2] > z_bas) & (centres[:, 2] < z_haut)
                montre = tour & ~plat & (clarte[:, 0] >= 0.45)
                if montre.any():
                    teinte = int(np.bincount(etiquette[montre]).argmax())
                    etiquette[tour & plat] = teinte
                    print("CEINTURE : %d triangles cachés prennent la teinte %d" % ((tour & plat).sum(), teinte))
        # Deux passes où chaque triangle d'aplat se range à l'avis de ses voisins : plus de taches isolées.
        for _ in range(2):
            for f in np.nonzero(plat)[0]:
                avis = [etiquette[g] for g in voisines[f]]
                for e in set(avis):
                    if e != etiquette[f] and avis.count(e) >= 2:
                        etiquette[f] = e
        nuancier = {}
        for f in np.nonzero(plat)[0]:
            nuancier.setdefault(int(etiquette[f]), []).append(f)
        cache = plat
        # L'atlas : de chaque dessin, la bande de colonnes où se tient le personnage, côte à côte.
        departs = np.cumsum([0] + [b - a for a, b in bandes])
        pastille, par_ligne = 16, int(departs[-1]) // 16
        bande = pastille * (len(nuancier) // par_ligne + 1)
        atlas = np.zeros((hauteur_image + bande, int(departs[-1]), 4), dtype=np.float32)
        atlas[:, :, 3] = 1
        for k, dessin in enumerate(dessins):
            atlas[:hauteur_image, departs[k]:departs[k + 1], :3] = dessin[:, bandes[k][0]:bandes[k][1]]
        H, L = atlas.shape[:2]
        uv = np.zeros((nf, 3, 2), dtype=np.float32)
        for k in range(len(angles)):
            faces = np.nonzero((choix == k) & ~cache)[0]
            p = uv_vues[k][tri[faces]]
            uv[faces, :, 0] = (np.clip(p[:, :, 0], bandes[k][0] + 1, bandes[k][1] - 1) - bandes[k][0] + departs[k]) / L
            uv[faces, :, 1] = p[:, :, 1] / H
        for i, (teinte, faces) in enumerate(nuancier.items()):
            x, y = (i % par_ligne) * pastille, hauteur_image + (i // par_ligne) * pastille
            atlas[y:y + pastille, x:x + pastille, :3] = palette[teinte]
            uv[faces, :, 0] = (x + pastille / 2) / L
            uv[faces, :, 1] = (y + pastille / 2) / H
        couche = mesh.uv_layers.new(name="UVMap")
        boucles = np.empty(nf, dtype=np.int64)
        mesh.polygons.foreach_get("loop_start", boucles)
        plat = np.zeros((len(mesh.loops), 2), dtype=np.float32)
        for j in range(3):
            plat[boucles + j] = uv[:, j]
        couche.data.foreach_set("uv", plat.ravel())

        chemin = self.sortie / (self.fichier + "-peinture.jpg")
        image = bpy.data.images.new(self.nom + " · peinture", L, H, alpha=False)
        image.pixels.foreach_set(atlas.ravel())
        # Couleurs écrites telles quelles : sans cela Blender les passe par son rendu « filmique » et les ternit.
        bpy.context.scene.view_settings.view_transform = "Standard"
        bpy.context.scene.view_settings.look = "None"
        bpy.context.scene.render.image_settings.file_format = "JPEG"
        bpy.context.scene.render.image_settings.quality = 93
        image.save_render(str(chemin))
        bpy.data.images.remove(image)
        image = bpy.data.images.load(str(chemin))
        image.name = "peint"
        self.images["peint"] = image
        mesh.materials.append(A.matiere_aplat("Peint", image=image, **self.aplat))

    @staticmethod
    def _palette(couleurs, nombre=10, tours=14):
        """Les quelques teintes franches du personnage, tirées des couleurs d'aplat de ses triangles."""
        hasard = np.random.default_rng(3)
        ech = couleurs[hasard.choice(len(couleurs), min(len(couleurs), 6000), replace=False)]
        centres = [ech[0]]
        for _ in range(nombre - 1):
            ecart = np.min([((ech - c) ** 2).sum(axis=1) for c in centres], axis=0)
            centres.append(ech[ecart.argmax()])
        centres = np.array(centres)
        for _ in range(tours):
            groupe = ((ech[:, None, :] - centres[None]) ** 2).sum(axis=2).argmin(axis=1)
            for j in range(len(centres)):
                if (groupe == j).any():
                    centres[j] = np.median(ech[groupe == j], axis=0)
        # Ni les restes d'encre (teintes sombres) ni les teintes portées par presque aucun triangle.
        garde = [j for j in range(len(centres)) if (groupe == j).mean() > 0.006 and centres[j].max() > 0.32]
        centres = centres[garde]
        # Une teinte et son ombre (même nuance, même vivacité, plus sombre) ne font qu'une : la plus claire.
        # Sans cela les surfaces de biais se couvrent de taches d'ombre.
        clarte = centres.max(axis=1)
        vivacite = (clarte - centres.min(axis=1)) / np.maximum(clarte, 1e-6)
        nuance = centres - centres.mean(axis=1, keepdims=True)
        nuance /= np.maximum(np.linalg.norm(nuance, axis=1, keepdims=True), 1e-6)
        familles = []
        for j in np.argsort(-clarte):
            for famille in familles:
                chef = famille[0]
                if float(nuance[j] @ nuance[chef]) > 0.97 and abs(vivacite[j] - vivacite[chef]) < 0.14:
                    famille.append(j)
                    break
            else:
                familles.append([j])
        # Une teinte terne et sombre n'est pas une couleur du personnage : c'est un reste d'encre.
        chefs = [famille[0] for famille in familles if not (clarte[famille[0]] < 0.55 and vivacite[famille[0]] < 0.5)]
        return centres[chefs]

    def _retoucher(self):
        """Retouches de forme faites après la peinture : le dessin est accroché à la surface et la suit."""
        mesh = self.corps.data
        n = len(mesh.vertices)
        co = np.empty(n * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)

        def poids_de(nom):
            groupe = self.corps.vertex_groups.get(nom)
            w = np.zeros(n, dtype=np.float32)
            if groupe is not None:
                for v in mesh.vertices:
                    for g in v.groups:
                        if g.group == groupe.index:
                            w[v.index] = g.weight
            return w

        if self.mains != 1.0:
            for sfx, c in (("G", 1), ("D", -1)):
                poignet = np.array(self.cote(self.J["poignet"], c), dtype=np.float32)
                co += (co - poignet) * ((self.mains - 1.0) * poids_de("main." + sfx))[:, None]
        if self.reliefs:
            tete = lisse(0.3, 0.8, poids_de("tete")) * lisse(0.0, -0.05, co[:, 1])
            for x, z, large, vers_haut, vers_bas, saillie in self.reliefs:
                dz = co[:, 2] - z
                bosse = np.exp(-0.5 * (((co[:, 0] - x) / large) ** 2 + (dz / np.where(dz > 0, vers_haut, vers_bas)) ** 2))
                co[:, 1] -= saillie * bosse * tete
        if self.nez:
            # Ce qui dépasse du plan du visage est ramené vers lui et resserré : le dessin suit.
            x0, z0, demi_l, demi_h, y_plan, facteur = self.nez
            poids = np.clip(1 - ((co[:, 0] - x0) / demi_l) ** 2, 0, 1) * np.clip(1 - ((co[:, 2] - z0) / demi_h) ** 2, 0, 1)
            poids *= lisse(0.3, 0.8, poids_de("tete")) * (1 - facteur)
            depasse = np.minimum(co[:, 1] - y_plan, 0.0)
            co[:, 0] -= (co[:, 0] - x0) * poids * np.clip(depasse / -0.015, 0, 1)
            co[:, 1] -= depasse * poids
            print("NEZ : il dépassait de %.1f mm" % (-1000 * float(depasse[poids > 0].min()) if (poids > 0).any() else 0.0))
        for x0, x1, z0, z1, reste in self.plaques:
            # Un emblème sorti en relief est ramené vers la poitrine : la surface autour de lui, sur le
            # devant du corps, donne la forme qu'aurait la poitrine sans lui ; il n'en garde que `reste`.
            marge = 0.035
            autour = (co[:, 1] < -0.02) & (co[:, 0] > x0 - marge) & (co[:, 0] < x1 + marge)                 & (co[:, 2] > z0 - marge) & (co[:, 2] < z1 + marge)
            dedans = autour & (co[:, 0] > x0) & (co[:, 0] < x1) & (co[:, 2] > z0) & (co[:, 2] < z1)
            couronne = autour & ~dedans
            if couronne.sum() < 12 or not dedans.any():
                continue

            def base(c):
                return np.stack([np.ones(len(c)), c[:, 0], c[:, 2], c[:, 0] ** 2, c[:, 2] ** 2, c[:, 0] * c[:, 2]], axis=1)

            coefs, *_ = np.linalg.lstsq(base(co[couronne]), co[couronne, 1], rcond=None)
            c = co[autour]
            saillie = np.minimum(c[:, 1] - base(c) @ coefs, 0.0)          # négatif : vers l'avant
            bord = np.minimum.reduce([c[:, 0] - (x0 - marge), (x1 + marge) - c[:, 0],
                                      c[:, 2] - (z0 - marge), (z1 + marge) - c[:, 2]])
            part = lisse(0.0, marge, bord)
            c[:, 1] -= saillie * (1 - reste) * part
            co[autour] = c
            print("PLAQUE : saillie de %.1f mm ramenée à %.1f mm" % (-1000 * saillie.min(), -1000 * saillie.min() * reste))
        finesse = (self.reglage_cape or {}).get("finesse", 1.0)
        if finesse != 1.0 and self.sommets_cape is not None:
            # La cape de la statuette est un bloc épais : on la resserre autour de sa surface moyenne.
            c = co[self.sommets_cape]
            base = np.stack([np.ones(len(c)), c[:, 2], c[:, 0] ** 2, c[:, 2] ** 2], axis=1)
            coefs, *_ = np.linalg.lstsq(base, c[:, 1], rcond=None)
            milieu = base @ coefs
            fondu = lisse(self.coupe, self.coupe - 0.08, c[:, 2])          # raccord en douceur au dos, en haut
            c[:, 1] = milieu + (c[:, 1] - milieu) * (1 - (1 - finesse) * fondu)
            co[self.sommets_cape] = c
        mesh.vertices.foreach_set("co", co.ravel())
        mesh.update()

    def _faces_voisines(self, mesh):
        self._par_arete = {}
        for f, poly in enumerate(mesh.polygons):
            for cle in poly.edge_keys:
                self._par_arete.setdefault(cle, []).append(f)
        return self._par_arete.values()

    # ------------------------------------------------------------ mouvements
    def _depuis_la_statuette(self, pose):
        """Les mouvements de l'atelier partent de bras le long du corps et de jambes droites. La statuette a
        les bras et les jambes plus écartés : chaque membre est d'abord ramené à cette pose de départ."""
        un = Matrix.Identity(3)
        for sfx in "GD":
            for chaine, cle in ((("bras", "avant_bras", "main"), "bras." + sfx), (("cuisse", "tibia"), "cuisse." + sfx)):
                D = self.redresse[cle]
                Di = D.inverted()
                for j, os in enumerate(chaine):
                    R = pose.get(os + "." + sfx, un)
                    pose[os + "." + sfx] = (R @ D) if j == 0 else (Di @ R @ D)
            pose["pied." + sfx] = self.redresse["cuisse." + sfx].inverted() @ pose.get("pied." + sfx, un)
        return pose

    def _appui_de_glissade(self, fonction):
        """De combien de degrés relever le bras d'appui de la glissade pour que sa main ne descende pas
        sous le corps. Avec les bras longs d'une statuette, la main touchait le sol à la place des jambes
        et tout le corps flottait au-dessus."""
        import humain
        mesh, nom = self.corps.data, self.corps.name
        groupes = {g.index for g in self.corps.vertex_groups if g.name in ("bras.D", "avant_bras.D", "main.D")}
        bras = np.array([sum(g.weight for g in v.groups if g.group in groupes) > 0.5 for v in mesh.vertices])
        reste = self.masques[nom] & ~bras
        leve = 0
        for leve in range(0, 80, 5):
            pose = dict(fonction(self, 0, 12))
            pose["bras.D"] = humain.rx(leve) @ pose["bras.D"]
            A.poser(self.arm, self._depuis_la_statuette(self._suivre_jupes(pose)))
            if A.point_bas([self.corps], {nom: bras}) >= A.point_bas([self.corps], {nom: reste}) - 0.004:
                break
        A.poser(self.arm, {})
        return leve

    def animer(self, mouvements=None):
        import humain
        self.actions = {}
        for nom, images, fonction in (mouvements or humain.MOUVEMENTS):
            if nom == "glissade":
                leve = self._appui_de_glissade(fonction)
                print("GLISSADE : bras d'appui relevé de %d°" % leve)
                if leve:
                    fonction = (lambda f, d: lambda h, i, n: {**f(h, i, n), "bras.D": humain.rx(d) @ f(h, i, n)["bras.D"]})(
                        fonction, leve)
            self.actions[nom] = (images,) + A.cuire(
                self.arm, "%s · %s" % (self.nom, nom), images,
                lambda i, n, f=fonction: self._depuis_la_statuette(self._suivre_jupes(f(self, i, n))),
                au_sol=[self.corps], masques=self.masques, boucle=nom != "saut",
                douceur=2 if nom != "saut" else None)
        return self.actions
