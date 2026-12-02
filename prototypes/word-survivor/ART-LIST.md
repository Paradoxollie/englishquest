# Visuels de Word Survivor

Word Survivor réutilise directement les vrais héros BD illustrés d'English Quest (`public/art/personnages/*-silhouette.webp`, `*-visage.webp` et les poses de course `public/essais/word-run/art/heroes/*-run.webp`), ainsi que les 3 décors de mondes (`quays.webp`, `studio.webp`, `observatory.webp`) pour la bande d'horizon des arènes.

## Assets actuellement partagés (manifeste `art-manifest.mjs`)

| Clé | Source | Usage |
| --- | --- | --- |
| `world-quays`, `world-studio`, `world-observatory` | `public/essais/word-run/art/worlds/*.webp` | Panoramas d'arène et carte de sélection |
| `face-{id}` | `public/art/personnages/*-visage.webp` | Portraits des 12 héros (lobby, bilan) |
| `sil-{id}` | `public/art/personnages/*-silhouette.webp` | Silhouettes BD en accueil et au repos pour Ollie / Saison 2 |
| `hero-{id}` | `*-run.webp` (S1 + Ollie) / `*-silhouette.webp` (S2) | Sprite BD principal animé à 60 FPS en arène |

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
