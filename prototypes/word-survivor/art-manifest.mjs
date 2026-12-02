/** Full-length English Quest illustrations, shared by the selection screen and arena. */
import { HEROES } from "./characters.mjs";

const art = "public/art/hero-surge";

export const SURVIVOR_SHARED_ART = {
  "world-quays": `${art}/world-quays.webp`,
  "world-studio": `${art}/world-studio.webp`,
  "world-observatory": `${art}/world-observatory.webp`,
  ...Object.fromEntries(HEROES.flatMap(({ id }) => [
    [`face-${id}`, id === "ollie" ? `${art}/ollie-visage.webp` : `public/art/personnages/${id}-visage.webp`],
    [`sil-${id}`, `${art}/${id}.webp`],
    [`hero-${id}`, `${art}/${id}.webp`],
  ])),
};

export const SURVIVOR_ART_KEYS = Object.freeze(Object.keys(SURVIVOR_SHARED_ART));
