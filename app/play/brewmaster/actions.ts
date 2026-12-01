"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSessionId } from "@/lib/games/game-session-rules";
import { canPlayBrewmasterHero } from "@/lib/games/brewmaster-roster";
import { gameAuthFailure, interruptedGameSave, saveGameScore } from "@/lib/games/score-settlement";
import { getModeLeaderboard } from "@/lib/games/leaderboard-config";
import type { BrewmasterSubmission } from "@/lib/games/brewmaster-score";
import { replayBrewmaster } from "@/prototypes/brewmaster/replay.mjs";
import { checkAndGrantDailyBonus } from "@/lib/profile/daily-challenge";
import { syncBadgesSafely } from "@/lib/profile/badges-server";

const invalid = { success: false, retryable: false, error: "Le score ne correspond pas au service joué." } as const;

export async function submitBrewmasterScore(input: BrewmasterSubmission) {
  if (!isSessionId(input?.sessionId)) return invalid;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return gameAuthFailure(error);
    if (!await canPlayBrewmasterHero(user.id, input.heroId)) {
      return { success: false, retryable: false, error: "Ce personnage ne fait pas partie de ta collection." } as const;
    }

    const run = replayBrewmaster(input);
    if (!run) return invalid;
    const { bucket } = getModeLeaderboard("brewmaster", input.cefr.toLowerCase(), input.mode)!;
    const difficulty = input.cefr === "A1" ? "easy" : input.cefr === "B2" ? "hard" : "medium";
    const saved = await saveGameScore({
      userId: user.id, slug: "brewmaster", sessionId: input.sessionId,
      difficulty, brewmasterLevel: bucket.cefrLevel, brewmasterMode: input.mode,
      score: run.score, maxScore: null, durationMs: input.ms,
      performance: run.performance, recordEligible: run.recordEligible,
    });
    if (!saved.ok) return { success: false, error: saved.error, retryable: saved.retryable } as const;

    const { rewards, playsToday, previousBest, isNewPersonalBest, isNewGlobalBest, savedAt, level, previousLevel } = saved.receipt;
    const dailyChallenge = await checkAndGrantDailyBonus(user.id, "brewmaster", { eligible: rewards.xpEarned > 0, earnedAt: savedAt });
    const newBadges = await syncBadgesSafely(user.id);
    const newLevel = Math.max(level > previousLevel ? level : 0, dailyChallenge.newLevel ?? 0) || undefined;
    return {
      success: true, score: run.score, recordEligible: run.recordEligible,
      personalBest: run.recordEligible ? Math.max(previousBest ?? 0, run.score) : previousBest ?? 0,
      isNewPersonalBest, isNewGlobalBest, rewards: { ...rewards, playsUsedToday: playsToday + 1, newLevel },
      dailyChallenge, newBadges,
    } as const;
  } catch {
    return interruptedGameSave;
  }
}
