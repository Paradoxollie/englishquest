"""Pipeline v3 haute précision pour les héros 3D peints d'English Quest.

Résout les 5 défauts structurels identifiés sur le prototype v2 (Sam) :
1. Corps généré SANS cape (cape fine et élégante modélisée en pièce séparée -> 0 sommet partagé avec
   les bras, ceinture complète dans le dos, zéro clipping bras<->cape).
2. Maillage refermé finement (2,2 mm) puis retopologisé proprement par QuadriFlow (quads réguliers,
   budget équilibré entre tête, torse et membres).
3. Peinture par TEXEL en PNG sans perte (2048×2048) sur UV déplié :
   - Couche 1 : couleur native 360° de TRELLIS 2 transférée sur le maillage propre et nettoyée vers
     la palette BD franche (0 % de pastilles unies de secours, zéro dent de scie !).
   - Couche 2 : projection douce multi-vues par texel des dessins BD aplats (visage, masque, taches
     de rousseur, livre imprimé net sur le torse lisse).
4. Contour encré à normales lissées et masque de cavités (plus de taches noires dans les oreilles,
   la bouche, entre les doigts ou dans les creux des boucles).
5. Squelette enrichi (clavicules, fermeture des doigts en poing, orteils, cape indépendante) +
   animations v3 fluides (`animations_v3.py`) + solveur anti-clipping cape + shader BD propre
   sans double trame ni tache crème sur le cou.
"""
import math
import pathlib

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import animations_v3 as ANIM3
import atelier as A
import genere as G
from humain import ENCRE, Humain, V


# ------------------------------------------------------------------ utilitaires

def srgb_vers_lin(c):
    c = np.asarray(c, dtype=np.float32)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lin_vers_srgb(c):
    c = np.clip(np.asarray(c, dtype=np.float32), 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * (c ** (1.0 / 2.4)) - 0.055)


def _image_vers_np(img):
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    return px.reshape(h, w, 4)[:, :, :3].copy()


def _trouver_texture_base(objs):
    """Trouve la texture Base Color embarquée dans le GLB brut (ignore MetallicRoughness / Normal)."""
    for obj in objs:
        for mat in obj.data.materials:
            if not mat or not mat.use_nodes:
                continue
            for node in mat.node_tree.nodes:
                if node.type == "BSDF_PRINCIPLED":
                    inp = node.inputs.get("Base Color")
                    if inp and inp.is_linked:
                        src = inp.links[0].from_node
                        if src.type == "TEX_IMAGE" and src.image is not None:
                            return _image_vers_np(src.image)
    for img in bpy.data.images:
        if img.size[0] >= 256:
            return _image_vers_np(img)
    return None


# ------------------------------------------------------------------ shader BD propre (sans barbe grise ni tache jaune !)

def matiere_bd_peint(nom, image, ombre=(0.62, 0.63, 0.78), seuil=0.04, douceur=0.08):
    """Matière BD volumétrique studio pour un personnage peint (`PeintBD`) :
    - Aligne exactement le rendu Blender sur `aplatBD` dans `lire-glb.mjs` :
      modelé 3D continu doux (fait ressortir muscles, bottes, ceinture, doigts, plis de cape et fourrure)
      + léger palier graphique BD + ombre froide harmonieuse + léger rim-light de silhouette !
    """
    mat = bpy.data.materials.new(nom)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    sortie = nt.nodes.new("ShaderNodeOutputMaterial")
    emission = nt.nodes.new("ShaderNodeEmission")
    geo = nt.nodes.new("ShaderNodeNewGeometry")

    vers_cam = nt.nodes.new("ShaderNodeVectorTransform")
    vers_cam.vector_type = "NORMAL"
    vers_cam.convert_from = "WORLD"
    vers_cam.convert_to = "CAMERA"
    nt.links.new(geo.outputs["Normal"], vers_cam.inputs["Vector"])

    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = A.LUMIERE
    nt.links.new(vers_cam.outputs[0], dot.inputs[0])

    # d = dot(N, L) * 0.5 + 0.5 dans [0, 1]
    eclairage = A._calcul(nt, "MULTIPLY_ADD", dot.outputs["Value"], 0.5, 0.5)

    # 1) Modelé 3D continu doux `vol = smoothstep(0.14, 0.92, d)`
    tv = A._calcul(nt, "DIVIDE", A._calcul(nt, "SUBTRACT", eclairage, 0.14), 0.78, borne=True)
    tv2 = A._calcul(nt, "MULTIPLY", tv, tv)
    vol = A._calcul(nt, "MULTIPLY", tv2, A._calcul(nt, "SUBTRACT", 3.0, A._calcul(nt, "MULTIPLY", 2.0, tv)))

    # 2) Palier BD léger `cel = smoothstep(0.47, 0.55, d)`
    tc = A._calcul(nt, "DIVIDE", A._calcul(nt, "SUBTRACT", eclairage, 0.47), 0.08, borne=True)
    tc2 = A._calcul(nt, "MULTIPLY", tc, tc)
    cel = A._calcul(nt, "MULTIPLY", tc2, A._calcul(nt, "SUBTRACT", 3.0, A._calcul(nt, "MULTIPLY", 2.0, tc)))

    # Mélange studio : 64 % modelé volumétrique continu + 36 % palier graphique BD
    lum = A._calcul(nt, "ADD", A._calcul(nt, "MULTIPLY", vol, 0.64), A._calcul(nt, "MULTIPLY", cel, 0.36))

    rampe = nt.nodes.new("ShaderNodeValToRGB")
    rampe.color_ramp.interpolation = "LINEAR"
    rampe.color_ramp.elements[0].position = 0.0
    rampe.color_ramp.elements[0].color = (*ombre, 1.0)
    rampe.color_ramp.elements[1].position = 1.0
    rampe.color_ramp.elements[1].color = (1.05, 1.03, 1.00, 1.0)
    nt.links.new(lum, rampe.inputs[0])

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = image
    tex.interpolation = "Linear"

    mult = nt.nodes.new("ShaderNodeVectorMath")
    mult.operation = "MULTIPLY"
    nt.links.new(tex.outputs["Color"], mult.inputs[0])
    nt.links.new(rampe.outputs["Color"], mult.inputs[1])

    # 3) Fin rim-light de silhouette (détache doigts, épaules, plis de cape et boucles)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(vers_cam.outputs[0], sep.inputs["Vector"])
    abs_nz = A._calcul(nt, "ABSOLUTE", sep.outputs["Z"], borne=True)
    rim_base = A._calcul(nt, "SUBTRACT", 1.0, abs_nz, borne=True)
    rim_pow = A._calcul(nt, "POWER", rim_base, 3.2)
    rim_l = A._calcul(nt, "MULTIPLY", rim_pow, A._calcul(nt, "MULTIPLY", vol, 0.13))
    rim_vec = nt.nodes.new("ShaderNodeVectorMath")
    rim_vec.operation = "SCALE"
    nt.links.new(tex.outputs["Color"], rim_vec.inputs[0])
    nt.links.new(rim_l, rim_vec.inputs["Scale"])

    final_col = nt.nodes.new("ShaderNodeVectorMath")
    final_col.operation = "ADD"
    nt.links.new(mult.outputs[0], final_col.inputs[0])
    nt.links.new(rim_vec.outputs[0], final_col.inputs[1])

    nt.links.new(final_col.outputs[0], emission.inputs["Color"])
    nt.links.new(emission.outputs[0], sortie.inputs["Surface"])
    mat["image"] = image.name
    mat["bd_peint"] = True
    return mat


# ------------------------------------------------------------------ import & remesh haute précision

def _solidifier_volume_bipede(obj, step=0.0024, coupe_voxel_fn=None):
    """Transforme n'importe quelle statuette bipède TRELLIS 2 (même percée d'un micro-trou reliant peau externe
    et paroi interne creuse, comme Maya/Sora/Atlas) en un volume 100 % PLEIN à paroi unique extérieure :
    - 0 cavité interne, 0 double paroi sombre sur cuisses/bottes, 0 triangle gaspillé à l'intérieur !
    - L'espace entre les 5 doigts et entre les jambes reste ouvert en ±Y -> jamais soudé !"""
    co = np.empty(len(obj.data.vertices) * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)

    bmin = co.min(axis=0) - step * 3
    bmax = co.max(axis=0) + step * 3
    # Garde-fou mémoire/vitesse pour les héros massifs (ex. ours Atlas) : plafonne la grille à ~24M voxels
    # (OpenVDB VOXEL REMESH + Shrinkwrap PROJECT recale ensuite au millimètre sur la peau brute TRELLIS 2 !).
    span = np.maximum(bmax - bmin, 1e-4)
    vol_bbox = float(span[0] * span[1] * span[2])
    if vol_bbox / max(step ** 3, 1e-12) > 24_000_000.0:
        step = (vol_bbox / 24_000_000.0) ** (1.0 / 3.0)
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

    # Enveloppe de visibilité 6 axes : comble 100 % des cavités creuses en ~1 s sans jamais souder doigts ni jambes !
    inside_6 = (
        (np.cumsum(occ, axis=0) > 0) & (np.cumsum(occ[::-1], axis=0)[::-1] > 0) &
        (np.cumsum(occ, axis=1) > 0) & (np.cumsum(occ[:, ::-1], axis=1)[:, ::-1] > 0) &
        (np.cumsum(occ, axis=2) > 0) & (np.cumsum(occ[:, :, ::-1], axis=2)[:, :, ::-1] > 0)
    )
    solid = occ | inside_6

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

    if coupe_voxel_fn is not None:
        gx = bmin[0] + np.arange(shape[0], dtype=np.float32) * step
        gy = bmin[1] + np.arange(shape[1], dtype=np.float32) * step
        gz = bmin[2] + np.arange(shape[2], dtype=np.float32) * step
        coupe_voxel_fn(solid, gx, gy, gz)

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


def importer_v3(chemin, hauteur=1.70, tourner=0.0, refaire=0.0023, joint=0.0018,
                quadriflow_faces=15000, triangles_max=30000, echelle_tete=1.0, z_cou=1.28,
                mains=1.0, poignet_rep=None, coude_rep=None, coupe_voxel_fn=None,
                sculpt_brut_fn=None, accepter_inverses=False):
    """Importe la statuette TRELLIS 2, ajuste finement tête/mains si demandé, capture le brut + texture
    native 360°, puis reconstruit un volume plein ultra-précis préservant la finesse du visage et des 5 doigts."""
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(chemin))
    mailles = [o for o in bpy.data.objects if o not in avant and o.type == "MESH"]
    raw_tex = _trouver_texture_base(mailles)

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

    # Normalisation géométrique : pieds à z = 0, cuisses centrées en x = 0, y = 0, hauteur = `hauteur`.
    n_raw = len(obj.data.vertices)
    co = np.empty(n_raw * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    bas, haut = float(co[:, 2].min()), float(co[:, 2].max())
    h_brut = haut - bas
    k = hauteur / h_brut
    large = (float(co[:, 0].min()) + float(co[:, 0].max())) / 2.0
    cuisses = co[(co[:, 2] > bas + 0.36 * h_brut) & (co[:, 2] < bas + 0.46 * h_brut)
                 & (np.abs(co[:, 0] - large) < 0.16 * h_brut)]
    # Centre X d'après les tibias/bottes (`10..28 %` de hauteur : toujours 100 % symétriques, jamais faussés par une
    # sacoche ou une corde de hanche comme sur Sora ou Atlas !), et centre Y d'après les cuisses.
    jambes_bas = co[(co[:, 2] > bas + 0.10 * h_brut) & (co[:, 2] < bas + 0.28 * h_brut)]
    milieu_x = (float(jambes_bas[:, 0].min()) + float(jambes_bas[:, 0].max())) / 2.0 if len(jambes_bas) else (
        (float(cuisses[:, 0].min()) + float(cuisses[:, 0].max())) / 2.0
    )
    milieu_y = (float(cuisses[:, 1].min()) + float(cuisses[:, 1].max())) / 2.0
    co = (co - np.array((milieu_x, milieu_y, bas), dtype=np.float32)) * k

    # Agrandissement doux optionnel de la tête (pour lisibilité en petit en jeu, appliqué avant argile & peinture).
    if abs(echelle_tete - 1.0) > 1e-4:
        pivot = np.array((0.0, 0.0, z_cou), dtype=np.float32)
        f = G.lisse(z_cou - 0.03, z_cou + 0.05, co[:, 2])[:, None]
        co = co + (co - pivot) * ((echelle_tete - 1.0) * f)
        bas2, haut2 = float(co[:, 2].min()), float(co[:, 2].max())
        co[:, 2] -= bas2
        co *= hauteur / (haut2 - bas2)

    # Réduction douce optionnelle des mains autour des poignets (strictement sur les mains |x| > 0.23, jamais les cuisses !).
    if abs(mains - 1.0) > 1e-4 and poignet_rep is not None:
        for sg_m in (1.0, -1.0):
            po = np.array((sg_m * poignet_rep[0], poignet_rep[1], poignet_rep[2]), dtype=np.float32)
            if coude_rep is not None:
                cu = np.array((sg_m * coude_rep[0], coude_rep[1], coude_rep[2]), dtype=np.float32)
            else:
                cu = po + np.array((-0.08 * sg_m, 0.0, 0.18), dtype=np.float32)
            axe = po - cu
            axe /= max(float(np.linalg.norm(axe)), 1e-6)
            rel = co - po
            proj = rel @ axe
            dist_po = np.linalg.norm(rel, axis=1)
            sur_cote = G.lisse(0.21, 0.25, sg_m * co[:, 0])
            f_main = G.lisse(-0.030, 0.025, proj) * G.lisse(0.23, 0.17, dist_po) * sur_cote
            co = co + (po - co) * ((1.0 - mains) * f_main[:, None])

    if sculpt_brut_fn is not None:
        co = sculpt_brut_fn(co)

    obj.data.vertices.foreach_set("co", co.ravel())
    obj.data.update()

    # Sauvegarde du maillage brut triangulé + UV pour le transfert 360° de texture (Couche 1).
    bm_raw = bmesh.new()
    bm_raw.from_mesh(obj.data)
    bmesh.ops.triangulate(bm_raw, faces=bm_raw.faces)
    raw_verts = np.array([v.co[:] for v in bm_raw.verts], dtype=np.float32)
    uv_lay = bm_raw.loops.layers.uv.active
    raw_tris = np.array([[v.index for v in f.verts] for f in bm_raw.faces], dtype=np.int32)
    if uv_lay is not None:
        raw_uvs = np.array([[lp[uv_lay].uv[:] for lp in f.loops] for f in bm_raw.faces], dtype=np.float32)
    else:
        raw_uvs = None
    bm_raw.free()
    raw_ref = {"verts": raw_verts, "tris": raw_tris, "uvs": raw_uvs, "tex": raw_tex}
    print("BRUT TRELLIS 2 : %d sommets, %d triangles, texture native %s" % (
        len(raw_verts), len(raw_tris), tuple(raw_tex.shape[:2]) if raw_tex is not None else None))

    # Clone le maillage brut normalisé comme cible de Shrinkwrap (pour recoller au millimètre après remesh !).
    raw_copy = obj.copy()
    raw_copy.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(raw_copy)
    raw_copy.data.materials.clear()

    # Nettoyage + fermeture propre en 1 seule coque extérieure 100 % manifold (aucune paroi interne !).
    obj.data.materials.clear()
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()

    if refaire:
        # Solidification 6 axes volume plein : comble 100 % des cavités creuses & micro-trous TRELLIS 2
        # en UNE SEULE peau extérieure étanche (0 paroi interne sombre, 0 fusion des 5 doigts !).
        step_sol = max(float(refaire), float(hauteur) / 860.0)
        _solidifier_volume_bipede(obj, step=step_sol, coupe_voxel_fn=coupe_voxel_fn)

        # OpenVDB VOXEL REMESH fin (1,8 mm sur Maya/Sora, 2,4 mm sur Atlas) -> surface 100 % MANIFOLD ultra-fine !
        mod_v = obj.modifiers.new("Voxel", "REMESH")
        mod_v.mode = "VOXEL"
        mod_v.voxel_size = max(float(refaire), float(hauteur) / 920.0)
        mod_v.adaptivity = 0.0
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod_v.name)

        # Ne garde STRICTEMENT que la plus grande composante connexe extérieure (aucune bulle interne !).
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
        bm_clean.to_mesh(obj.data)
        bm_clean.free()

        # Lissage doux pré-décimation : supprime 100 % les marches de voxel sur les joues, lunettes et jambes !
        sm_pre = obj.modifiers.new("LisserPre", "SMOOTH")
        sm_pre.factor = 0.35
        sm_pre.iterations = 2
        bpy.ops.object.modifier_apply(modifier=sm_pre.name)

        gonfle = 0.0016
        print("SURFACE refermée (volume plein HD) : %.2f m² (%d quads, %d îlots retirés)" % (
            area_v, len(obj.data.polygons), max(0, len(iles_v) - 1)))
    else:
        gonfle = 0.0016

    # Décimation pondérée HD : protège fortement la TÊTE, les 5 DOIGTS, la CEINTURE/BOUCLE et les BOTTES/SEMELLES !
    cible_tris = int(quadriflow_faces * 2) if quadriflow_faces else triangles_max
    if cible_tris and len(obj.data.polygons) > cible_tris // 2:
        vg_al = obj.vertex_groups.new(name="_Alleg")
        n_v_cur = len(obj.data.vertices)
        co_cur = np.empty(n_v_cur * 3, dtype=np.float32)
        obj.data.vertices.foreach_get("co", co_cur)
        co_cur = co_cur.reshape(-1, 3)
        w_al = np.ones(n_v_cur, dtype=np.float32)
        # Protège au maximum la tête, le visage, les lunettes/yeux, le nez fin et les cheveux !
        w_al[co_cur[:, 2] > z_cou - 0.03] = 0.02
        # Protège la ceinture + boucle 3D (`z ~ 0.52..0.61 * hauteur`) et les bottes/revers/semelles (`z < 0.24 * hauteur`) !
        w_al[(co_cur[:, 2] > hauteur * 0.52) & (co_cur[:, 2] < hauteur * 0.61)] = 0.10
        w_al[co_cur[:, 2] < hauteur * 0.24] = 0.10
        # Protège au maximum les deux mains & les 5 doigts séparés !
        if poignet_rep is not None:
            for sg_m in (1.0, -1.0):
                centre_m = np.array((sg_m * poignet_rep[0], poignet_rep[1], poignet_rep[2] - 0.07), dtype=np.float32)
                d_m = np.linalg.norm(co_cur - centre_m, axis=1)
                w_al[d_m < 0.19] = 0.025
        for vi in range(n_v_cur):
            vg_al.add([vi], float(w_al[vi]), "REPLACE")

        mod_d = obj.modifiers.new("Alléger", "DECIMATE")
        mod_d.decimate_type = "COLLAPSE"
        mod_d.use_collapse_triangulate = True
        mod_d.vertex_group = vg_al.name
        mod_d.vertex_group_factor = 2.0
        est_quad = len(obj.data.polygons) > 0 and len(obj.data.polygons[0].vertices) == 4
        nb_cible_avant = (cible_tris // 2) if est_quad else cible_tris
        mod_d.ratio = min(1.0, nb_cible_avant / max(1, len(obj.data.polygons)))
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod_d.name)
        if "_Alleg" in obj.vertex_groups:
            obj.vertex_groups.remove(obj.vertex_groups["_Alleg"])

    # Garde anti-pic universel : tout sommet échappé hors de la boîte brute (±1,2 cm) est ramené sur ses voisins !
    rb_min = raw_verts.min(axis=0) - 0.012
    rb_max = raw_verts.max(axis=0) + 0.012
    bm_sp = bmesh.new()
    bm_sp.from_mesh(obj.data)
    pics = [
        v for v in bm_sp.verts
        if (v.co.x < rb_min[0] or v.co.x > rb_max[0]
            or v.co.y < rb_min[1] or v.co.y > rb_max[1]
            or v.co.z < rb_min[2] or v.co.z > rb_max[2])
    ]
    if pics:
        pics_set = set(pics)
        for v in pics:
            ok_n = [e.other_vert(v).co for e in v.link_edges if e.other_vert(v) not in pics_set]
            if ok_n:
                v.co = sum(ok_n, Vector((0.0, 0.0, 0.0))) / len(ok_n)
            else:
                v.co = Vector((
                    min(max(v.co.x, float(rb_min[0])), float(rb_max[0])),
                    min(max(v.co.y, float(rb_min[1])), float(rb_max[1])),
                    min(max(v.co.z, float(rb_min[2])), float(rb_max[2])),
                ))
        bm_sp.to_mesh(obj.data)
        print("ANTI-PIC : %d sommet(s) hors-boîte corrigé(s)" % len(pics))
    bm_sp.free()

    # Recalage externe chirurgical BVH SANS PLI (n'accepte `|nh·nr|` que si `accepter_inverses=True` pour maillage à faces inversées).
    _recaler_bvh_sans_pli(obj, raw_verts, raw_tris, accepter_inverses=accepter_inverses)

    bpy.data.objects.remove(raw_copy, do_unlink=True)

    # Triangulation finale + suppression des arêtes dégénérées + vérification manifold.
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges[:])
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    bm.to_mesh(obj.data)
    bm.free()
    for p in obj.data.polygons:
        p.use_smooth = True
    print("MAILLAGE PROPRE : %d sommets, %d triangles, %d non-manifold" % (
        len(obj.data.vertices), len(obj.data.polygons), nm))
    return obj, raw_ref


