import {
  BOSS_MEMORY_LIMIT, BOSS_ROSTER, RACK_MEMORY_LIMIT,
  createRun, idleAttack, nextBoss, redraw, submitWord,
} from "../../public/inkbound-arena/battle.mjs";
import { arenaSessionRng } from "../../public/inkbound-arena/session-rng.mjs";

const difficulties = new Set(["beginner", "intermediate", "advanced"]);
const bossIds = new Set(BOSS_ROSTER.map(boss => boss.id));
const count = n => Number.isSafeInteger(n) && n >= 0;

function strings(values, limit, pattern) {
  return Array.isArray(values) && values.length <= limit && values.every(value => typeof value === "string" && pattern.test(value));
}

/** Replay only terminal, session-seeded battles. Gold, XP, damage, acts and
 * records are calculated from the engine; the browser supplies its inputs. */
export function replayArenaRun(input) {
  if (!input || !difficulties.has(input.difficulty) || !count(input.ms) || input.ms > 7_200_000 ||
      !count(input.score) || !Array.isArray(input.moves) || input.moves.length === 0 || input.moves.length > 1024) return null;
  if (input.rulesVersion !== undefined && input.rulesVersion !== 2 && input.rulesVersion !== 3) return null;
  const legacy = input.rulesVersion === undefined;
  const initial = input.initial;
  if (!initial || !strings(initial.recentRackKeys, RACK_MEMORY_LIMIT, /^[A-Z]{6,8}$/) ||
      !strings(initial.recentSuggestions, 96, /^[A-Z]{2,8}$/) || !strings(initial.recentBossIds, BOSS_MEMORY_LIMIT, /^[a-z]{1,12}$/) ||
      !initial.recentBossIds.every(id => bossIds.has(id))) return null;

  const game = createRun({
    rng: arenaSessionRng(input.sessionId),
    difficulty: input.difficulty,
    recentRackKeys: initial.recentRackKeys,
    recentSuggestions: initial.recentSuggestions,
    recentBossIds: initial.recentBossIds,
  });

  let timeouts = 0;
  for (const move of input.moves) {
    if (game.status !== "playing" || !move) return null;
    if (legacy) {
      // Older clients grouped their score deductions with the next completed turn.
      if (!count(move.penalty) || move.penalty > game.score) return null;
      game.score -= move.penalty;
    } else if (move.penalty !== undefined) return null;

    if (move.timeout === true) {
      if (input.rulesVersion !== 3 || move.word !== undefined || ++timeouts > 96) return null;
      idleAttack(game);
    } else if (move.word === null) {
      redraw(game);
    } else {
      if (typeof move.word !== "string" || !/^[A-Z]{2,8}$/.test(move.word)) return null;
      const result = submitWord(game, move.word);
      if (result.kind !== "hit" && (legacy || !result.mistakeDamage)) return null;
    }
    if (game.status === "boss-cleared") nextBoss(game);
  }

  // The active clock pauses on review cards. Allow fast keyboard or assistive
  // input, while rejecting a zero-time campaign in speed records.
  if ((game.status !== "won" && game.status !== "lost") || game.score !== input.score ||
      input.ms < game.usedWords.size * 80) return null;

  const totalHp = game.bosses.reduce((sum, boss) => sum + boss.hp, 0);
  const remainingHp = game.bossHp + game.bosses.slice(game.bossIndex + 1).reduce((sum, boss) => sum + boss.hp, 0);
  return {
    score: game.score,
    bossesCleared: game.bossesCleared,
    totalBosses: game.bosses.length,
    damageDealt: totalHp - remainingHp,
    totalHp,
    wordsFound: game.usedWords.size,
    won: game.status === "won",
  };
}
