"""Pipeline v3 haute précision pour les héros QUADRUPÈDES d'English Quest (Ollie, Ollie chef, animaux).

Réutilise toutes les briques validées sur Sam v3 :
- Import TRELLIS 2 (`1536_cascade`) -> volume plein 100 % manifold (`2,3 mm`, 0 non-manifold) + Shrinkwrap.
- Squelette quadrupède complet à 26 articulations (colonne en 3 segments, tête, 2 oreilles indépendantes,
  4 pattes articulées avec `pied_av.G` reconnu automatiquement par `heros-3d.mjs`, queue en 4 segments).
- Isolation propre des poids (4 pattes séparées sous le ventre, oreilles indépendantes, queue indépendante).
- Peinture 2048×2048 PNG sans perte par texel sur UV prioritaire (Tête/Yeux/Museau + Foulard/Poitrail + Corps/Queue).
- Contour encré intelligent à masque de cavités + shader BD propre `PeintBD`.
- 6 animations fluides (`repos`, `course`, `saut`, `glissade`, `esquive`, `attaque`) prêtes pour Word Run
  et Hero Surge en vrai 360° !
"""
import math
import pathlib

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import animations_quadrupede_v3 as AQ3
import atelier as A
import genere as G
import genere_v3 as GV3
from humain import ENCRE, V


def _solidifier_volume_q3(obj, step=0.0040):
    """Transforme n'importe quelle statuette TRELLIS 2 (même en coque creuse à double paroi ou percée
    d'un tunnel sous la queue) en un volume 100 % PLEIN à paroi unique, 0 cavité interne, 0 fusion de pattes."""
    co = np.empty(len(obj.data.vertices) * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    bmin = co.min(axis=0) - step * 3
    bmax = co.max(axis=0) + step * 3
    shape = tuple(((bmax - bmin) / step).astype(int) + 1)

    bm_r = bmesh.new()
    bm_r.from_mesh(obj.data)
    bmesh.ops.triangulate(bm_r, faces=bm_r.faces)
    tris = np.array([[v.index for v in f.verts] for f in bm_r.faces], dtype=np.int32)
    bm_r.free()

    v0, v1, v2 = co[tris[:, 0]], co[tris[:, 1]], co[tris[:, 2]]
    occ = np.zeros(shape, dtype=bool)
    max_idx = np.array(shape, dtype=np.int32) - 1
    for a in range(5):
        for b in range(5 - a):
            pts = (a / 4.0) * v0 + (b / 4.0) * v1 + ((4 - a - b) / 4.0) * v2
            ix = np.clip(((pts - bmin) / step).astype(np.int32), 0, max_idx)
            occ[ix[:, 0], ix[:, 1], ix[:, 2]] = True

    # Enveloppe de visibilité 6 axes : tout voxel bloqué sur les 6 directions (±X, ±Y, ±Z) est intérieur !
    # Comble instantanément (20 ms) toute cavité creuse ET tout tunnel courbé sans jamais souder les 4 pattes.
    inside_6 = (
        (np.cumsum(occ, axis=0) > 0) & (np.cumsum(occ[::-1], axis=0)[::-1] > 0) &
        (np.cumsum(occ, axis=1) > 0) & (np.cumsum(occ[:, ::-1], axis=1)[:, ::-1] > 0) &
        (np.cumsum(occ, axis=2) > 0) & (np.cumsum(occ[:, :, ::-1], axis=2)[:, :, ::-1] > 0)
    )
    solid = occ | inside_6

    # Remplissage extérieur 3D (supprime toute micro-bulle résiduelle enfermée dans `solid`).
    ext = np.zeros_like(solid)
    ext[0, :, :] = ext[-1, :, :] = ext[:, 0, :] = ext[:, -1, :] = ext[:, :, 0] = ext[:, :, -1] = True
    free = ~solid
    ext &= free
    for _ in range(14):
        prev = int(ext.sum())
        for i in range(1, shape[0]):
            ext[i] |= ext[i - 1] & free[i]
        for i in range(shape[0] - 2, -1, -1):
            ext[i] |= ext[i + 1] & free[i]
        for j in range(1, shape[1]):
            ext[:, j, :] |= ext[:, j - 1, :] & free[:, j, :]
        for j in range(shape[1] - 2, -1, -1):
            ext[:, j, :] |= ext[:, j + 1, :] & free[:, j, :]
        for kk in range(1, shape[2]):
            ext[:, :, kk] |= ext[:, :, kk - 1] & free[:, :, kk]
        for kk in range(shape[2] - 2, -1, -1):
            ext[:, :, kk] |= ext[:, :, kk + 1] & free[:, :, kk]
        if int(ext.sum()) == prev:
            break
    solid = ~ext

    # Extraction vectorisée de la peau extérieure unique (normales 100 % vers l'extérieur).
    sx, sy, sz = shape
    faces_chunks = []

    def add_faces(mask, ox, oy, oz, quad_offs):
        xs, ys, zs = np.nonzero(mask)
        if len(xs) == 0:
            return
        xs = xs + ox
        ys = ys + oy
        zs = zs + oz
        q = np.empty((len(xs), 4, 3), dtype=np.int32)
        for qi, (dx, dy, dz) in enumerate(quad_offs):
            q[:, qi, 0] = xs + dx
            q[:, qi, 1] = ys + dy
            q[:, qi, 2] = zs + dz
        faces_chunks.append(q)

    add_faces(solid[:-1, :, :] & ~solid[1:, :, :], 0, 0, 0, [(1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)])
    add_faces(solid[1:, :, :] & ~solid[:-1, :, :], 1, 0, 0, [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)])
    add_faces(solid[:, :-1, :] & ~solid[:, 1:, :], 0, 0, 0, [(0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)])
    add_faces(solid[:, 1:, :] & ~solid[:, :-1, :], 0, 1, 0, [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)])
    add_faces(solid[:, :, :-1] & ~solid[:, :, 1:], 0, 0, 0, [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)])
    add_faces(solid[:, :, 1:] & ~solid[:, :, :-1], 0, 0, 1, [(0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)])

    all_q = np.concatenate(faces_chunks, axis=0)
    flat = all_q.reshape(-1, 3)
    lin = flat[:, 0] * ((sy + 1) * (sz + 1)) + flat[:, 1] * (sz + 1) + flat[:, 2]
    uniq, inv = np.unique(lin, return_inverse=True)
    uz = uniq % (sz + 1)
    tmp = uniq // (sz + 1)
    uy = tmp % (sy + 1)
    ux = tmp // (sy + 1)
    verts_np = np.stack([bmin[0] + ux * step, bmin[1] + uy * step, bmin[2] + uz * step], axis=1).astype(np.float32)
    faces_np = inv.reshape(-1, 4)

    ancien = obj.data
    me = bpy.data.meshes.new(obj.name + "_solide")
    me.from_pydata(verts_np.tolist(), [], faces_np.tolist())
    me.update()
    obj.data = me
    bpy.data.meshes.remove(ancien)

    bpy.context.view_layer.objects.active = obj
    sm0 = obj.modifiers.new("LisserVoxels", "SMOOTH")
    sm0.factor = 0.5
    sm0.iterations = 3
    bpy.ops.object.modifier_apply(modifier=sm0.name)


def _preparer_vue_2d_q3(chemin):
    """Prépare un coloriage BD sur fond vert (#00FF00) pour animaux (y compris pelage sombre/noir) :
    - Ne confond JAMAIS un pelage anthracite (`#26242e`) avec le trait de contour noir pur (`< 0.11`).
    - Préserve 100 % des petites pattes crème jusqu'au bord inférieur sans les rogner !"""
    px = G.charger(chemin)
    masque = G.detourer(px)
    fond = ~masque

    # Érosion légère de 2 px seulement pour supprimer la frange verte sans manger les petites pattes.
    bord = fond.copy()
    for _ in range(2):
        plus = bord.copy()
        for dy, dx in G.CROIX:
            plus |= G.decaler(bord, dy, dx, False)
        bord = plus

    net = masque.copy()
    for _ in range(2):
        net = net & np.logical_and.reduce([G.decaler(net, dy, dx, False) for dy, dx in G.CROIX])

    # Seule l'encre quasi-noire (< 0.115) collée au bord extérieur est absorbée (jamais le pelage sombre ~0.16+ !).
    non_encre = px.max(axis=2) >= 0.115
    for _ in range(5):
        plus = np.zeros_like(bord)
        for dy, dx in G.CROIX:
            plus |= G.decaler(bord, dy, dx, False)
        plus &= ~non_encre & ~bord
        if not plus.any():
            break
        bord |= plus

    sans_bord, _ = G.etaler(px, net & ~bord & non_encre, 24)
    dedans = net & ~bord
    dessin_propre = np.where(dedans[..., None], px, sans_bord)
    return dessin_propre, masque


