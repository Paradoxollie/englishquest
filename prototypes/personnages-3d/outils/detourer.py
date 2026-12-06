"""Détoure un dessin posé sur un fond uni : le fond devient transparent. Avec le Python du poste (Pillow).

    python prototypes/personnages-3d/outils/detourer.py <dessin.png> [sortie.png]

Le générateur TRELLIS.2 attend une image déjà détourée (voir outils/colab/generer_trellis2.py) : son propre
détourage charge un modèle réservé, que l'atelier n'utilise pas. Le fond est rempli depuis les quatre bords,
de proche en proche, tant que la couleur reste voisine : ce qui est enfermé dans le personnage n'est pas
touché, même s'il a la couleur du fond. Sans sortie donnée, le fichier s'appelle <dessin>-detoure.png.
La dernière ligne donne la boîte du personnage et la part de l'image qu'il occupe : une part très faible ou
proche de 100 % veut dire que le fond n'était pas uni ou que le personnage touche un bord.
"""
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

CLE = (255, 0, 255)      # couleur de travail, que le dessin ne doit pas contenir telle quelle
ECART = 22               # différence de couleur tolérée d'un pixel au suivant en remplissant le fond

entree = sys.argv[1]
sortie = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(entree)[0] + "-detoure.png"

image = Image.open(entree).convert("RGB")
w, h = image.size
travail = image.copy()
graines = [(x, y) for x in range(2, w, 40) for y in (2, h - 3)] + [(x, y) for y in range(2, h, 40) for x in (2, w - 3)]
for graine in graines:
    if travail.getpixel(graine) != CLE:
        ImageDraw.floodfill(travail, graine, CLE, thresh=ECART)

r, g, b = travail.split()
fond = ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255 if v == 255 else 0), g.point(lambda v: 255 if v == 0 else 0)),
                           b.point(lambda v: 255 if v == 255 else 0))
# Le bord du personnage est rentré d'un pixel puis adouci : pas de liseré de fond autour de lui.
alpha = ImageChops.invert(fond).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
resultat = image.convert("RGBA")
resultat.putalpha(alpha)
resultat.save(sortie)

net = alpha.point(lambda v: 255 if v > 128 else 0)
part = net.histogram()[255] / (w * h)
print("DETOURE %s : boîte %s, le personnage occupe %.1f %% de l'image" % (sortie, net.getbbox(), 100 * part))
