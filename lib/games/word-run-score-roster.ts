import "server-only";
import { loadProfileCollection } from "@/app/(protected)/profile/shop/collection-data";
import { getLevelProgress } from "@/lib/profile/economy";
import { characterFaceUrl } from "@/lib/shop/characters";
import { isCollectionItemAvailable, isPublicShopItem } from "@/lib/shop/collection";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function loadWordRunRoster(userId: string) {
  const [collection, profile] = await Promise.all([
    loadProfileCollection(userId),
    createSupabaseAdminClient().from("profiles").select("level,xp").eq("id", userId).maybeSingle(),
  ]);
  if (collection.unavailable || profile.error || !profile.data) throw new Error("Collection indisponible");
  const owned = new Set(collection.ownedIds);
  const level = profile.data.level ?? getLevelProgress(profile.data.xp).level;
  return collection.items.flatMap(item => {
    if (item.item_type !== "avatar") return [];
    const id = characterFaceUrl(item).match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp$/)?.[1];
    if (!id) return [];
    const equipped = collection.equipment.avatar === item.id;
    const playable = equipped || isCollectionItemAvailable(item, collection.items, owned, level);
    if (!playable && !isPublicShopItem(item)) return [];
    return [{ id, key: item.item_key, playable, equipped, gold: item.price_gold, level: item.required_level }];
  });
}
