# Visuels de Brewmaster

Les décors et les objets de ce jeu se trouvent dans `prototypes/brewmaster/art/`. Cette édition reprend les contours bleu nuit, les aplats de couleur et le grain imprimé d’English Quest. Les objets utilisent une vue de trois quarts légèrement plongeante pour rester lisibles sur la table et sur le plateau.

| Fichiers | Usage |
| --- | --- |
| `cover`, `bg-*`, `floor-*`, `counter-*` | Illustration du café du port, choix des ateliers et décors des deux salles |
| `hero-*`, `face-*` | Personnages en pied validés dans Word Run et portraits d’origine du catalogue pour les tickets |
| `motion-*` | Planches des 32 poses de course validées dans Word Run, redimensionnées à la construction |
| `item-*`, `taste-*` | Aliments, contenants, goûts et états du lexique, ainsi que fioles et cristaux de l’Alambic |
| `prep-*`, `action-*`, `station-*`, `prop-*` | Appareils, gestes, comptoir, accessoires et obstacles |

Les douze héros reprennent leurs dessins en pied et leurs foulées dans Word Run (`public/essais/word-run/art/heroes/`) et leurs portraits dans le catalogue (`public/art/personnages/`). La cadence des images suit la vitesse du héros. Le pelage d’Ollie reprend les marques observées sur deux photos de référence. Les poils gris et crème s’étendent sur le bas du museau, les côtés et le menton. Le corps reste essentiellement noir, avec des pointes claires aux pattes. Son portrait est cadré dans le même dessin que son personnage en jeu.

Les aliments, contenants et appareils comportent uniquement la forme de l’objet et ses détails visuels. Le jeu affiche les noms sur les tickets, dans le lexique et sur les postes en fonction de la progression.

## Reconstruire l’essai

```bash
node prototypes/brewmaster/build.mjs
node prototypes/brewmaster/verify.mjs
node prototypes/brewmaster/verify-browser.cjs
```

Le manifeste `art-manifest.mjs` indique chaque image et les sources partagées. Pour remplacer un décor ou un objet, conserver son nom et son cadrage, puis relancer la construction. Le WebP garde le poids de la page bas. Les emplacements propres à Brewmaster acceptent aussi un PNG lorsque le WebP correspondant est absent.

La construction copie les illustrations de la version web dans `public/essais/brewmaster/art/` et les intègre au fichier hors connexion `output/brewmaster/Brewmaster.html`.
