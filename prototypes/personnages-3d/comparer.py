"""Planches de contrôle d'un personnage, à partir de ses rendus.

    python prototypes/personnages-3d/comparer.py <personnage>            fiche de comparaison au dessin
    python prototypes/personnages-3d/comparer.py <personnage> film <dossier>   images d'un film en boucle
    python prototypes/personnages-3d/comparer.py tous                    planche des vingt-deux héros
    python prototypes/personnages-3d/comparer.py visages [noms]          planche des visages, dessin et modèle

La fiche place côte à côte le dessin du site et le modèle 3D : c'est elle qu'on regarde
pour juger la ressemblance. Elle demande l'étape « fiche » ou « tout » de fabriquer.py.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RACINE = Path(__file__).resolve().parents[2]
DESSINS = RACINE / "public/art/personnages"
PAPIER, ENCRE, GRIS = (246, 239, 224), (23, 19, 31), (110, 102, 96)


def police(taille, gras=False):
    return ImageFont.truetype("C:/Windows/Fonts/" + ("seguisb.ttf" if gras else "segoeui.ttf"), taille)


def cadrer(chemin, largeur, hauteur):
    """Image détourée, ramenée dans un cadre sans la déformer."""
    image = Image.open(chemin).convert("RGBA")
    image = image.crop(image.getbbox())
    e = min(largeur / image.width, hauteur / image.height)
    return image.resize((max(1, round(image.width * e)), max(1, round(image.height * e))), Image.LANCZOS)


def fiche(nom):
    sortie = RACINE / "output/personnages-3d" / nom
    cases = [("Le dessin du site", DESSINS / (nom + "-silhouette.webp")),
             ("Le modèle 3D au repos", sortie / "grand-repos/repos-00.png"),
             ("Le modèle 3D en course", sortie / "grand-course/course-00.png"),
             ("Le visage dessiné", DESSINS / (nom + "-visage.webp")),
             ("Le visage du modèle", sortie / "vues/portrait.png")]
    cases = [c for c in cases if c[1].exists()]
    L, H = 500, 640
    planche = Image.new("RGB", (L * len(cases) + 40, H + 120), PAPIER)
    trait = ImageDraw.Draw(planche)
    for k, (titre, chemin) in enumerate(cases):
        x = 20 + k * L
        trait.rounded_rectangle((x + 8, 20, x + L - 8, H + 100), 20, fill=(252, 247, 236), outline=(222, 212, 192), width=2)
        vue = cadrer(chemin, L - 40, H)
        planche.paste(vue, (x + (L - vue.width) // 2, 34 + (H - vue.height)), vue)
        trait.text((x + L // 2, H + 52), titre, font=police(22, True), fill=ENCRE, anchor="ma")
    chemin = sortie / (nom + "-fiche.png")
    planche.save(chemin)
    return chemin


def film(nom, dossier_images):
    """Écrit les 60 images d'un film en boucle : le personnage vu de partout, puis ses trois mouvements de jeu."""
    sortie = RACINE / "output/personnages-3d" / nom
    cases = [("En course, vu de partout", "tour-complet", "course", 60), ("Course", "course", "course", 20),
             ("Saut", "saut", "saut", 20), ("Glissade", "glissade", "glissade", 12)]
    cote = 380
    dossier_images.mkdir(parents=True, exist_ok=True)
    for k in range(60):
        image = Image.new("RGB", (cote * len(cases) + 40, cote + 70), PAPIER)
        trait = ImageDraw.Draw(image)
        for c, (titre, dossier, mouvement, nombre) in enumerate(cases):
            x = 20 + c * cote
            trait.rounded_rectangle((x + 6, 12, x + cote - 6, cote + 58), 18, fill=(252, 247, 236), outline=(222, 212, 192), width=2)
            vue = Image.open(sortie / dossier / ("%s-%02d.png" % (mouvement, k % nombre))).convert("RGBA")
            vue = vue.resize((cote - 24, cote - 24), Image.LANCZOS)
            image.paste(vue, (x + 12, 14), vue)
            trait.text((x + cote // 2, cote + 22), titre, font=police(19, True), fill=ENCRE, anchor="ma")
        image.save(dossier_images / ("image-%02d.png" % k))


HEROS = ("sam", "sora", "maya", "milo", "leo", "yuki", "nora", "juno", "alma", "rowan", "vega", "iona", "brune",
         "basile", "atlas", "silex", "zenith", "k7", "ollie", "ollie-chef", "toby", "griff")


def planche(colonnes=6):
    """Tous les héros sur une page : pour chacun, le dessin du site à gauche et le modèle 3D au repos à droite."""
    L, H = 470, 400
    rangs = -(-len(HEROS) // colonnes)
    page = Image.new("RGB", (L * colonnes + 40, (H + 56) * rangs + 40), PAPIER)
    trait = ImageDraw.Draw(page)
    for n, nom in enumerate(HEROS):
        x, y = 20 + (n % colonnes) * L, 20 + (n // colonnes) * (H + 56)
        trait.rounded_rectangle((x + 6, y + 6, x + L - 6, y + H + 50), 18, fill=(252, 247, 236), outline=(222, 212, 192), width=2)
        modele = RACINE / "output/personnages-3d" / nom / "grand-repos/repos-00.png"
        for c, chemin in enumerate((DESSINS / (nom + "-silhouette.webp"), modele)):
            if chemin.exists():
                vue = cadrer(chemin, L // 2 - 24, H - 20)
                page.paste(vue, (x + c * (L // 2) + (L // 2 - vue.width) // 2, y + 14 + (H - 20 - vue.height)), vue)
        trait.text((x + L // 2, y + H + 10), nom.replace("-", " ").title(), font=police(24, True), fill=ENCRE, anchor="ma")
    chemin = RACINE / "output/personnages-3d/planche-heros.png"
    page.save(chemin)
    return chemin


def visages(noms=None, colonnes=5):
    """Les visages sur une page : pour chaque héros, le visage dessiné à gauche et celui du modèle à droite."""
    noms = noms or HEROS
    colonnes = min(colonnes, len(noms))
    L, H = 560, 290
    rangs = -(-len(noms) // colonnes)
    page = Image.new("RGB", (L * colonnes + 40, (H + 50) * rangs + 40), PAPIER)
    trait = ImageDraw.Draw(page)
    for n, nom in enumerate(noms):
        x, y = 20 + (n % colonnes) * L, 20 + (n // colonnes) * (H + 50)
        trait.rounded_rectangle((x + 6, y + 6, x + L - 6, y + H + 44), 18, fill=(252, 247, 236), outline=(222, 212, 192), width=2)
        modele = RACINE / "output/personnages-3d" / nom / "vues/portrait.png"
        for c, chemin in enumerate((DESSINS / (nom + "-visage.webp"), modele)):
            if chemin.exists():
                vue = cadrer(chemin, L // 2 - 20, H - 14)
                page.paste(vue, (x + c * (L // 2) + (L // 2 - vue.width) // 2, y + 12 + (H - 14 - vue.height)), vue)
        trait.text((x + L // 2, y + H + 8), nom.replace("-", " ").title(), font=police(22, True), fill=ENCRE, anchor="ma")
    chemin = RACINE / "output/personnages-3d/planche-visages.png"
    page.save(chemin)
    return chemin


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    if sys.argv[1] == "tous":
        raise SystemExit(str(planche()))
    if sys.argv[1] == "visages":
        raise SystemExit(str(visages(sys.argv[2:])))
    if len(sys.argv) > 3 and sys.argv[2] == "film":
        film(sys.argv[1], Path(sys.argv[3]))
    else:
        print(fiche(sys.argv[1]))
