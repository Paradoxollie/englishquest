import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { computeGameRewards, FULL_REWARD_PLAYS_PER_DAY, XP_PER_LEVEL, type GameRewardResult } from "@/lib/profile/economy";
import type { Difficulty } from "@/lib/profile/leveling";
import type { WordRunMode } from "./leaderboard-config";
import type { BrewmasterMode } from "./brewmaster-score";
import type { SoundcasterPower } from "./soundcaster-score";
import type { TrackMode } from "./mind-the-track-score";
import { isSessionId, sessionRejectionMessage, type GameSessionSlug, type SessionRejection } from "./game-session-rules";

type GameResult = {
  userId: string;
  slug: GameSessionSlug;
  sessionId: string | null | undefined;
  score: number;
  maxScore: number | null;
  durationMs: number;
  difficulty: Difficulty;
  performance: number;
  recordEligible: boolean;
  arenaActs?: number;
  wordRunLevel?: number;
  wordRunMode?: WordRunMode;
  brewmasterLevel?: number;
  brewmasterMode?: BrewmasterMode;
  soundcasterPower?: SoundcasterPower;
  trackMode?: TrackMode;
  trackLevel?: number;
  surgeLevel?: number;
  focus?: { course: number | null; correct: number };
};

type ScoreReceipt = {
  rewards: GameRewardResult;
  playsToday: number;
  previousBest: number | null;
  bestBosses?: number;
  fastestWinMs?: number | null;
  isNewPersonalBest: boolean;
  isNewGlobalBest: boolean;
  level: number;
  previousLevel: number;
  savedAt: string;
  replayed: boolean;
};

export const interruptedGameSave = {
  success: false, retryable: true, error: "La sauvegarde a été interrompue. Réessaie avec cette partie.",
} as const;

export function gameAuthFailure(error: { name?: string; status?: number } | null) {
  if (error?.name === "AuthRetryableFetchError" || error?.status === 429 || (error?.status ?? 0) >= 500) {
    return interruptedGameSave;
  }
  return { success: false, error: "Connecte-toi pour enregistrer ton score." } as const;
}

/** Called after authentication and game-specific validation. PostgreSQL chooses
 * the appropriate reward from the existing economy while holding the record locks. */
export async function saveGameScore(game: GameResult): Promise<
  { ok: true; receipt: ScoreReceipt } | { ok: false; error: string; retryable?: boolean }
> {
  if (!isSessionId(game.sessionId)) return { ok: false, error: sessionRejectionMessage("missing") };
  function variants(playsToday: number) {
    const base = { playsToday, difficulty: game.difficulty, performance: game.performance };
    const standard = computeGameRewards({ ...base, isNewPersonalBest: false, isNewGlobalBest: false });
    // Players can earn a record in each category; rewards depend on the run itself.
    if (game.slug === "inkbound-arena" || game.slug === "word-run" || game.slug === "brewmaster" || game.slug === "soundcaster" || game.slug === "mind-the-track" || game.slug === "hero-surge") return { standard, personal: standard, global: standard };
    return {
      standard,
      personal: computeGameRewards({ ...base, isNewPersonalBest: true, isNewGlobalBest: false }),
      global: computeGameRewards({ ...base, isNewPersonalBest: true, isNewGlobalBest: true }),
    };
  }
  const interrupted = { ok: false, error: interruptedGameSave.error, retryable: true } as const;
  try {
    const procedure = game.slug === "hero-surge" ? "finish_hero_surge_score" : "finish_game_score";
    const { data, error } = await createSupabaseAdminClient().rpc(procedure, {
      p_user_id: game.userId, p_session_id: game.sessionId, p_slug: game.slug,
      p_score: game.score, p_max_score: game.maxScore, p_duration: game.durationMs,
      p_difficulty: game.difficulty, p_record_eligible: game.recordEligible,
      p_reward_options: { full: variants(0), reduced: variants(FULL_REWARD_PLAYS_PER_DAY) },
      p_full_plays: FULL_REWARD_PLAYS_PER_DAY, p_xp_level: XP_PER_LEVEL,
      p_context: { performance: game.performance, focus: game.focus ?? null,
        ...(game.slug === "hero-surge" ? { surgeLevel: game.surgeLevel } : {}),
        ...(game.slug === "soundcaster" ? { soundcasterPower: game.soundcasterPower } : {}),
        ...(game.slug === "mind-the-track" ? { trackLevel: game.trackLevel, trackMode: game.trackMode } : {}),
        ...(game.slug === "word-run" ? { wordRunLevel: game.wordRunLevel, wordRunMode: game.wordRunMode } : {}),
        ...(game.slug === "brewmaster" ? { brewmasterLevel: game.brewmasterLevel, brewmasterMode: game.brewmasterMode } : {}),
        ...(game.arenaActs === undefined ? {} : { arenaActs: game.arenaActs }) },
    });
    if (error || !data) {
      console.error("Game score transaction failed", error?.code);
      return interrupted;
    }
    if (data.error) return { ok: false, error: sessionRejectionMessage(data.error as SessionRejection) };
    return { ok: true, receipt: data as ScoreReceipt };
  } catch {
    return interrupted;
  }
}
