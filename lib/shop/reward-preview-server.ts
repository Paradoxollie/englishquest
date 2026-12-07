import "server-only";
import { unstable_cache } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { publicRewardPreviews, type RewardPreview } from "./reward-preview";

const getCachedHomeRewardPreviews = unstable_cache(
  async (): Promise<RewardPreview[]> => {
    const db = createSupabaseAdminClient();
    const { data, error } = await publicRewardPreviews(db).gt("price_gold", 0).not("image_url", "is", null);
    if (error) {
      throw error;
    }
    return (data ?? []) as RewardPreview[];
  },
  ["home-reward-previews-v1"],
  { revalidate: 3600, tags: ["shop-catalogue"] }
);

export async function getHomeCollectionChoices(userId: string) {
  const db = createSupabaseAdminClient();
  const [catalog, inventory] = await Promise.all([
    getCachedHomeRewardPreviews().then(
      (data) => ({ data, error: null as unknown }),
      (error: unknown) => ({ data: null as RewardPreview[] | null, error })
    ),
    db.from("user_items").select("shop_item_id").eq("user_id", userId),
  ]);
  if (catalog.error || inventory.error) return null;
  return {
    items: catalog.data ?? [],
    ownedIds: new Set((inventory.data ?? []).map((row) => row.shop_item_id as string)),
  };
}
