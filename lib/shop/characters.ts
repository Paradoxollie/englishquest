import type { ShopItem } from "@/types/shop";

export const DEFAULT_CHARACTER_FACE = "/art/personnages/maya-visage.webp";
const SAM_FACE = "/art/personnages/sam-visage.webp";
const OLLIE_FACE = "/art/personnages/ollie-visage.webp";
const REFRAMED_CHARACTERS = new Set(["leo", "toby", "nora", "ollie-chef", "milo", "yuki", "sora", "vega", "griff"]);

type CharacterRank = Pick<ShopItem, "required_level" | "price_gold" | "display_order">;

export function compareCharacterProgression(a: CharacterRank, b: CharacterRank) {
  return a.required_level - b.required_level || a.price_gold - b.price_gold || a.display_order - b.display_order;
}

/** Les deux portraits imposés par l’ancienne boutique étaient gratuits. */
export function starterReplacementKey(itemKey?: string | null) {
  if (itemKey === "avatar_default") return "eq_depart_sam";
  if (itemKey === "avatar_d_faut_femme_1763206735902") return "eq_depart_maya";
  return null;
}

const RENAMED_SHOP_ITEMS: Record<string, { name: string; description: string }> = {
  eq_enquete_nora: {
    name: "Laura, l’apothicaire",
    description: "Fioles botaniques et tablier d’atelier, Laura concocte les meilleures potions d’anglais dans la serre secrète.",
  },
};

export function normalizeShopItemCopy<T extends { item_key?: string | null; name?: string | null; description?: string | null }>(item: T): T {
  const renamed = item.item_key ? RENAMED_SHOP_ITEMS[item.item_key] : null;
  if (!renamed) return item;
  return {
    ...item,
    ...(typeof item.name === "string" ? { name: renamed.name } : {}),
    ...(typeof item.description === "string" ? { description: renamed.description } : {}),
  };
}

export function characterFaceUrl(item?: { item_key?: string | null; image_url?: string | null } | null): string {
  const replacement = starterReplacementKey(item?.item_key);
  if (replacement) return replacement === "eq_depart_sam" ? SAM_FACE : DEFAULT_CHARACTER_FACE;
  return item?.image_url || DEFAULT_CHARACTER_FACE;
}

/** Version du dessin pour l’affichage. La référence du catalogue reste stable. */
export function characterPortraitSrc(imageUrl: string): string {
  return imageUrl === OLLIE_FACE ? `${imageUrl}?v=2` : imageUrl;
}

/** Une illustration du catalogue a un second cadrage. Les imports de l’admin gardent leur propre image. */
export function characterSilhouetteUrl(imageUrl?: string | null): string | null {
  const id = imageUrl?.match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp$/)?.[1];
  if (!id) return null;
  if (id === "ollie") return "/art/personnages/ollie-carte.webp";
  const silhouette = `/art/personnages/${id}-silhouette.webp`;
  return REFRAMED_CHARACTERS.has(id) ? `${silhouette}?v=2` : silhouette;
}
