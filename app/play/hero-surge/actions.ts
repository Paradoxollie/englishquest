"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameAuthFailure, interruptedGameSave, saveGameScore } from "@/lib/games/score-settlement";
import { isSessionId } from "@/lib/games/game-session-rules";
import { surgeSessionSeed, type SurgeSubmission } from "@/lib/games/hero-surge-score";
import { replaySurge } from "@/prototypes/word-survivor/replay.mjs";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkGameSession, sessionRejectionMessage } from "@/lib/games/game-session-rules";
import { gamePerformance } from "@/lib/profile/economy";
import { checkAndGrantDailyBonus } from "@/lib/profile/daily-challenge";
import { syncBadgesSafely } from "@/lib/profile/badges-server";

export async function submitSurgeScore(input: SurgeSubmission) {
  const invalid = { success: false, error: "Le score ne correspond pas à cette partie." } as const;
  if (!isSessionId(input?.sessionId)) return invalid;
  try {
    const db = await createSupabaseServerClient();
    const { data: { user }, error } = await db.auth.getUser();
    if (error || !user) return gameAuthFailure(error);
    const session = await createSupabaseAdminClient().from("game_sessions").select("id,user_id,game_slug,started_at,used_at")
      .eq("id", input.sessionId).eq("user_id", user.id).eq("game_slug", "hero-surge").maybeSingle();
    if (session.error) return interruptedGameSave;
    // The transaction handles repeat submissions atomically. Check ownership and time before replaying.
    const timing = checkGameSession(session.data && { ...session.data, used_at: null }, {
      userId: user.id, slug: "hero-surge", claimedDurationMs: input.ms, nowMs: Date.now(),
    });
    if (!timing.ok) return { success: false, error: sessionRejectionMessage(timing.reason) } as const;
    const run = replaySurge(input, surgeSessionSeed(input.sessionId));
    if (!run) return invalid;
    const levelIndex = { A1: 1, A2: 2, "A2+": 3, B1: 4, B2: 6 }[input.cefr];
    const recordEligible = run.correct > 0;
    const saved = await saveGameScore({
      userId: user.id, slug: "hero-surge", sessionId: input.sessionId,
      difficulty: levelIndex <= 2 ? "easy" : levelIndex <= 5 ? "medium" : "hard",
      surgeLevel: levelIndex, score: run.score, maxScore: null,
      durationMs: input.ms, recordEligible, performance: gamePerformance.heroSurge(run.correct),
    });
    if (!saved.ok) return { success: false, error: saved.error, retryable: saved.retryable } as const;
    const { rewards, playsToday, previousBest, isNewPersonalBest, isNewGlobalBest, savedAt, level, previousLevel } = saved.receipt;
    const dailyChallenge = await checkAndGrantDailyBonus(user.id, "hero-surge", { eligible: rewards.xpEarned > 0, earnedAt: savedAt });
    const newBadges = await syncBadgesSafely(user.id);
    const newLevel = Math.max(level > previousLevel ? level : 0, dailyChallenge.newLevel ?? 0) || undefined;
    return { success: true, isNewPersonalBest, isNewGlobalBest, recordEligible,
      personalBest: Math.max(previousBest ?? 0, recordEligible ? run.score : 0),
      rewards: { ...rewards, playsUsedToday: playsToday + 1, newLevel }, dailyChallenge, newBadges } as const;
  } catch {
    return interruptedGameSave;
  }
}
