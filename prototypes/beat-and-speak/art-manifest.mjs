/**
 * Artwork manifest for Soundcaster (Les Pouvoirs de l'Écho · English Quest).
 * Reuses real English Quest comic hero silhouettes, portraits, 5 Atlas Worlds,
 * and 6 Season 2 Magical Ornaments (Wings & Auras).
 */

import { HEROES } from "./characters.mjs";

export const BEAT_SHARED_ART = {
  "cover-studio": "public/art/collection/decor-studio.webp",

  // Full-width Atlas panoramas for the stage and small illustrations for the four menu choices.
  ...Object.fromEntries(
    ["world-archives", "world-studio", "world-rooftops", "world-observatory", "world-citadel",
     "thumb-archives", "thumb-studio", "thumb-rooftops", "thumb-observatory"]
      .map(key => [key, `prototypes/beat-and-speak/art/${key}.webp`])
  ),

  // 6 Official Season 2 Magical Powers (Wings & Auras)
  "power-plume": "public/art/ornements/ailes-plume-encre.webp",
  "power-copper": "public/art/ornements/ailes-cuivre-steampunk.webp",
  "power-electric": "public/art/ornements/aura-electrique-studio.webp",
  "power-aurora": "public/art/ornements/ailes-aurore-boreale.webp",
  "power-phoenix": "public/art/ornements/ailes-phenix-solaire.webp",
  "power-astral": "public/art/ornements/ailes-halo-astral.webp",

  ...Object.fromEntries(
    HEROES.flatMap(({ id }) => [
      [`face-${id}`, `public/art/personnages/${id}-visage.webp`],
      [`sil-${id}`, `public/art/personnages/${id}-silhouette.webp`],
    ])
  ),
};

export const BEAT_ART_KEYS = Object.freeze(Object.keys(BEAT_SHARED_ART));
