/**
 * Per-character anatomical anchor coordinates for animated wings, auras and astral halos.
 *
 * Coordinates are expressed in the exact natural bounding box of each character silhouette:
 * - ratio: naturalWidth / naturalHeight of the rendered card silhouette image
 * - wingX / haloX / auraX: horizontal center (% of silhouette width)
 * - wingY / haloY / auraY: vertical center (% of silhouette height)
 * - wingSize / haloSize / auraSize: ornament square size (% of silhouette HEIGHT)
 */
export interface CharacterOrnamentAnchor {
  ratio: number;
  wingX: number;
  wingY: number;
  wingSize: number;
  auraX: number;
  auraY: number;
  auraSize: number;
  haloX: number;
  haloY: number;
  haloSize: number;
}

export const DEFAULT_ORNAMENT_ANCHOR: CharacterOrnamentAnchor = {
  ratio: 0.72,
  wingX: 50,
  wingY: 42,
  wingSize: 112,
  auraX: 50,
  auraY: 45,
  auraSize: 108,
  haloX: 50,
  haloY: 2,
  haloSize: 66,
};

export const CHARACTER_ORNAMENT_ANCHORS: Record<string, CharacterOrnamentAnchor> = {
  alma: {
    ratio: 0.766,
    wingX: 59, wingY: 41, wingSize: 108,
    auraX: 56, auraY: 45, auraSize: 106,
    haloX: 56, haloY: -3, haloSize: 60,
  },
  atlas: {
    ratio: 0.667,
    wingX: 50, wingY: 39, wingSize: 118,
    auraX: 50, auraY: 44, auraSize: 110,
    haloX: 48, haloY: -3, haloSize: 60,
  },
  basile: {
    ratio: 0.789,
    wingX: 53, wingY: 46, wingSize: 110,
    auraX: 51, auraY: 47, auraSize: 106,
    haloX: 50, haloY: -3, haloSize: 64,
  },
  brune: {
    ratio: 0.667,
    wingX: 52, wingY: 39, wingSize: 114,
    auraX: 51, auraY: 45, auraSize: 108,
    haloX: 52, haloY: -3, haloSize: 64,
  },
  griff: {
    ratio: 1.168,
    wingX: 52, wingY: 30, wingSize: 178,
    auraX: 54, auraY: 43, auraSize: 162,
    haloX: 60, haloY: -6, haloSize: 82,
  },
  iona: {
    ratio: 0.667,
    wingX: 49, wingY: 41, wingSize: 110,
    auraX: 50, auraY: 46, auraSize: 106,
    haloX: 47, haloY: 0, haloSize: 60,
  },
  juno: {
    ratio: 0.667,
    wingX: 45, wingY: 39, wingSize: 108,
    auraX: 46, auraY: 45, auraSize: 106,
    haloX: 45, haloY: -3, haloSize: 60,
  },
  k7: {
    ratio: 0.93,
    wingX: 49, wingY: 45, wingSize: 120,
    auraX: 50, auraY: 47, auraSize: 114,
    haloX: 50, haloY: -1, haloSize: 76,
  },
  leo: {
    ratio: 0.732,
    wingX: 52, wingY: 41, wingSize: 106,
    auraX: 51, auraY: 46, auraSize: 104,
    haloX: 51, haloY: -4, haloSize: 58,
  },
  maya: {
    ratio: 0.763,
    wingX: 48, wingY: 42, wingSize: 110,
    auraX: 49, auraY: 47, auraSize: 106,
    haloX: 48, haloY: -3, haloSize: 60,
  },
  milo: {
    ratio: 0.912,
    wingX: 60, wingY: 48, wingSize: 112,
    auraX: 58, auraY: 50, auraSize: 108,
    haloX: 61, haloY: 4, haloSize: 64,
  },
  nora: {
    ratio: 0.559,
    wingX: 49, wingY: 41, wingSize: 104,
    auraX: 50, auraY: 46, auraSize: 102,
    haloX: 49, haloY: -4, haloSize: 58,
  },
  "ollie-chef": {
    ratio: 1.151,
    wingX: 50, wingY: 36, wingSize: 176,
    auraX: 55, auraY: 46, auraSize: 162,
    haloX: 67, haloY: -7, haloSize: 78,
  },
  ollie: {
    ratio: 1.196,
    wingX: 48, wingY: 35, wingSize: 178,
    auraX: 55, auraY: 46, auraSize: 164,
    haloX: 73, haloY: -2, haloSize: 82,
  },
  rowan: {
    ratio: 0.667,
    wingX: 48, wingY: 42, wingSize: 112,
    auraX: 50, auraY: 47, auraSize: 108,
    haloX: 57, haloY: 3, haloSize: 60,
  },
  sam: {
    ratio: 0.698,
    wingX: 50, wingY: 39, wingSize: 112,
    auraX: 50, auraY: 45, auraSize: 108,
    haloX: 51, haloY: -2, haloSize: 60,
  },
  silex: {
    ratio: 0.667,
    wingX: 47, wingY: 41, wingSize: 120,
    auraX: 48, auraY: 46, auraSize: 112,
    haloX: 51, haloY: -3, haloSize: 62,
  },
  sora: {
    ratio: 0.871,
    wingX: 39, wingY: 47, wingSize: 106,
    auraX: 40, auraY: 50, auraSize: 104,
    haloX: 35, haloY: 3, haloSize: 62,
  },
  toby: {
    ratio: 1.076,
    wingX: 51, wingY: 37, wingSize: 172,
    auraX: 56, auraY: 47, auraSize: 158,
    haloX: 66, haloY: -4, haloSize: 78,
  },
  vega: {
    ratio: 0.861,
    wingX: 45, wingY: 44, wingSize: 112,
    auraX: 45, auraY: 48, auraSize: 108,
    haloX: 45, haloY: -3, haloSize: 64,
  },
  yuki: {
    ratio: 0.754,
    wingX: 56, wingY: 44, wingSize: 134,
    auraX: 56, auraY: 48, auraSize: 120,
    haloX: 58, haloY: -4, haloSize: 68,
  },
  zenith: {
    ratio: 0.667,
    wingX: 55, wingY: 43, wingSize: 120,
    auraX: 54, auraY: 47, auraSize: 112,
    haloX: 54, haloY: -2, haloSize: 62,
  },
};

export function characterSlugFromFace(face?: string | null): string | null {
  return face?.match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp/)?.[1] ?? null;
}

export function getCharacterOrnamentAnchor(face?: string | null): CharacterOrnamentAnchor {
  const slug = characterSlugFromFace(face);
  return (slug && CHARACTER_ORNAMENT_ANCHORS[slug]) || DEFAULT_ORNAMENT_ANCHOR;
}
