"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gameAuthFailure, interruptedGameSave, saveGameScore } from "@/lib/games/score-settlement";
import { isSessionId } from "@/lib/games/game-session-rules";
import type { WordRunSubmission } from "@/lib/games/word-run-score";
import { replayWordRun } from "@/lib/games/word-run-score-replay.mjs";
import { loadWordRunRoster } from "@/lib/games/word-run-score-roster";
import { checkAndGrantDailyBonus } from "@/lib/profile/daily-challenge";
import { syncBadgesSafely } from "@/lib/profile/badges-server";

const invalid = { success: false, retryable: false, error: "Le score ne correspond pas au parcours joué." } as const;

export async function submitWordRunScore(input: WordRunSubmission) {
  if (!isSessionId(input?.sessionId)) return invalid;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return gameAuthFailure(error);
    const run = replayWordRun(input);
    if (!run) return invalid;
    if (input.character !== "maya" && input.character !== "sam") {
      const roster = await loadWordRunRoster(user.id);
      if (!roster.some(hero => hero.id === input.character && hero.playable)) return invalid;
    }
    const difficulty = input.level <= 2 ? "easy" : input.level <= 5 ? "medium" : "hard";
    const saved = await saveGameScore({
      userId: user.id, slug: "word-run", sessionId: input.sessionId, difficulty,
      wordRunLevel: input.level, wordRunMode: input.mode,
      score: run.score, maxScore: null, durationMs: input.ms,
      performance: run.performance, recordEligible: run.recordEligible,
    });
    if (!saved.ok) return { success: false, error: saved.error, retryable: saved.retryable } as const;
    const { rewards, playsToday, previousBest, isNewPersonalBest, isNewGlobalBest, savedAt, level, previousLevel } = saved.receipt;
    const dailyChallenge = await checkAndGrantDailyBonus(user.id, "word-run", { eligible: rewards.xpEarned > 0, earnedAt: savedAt });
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
