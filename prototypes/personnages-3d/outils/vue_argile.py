"""Rend une statuette générée en gris, sans perspective, sous l'angle voulu : la base à faire colorier.

    blender -b --python prototypes/personnages-3d/outils/vue_argile.py -- <modele.glb> <sortie.png> <angle> [hauteur]

angle : 0 de face, 180 de dos, 90 profil droit du personnage, -90 profil gauche. L'image fait 1024 × 1536 ;
le personnage tient entre 6 % et 94 % de la hauteur, centré sur son axe : `genere.CADRE` sert ensuite à
reporter le coloriage sur le modèle.
"""
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import atelier as A  # noqa: E402
import genere  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
entree, sortie, angle = os.path.abspath(args[0]), os.path.abspath(args[1]), float(args[2])
hauteur = float(args[3]) if len(args) > 3 else 1.70

bpy.ops.wm.read_factory_settings(use_empty=True)
genere.importer(entree, hauteur)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "SINGLE"
scene.display.shading.single_color = (0.80, 0.80, 0.80)
scene.display.shading.show_cavity = True
scene.display.shading.show_shadows = False
scene.render.film_transparent = False
scene.world = bpy.data.worlds.new("Fond")
scene.world.color = (1, 1, 1)
scene.view_settings.view_transform = "Standard"
cam_data = bpy.data.cameras.new("Vue")
cam = bpy.data.objects.new("Vue", cam_data)
scene.collection.objects.link(cam)
cam_data.type = "ORTHO"
scene.camera = cam
champ, centre = genere.cadre(hauteur)
A.viser(cam, angle, centre, champ, genere.CADRE, elevation=0.0)
A.rendre(sortie)
print("VUE", angle, sortie)
