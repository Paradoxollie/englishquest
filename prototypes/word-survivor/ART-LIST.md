# Visuels de Hero Surge

Les 22 illustrations en pied servent à la sélection du héros et au combat. Le jeu charge le personnage et le panorama choisis pour la partie.

| Élément | Fichier | Usage |
| --- | --- | --- |
| Héros | `public/art/hero-surge/{id}.webp` | Dessin complet sur fond transparent, du sommet de la tête aux pieds |
| Portraits | `public/art/personnages/{id}-visage.webp` et `public/art/hero-surge/ollie-visage.webp` | Galerie et bilan |
| Trois panoramas | `public/art/hero-surge/world-{quays,studio,observatory}.webp` | Illustrations de 1 672 × 941 pixels pour l'accueil et l'horizon des arènes |

Le 2 décembre 2026, la sélection et la partie ont été contrôlées dans Chromium sur ordinateur et en émulation mobile. Les personnages, le décor et les mots suivent la densité de pixels de l'écran, dans la limite de 8,3 millions de pixels pour la surface de jeu. Un essai sur téléphone physique reste à faire.

## Pistes d'enrichissement optionnelles avec ChatGPT (si souhaité plus tard)

Pour garder la même patte encrée bleu nuit (`#172033`), grain BD imprimé et aplats nets :

1. **Drones ennemis dédiés (`enemy-scout.webp`, `enemy-orb.webp`, `enemy-hex.webp`)** — vue ¾ plongeante sans texte intégré (les mots anglais sont dessinés dynamiquement en étiquettes nettes).
2. **Mini-Boss d'arène (`boss-syntax.webp`, `boss-lexicon.webp`)** — automates géants BD steampunk / rétro-futuristes vue ¾ plongeante sur fond transparent.
3. **Gemmes d'XP et Icônes de Cartes Level-Up (`gem-cyan.webp`, `gem-gold.webp`)** — cristaux BD brillants détourés sur fond transparent.
4. **Illustration de couverture dédiée (`cover.webp`)** — scène d'action avec Maya, Sam et Ollie esquivant des drones lumineux sur les quais de Londres (1280×720).

## Reconstruire et vérifier

```bash
node prototypes/word-survivor/build.mjs
node prototypes/word-survivor/verify.mjs
node prototypes/word-survivor/verify-browser.cjs
```
