"""Montre une statuette générée de face et de profil sur une grille, pour relever où poser le squelette.

    blender -b --python prototypes/personnages-3d/outils/reperes.py -- <modele.glb> <planche.png> [hauteur] [tourner]
    python prototypes/personnages-3d/outils/reperes.py grille <planche.png>

La première commande rend la face (à gauche) et le profil gauche du personnage (à droite, il regarde vers la
gauche de l'image) ; la seconde, avec le Python du poste, trace la grille : un trait tous les 10 cm, les
abscisses comptées depuis l'axe du personnage, les hauteurs depuis le sol.
"""
import os
import sys

PX_PAR_M = 500
CHAMP = 2.0          # mètres couverts par chaque vue ; le sol est à 10 cm du bas

if len(sys.argv) > 2 and sys.argv[1] == "grille":
    from PIL import Image, ImageDraw
    image = Image.open(sys.argv[2]).convert("RGB")
    trait = ImageDraw.Draw(image)
    cote = int(CHAMP * PX_PAR_M)
    for vue in range(2):
        x0 = vue * cote + cote // 2
        sol = cote - int(0.10 * PX_PAR_M)
        for i in range(-9, 10):
            x = x0 + int(i * 0.1 * PX_PAR_M)
            trait.line([(x, 0), (x, cote)], fill=(210, 60, 60) if i == 0 else (150, 170, 200), width=2 if i % 5 == 0 else 1)
            if i % 2 == 0:
                trait.text((x + 3, sol + 6), "%.1f" % (i * 0.1), fill=(20, 20, 60))
        for j in range(0, 19):
            y = sol - int(j * 0.1 * PX_PAR_M)
            trait.line([(vue * cote, y), ((vue + 1) * cote, y)], fill=(210, 60, 60) if j == 0 else (150, 170, 200),
                       width=2 if j % 5 == 0 else 1)
            trait.text((vue * cote + 4, y - 12), "%.1f" % (j * 0.1), fill=(20, 20, 60))
    image.save(sys.argv[2])
    raise SystemExit

import bpy  # noqa: E402

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import atelier as A  # noqa: E402
import genere  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
entree, sortie = os.path.abspath(args[0]), os.path.abspath(args[1])
hauteur = float(args[2]) if len(args) > 2 else 1.70
tourner = float(args[3]) if len(args) > 3 else 0.0

bpy.ops.wm.read_factory_settings(use_empty=True)
obj = genere.importer(entree, hauteur, tourner)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "MATCAP"
scene.display.shading.color_type = "SINGLE"
scene.display.shading.single_color = (0.82, 0.80, 0.76)
scene.display.shading.show_cavity = True
scene.render.film_transparent = False
scene.world = bpy.data.worlds.new("Fond")
scene.world.color = (1, 1, 1)
scene.view_settings.view_transform = "Standard"
cam_data = bpy.data.cameras.new("Vue")
cam = bpy.data.objects.new("Vue", cam_data)
scene.collection.objects.link(cam)
cam_data.type = "ORTHO"
scene.camera = cam
cote = int(CHAMP * PX_PAR_M)
vues = []
for nom, angle in (("face", 0), ("profil", -90)):
    A.viser(cam, angle, (0, 0, CHAMP / 2 - 0.10), CHAMP, (cote, cote), elevation=0.0)
    chemin = sortie + "." + nom + ".png"
    A.rendre(chemin)
    vues.append(chemin)
images = [bpy.data.images.load(c) for c in vues]
planche = bpy.data.images.new("Planche", cote * 2, cote, alpha=False)
import numpy as np  # noqa: E402
px = np.zeros((cote, cote * 2, 4), dtype=np.float32)
for i, image in enumerate(images):
    tampon = np.empty(cote * cote * 4, dtype=np.float32)
    image.pixels.foreach_get(tampon)
    px[:, i * cote:(i + 1) * cote] = tampon.reshape(cote, cote, 4)
planche.pixels.foreach_set(px.ravel())
planche.filepath_raw = sortie
planche.file_format = "PNG"
planche.save()
for c in vues:
    os.remove(c)
co = np.array([v.co[:] for v in obj.data.vertices])
print("BOITE", co.min(axis=0).round(3), co.max(axis=0).round(3), "TRIANGLES", len(obj.data.polygons))
