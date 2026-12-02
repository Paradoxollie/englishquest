import { GameShell } from "@/components/play/game-shell";
import { getMissionForGame } from "@/lib/courses/mission-for-game";
import { getGameBySlug } from "@/lib/games/config";
import { loadSoundcasterCollection } from "@/lib/games/soundcaster-roster";
import { gameMetadata } from "@/lib/site/metadata";
import { getServerUser } from "@/lib/supabase/auth-cache";
import { SoundcasterGame } from "./soundcaster-game";

const slug = "soundcaster";
export const dynamic = "force-dynamic";
export const metadata = gameMetadata(slug, "Soundcaster · Les pouvoirs de l’écho",
  "Écoute les mots anglais et frappe sur le rythme pour reconnaître les terminaisons -ed, l’accent tonique, les lettres muettes et les sons proches.");

export default async function SoundcasterPage({ searchParams }: { searchParams: Promise<{ competence?: string }> }) {
  const game = getGameBySlug(slug);
  if (!game) return null;
  const userId = (await getServerUser())?.id ?? null;
  const [mission, collection, params] = await Promise.all([
    getMissionForGame(userId, slug), userId ? loadSoundcasterCollection(userId).catch(() => null) : null, searchParams,
  ]);
  return <GameShell game={game} mission={mission} isLoggedIn={Boolean(userId)}>
    <SoundcasterGame key={userId ?? "guest"} userId={userId} collection={collection}
      initialPower={params.competence === "orthographe" ? "silent-snipe" : params.competence === "comprehension-orale" ? "minimal-pairs" : undefined} />
  </GameShell>;
}