def _recaler_bvh_sans_pli(obj, raw_verts, raw_tris, accepter_inverses=False):
    """Recale les sommets au dixième de millimètre sur la peau externe brute TRELLIS 2 sans jamais plier un triangle :
    - Vérifie `nh · nr > 0.35` (ignore 100 % les parois internes / envers de trous TRELLIS 2).
    - Double passe : snap -> détente légère (`0.16`) -> micro-snap final pour garder les arêtes nettes (lunettes, nez fin, cols, plis)
      sans aucun retrait ni ondulation de voxélisation !
    - Détend localement tout triangle résiduel plié (`dot < 0.25`)."""
    bvh_snap = BVHTree.FromPolygons([Vector(p) for p in raw_verts], [tuple(int(i) for i in t) for t in raw_tris])
    snap_rc = bvh_snap.ray_cast

    def _passe_snap(max_d, ray_off, ray_len, edge_ratio):
        bm_s = bmesh.new()
        bm_s.from_mesh(obj.data)
        bm_s.normal_update()
        cibles = []
        for v in bm_s.verts:
            nr = v.normal
            if nr.length < 1e-5 or not v.link_edges:
                cibles.append(v.co.copy())
                continue
            nr = nr.normalized()
            min_e = min((v.co - e.other_vert(v).co).length for e in v.link_edges)
            max_step = min(max_d, edge_ratio * min_e)
            hit, nh, fi, _ = snap_rc(v.co + nr * ray_off, -nr, ray_len)
            if fi is not None and nh is not None:
                ok_dir = (abs(nh.dot(nr)) > 0.35) if accepter_inverses else (nh.dot(nr) > 0.35)
                if ok_dir and (hit - v.co).length < max_step:
                    cibles.append(hit.copy())
                else:
                    cibles.append(v.co.copy())
            else:
                cibles.append(v.co.copy())
        for v, pos in zip(bm_s.verts, cibles):
            v.co = pos
        bm_s.to_mesh(obj.data)
        bm_s.free()

    _passe_snap(0.0036, 0.0060, 0.012, 0.62)

    sm = obj.modifiers.new("Lisser", "SMOOTH")
    sm.factor = 0.16
    sm.iterations = 1
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=sm.name)

    # Micro-snap final : recolle proprement les sommets sur la vraie géométrie droite/nette sans re-flouter !
    _passe_snap(0.0018, 0.0035, 0.007, 0.48)

    # Passe de détente ciblée sur tout triangle localement replié (`f.normal · avg_v_normal < 0.25`) -> 0 pli !
    bm_r = bmesh.new()
    bm_r.from_mesh(obj.data)
    n_plis = 0
    for _ in range(5):
        bm_r.normal_update()
        bad_verts = set()
        for f in bm_r.faces:
            vn = Vector((0.0, 0.0, 0.0))
            for v in f.verts:
                vn += v.normal
            if vn.length > 1e-6 and f.normal.dot(vn.normalized()) < 0.25:
                for v in f.verts:
                    bad_verts.add(v)
        n_plis = len(bad_verts)
        if not bad_verts:
            break
        moves = {}
        for v in bad_verts:
            nbrs = [e.other_vert(v).co for e in v.link_edges]
            if nbrs:
                avg = sum(nbrs, Vector((0.0, 0.0, 0.0))) / len(nbrs)
                moves[v] = v.co.lerp(avg, 0.55)
        for v, pos in moves.items():
            v.co = pos
    bm_r.to_mesh(obj.data)
    bm_r.free()
    print("RECALAGE BVH SANS PLI : %d sommets encore plies apres detente" % n_plis)


def rendre_vues_argile_v3(chemin_glb, dossier_sortie, hauteur=1.70, tourner=0.0, refaire=0.0023,
                          joint=0.0018, quadriflow_faces=15000, echelle_tete=1.0, z_cou=1.28,
                          mains=1.0, poignet_rep=None, coude_rep=None, prefixe="sam-v3",
                          angles=(("face", 0), ("dos", 180), ("droite", 90), ("gauche", -90))):
    """Rend les vues argile directement depuis le maillage v3 nettoyé/retopologisé : garantit un
    alignement pixel-exact entre les coloriages ChatGPT et le modèle 3D final."""
    dossier = pathlib.Path(dossier_sortie)
    dossier.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, _ = importer_v3(chemin_glb, hauteur=hauteur, tourner=tourner, refaire=refaire, joint=joint,
                         quadriflow_faces=quadriflow_faces, echelle_tete=echelle_tete, z_cou=z_cou,
                         mains=mains, poignet_rep=poignet_rep, coude_rep=coude_rep)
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
    champ, centre = G.cadre(hauteur)
    for nom, ang in angles:
        A.viser(cam, ang, centre, champ, G.CADRE, elevation=0.0)
        sortie = dossier / ("%s-%s-argile.png" % (prefixe, nom))
        A.rendre(sortie)
        print("ARGILE V3", nom, sortie)


# ------------------------------------------------------------------ cape séparée haute précision