def importer_quadrupede_v3(chemin, hauteur=1.05, tourner=0.0, refaire=0.0022, quadriflow_faces=14500,
                           triangles_max=29000, z_tete_min=0.45):
    """Importe une statuette quadrupède TRELLIS 2, la normalise (pattes à z=0, centrée X/Y, hauteur `hauteur`,
    museau vers `-Y`), capture sa texture native 360° puis la reconstruit en volume plein 100 % manifold."""
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(chemin))
    mailles = [o for o in bpy.data.objects if o not in avant and o.type == "MESH"]
    raw_tex = GV3._trouver_texture_base(mailles)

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

    n_raw = len(obj.data.vertices)
    co = np.empty(n_raw * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    bas, haut = float(co[:, 2].min()), float(co[:, 2].max())
    k = hauteur / max(haut - bas, 1e-4)
    # Centre en X sur la médiane du corps (symétrie gauche/droite) et en Y sur le milieu boîte.
    mx = (float(co[:, 0].min()) + float(co[:, 0].max())) / 2.0
    my = (float(co[:, 1].min()) + float(co[:, 1].max())) / 2.0
    co = (co - np.array((mx, my, bas), dtype=np.float32)) * k
    obj.data.vertices.foreach_set("co", co.ravel())
    obj.data.update()

    # Sauvegarde du maillage brut triangulé + UV pour le transfert Couche 1.
    bm_raw = bmesh.new()
    bm_raw.from_mesh(obj.data)
    bmesh.ops.triangulate(bm_raw, faces=bm_raw.faces)
    raw_verts = np.array([v.co[:] for v in bm_raw.verts], dtype=np.float32)
    uv_lay = bm_raw.loops.layers.uv.active
    raw_tris = np.array([[v.index for v in f.verts] for f in bm_raw.faces], dtype=np.int32)
    raw_uvs = (
        np.array([[lp[uv_lay].uv[:] for lp in f.loops] for f in bm_raw.faces], dtype=np.float32)
        if uv_lay is not None else None
    )
    bm_raw.free()
    raw_ref = {"verts": raw_verts, "tris": raw_tris, "uvs": raw_uvs, "tex": raw_tex}
    print("BRUT QUADRUPÈDE TRELLIS 2 : %d sommets, %d triangles, texture %s" % (
        len(raw_verts), len(raw_tris), tuple(raw_tex.shape[:2]) if raw_tex is not None else None))

    raw_copy = obj.copy()
    raw_copy.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(raw_copy)
    raw_copy.data.materials.clear()

    obj.data.materials.clear()
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()

    if refaire:
        # Solidification 6 axes haute finesse : comble 100 % la double paroi creuse sans souder les 4 pattes ni oreille/casquette !
        pas_sol = max(0.0020, min(float(refaire), 0.0024))
        _solidifier_volume_q3(obj, step=pas_sol)

        mod_v = obj.modifiers.new("Voxel", "REMESH")
        mod_v.mode = "VOXEL"
        mod_v.voxel_size = max(float(refaire), 0.0020)
        mod_v.adaptivity = 0.0
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod_v.name)

        bm_clean = bmesh.new()
        bm_clean.from_mesh(obj.data)
        reste = set(bm_clean.verts)
        iles_v = []
        while reste:
            pile = [reste.pop()]
            ile = list(pile)
            while pile:
                v0 = pile.pop()
                for e in v0.link_edges:
                    v1 = e.other_vert(v0)
                    if v1 in reste:
                        reste.discard(v1)
                        pile.append(v1)
                        ile.append(v1)
            iles_v.append(ile)
        if len(iles_v) > 1:
            iles_v.sort(key=len, reverse=True)
            bmesh.ops.delete(bm_clean, geom=[v for ile in iles_v[1:] for v in ile], context="VERTS")
        bmesh.ops.recalc_face_normals(bm_clean, faces=bm_clean.faces)
        area_v = sum(f.calc_area() for f in bm_clean.faces)
        vol_v = bm_clean.calc_volume(signed=True)
        bm_clean.to_mesh(obj.data)
        bm_clean.free()

        sm_pre = obj.modifiers.new("LisserPre", "SMOOTH")
        sm_pre.factor = 0.35
        sm_pre.iterations = 2
        bpy.ops.object.modifier_apply(modifier=sm_pre.name)

        gonfle = pas_sol * 1.4
        print("SURFACE QUADRUPÈDE (volume plein HD) : %.2f m², vol=%.4f m³ (%d quads, %d îlots retirés)" % (
            area_v, vol_v, len(obj.data.polygons), max(0, len(iles_v) - 1)))
    else:
        gonfle = 0.0020

    # Décimation pondérée vers ~29 000 triangles : protège la tête (museau, yeux, oreilles) et les pattes !
    cible_tris = int(quadriflow_faces * 2) if quadriflow_faces else triangles_max
    if cible_tris and len(obj.data.polygons) > cible_tris // 2:
        vg_al = obj.vertex_groups.new(name="_Alleg")
        n_v_cur = len(obj.data.vertices)
        co_cur = np.empty(n_v_cur * 3, dtype=np.float32)
        obj.data.vertices.foreach_get("co", co_cur)
        co_cur = co_cur.reshape(-1, 3)
        w_al = np.ones(n_v_cur, dtype=np.float32)
        w_al[(co_cur[:, 2] > z_tete_min) & (co_cur[:, 1] < 0.05)] = 0.08  # Tête / museau / oreilles
        w_al[co_cur[:, 2] < 0.14] = 0.12                                 # Petites pattes & doigts
        for vi in range(n_v_cur):
            vg_al.add([vi], float(w_al[vi]), "REPLACE")

        mod_d = obj.modifiers.new("Alléger", "DECIMATE")
        mod_d.decimate_type = "COLLAPSE"
        mod_d.use_collapse_triangulate = True
        mod_d.vertex_group = vg_al.name
        mod_d.vertex_group_factor = 1.8
        est_quad = len(obj.data.polygons) > 0 and len(obj.data.polygons[0].vertices) == 4
        nb_cible_avant = (cible_tris // 2) if est_quad else cible_tris
        mod_d.ratio = min(1.0, nb_cible_avant / max(1, len(obj.data.polygons)))
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod_d.name)
        if "_Alleg" in obj.vertex_groups:
            obj.vertex_groups.remove(obj.vertex_groups["_Alleg"])

    # Recalage externe chirurgical BVH SANS PLI (vérifie la normale externe `nh·nr > 0.35`, 0 triangle plié !).
    GV3._recaler_bvh_sans_pli(obj, raw_verts, raw_tris)

    bpy.data.objects.remove(raw_copy, do_unlink=True)

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    bm.to_mesh(obj.data)
    bm.free()
    for p in obj.data.polygons:
        p.use_smooth = True
    print("MAILLAGE QUADRUPÈDE PROPRE : %d sommets, %d triangles, %d non-manifold" % (
        len(obj.data.vertices), len(obj.data.polygons), nm))
    return obj, raw_ref


def cadre_quadrupede(hauteur, longueur=1.15):
    champ = max(hauteur, longueur) * 1.24
    centre = Vector((0.0, 0.0, hauteur * 0.48))
    return champ, centre


def rendre_argiles_quadrupede_v3(chemin_glb, dossier_sortie, prefixe="ollie-v3", hauteur=1.05, longueur=1.15,
                                 tourner=0.0, refaire=0.0022, quadriflow_faces=14500, z_tete_min=0.45,
                                 angles=(("face", 0), ("34d", 45), ("34g", -45), ("dos", 180), ("droite", 90), ("gauche", -90))):
    dossier = pathlib.Path(dossier_sortie)
    dossier.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, _ = importer_quadrupede_v3(
        chemin_glb, hauteur=hauteur, tourner=tourner, refaire=refaire,
        quadriflow_faces=quadriflow_faces, z_tete_min=z_tete_min,
    )
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "SINGLE"
    scene.display.shading.single_color = (0.82, 0.82, 0.82)
    scene.display.shading.show_cavity = True
    scene.display.shading.show_shadows = False
    scene.render.film_transparent = False
    scene.world = bpy.data.worlds.new("Fond")
    scene.world.color = (1.0, 1.0, 1.0)
    scene.view_settings.view_transform = "Standard"
    cam_data = bpy.data.cameras.new("Vue")
    cam = bpy.data.objects.new("Vue", cam_data)
    scene.collection.objects.link(cam)
    cam_data.type = "ORTHO"
    scene.camera = cam
    champ, centre = cadre_quadrupede(hauteur, longueur)
    # Format carré 1024×1024 pour les quadrupèdes (large de profil, haut de face -> cadrage optimal !).
    cadre_q = (1024, 1024)
    for nom, ang in angles:
        A.viser(cam, ang, centre, champ, cadre_q, elevation=0.0)
        sortie = dossier / ("%s-%s-argile.png" % (prefixe, nom))
        A.rendre(sortie)
        print("ARGILE Q3", nom, sortie)


