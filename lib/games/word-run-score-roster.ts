import "server-only";
import { loadProfileCollection } from "@/app/(protected)/profile/shop/collection-data";
import { getLevelProgress } from "@/lib/profile/economy";
import { characterFaceUrl, starterReplacementKey } from "@/lib/shop/characters";
import { isCollectionItemAvailable, isPublicShopItem } from "@/lib/shop/collection";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function loadWordRunRoster(userId: string, collectionData = loadProfileCollection(userId)) {
  const [collection, profile] = await Promise.all([
    collectionData,
    createSupabaseAdminClient().from("profiles").select("level,xp").eq("id", userId).maybeSingle(),
  ]);
  if (collection.unavailable || profile.error || !profile.data) throw new Error("Collection indisponible");
  const owned = new Set(collection.ownedIds);
  const level = profile.data.level ?? getLevelProgress(profile.data.xp).level;
  type Entry = { id: string; key: string; playable: boolean; equipped: boolean; gold: number; level: number };
  const roster = new Map<string, Entry>();
  for (const item of collection.items) {
    if (item.item_type !== "avatar" || (!item.image_url && !starterReplacementKey(item.item_key))) continue;
    const id = characterFaceUrl(item).match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp$/)?.[1];
    if (!id) continue;
    const equipped = collection.equipment.avatar === item.id;
    const playable = equipped || isCollectionItemAvailable(item, collection.items, owned, level);
    if (!playable && !isPublicShopItem(item)) continue;
    const previous = roster.get(id);
    if (previous?.equipped || (previous?.playable && !equipped)) continue;
    if (previous && !playable && (previous.level < item.required_level ||
      (previous.level === item.required_level && previous.gold <= item.price_gold))) continue;
    roster.set(id, { id, key: item.item_key, playable, equipped, gold: item.price_gold, level: item.required_level });
  }
  return [...roster.values()];
}
