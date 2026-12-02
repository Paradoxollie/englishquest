import "server-only";
import { loadProfileCollection } from "@/app/(protected)/profile/shop/collection-data";
import { HEROES_BY_ID, SHOP_ORNAMENTS_BY_ID } from "@/prototypes/beat-and-speak/characters.mjs";
import { loadWordRunRoster } from "./word-run-score-roster";

export async function loadSoundcasterCollection(userId: string) {
  const pending = loadProfileCollection(userId);
  const [collection, roster] = await Promise.all([pending, loadWordRunRoster(userId, pending)]);
  const heroes = roster.filter(hero => hero.playable && Object.hasOwn(HEROES_BY_ID, hero.id));
  const owned = new Set(collection.ownedIds);
  const ornaments = collection.items.flatMap(item => {
    if (item.item_type !== "ornament" || (!owned.has(item.id) && collection.equipment.ornament !== item.id)) return [];
    const key = item.image_url?.match(/^\/art\/ornements\/([a-z0-9-]+)\.webp$/)?.[1];
    return key && Object.hasOwn(SHOP_ORNAMENTS_BY_ID, key) ? [{ key, id: item.id }] : [];
  });
  return {
    heroIds: heroes.map(hero => hero.id), equippedHero: heroes.find(hero => hero.equipped)?.id ?? null,
    ownedOrnaments: ornaments.map(item => item.key),
    equippedOrnament: ornaments.find(item => item.id === collection.equipment.ornament)?.key ?? null,
  };
}