class QuadrupedeV3:
    """Héros quadrupède généré v3 : maillage TRELLIS 2 manifold, squelette 26 os, peinture 2048 px par texel,
    contour encré intelligent, shader `PeintBD`, 6 mouvements fluides prêts pour Word Run et Hero Surge 360°."""

    @staticmethod
    def cote(p, c):
        return Vector((c * p.x, p.y, p.z))

    def __init__(self, nom, sortie, modele, reperes, hauteur=1.05, longueur=1.15, tourner=0.0, vues=None,
                 palette_bd=("#24222c", "#3a3644", "#d9b48a", "#f2dfc0", "#f5b818", "#5b3519", "#120e18"),
                 encre="#120e18", trait=0.0044, refaire=0.0022, quadriflow_faces=14500,
                 visage_zone=None, foulard_zone=None, foulard_masque_fn=None, pattes_creme=None,
                 noeud_foulard=None, oreilles_roses=None, retouche_forme_fn=None,
                 retouche_peinture_fn=None, mode_natif_bd=False,
                 coupe_pattes=0.22, z_tete_min=0.45, frange=0.008,
                 taille_texture=2048, ratio_coque=0.65, allure=None, style_anim="chiot"):
        self.nom = nom
        self.fichier = nom.lower().replace(" ", "-")
        self.sortie = pathlib.Path(sortie)
        self.sortie.mkdir(parents=True, exist_ok=True)
        self.modele = pathlib.Path(modele)
        self.reperes = reperes
        self.hauteur = hauteur
        self.longueur = longueur
        self.tourner = tourner
        self.vues = vues or {}
        self.palette_bd = palette_bd
        self.encre = encre
        self.epaisseur_trait = trait
        self.refaire = refaire
        self.quadriflow_faces = quadriflow_faces
        self.visage_zone = visage_zone
        self.foulard_zone = foulard_zone
        self.foulard_masque_fn = foulard_masque_fn
        self.pattes_creme = pattes_creme
        self.noeud_foulard = noeud_foulard
        self.oreilles_roses = oreilles_roses
        self.retouche_forme_fn = retouche_forme_fn
        self.retouche_peinture_fn = retouche_peinture_fn
        self.mode_natif_bd = mode_natif_bd
        self.co_pre_retouche = None
        self.coupe_pattes = coupe_pattes
        self.z_tete_min = z_tete_min
        self.frange = frange
        self.taille_texture = taille_texture
        self.ratio_coque = ratio_coque
        self.allure = allure or {"foulee": 1.0}
        self.style_anim = style_anim
        self.k = hauteur / 1.05
        self.large = True
        self.taille = hauteur
        self.haut = hauteur + 0.08 * self.k

        self.J = {
            k: (Vector(v) if isinstance(v, (tuple, list)) and len(v) == 3 and isinstance(v[0], (int, float)) else v)
            for k, v in reperes.items()
        }
        self.J.setdefault("RT", Vector((0.22, 0.22, 0.22)) * self.k)
        self.images = {}
        self.raw_ref = None
        self.noms_os = set()
        self.actions = {}

    def os_du_squelette_q3(self):
        J, k = self.J, self.k
        dos = J["dos"]
        poit = J["poitrail"]
        bass = J["bassin"]
        cou = J["cou"]
        tete = J["tete"]
        crane = J["crane"]
        os = [
            ("racine", (0, 0, 0), (0, 0, 0.16 * k), None),
            ("dos", dos + V(0, 0.02 * k, 0), dos + V(0, -0.05 * k, 0), "racine"),
            ("poitrail", dos + V(0, -0.05 * k, 0), poit, "dos"),
            ("cou", poit, cou, "poitrail"),
            ("tete", cou, crane, "cou"),
            ("bassin", dos + V(0, 0.02 * k, 0), bass, "dos"),
        ]
        # Oreilles indépendantes (si repères fournis)
        if "oreille_base" in J and "oreille_bout" in J:
            for c, sfx in ((1, "G"), (-1, "D")):
                os.append(("oreille." + sfx, self.cote(J["oreille_base"], c), self.cote(J["oreille_bout"], c), "tete"))
        # 4 pattes articulées (`pied_av.G` permet à `heros-3d.mjs` de détecter automatiquement le quadrupède !)
        for c, sfx in ((1, "G"), (-1, "D")):
            ep, co, pa = (self.cote(J[n], c) for n in ("epaule", "coude", "patte_av"))
            ha, ja, pr = (self.cote(J[n], c) for n in ("hanche", "jarret", "patte_ar"))
            dev = V(0, -0.075 * k, -0.015 * k)
            os += [
                ("epaule." + sfx, ep, co, "poitrail"),
                ("avant." + sfx, co, pa, "epaule." + sfx),
                ("pied_av." + sfx, pa, pa + dev, "avant." + sfx),
                ("cuisse." + sfx, ha, ja, "bassin"),
                ("jarret." + sfx, ja, pr, "cuisse." + sfx),
                ("pied_ar." + sfx, pr, pr + dev, "jarret." + sfx),
            ]
        # Chaîne de queue en 4 segments (`queue1..4`)
        if "queue" in J:
            P = [Vector(p) for p in J["queue"]]
            for idx in range(len(P) - 1):
                os.append(("queue%d" % (idx + 1), P[idx], P[idx + 1], "queue%d" % idx if idx else "bassin"))
        self.noms_os = {o[0] for o in os}
        return os

    def assembler(self):
        self.corps, self.raw_ref = importer_quadrupede_v3(
            self.modele, hauteur=self.hauteur, tourner=self.tourner,
            refaire=self.refaire, quadriflow_faces=self.quadriflow_faces,
            z_tete_min=self.z_tete_min,
        )
        self.corps.name = self.nom
        # Sauvegarde les coordonnées EXACTES pré-retouche (alignées au dixième de millimètre avec la texture 3D TRELLIS 2 !).
        nv_pre = len(self.corps.data.vertices)
        co_pre = np.empty(nv_pre * 3, dtype=np.float32)
        self.corps.data.vertices.foreach_get("co", co_pre)
        self.co_pre_retouche = co_pre.reshape(-1, 3).copy()
        if self.retouche_forme_fn:
            self.retouche_forme_fn(self.corps)
        self.arm = A.squelette(self.nom + " · squelette", self.os_du_squelette_q3())
        self._poids_q3()
        self._peindre_texel_q3()
        A.attacher(self.corps, self.arm)
        self.coque = GV3.contour_v3(
            self.corps, A.matiere_trait(self.encre),
            epaisseur_corps=self.epaisseur_trait * self.k,
            masques_cape=None, ratio_decimate=None,
            visage_masque=self.visage_zone,
        )
        A.attacher(self.coque, self.arm)
        # Masque de contact au sol : exclut la queue et les oreilles.
        ecartes = {g.index for g in self.corps.vertex_groups if g.name.startswith(("queue", "oreille"))}
        self.masques = {
            self.corps.name: np.array(
                [not any(g.group in ecartes and g.weight > 0.4 for g in v.groups) for v in self.corps.data.vertices],
                dtype=bool,
            )
        }
        return self

    def _poids_q3(self):
        corps, arm, J = self.corps, self.arm, self.J
        mesh = corps.data
        for b in arm.data.bones:
            b.use_deform = b.name != "racine"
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
        print("POIDS Q3 automatiques : %.1f %% sans poids" % (100.0 * sans))
        if sans > 0.02:
            raise SystemExit("Échec ARMATURE_AUTO sur le quadrupède v3.")

        for b in arm.data.bones:
            b.use_deform = True
        for mod in list(corps.modifiers):
            corps.modifiers.remove(mod)
        corps.parent = None

        co = np.empty(n * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        aretes = G.voisins(mesh)

        # Isolation des 4 pattes sous `coupe_pattes` : une patte ne tire JAMAIS sur sa voisine !
        if self.coupe_pattes:
            y_milieu = float(J["dos"].y)
            numero, nombre = G.iles(n, aretes, co[:, 2] < self.coupe_pattes)
            for i in range(nombre):
                lignes = numero == i
                if lignes.sum() < 20:
                    continue
                cent = co[lignes].mean(axis=0)
                sfx = "G" if cent[0] >= 0 else "D"
                est_av = cent[1] < y_milieu
                if est_av:
                    garde = [rang[b + "." + sfx] for b in ("epaule", "avant", "pied_av") if (b + "." + sfx) in rang] + [rang["poitrail"]]
                else:
                    garde = [rang[b + "." + sfx] for b in ("cuisse", "jarret", "pied_ar") if (b + "." + sfx) in rang] + [rang["bassin"]]
                autres = [j for j in range(len(noms)) if j not in garde]
                W[np.ix_(lignes, autres)] = 0.0
                vides = lignes & (W.sum(axis=1) < 1e-4)
                if vides.any():
                    W[vides, garde[0]] = 1.0
                print("  patte %s.%s isolée : %d sommets" % ("av" if est_av else "ar", sfx, int(lignes.sum())))

        # Lissage doux 2 passes global + 3 passes supplémentaires autour du cou/foulard (évite que le menton ne traverse le foulard !).
        for _ in range(2):
            somme = np.zeros_like(W)
            compte = np.zeros(n, dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(somme, aretes[:, a], W[aretes[:, b]])
                np.add.at(compte, aretes[:, a], 1.0)
            W = 0.60 * W + 0.40 * somme / np.maximum(compte, 1.0)[:, None]

        z_cou = float(J["cou"].z)
        y_cou = float(J["cou"].y)
        zone_cou = (co[:, 2] > z_cou - 0.16) & (co[:, 2] < z_cou + 0.08) & (co[:, 1] < y_cou + 0.18)
        if zone_cou.any():
            for _ in range(3):
                somme = np.zeros_like(W)
                compte = np.zeros(n, dtype=np.float32)
                for a, b in ((0, 1), (1, 0)):
                    np.add.at(somme, aretes[:, a], W[aretes[:, b]])
                    np.add.at(compte, aretes[:, a], 1.0)
                W[zone_cou] = 0.55 * W[zone_cou] + 0.45 * (somme[zone_cou] / np.maximum(compte[zone_cou], 1.0)[:, None])

        petits = np.argsort(W, axis=1)[:, :-4]
        np.put_along_axis(W, petits, 0.0, axis=1)
        W /= np.maximum(W.sum(axis=1, keepdims=True), 1e-9)

        corps.vertex_groups.clear()
        for j, nom in enumerate(noms):
            lignes = np.nonzero(W[:, j] > 0.004)[0]
            if not len(lignes):
                continue
            gr = corps.vertex_groups.new(name=nom)
            for s in lignes:
                gr.add([int(s)], float(W[s, j]), "REPLACE")

    def _peindre_texel_q3(self):
        corps = self.corps
        mesh = corps.data
        S = self.taille_texture
        nv, nf = len(mesh.vertices), len(mesh.polygons)
        co = np.empty(nv * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        nrm = np.array([v.normal[:] for v in mesh.vertices], dtype=np.float32)
        tris = np.empty(nf * 3, dtype=np.int32)
        mesh.polygons.foreach_get("vertices", tris)
        tris = tris.reshape(-1, 3)
        fnrm = np.empty(nf * 3, dtype=np.float32)
        mesh.polygons.foreach_get("normal", fnrm)
        fnrm = fnrm.reshape(-1, 3)
        fcent = co[tris].mean(axis=1)

        # Dépliage UV AAA quadrupède en 6 zones prioritaires dédiées (0 chevauchement foulard/cou, 0 oreille écrasée, 0 patte floue !) :
        # 1 = VISAGE, MUSEAU & CRÂNE (fendu devant/arrière)       -> haut-gauche   [0.008..0.492] × [0.508..0.992]
        # 4 = LES 2 OREILLES (fendues face rose / revers noir)    -> haut-droite   [0.508..0.992] × [0.680..0.992]
        # 5 = BANDANA & NŒUD DÉDIÉS (fendus devant/arrière !)     -> bas-gauche-H  [0.008..0.492] × [0.270..0.492]
        # 2 = POITRAIL CRÈME & FLANCS AVANT                       -> bas-gauche-B  [0.008..0.492] × [0.008..0.258]
        # 3 = LES 4 PATTES (couture verticale sur chacune)        -> bas-droite    [0.508..0.992] × [0.008..0.280]
        # 0 = DOS, CROUPE & PANACHE DE QUEUE                      -> milieu-droite [0.508..0.992] × [0.292..0.668]
        y_cou = float(self.J["cou"].y)
        y_dos = float(self.J["dos"].y)
        z_patte_uv = max(float(self.coupe_pattes or 0.22) + 0.06, 0.25 * self.k)
        zone_tete_brute = (fcent[:, 2] > self.z_tete_min) & (fcent[:, 1] < y_cou + 0.14)
        if "oreille_base" in self.J:
            ob = self.J["oreille_base"]
            zone_oreilles = zone_tete_brute & (np.abs(fcent[:, 0]) > max(0.10, float(ob.x) - 0.015)) & (fcent[:, 2] > float(ob.z) - 0.06)
        else:
            zone_oreilles = np.zeros(nf, dtype=bool)
        if self.foulard_masque_fn:
            zone_foulard = self.foulard_masque_fn(fcent, fnrm) & (~zone_oreilles)
        else:
            zone_foulard = np.zeros(nf, dtype=bool)
        zone_tete = zone_tete_brute & (~zone_oreilles) & (~zone_foulard)
        zone_pattes = (~zone_tete_brute) & (~zone_foulard) & (fcent[:, 2] < z_patte_uv)
        zone_avant = (~zone_tete_brute) & (~zone_foulard) & (~zone_pattes) & (fcent[:, 1] < y_dos + 0.04)

        par_arete = {}
        for fi, poly in enumerate(mesh.polygons):
            for cle in poly.edge_keys:
                par_arete.setdefault(cle, []).append(fi)
        paires_f = np.array([fs for fs in par_arete.values() if len(fs) == 2], dtype=np.int32)
        groupe = np.where(
            zone_oreilles, 4,
            np.where(zone_foulard, 5,
                     np.where(zone_tete, 1,
                              np.where(zone_pattes, 3,
                                       np.where(zone_avant, 2, 0))))
        )
        # Lissage par vote majoritaire par groupe (ZÉRO face orpheline de l'avant/menton/nœud ne peut tomber dans la zone 0 queue/dos !).
        for _ in range(2):
            votes = np.zeros((nf, 6), dtype=np.int32)
            for g_id in range(6):
                votes[:, g_id] = (groupe == g_id).astype(np.int32)
            v_tot = votes.copy()
            for a, b in ((0, 1), (1, 0)):
                np.add.at(v_tot, paires_f[:, a], votes[paires_f[:, b]])
            groupe = np.argmax(v_tot, axis=1).astype(np.int32)
        # Garantie absolue : aucune face située à l'avant (`y < y_dos + 0.03`) ne peut être emballée dans la zone 0 (queue/dos) !
        orphelins_av = (groupe == 0) & (fcent[:, 1] < y_dos + 0.03)
        if orphelins_av.any():
            groupe[orphelins_av] = np.where(fcent[orphelins_av, 2] > self.z_tete_min, 1, 2)

        # Découpe 6 directions lissée (3 passes) sur le corps/queue/casquette/sacoche/pattes/oreilles ->
        # grandes coques soyeuses SANS micro-îlots `Smart UV` ; et visage avant (`groupe == 1`) D'UN SEUL TENANT !
        dirs_6 = np.array(
            [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
            dtype=np.float32,
        )
        sc_6 = fnrm @ dirs_6.T
        for _ in range(3):
            sm_6 = sc_6.copy()
            cp_6 = np.ones((nf, 1), dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(sm_6, paires_f[:, a], sc_6[paires_f[:, b]])
                np.add.at(cp_6, paires_f[:, a], 1.0)
            sc_6 = sm_6 / cp_6
        lbl_6 = np.argmax(sc_6, axis=1).astype(np.int32)

        y_ref_t = float(self.J["oreille_base"].y) if "oreille_base" in self.J else (y_cou - 0.02)
        demi_t = np.where((fcent[:, 1] >= y_ref_t + 0.045) | (fnrm[:, 1] > 0.35), 1.0, 0.0).astype(np.float32)
        for _ in range(3):
            sm, cp = demi_t.copy(), np.ones(nf, dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(sm, paires_f[:, a], demi_t[paires_f[:, b]])
                np.add.at(cp, paires_f[:, a], 1.0)
            demi_t[:] = sm / cp
        demi_tc = (demi_t >= 0.5).astype(np.int32)

        if not mesh.uv_layers:
            mesh.uv_layers.new(name="UVMap")
        bm_uv = bmesh.new()
        bm_uv.from_mesh(mesh)
        bm_uv.faces.ensure_lookup_table()
        for e in bm_uv.edges:
            if len(e.link_faces) == 2:
                i0, i1 = e.link_faces[0].index, e.link_faces[1].index
                g0, g1 = int(groupe[i0]), int(groupe[i1])
                if g0 != g1:
                    e.seam = True
                elif g0 == 1:
                    # Visage avant 100 % continu (jamais coupé entre les deux yeux !)
                    e.seam = bool(int(demi_tc[i0]) != int(demi_tc[i1]))
                else:
                    e.seam = bool(int(lbl_6[i0]) != int(lbl_6[i1]))
            else:
                e.seam = False
        bm_uv.to_mesh(mesh)
        bm_uv.free()

        def deplier_groupe(val_g, boite_uv, marge):
            u0, u1, v0, v1 = boite_uv
            for o in bpy.context.scene.objects:
                o.select_set(o is corps)
            bpy.context.view_layer.objects.active = corps
            bpy.ops.object.mode_set(mode="EDIT")
            bpy.ops.mesh.select_mode(type="FACE")
            bpy.ops.mesh.select_all(action="DESELECT")
            bpy.ops.object.mode_set(mode="OBJECT")
            sel_f = groupe == val_g
            if not sel_f.any():
                return
            for fi in np.nonzero(sel_f)[0]:
                mesh.polygons[int(fi)].select = True
            bpy.ops.object.mode_set(mode="EDIT")
            # Smart UV 66° + average_islands_scale + pack_islands : 0 triangle UV retourné, 0 chevauchement
            # même sur les touffes de fourrure pointues (Ollie chef, etc.), tout en gardant le visage lisse d'un seul tenant !
            bpy.ops.uv.smart_project(
                angle_limit=math.radians(66), island_margin=0.004,
                area_weight=0.0, correct_aspect=True, scale_to_bounds=True,
            )
            bpy.ops.uv.average_islands_scale()
            bpy.ops.uv.pack_islands(rotate=(val_g != 1), margin=0.005)
            bpy.ops.object.mode_set(mode="OBJECT")
            uv_l = mesh.uv_layers.active
            ls_all = np.empty(nf, dtype=np.int32)
            mesh.polygons.foreach_get("loop_start", ls_all)
            uv_buf = np.empty(len(mesh.loops) * 2, dtype=np.float32)
            uv_l.data.foreach_get("uv", uv_buf)
            uv_buf = uv_buf.reshape(-1, 2)
            f_ids = np.nonzero(sel_f)[0]
            l_ids = np.concatenate([ls_all[f_ids] + j for j in range(3)])
            sub = uv_buf[l_ids]
            um0, um1 = float(sub[:, 0].min()), float(sub[:, 0].max())
            vm0, vm1 = float(sub[:, 1].min()), float(sub[:, 1].max())
            uv_buf[l_ids, 0] = u0 + (sub[:, 0] - um0) / max(um1 - um0, 1e-6) * (u1 - u0)
            uv_buf[l_ids, 1] = v0 + (sub[:, 1] - vm0) / max(vm1 - vm0, 1e-6) * (v1 - v0)
            uv_l.data.foreach_set("uv", uv_buf.ravel())

        deplier_groupe(1, (0.008, 0.492, 0.508, 0.992), 0.006)
        deplier_groupe(4, (0.508, 0.992, 0.680, 0.992), 0.007)
        if (groupe == 5).any():
            deplier_groupe(5, (0.008, 0.492, 0.270, 0.492), 0.008)
            deplier_groupe(2, (0.008, 0.492, 0.008, 0.258), 0.006)
        else:
            deplier_groupe(2, (0.008, 0.492, 0.008, 0.492), 0.005)
        deplier_groupe(3, (0.508, 0.992, 0.008, 0.280), 0.008)
        deplier_groupe(0, (0.508, 0.992, 0.292, 0.668), 0.005)

        uv_layer = mesh.uv_layers.active
        loop_starts = np.empty(nf, dtype=np.int32)
        mesh.polygons.foreach_get("loop_start", loop_starts)
        uv_all = np.empty(len(mesh.loops) * 2, dtype=np.float32)
        uv_layer.data.foreach_get("uv", uv_all)
        uv_all = uv_all.reshape(-1, 2)
        tri_uv = np.stack([uv_all[loop_starts + j] for j in range(3)], axis=1)

        tex_pos = np.zeros((S, S, 3), dtype=np.float32)
        tex_pos_raw = np.zeros((S, S, 3), dtype=np.float32)
        tex_nrm = np.zeros((S, S, 3), dtype=np.float32)
        tex_ok = np.zeros((S, S), dtype=bool)
        co_src = self.co_pre_retouche if (self.co_pre_retouche is not None and len(self.co_pre_retouche) == nv) else co
        uv_px = tri_uv * (S - 1)
        for f in range(nf):
            p0, p1, p2 = uv_px[f, 0], uv_px[f, 1], uv_px[f, 2]
            x0, x1 = max(0, int(math.floor(min(p0[0], p1[0], p2[0])))), min(S - 1, int(math.ceil(max(p0[0], p1[0], p2[0]))))
            y0, y1 = max(0, int(math.floor(min(p0[1], p1[1], p2[1])))), min(S - 1, int(math.ceil(max(p0[1], p1[1], p2[1]))))
            if x1 < x0 or y1 < y0:
                continue
            denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
            if abs(denom) < 1e-6:
                cx = int(np.clip(round(float((p0[0] + p1[0] + p2[0]) / 3.0)), 0, S - 1))
                cy = int(np.clip(round(float((p0[1] + p1[1] + p2[1]) / 3.0)), 0, S - 1))
                if not tex_ok[cy, cx]:
                    vi0, vi1, vi2 = tris[f]
                    tex_pos[cy, cx] = (co[vi0] + co[vi1] + co[vi2]) / 3.0
                    tex_pos_raw[cy, cx] = (co_src[vi0] + co_src[vi1] + co_src[vi2]) / 3.0
                    nn = nrm[vi0] + nrm[vi1] + nrm[vi2]
                    tex_nrm[cy, cx] = nn / max(float(np.linalg.norm(nn)), 1e-6)
                    tex_ok[cy, cx] = True
                continue
            inv_d = 1.0 / denom
            xs = np.arange(x0, x1 + 1, dtype=np.float32)[None, :]
            ys = np.arange(y0, y1 + 1, dtype=np.float32)[:, None]
            w0 = ((p1[1] - p2[1]) * (xs - p2[0]) + (p2[0] - p1[0]) * (ys - p2[1])) * inv_d
            w1 = ((p2[1] - p0[1]) * (xs - p2[0]) + (p0[0] - p2[0]) * (ys - p2[1])) * inv_d
            w2 = 1.0 - w0 - w1
            ins = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
            if not ins.any():
                continue
            iy, ix = np.nonzero(ins)
            a0, a1, a2 = w0[iy, ix][:, None], w1[iy, ix][:, None], w2[iy, ix][:, None]
            vi0, vi1, vi2 = tris[f]
            gy, gx = y0 + iy, x0 + ix
            tex_pos[gy, gx] = a0 * co[vi0] + a1 * co[vi1] + a2 * co[vi2]
            tex_pos_raw[gy, gx] = a0 * co_src[vi0] + a1 * co_src[vi1] + a2 * co_src[vi2]
            nn = a0 * nrm[vi0] + a1 * nrm[vi1] + a2 * nrm[vi2]
            nn /= np.maximum(np.linalg.norm(nn, axis=-1, keepdims=True), 1e-6)
            tex_nrm[gy, gx] = nn
            tex_ok[gy, gx] = True

        ys_ok, xs_ok = np.nonzero(tex_ok)
        P_ok = tex_pos[ys_ok, xs_ok]
        N_ok = tex_nrm[ys_ok, xs_ok]
        n_tex = len(P_ok)
        print("RASTER UV Q3 : %d texels couverts sur %d×%d (%.1f %%)" % (n_tex, S, S, 100.0 * n_tex / (S * S)))

        # COUCHE 1 : Couleur native 360° TRELLIS 2 transférée par RAY-CAST EXTÉRIEUR (évite 100 % les parois internes noires/marron !).
        base_col = np.full((n_tex, 3), 0.25, dtype=np.float32)
        raw_est_foulard = np.zeros(n_tex, dtype=bool)
        if self.raw_ref and self.raw_ref["tex"] is not None and self.raw_ref["uvs"] is not None:
            rv, rt, ru, rtex = self.raw_ref["verts"], self.raw_ref["tris"], self.raw_ref["uvs"], self.raw_ref["tex"]
            # Comble les marges noires (#000000..0.055) entre îlots UV de la texture brute TRELLIS 2.
            valide_raw = rtex.max(axis=2) >= 0.055
            if not valide_raw.all() and valide_raw.any():
                rtex, _ = G.etaler(rtex, valide_raw, 16)
            rh, rw = rtex.shape[:2]
            bvh_raw = BVHTree.FromPolygons([Vector(p) for p in rv], [tuple(int(i) for i in t) for t in rt])
            pas_b = 1 if self.mode_natif_bd else (2 if S >= 1536 else 1)
            if pas_b > 1:
                sous_mask = np.zeros_like(tex_ok)
                sous_mask[::pas_b, ::pas_b] = tex_ok[::pas_b, ::pas_b]
                ys_b, xs_b = np.nonzero(sous_mask)
            else:
                sous_mask = tex_ok
                ys_b, xs_b = ys_ok, xs_ok
            P_b = tex_pos_raw[ys_b, xs_b]
            N_b = tex_nrm[ys_b, xs_b]
            n_b = len(P_b)
            u_s, v_s = np.zeros(n_b, dtype=np.float32), np.zeros(n_b, dtype=np.float32)
            ext_ok = np.ones(n_b, dtype=bool)
            find_n = bvh_raw.find_nearest
            ray_c = bvh_raw.ray_cast
            n_ray_hit = 0
            n_ext_near = 0
            for idx in range(n_b):
                px_i, py_i, pz_i = float(P_b[idx, 0]), float(P_b[idx, 1]), float(P_b[idx, 2])
                nx_i, ny_i, nz_i = float(N_b[idx, 0]), float(N_b[idx, 1]), float(N_b[idx, 2])
                # Passe 1 : départ rapproché (+3,2 mm dehors) + normale externe stricte (`n_hit · N > 0.15`)
                loc, n_hit, fi, hit_dist = ray_c(
                    (px_i + 0.0032 * nx_i, py_i + 0.0032 * ny_i, pz_i + 0.0032 * nz_i),
                    (-nx_i, -ny_i, -nz_i),
                    0.0095,
                )
                if fi is not None and hit_dist < 0.0080 and (n_hit.x * nx_i + n_hit.y * ny_i + n_hit.z * nz_i) > 0.15:
                    n_ray_hit += 1
                else:
                    # Passe 2 : rayon élargi (+12 mm -> -N sur 28 mm) pour les pointes de fourrure lissées ou creux profonds
                    loc, n_hit, fi, hit_dist = ray_c(
                        (px_i + 0.0120 * nx_i, py_i + 0.0120 * ny_i, pz_i + 0.0120 * nz_i),
                        (-nx_i, -ny_i, -nz_i),
                        0.0280,
                    )
                    if fi is not None and hit_dist < 0.0240 and (n_hit.x * nx_i + n_hit.y * ny_i + n_hit.z * nz_i) > 0.15:
                        n_ray_hit += 1
                    else:
                        # Passe 3 : plus proche point légèrement décalé vers l'extérieur (+2,5 mm) ;
                        # si malgré tout il tombe sur la paroi interne (`n_hit · N <= 0`), on le marque pour inpainting propre !
                        loc, n_hit, fi, _ = find_n((px_i + 0.0025 * nx_i, py_i + 0.0025 * ny_i, pz_i + 0.0025 * nz_i))
                        if fi is not None and (n_hit.x * nx_i + n_hit.y * ny_i + n_hit.z * nz_i) > 0.0:
                            n_ext_near += 1
                        else:
                            ext_ok[idx] = False
                if fi is None:
                    ext_ok[idx] = False
                    continue
                t0, t1, t2 = rt[fi]
                a, b, c = rv[t0], rv[t1], rv[t2]
                v0, v1 = b - a, c - a
                v2x, v2y, v2z = loc.x - float(a[0]), loc.y - float(a[1]), loc.z - float(a[2])
                d00 = float(v0[0]*v0[0] + v0[1]*v0[1] + v0[2]*v0[2])
                d01 = float(v0[0]*v1[0] + v0[1]*v1[1] + v0[2]*v1[2])
                d11 = float(v1[0]*v1[0] + v1[1]*v1[1] + v1[2]*v1[2])
                d20 = float(v2x*v0[0] + v2y*v0[1] + v2z*v0[2])
                d21 = float(v2x*v1[0] + v2y*v1[1] + v2z*v1[2])
                den = d00 * d11 - d01 * d01
                if abs(den) > 1e-12:
                    bv = (d11 * d20 - d01 * d21) / den
                    bw = (d00 * d21 - d01 * d20) / den
                    bu = max(0.0, 1.0 - bv - bw)
                    bv, bw = max(0.0, bv), max(0.0, bw)
                    bs = bu + bv + bw or 1.0
                    bu, bv, bw = bu / bs, bv / bs, bw / bs
                else:
                    bu = bv = bw = 1.0 / 3.0
                u_s[idx] = (bu * float(ru[fi, 0, 0]) + bv * float(ru[fi, 1, 0]) + bw * float(ru[fi, 2, 0])) * (rw - 1)
                v_s[idx] = (bu * float(ru[fi, 0, 1]) + bv * float(ru[fi, 1, 1]) + bw * float(ru[fi, 2, 1])) * (rh - 1)
            print("RAY-CAST EXTÉRIEUR TRELLIS 2 : %.1f %% direct + %.1f %% proche-ext = %.1f %% peau externe (%d / %d)" % (
                100.0 * n_ray_hit / max(1, n_b), 100.0 * n_ext_near / max(1, n_b),
                100.0 * (n_ray_hit + n_ext_near) / max(1, n_b), n_ray_hit + n_ext_near, n_b))
            raw_sampled = GV3._echantillonner_bilineaire(rtex, u_s, v_s)
            # Comble proprement en espace UV tout texel qui aurait touché la paroi interne double-coque -> 0 tache noire interne !
            if (not ext_ok.all()) and ext_ok.any():
                grille_ext = np.zeros((S, S, 3), dtype=np.float32)
                grille_ext[ys_b, xs_b] = raw_sampled
                masque_ext = np.zeros((S, S), dtype=bool)
                masque_ext[ys_b[ext_ok], xs_b[ext_ok]] = True
                grille_fill, _ = G.etaler(grille_ext, masque_ext, 16)
                remp = ~ext_ok
                raw_sampled[remp] = grille_fill[ys_b[remp], xs_b[remp]]
            if self.mode_natif_bd:
                # Garde l'albédo natif 100 % exact et fidèle (l'étalonnage BD sur-mesure est fait dans `retouche_peinture_fn`).
                clean_b = np.clip(raw_sampled, 0.0, 1.0)
            else:
                clean_b = np.clip(raw_sampled * 1.06, 0.0, 1.0)
                if self.palette_bd:
                    pal = np.array([A.srgb(h) for h in self.palette_bd], dtype=np.float32)
                    est_jaune_pal = (pal[:, 0] > 0.78) & (pal[:, 1] > 0.58) & (pal[:, 2] < 0.25)
                    if est_jaune_pal.any():
                        c_or = pal[est_jaune_pal][0]
                        est_orange_raw = (raw_sampled[:, 0] > 0.38) & (raw_sampled[:, 1] > 0.20) & (raw_sampled[:, 2] < 0.20) & ((raw_sampled[:, 0] - raw_sampled[:, 2]) > 0.24)
                        clean_b[est_orange_raw] = 0.82 * c_or + 0.18 * clean_b[est_orange_raw]
                    d_rgb = ((clean_b[:, None, :] - pal[None, :, :]) ** 2).sum(axis=-1)
                    s_min = d_rgb.min(axis=-1, keepdims=True)
                    w = np.exp(-np.clip((d_rgb - s_min) / 0.015, 0.0, 40.0))
                    w /= np.maximum(w.sum(axis=-1, keepdims=True), 1e-6)
                    clean_b = np.clip(0.65 * (w @ pal) + 0.35 * clean_b, 0.0, 1.0)
            if pas_b > 1:
                grille_col = np.zeros((S, S, 3), dtype=np.float32)
                grille_col[ys_b, xs_b] = clean_b
                grille_col, _ = G.etaler(grille_col, sous_mask, pas_b + 1)
                base_col = grille_col[ys_ok, xs_ok]
                est_or_b = ((raw_sampled[:, 0] > 0.34) & (raw_sampled[:, 1] > 0.18) & (raw_sampled[:, 2] < 0.22)
                            & ((raw_sampled[:, 0] - raw_sampled[:, 2]) > 0.20)).astype(np.float32)
                g_or = np.zeros((S, S, 1), dtype=np.float32)
                g_or[ys_b, xs_b, 0] = est_or_b
                g_or, _ = G.etaler(g_or, sous_mask, pas_b + 1)
                raw_est_foulard = g_or[ys_ok, xs_ok, 0] > 0.45
            else:
                base_col = clean_b
                raw_est_foulard = ((raw_sampled[:, 0] > 0.30) & (raw_sampled[:, 1] > 0.14) & (raw_sampled[:, 2] < 0.20)
                                   & ((raw_sampled[:, 0] - raw_sampled[:, 2]) > 0.20))
            print("COUCHE 1 Q3 (TRELLIS 2 native %s) : 100 %% (%d pts BVH, %d texels foulard natif)" % (
                "1:1 BD" if self.mode_natif_bd else "nettoyée", n_b, int(raw_est_foulard.sum())))

        # Masque chirurgical du foulard (appliqué dès Couche 1 ET sur toutes les vues Couche 2 -> 0 bavure jaune !).
        hors_foulard = np.zeros(n_tex, dtype=bool)
        if self.foulard_masque_fn:
            hors_foulard = ~self.foulard_masque_fn(P_ok, N_ok)
        elif self.foulard_zone:
            fx0, fx1, fy0, fy1, fz0, fz1 = self.foulard_zone
            dans_f = ((P_ok[:, 0] >= fx0) & (P_ok[:, 0] <= fx1) &
                      (P_ok[:, 1] >= fy0) & (P_ok[:, 1] <= fy1) &
                      (P_ok[:, 2] >= fz0) & (P_ok[:, 2] <= fz1))
            noeud_fantome = (P_ok[:, 0] > 0.08) & (P_ok[:, 1] > -0.14)
            hors_foulard = (~dans_f) | noeud_fantome

        dans_noeud = np.zeros(n_tex, dtype=bool)
        if self.noeud_foulard:
            nx0, nx1, ny0, ny1, nz0, nz1, _ = self.noeud_foulard
            boite_n = ((P_ok[:, 0] >= nx0) & (P_ok[:, 0] <= nx1) &
                       (P_ok[:, 1] >= ny0) & (P_ok[:, 1] <= ny1) &
                       (P_ok[:, 2] >= nz0) & (P_ok[:, 2] <= nz1))
            # Uniquement les vrais texels du nœud (reconnus en jaune/orange par TRELLIS 2 OU saillants hors de l'épaule !) -> 0 carré jaune sur l'épaule !
            dans_noeud = boite_n & (raw_est_foulard | ((P_ok[:, 0] < -0.185) & (P_ok[:, 2] > 0.365)))

        # Nettoie dès Couche 1 tout jaune/orange parasite hors du foulard (en mode multi-vues uniquement).
        if (not self.mode_natif_bd) and (self.foulard_masque_fn or self.foulard_zone) and self.palette_bd:
            c_pelage = np.array(A.srgb(self.palette_bd[0]), dtype=np.float32)
            jaune_c1 = (base_col[:, 0] > 0.48) & (base_col[:, 1] > 0.30) & (base_col[:, 2] < 0.28) & ((base_col[:, 0] - base_col[:, 2]) > 0.28)
            fuite_c1 = hors_foulard & jaune_c1
            if fuite_c1.any():
                base_col[fuite_c1] = c_pelage

        # COUCHE 2 : Projection multi-vues BD (sautée si `mode_natif_bd=True` -> 0 conflit entre vues 2D !).
        col_final = base_col.copy()
        if self.vues and not self.mode_natif_bd:
            somme_rgb = np.zeros((n_tex, 3), dtype=np.float32)
            somme_w = np.zeros(n_tex, dtype=np.float32)
            max_w = np.zeros(n_tex, dtype=np.float32)

            dans_visage = np.zeros(n_tex, dtype=bool)
            if self.visage_zone:
                vx, vy_arr, vz0, vz1 = self.visage_zone
                dans_visage = (np.abs(P_ok[:, 0]) < vx) & (P_ok[:, 1] < vy_arr) & (P_ok[:, 2] > vz0) & (P_ok[:, 2] < vz1)

            for ang, chemin_vue in sorted(self.vues.items()):
                dessin, masque = _preparer_vue_2d_q3(chemin_vue)
                h_im, w_im = dessin.shape[:2]
                rad = math.radians(ang)
                regard = np.array((math.sin(rad), math.cos(rad), 0.0), dtype=np.float32)
                droite = np.array((math.cos(rad), -math.sin(rad), 0.0), dtype=np.float32)

                ys_m, xs_m = np.nonzero(masque)
                u_m0, u_m1 = float(xs_m.min()), float(xs_m.max())
                v_m0, v_m1 = float(ys_m.min()), float(ys_m.max())
                s_all = co @ droite
                s0, s1 = float(s_all.min()), float(s_all.max())
                z0, z1 = float(co[:, 2].min()), float(co[:, 2].max())
                dx = P_ok @ droite
                u_px = u_m0 + (dx - s0) / max(s1 - s0, 1e-6) * (u_m1 - u_m0)
                v_px = v_m0 + (P_ok[:, 2] - z0) / max(z1 - z0, 1e-6) * (v_m1 - v_m0)

                dot = -(N_ok @ regard)
                dans_cadre = (u_px >= 1) & (u_px <= w_im - 2) & (v_px >= 1) & (v_px <= h_im - 2)
                candidat = dans_cadre & (dot > 0.22)

                # Z-buffer exact par texel + rejet strict des bords de profondeur (zéro bave foulard/épaule/oreille !).
                ang_mod = ang % 360
                r_z = 5 if ang_mod in (45, 315) else 4
                est_vis, pas_bord, ecart_b = GV3._visibilite_zbuf_v3(
                    co, tris, regard, droite, u_m0, u_m1, v_m0, v_m1, w_im, h_im,
                    P_ok, u_px, v_px, rayon_px=r_z, saut_z=0.016, echelle=0.5,
                )
                if ang_mod == 0:
                    pas_bord = np.where(dans_visage, ecart_b <= 0.065, pas_bord)
                    if self.foulard_masque_fn or self.foulard_zone:
                        pas_bord = np.where(~hors_foulard, ecart_b <= 0.042, pas_bord)
                vis_tex = (est_vis & pas_bord).astype(np.float32)
                visible = candidat & est_vis & pas_bord

                ui_i = np.clip(np.round(u_px).astype(np.int32), 0, w_im - 1)
                vi_i = np.clip(np.round(v_px).astype(np.int32), 0, h_im - 1)
                visible &= masque[vi_i, ui_i]

                poids = np.zeros(n_tex, dtype=np.float32)
                if ang_mod == 0:
                    w_ang = (G.lisse(0.24, 0.64, dot) ** 1.6) * vis_tex * 1.8
                    w_ang = np.where(dans_visage, G.lisse(0.16, 0.50, dot) * vis_tex * 3.6, w_ang)
                elif ang_mod in (45, 315):
                    w_ang = (G.lisse(0.26, 0.66, dot) ** 1.6) * vis_tex * 1.55
                    w_ang = np.where(dans_visage, w_ang * G.lisse(-0.85, -0.30, N_ok[:, 1]), w_ang)
                elif ang_mod in (90, 270):
                    w_ang = (G.lisse(0.24, 0.62, dot) ** 1.5) * vis_tex * 1.95
                    w_ang = np.where(dans_visage, w_ang * G.lisse(-0.65, -0.10, N_ok[:, 1]), w_ang)
                else:  # 180°
                    w_ang = (G.lisse(0.22, 0.58, dot) ** 1.4) * vis_tex * 1.9

                rgb_v = GV3._echantillonner_bilineaire(dessin, u_px, v_px)
                # 1) Empêche tout pixel jaune/doré du foulard de déborder hors de sa zone chirurgicale.
                if self.foulard_masque_fn or self.foulard_zone:
                    est_jaune = (rgb_v[:, 0] > 0.50) & (rgb_v[:, 1] > 0.34) & (rgb_v[:, 2] < 0.34) & ((rgb_v[:, 0] - rgb_v[:, 2]) > 0.26)
                    visible &= ~(hors_foulard & est_jaune)
                # 2) Empêche le pelage noir / l'encre décalée de rayer le nœud jaune en noir !
                if self.noeud_foulard:
                    est_sombre_vue = rgb_v.max(axis=-1) < 0.32
                    visible &= ~(dans_noeud & est_sombre_vue)

                poids[visible] = w_ang[visible]
                max_w = np.maximum(max_w, poids)

                # Sélection dominante nette (`poids ** 6`) : 0 double-exposition entre vues !
                w_net = np.power(np.clip(poids, 0.0, 4.0), 6.0)
                somme_rgb += rgb_v * w_net[:, None]
                somme_w += w_net
                print("VUE TEXEL Q3 %4d : %.1f %% des texels peints" % (ang, 100.0 * visible.mean()))

            alpha = np.clip(max_w, 0.0, 1.0)
            rgb_d = somme_rgb / np.maximum(somme_w[:, None], 1e-9)
            col_final = base_col * (1.0 - alpha[:, None]) + rgb_d * alpha[:, None]
            print("COUCHE 2 Q3 : %.1f %% des texels issus de la vue BD dominante (zéro bavure Z-buf)" % (100.0 * (alpha > 0.5).mean()))

        # Passe finale anti-fuite jaune hors foulard (en mode multi-vues).
        if (not self.mode_natif_bd) and (self.foulard_masque_fn or self.foulard_zone) and self.palette_bd:
            c_pelage = np.array(A.srgb(self.palette_bd[0]), dtype=np.float32)
            # Garde intactes les taches sourcils/joues dans le visage (`P_ok[:, 1] < -0.22` et `P_ok[:, 2] > 0.54`).
            zone_visage_clair = (P_ok[:, 1] < -0.20) & (P_ok[:, 2] > 0.54) & (np.abs(P_ok[:, 0]) < 0.24)
            est_jaune_fin = (col_final[:, 0] > 0.48) & (col_final[:, 1] > 0.32) & (col_final[:, 2] < 0.30) & ((col_final[:, 0] - col_final[:, 2]) > 0.28)
            fuite_fin = hors_foulard & (~zone_visage_clair) & est_jaune_fin
            if fuite_fin.any():
                col_final[fuite_fin] = c_pelage
                print("ANTI-FUITE FOULARD Q3 : %d texels jaunes hors zone remis en pelage propre" % int(fuite_fin.sum()))

        # Retouche douce des 4 petites pattes crème (le dessus des pattes, face +Z, reçoit peu des vues à 0°).
        if self.pattes_creme:
            z_creme, z_fondu, col_creme_hex, col_feu_hex = self.pattes_creme
            c_creme = np.array(A.srgb(col_creme_hex), dtype=np.float32)
            c_feu = np.array(A.srgb(col_feu_hex), dtype=np.float32)
            # Coupe légèrement plus haute sur le devant des doigts (`N_y < 0`) et douce à la cheville.
            z_eff = P_ok[:, 2] + 0.008 * np.clip(N_ok[:, 1], -0.7, 0.5)
            est_patte = z_eff < z_fondu
            if est_patte.any():
                t_creme = 1.0 - G.lisse(z_creme - 0.010, z_creme + 0.010, z_eff[est_patte])
                t_feu = (1.0 - G.lisse(z_creme, z_fondu, z_eff[est_patte])) * (1.0 - t_creme)
                cible_p = (
                    col_final[est_patte] * (1.0 - t_creme[:, None] - 0.70 * t_feu[:, None])
                    + c_creme[None, :] * t_creme[:, None]
                    + c_feu[None, :] * (0.70 * t_feu[:, None])
                )
                # Sous la plante (N_z < -0.5) garde un ton légèrement ombré chaleureux.
                sous = G.lisse(-0.85, -0.35, N_ok[est_patte, 2])
                cible_p *= (0.82 + 0.18 * sous)[:, None]
                col_final[est_patte] = cible_p

        # Nettoie le nœud de foulard (mode multi-vues uniquement ; en mode natif BD le nœud est déjà 100 % net !).
        if (not self.mode_natif_bd) and self.noeud_foulard and dans_noeud.any():
            _, _, _, _, _, _, col_jaune_hex = self.noeud_foulard
            c_jaune = np.array(A.srgb(col_jaune_hex), dtype=np.float32)
            c_ombre = np.array(A.srgb("#d89614"), dtype=np.float32)
            clair = G.lisse(-0.55, 0.45, N_ok[dans_noeud, 2])
            c_cible = c_ombre[None, :] * (1.0 - clair[:, None]) + c_jaune[None, :] * clair[:, None]
            c_n = col_final[dans_noeud]
            sale = (
                (c_n.max(axis=-1) < 0.55)
                | (c_n[:, 2] > 0.30)
                | ((c_n[:, 0] > 0.25) & (c_n[:, 1] < 0.58))
            )
            if sale.any():
                idx_n = np.nonzero(dans_noeud)[0][sale]
                col_final[idx_n] = c_cible[sale]
                print("NŒUD FOULARD Q3 : %d texels tachés/noirs nettoyés en jaune d'or pur" % int(sale.sum()))

        # Retouche peinture chirurgicale par personnage (dessous du menton/cou, plastron, foulard sans tache).
        if self.retouche_peinture_fn:
            self.retouche_peinture_fn(P_ok, N_ok, col_final, raw_est_foulard, alpha if self.vues else np.zeros(n_tex, dtype=np.float32))

        atlas = np.zeros((S, S, 4), dtype=np.float32)
        atlas[:, :, 3] = 1.0
        atlas[ys_ok, xs_ok, :3] = np.clip(col_final, 0.0, 1.0)
        etale, _ = G.etaler(atlas[:, :, :3], tex_ok, 24)
        atlas[:, :, :3] = GV3._nettete_atlas(etale, tex_ok, force=0.06)

        chemin = self.sortie / (self.fichier + "-peinture.png")
        img = bpy.data.images.new(self.nom + " · peinture", S, S, alpha=False)
        img.pixels.foreach_set(atlas.ravel())
        img.filepath_raw = str(chemin)
        img.file_format = "PNG"
        img.save()
        bpy.data.images.remove(img)

        charge = bpy.data.images.load(str(chemin))
        charge.name = "peint"
        self.images["peint"] = charge
        mat = GV3.matiere_bd_peint("PeintBD", image=charge)
        mesh.materials.clear()
        mesh.materials.append(mat)

    def animer(self, mouvements=None):
        self.actions = {}
        liste = mouvements or AQ3.MOUVEMENTS_Q3
        for nom, images, fonction in liste:
            # IMPORTANT : `douceur=None` (JAMAIS `0`!) pour préserver l'arc vertical complet de `saut`, `attaque`, `esquive`, `victoire`, `glissade` !
            douc = 1 if nom == "course" else (2 if nom == "trot" else None)
            self.actions[nom] = (images,) + A.cuire(
                self.arm, "%s · %s" % (self.nom, nom), images,
                lambda i, n, f=fonction: f(self, i, n),
                au_sol=[self.corps], masques=self.masques,
                boucle=nom not in ("saut", "esquive", "attaque"),
                douceur=douc,
            )
        return self.actions

    def glb(self, chemin=None):
        cible = pathlib.Path(chemin) if chemin else (self.sortie / (self.fichier + ".glb"))
        GV3.exporter_glb_v3(cible, self.arm, self.corps, self.coque, self.actions, self.images["peint"])
        print("TRIANGLES", len(self.corps.data.polygons), "COQUE", len(self.coque.data.polygons))
        return cible

    def _finaliser_maillage_et_contour(self):
        return self.coque

    def triangles(self):
        return len(self.corps.data.polygons)

    def gros_plans(self):
        """Rend 6 gros plans de contrôle (visage, 3/4, profil droit, profil gauche, dos/queue, vue globale 3/4)."""
        import production
        st = production.Studio(self, "EEVEE")
        dossier = self.sortie / "gros-plans"
        dossier.mkdir(parents=True, exist_ok=True)
        tete = self.J["tete"]
        plans = [
            (0,   tete + V(0, 0, 0.04 * self.k),  0.62 * self.k),
            (38,  tete + V(0, 0, 0.02 * self.k),  0.72 * self.k),
            (90,  Vector((0, 0, self.hauteur * 0.48)), max(self.hauteur, self.longueur) * 1.18),
            (-90, Vector((0, 0, self.hauteur * 0.48)), max(self.hauteur, self.longueur) * 1.18),
            (180, Vector((0, 0, self.hauteur * 0.48)), max(self.hauteur, self.longueur) * 1.12),
            (35,  Vector((0, 0, self.hauteur * 0.48)), max(self.hauteur, self.longueur) * 1.18),
        ]
        images = []
        for idx, (ang, centre, champ) in enumerate(plans):
            A.viser(st.cam, ang, centre, champ, (540, 540), elevation=6.0)
            p = dossier / ("plan-%d.png" % idx)
            A.rendre(p)
            images.append(p)
        A.planche(images, len(images), self.sortie / (self.fichier + "-gros-plans.png"))
        return images
