import { GameBoard } from "@/components/play/game-board";
import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { gameMetadata } from "@/lib/site/metadata";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { WordRunGame } from "./word-run-game";

const slug = "word-run";

export const dynamic = "force-dynamic";
export const metadata = gameMetadata(slug, "Word Run · Course de vocabulaire anglais",
  "Attrape les lettres, traduis des mots et complète des phrases de A1 à B2+. Joue au clavier ou sur téléphone et retrouve ton classement par niveau et par parcours.");

export default async function WordRunPage() {
  const game = getGameBySlug(slug);
  if (!game) return null;
  const userId = (await getServerUser())?.id ?? null;
  const mission = await getMissionForGame(userId, slug);
  return (
    <GameShell game={game} mission={mission} isLoggedIn={Boolean(userId)} aside={<GameBoard slug={slug} userId={userId} />}>
      <WordRunGame key={userId ?? "guest"} userId={userId} />
    </GameShell>
  );
}
