import "server-only";
import { loadProfileCollection } from "@/app/(protected)/profile/shop/collection-data";
import { HEROES_BY_ID, SHOP_ORNAMENTS_BY_ID } from "@/prototypes/beat-and-speak/characters.mjs";
import { characterFaceUrl } from "@/lib/shop/characters";
import { characterSlugFromFace } from "@/lib/shop/ornament-anchors";

export async function loadSoundcasterCollection(userId: string) {
  const collection = await loadProfileCollection(userId);
  if (collection.unavailable) throw new Error("Collection indisponible");
  const avatar = collection.items.find(item => item.id === collection.equipment.avatar);
  const equipped = avatar && characterSlugFromFace(characterFaceUrl(avatar));
  const owned = new Set(collection.ownedIds);
  const ornaments = collection.items.flatMap(item => {
    if (item.item_type !== "ornament" || (!owned.has(item.id) && collection.equipment.ornament !== item.id)) return [];
    const key = item.image_url?.match(/^\/art\/ornements\/([a-z0-9-]+)\.webp$/)?.[1];
    return key && Object.hasOwn(SHOP_ORNAMENTS_BY_ID, key) ? [{ key, id: item.id }] : [];
  });
  return {
    equippedHero: equipped && Object.hasOwn(HEROES_BY_ID, equipped) ? equipped : null,
    ownedOrnaments: ornaments.map(item => item.key),
    equippedOrnament: ornaments.find(item => item.id === collection.equipment.ornament)?.key ?? null,
  };
}
