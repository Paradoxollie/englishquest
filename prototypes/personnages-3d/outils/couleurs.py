"""Relève les couleurs dominantes d'un dessin, pour régler la palette d'un personnage.

    python prototypes/personnages-3d/outils/couleurs.py public/art/personnages/sam-silhouette.webp [nombre]

Affiche chaque couleur avec sa part de la surface dessinée.
"""
import sys
from PIL import Image

chemin = sys.argv[1]
nombre = int(sys.argv[2]) if len(sys.argv) > 2 else 14
image = Image.open(chemin).convert("RGBA")
fond = Image.new("RGBA", image.size, (255, 0, 255, 255))
pleins = [p[:3] for p in image.getdata() if p[3] > 200]
plat = Image.new("RGB", (len(pleins), 1))
plat.putdata(pleins)
reduit = plat.quantize(nombre, method=Image.Quantize.MEDIANCUT, kmeans=3)
palette = reduit.getpalette()
for part, index in sorted(reduit.getcolors(), reverse=True):
    r, g, b = palette[index * 3:index * 3 + 3]
    print("#%02x%02x%02x  %4.1f %%" % (r, g, b, 100 * part / len(pleins)))
