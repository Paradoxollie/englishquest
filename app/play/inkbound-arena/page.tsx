import { GameBoard } from "@/components/play/game-board";
import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { gameMetadata } from "@/lib/site/metadata";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { InkboundArenaGame } from "./inkbound-arena-game";

const slug = "inkbound-arena";

export const metadata = gameMetadata(slug, "Inkbound Arena · Jeu de vocabulaire anglais",
  "Compose des mots anglais avec huit lettres et affronte quinze boss dans trois parcours progressifs.");
export const dynamic = "force-dynamic";

export default async function InkboundArenaPage() {
  const game = getGameBySlug(slug);
  if (!game) return null;
  const userId = (await getServerUser())?.id ?? null;
  const mission = await getMissionForGame(userId, slug);
  return (
    <GameShell game={game} mission={mission} isLoggedIn={Boolean(userId)} aside={<GameBoard slug={slug} userId={userId} />}>
      <InkboundArenaGame key={userId ?? "guest"} userId={userId} />
    </GameShell>
  );
}
