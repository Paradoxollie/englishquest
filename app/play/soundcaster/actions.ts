"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameAuthFailure, interruptedGameSave, saveGameScore } from "@/lib/games/score-settlement";
import { isSessionId } from "@/lib/games/game-session-rules";
import type { SoundcasterSubmission } from "@/lib/games/soundcaster-score";
import { canPlayBrewmasterHero } from "@/lib/games/brewmaster-roster";
import { replaySoundcaster } from "@/prototypes/beat-and-speak/replay.mjs";
import { gamePerformance } from "@/lib/profile/economy";
import { checkAndGrantDailyBonus } from "@/lib/profile/daily-challenge";
import { syncBadgesSafely } from "@/lib/profile/badges-server";

export async function submitSoundcasterScore(input: SoundcasterSubmission) {
  const invalid = { success: false, error: "Le score ne correspond pas à cette partie." } as const;
  if (!isSessionId(input?.sessionId)) return invalid;
  try {
    const db = await createSupabaseServerClient();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user) return gameAuthFailure(error);
    if (!await canPlayBrewmasterHero(user.id, input.heroId)) return invalid;
    const run = replaySoundcaster(input);
    if (!run) return invalid;
    const saved = await saveGameScore({
      slug: "soundcaster", userId: user.id, sessionId: input.sessionId, difficulty: "medium",
      durationMs: input.ms, soundcasterPower: input.trackId, score: run.score, maxScore: null,
      recordEligible: run.recordEligible, performance: gamePerformance.soundcaster(run.correct),
    });
    if (!saved.ok) return { success: false, error: saved.error, retryable: saved.retryable } as const;
    const { rewards, playsToday, previousBest, isNewPersonalBest, isNewGlobalBest, savedAt, level, previousLevel } = saved.receipt;
    const dailyChallenge = await checkAndGrantDailyBonus(user.id, "soundcaster", { eligible: rewards.xpEarned > 0, earnedAt: savedAt });
    const newBadges = await syncBadgesSafely(user.id);
    const newLevel = Math.max(level > previousLevel ? level : 0, dailyChallenge.newLevel ?? 0) || undefined;
    return { success: true, isNewPersonalBest, isNewGlobalBest, recordEligible: run.recordEligible,
      personalBest: Math.max(previousBest ?? 0, run.recordEligible ? run.score : 0),
      rewards: { ...rewards, playsUsedToday: playsToday + 1, newLevel }, dailyChallenge, newBadges } as const;
  } catch {
    return interruptedGameSave;
  }
}
