"""Atelier des personnages 3D d'English Quest.

Formes paramétriques, matières en aplats avec ombre tranchée, contour encré,
squelette, poses et rendus. Chaque personnage est un script qui appelle ces
outils. Blender 5.3, lancé sans interface.
"""
import math
import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion


# ---------------------------------------------------------------- utilitaires

def lin(hexa):
    """Couleur #RRGGBB de l'écran vers la valeur linéaire attendue par Blender."""
    h = hexa.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def srgb(hexa):
    h = hexa.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rx(d):
    return Matrix.Rotation(math.radians(d), 3, "X")


def ry(d):
    return Matrix.Rotation(math.radians(d), 3, "Y")


def rz(d):
    return Matrix.Rotation(math.radians(d), 3, "Z")


def lisse(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def catmull(P, n):
    """Rééchantillonne une suite de points (ou de rayons) par une courbe douce."""
    m = len(P)
    out = []
    for i in range(n):
        u = i / (n - 1) * (m - 1)
        k = min(int(u), m - 2)
        f = u - k
        p0, p1, p2, p3 = P[max(k - 1, 0)], P[k], P[k + 1], P[min(k + 2, m - 1)]
        out.append(0.5 * ((2 * p1) + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f
                          + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3))
    return out


def periodique(valeurs, p):
    """Courbe bouclée passant par des clés régulièrement espacées sur un cycle."""
    n = len(valeurs)
    u = (p % 1.0) * n
    k = int(u) % n
    f = u - int(u)
    p0, p1, p2, p3 = valeurs[(k - 1) % n], valeurs[k], valeurs[(k + 1) % n], valeurs[(k + 2) % n]
    return 0.5 * ((2 * p1) + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f
                  + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)


# ------------------------------------------------------------------- matières

# Vers la lumière, dans le repère de la caméra : x à droite, y en haut, z vers le fond.
LUMIERE = Vector((-0.46, 0.50, -0.73)).normalized()


def _calcul(nt, operation, *entrees, borne=False):
    """Nœud de calcul : chaque entrée est un nombre ou la sortie d'un autre nœud."""
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = operation
    n.use_clamp = borne
    for i, e in enumerate(entrees):
        if isinstance(e, (int, float)):
            n.inputs[i].default_value = e
        else:
            nt.links.new(e, n.inputs[i])
    return n.outputs[0]


# Lumière d'appoint rasante, venue de la droite : elle dessine un liseré clair au bord des volumes.
APPOINT = Vector((0.93, 0.16, 0.33)).normalized()


def matiere_aplat(nom, couleur=None, image=None, ombre=(0.58, 0.60, 0.76), seuil=0.10, trame=0.16, pas=0.014,
                  reflet=0.0, lisere=0.82, teinte_lisere=(1.0, 0.94, 0.78)):
    """Aplat de bande dessinée : la couleur, son ombre froide, et entre les deux une
    trame de points comme sur les dessins du site.

    `trame` : largeur de la zone tramée (0 : bord net). `pas` : écart des points, en mètres.
    `reflet` : part de blanc ajoutée sur la zone la plus éclairée (0 : aucun).
    `lisere` : seuil du liseré clair sur le bord droit des volumes (1 : aucun, 0,8 : large).
    """
    mat = bpy.data.materials.new(nom)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    sortie = nt.nodes.new("ShaderNodeOutputMaterial")
    emission = nt.nodes.new("ShaderNodeEmission")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    vers_camera = nt.nodes.new("ShaderNodeVectorTransform")
    vers_camera.vector_type = "NORMAL"
    vers_camera.convert_from = "WORLD"
    vers_camera.convert_to = "CAMERA"
    produit = nt.nodes.new("ShaderNodeVectorMath")
    produit.operation = "DOT_PRODUCT"
    produit.inputs[1].default_value = LUMIERE
    nt.links.new(geo.outputs["Normal"], vers_camera.inputs["Vector"])
    nt.links.new(vers_camera.outputs[0], produit.inputs[0])
    eclairage = _calcul(nt, "MULTIPLY_ADD", produit.outputs["Value"], 0.5, 0.5)
    bord = seuil * 0.5 + 0.5
    if trame > 0:
        # Le rayon des points grandit vers l'ombre jusqu'à la remplir.
        clair = _calcul(nt, "DIVIDE", _calcul(nt, "SUBTRACT", eclairage, bord - trame / 2), trame, borne=True)
        rayon = _calcul(nt, "MULTIPLY", _calcul(nt, "SUBTRACT", 1.0, clair), 0.75)
        place = nt.nodes.new("ShaderNodeVectorTransform")
        place.vector_type = "POINT"
        place.convert_from = "WORLD"
        place.convert_to = "CAMERA"
        nt.links.new(geo.outputs["Position"], place.inputs["Vector"])
        axes = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(place.outputs[0], axes.inputs[0])
        x, y = axes.outputs[0], axes.outputs[1]
        u = _calcul(nt, "SUBTRACT", _calcul(nt, "FRACT", _calcul(nt, "DIVIDE", _calcul(nt, "ADD", x, y), pas)), 0.5)
        v = _calcul(nt, "SUBTRACT", _calcul(nt, "FRACT", _calcul(nt, "DIVIDE", _calcul(nt, "SUBTRACT", x, y), pas)), 0.5)
        ecart = _calcul(nt, "ADD", _calcul(nt, "MULTIPLY", u, u), _calcul(nt, "MULTIPLY", v, v))
        dans_l_ombre = _calcul(nt, "LESS_THAN", ecart, _calcul(nt, "MULTIPLY", rayon, rayon))
    else:
        dans_l_ombre = _calcul(nt, "LESS_THAN", eclairage, bord)
    rampe = nt.nodes.new("ShaderNodeValToRGB")
    rampe.color_ramp.interpolation = "CONSTANT"
    rampe.color_ramp.elements[0].position = 0.0
    rampe.color_ramp.elements[0].color = (1, 1, 1, 1)
    rampe.color_ramp.elements[1].position = 0.5
    rampe.color_ramp.elements[1].color = (*ombre, 1)
    nt.links.new(dans_l_ombre, rampe.inputs[0])
    teinte = nt.nodes.new("ShaderNodeVectorMath")
    teinte.operation = "MULTIPLY"
    nt.links.new(rampe.outputs["Color"], teinte.inputs[1])
    if image is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = image
        tex.interpolation = "Cubic"
        nt.links.new(tex.outputs["Color"], teinte.inputs[0])
        mat["image"] = image.name
    else:
        rgb = nt.nodes.new("ShaderNodeRGB")
        rgb.outputs[0].default_value = (*lin(couleur), 1)
        nt.links.new(rgb.outputs[0], teinte.inputs[0])
    resultat = teinte.outputs[0]
    if reflet > 0:
        part = _calcul(nt, "MULTIPLY", _calcul(nt, "GREATER_THAN", eclairage, 0.955), reflet)
        reste = nt.nodes.new("ShaderNodeVectorMath")
        reste.operation = "SCALE"
        nt.links.new(resultat, reste.inputs[0])
        nt.links.new(_calcul(nt, "SUBTRACT", 1.0, part), reste.inputs["Scale"])
        blanc = nt.nodes.new("ShaderNodeCombineXYZ")
        for i in range(3):
            nt.links.new(part, blanc.inputs[i])
        somme = nt.nodes.new("ShaderNodeVectorMath")
        somme.operation = "ADD"
        nt.links.new(reste.outputs[0], somme.inputs[0])
        nt.links.new(blanc.outputs[0], somme.inputs[1])
        resultat = somme.outputs[0]
    if lisere < 1:
        rasant = nt.nodes.new("ShaderNodeVectorMath")
        rasant.operation = "DOT_PRODUCT"
        rasant.inputs[1].default_value = APPOINT
        nt.links.new(vers_camera.outputs[0], rasant.inputs[0])
        bord_clair = _calcul(nt, "GREATER_THAN", rasant.outputs["Value"], lisere)
        choix = nt.nodes.new("ShaderNodeValToRGB")
        choix.color_ramp.interpolation = "CONSTANT"
        choix.color_ramp.elements[0].position = 0.0
        choix.color_ramp.elements[0].color = (0, 0, 0, 1)
        choix.color_ramp.elements[1].position = 0.5
        choix.color_ramp.elements[1].color = (1, 1, 1, 1)
        nt.links.new(bord_clair, choix.inputs[0])
        garde = nt.nodes.new("ShaderNodeVectorMath")
        garde.operation = "SCALE"
        nt.links.new(resultat, garde.inputs[0])
        nt.links.new(_calcul(nt, "SUBTRACT", 1.0, _calcul(nt, "MULTIPLY", bord_clair, 0.82)), garde.inputs["Scale"])
        ajout = nt.nodes.new("ShaderNodeVectorMath")
        ajout.operation = "SCALE"
        ajout.inputs[0].default_value = tuple(x ** 2.2 for x in teinte_lisere)
        nt.links.new(_calcul(nt, "MULTIPLY", bord_clair, 0.82), ajout.inputs["Scale"])
        total = nt.nodes.new("ShaderNodeVectorMath")
        total.operation = "ADD"
        nt.links.new(garde.outputs[0], total.inputs[0])
        nt.links.new(ajout.outputs[0], total.inputs[1])
        resultat = total.outputs[0]
    nt.links.new(resultat, emission.inputs["Color"])
    nt.links.new(emission.outputs[0], sortie.inputs["Surface"])
    mat["couleur"] = couleur or ""
    return mat


def matiere_trait(couleur="#17131f"):
    """Encre du contour : on ne voit que l'intérieur de la coque agrandie."""
    mat = bpy.data.materials.new("Trait")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    sortie = nt.nodes.new("ShaderNodeOutputMaterial")
    emission = nt.nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*lin(couleur), 1)
    transparent = nt.nodes.new("ShaderNodeBsdfTransparent")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    melange = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], melange.inputs[0])
    nt.links.new(emission.outputs[0], melange.inputs[1])
    nt.links.new(transparent.outputs[0], melange.inputs[2])
    nt.links.new(melange.outputs[0], sortie.inputs["Surface"])
    mat.use_backface_culling = True
    mat["couleur"] = couleur
    return mat


