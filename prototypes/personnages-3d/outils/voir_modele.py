"""Planche de contrôle d'un modèle 3D reçu d'un générateur : face, trois quarts, profil, dos.

    blender -b --python prototypes/personnages-3d/outils/voir_modele.py -- <modele.glb> <planche.png> [couleur|argile]

« couleur » montre la peinture du modèle sans lumière, « argile » sa forme seule. Le modèle est mis debout,
pieds au sol, à 1,7 m, et ses mesures sont écrites dans la console.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

modele, sortie = sys.argv[sys.argv.index("--") + 1:][:2]
modele, sortie = os.path.abspath(modele), os.path.abspath(sortie)
mode = (sys.argv[sys.argv.index("--") + 1:] + ["", "", "argile"])[2] or "argile"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=modele)
mailles = [o for o in bpy.context.scene.objects if o.type == "MESH"]
coins = [o.matrix_world @ Vector(c) for o in mailles for c in o.bound_box]
mini = Vector([min(c[i] for c in coins) for i in range(3)])
maxi = Vector([max(c[i] for c in coins) for i in range(3)])
print("MAILLES", [(o.name, len(o.data.vertices), len(o.data.polygons), len(o.data.materials)) for o in mailles])
print("BOITE", [round(v, 3) for v in mini], [round(v, 3) for v in maxi])
echelle = 1.7 / (maxi.z - mini.z)
racine = bpy.data.objects.new("racine", None)
bpy.context.scene.collection.objects.link(racine)
for o in bpy.context.scene.objects:
    if o.parent is None and o is not racine:
        o.parent = racine
racine.scale = (echelle,) * 3
racine.location = Vector((-(mini.x + maxi.x) / 2, -(mini.y + maxi.y) / 2, -mini.z)) * echelle

scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "FLAT" if mode == "couleur" else "MATCAP"
scene.display.shading.color_type = "TEXTURE" if mode == "couleur" else "SINGLE"
if mode != "couleur":
    scene.display.shading.single_color = (0.82, 0.78, 0.72)
    scene.display.shading.show_cavity = True
scene.display.render_aa = "8"
scene.render.film_transparent = False
scene.world = bpy.data.worlds.new("fond")
scene.world.color = (0.93, 0.9, 0.82)
scene.view_settings.view_transform = "Standard"
scene.render.resolution_x, scene.render.resolution_y = 460, 640
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = 2.0
scene.collection.objects.link(cam)
scene.camera = cam
vues = []
for k, angle in enumerate((0, 40, 90, 180)):
    a = math.radians(angle)
    cam.location = (12 * math.sin(a), -12 * math.cos(a), 0.86)
    cam.rotation_euler = (math.pi / 2, 0, a)
    scene.render.filepath = sortie + ".%d.png" % k
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(scene.render.filepath)
    px = np.empty(460 * 640 * 4, np.float32)
    img.pixels.foreach_get(px)
    vues.append(px.reshape(640, 460, 4))
planche = np.concatenate(vues, axis=1)
out = bpy.data.images.new("planche", 460 * len(vues), 640, alpha=False)
out.pixels.foreach_set(planche.ravel())
out.filepath_raw = sortie
out.file_format = "PNG"
out.save()
for k in range(len(vues)):
    os.remove(sortie + ".%d.png" % k)
print("TERMINE", sortie)
