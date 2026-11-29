"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameAuthFailure, interruptedGameSave, saveGameScore } from "@/lib/games/score-settlement";
import { isSessionId } from "@/lib/games/game-session-rules";
import type { ArenaSubmission } from "@/lib/games/inkbound-arena-score";
import { replayArenaRun } from "@/lib/games/inkbound-arena-replay.mjs";
import { gamePerformance } from "@/lib/profile/economy";
import { checkAndGrantDailyBonus } from "@/lib/profile/daily-challenge";
import { syncBadgesSafely } from "@/lib/profile/badges-server";

const difficulties = { beginner: "easy", intermediate: "medium", advanced: "hard" } as const;
const invalid = { success: false, retryable: false, error: "Cette partie ne correspond pas aux combats joués." } as const;

export async function submitInkboundArenaScore(input: ArenaSubmission) {
  if (!isSessionId(input?.sessionId)) return invalid;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return gameAuthFailure(error);

    const run = replayArenaRun(input);
    if (!run) return invalid;
    const difficulty = difficulties[input.difficulty];
    const saved = await saveGameScore({
      userId: user.id, sessionId: input.sessionId, slug: "inkbound-arena", difficulty,
      score: run.score, maxScore: run.bossesCleared, durationMs: input.ms, arenaActs: run.totalBosses,
      performance: gamePerformance.inkboundArena(run.damageDealt, run.totalHp, difficulty),
      recordEligible: run.score > 0,
    });
    if (!saved.ok) return { success: false, error: saved.error, retryable: saved.retryable } as const;
    const { rewards, playsToday, previousBest, isNewGlobalBest, isNewPersonalBest, savedAt, level, previousLevel } = saved.receipt;
    const dailyChallenge = await checkAndGrantDailyBonus(user.id,"inkbound-arena",{ eligible: rewards.xpEarned > 0, earnedAt: savedAt });
    const newBadges = await syncBadgesSafely(user.id);
    const newLevel = Math.max(level > previousLevel ? level : 0, dailyChallenge.newLevel ?? 0) || undefined;
    return {
      success: true, isNewGlobalBest, isNewPersonalBest, personalBest: Math.max(previousBest ?? 0, run.score),
      bestBosses: saved.receipt.bestBosses ?? run.bossesCleared, fastestWinMs: saved.receipt.fastestWinMs ?? null,
      rewards: { ...rewards, playsUsedToday: playsToday + 1, newLevel }, dailyChallenge, newBadges,
    } as const;
  } catch {
    return interruptedGameSave;
  }
}
