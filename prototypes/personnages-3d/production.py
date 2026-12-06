"""Rendus et exports communs à tous les personnages.

Étapes :
  modele  tour du personnage et portrait dans la pose de construction (le plus rapide)
  fiche   tour et portrait au repos, deux grandes vues de trois quarts (repos et course) :
          de quoi comparer au dessin avec `comparer.py`
  poses   planche de contrôle des quatre mouvements
  tout    la fiche, les planches de course, de saut et de glissade, le tour complet en course,
          le fichier Blender et l'export GLB
  glb     seulement le fichier Blender et l'export GLB
"""
import bpy

import atelier as A


class Studio:
    def __init__(self, h, moteur="EEVEE"):
        self.h = h
        self.cam = A.studio(moteur)
        self.scene = bpy.context.scene
        self.haut = h.haut or (h.taille + 0.14 * h.k)
        self.sortie = h.sortie
        self.nom = h.fichier

    def tour(self, angles=(0, 35, 90, 145, 180)):
        taille = (560, 700) if self.h.large else (440, 700)
        chemins = []
        for angle in angles:
            A.viser(self.cam, angle, (0, 0.02, self.haut / 2 - 0.02), self.haut + 0.22, taille)
            chemin = self.sortie / "vues" / ("tour-%03d.png" % angle)
            A.rendre(chemin)
            chemins.append(chemin)
        A.planche(chemins, len(angles), self.sortie / (self.nom + "-tour.png"))

    def portrait(self):
        h = self.h
        A.viser(self.cam, 16, (0, 0, h.J["tete"].z - 0.01 * h.k), 4.3 * h.J["RT"].z, (700, 700), elevation=2)
        chemin = self.sortie / "vues" / "portrait.png"
        A.rendre(chemin)
        A.planche([chemin], 1, self.sortie / (self.nom + "-portrait.png"))

    def film(self, nom, images_voulues, angle=90, taille=(384, 384), champ=None, centre=None, dossier=None,
             elevation=2):
        """Rend des images d'un mouvement et les range dans un dossier."""
        h = self.h
        images, action, creneau = h.actions[nom]
        A.jouer(h.arm, action, creneau)
        champ = champ or max(2.6 * h.k, self.haut + 0.80 * h.k)
        centre = centre or (0, 0.28 * h.k, 1.05 * h.k)
        chemins = []
        for k, i in enumerate(images_voulues):
            self.scene.frame_set(i % images + 1)
            A.viser(self.cam, angle(k) if callable(angle) else angle, centre, champ, taille, elevation=elevation)
            chemin = self.sortie / (dossier or nom) / ("%s-%02d.png" % (nom, k))
            A.rendre(chemin)
            chemins.append(chemin)
        return chemins

    def grandes_vues(self):
        """Deux grandes images de trois quarts, au repos et en course, pour la comparaison au dessin."""
        h = self.h
        cadre = dict(taille=(900, 900), champ=self.haut + 0.34, centre=(0, 0.10 * h.k, self.haut / 2 - 0.02))
        self.film("repos", (0,), angle=28, dossier="grand-repos", elevation=3, **cadre)
        self.film("course", (8,), angle=42, dossier="grand-course", elevation=3, **cadre)
        self.film("course", (8,), angle=90, dossier="grand-profil", elevation=2, **cadre)


def produire(h, etape="tout", moteur="EEVEE"):
    """`h` : personnage assemblé. Les mouvements sont enregistrés ici selon l'étape."""
    import humain
    st = Studio(h, moteur)
    if etape == "modele":
        st.tour()
        st.portrait()
        print("TRIANGLES", h.triangles())
        return
    if etape == "fiche":
        h.animer([m for m in humain.MOUVEMENTS if m[0] in ("repos", "course")])
    else:
        h.animer()
    images_repos, action_repos, creneau_repos = h.actions["repos"]

    def au_repos():
        A.jouer(h.arm, action_repos, creneau_repos)
        st.scene.frame_set(1)

    if etape == "poses":
        vues = (st.film("course", (0, 3, 5, 8, 10, 13, 15, 18), dossier="controle")
                + st.film("saut", (0, 5, 10, 15, 19), dossier="controle")
                + st.film("glissade", (0, 6), dossier="controle")
                + st.film("repos", (0,), angle=30, dossier="controle"))
        A.planche(vues, 8, h.sortie / (h.fichier + "-poses.png"))
        return
    if etape in ("fiche", "tout"):
        au_repos()
        st.tour()
        st.portrait()
        st.grandes_vues()
    if etape == "tout":
        for nom, colonnes in (("course", 10), ("saut", 10), ("glissade", 6)):
            vues = st.film(nom, range(h.actions[nom][0]))
            A.planche(vues, colonnes, h.sortie / ("%s-%s.png" % (h.fichier, nom)))
            A.planche(vues, colonnes, h.sortie / ("%s-%s-jeu.png" % (h.fichier, nom)), fond=None)
        st.film("course", range(60), angle=lambda k: 90 + k * 6, taille=(420, 420), champ=st.haut + 1.05 * h.k,
                centre=(0, 0.10 * h.k, 0.98 * h.k), dossier="tour-complet", elevation=6)
    if etape in ("tout", "glb"):
        # Fichier Blender modifiable : il s'ouvre sur le personnage au repos, un mouvement par piste.
        for image in h.images.values():
            image.pack()
        au_repos()
        st.scene.frame_start, st.scene.frame_end = 1, images_repos
        st.scene.render.fps = 30
        bpy.ops.wm.save_as_mainfile(filepath=str(h.sortie / (h.nom + ".blend")), compress=True)
        A.exporter_glb(h.sortie / (h.fichier + ".glb"), h.arm, h.corps, h.coque, h.actions,
                       next(iter(h.images.values()), None))
    print("TRIANGLES", h.triangles())
    print("TERMINE", h.fichier, etape)