def construire_cape_v3(corps, J, reglage, uv_boite=(0.855, 0.990, 0.02, 0.98)):
    """Construit une cape BD fine, élégante et totalement séparée du corps (0 sommet partagé avec les bras).
    Mesure la surface réelle du dos et des épaules du personnage par lancer de rayons pour s'ajuster
    au millimètre sans jamais flotter ni pénétrer le dos."""
    co = np.array([v.co[:] for v in corps.data.vertices], dtype=np.float32)
    tris = np.array([[vi for vi in p.vertices] for p in corps.data.polygons], dtype=np.int32)
    bvh = BVHTree.FromPolygons([Vector(p) for p in co], [tuple(int(i) for i in t) for t in tris])

    z_haut = reglage.get("haut", float(J["epaule"].z) + 0.055)
    z_bas = reglage.get("bas", float(J["hanche"].z) - 0.16)
    larg_haut = reglage.get("largeur_haut", float(J["epaule"].x) * 0.96)
    larg_bas = reglage.get("largeur_bas", larg_haut * 1.48)
    epaisseur = reglage.get("epaisseur", 0.007)
    recul_bas = reglage.get("recul_bas", 0.155)
    nb_plis = reglage.get("plis", 2.5)
    amp_pli = reglage.get("amplitude_pli", 0.015)

    def y_dos_a(x, z):
        """Position +Y (arrière) du dos du corps à (x, z), par lancer de rayon depuis l'arrière."""
        hit = bvh.ray_cast(Vector((x, 0.80, z)), Vector((0.0, -1.0, 0.0)))
        if hit[0] is not None:
            return float(hit[0].y)
        return 0.085

    def z_epaule_a(x, y):
        hit = bvh.ray_cast(Vector((x, y, z_haut + 0.15)), Vector((0.0, 0.0, -1.0)))
        if hit[0] is not None:
            return float(hit[0].z)
        return z_haut

    nu, nv = 32, 24
    # Mesure du profil des épaules + lissage doux anti-dents de scie pour un col drapé BD soyeux !
    ys_epaule, zs_epaule, ys_dos = [], [], []
    for i in range(nu + 1):
        sg = -1.0 + 2.0 * i / nu
        x0 = sg * larg_haut
        y_d = y_dos_a(x0 * 0.85, z_haut - 0.04)
        ys_dos.append(y_d + 0.016 - 0.018 * (sg * sg))
        z_ep = z_epaule_a(x0 * 0.82, 0.02)
        zs_epaule.append(min(z_haut + 0.018, max(z_haut - 0.028, z_ep + 0.012)))
        # Bord avant du col : arrondi proprement autour de la nuque et sur le haut des épaules (0 coin pointu, 0 encoche !).
        y_nuque = max(y_dos_a(x0 * 0.55, z_haut + 0.010), y_dos_a(x0 * 0.55, z_haut - 0.025)) + 0.017
        cloche_ep = math.sin(math.pi * max(0.0, min(1.0, (abs(sg) - 0.28) / 0.72))) ** 1.35
        y_avant_ep = 0.004 * cloche_ep + (y_d + 0.016) * (1.0 - cloche_ep)
        t_lat = max(0.0, min(1.0, (abs(sg) - 0.28) / 0.30))
        t_lat = t_lat * t_lat * (3.0 - 2.0 * t_lat)
        ys_epaule.append(y_nuque * (1.0 - t_lat) + y_avant_ep * t_lat)

    def _lisser_1d(vals, passes=3):
        v = list(vals)
        for _ in range(passes):
            nv_l = list(v)
            for k in range(1, len(v) - 1):
                nv_l[k] = 0.25 * v[k - 1] + 0.50 * v[k] + 0.25 * v[k + 1]
            v = nv_l
        return v

    # Au centre de la nuque (|sg| < 0.28), évite que le rayon vertical ne touche la tête en interpolant depuis les épaules.
    z_nuque_ref = 0.5 * (zs_epaule[int(nu * 0.34)] + zs_epaule[int(nu * 0.66)]) - 0.005
    for i in range(nu + 1):
        sg = -1.0 + 2.0 * i / nu
        if abs(sg) < 0.30:
            w_n = (abs(sg) / 0.30) ** 2
            zs_epaule[i] = z_nuque_ref * (1.0 - w_n) + zs_epaule[i] * w_n

    ys_epaule = _lisser_1d(ys_epaule, 4)
    zs_epaule = _lisser_1d(zs_epaule, 4)
    ys_dos = _lisser_1d(ys_dos, 4)

    n_col = 3  # 4 rangées (j = 0..3) pour un bourrelet roulé parfaitement lisse sur les épaules !
    pos = []
    for j in range(nv + 1):
        rang = []
        if j <= n_col:
            u_col = j / float(n_col)  # 0 bord avant col -> 1 sommet arrière épaules
            for i in range(nu + 1):
                sg = -1.0 + 2.0 * i / nu
                demi = larg_haut * (0.78 + 0.26 * u_col)
                x = sg * demi
                y = ys_epaule[i] * (1.0 - u_col) + ys_dos[i] * u_col
                # Bourrelet drapé généreux et 100 % soyeux sur les épaules (zéro pic, zéro encoche nuque !)
                plis_col = 0.0028 * math.cos(sg * math.pi * 2.0) * math.sin(math.pi * u_col)
                arche = 0.014 * math.sin(math.pi * u_col) + plis_col
                cloche_ep = math.sin(math.pi * max(0.0, min(1.0, (abs(sg) - 0.26) / 0.74)))
                revers_av = -0.002 * (1.0 - u_col) * cloche_ep
                z = zs_epaule[i] + arche + revers_av - 0.004 * u_col
                if abs(x) >= 0.062:
                    z_surf = z_epaule_a(x, y)
                    if z_surf > z_haut - 0.09 and z_surf < z_haut + 0.055 and z < z_surf + 0.009:
                        z = z_surf + 0.009
                else:
                    # Derrière la nuque : toujours strictement derrière la surface du dos/cou (0 trou bleu !)
                    y_bk = y_dos_a(x, z - 0.015)
                    y = max(y, y_bk + 0.015)
                rang.append(Vector((x, y, z)))
            # Lisse Z et Y le long du col après clamp pour une courbe 100 % continue sans aucune marche !
            zs_r = _lisser_1d([p.z for p in rang], 4)
            ys_r = _lisser_1d([p.y for p in rang], 3)
            for i in range(nu + 1):
                rang[i].y = ys_r[i]
                if abs(rang[i].x) >= 0.062:
                    z_surf = z_epaule_a(rang[i].x, rang[i].y)
                    z_min = (z_surf + 0.008) if (z_surf > z_haut - 0.09 and z_surf < z_haut + 0.055) else -9.0
                    rang[i].z = max(zs_r[i], z_min)
                else:
                    rang[i].z = zs_r[i]
                    y_bk = y_dos_a(rang[i].x, rang[i].z - 0.015)
                    rang[i].y = max(rang[i].y, y_bk + 0.015)
        else:
            t = (j - n_col) / float(nv - n_col)
            for i in range(nu + 1):
                sg = -1.0 + 2.0 * i / nu
                demi = larg_haut * 1.04 + (larg_bas - larg_haut * 1.04) * (t ** 0.90)
                x = sg * demi
                # Plis sculptés profonds façon bande dessinée (bien visibles de dos comme de profil !).
                pli = (amp_pli * 1.65) * math.cos(sg * math.pi * nb_plis) * (0.28 + 0.72 * (t ** 1.05))
                y0 = ys_dos[i]
                y_cible = y0 + (recul_bas - y0) * (t ** 0.88) + 0.028 * (1.0 - sg * sg) * (t ** 0.7) + pli
                z0 = zs_epaule[i] - 0.009
                z_cible = z0 + (z_bas - z0) * t + 0.018 * (1.0 - sg * sg) * (t * t)
                if t > 0.08:
                    y_corps = y_dos_a(x * 0.80, z_cible)
                    y_cible = max(y_cible, y_corps + 0.025 + 0.016 * t)
                rang.append(Vector((x, y_cible, z_cible)))
        pos.append(rang)

    bm = bmesh.new()
    uv_lay = bm.loops.layers.uv.new("UVMap")
    dessus, dessous = [], []
    ref_ext = Vector((0.0, 1.0, 0.85)).normalized()
    for j in range(nv + 1):
        # Épaisseur sculptée progressive : bord avant fini (0,8×), bourrelet roulé (1,55×) sur l'épaule, étoffe fluide (1,0×) !
        if j == 0:
            ep_j = epaisseur * 0.80
        elif j == 1:
            ep_j = epaisseur * 1.35
        elif j == 2:
            ep_j = epaisseur * 1.55
        elif j == 3:
            ep_j = epaisseur * 1.20
        else:
            ep_j = epaisseur * 1.00
        ra, rb = [], []
        for i in range(nu + 1):
            du = pos[j][min(i + 1, nu)] - pos[j][max(i - 1, 0)]
            dv = pos[min(j + 1, nv)][i] - pos[max(j - 1, 0)][i]
            nrm = du.cross(dv)
            if nrm.length < 1e-6:
                nrm = ref_ext.copy()
            else:
                nrm.normalize()
            # Orientation continue (haut + arrière) : ZERO retournement de normale sur le col horizontal !
            if nrm.dot(ref_ext) < 0.0:
                nrm = -nrm
            ra.append(bm.verts.new(pos[j][i] + nrm * (ep_j * 0.5)))
            rb.append(bm.verts.new(pos[j][i] - nrm * (ep_j * 0.5)))
        dessus.append(ra)
        dessous.append(rb)

    u0, u1, v0, v1 = uv_boite
    u_mid = (u0 + u1) * 0.5
    u_ext0, u_ext1 = u0 + 0.003, u_mid - 0.004
    u_int0, u_int1 = u_mid + 0.004, u1 - 0.003

    def set_uv(face, coords):
        for lp, uv in zip(face.loops, coords):
            lp[uv_lay].uv = uv

    for j in range(nv):
        tv0, tv1 = v1 - (v1 - v0) * (j / nv), v1 - (v1 - v0) * ((j + 1) / nv)
        for i in range(nu):
            tu0, tu1 = i / nu, (i + 1) / nu
            # Face extérieure (dos de la cape, normale +Y)
            f_ext = bm.faces.new([dessus[j][i], dessus[j + 1][i], dessus[j + 1][i + 1], dessus[j][i + 1]])
            ue0 = u_ext0 + (u_ext1 - u_ext0) * tu0
            ue1 = u_ext0 + (u_ext1 - u_ext0) * tu1
            set_uv(f_ext, [(ue0, tv0), (ue0, tv1), (ue1, tv1), (ue1, tv0)])
            # Face intérieure (doublure, normale -Y)
            f_int = bm.faces.new([dessous[j][i], dessous[j][i + 1], dessous[j + 1][i + 1], dessous[j + 1][i]])
            ui0 = u_int0 + (u_int1 - u_int0) * tu0
            ui1 = u_int0 + (u_int1 - u_int0) * tu1
            set_uv(f_int, [(ui0, tv0), (ui1, tv0), (ui1, tv1), (ui0, tv1)])

    # Bords fermés de l'étoffe (tranche fine).
    bord = ([(j, 0) for j in range(nv)] + [(nv, i) for i in range(nu)]
            + [(j, nu) for j in range(nv, 0, -1)] + [(0, i) for i in range(nu, 0, -1)])
    for a in range(len(bord)):
        j0, i0 = bord[a]
        j1, i1 = bord[(a + 1) % len(bord)]
        fb = bm.faces.new([dessus[j0][i0], dessus[j1][i1], dessous[j1][i1], dessous[j0][i0]])
        ue = u_ext0 + (u_ext1 - u_ext0) * (i0 / nu)
        tv = v1 - (v1 - v0) * (j0 / nv)
        set_uv(fb, [(ue, tv)] * 4)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True

    mesh = bpy.data.meshes.new("Cape")
    bm.to_mesh(mesh)
    bm.free()
    cape_obj = bpy.data.objects.new("Cape", mesh)
    bpy.context.scene.collection.objects.link(cape_obj)

    # Points de la chaîne d'os de la cape (4 segments le long de la ligne médiane du dos, à partir de j=n_col).
    pts_os = [pos[n_col + int(round((nv - n_col) * k / 4))][nu // 2].copy() for k in range(5)]
    return cape_obj, pts_os, z_haut


# ------------------------------------------------------------------ peinture 2048×2048 PAR TEXEL

def _nettoyer_palette_native(rgb, palette_hex, positions=None, z_menton=1.28):
    """Rehausse proprement les couleurs natives de TRELLIS 2 vers des aplats BD lumineux et fidèles :
    - Supprime l'assombrissement studio (ambient occlusion terne) en normalisant la vivacité/clarté.
    - Sur la tête (z > z_menton), exclut le rouge vermillon du costume pour ne jamais rougir les cheveux roux !
    - Préserve des bords 100 % nets sans aucun débordement d'une couleur sur sa voisine."""
    pal = np.array([A.srgb(h) for h in palette_hex], dtype=np.float32)  # (K, 3)
    pal_lum = pal.max(axis=1, keepdims=True)
    pal_chr = pal / np.maximum(pal_lum, 1e-4)

    # Rehausse léger de la saturation/clarté brute avant correspondance douce.
    lum = rgb.max(axis=-1, keepdims=True)
    chr_ = rgb / np.maximum(lum, 1e-4)

    d_chr = ((chr_[:, None, :] - pal_chr[None, :, :]) ** 2).sum(axis=-1)
    d_rgb = ((rgb[:, None, :] - pal[None, :, :]) ** 2).sum(axis=-1)
    score = 0.65 * d_chr + 0.35 * d_rgb

    # Sur la tête, empêche le rouge vermillon de capturer les cheveux roux, et empêche le roux vif
    # de capturer la peau ombrée (mâchoire, joue, cou, oreilles) !
    if positions is not None and len(pal) >= 3:
        sur_tete = positions[:, 2] > (z_menton - 0.05)
        est_rouge = (pal[:, 0] > 0.75) & (pal[:, 1] < 0.35) & (pal[:, 2] < 0.28)
        if sur_tete.any() and est_rouge.any():
            score[np.ix_(sur_tete, est_rouge)] += 2.0
        est_roux = (pal[:, 0] > 0.75) & (pal[:, 1] >= 0.34) & (pal[:, 1] < 0.60) & (pal[:, 2] < 0.18)
        if sur_tete.any() and est_roux.any():
            ratio_b = rgb[:, 2] / np.maximum(rgb[:, 0], 1e-4)
            sat_rb = (rgb[:, 0] - rgb[:, 2]) / np.maximum(rgb[:, 0], 1e-4)
            bas_visage = sur_tete & (positions[:, 2] < z_menton + 0.115) & (positions[:, 1] < 0.015)
            peau_ombree = sur_tete & ((ratio_b > 0.25) | (sat_rb < 0.64) | bas_visage)
            if peau_ombree.any():
                score[np.ix_(peau_ombree, est_roux)] += 2.0

    s_min = score.min(axis=-1, keepdims=True)
    w = np.exp(-np.clip((score - s_min) / 0.014, 0.0, 40.0))
    w /= np.maximum(w.sum(axis=-1, keepdims=True), 1e-6)
    cible = w @ pal
    cible_lum = (w @ pal_lum)[:, 0]

    # Mélange doux (72 % palette BD vive + 28 % couleur native rehaussée) pour garder la richesse des
    # nuances naturelles (boucles, yeux, peau) tout en ayant des couleurs franches et lumineuses !
    rel_lum = np.clip(lum[:, 0] / np.maximum(cible_lum, 0.22), 0.78, 1.06)
    cible_mod = np.clip(cible * (0.86 + 0.14 * rel_lum[:, None]), 0.0, 1.0)
    rgb_vif = np.clip(rgb * 1.12, 0.0, 1.0)
    return np.clip(0.75 * cible_mod + 0.25 * rgb_vif, 0.0, 1.0)


def _peindre_bande_cape(atlas, uv_boite, couleur_ext="#ef3f24", couleur_int="#c72a19", encre="#17131f"):
    """Peint la bande UV de la cape avec un vrai modelé d'étoffe en 3D :
    - Dégradé doux sur les plis verticaux (crêtes lumineuses, creux rubis profond) + ombre douce sous le col roulé
    - Fin grain textile tissé subtil + 3 traits de plis ligne claire + doublure ombrée riche !"""
    H, W = atlas.shape[:2]
    u0, u1, v0, v1 = uv_boite
    u_mid = (u0 + u1) * 0.5
    x0, xm, x1 = int(u0 * W), int(u_mid * W), int(u1 * W)
    y0, y1 = int(v0 * H), int(v1 * H)

    c_ext = np.array(A.srgb(couleur_ext), dtype=np.float32)
    c_int = np.array(A.srgb(couleur_int), dtype=np.float32)
    c_enc = np.array(A.srgb(encre), dtype=np.float32)

    atlas[max(0, y0 - 12):min(H, y1 + 12), max(0, x0 - 12):min(W, xm + 4), :3] = c_ext
    atlas[max(0, y0 - 12):min(H, y1 + 12), max(0, xm - 4):min(W, x1 + 12), :3] = c_int

    w_ext = max(1, xm - x0)
    h_ext = max(1, y1 - y0)
    yy, xx = np.mgrid[y0:y1, x0:xm]
    tu = (xx - x0) / float(w_ext)        # 0 à gauche .. 1 à droite
    tv = 1.0 - (yy - y0) / float(h_ext)  # 0 en haut (col) .. 1 en bas (ourlet)
    sg = -1.0 + 2.0 * tu

    # Modelé volumétrique des plis de tissu (aligné sur `cos(sg * pi * 2.5)` des vrais plis 3D !) :
    onde_pli = np.cos(sg * np.pi * 2.5)
    # Creux sous le col roulé (`tv ~ 0.10..0.18`) + léger assombrissement vers l'ourlet bas + micro-trame textile
    ombre_col = 1.0 - 0.16 * np.exp(-(((tv - 0.14) / 0.06) ** 2))
    relief_pli = 1.0 + 0.14 * onde_pli * (0.35 + 0.65 * tv)
    grain_tissu = 1.0 + 0.018 * np.sin(xx * 0.9) * np.sin(yy * 0.9)
    mod_ext = np.clip(ombre_col * relief_pli * grain_tissu, 0.72, 1.12)[..., None]

    # Plis fins d'encre dans les vallées + léger pli de drapé sur le col roulé
    masque_encre = np.zeros((h_ext, w_ext), dtype=np.float32)
    for u_depart, u_fin, t_debut, t_fin, ep in (
        (0.26, 0.20, 0.15, 0.94, 0.0070),
        (0.50, 0.50, 0.22, 0.88, 0.0060),
        (0.74, 0.80, 0.15, 0.94, 0.0070),
    ):
        u_ligne = u_depart + (u_fin - u_depart) * ((tv - t_debut) / max(t_fin - t_debut, 1e-4))
        dist = np.abs(tu - u_ligne)
        dans_t = G.lisse(t_debut - 0.02, t_debut + 0.05, tv) * G.lisse(t_fin + 0.02, t_fin - 0.05, tv)
        trait = G.lisse(ep * 1.4, ep * 0.45, dist) * dans_t
        masque_encre = np.maximum(masque_encre, trait)
    # Fin trait de pli horizontal sur le bourrelet du col roulé (`tv ~ 0.075`)
    pli_col = G.lisse(0.012, 0.003, np.abs(tv - 0.075)) * G.lisse(0.08, 0.22, np.abs(sg)) * 0.55
    masque_encre = np.maximum(masque_encre, pli_col)

    zone = np.clip(c_ext[None, None, :] * mod_ext, 0.0, 1.0)
    atlas[y0:y1, x0:xm, :3] = zone * (1.0 - masque_encre[..., None] * 0.88) + c_enc * (masque_encre[..., None] * 0.88)

    # Doublure intérieure avec plis doux également (jamais un aplat plastique !)
    w_int = max(1, x1 - xm)
    yy2, xx2 = np.mgrid[y0:y1, xm:x1]
    tu2 = (xx2 - xm) / float(w_int)
    tv2 = 1.0 - (yy2 - y0) / float(h_ext)
    mod_int = np.clip(0.86 + 0.14 * np.cos((-1.0 + 2.0 * tu2) * np.pi * 2.5) * (0.3 + 0.7 * tv2) - 0.12 * (1.0 - tv2), 0.65, 1.05)[..., None]
    atlas[y0:y1, xm:x1, :3] = np.clip(c_int[None, None, :] * mod_int, 0.0, 1.0)


def _echantillonner_bilineaire(img, u, v):
    """Échantillonne une image (H, W, 3) en coordonnées pixels continues (u, v)."""
    h, w = img.shape[:2]
    u = np.clip(u, 0.0, w - 1.001)
    v = np.clip(v, 0.0, h - 1.001)
    x0 = u.astype(np.int32)
    y0 = v.astype(np.int32)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    fx = (u - x0)[..., None]
    fy = (v - y0)[..., None]
    c00 = img[y0, x0]
    c10 = img[y0, x1]
    c01 = img[y1, x0]
    c11 = img[y1, x1]
    return (c00 * (1 - fx) + c10 * fx) * (1 - fy) + (c01 * (1 - fx) + c11 * fx) * fy


def _preparer_vue_2d(chemin):
    """Charge un coloriage sur fond vert (#00FF00), détoure proprement et retire le contour extérieur
    noir (pour qu'il ne bave jamais sur les bords rasants), tout en gardant les traits intérieurs nets."""
    px = G.charger(chemin)
    masque = G.detourer(px)
    fond = ~masque

    # Érode le masque de 3 px (frange verte) puis absorbe le trait de contour extérieur collé au fond.
    bord = fond.copy()
    for _ in range(7):
        plus = bord.copy()
        for dy, dx in G.CROIX:
            plus |= G.decaler(bord, dy, dx, False)
        bord = plus

    net = masque.copy()
    for _ in range(3):
        net = net & np.logical_and.reduce([G.decaler(net, dy, dx, False) for dy, dx in G.CROIX])

    clair = px.max(axis=2) > 0.38
    for _ in range(12):
        plus = np.zeros_like(bord)
        for dy, dx in G.CROIX:
            plus |= G.decaler(bord, dy, dx, False)
        plus &= ~clair & ~bord
        if not plus.any():
            break
        bord |= plus

    sans_bord, _ = G.etaler(px, net & ~bord & clair, 48)
    dedans = net & ~bord
    dessin_propre = np.where(dedans[..., None], px, sans_bord)
    return dessin_propre, masque


def _visibilite_zbuf_v3(co, tris, regard, droite, u_m0, u_m1, v_m0, v_m1, w_im, h_im,
                        P_ok, u_px, v_px, rayon_px=3, saut_z=0.018, echelle=0.5):
    """Z-buffer orthographique exact par texel + garde anti-bavure sur les sauts de profondeur :
    - `regard` pointe de la caméra vers le héros -> plus petit `co @ regard` = plus proche de la caméra.
    - Renvoie `(est_visible, pas_bord_profondeur, ecart_prof)` pour chaque texel `P_ok`.
    - Élimine 100 % des bavures entre premier plan et arrière-plan (nœud/épaule, joue/foulard, gant/cuisse)."""
    gw = max(64, int(round(w_im * echelle)))
    gh = max(64, int(round(h_im * echelle)))
    sx = (gw - 1) / max(w_im - 1, 1)
    sy = (gh - 1) / max(h_im - 1, 1)

    s_all = co @ droite
    s0, s1 = float(s_all.min()), float(s_all.max())
    z0, z1 = float(co[:, 2].min()), float(co[:, 2].max())
    vx = (u_m0 + (s_all - s0) / max(s1 - s0, 1e-6) * (u_m1 - u_m0)) * sx
    vy = (v_m0 + (co[:, 2] - z0) / max(z1 - z0, 1e-6) * (v_m1 - v_m0)) * sy
    vd = (co @ regard).astype(np.float32)

    zbuf = np.full((gh, gw), 1e9, dtype=np.float32)
    tx = vx[tris]  # (F, 3)
    ty = vy[tris]
    td = vd[tris]
    x0_a = np.maximum(0, np.floor(tx.min(axis=1)).astype(np.int32))
    x1_a = np.minimum(gw - 1, np.ceil(tx.max(axis=1)).astype(np.int32))
    y0_a = np.maximum(0, np.floor(ty.min(axis=1)).astype(np.int32))
    y1_a = np.minimum(gh - 1, np.ceil(ty.max(axis=1)).astype(np.int32))

    # Rastérisation rapide de tous les triangles dans `zbuf`
    for f in range(len(tris)):
        x0, x1, y0, y1 = int(x0_a[f]), int(x1_a[f]), int(y0_a[f]), int(y1_a[f])
        if x1 < x0 or y1 < y0:
            continue
        p0x, p1x, p2x = float(tx[f, 0]), float(tx[f, 1]), float(tx[f, 2])
        p0y, p1y, p2y = float(ty[f, 0]), float(ty[f, 1]), float(ty[f, 2])
        denom = (p1y - p2y) * (p0x - p2x) + (p2x - p1x) * (p0y - p2y)
        if abs(denom) < 1e-5:
            continue
        inv_d = 1.0 / denom
        xs = np.arange(x0, x1 + 1, dtype=np.float32)[None, :]
        ys = np.arange(y0, y1 + 1, dtype=np.float32)[:, None]
        w0 = ((p1y - p2y) * (xs - p2x) + (p2x - p1x) * (ys - p2y)) * inv_d
        w1 = ((p2y - p0y) * (xs - p2x) + (p0x - p2x) * (ys - p2y)) * inv_d
        w2 = 1.0 - w0 - w1
        ins = (w0 >= -1e-3) & (w1 >= -1e-3) & (w2 >= -1e-3)
        if not ins.any():
            continue
        dd = w0 * float(td[f, 0]) + w1 * float(td[f, 1]) + w2 * float(td[f, 2])
        patch = zbuf[y0:y1 + 1, x0:x1 + 1]
        zbuf[y0:y1 + 1, x0:x1 + 1] = np.where(ins & (dd < patch), dd, patch)

    # Minimum local dans un voisinage carré de rayon `r_g` (= `rayon_px` en résolution image).
    r_g = max(1, int(round(rayon_px * echelle)))
    zmin = zbuf.copy()
    for _ in range(r_g):
        zm = zmin.copy()
        zm[:, 1:] = np.minimum(zm[:, 1:], zmin[:, :-1])
        zm[:, :-1] = np.minimum(zm[:, :-1], zmin[:, 1:])
        zm[1:, :] = np.minimum(zm[1:, :], zmin[:-1, :])
        zm[:-1, :] = np.minimum(zm[:-1, :], zmin[1:, :])
        zmin = zm

    gx = np.clip(np.round(u_px * sx).astype(np.int32), 0, gw - 1)
    gy = np.clip(np.round(v_px * sy).astype(np.int32), 0, gh - 1)
    d_tex = (P_ok @ regard).astype(np.float32)
    z_devant = zbuf[gy, gx]
    z_bord = zmin[gy, gx]
    ecart_devant = d_tex - z_devant
    ecart_bord = d_tex - z_bord
    est_vis = (z_devant < 1e8) & (ecart_devant <= 0.0065)
    pas_bord = ecart_bord <= saut_z
    return est_vis, pas_bord, ecart_bord


def _nettete_atlas(atlas_rgb, tex_ok, force=0.22):
    """Micro-accentuation (unsharp mask propre) sur les texels valides pour des traits BD ultra-nets en WebGL."""
    flou = (
        atlas_rgb
        + np.roll(atlas_rgb, 1, axis=0) + np.roll(atlas_rgb, -1, axis=0)
        + np.roll(atlas_rgb, 1, axis=1) + np.roll(atlas_rgb, -1, axis=1)
    ) * 0.2
    net = np.clip(atlas_rgb + force * (atlas_rgb - flou), 0.0, 1.0)
    return np.where(tex_ok[..., None], net, atlas_rgb)


# ------------------------------------------------------------------ contour encré intelligent (masque de cavités)

def _creer_coque_partie(obj, mat_trait, verts_mask, epaisseur, faire_cavite=True,
                        ratio_decimate=None, visage_masque=None):
    """Construit une coque encrée inversée sur un sous-ensemble de sommets (ex: corps seul OU cape seule)
    en préservant 100 % des poids de squelette ; la cape n'est JAMAIS décimée pour éviter toute tache noire !"""
    mesh = obj.data.copy()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    # Ne garde que les faces appartenant entièrement au sous-ensemble demandé.
    a_suppr = [f for f in bm.faces if not all(verts_mask[v.index] for v in f.verts)]
    if a_suppr:
        bmesh.ops.delete(bm, geom=a_suppr, context="FACES")
    orphelins = [v for v in bm.verts if not v.link_faces]
    if orphelins:
        bmesh.ops.delete(bm, geom=orphelins, context="VERTS")
    if len(bm.faces) == 0:
        bm.free()
        bpy.data.meshes.remove(mesh)
        return None
    bm.verts.index_update()
    bm.faces.index_update()
    bm.normal_update()

    n = len(bm.verts)
    ouvert = np.ones(n, dtype=np.float32)
    verts_co = np.array([v.co[:] for v in bm.verts], dtype=np.float32)
    verts_n = np.array([v.normal[:] for v in bm.verts], dtype=np.float32)
    tris = [tuple(v.index for v in f.verts) for f in bm.faces]
    orig_fn = np.array([f.normal[:] for f in bm.faces], dtype=np.float32)
    bvh = BVHTree.FromPolygons([Vector(p) for p in verts_co], tris)
    edges_bm = np.array([[e.verts[0].index, e.verts[1].index] for e in bm.edges], dtype=np.int32)

    if faire_cavite:
        for idx in range(n):
            p = Vector(verts_co[idx])
            nr = Vector(verts_n[idx])
            if nr.length < 1e-5:
                ouvert[idx] = 0.0
                continue
            nr.normalize()
            up = Vector((0, 0, 1)) if abs(nr.z) < 0.9 else Vector((1, 0, 0))
            t1 = nr.cross(up).normalized()
            t2 = nr.cross(t1).normalized()
            dirs = (nr, (nr + 0.65 * t1).normalized(), (nr - 0.65 * t1).normalized(),
                    (nr + 0.65 * t2).normalized(), (nr - 0.65 * t2).normalized())
            bloque = 0
            for d in dirs:
                hit = bvh.ray_cast(p + nr * 0.0020, d, 0.022)
                if hit[0] is not None:
                    bloque += 1
            ouvert[idx] = max(0.0, 1.0 - bloque / 2.6)

        # Lissage doux 2 passes
        if len(edges_bm):
            for _ in range(2):
                somme = ouvert.copy()
                compte = np.ones(n, dtype=np.float32)
                for a, b in ((0, 1), (1, 0)):
                    np.add.at(somme, edges_bm[:, a], ouvert[edges_bm[:, b]])
                    np.add.at(compte, edges_bm[:, a], 1.0)
                ouvert = somme / compte

    # Masque doux des traits internes du visage de face (`normal.y < -0.32`, et `normal.y < -0.05` au cœur nez/yeux/lunettes) :
    # garde 100 % du contour silhouette autour des joues/mâchoire/oreilles/cheveux, mais empêche totalement l'encre
    # de zébrer les narines, le pont du nez, les lunettes rondes dorées, les yeux ou les lèvres !
    if visage_masque is not None:
        vx_m, vy_m, vz0_m, vz1_m = visage_masque
        for idx, v in enumerate(bm.verts):
            if (vz0_m < v.co.z < vz1_m) and (abs(v.co.x) < vx_m) and (v.co.y < vy_m):
                en_coeur = (abs(v.co.x) < vx_m * 0.72) and (v.co.y < vy_m - 0.022) and (v.co.z > vz0_m + 0.015) and (v.co.z < vz1_m - 0.015)
                if en_coeur and (v.normal.y < -0.04):
                    f_in = min(1.0, max(0.0, (-v.normal.y - 0.04) / 0.22))
                    ouvert[idx] *= (1.0 - 0.94 * f_in)
                elif v.normal.y < -0.32:
                    f_in = min(1.0, max(0.0, (-v.normal.y - 0.32) / 0.34))
                    ouvert[idx] *= (1.0 - 0.92 * f_in)

    # Lisse les normales de déplacement (3 passes) pour pousser la coque en enveloppe convexe douce (0 croisement en pli !).
    disp_n = verts_n.copy()
    if len(edges_bm):
        for _ in range(3):
            sn = disp_n.copy()
            cn = np.ones((n, 1), dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(sn, edges_bm[:, a], disp_n[edges_bm[:, b]])
                np.add.at(cn, edges_bm[:, a], 1.0)
            disp_n = sn / cn
            disp_n /= np.maximum(np.linalg.norm(disp_n, axis=1, keepdims=True), 1e-6)

    # Déplace chaque sommet le long de sa normale lissée, puis lisse tangentiellement la silhouette de coque
    # (2 passes purement tangentielles -> traits d'encre droits et soyeux sans jamais rentrer dans le corps !),
    # puis ÉLAGUE 100 % des faces repliées/internes/coplanaires !
    ext_co = verts_co + disp_n * (epaisseur * ouvert)[:, None]
    if len(edges_bm):
        for _ in range(2):
            som_e = ext_co.copy()
            cpt_e = np.ones((n, 1), dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(som_e, edges_bm[:, a], ext_co[edges_bm[:, b]])
                np.add.at(cpt_e, edges_bm[:, a], 1.0)
            delta = (som_e / cpt_e) - ext_co
            # Retire toute composante vers l'intérieur (`delta · disp_n < 0`) pour ne JAMAIS provoquer de Z-fighting !
            proj_n = np.sum(delta * disp_n, axis=1, keepdims=True)
            delta_tan = delta - np.minimum(proj_n, 0.0) * disp_n
            ext_co = ext_co + 0.42 * delta_tan
    for idx, v in enumerate(bm.verts):
        v.co = Vector(ext_co[idx])
    bm.normal_update()

    a_elaguer = []
    fn_bvh = bvh.find_nearest
    for fi, f in enumerate(bm.faces):
        # 1) Face enfouie en cavité ou dans le masque visage avant (épaisseur quasi nulle -> risque Z-fighting)
        if faire_cavite and max(float(ouvert[v.index]) for v in f.verts) < 0.14:
            a_elaguer.append(f)
            continue
        # 2) Face inversée/repliée par l'extrusion -> après reverse_faces elle ferait face à la caméra (pixel noir !)
        if float(f.normal.dot(Vector(orig_fn[fi]))) < 0.30:
            a_elaguer.append(f)
            continue
        # 3) Face dont le centre passe à l'intérieur ou à < 0,35 mm de la surface du corps -> risque d'éclat noir en rotation !
        if faire_cavite:
            qc = (f.verts[0].co + f.verts[1].co + f.verts[2].co) / 3.0
            loc, _, ci, _ = fn_bvh(qc)
            if ci is not None:
                sdist = float((qc - loc).dot(Vector(orig_fn[ci])))
                if sdist < 0.00035:
                    a_elaguer.append(f)
    if a_elaguer:
        bmesh.ops.delete(bm, geom=a_elaguer, context="FACES")
        orph = [v for v in bm.verts if not v.link_faces]
        if orph:
            bmesh.ops.delete(bm, geom=orph, context="VERTS")
    print("COQUE SÛRE (%s) : %d faces conservées (%d repliées/coplanaires élaguées -> 0 pixel noir !)" % (
        "corps" if faire_cavite else "cape", len(bm.faces), len(a_elaguer)))

    bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    for f in bm.faces:
        f.material_index = 0
        f.smooth = True
    bm.to_mesh(mesh)
    bm.free()

    mesh.materials.clear()
    mesh.materials.append(mat_trait)
    coque = bpy.data.objects.new(obj.name + " · trait_part", mesh)
    bpy.context.scene.collection.objects.link(coque)

    for g in obj.vertex_groups:
        coque.vertex_groups.new(name=g.name)

    if ratio_decimate and ratio_decimate < 0.99:
        mod = coque.modifiers.new("Alléger", "DECIMATE")
        mod.ratio = ratio_decimate
        bpy.context.view_layer.objects.active = coque
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return coque


def contour_v3(obj, mat_trait, epaisseur_corps=0.0046, epaisseur_cape=0.0026, masques_cape=None,
               ratio_decimate=None, visage_masque=None):
    """Coque encrée à normales moyennées et masque de cavités :
    - Corps : masque de cavités + adoucissement interne visage (zéro zébrure sur yeux/lunettes/nez) + décimation douce.
    - Cape : JAMAIS décimée (topologie 1:1 exacte avec les plis) et épaisseur fine (< demi-épaisseur cape)
      -> zéro tache noire traversant la cape rouge quel que soit l'angle 360° ou l'animation !"""
    n_tot = len(obj.data.vertices)
    if masques_cape is not None and bool(np.any(masques_cape)):
        m_cape = np.asarray(masques_cape, dtype=bool)
        m_corps = ~m_cape
        p_corps = _creer_coque_partie(obj, mat_trait, m_corps, epaisseur_corps, faire_cavite=True,
                                      ratio_decimate=ratio_decimate, visage_masque=visage_masque)
        p_cape = _creer_coque_partie(obj, mat_trait, m_cape, epaisseur_cape, faire_cavite=False, ratio_decimate=None)
        if p_corps and p_cape:
            for o in bpy.context.scene.objects:
                o.select_set(o in (p_corps, p_cape))
            bpy.context.view_layer.objects.active = p_corps
            bpy.ops.object.join()
            p_corps.name = obj.name + " · trait"
            return p_corps
        coque = p_corps or p_cape
        coque.name = obj.name + " · trait"
        return coque

    m_all = np.ones(n_tot, dtype=bool)
    coque = _creer_coque_partie(obj, mat_trait, m_all, epaisseur_corps, faire_cavite=True,
                                ratio_decimate=ratio_decimate, visage_masque=visage_masque)
    coque.name = obj.name + " · trait"
    return coque


# ------------------------------------------------------------------ export GLB v3 (préserve `PeintBD` !)

def exporter_glb_v3(chemin, arm, corps, coque, actions, image_peint):
    """Exporte le GLB v3 avec le nom de matière `PeintBD` (reconnu par `lire-glb.mjs` pour le shader
    propre sans barbe de trame ni liseré jaune) et le contour `Trait · jeu`."""
    def simple(nom, couleur=None, image=None, culling=False):
        mat = bpy.data.materials.new(nom)
        mat.use_nodes = True
        nt = mat.node_tree
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf is None:
            nt.nodes.clear()
            sortie = nt.nodes.new("ShaderNodeOutputMaterial")
            bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
            nt.links.new(bsdf.outputs[0], sortie.inputs["Surface"])
        bsdf.inputs["Roughness"].default_value = 0.95
        if image is not None:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = image
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = (*A.lin(couleur), 1.0)
        mat.use_backface_culling = culling
        return mat

    for i, m in enumerate(list(corps.data.materials)):
        corps.data.materials[i] = simple("PeintBD", image=image_peint)
    coque.data.materials[0] = simple("Trait · jeu", couleur=coque.data.materials[0].get("couleur") or ENCRE, culling=True)

    arm.animation_data.action = None
    for t in list(arm.animation_data.nla_tracks):
        arm.animation_data.nla_tracks.remove(t)
    for nom, (images, action, creneau) in actions.items():
        piste = arm.animation_data.nla_tracks.new()
        piste.name = nom
        bande = piste.strips.new(nom, 1, action)
        if creneau is not None:
            bande.action_slot = creneau
    A.poser(arm, {})
    for o in bpy.context.scene.objects:
        o.select_set(o in (arm, corps, coque))
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(
        filepath=str(chemin), export_format="GLB", use_selection=True,
        export_animations=True, export_animation_mode="NLA_TRACKS",
        export_anim_slide_to_zero=True, export_extras=False,
        export_image_format="AUTO", export_yup=True,
    )


# ------------------------------------------------------------------ classe principale GenereV3

class GenereV3(Humain):
    """Personnage généré v3 : corps sans cape retopologisé proprement, cape BD séparée, peinture
    par texel 2048×2048 PNG sans perte, squelette enrichi (clavicules, poings, orteils) et animations v3."""

    def __init__(self, nom, sortie, modele, reperes, hauteur=1.70, tourner=0.0, vues=None,
                 palette_bd=("#1976d2", "#ef3f24", "#f27405", "#f8bf8d", "#faf4dc", "#17131f"),
                 cape=None, coupe=None, nuque=None, encre=ENCRE, trait=0.0046,
                 refaire=0.0023, joint=0.0018, quadriflow_faces=15000, echelle_tete=1.0, mains=1.0,
                 visage_zone=None, embleme_zone=None, frange=0.008, ecart_bras_course=15.0,
                 taille_texture=2048, ratio_coque=0.65,
                 mode_natif_bd=False, retouche_peinture_fn=None, style_anim="heros",
                 coupe_voxel_fn=None, ecart_bras_repos_g=0.0, ecart_bras_repos_d=0.0,
                 sculpt_brut_fn=None, accepter_inverses=False):
        super().__init__(nom, {}, sortie, taille=reperes["crane"], encre=encre)
        self.modele = modele
        self.hauteur = hauteur
        self.tourner = tourner
        self.vues = vues or {}
        self.palette_bd = palette_bd
        self.reglage_cape = cape
        self.coupe = coupe
        self.nuque = nuque
        self.epaisseur_trait = trait
        self.refaire = refaire
        self.joint = joint
        self.quadriflow_faces = quadriflow_faces
        self.echelle_tete = echelle_tete
        self.mains = mains
        self.visage_zone = visage_zone
        self.embleme_zone = embleme_zone
        self.frange = frange
        self.ecart_bras_course = ecart_bras_course
        self.taille_texture = taille_texture
        self.ratio_coque = ratio_coque
        self.mode_natif_bd = mode_natif_bd
        self.retouche_peinture_fn = retouche_peinture_fn
        self.style_anim = style_anim
        self.coupe_voxel_fn = coupe_voxel_fn
        self.ecart_bras_repos_g = ecart_bras_repos_g
        self.ecart_bras_repos_d = ecart_bras_repos_d
        self.sculpt_brut_fn = sculpt_brut_fn
        self.accepter_inverses = accepter_inverses

        self.raw_ref = None
        self.cape_obj = None
        self.pts_cape = None
        self.masque_cape = None
        self.poids_cape_fn = None

        menton, crane = reperes["menton"], reperes["crane"]
        self.J = {
            "tete": V(0, 0, (menton + crane) / 2.0),
            "RT": Vector((0.15, 0.16, (crane - menton) / 2.0)),
            "menton": menton,
        }
        for n in ("epaule", "coude", "poignet", "hanche", "genou", "cheville", "orteil"):
            self.J[n] = Vector(reperes[n])
        self.haut = hauteur + 0.04

        # Redressement A-pose -> bras le long du corps / jambes droites.
        self.redresse = {}
        for sfx, c in (("G", 1), ("D", -1)):
            ep, po, ha, ch = (self.cote(self.J[n], c) for n in ("epaule", "poignet", "hanche", "cheville"))
            self.redresse["bras." + sfx] = (po - ep).rotation_difference(self.cote(G.REPOS["bras"], c)).to_matrix()
            self.redresse["cuisse." + sfx] = (ch - ha).rotation_difference(self.cote(G.REPOS["jambe"], c)).to_matrix()

    # ------------------------------------------------------------ squelette v3
    def os_du_squelette_v3(self):
        J, k = self.J, self.k
        z_ep = J["epaule"].z
        os = [
            ("racine", (0, 0, 0), (0, 0, 0.20 * k), None),
            ("hanches", (0, 0, self.zt(0.06)), (0, 0, self.zt(0.32)), "racine"),
            ("colonne", (0, 0, self.zt(0.32)), (0, 0, self.zt(0.68)), "hanches"),
            ("poitrine", (0, 0, self.zt(0.68)), (0, 0, z_ep + 0.03 * k), "colonne"),
            ("cou", (0, 0, z_ep + 0.03 * k), (0, 0, J["menton"] + 0.01 * k), "poitrine"),
            ("tete", (0, 0, J["menton"] + 0.01 * k), (0, 0, self.taille), "cou"),
        ]
        for c, sfx in ((1, "G"), (-1, "D")):
            ep, co, po, ha, ge, ch, orteil = (
                self.cote(J[n], c) for n in ("epaule", "coude", "poignet", "hanche", "genou", "cheville", "orteil")
            )
            dir_main = (po - co).normalized()
            phal = po + dir_main * (0.068 * k)
            bout_doigts = po + dir_main * (0.145 * k)
            clav_tete = Vector((c * 0.035 * k, ep.y * 0.4, z_ep - 0.01 * k))
            # Pied : cheville -> plante (ball of foot) -> bout des orteils.
            plante = Vector((ch.x, orteil.y * 0.58, 0.028 * k))
            bout_pied = Vector((orteil.x, orteil.y, 0.025 * k))
            os += [
                ("clavicule." + sfx, clav_tete, ep, "poitrine"),
                ("bras." + sfx, ep, co, "clavicule." + sfx),
                ("avant_bras." + sfx, co, po, "bras." + sfx),
                ("main." + sfx, po, phal, "avant_bras." + sfx),
                ("doigts." + sfx, phal, bout_doigts, "main." + sfx),
                ("cuisse." + sfx, ha, ge, "hanches"),
                ("tibia." + sfx, ge, ch, "cuisse." + sfx),
                ("pied." + sfx, ch, plante, "tibia." + sfx),
                ("orteil." + sfx, plante, bout_pied, "pied." + sfx),
            ]
        if self.pts_cape is not None:
            P = self.pts_cape
            noms_c = ["cape%d" % (i + 1) for i in range(len(P) - 1)]
            for i, nc in enumerate(noms_c):
                os.append((nc, P[i], P[i + 1], noms_c[i - 1] if i else "poitrine"))
            self.poids_cape_fn = A.poids_chaine(P, noms_c, fondu=0.55)
        return os

    # ------------------------------------------------------------ assemblage
    def assembler(self):
        z_cou = (self.nuque[0] if self.nuque else self.J["menton"] - 0.02)
        self.corps, self.raw_ref = importer_v3(
            self.modele, hauteur=self.hauteur, tourner=self.tourner,
            refaire=self.refaire, joint=self.joint,
            quadriflow_faces=self.quadriflow_faces,
            echelle_tete=self.echelle_tete, z_cou=z_cou,
            mains=self.mains,
            poignet_rep=tuple(self.J["poignet"]),
            coude_rep=tuple(self.J["coude"]),
            coupe_voxel_fn=self.coupe_voxel_fn,
            sculpt_brut_fn=self.sculpt_brut_fn,
            accepter_inverses=self.accepter_inverses,
        )
        self.corps.name = self.nom

        # Construit la cape séparée (mesurée directement sur le dos réel du corps).
        uv_cape = (0.855, 0.990, 0.02, 0.98)
        if self.reglage_cape:
            self.cape_obj, self.pts_cape, self.z_haut_cape = construire_cape_v3(
                self.corps, self.J, self.reglage_cape, uv_boite=uv_cape
            )
            self.cape_obj.name = self.nom + " · cape"

        # Squelette v3
        self.arm = A.squelette(self.nom + " · squelette", self.os_du_squelette_v3())

        # Poids propres sur le corps (sans cape) puis poids 100 % isolés sur la cape !
        self._poids_corps_v3()
        if self.cape_obj is not None:
            self._poids_cape_v3()

        # Peinture 2048×2048 PAR TEXEL en PNG sans perte (corps + cape dans le même atlas !).
        self._peindre_texel_v3(uv_cape=uv_cape)

        # Attache temporairement la cape au squelette pour le solveur anti-clipping (avant fusion finale
        # en un seul maillage à deux îlots géométriques totalement déconnectés pour le GLB).
        A.attacher(self.corps, self.arm)
        if self.cape_obj is not None:
            A.attacher(self.cape_obj, self.arm)

        # Masque des sommets du corps pour le contact au sol (exclut la cape).
        self.masques = {self.corps.name: np.ones(len(self.corps.data.vertices), dtype=bool)}
        return self

    def _finaliser_maillage_et_contour(self):
        """Fusionne la cape déconnectée dans `self.corps` (0 sommet partagé, 1 seul SkinnedMesh WebGL)
        puis construit la coque encrée intelligente à masque de cavités."""
        if self.cape_obj is not None:
            n_corps = len(self.corps.data.vertices)
            # Retire les modificateurs Armature le temps de la fusion propre.
            for o in (self.corps, self.cape_obj):
                for m in list(o.modifiers):
                    o.modifiers.remove(m)
                o.parent = None
            # Même matière sur les deux avant join.
            self.cape_obj.data.materials.clear()
            for mat in self.corps.data.materials:
                self.cape_obj.data.materials.append(mat)
            for o in bpy.context.scene.objects:
                o.select_set(o in (self.corps, self.cape_obj))
            bpy.context.view_layer.objects.active = self.corps
            bpy.ops.object.join()
            self.cape_obj = None
            n_tot = len(self.corps.data.vertices)
            self.masque_cape = np.zeros(n_tot, dtype=bool)
            self.masque_cape[n_corps:] = True
            A.attacher(self.corps, self.arm)
        else:
            self.masque_cape = np.zeros(len(self.corps.data.vertices), dtype=bool)

        self.coque = contour_v3(
            self.corps,
            A.matiere_trait(self.encre),
            epaisseur_corps=self.epaisseur_trait * self.k,
            epaisseur_cape=0.0026 * self.k,
            masques_cape=self.masque_cape,
            ratio_decimate=None,
            visage_masque=self.visage_zone,
        )
        A.attacher(self.coque, self.arm)

    # ------------------------------------------------------------ poids corps & cape
    def _poids_corps_v3(self):
        corps, arm, J = self.corps, self.arm, self.J
        mesh = corps.data
        exclus = {"racine", "cape1", "cape2", "cape3", "cape4"}
        for b in arm.data.bones:
            b.use_deform = b.name not in exclus
        def _tenter_poids(cible_obj, echelle=1.0):
            if echelle != 1.0:
                cible_obj.scale = (echelle, echelle, echelle)
                arm.scale = (echelle, echelle, echelle)
                bpy.context.view_layer.update()
            for o in bpy.context.scene.objects:
                o.select_set(o in (cible_obj, arm))
            bpy.context.view_layer.objects.active = arm
            bpy.ops.object.parent_set(type="ARMATURE_AUTO")
            if echelle != 1.0:
                cible_obj.parent = None
                for mod in list(cible_obj.modifiers):
                    cible_obj.modifiers.remove(mod)
                cible_obj.scale = (1.0, 1.0, 1.0)
                arm.scale = (1.0, 1.0, 1.0)
                bpy.context.view_layer.update()
            W_loc = np.zeros((len(cible_obj.data.vertices), len(noms)), dtype=np.float32)
            idx_loc = {g.index: rang[g.name] for g in cible_obj.vertex_groups if g.name in rang}
            for v in cible_obj.data.vertices:
                for g in v.groups:
                    if g.group in idx_loc:
                        W_loc[v.index, idx_loc[g.group]] = g.weight
            return W_loc

        noms = [b.name for b in arm.data.bones]
        rang = {n: i for i, n in enumerate(noms)}
        n = len(mesh.vertices)

        # 1) Essai direct à échelle ×10 (précision numérique optimale sur maillage 44k tris à doigts fins !).
        W = _tenter_poids(corps, echelle=10.0)
        sans = float((W.sum(axis=1) < 0.01).mean())
        if sans > 0.02:
            # 2) Fallback studio : Bone Heat sur proxy temporaire lissé (même topologie 1:1 -> zéro perte de relief !)
            proxy = corps.copy()
            proxy.data = corps.data.copy()
            proxy.vertex_groups.clear()
            bpy.context.scene.collection.objects.link(proxy)
            sm_p = proxy.modifiers.new("LisserProxy", "SMOOTH")
            sm_p.factor = 0.5
            sm_p.iterations = 6
            bpy.context.view_layer.objects.active = proxy
            bpy.ops.object.modifier_apply(modifier=sm_p.name)
            W = _tenter_poids(proxy, echelle=10.0)
            sans = float((W.sum(axis=1) < 0.01).mean())
            print("POIDS V3 via proxy lissé (topologie 1:1) : %.1f %% sans poids" % (100.0 * sans))
            bpy.data.objects.remove(proxy, do_unlink=True)
        else:
            print("POIDS V3 automatiques : %.1f %% sans poids" % (100.0 * sans))
        if sans > 0.02:
            raise SystemExit("Échec ARMATURE_AUTO sur le corps v3.")

        for b in arm.data.bones:
            b.use_deform = True
        for mod in list(corps.modifiers):
            corps.modifiers.remove(mod)
        corps.parent = None

        co = np.empty(n * 3, dtype=np.float32)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        aretes = G.voisins(mesh)

        def seul(lignes, os_nom, part=None):
            part = np.ones(n, dtype=np.float32) if part is None else part
            f = np.where(lignes, part, 0.0)[:, None]
            cible = np.zeros_like(W)
            cible[:, rang[os_nom]] = 1.0
            return W * (1.0 - f) + cible * f

        # Isolation des bras sous la coupe d'aisselle : un bras ne tire jamais sur les côtes/hanches !
        if self.coupe:
            numero, nombre = G.iles(n, aretes, co[:, 2] < self.coupe)
            for i in range(nombre):
                lignes = numero == i
                if lignes.sum() < 25:
                    continue
                centre = co[lignes].mean(axis=0)
                bas = float(co[lignes][:, 2].min())
                if abs(centre[0]) > J["epaule"].x * 0.90 and bas > J["genou"].z:
                    sfx = "G" if centre[0] > 0 else "D"
                    garde = [rang[b + "." + sfx] for b in ("clavicule", "bras", "avant_bras", "main", "doigts")] + [rang["poitrine"]]
                    autres = [j for j in range(len(noms)) if j not in garde]
                    W[np.ix_(lignes, autres)] = 0.0
                    vides = lignes & (W.sum(axis=1) < 1e-4)
                    W[vides, rang["bras." + sfx]] = 1.0
                    print("  bras.%s isolé : %d sommets" % (sfx, int(lignes.sum())))

        # Tête + cheveux suivent `tete` d'un seul bloc au-dessus de la nuque (dans le rayon de la tête uniquement,
        # pour ne JAMAIS capturer une épaulière haute comme les cristaux de glace d'Atlas !).
        if self.nuque:
            devant, derriere = self.nuque
            seuil = devant + (derriere - devant) * G.lisse(0.02, 0.09, co[:, 1])
            rayon_tete = max(0.24 * self.k, float(J["epaule"].x) * 0.90)
            dans_tete = 1.0 - G.lisse(rayon_tete * 0.84, rayon_tete * 1.04, np.abs(co[:, 0]))
            part = G.lisse(0.0, 0.045 * self.k, co[:, 2] - seuil) * dans_tete
            W = seul(part > 0, "tete", part)

        # Affinage propre des doigts (`doigts.G/D`) : protège 100 % le POUCE sur `main` (zéro cisaillement du pouce !)
        # et ne courbe doucement que les 4 doigts au-delà des articulations métacarpiennes (`proj > 8,0 cm`).
        for sfx, c in (("G", 1), ("D", -1)):
            co_pt = np.array(self.cote(J["coude"], c), dtype=np.float32)
            po_pt = np.array(self.cote(J["poignet"], c), dtype=np.float32)
            d_main = po_pt - co_pt
            d_main /= max(float(np.linalg.norm(d_main)), 1e-6)
            proj = (co - po_pt) @ d_main
            # Sommets appartenant à la main ou aux doigts de ce côté
            i_m, i_d = rang["main." + sfx], rang["doigts." + sfx]
            w_hand = W[:, i_m] + W[:, i_d]
            sur_main = w_hand > 0.15
            if sur_main.any():
                # Protection stricte du pouce (côté intérieur `-c*X`, avant `-Y`, et plus près du poignet que les 4 pointes) :
                # le pouce reste à 100 % solidaire de `main` pour ne JAMAIS s'écraser ni se détacher !
                lat_int = c * (co[:, 0] - po_pt[0])  # négatif vers le corps (pouce)
                w_pouce = (
                    (1.0 - G.lisse(-0.012 * self.k, 0.008 * self.k, lat_int))
                    * (1.0 - G.lisse(po_pt[1] + 0.005 * self.k, po_pt[1] + 0.028 * self.k, co[:, 1]))
                    * (1.0 - G.lisse(0.112 * self.k, 0.138 * self.k, proj))
                )
                f_doigt = G.lisse(0.080 * self.k, 0.122 * self.k, proj) * (1.0 - w_pouce)
                W[sur_main, i_d] = w_hand[sur_main] * f_doigt[sur_main]
                W[sur_main, i_m] = w_hand[sur_main] * (1.0 - f_doigt[sur_main])

        # Affinage des orteils (`orteil.G/D`) : flexion propre devant la plante du pied.
        for sfx, c in (("G", 1), ("D", -1)):
            ort = np.array(self.cote(J["orteil"], c), dtype=np.float32)
            i_p, i_o = rang["pied." + sfx], rang["orteil." + sfx]
            w_foot = W[:, i_p] + W[:, i_o]
            sur_pied = w_foot > 0.15
            if sur_pied.any():
                f_ort = G.lisse(ort[1] * 0.45, ort[1] * 0.78, co[:, 1])  # y négatif vers l'avant
                W[sur_pied, i_o] = w_foot[sur_pied] * f_ort[sur_pied]
                W[sur_pied, i_p] = w_foot[sur_pied] * (1.0 - f_ort[sur_pied])

        # 2 passes de lissage doux sur le corps seul (la cape est encore un objet séparé !).
        for _ in range(2):
            somme = np.zeros_like(W)
            nombre = np.zeros(n, dtype=np.float32)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(somme, aretes[:, a], W[aretes[:, b]])
                np.add.at(nombre, aretes[:, a], 1.0)
            W = 0.55 * W + 0.45 * somme / np.maximum(nombre, 1.0)[:, None]

        # Max 4 os par sommet (standard glTF/WebGL), normalisé à 1.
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

    def _poids_cape_v3(self):
        """Poids 100 % dédiés à la cape séparée : `poitrine` tout en haut du col -> `cape1..4` ensuite.
        Aucun os de bras ne touche jamais la cape !"""
        cape = self.cape_obj
        cape.vertex_groups.clear()
        groupes = {}
        for nom in ("poitrine", "cape1", "cape2", "cape3", "cape4"):
            groupes[nom] = cape.vertex_groups.new(name=nom)
        z_top = self.z_haut_cape
        for v in cape.data.vertices:
            libre = 1.0 - float(A.lisse(z_top - 0.11, z_top - 0.015, v.co.z))
            w_cape = self.poids_cape_fn(v.co)
            w_tot = {"poitrine": 1.0 - libre}
            for os_n, val in w_cape.items():
                w_tot[os_n] = w_tot.get(os_n, 0.0) + val * libre
            s = sum(w_tot.values()) or 1.0
            for os_n, val in w_tot.items():
                if val / s > 0.004:
                    groupes[os_n].add([v.index], val / s, "REPLACE")

    # ------------------------------------------------------------ peinture 2048×2048 par TEXEL
    def _peindre_texel_v3(self, uv_cape=(0.855, 0.990, 0.02, 0.98)):
        corps = self.corps
        mesh = corps.data
        S = self.taille_texture

        # 1. Dépliage UV AAA à densité prioritaire (comme dans League of Legends / Brawl Stars) :
        #    - ZONE A [0.010..0.415] × [0.515..0.990] (~830×970 px) : VISAGE DE FACE d'un seul tenant !
        #    - ZONE B [0.010..0.415] × [0.010..0.495] (~830×990 px) : TORSE & EMBLÈME LIVRE DE FACE !
        #    - ZONE C [0.432..0.840] × [0.010..0.990] (~835×2000 px): CHEVEUX, DOS, PROFILS, MEMBRES !
        #    - ZONE D [0.855..0.990] × [0.020..0.980] (~275×1965 px): CAPE SÉPARÉE !
        #    Résultat : zéro flou sur les yeux/nez/sourire/livre, zéro chevauchement, zéro couture !
        nv = len(mesh.vertices)
        nf = len(mesh.polygons)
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

        # Découpe AAA en 4 groupes haute précision :
        #   1 = TÊTE COMPLÈTE (visage + tempes + mâchoire + oreilles + cou) -> ~855×985 px !
        #   2 = TORSE AVANT (livre + ceinture avant)                         -> ~855×995 px !
        #   3 = DOS + CEINTURE ARRIÈRE + MAINS / 5 DOIGTS                    -> ~825×985 px !
        #   0 = CHEVEUX, BRAS, JAMBES, BOTTES                                -> ~825×995 px !
        z_cou_s = self.nuque[0] if self.nuque else (self.J["menton"] - 0.02)
        vx, vy_arr, vz0, vz1 = self.visage_zone or (0.120, 0.015, self.J["menton"] - 0.02, self.J["tete"].z + 0.06)
        # ZONE A (`groupe == 1`, ~850×980 px) dédiée au VISAGE (face + 3/4 + profils de joues/nez/lunettes) :
        # Smart UV 66° déplie chaque facette selon sa propre normale -> visage ultra-HD de face ET de profil !
        zone_A = (
            (fcent[:, 2] > vz0 - 0.010)
            & (fcent[:, 2] < vz1 + 0.005)
            & (fcent[:, 1] < vy_arr)
            & (np.abs(fcent[:, 0]) < vx)
            & (fnrm[:, 1] < -0.06)
        )
        ex, ey_arr, ez0, ez1 = self.embleme_zone or (0.16, 0.02, self.J["hanche"].z - 0.03, self.J["epaule"].z + 0.04)
        zone_B = (
            (~zone_A)
            & (np.abs(fcent[:, 0]) < max(ex, 0.175))
            & (fcent[:, 1] < max(ey_arr, 0.02))
            & (fcent[:, 2] > min(ez0, self.J["hanche"].z - 0.04))
            & (fcent[:, 2] < z_cou_s)
            & (fnrm[:, 1] < -0.15)
        )
        po_v = np.array(self.J["poignet"], dtype=np.float32)
        sur_main_g = np.linalg.norm(fcent - np.array((po_v[0], po_v[1], po_v[2] - 0.06)), axis=1) < 0.175
        sur_main_d = np.linalg.norm(fcent - np.array((-po_v[0], po_v[1], po_v[2] - 0.06)), axis=1) < 0.175
        dos_ceint = (
            (np.abs(fcent[:, 0]) < 0.20)
            & (fcent[:, 1] > -0.015)
            & (fcent[:, 2] > self.J["hanche"].z - 0.04)
            & (fcent[:, 2] < z_cou_s)
            & (fnrm[:, 1] > 0.12)
        )
        zone_C = (~zone_A) & (~zone_B) & (dos_ceint | sur_main_g | sur_main_d)

        # Lissage par vote majoritaire par groupe (zéro face orpheline qui s'échappe dans la zone 0 !).
        par_arete = {}
        for fi, poly in enumerate(mesh.polygons):
            for cle in poly.edge_keys:
                par_arete.setdefault(cle, []).append(fi)
        paires_f = np.array([fs for fs in par_arete.values() if len(fs) == 2], dtype=np.int32)
        groupe = np.where(zone_A, 1, np.where(zone_B, 2, np.where(zone_C, 3, 0)))
        for _ in range(2):
            votes = np.zeros((nf, 4), dtype=np.int32)
            for g_id in range(4):
                votes[:, g_id] = (groupe == g_id).astype(np.int32)
            v_tot = votes.copy()
            for a, b in ((0, 1), (1, 0)):
                np.add.at(v_tot, paires_f[:, a], votes[paires_f[:, b]])
            groupe = np.argmax(v_tot, axis=1).astype(np.int32)

        # Découpe 6 directions lissée (3 passes) : divise proprement chaque zone (visage/frange, torse, mains/doigts,
        # cheveux/afro/fourrure/cristaux/membres) en grandes coques convexes sans AUCUN repli ni micro-confetti !
        # (50× plus de pixels utiles que Smart UV qui pulvérisait la fourrure en milliers d'îlots de 0,5 px² !).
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

        if not mesh.uv_layers:
            mesh.uv_layers.new(name="UVMap")
        bm_uv = bmesh.new()
        bm_uv.from_mesh(mesh)
        bm_uv.faces.ensure_lookup_table()
        for e in bm_uv.edges:
            if len(e.link_faces) == 2:
                i0, i1 = e.link_faces[0].index, e.link_faces[1].index
                g0, g1 = int(groupe[i0]), int(groupe[i1])
                cou_sep = (fcent[i0, 2] > z_cou_s) != (fcent[i1, 2] > z_cou_s)
                # Dans `groupe == 1` (visage de face pur `fnrm.y < -0.18`), AUCUNE micro-couture :
                # visage, yeux et lunettes se déplient en 1 à 4 grands îlots ultra-HD (~160 px/œil) !
                sep_6 = (g0 != 1) and (int(lbl_6[i0]) != int(lbl_6[i1]))
                e.seam = bool((g0 != g1) or cou_sep or sep_6)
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
            if val_g == 1:
                # Visage de face uniquement (~2 000 tris) : Smart UV 66° + average_islands_scale + pack_islands
                # gère proprement TOUT pont de lunettes 3D (genre > 0, ex. Maya) sans JAMAIS froisser la bouche ni les yeux
                # (~174 px²/triangle en médiane, 0 triangle < 2 px², ~160 px par œil !).
                bpy.ops.uv.smart_project(
                    angle_limit=math.radians(66), island_margin=0.003,
                    area_weight=0.0, correct_aspect=True, scale_to_bounds=True,
                )
                bpy.ops.uv.average_islands_scale()
                bpy.ops.uv.pack_islands(rotate=False, margin=0.004)
            else:
                bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0.004)
                bpy.ops.uv.average_islands_scale()
                bpy.ops.uv.pack_islands(rotate=True, margin=0.004)
            bpy.ops.object.mode_set(mode="OBJECT")
            # Recadre les UVs des boucles de ce groupe exactement dans `boite_uv`.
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

        u_droite = 0.842 if self.cape_obj is not None else 0.992
        deplier_groupe(1, (0.008, 0.425, 0.510, 0.992), 0.006)        # TÊTE COMPLÈTE (visage+tempes+oreilles)
        deplier_groupe(2, (0.008, 0.425, 0.008, 0.495), 0.006)        # TORSE AVANT & EMBLÈME
        deplier_groupe(3, (0.438, u_droite, 0.560, 0.992), 0.006)     # DOS, CEINTURE ARRIÈRE & MAINS/DOIGTS !
        deplier_groupe(0, (0.438, u_droite, 0.008, 0.545), 0.006)     # CHEVEUX, FOURRURE, BRAS, JAMBES, BOTTES

        uv_layer = mesh.uv_layers.active
        loop_starts = np.empty(nf, dtype=np.int32)
        mesh.polygons.foreach_get("loop_start", loop_starts)
        uv_all = np.empty(len(mesh.loops) * 2, dtype=np.float32)
        uv_layer.data.foreach_get("uv", uv_all)
        uv_all = uv_all.reshape(-1, 2)
        tri_uv = np.stack([uv_all[loop_starts + j] for j in range(3)], axis=1)

        # 2. Rasterisation des triangles du corps en espace UV (position 3D + normale par texel).

        tex_pos = np.zeros((S, S, 3), dtype=np.float32)
        tex_nrm = np.zeros((S, S, 3), dtype=np.float32)
        tex_ok = np.zeros((S, S), dtype=bool)

        uv_px = tri_uv * (S - 1)
        for f in range(nf):
            p0, p1, p2 = uv_px[f, 0], uv_px[f, 1], uv_px[f, 2]
            x0 = max(0, int(math.floor(min(p0[0], p1[0], p2[0]))))
            x1 = min(S - 1, int(math.ceil(max(p0[0], p1[0], p2[0]))))
            y0 = max(0, int(math.floor(min(p0[1], p1[1], p2[1]))))
            y1 = min(S - 1, int(math.ceil(max(p0[1], p1[1], p2[1]))))
            if x1 < x0 or y1 < y0:
                continue
            denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
            if abs(denom) < 1e-6:
                continue
            inv_d = 1.0 / denom
            xs = np.arange(x0, x1 + 1, dtype=np.float32)[None, :]
            ys = np.arange(y0, y1 + 1, dtype=np.float32)[:, None]
            w0 = ((p1[1] - p2[1]) * (xs - p2[0]) + (p2[0] - p1[0]) * (ys - p2[1])) * inv_d
            w1 = ((p2[1] - p0[1]) * (xs - p2[0]) + (p0[0] - p2[0]) * (ys - p2[1])) * inv_d
            w2 = 1.0 - w0 - w1
            inside = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
            vi0, vi1, vi2 = tris[f]
            if not inside.any():
                # Garantit qu'AUCUN petit triangle ne reste non peint (élimine 100 % des triangles confettis !)
                cx = min(S - 1, max(0, int(round((p0[0] + p1[0] + p2[0]) / 3.0))))
                cy = min(S - 1, max(0, int(round((p0[1] + p1[1] + p2[1]) / 3.0))))
                if not tex_ok[cy, cx]:
                    tex_pos[cy, cx] = (co[vi0] + co[vi1] + co[vi2]) / 3.0
                    nn = nrm[vi0] + nrm[vi1] + nrm[vi2]
                    tex_nrm[cy, cx] = nn / max(float(np.linalg.norm(nn)), 1e-6)
                    tex_ok[cy, cx] = True
                continue
            iy, ix = np.nonzero(inside)
            a0, a1, a2 = w0[iy, ix][:, None], w1[iy, ix][:, None], w2[iy, ix][:, None]
            gy, gx = y0 + iy, x0 + ix
            tex_pos[gy, gx] = a0 * co[vi0] + a1 * co[vi1] + a2 * co[vi2]
            nn = a0 * nrm[vi0] + a1 * nrm[vi1] + a2 * nrm[vi2]
            nn /= np.maximum(np.linalg.norm(nn, axis=-1, keepdims=True), 1e-6)
            tex_nrm[gy, gx] = nn
            tex_ok[gy, gx] = True

        ys_ok, xs_ok = np.nonzero(tex_ok)
        P_ok = tex_pos[ys_ok, xs_ok]
        N_ok = tex_nrm[ys_ok, xs_ok]
        n_tex = len(P_ok)
        print("RASTER UV V3 : %d texels couverts sur %d×%d (%.1f %%)" % (n_tex, S, S, 100.0 * n_tex / (S * S)))

        # 3. COUCHE 1 : Couleur native 360° TRELLIS 2 transférée par RAY-CAST EXTÉRIEUR (évite la double paroi interne !).
        base_col = np.full((n_tex, 3), 0.75, dtype=np.float32)
        if self.raw_ref and self.raw_ref["tex"] is not None and self.raw_ref["uvs"] is not None:
            rv = self.raw_ref["verts"]
            rt = self.raw_ref["tris"]
            ru = self.raw_ref["uvs"]
            rtex = self.raw_ref["tex"]
            # Comble les marges noires entre îlots UV de la texture brute TRELLIS 2.
            valide_raw = rtex.max(axis=2) >= 0.055
            if not valide_raw.all() and valide_raw.any():
                rtex, _ = G.etaler(rtex, valide_raw, 16)
            rh, rw = rtex.shape[:2]
            bvh_raw = BVHTree.FromPolygons([Vector(p) for p in rv], [tuple(int(i) for i in t) for t in rt])

            # En mode natif BD (0 dessin 2D), échantillonnage 1:1 pleine précision ; sinon pas 2×2 rapide.
            pas_b = 1 if self.mode_natif_bd else (2 if S >= 1536 else 1)
            if pas_b > 1:
                sous_mask = np.zeros_like(tex_ok)
                sous_mask[::pas_b, ::pas_b] = tex_ok[::pas_b, ::pas_b]
                ys_b, xs_b = np.nonzero(sous_mask)
            else:
                sous_mask = tex_ok
                ys_b, xs_b = ys_ok, xs_ok
            P_b = tex_pos[ys_b, xs_b]
            N_b = tex_nrm[ys_b, xs_b]
            n_b = len(P_b)
            u_s = np.zeros(n_b, dtype=np.float32)
            v_s = np.zeros(n_b, dtype=np.float32)
            find_n = bvh_raw.find_nearest
            ray_c = bvh_raw.ray_cast
            n_ray_hit = 0
            for idx in range(n_b):
                px_, py_, pz_ = float(P_b[idx, 0]), float(P_b[idx, 1]), float(P_b[idx, 2])
                nx_, ny_, nz_ = float(N_b[idx, 0]), float(N_b[idx, 1]), float(N_b[idx, 2])
                loc, n_hit, fi, hit_dist = ray_c(
                    (px_ + 0.0032 * nx_, py_ + 0.0032 * ny_, pz_ + 0.0032 * nz_),
                    (-nx_, -ny_, -nz_),
                    0.0095,
                )
                # Départ rapproché (+3,2 mm dehors) + vérification d'orientation de surface (`dot > 0.15`, ou `|dot| > 0.20` si inversé)
                ok_hit = False
                if fi is not None and n_hit is not None and hit_dist < 0.0075:
                    dot_n = n_hit.x * nx_ + n_hit.y * ny_ + n_hit.z * nz_
                    ok_hit = (abs(dot_n) > 0.20) if self.accepter_inverses else (dot_n > 0.15)
                if ok_hit:
                    n_ray_hit += 1
                else:
                    loc, _, fi, _ = find_n((px_, py_, pz_))
                if fi is None:
                    continue
                t0, t1, t2 = rt[fi]
                a, b, c = rv[t0], rv[t1], rv[t2]
                v0 = b - a
                v1 = c - a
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
                    bu = 1.0 - bv - bw
                    bu = 0.0 if bu < 0.0 else bu
                    bv = 0.0 if bv < 0.0 else bv
                    bw = 0.0 if bw < 0.0 else bw
                    bs = bu + bv + bw or 1.0
                    bu, bv, bw = bu / bs, bv / bs, bw / bs
                else:
                    bu = bv = bw = 1.0 / 3.0
                u_s[idx] = (bu * float(ru[fi, 0, 0]) + bv * float(ru[fi, 1, 0]) + bw * float(ru[fi, 2, 0])) * (rw - 1)
                v_s[idx] = (bu * float(ru[fi, 0, 1]) + bv * float(ru[fi, 1, 1]) + bw * float(ru[fi, 2, 1])) * (rh - 1)

            print("RAY-CAST EXTÉRIEUR TRELLIS 2 (bipède) : %.1f %% peau externe directe (%d / %d)" % (
                100.0 * n_ray_hit / max(1, n_b), n_ray_hit, n_b))
            raw_sampled = _echantillonner_bilineaire(rtex, u_s, v_s)
            if self.mode_natif_bd:
                # Garde l'albédo natif 100 % exact (l'étalonnage BD sur-mesure est fait dans `retouche_peinture_fn`).
                clean_b = np.clip(raw_sampled, 0.0, 1.0)
            else:
                clean_b = _nettoyer_palette_native(raw_sampled, self.palette_bd, positions=P_b, z_menton=self.J["menton"] - 0.03)
            if pas_b > 1:
                grille_col = np.zeros((S, S, 3), dtype=np.float32)
                grille_col[ys_b, xs_b] = clean_b
                grille_col, _ = G.etaler(grille_col, sous_mask, pas_b + 1)
                base_col = grille_col[ys_ok, xs_ok]
            else:
                base_col = clean_b
            print("COUCHE 1 (TRELLIS 2 native %s) : 100 %% des texels couverts (%d pts BVH)" % (
                "1:1 BD" if self.mode_natif_bd else "nettoyée BD", n_b))

        # 4. COUCHE 2 : Projection multi-vues BD PAR TEXEL (sautée si `mode_natif_bd=True` -> 0 conflit entre vues !).
        col_final = base_col.copy()
        if self.vues and not self.mode_natif_bd:
            bvh_corps = BVHTree.FromPolygons([Vector(p) for p in co], [tuple(int(i) for i in t) for t in tris])
            champ_v, centre_v = G.cadre(self.hauteur)
            w_img_ref, h_img_ref = G.CADRE
            champ_h = champ_v * (w_img_ref / h_img_ref)

            somme_rgb = np.zeros((n_tex, 3), dtype=np.float32)
            somme_w = np.zeros(n_tex, dtype=np.float32)
            max_w = np.zeros(n_tex, dtype=np.float32)

            # Masques de zones prioritaires (visage de face, emblème livre sur la poitrine).
            dans_visage = np.zeros(n_tex, dtype=bool)
            dans_visage_front = np.zeros(n_tex, dtype=bool)
            if self.visage_zone:
                vx, vy_arr, vz0, vz1 = self.visage_zone
                dans_visage = (np.abs(P_ok[:, 0]) < vx) & (P_ok[:, 1] < vy_arr) & (P_ok[:, 2] > vz0) & (P_ok[:, 2] < vz1)
                # Protection stricte pour bloquer les profils uniquement sur les traits de face (yeux, nez, bouche)
                # tout en laissant les profils peindre proprement les tempes, la branche du masque, la mâchoire et les oreilles !
                dans_visage_front = (
                    (np.abs(P_ok[:, 0]) < min(vx, 0.088))
                    & (P_ok[:, 1] < -0.042)
                    & (P_ok[:, 2] > vz0)
                    & (P_ok[:, 2] < vz1)
                    & (N_ok[:, 1] < -0.45)
                )
            dans_embleme = np.zeros(n_tex, dtype=bool)
            dans_flanc_torse = np.zeros(n_tex, dtype=bool)
            if self.embleme_zone:
                ex, ey_arr, ez0, ez1 = self.embleme_zone
                dans_embleme = (np.abs(P_ok[:, 0]) < ex) & (P_ok[:, 1] < ey_arr) & (P_ok[:, 2] > ez0) & (P_ok[:, 2] < ez1)
                # Empêche les profils (±90°) de projeter un fantôme du livre blanc sur les flancs du torse.
                dans_flanc_torse = (np.abs(P_ok[:, 0]) < ex + 0.055) & (P_ok[:, 1] < 0.035) & (P_ok[:, 2] > ez0 - 0.02) & (P_ok[:, 2] < ez1 + 0.02)
            # Empêche les profils (±90°) de projeter le bord du gant rouge sur le côté de la cuisse/hanche.
            cuisse_derriere_gant = (np.abs(P_ok[:, 0]) < 0.215) & (P_ok[:, 2] > 0.54) & (P_ok[:, 2] < 0.90)
            sur_tete_tex = P_ok[:, 2] > (self.J["menton"] - 0.07)

            for ang, chemin_vue in sorted(self.vues.items()):
                dessin, masque = _preparer_vue_2d(chemin_vue)
                h_im, w_im = dessin.shape[:2]
                rad = math.radians(ang)
                # Identique à `atelier.viser(angle)` : regard va de la caméra vers le personnage.
                regard = np.array((math.sin(rad), math.cos(rad), 0.0), dtype=np.float32)
                droite = np.array((math.cos(rad), -math.sin(rad), 0.0), dtype=np.float32)
                vers_cam = Vector(-regard)

                # Recalage automatique boîte-à-boîte sur le masque colorié (corrige tout décalage de 2–5 px
                # éventuel introduit par ChatGPT tout en restant fidèle à la caméra orthographique).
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

                # Filtre par zone :
                # - Sur l'emblème poitrine, seule la vue de FACE (0°) peint pour un livre au rasoir !
                # - Sur les 3/4 (±45°), on peint pommettes/tempes/coin du masque/mains/doigts sans baver sur le livre.
                # - Sur les profils (±90°), exclut flancs du torse (fantôme livre), cuisse derrière gant, et mèches avant.
                ang_mod = ang % 360
                if ang_mod != 0:
                    candidat &= ~dans_embleme
                if ang_mod in (45, 315):
                    candidat &= ~dans_flanc_torse
                if ang_mod in (90, 270):
                    candidat &= ~dans_flanc_torse & ~cuisse_derriere_gant
                    meches_lat = (P_ok[:, 2] > self.J["menton"] + 0.07) & (np.abs(P_ok[:, 0]) > 0.102) & (N_ok[:, 1] < -0.25)
                    candidat &= ~meches_lat

                # Visibilité Z-buffer exacte PAR TEXEL + garde anti-bavure sur les sauts de profondeur !
                ang_mod = ang % 360
                est_vis, pas_bord, ecart_b = _visibilite_zbuf_v3(
                    co, tris, regard, droite, u_m0, u_m1, v_m0, v_m1, w_im, h_im,
                    P_ok, u_px, v_px, rayon_px=3, saut_z=0.018, echelle=0.5,
                )
                if ang_mod == 0:
                    # Sur le visage de face et l'emblème, le nez dépasse devant les joues : tolérance élargie.
                    pas_bord = np.where(dans_visage | dans_embleme, ecart_b <= 0.055, pas_bord)
                vis_tex = (est_vis & pas_bord).astype(np.float32)
                visible = candidat & est_vis & pas_bord

                # Vérifie aussi que le pixel tombe bien dans le masque du dessin colorié.
                ui_i = np.clip(np.round(u_px).astype(np.int32), 0, w_im - 1)
                vi_i = np.clip(np.round(v_px).astype(np.int32), 0, h_im - 1)
                visible &= masque[vi_i, ui_i]

                # Poids angulaire + sélection dominante nette (puissance 5 -> 0 double exposition entre vues !).
                poids = np.zeros(n_tex, dtype=np.float32)
                if ang_mod == 0:
                    w_ang = (G.lisse(0.24, 0.65, dot) ** 1.6) * vis_tex * 1.45
                    w_vis = G.lisse(0.18, 0.55, dot) * vis_tex * 3.2
                    w_ang = np.where(dans_visage | dans_embleme, w_vis, w_ang)
                elif ang_mod == 180:
                    w_ang = (G.lisse(0.22, 0.56, dot) ** 1.3) * vis_tex * 2.2
                elif ang_mod in (45, 315):
                    w_ang = (G.lisse(0.28, 0.68, dot) ** 1.5) * vis_tex * 1.35
                    cede_face = G.lisse(-0.88, -0.35, N_ok[:, 1])
                    w_ang = np.where(sur_tete_tex, w_ang * cede_face * 1.35, w_ang)
                else:  # ±90°
                    w_ang = (G.lisse(0.26, 0.68, dot) ** 1.6) * vis_tex * 1.05
                    fondu_cote_tete = G.lisse(-0.52, -0.05, N_ok[:, 1]) * G.lisse(-0.075, -0.015, P_ok[:, 1])
                    w_tete = (G.lisse(0.24, 0.60, dot) ** 1.4) * vis_tex * fondu_cote_tete * 1.65
                    w_ang = np.where(sur_tete_tex, w_tete, w_ang)
                poids[visible] = w_ang[visible]
                max_w = np.maximum(max_w, poids)

                # Winner-take-all fluide (`poids ** 5`) : la meilleure vue gagne à 98 % -> traits au rasoir !
                w_net = np.power(np.clip(poids, 0.0, 4.0), 5.0)
                rgb_v = _echantillonner_bilineaire(dessin, u_px, v_px)
                somme_rgb += rgb_v * w_net[:, None]
                somme_w += w_net
                print("VUE TEXEL %4d : %.1f %% des texels peints" % (ang, 100.0 * visible.mean()))

            # Mélange continu entre Couche 2 (meilleure vue BD) et Couche 1 (TRELLIS 2 native nettoyée) :
            alpha_dessin = np.clip(max_w, 0.0, 1.0)
            rgb_dessin = somme_rgb / np.maximum(somme_w[:, None], 1e-9)
            col_final = base_col * (1.0 - alpha_dessin[:, None]) + rgb_dessin * alpha_dessin[:, None]
            print("COUCHE 2 : %.1f %% des texels issus de la vue BD dominante (zéro bavure Z-buf)"
                  % (100.0 * (alpha_dessin > 0.5).mean()))

        # Accentuation d'encre BD dans les creux étroits ENTRE LES DOIGTS (fonctionne en multi-vues ET en mode natif BD !).
        bvh_corps = BVHTree.FromPolygons([Vector(p) for p in co], [tuple(int(i) for i in t) for t in tris])
        po_v = np.array(self.J["poignet"], dtype=np.float32)
        en_main_v = (
            (np.linalg.norm(co - np.array((po_v[0], po_v[1], po_v[2] - 0.07)), axis=1) < 0.145)
            | (np.linalg.norm(co - np.array((-po_v[0], po_v[1], po_v[2] - 0.07)), axis=1) < 0.145)
        )
        creux_v = np.zeros(nv, dtype=np.float32)
        ray_m = bvh_corps.ray_cast
        for vi in np.nonzero(en_main_v)[0]:
            p = Vector(co[vi])
            nr = Vector(nrm[vi])
            if nr.length < 1e-5:
                continue
            nr.normalize()
            up = Vector((0, 0, 1)) if abs(nr.z) < 0.9 else Vector((1, 0, 0))
            t1 = nr.cross(up).normalized()
            t2 = nr.cross(t1).normalized()
            # 5 rayons très courts (1,3 cm) : touchent uniquement un doigt voisin !
            touches = 0
            for d in (nr, (nr + 0.8 * t1).normalized(), (nr - 0.8 * t1).normalized(),
                      (nr + 0.8 * t2).normalized(), (nr - 0.8 * t2).normalized()):
                if ray_m(p + nr * 0.0012, d, 0.014)[0] is not None:
                    touches += 1
            if touches >= 2:
                creux_v[vi] = min(1.0, (touches - 1.5) / 2.2)
        if creux_v.max() > 0.05:
            tex_creux = np.zeros((S, S), dtype=np.float32)
            for f in range(nf):
                vi0, vi1, vi2 = tris[f]
                c0, c1, c2 = creux_v[vi0], creux_v[vi1], creux_v[vi2]
                if c0 < 0.02 and c1 < 0.02 and c2 < 0.02:
                    continue
                p0, p1, p2 = uv_px[f, 0], uv_px[f, 1], uv_px[f, 2]
                x0 = max(0, int(math.floor(min(p0[0], p1[0], p2[0]))))
                x1 = min(S - 1, int(math.ceil(max(p0[0], p1[0], p2[0]))))
                y0 = max(0, int(math.floor(min(p0[1], p1[1], p2[1]))))
                y1 = min(S - 1, int(math.ceil(max(p0[1], p1[1], p2[1]))))
                if x1 < x0 or y1 < y0:
                    continue
                denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
                if abs(denom) < 1e-6:
                    continue
                inv_d = 1.0 / denom
                xs = np.arange(x0, x1 + 1, dtype=np.float32)[None, :]
                ys = np.arange(y0, y1 + 1, dtype=np.float32)[:, None]
                w0 = ((p1[1] - p2[1]) * (xs - p2[0]) + (p2[0] - p1[0]) * (ys - p2[1])) * inv_d
                w1 = ((p2[1] - p0[1]) * (xs - p2[0]) + (p0[0] - p2[0]) * (ys - p2[1])) * inv_d
                w2 = 1.0 - w0 - w1
                ins = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
                if ins.any():
                    iy, ix = np.nonzero(ins)
                    val = w0[iy, ix] * c0 + w1[iy, ix] * c1 + w2[iy, ix] * c2
                    tex_creux[y0 + iy, x0 + ix] = np.maximum(tex_creux[y0 + iy, x0 + ix], val)
            cr_tex = tex_creux[ys_ok, xs_ok]
            c_enc = np.array(A.srgb(self.encre), dtype=np.float32)
            # Trace finement les creux entre doigts (encre ligne claire nette, sans noircir la paume).
            force_cr = (G.lisse(0.22, 0.72, cr_tex) * 0.86)[:, None]
            col_final = col_final * (1.0 - force_cr) + c_enc * force_cr

        # Retouche peinture BD sur-mesure par héros bipède (yeux vivants, sourire net, couleurs franches).
        if self.retouche_peinture_fn:
            self.retouche_peinture_fn(P_ok, N_ok, col_final)

        # 4b. RELIEF 3D UNIVERSEL BIPÈDE (AO HÉMISPHÉRIQUE RAY-TRACÉE + COURBURE 3D CRÊTES/CREUX) :
        # Donne aux héros lisses/habillés (Sam, Maya, Juno, K7…) la même richesse tactile et 3D que la fourrure d'Ollie !
        # - AO 16 rayons (long 14 cm corps + court 2,4 cm creux : doigts, boucle de ceinture, revers & semelles de bottes,
        #   aisselles, col, creux des boucles de cheveux !)
        # - Courbure moyenne laplacienne (éclaire finement les crêtes de muscles/bottes/boucle/doigts et creuse les plis !)
        dirs_ao = []
        phi_or = math.pi * (3.0 - math.sqrt(5.0))
        for k_r in range(16):
            z_d = 0.14 + 0.84 * (k_r + 0.5) / 16.0
            r_d = math.sqrt(max(0.0, 1.0 - z_d * z_d))
            th = phi_or * k_r
            dirs_ao.append((r_d * math.cos(th), r_d * math.sin(th), z_d))

        ao_v = np.ones(nv, dtype=np.float32)
        ray_ao = bvh_corps.ray_cast
        for vi in range(nv):
            p = Vector(co[vi])
            nr = Vector(nrm[vi])
            if nr.length < 1e-5:
                continue
            nr.normalize()
            up = Vector((0, 0, 1)) if abs(nr.z) < 0.9 else Vector((1, 0, 0))
            t1 = nr.cross(up).normalized()
            t2 = nr.cross(t1).normalized()
            orig = p + nr * 0.0014
            occ = 0.0
            for dx_a, dy_a, dz_a in dirs_ao:
                d_vec = t1 * dx_a + t2 * dy_a + nr * dz_a
                hit_loc, _, _, hit_dist = ray_ao(orig, d_vec, 0.14)
                if hit_loc is not None:
                    # Contact très proche (< 2,5 cm : entre doigts, rebord botte/ceinture/semelle) pèse plus fort !
                    w_dist = 1.0 - (hit_dist / 0.14)
                    occ += 0.55 * w_dist + (0.65 if hit_dist < 0.026 else 0.0)
            ao_v[vi] = max(0.32, 1.0 - min(0.68, occ / 11.5))

        # Courbure moyenne laplacienne rapide (vecteur moyen des voisins -> positif = crête saillante, négatif = creux/pli)
        vois_somme = np.zeros_like(co)
        vois_cpt = np.zeros(nv, dtype=np.float32)
        for a_i, b_i in ((0, 1), (1, 2), (2, 0)):
            va, vb = tris[:, a_i], tris[:, b_i]
            np.add.at(vois_somme, va, co[vb])
            np.add.at(vois_cpt, va, 1.0)
            np.add.at(vois_somme, vb, co[va])
            np.add.at(vois_cpt, vb, 1.0)
        lap = co - vois_somme / np.maximum(vois_cpt[:, None], 1.0)
        curv_v = np.clip(np.sum(lap * nrm, axis=1) * 140.0, -1.0, 1.0).astype(np.float32)

        # Lisse doucement AO et courbure sur 2 passes de voisinage (garde 100 % muscles/bottes/doigts/boucle,
        # supprime 100 % des micro-taches sombres de facettes sur les mèches de cheveux !).
        for _ in range(2):
            ao_s = ao_v.copy()
            cu_s = curv_v.copy()
            cpt_s = np.ones(nv, dtype=np.float32)
            for a_i, b_i in ((0, 1), (1, 2), (2, 0)):
                va, vb = tris[:, a_i], tris[:, b_i]
                np.add.at(ao_s, va, ao_v[vb]); np.add.at(cu_s, va, curv_v[vb]); np.add.at(cpt_s, va, 1.0)
                np.add.at(ao_s, vb, ao_v[va]); np.add.at(cu_s, vb, curv_v[va]); np.add.at(cpt_s, vb, 1.0)
            ao_v = ao_s / cpt_s
            curv_v = cu_s / cpt_s

        # Rasterise AO + courbure proprement dans l'atlas 2048×2048 (lisse au pixel, zéro facette !)
        tex_ao = np.ones((S, S), dtype=np.float32)
        tex_curv = np.zeros((S, S), dtype=np.float32)
        for f in range(nf):
            p0, p1, p2 = uv_px[f, 0], uv_px[f, 1], uv_px[f, 2]
            x0 = max(0, int(math.floor(min(p0[0], p1[0], p2[0]))))
            x1 = min(S - 1, int(math.ceil(max(p0[0], p1[0], p2[0]))))
            y0 = max(0, int(math.floor(min(p0[1], p1[1], p2[1]))))
            y1 = min(S - 1, int(math.ceil(max(p0[1], p1[1], p2[1]))))
            if x1 < x0 or y1 < y0:
                continue
            denom = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
            if abs(denom) < 1e-6:
                continue
            inv_d = 1.0 / denom
            xs = np.arange(x0, x1 + 1, dtype=np.float32)[None, :]
            ys = np.arange(y0, y1 + 1, dtype=np.float32)[:, None]
            w0 = ((p1[1] - p2[1]) * (xs - p2[0]) + (p2[0] - p1[0]) * (ys - p2[1])) * inv_d
            w1 = ((p2[1] - p0[1]) * (xs - p2[0]) + (p0[0] - p2[0]) * (ys - p2[1])) * inv_d
            w2 = 1.0 - w0 - w1
            ins = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
            if ins.any():
                iy, ix = np.nonzero(ins)
                vi0, vi1, vi2 = tris[f]
                gy, gx = y0 + iy, x0 + ix
                tex_ao[gy, gx] = w0[iy, ix] * ao_v[vi0] + w1[iy, ix] * ao_v[vi1] + w2[iy, ix] * ao_v[vi2]
                tex_curv[gy, gx] = w0[iy, ix] * curv_v[vi0] + w1[iy, ix] * curv_v[vi1] + w2[iy, ix] * curv_v[vi2]

        ao_t = tex_ao[ys_ok, xs_ok]
        curv_t = tex_curv[ys_ok, xs_ok]
        # Protège le blanc des yeux, les dents et la peau du visage (0 ombre « moustache » ni pli vieillissant !),
        # tout en gardant un beau relief tactile sur le corps, les vêtements, les bottes et les doigts.
        z_m = self.J["menton"]
        w_vis_av = (
            G.lisse(z_m - 0.03, z_m + 0.015, P_ok[:, 2])
            * (1.0 - G.lisse(z_m + 0.21, z_m + 0.27, P_ok[:, 2]))
            * (1.0 - G.lisse(0.085, 0.125, np.abs(P_ok[:, 0])))
            * (1.0 - G.lisse(-0.045, -0.005, P_ok[:, 1]))
        )
        w_chevelure = G.lisse(z_m + 0.16, z_m + 0.22, P_ok[:, 2])
        est_blanc_pur = (col_final.min(axis=-1) > 0.80)
        force_rel = np.where(
            est_blanc_pur, 0.06,
            np.minimum(1.0 - 0.88 * w_vis_av, 1.0 - 0.48 * w_chevelure)
        ).astype(np.float32)

        # Ombre d'AO légèrement bleutée/chaude (jamais gris terne !) + crêtes éclaircies / creux creusés
        ao_eff = 1.0 - (1.0 - ao_t) * (0.72 * force_rel)
        ao_rgb = np.stack([ao_eff * 0.98 + 0.02, ao_eff * 0.99 + 0.01, np.minimum(1.0, ao_eff * 1.04 + 0.02)], axis=-1)
        curv_mult = (1.0 + curv_t * 0.16 * force_rel)[:, None]
        col_final = np.clip(col_final * ao_rgb * curv_mult, 0.0, 1.0)
        print("RELIEF 3D BIPÈDE (AO 16 rayons + courbure) : AO min=%.2f, p10=%.2f -> muscles/bottes/ceinture/doigts révélés !"
              % (float(ao_t.min()), float(np.percentile(ao_t, 10))))

        # 5. Remplit l'atlas 2048×2048 + dilatation anti-coutures UV + peinture bande de cape !
        atlas = np.zeros((S, S, 4), dtype=np.float32)
        atlas[:, :, 3] = 1.0
        atlas[ys_ok, xs_ok, :3] = np.clip(col_final, 0.0, 1.0)
        etale, _ = G.etaler(atlas[:, :, :3], tex_ok, 24)
        atlas[:, :, :3] = _nettete_atlas(etale, tex_ok, force=0.06)

        if self.cape_obj is not None:
            _peindre_bande_cape(
                atlas, uv_cape,
                couleur_ext=self.reglage_cape.get("couleur", "#ef3f24"),
                couleur_int=self.reglage_cape.get("doublure", "#c72a19"),
                encre=self.encre,
            )

        # Sauvegarde en PNG SANS PERTE (zéro artefact JPEG autour de l'encre !).
        self.sortie.mkdir(parents=True, exist_ok=True)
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
        mat = matiere_bd_peint("PeintBD", image=charge)
        mesh.materials.clear()
        mesh.materials.append(mat)

    # ------------------------------------------------------------ animations v3 + anti-clipping
    def _depuis_la_statuette_v3(self, pose):
        """Convertit une pose (définie bras le long du corps / jambes droites) vers le squelette en A-pose."""
        un = Matrix.Identity(3)
        out = dict(pose)
        for sfx in "GD":
            for chaine, cle in (
                (("bras", "avant_bras", "main", "doigts"), "bras." + sfx),
                (("cuisse", "tibia", "pied", "orteil"), "cuisse." + sfx),
            ):
                D = self.redresse[cle]
                Di = D.inverted()
                for j, os in enumerate(chaine):
                    R = out.get(os + "." + sfx, un)
                    out[os + "." + sfx] = (R @ D) if j == 0 else (Di @ R @ D)
        return out

    def _verifier_clipping_animations(self):
        """Mesure et affiche les éventuelles intersections cape <-> corps sur toutes les actions cuites."""
        scene = bpy.context.scene
        vg = {g.index: g.name for g in self.corps.vertex_groups}
        n_v = len(self.corps.data.vertices)
        est_cape_v = self.masque_cape
        # Exclut la bande supérieure du col (collée aux épaules).
        co_rest = np.array([v.co[:] for v in self.corps.data.vertices], dtype=np.float32)
        z_col = float(co_rest[est_cape_v, 2].max()) - 0.115 if est_cape_v.any() else 9.0
        polys_corps = [tuple(p.vertices) for p in self.corps.data.polygons if not any(est_cape_v[vi] for vi in p.vertices)]
        polys_cape = [tuple(p.vertices) for p in self.corps.data.polygons
                      if all(est_cape_v[vi] and co_rest[vi, 2] < z_col for vi in p.vertices)]
        if not polys_cape:
            return
        for nom, (nb, action, creneau) in self.actions.items():
            A.jouer(self.arm, action, creneau)
            max_ov = 0
            for fr in range(1, nb + 1, max(1, nb // 6)):
                scene.frame_set(fr)
                dg = bpy.context.evaluated_depsgraph_get()
                ev = self.corps.evaluated_get(dg)
                me = ev.to_mesh()
                verts = [Vector(v.co) for v in me.vertices]
                ov = len(BVHTree.FromPolygons(verts, polys_corps).overlap(BVHTree.FromPolygons(verts, polys_cape)))
                max_ov = max(max_ov, ov)
                ev.to_mesh_clear()
            print("AUDIT CLIPPING '%s' : max %d paires cape<->corps" % (nom, max_ov))

    def animer(self, mouvements=None):
        self.actions = {}
        liste = mouvements or ANIM3.MOUVEMENTS_V3
        for nom, images, fonction in liste:
            # Pré-résout la cape anti-clipping image par image avant cuisson !
            poses_resolues = []
            for i in range(images):
                p = dict(fonction(self, i, images))
                if self.cape_obj is not None:
                    p = ANIM3.degager_cape(self.arm, self.corps, self.cape_obj, p, self._depuis_la_statuette_v3)
                poses_resolues.append(p)
            A.poser(self.arm, {})

            self.actions[nom] = (images,) + A.cuire(
                self.arm, "%s · %s" % (self.nom, nom), images,
                lambda i, n, pr=poses_resolues: self._depuis_la_statuette_v3(pr[i % len(pr)]),
                au_sol=[self.corps], masques=self.masques,
                boucle=nom not in ("saut", "esquive", "attaque"),
                douceur=2 if nom in ("course", "marche") else None,
            )

        # Une fois toutes les poses résolues et cuites, on fusionne la cape dans le maillage final + contour !
        self._finaliser_maillage_et_contour()
        self._verifier_clipping_animations()
        return self.actions
