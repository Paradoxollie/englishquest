"""Agrandit une zone d'un dessin avec une grille en pixels du dessin, pour relever des points à la main.

    python grille.py <image> <sortie.png> [x0 y0 x1 y1] [zoom] [pas]
"""
import sys
from PIL import Image, ImageDraw

src, sortie = sys.argv[1], sys.argv[2]
nombres = [int(v) for v in sys.argv[3:]]
im = Image.open(src).convert("RGBA")
x0, y0, x1, y1 = (nombres[:4] if len(nombres) >= 4 else (0, 0, *im.size))
zoom = nombres[4] if len(nombres) > 4 else 2
pas = nombres[5] if len(nombres) > 5 else 32
zone = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * zoom, (y1 - y0) * zoom), Image.LANCZOS)
fond = Image.new("RGBA", zone.size, (150, 190, 160, 255))
fond.alpha_composite(zone)
d = ImageDraw.Draw(fond)
for x in range((x0 // pas) * pas, x1 + 1, pas):
    if x < x0:
        continue
    fort = x % (pas * 2) == 0
    d.line([((x - x0) * zoom, 0), ((x - x0) * zoom, fond.height)], fill=(255, 255, 255, 150 if fort else 70), width=1)
    if fort:
        d.text(((x - x0) * zoom + 2, 1), str(x), fill=(0, 0, 0, 255))
for y in range((y0 // pas) * pas, y1 + 1, pas):
    if y < y0:
        continue
    fort = y % (pas * 2) == 0
    d.line([(0, (y - y0) * zoom), (fond.width, (y - y0) * zoom)], fill=(255, 255, 255, 150 if fort else 70), width=1)
    if fort:
        d.text((1, (y - y0) * zoom + 1), str(y), fill=(0, 0, 0, 255))
fond.convert("RGB").save(sortie)
print(fond.size)
