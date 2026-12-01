/**
 * Types for the shop system (avatars, titles, backgrounds, ship skins, ornaments)
 */

export type ShopItemType = "avatar" | "title" | "background" | "ship_skin" | "ornament";

export interface ShopItem {
  id: string;
  item_type: ShopItemType;
  name: string;
  description: string | null;
  item_key: string;
  price_gold: number;
  required_level: number;
  display_order: number;
  image_url: string | null;
  color_theme: string | null;
  is_active: boolean;
  is_public?: boolean;
  owner_user_id?: string | null;
  collection_key?: string | null;
  is_collection_reward?: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserItem {
  id: string;
  user_id: string;
  shop_item_id: string;
  purchased_at: string;
  price_paid: number;
  shop_item?: ShopItem; // Joined data
}

export interface UserEquippedItems {
  user_id: string;
  equipped_avatar_id: string | null;
  equipped_title_id: string | null;
  equipped_background_id: string | null;
  equipped_ship_skin_id: string | null;
  equipped_ornament_id?: string | null;
  updated_at: string;
  // Joined data
  equipped_avatar?: ShopItem | null;
  equipped_title?: ShopItem | null;
  equipped_background?: ShopItem | null;
  equipped_ship_skin?: ShopItem | null;
  equipped_ornament?: ShopItem | null;
}

export interface ShopPurchaseResult {
  success: boolean;
  error?: string;
  newGold?: number;
  purchasedItem?: ShopItem;
  unlockedTitles?: Array<Pick<ShopItem, "id" | "item_key" | "name">>;
}

export interface EquipItemResult {
  success: boolean;
  error?: string;
}

