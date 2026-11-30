import { gameMetadata } from "@/lib/site/metadata";
import { loadProfileCollection } from "@/app/(protected)/profile/shop/collection-data";
import { patrolShip, starterShip, type BlasterShip } from "@/lib/games/blaster-patrol-art";
import { isCollectionItemAvailable } from "@/lib/shop/collection";
import { getLevelProgress } from "@/lib/profile/economy";
import { GameBoard } from "@/components/play/game-board";
import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { getPlayerGameLevel } from "@/lib/games/player-level-server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { SpaceLexGame } from "./space-lex-game";

const SLUG = "space-lex";

export const metadata = gameMetadata(
  SLUG,
  "Jeu de vocabulaire anglais par thème · Lexicon Blaster",
  "Pilote avec Maya et intercepte les mots d’un même thème, les membres d’une famille de mots ou les connecteurs d’une même fonction. Un jeu d’anglais gratuit de A1 à B2+.",
);

export const dynamic = "force-dynamic";

async function loadShips(userId: string | null) {
  if (!userId) return { ships: [patrolShip, starterShip], equipped: patrolShip.id };
  try {
    const [collection, profile] = await Promise.all([
      loadProfileCollection(userId),
      createSupabaseAdminClient().from("profiles").select("level,xp").eq("id",userId).maybeSingle(),
    ]);
    const owned = new Set(collection.ownedIds);
    const level = profile.data?.level ?? getLevelProgress(profile.data?.xp ?? 0).level;
    const ships: BlasterShip[] = [patrolShip];
    let equipped = patrolShip.id;
    for (const item of collection.items) {
      if (item.item_type !== "ship_skin" || !item.image_url) continue;
      const worn = item.id === collection.equipment.ship_skin;
      if (!worn && !isCollectionItemAvailable(item,collection.items,owned,level)) continue;
      ships.push({ id:item.item_key, name:item.name, image:item.image_url });
      if (worn) equipped = item.item_key;
    }
    return {ships,equipped};
  } catch {
    return { ships: [patrolShip, starterShip], equipped: patrolShip.id };
  }
}

export default async function SpaceLexPage() {
  const game = getGameBySlug(SLUG);
  if (!game) {
    return null;
  }

  const user = await getServerUser();
  const userId = user?.id ?? null;
  const [mission, suggestedLevel, ship] = await Promise.all([
    getMissionForGame(userId, SLUG),
    getPlayerGameLevel(userId),
    loadShips(userId),
  ]);

  return (
    <GameShell
      game={game}
      mission={mission}
      isLoggedIn={Boolean(user)}
      aside={<GameBoard slug={SLUG} userId={userId} />}
    >
      <SpaceLexGame
        isLoggedIn={Boolean(user)}
        missionTarget={mission && mission.quizPassed && !mission.alreadyReached ? mission.scoreTarget : null}
        ships={ship.ships}
        equippedShipId={ship.equipped}
        suggestedLevel={suggestedLevel}
      />
    </GameShell>
  );
}
