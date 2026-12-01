import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { characterFaceUrl } from "./characters";

export async function getEquippedPortraitUrl(db: SupabaseClient, userId: string): Promise<string> {
  const { data } = await db.from("user_equipped_items")
    .select("equipped_avatar:shop_items!equipped_avatar_id(item_key,image_url)")
    .eq("user_id", userId).maybeSingle();
  const avatar = Array.isArray(data?.equipped_avatar) ? data.equipped_avatar[0] : data?.equipped_avatar;
  return characterFaceUrl(avatar);
}

export type EquippedOrnamentBadge = {
  item_key: string;
  image_url: string;
  name?: string;
};

export async function getEquippedOrnament(
  db: SupabaseClient,
  userId: string
): Promise<EquippedOrnamentBadge | null> {
  const { data, error } = await db
    .from("user_equipped_items")
    .select("equipped_ornament:shop_items!equipped_ornament_id(item_key,image_url,name)")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  const raw = Array.isArray(data.equipped_ornament) ? data.equipped_ornament[0] : data.equipped_ornament;
  if (!raw?.image_url || !raw?.item_key) return null;
  return { item_key: raw.item_key, image_url: raw.image_url, name: raw.name ?? undefined };
}
