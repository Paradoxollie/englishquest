import { HEROES } from "./characters.mjs";
import { KITCHEN_ITEMS, PREP_VERBS, TASTE_CONCEPTS } from "./content-cafe.mjs";

const prepKinds = new Set(Object.values(PREP_VERBS).map(({ kind }) => kind));

export const BREWMASTER_SHARED_ART = {
  ...Object.fromEntries(HEROES.filter((hero) => !hero.isQuadruped).flatMap(({ id }) => [
    [`hero-${id}`, `public/essais/word-run/art/heroes/${id}-run.webp`],
    [`face-${id}`, `public/art/personnages/${id}-visage.webp`],
    [`motion-${id}`, `public/essais/word-run/art/heroes/${id}-cycle.webp`],
  ])),
};

export const BREWMASTER_ART_KEYS = [
  "cover", "cover-ollie-mark",
  "bg-quays", "bg-lab", "floor-cafe", "floor-lab",
  "counter-cafe-top", "counter-cafe-front", "counter-lab-top", "counter-lab-front",
  ...Object.keys(BREWMASTER_SHARED_ART),
  "hero-ollie", "face-ollie",
  ...Object.keys(KITCHEN_ITEMS).map((id) => `item-${id}`),
  ...Object.keys(TASTE_CONCEPTS).map((id) => `taste-${id}`),
  ...[...prepKinds].map((kind) => `prep-${kind}`),
  ...["chop", "roast", "caramelise", "season", "simmer", "sear", "fillet", "poach", "reduce", "slice", "stir"].map((id) => `action-${id}`),
  ...["tea", "coffee", "cocoa", "lemonade", "croissant", "brownie", "cauldron", "trash", "muffin"].map((id) => `station-${id}`),
  "item-verb-flask", "item-particle-crystal", "item-potion-ready", "item-togo",
  "prop-tray", "prop-cloche", "prop-bell", "prop-book", "prop-puddle", "prop-potion-puddle",
];
