import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { loadSoundcasterCollection } from "@/lib/games/soundcaster-roster";
import { gameMetadata } from "@/lib/site/metadata";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { MindTheTrackGame } from "./mind-the-track-game";

const slug = "mind-the-track";
export const dynamic = "force-dynamic";
export const metadata = gameMetadata(slug, "Mind the Track! · Aiguillage Express",
  "Aiguille les trains vers la bonne réponse en grammaire, vocabulaire ou compréhension orale. Joue de A1 à B2+ avec les personnages d’English Quest.");

export default async function MindTheTrackPage({ searchParams }: {
  searchParams: Promise<{ cours?: string; competence?: string }>;
}) {
  const game = getGameBySlug(slug);
  if (!game) return null;
  const userId = (await getServerUser())?.id ?? null;
  const [mission, collection, params] = await Promise.all([
    getMissionForGame(userId, slug), userId ? loadSoundcasterCollection(userId).catch(() => null) : null, searchParams,
  ]);
  const course = typeof params.cours === "string" && /^(?:[1-9]|[1-6]\d|70)$/.test(params.cours) ? Number(params.cours) : undefined;
  const mode = params.competence === "vocabulaire" ? "vocab" : params.competence === "comprehension-orale" ? "audio" : "grammar";
  return <GameShell game={game} mission={mission} isLoggedIn={Boolean(userId)}>
    <MindTheTrackGame key={userId ?? "guest"} userId={userId} collection={collection} course={course} initialMode={mode} />
  </GameShell>;
}
