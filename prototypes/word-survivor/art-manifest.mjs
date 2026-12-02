/**
 * Artwork manifest for Hero Surge (English Quest).
 * Guarantees 100% full-body sprites WITH LEGS on both the Lobby preview and the Arena!
 * (Characters whose shop-card silhouette is cropped thigh-up use their full-body Word Run sprite.)
 */

import { HEROES } from "./characters.mjs";

const FULL_BODY_SILHOUETTES = new Set(["ollie"]);

export const SURVIVOR_SHARED_ART = {
  "world-quays": "public/essais/word-run/art/worlds/quays.webp",
  "world-studio": "public/essais/word-run/art/worlds/studio.webp",
  "world-observatory": "public/essais/word-run/art/worlds/observatory.webp",
  ...Object.fromEntries(
    HEROES.flatMap(({ id, arenaArt }) => {
      const fullBodySil = !FULL_BODY_SILHOUETTES.has(id)
        ? `public/essais/word-run/art/heroes/${id}-run.webp`
        : `public/art/personnages/${id}-silhouette.webp`;
      const arenaSprite =
        arenaArt === "silhouette" && FULL_BODY_SILHOUETTES.has(id)
          ? `public/art/personnages/${id}-silhouette.webp`
          : `public/essais/word-run/art/heroes/${id}-run.webp`;
      return [
        [`face-${id}`, `public/art/personnages/${id}-visage.webp`],
        [`sil-${id}`, fullBodySil],
        [`hero-${id}`, arenaSprite],
      ];
    })
  ),
};

export const SURVIVOR_ART_KEYS = Object.freeze(Object.keys(SURVIVOR_SHARED_ART));
