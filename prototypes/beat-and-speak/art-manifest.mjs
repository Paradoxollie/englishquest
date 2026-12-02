/**
 * Original Soundcaster artwork and the official English Quest cast.
 */

import { HEROES } from "./characters.mjs";
import { ROOMS } from "./rooms.mjs";

export const BEAT_SHARED_ART = {
  "cover-studio": "public/art/bd/heros-jeu-soundcaster-duo.webp",
  ...Object.fromEntries(Object.values(ROOMS).flatMap(({ art }) => [
    [art, `public/art/soundcaster/${art}.webp`],
    [`thumb-${art}`, `public/art/soundcaster/vignettes/${art}.webp`],
  ])),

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
      [`sil-${id}`, id === "ollie" ? "public/art/personnages/ollie-silhouette.webp" : `public/essais/word-run/art/heroes/${id}-run.webp`],
    ])
  ),
};

export const BEAT_ART_KEYS = Object.freeze(Object.keys(BEAT_SHARED_ART));
