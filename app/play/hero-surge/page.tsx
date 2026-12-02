import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { loadSoundcasterCollection } from "@/lib/games/soundcaster-roster";
import { gameMetadata } from "@/lib/site/metadata";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { HeroSurgeGame } from "./hero-surge-game";

import "./launch.css";

const slug = "hero-surge";
export const dynamic = "force-dynamic";
export const metadata = gameMetadata(slug, "Hero Surge",
  "Retrouve les traductions, reconnais les familles de mots et débusque les intrus dans les arènes d’English Quest, de A1 à B2.");

export default async function HeroSurgePage() {
  const game = getGameBySlug(slug);
  if (!game) return null;
  const userId = (await getServerUser())?.id ?? null;
  const [mission, collection] = await Promise.all([
    getMissionForGame(userId, slug), userId ? loadSoundcasterCollection(userId).catch(() => null) : null,
  ]);
  return <GameShell game={game} mission={mission} isLoggedIn={Boolean(userId)}>
    <HeroSurgeGame key={userId ?? "guest"} userId={userId} collection={collection} />
  </GameShell>;
}