# ------------------------------------------------------------------ sculpture

class Sculpteur:
    """Assemble un personnage dans un seul maillage, pièce par pièce.

    Chaque pièce reçoit sa matière, l'os (ou le mélange d'os) qui la porte et
    l'épaisseur de son contour encré.
    """

    def __init__(self):
        self.bm = bmesh.new()
        self.poids = self.bm.verts.layers.deform.verify()
        self.trait = self.bm.verts.layers.float.new("trait")
        self.uv = self.bm.loops.layers.uv.new("UVMap")
        self.matieres = []
        self.os = []

    def _mat(self, nom):
        if nom not in self.matieres:
            self.matieres.append(nom)
        return self.matieres.index(nom)

    def _groupe(self, nom):
        if nom not in self.os:
            self.os.append(nom)
        return self.os.index(nom)

    def _finir(self, verts, faces, mat, os, trait, lisser=True):
        verts = [v for v in verts if v.is_valid]
        faces = [f for f in faces if f.is_valid]
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        m = self._mat(mat)
        for f in faces:
            f.material_index = m
            f.smooth = lisser
        for v in verts:
            v[self.trait] = trait
            w = os(v.co) if callable(os) else {os: 1.0}
            total = sum(w.values()) or 1.0
            for nom, val in w.items():
                if val > 1e-4:
                    v[self.poids][self._groupe(nom)] = val / total
        return verts, faces

    def tube(self, pts, rayons, mat, os, seg=16, debut="rond", fin="rond", avant=(0, -1, 0),
             trait=0.010, lissage=0, ferme=False, calotte=4):
        """Volume de révolution le long d'une ligne, à section ronde ou ovale."""
        P = [Vector(p) for p in pts]
        R = [Vector((r, r)) if isinstance(r, (int, float)) else Vector(r) for r in rayons]
        if lissage and not ferme:
            P = catmull(P, lissage)
            R = catmull(R, lissage)
        n = len(P)
        T = []
        for i in range(n):
            if ferme:
                a, b = P[(i - 1) % n], P[(i + 1) % n]
            else:
                a, b = P[max(i - 1, 0)], P[min(i + 1, n - 1)]
            T.append((b - a).normalized())
        N = Vector(avant)
        N = N - T[0] * N.dot(T[0])
        if N.length < 1e-5:
            N = Vector((1, 0, 0))
            N = N - T[0] * N.dot(T[0])
        N.normalize()
        anneaux = []
        for i in range(n):
            N = (N - T[i] * N.dot(T[i])).normalized()
            anneaux.append((P[i], T[i], N.copy(), R[i].x, R[i].y))
        suite = []
        pole0 = pole1 = None
        if not ferme:
            c, t, nn, a, b = anneaux[0]
            if debut == "rond":
                r = (a + b) / 2
                for k in range(calotte - 1, 0, -1):
                    ang = math.pi / 2 * k / calotte
                    suite.append((c - t * r * math.sin(ang), t, nn, a * math.cos(ang), b * math.cos(ang)))
                pole0 = c - t * r
            elif debut == "plat":
                pole0 = c.copy()
        suite += anneaux
        if not ferme:
            c, t, nn, a, b = anneaux[-1]
            if fin == "rond":
                r = (a + b) / 2
                for k in range(1, calotte):
                    ang = math.pi / 2 * k / calotte
                    suite.append((c + t * r * math.sin(ang), t, nn, a * math.cos(ang), b * math.cos(ang)))
                pole1 = c + t * r
            elif fin == "plat":
                pole1 = c.copy()
        bm = self.bm
        rangs = []
        for c, t, nn, a, b in suite:
            lat = t.cross(nn)
            rang = []
            for j in range(seg):
                th = 2 * math.pi * j / seg
                rang.append(bm.verts.new(c + lat * (a * math.cos(th)) + nn * (b * math.sin(th))))
            rangs.append(rang)
        faces = []
        paires = list(zip(rangs[:-1], rangs[1:]))
        if ferme:
            paires.append((rangs[-1], rangs[0]))
        for r0, r1 in paires:
            for j in range(seg):
                k = (j + 1) % seg
                faces.append(bm.faces.new([r0[j], r0[k], r1[k], r1[j]]))
        verts = [v for rang in rangs for v in rang]
        for pole, rang in ((pole0, rangs[0]), (pole1, rangs[-1])):
            if pole is None:
                continue
            pv = bm.verts.new(pole)
            verts.append(pv)
            for j in range(seg):
                faces.append(bm.faces.new([pv, rang[j], rang[(j + 1) % seg]]))
        return self._finir(verts, faces, mat, os, trait)

    def anneau(self, centre, axe, rayon, section, mat, os, trait=0.007, seg=10, tours=20):
        """Bourrelet autour d'un membre : revers de gant, de botte, bracelet, col.

        `rayon` : un nombre, ou (largeur, profondeur) pour un anneau ovale.
        """
        axe = Vector(axe).normalized()
        u = axe.cross(Vector((0, 1, 0)))
        if u.length < 1e-4:
            u = axe.cross(Vector((1, 0, 0)))
        u.normalize()
        v = axe.cross(u)
        ra, rb = (rayon, rayon) if isinstance(rayon, (int, float)) else rayon
        pts = [Vector(centre) + u * (ra * math.cos(a)) + v * (rb * math.sin(a))
               for a in (2 * math.pi * k / tours for k in range(tours))]
        return self.tube(pts, [section] * tours, mat, os, seg=seg, ferme=True, avant=axe, trait=trait)

    def boule(self, centre, rayons, mat, os, u=20, v=12, trait=0.010, rot=None, deforme=None,
              uv=False, garder=None):
        """Sphère étirée. `deforme` agit sur la sphère unité, `garder` en retire des faces."""
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=u, v_segments=v, radius=1.0)
        verts = res["verts"]
        unite = {vv: vv.co.copy() for vv in verts}
        faces = list({f for vv in verts for f in vv.link_faces})
        if uv:
            for f in faces:
                us, vs = [], []
                for loop in f.loops:
                    p = unite[loop.vert]
                    us.append(None if abs(p.x) < 1e-6 and abs(p.y) < 1e-6
                              else 0.5 + math.atan2(p.x, -p.y) / (2 * math.pi))
                    vs.append(0.5 + math.asin(max(-1, min(1, p.z))) / math.pi)
                connus = [x for x in us if x is not None]
                if max(connus) - min(connus) > 0.5:
                    us = [x + 1 if (x is not None and x < 0.5) else x for x in us]
                    connus = [x for x in us if x is not None]
                moyenne = sum(connus) / len(connus)
                for loop, uu, vv2 in zip(f.loops, us, vs):
                    loop[self.uv].uv = (moyenne if uu is None else uu, vv2)
        if garder:
            retirer = []
            for f in faces:
                c = Vector((0, 0, 0))
                for vv in f.verts:
                    c += unite[vv]
                if not garder(c / len(f.verts)):
                    retirer.append(f)
            bmesh.ops.delete(self.bm, geom=retirer, context="FACES")
            verts = [vv for vv in verts if vv.is_valid]
            faces = [f for f in faces if f.is_valid]
        rayons = Vector(rayons)
        centre = Vector(centre)
        for vv in verts:
            p = unite[vv]
            q = deforme(p.copy()) if deforme else p
            q = Vector((q.x * rayons.x, q.y * rayons.y, q.z * rayons.z))
            if rot is not None:
                q = rot @ q
            vv.co = centre + q
        return self._finir(verts, faces, mat, os, trait)

    def boite(self, centre, demi, mat, os, arrondi=4.0, coupes=3, rot=None, trait=0.010):
        """Boîte aux arêtes arrondies. `arrondi` élevé : arêtes plus franches."""
        bm = self.bm
        n = coupes + 1
        cache = {}

        def sommet(p):
            cle = tuple(round(x, 5) for x in p)
            if cle not in cache:
                cache[cle] = bm.verts.new(p)
            return cache[cle]

        faces = []
        for axe in range(3):
            for signe in (-1, 1):
                for i in range(n):
                    for j in range(n):
                        quad = []
                        for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                            p = [0.0, 0.0, 0.0]
                            p[axe] = signe
                            p[(axe + 1) % 3] = -1 + 2 * a / n
                            p[(axe + 2) % 3] = -1 + 2 * b / n
                            quad.append(sommet(p))
                        faces.append(bm.faces.new(quad))
        verts = list(cache.values())
        demi = Vector(demi)
        centre = Vector(centre)
        k = arrondi
        for vv in verts:
            p = vv.co
            norme = (abs(p.x) ** k + abs(p.y) ** k + abs(p.z) ** k) ** (1 / k)
            q = p / norme
            q = Vector((q.x * demi.x, q.y * demi.y, q.z * demi.z))
            if rot is not None:
                q = rot @ q
            vv.co = centre + q
        return self._finir(verts, faces, mat, os, trait)

    def plaque(self, origine, axe_u, axe_v, contour, epaisseur, mat, os, trait=0.008):
        """Pièce plate découpée selon un contour, pour un emblème ou une boucle."""
        u = Vector(axe_u).normalized()
        v = Vector(axe_v).normalized()
        n = u.cross(v)
        o = Vector(origine)
        bm = self.bm
        devant = [bm.verts.new(o + u * x + v * y + n * (epaisseur / 2)) for x, y in contour]
        derriere = [bm.verts.new(o + u * x + v * y - n * (epaisseur / 2)) for x, y in contour]
        faces = [bm.faces.new(devant), bm.faces.new(list(reversed(derriere)))]
        m = len(contour)
        for i in range(m):
            j = (i + 1) % m
            faces.append(bm.faces.new([devant[i], derriere[i], derriere[j], devant[j]]))
        return self._finir(devant + derriere, faces, mat, os, trait, lisser=False)

    def etoffe(self, surface, nu, nv, epaisseur, mat, os, trait=0.009):
        """Tissu avec une épaisseur. `surface(s, t)` rend un point, s de -1 à 1, t de 0 à 1."""
        bm = self.bm
        pos = [[surface(-1 + 2 * i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]
        dessus, dessous = [], []
        for j in range(nv + 1):
            ra, rb = [], []
            for i in range(nu + 1):
                du = pos[j][min(i + 1, nu)] - pos[j][max(i - 1, 0)]
                dv = pos[min(j + 1, nv)][i] - pos[max(j - 1, 0)][i]
                nrm = du.cross(dv).normalized()
                ra.append(bm.verts.new(pos[j][i] + nrm * (epaisseur / 2)))
                rb.append(bm.verts.new(pos[j][i] - nrm * (epaisseur / 2)))
            dessus.append(ra)
            dessous.append(rb)
        faces = []
        for j in range(nv):
            for i in range(nu):
                faces.append(bm.faces.new([dessus[j][i], dessus[j][i + 1], dessus[j + 1][i + 1], dessus[j + 1][i]]))
                faces.append(bm.faces.new([dessous[j][i], dessous[j + 1][i], dessous[j + 1][i + 1], dessous[j][i + 1]]))
        bord = ([(j, 0) for j in range(nv)] + [(nv, i) for i in range(nu)]
                + [(j, nu) for j in range(nv, 0, -1)] + [(0, i) for i in range(nu, 0, -1)])
        for a in range(len(bord)):
            j0, i0 = bord[a]
            j1, i1 = bord[(a + 1) % len(bord)]
            faces.append(bm.faces.new([dessus[j0][i0], dessus[j1][i1], dessous[j1][i1], dessous[j0][i0]]))
        verts = [v for rang in dessus + dessous for v in rang]
        return self._finir(verts, faces, mat, os, trait)

    def objet(self, nom, materiaux):
        mesh = bpy.data.meshes.new(nom)
        self.bm.normal_update()
        self.bm.to_mesh(mesh)
        obj = bpy.data.objects.new(nom, mesh)
        bpy.context.scene.collection.objects.link(obj)
        for m in self.matieres:
            mesh.materials.append(materiaux[m])
        for g in self.os:
            obj.vertex_groups.new(name=g)
        return obj


def poids_chaine(points, noms, fondu=0.5):
    """Rend la fonction de poids d'une pièce souple portée par une chaîne d'os.

    `points` : les articulations de la chaîne (une de plus que d'os). Chaque sommet
    suit l'os dont il est le plus proche le long de la chaîne, avec un fondu aux jointures.
    """
    P = [Vector(p) for p in points]
    longueurs = [(P[i + 1] - P[i]).length for i in range(len(P) - 1)]

    def poids(co):
        meilleur, abscisse = 1e9, 0.0
        for i in range(len(P) - 1):
            d = P[i + 1] - P[i]
            f = min(1.0, max(0.0, (co - P[i]).dot(d) / max(d.length_squared, 1e-9)))
            ecart = (co - (P[i] + d * f)).length
            if ecart < meilleur:
                meilleur, abscisse = ecart, i + f
        u = abscisse - 0.5
        i0 = math.floor(u)
        f = u - i0
        f = lisse(0.5 - fondu / 2, 0.5 + fondu / 2, f)
        w = {}
        for i, val in ((i0, 1 - f), (i0 + 1, f)):
            nom = noms[min(len(noms) - 1, max(0, i))]
            w[nom] = w.get(nom, 0.0) + val
        return w
    return poids


def contour(obj, mat_trait, facteur=1.0):
    """Coque agrandie et retournée : elle dessine le trait d'encre autour des volumes."""
    mesh = obj.data.copy()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    tr = bm.verts.layers.float["trait"]
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * (v[tr] * facteur)
    bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    for f in bm.faces:
        f.material_index = 0
        f.smooth = True
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.clear()
    mesh.materials.append(mat_trait)
    coque = bpy.data.objects.new(obj.name + " · trait", mesh)
    bpy.context.scene.collection.objects.link(coque)
    for g in obj.vertex_groups:
        coque.vertex_groups.new(name=g.name)
    return coque


# ------------------------------------------------------------------ squelette

def squelette(nom, os_definis):
    """os_definis : liste de (nom, tête, queue, parent)."""
    arm = bpy.data.armatures.new(nom)
    obj = bpy.data.objects.new(nom, arm)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="EDIT")
    for n, tete, queue, parent in os_definis:
        eb = arm.edit_bones.new(n)
        eb.head = tete
        eb.tail = queue
        if parent:
            eb.parent = arm.edit_bones[parent]
        eb.use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in obj.pose.bones:
        pb.rotation_mode = "QUATERNION"
    return obj


def attacher(obj, arm):
    obj.parent = arm
    mod = obj.modifiers.new("Squelette", "ARMATURE")
    mod.object = arm


def poser(arm, pose):
    """pose : {os: rotation 3x3 exprimée dans les axes du personnage, 'os:loc': déplacement}."""
    for pb in arm.pose.bones:
        B = pb.bone.matrix_local.to_3x3()
        R = pose.get(pb.name)
        pb.rotation_quaternion = (B.inverted() @ R @ B).to_quaternion() if R is not None else Quaternion()
        loc = pose.get(pb.name + ":loc")
        pb.location = B.inverted() @ Vector(loc) if loc is not None else Vector((0, 0, 0))


def melanger(a, b, f):
    """Pose intermédiaire entre deux poses."""
    out = {}
    for cle in set(a) | set(b):
        if cle.endswith(":loc"):
            va = Vector(a.get(cle, (0, 0, 0)))
            vb = Vector(b.get(cle, (0, 0, 0)))
            out[cle] = va.lerp(vb, f)
        else:
            qa = a[cle].to_quaternion() if cle in a else Quaternion()
            qb = b[cle].to_quaternion() if cle in b else Quaternion()
            out[cle] = qa.slerp(qb, f).to_matrix()
    return out


def point_bas(objets, masques=None):
    """Hauteur du point le plus bas des maillages une fois posés.

    `masques` : {nom de l'objet: sommets à prendre en compte}, pour ignorer une cape.
    """
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    bas = 1e9
    for o in objets:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        co = np.empty(len(me.vertices) * 3, dtype=np.float32)
        me.vertices.foreach_get("co", co)
        z = co.reshape(-1, 3)
        mw = np.array(ev.matrix_world)
        zs = z @ mw[2, :3] + mw[2, 3]
        if masques and o.name in masques:
            zs = zs[masques[o.name]]
        bas = min(bas, float(zs.min()))
        ev.to_mesh_clear()
    return bas


def cuire(arm, nom, images, pose_de, au_sol=None, masques=None, racine="racine", boucle=False, douceur=None):
    """Enregistre un mouvement image par image. `pose_de(i, images)` rend une pose.

    `au_sol` : maillages à poser sur le sol à chaque image (la pose peut encore
    ajouter une hauteur de vol sous la clé 'vol').
    `boucle` : ajoute une dernière clé identique à la première, pour qu'un moteur
    de jeu reboucle sans à-coup.
    `douceur` : pour un mouvement bouclé, nombre d'ondes gardées dans la hauteur du corps au fil du cycle
    (2 pour une course : une montée par foulée). Le contact au sol, mesuré image par image, saute d'un
    appui à l'autre et le petit vol entre deux foulées ne dure qu'une image ou deux : sans cela le corps
    tressaute. Les pieds ne s'enfoncent jamais de plus de 4 mm. None : hauteurs laissées telles quelles.
    """
    arm.animation_data_create()
    action = bpy.data.actions.new(nom)
    arm.animation_data.action = action
    poses, appuis, vols = [], [], []
    for i in range(images):
        pose = dict(pose_de(i, images))
        vols.append(pose.pop("vol", 0.0))
        pose[racine + ":loc"] = Vector(pose.get(racine + ":loc", (0, 0, 0)))
        appui = 0.0
        if au_sol:
            poser(arm, pose)
            appui = -point_bas(au_sol, masques)
        poses.append(pose)
        appuis.append(appui)
    hauteurs = np.array(appuis) + np.array(vols)
    if douceur is not None and au_sol and images >= 8:
        ondes = np.fft.rfft(hauteurs)
        ondes[douceur + 1:] = 0
        lisses = np.fft.irfft(ondes, n=images)
        hauteurs = lisses + max(0.0, float((np.array(appuis) - lisses).max()) - 0.004)
    for i in range(images + (1 if boucle else 0)):
        pose = dict(poses[i % images])
        if au_sol:
            pose[racine + ":loc"] = pose[racine + ":loc"] + Vector((0, 0, float(hauteurs[i % images])))
        poser(arm, pose)
        for pb in arm.pose.bones:
            pb.keyframe_insert("rotation_quaternion", frame=i + 1, group=pb.name)
            pb.keyframe_insert("location", frame=i + 1, group=pb.name)
    creneau = arm.animation_data.action_slot
    arm.animation_data.action = None
    poser(arm, {})
    return action, creneau


def jouer(arm, action, creneau):
    arm.animation_data.action = action
    if creneau is not None:
        arm.animation_data.action_slot = creneau


# ---------------------------------------------------------------------- rendu

def studio(moteur="EEVEE", echantillons=32):
    scene = bpy.context.scene
    if moteur == "EEVEE":
        try:
            scene.render.engine = "BLENDER_EEVEE"
        except TypeError:
            scene.render.engine = "BLENDER_EEVEE_NEXT"
        scene.eevee.taa_render_samples = echantillons
    else:
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = echantillons
        scene.cycles.use_denoising = False
        scene.cycles.max_bounces = 0
        scene.cycles.transparent_max_bounces = 16
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_percentage = 100
    cam_data = bpy.data.cameras.new("Vue")
    cam = bpy.data.objects.new("Vue", cam_data)
    scene.collection.objects.link(cam)
    cam_data.type = "ORTHO"
    scene.camera = cam
    return cam


def viser(cam, angle, centre, champ, taille, elevation=4.0, distance=12.0):
    """angle 0 : de face. 90 : de profil, le personnage regardant vers la droite."""
    scene = bpy.context.scene
    a = math.radians(angle)
    e = math.radians(elevation)
    centre = Vector(centre)
    pos = centre + Vector((-distance * math.sin(a) * math.cos(e), -distance * math.cos(a) * math.cos(e),
                           distance * math.sin(e)))
    cam.location = pos
    cam.rotation_euler = (centre - pos).to_track_quat("-Z", "Y").to_euler()
    cam.data.ortho_scale = champ
    cam.data.clip_end = 60
    scene.render.resolution_x, scene.render.resolution_y = taille


def rendre(chemin):
    scene = bpy.context.scene
    scene.render.filepath = str(chemin)
    bpy.ops.render.render(write_still=True)


def planche(chemins, colonnes, sortie, fond="#f6efe0"):
    """Assemble des rendus en une planche, sur fond papier ou transparente (fond=None)."""
    images = []
    for c in chemins:
        img = bpy.data.images.load(str(c), check_existing=False)
        w, h = img.size
        px = np.empty(w * h * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        images.append(px.reshape(h, w, 4))
        bpy.data.images.remove(img)
    h, w = images[0].shape[:2]
    lignes = math.ceil(len(images) / colonnes)
    toile = np.zeros((lignes * h, colonnes * w, 4), dtype=np.float32)
    if fond:
        bg = np.array(srgb(fond), dtype=np.float32)
        toile[..., :3] = bg
        toile[..., 3] = 1
    for k, im in enumerate(images):
        r, c = divmod(k, colonnes)
        y0 = (lignes - 1 - r) * h
        if fond:
            a = im[..., 3:4]
            toile[y0:y0 + h, c * w:(c + 1) * w, :3] = im[..., :3] * a + bg * (1 - a)
        else:
            toile[y0:y0 + h, c * w:(c + 1) * w] = im
    out = bpy.data.images.new("planche", colonnes * w, lignes * h, alpha=not fond)
    out.pixels.foreach_set(toile.ravel())
    out.filepath_raw = str(sortie)
    out.file_format = "PNG"
    out.save()
    bpy.data.images.remove(out)


# ------------------------------------------------------- peinture des visages

class Toile:
    """Petite toile pour peindre un visage : coordonnées en degrés sur la tête.

    lon 0 = milieu du visage, positif vers la gauche du personnage. lat 0 = mi-hauteur.
    """

    def __init__(self, largeur=2048, hauteur=1024, fond="#f6c7a0"):
        self.w, self.h = largeur, hauteur
        lon = (np.arange(largeur) + 0.5) / largeur * 360 - 180
        lat = (np.arange(hauteur) + 0.5) / hauteur * 180 - 90
        self.X, self.Y = np.meshgrid(lon, lat)
        self.px = np.empty((hauteur, largeur, 3), dtype=np.float32)
        self.px[:] = np.array(srgb(fond), dtype=np.float32)
        self.aa = 360 / largeur * 1.2

    def ellipse(self, cx, cy, rx_, ry_, angle=0.0):
        x, y = self.X - cx, self.Y - cy
        if angle:
            c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
            x, y = x * c + y * s, -x * s + y * c
        return (np.sqrt((x / rx_) ** 2 + (y / ry_) ** 2) - 1) * min(rx_, ry_)

    def capsule(self, p0, p1, r):
        ax, ay = p0
        bx, by = p1
        dx, dy = bx - ax, by - ay
        t = np.clip(((self.X - ax) * dx + (self.Y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        return np.hypot(self.X - (ax + t * dx), self.Y - (ay + t * dy)) - r

    @staticmethod
    def union(a, b, k=0.0):
        if not k:
            return np.minimum(a, b)
        h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
        return b * (1 - h) + a * h - k * h * (1 - h)

    def remplir(self, d, couleur, alpha=1.0, flou=None):
        aa = flou or self.aa
        c = np.clip(0.5 - d / aa, 0, 1)[..., None] * alpha
        self.px = self.px * (1 - c) + np.array(srgb(couleur), dtype=np.float32) * c

    def tracer(self, d, largeur, couleur, alpha=1.0):
        self.remplir(np.abs(d) - largeur / 2, couleur, alpha)

    def image(self, nom, chemin):
        img = bpy.data.images.new(nom, self.w, self.h, alpha=False)
        rgba = np.concatenate([self.px, np.ones((self.h, self.w, 1), dtype=np.float32)], axis=2)
        img.pixels.foreach_set(rgba.astype(np.float32).ravel())
        img.filepath_raw = str(chemin)
        img.file_format = "PNG"
        img.save()
        bpy.data.images.remove(img)
        charge = bpy.data.images.load(str(chemin))
        charge.name = nom
        return charge


# --------------------------------------------------------------------- export

def exporter_glb(chemin, arm, corps, coque, actions, image_visage=None):
    """Exporte le personnage animé. Les matières du rendu sont remplacées par des
    couleurs simples que le navigateur sait lire ; le jeu y applique son propre aplat."""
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
        bsdf.inputs["Roughness"].default_value = 0.9
        if image is not None:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = image
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = (*lin(couleur), 1)
        mat.use_backface_culling = culling
        return mat

    for i, m in enumerate(list(corps.data.materials)):
        if m.get("couleur"):
            corps.data.materials[i] = simple(m.name + " · jeu", couleur=m["couleur"])
        else:
            corps.data.materials[i] = simple(m.name + " · jeu", image=bpy.data.images.get(m.get("image", "")) or image_visage)
    coque.data.materials[0] = simple("Trait · jeu", couleur=coque.data.materials[0].get("couleur") or "#17131f", culling=True)
    arm.animation_data.action = None
    for nom, (images, action, creneau) in actions.items():
        piste = arm.animation_data.nla_tracks.new()
        piste.name = nom
        bande = piste.strips.new(nom, 1, action)
        if creneau is not None:
            bande.action_slot = creneau
    poser(arm, {})
    for o in bpy.context.scene.objects:
        o.select_set(o in (arm, corps, coque))
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(filepath=str(chemin), export_format="GLB", use_selection=True,
                              export_animations=True, export_animation_mode="NLA_TRACKS",
                              export_anim_slide_to_zero=True, export_extras=False,
                              export_image_format="AUTO", export_yup=True)
