"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameAuthFailure, interruptedGameSave, saveGameScore } from "@/lib/games/score-settlement";
import { isSessionId } from "@/lib/games/game-session-rules";
import { trackSessionSeed, type TrackSubmission } from "@/lib/games/mind-the-track-score";
import { replayTrack } from "@/prototypes/mind-the-track/replay.mjs";
import bank from "@/prototypes/mind-the-track/replay-bank.json";
import { gamePerformance } from "@/lib/profile/economy";
import { checkAndGrantDailyBonus } from "@/lib/profile/daily-challenge";
import { syncBadgesSafely } from "@/lib/profile/badges-server";

export async function submitTrackScore(input: TrackSubmission) {
  const invalid = { success: false, error: "Le score ne correspond pas à cette partie." } as const;
  if (!isSessionId(input?.sessionId)) return invalid;
  try {
    const db = await createSupabaseServerClient();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user) return gameAuthFailure(error);
    const run = replayTrack(bank, input, trackSessionSeed(input.sessionId));
    if (!run) return invalid;
    const saved = await saveGameScore({
      userId: user.id, slug: "mind-the-track", sessionId: input.sessionId,
      difficulty: input.level <= 2 ? "easy" : input.level <= 5 ? "medium" : "hard",
      trackLevel: input.level, trackMode: input.mode, score: run.score, maxScore: null,
      durationMs: input.ms, recordEligible: run.recordEligible, performance: gamePerformance.mindTheTrack(run.correct),
      focus: { course: input.course, correct: run.correct },
    });
    if (!saved.ok) return { success: false, error: saved.error, retryable: saved.retryable } as const;
    const { rewards, playsToday, previousBest, isNewPersonalBest, isNewGlobalBest, savedAt, level, previousLevel } = saved.receipt;
    const dailyChallenge = await checkAndGrantDailyBonus(user.id, "mind-the-track", { eligible: rewards.xpEarned > 0, earnedAt: savedAt });
    const newBadges = await syncBadgesSafely(user.id);
    const newLevel = Math.max(level > previousLevel ? level : 0, dailyChallenge.newLevel ?? 0) || undefined;
    return { success: true, isNewPersonalBest, isNewGlobalBest, recordEligible: run.recordEligible,
      personalBest: Math.max(previousBest ?? 0, run.recordEligible ? run.score : 0),
      rewards: { ...rewards, playsUsedToday: playsToday + 1, newLevel }, dailyChallenge, newBadges } as const;
  } catch {
    return interruptedGameSave;
  }
}
