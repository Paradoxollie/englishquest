import assert from "node:assert/strict";
import { availableHints, createRun, redraw, submitWord } from "../../public/inkbound-arena/battle.mjs";
import { isWord } from "../../public/inkbound-arena/lexicon.mjs";
import { arenaSessionRng } from "../../public/inkbound-arena/session-rng.mjs";
import { replayArenaRun } from "../../lib/games/inkbound-arena-replay.mjs";

const sessionId = "170d9be3-1105-4900-8231-29a309c508ca";
const initial = { recentRackKeys: [], recentSuggestions: [], recentBossIds: [] };

export function rejectedWords(rack, count) {
  const words = new Set();
  function visit(prefix, remaining) {
    if (words.size >= count) return;
    if (prefix.length >= 3 && !isWord(prefix)) words.add(prefix);
    for (let i = 0; i < remaining.length && words.size < count; i++) {
      visit(prefix + remaining[i], remaining.slice(0, i) + remaining.slice(i + 1));
    }
  }
  visit("", rack);
  assert.equal(words.size, count);
  return [...words];
}

function verify(difficulty) {
  const fresh = () => createRun({ difficulty, rng: arenaSessionRng(sessionId), ...initial });
  const game = fresh(), moves = [];
  const input = { sessionId, difficulty, initial, moves, ms: 2000, rulesVersion: 2 };
  const first = rejectedWords(game.rack, 1)[0];
  const hp = game.playerHp, rack = game.rack, counter = game.untilCounter;
  moves.push({ word: first });
  assert.equal(submitWord(game, first).scorePenalty, 0);
  assert.deepEqual([game.playerHp, game.score, game.rack, game.untilCounter], [hp - 1, 0, rack, counter]);
  assert.ok(submitWord(game, first.toLowerCase()).repeatedMiss);
  assert.equal(submitWord(game, first[0]).mistakeDamage, 0);
  assert.equal(game.playerHp, hp - 1);
  const word = availableHints(game)[0];
  moves.push({ word });
  assert.equal(submitWord(game, word).kind, "hit");
  assert.equal(submitWord(game, word).kind, "duplicate");
  for (const wrong of rejectedWords(game.rack, game.playerHp)) {
    const life = game.playerHp, score = game.score;
    const result = submitWord(game, wrong);
    moves.push({ word: wrong });
    assert.equal(game.playerHp, life - 1);
    assert.equal(game.score, Math.max(0, score - 2));
    assert.equal(result.mistakeDamage, 1);
    assert.equal(Boolean(result.review), life === 1);
  }
  assert.equal(game.status, "lost");
  const replay = replayArenaRun({ ...input, score: game.score });
  assert.equal(replay.won, false);
  assert.equal(replay.wordsFound, 1);
  assert.equal(replayArenaRun({ ...input, moves: moves.slice(0, -1), score: game.score }), null);
  assert.equal(replayArenaRun({ ...input, moves: [moves[0], ...moves], score: game.score }), null);

  const olderGame = fresh(), olderMoves = [];
  const correct = availableHints(olderGame)[0];
  submitWord(olderGame, correct);
  olderMoves.push({ word: correct, penalty: 0 });
  const penalty = Math.min(2, olderGame.score);
  olderGame.score -= penalty;
  while (olderGame.status === "playing") {
    redraw(olderGame);
    olderMoves.push({ word: null, penalty: olderMoves.length === 1 ? penalty : 0 });
  }
  assert.ok(replayArenaRun({ sessionId, difficulty, initial, moves: olderMoves, score: olderGame.score, ms: 2000 }));
}

if (process.argv[1]?.endsWith("inkbound-mistakes.mjs")) {
  for (const difficulty of ["beginner", "intermediate", "advanced"]) verify(difficulty);
  console.log("PASS Inkbound Arena: lost HP, retry, corrections, fatal mistake and score replay at all three difficulties");
}
