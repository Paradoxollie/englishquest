import { GameBoard } from "@/components/play/game-board";
import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { loadBrewmasterHeroIds } from "@/lib/games/brewmaster-roster";
import { gameMetadata } from "@/lib/site/metadata";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { BrewmasterGame } from "./brewmaster-game";

const slug = "brewmaster";

export const dynamic = "force-dynamic";
export const metadata = gameMetadata(slug, "Brewmaster · Cuisine et potions en anglais",
  "Lis les commandes en anglais, cuisine au café du port ou combine des mots à l’Alambic. Joue au clavier ou sur téléphone de A1 à B2+.");

export default async function BrewmasterPage() {
  const game = getGameBySlug(slug);
  if (!game) return null;
  const userId = (await getServerUser())?.id ?? null;
  const [mission, heroIds] = await Promise.all([
    getMissionForGame(userId, slug),
    userId ? loadBrewmasterHeroIds(userId).catch(() => null) : null,
  ]);
  return (
    <GameShell game={game} mission={mission} isLoggedIn={Boolean(userId)} aside={<GameBoard slug={slug} userId={userId} />}>
      <BrewmasterGame key={userId ?? "guest"} userId={userId} heroIds={heroIds} />
    </GameShell>
  );
}
