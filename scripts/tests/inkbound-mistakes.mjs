import assert from "node:assert/strict";
import {
  availableHints, createRun, idleAttack, nextBoss, previewPower, redraw, submitWord,
} from "../../public/inkbound-arena/battle.mjs";
import { isWord, VALID_TWO_LETTER_WORDS, WORDS } from "../../public/inkbound-arena/lexicon.mjs";
import { VOCAB } from "../../public/inkbound-arena/vocab.mjs";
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

function verifyTwoLetterLexicon() {
  for (const junk of ["AA", "AB", "AE", "CH", "EE", "EF", "GU", "KY", "NY", "OO", "QI", "UG", "UR", "UT", "XU", "ZA", "ZO", "HM", "UH"]) {
    assert.equal(isWord(junk), false, `${junk} must be rejected`);
  }
  const twoInLexicon = WORDS.filter(w => w.length === 2);
  assert.equal(twoInLexicon.length, VALID_TWO_LETTER_WORDS.size);
  for (const real of twoInLexicon) {
    assert.ok(VOCAB[real], `${real} has a French gloss in VOCAB`);
  }
}

function verify(difficulty) {
  const fresh = () => createRun({ difficulty, rng: arenaSessionRng(sessionId), ...initial });
  const game = fresh(), moves = [];
  const input = { sessionId, difficulty, initial, moves, ms: 4000, rulesVersion: 3 };

  // Every rack spawns at least one arcade bonus tile.
  assert.ok(game.tiles.some(t => Boolean(t.bonus)), "arcade bonus tile present on rack");
  assert.ok(previewPower(game, [0, 1, 2, 3]).power >= 6, "live preview computes slot & tile power");

  const first = rejectedWords(game.rack, 1)[0];
  const hp = game.playerHp, rack = game.rack;
  moves.push({ word: first });
  assert.equal(submitWord(game, first).scorePenalty, 0);
  assert.deepEqual([game.playerHp, game.score, game.rack], [hp - 1, 0, rack]);
  assert.ok(submitWord(game, first.toLowerCase()).repeatedMiss);
  assert.equal(submitWord(game, first[0]).mistakeDamage, 0);
  assert.equal(game.playerHp, hp - 1);

  // Valid word hits and triggers turn-by-turn boss counter resolution without premature review.
  const word = availableHints(game).find(w => w.length >= 3) ?? availableHints(game)[0];
  moves.push({ word });
  const hit = submitWord(game, word);
  assert.equal(hit.kind, "hit");
  assert.equal(game.combo, 1);
  assert.equal(Boolean(hit.review), hit.bossDefeated || game.status === "lost");
  assert.equal(submitWord(game, word).kind, "duplicate");

  // Turn timer inactivity triggers a free boss attack and resets combo.
  const beforeIdleHp = game.playerHp;
  const timeoutRes = idleAttack(game);
  moves.push({ timeout: true });
  assert.equal(timeoutRes.kind, "timeout");
  assert.ok(timeoutRes.counterDamage >= 1);
  assert.equal(game.playerHp, beforeIdleHp - timeoutRes.counterDamage);
  assert.equal(game.combo, 0);

  for (const wrong of rejectedWords(game.rack, game.playerHp)) {
    const life = game.playerHp, score = game.score;
    const result = submitWord(game, wrong);
    moves.push({ word: wrong });
    assert.equal(game.playerHp, life - 1);
    assert.equal(game.score, Math.max(0, score - 2));
    assert.equal(result.mistakeDamage, 1);
    assert.equal(Boolean(result.review), life === 1);
    if (life === 1) {
      assert.ok(result.review.allVocab.length >= 5, "end-of-combat review includes all vocabulary words");
      assert.ok(result.review.totalPossibleCount >= result.review.allVocab.length);
    }
  }
  assert.equal(game.status, "lost");

  const replay = replayArenaRun({ ...input, score: game.score });
  assert.ok(replay, "rulesVersion 3 replay succeeds");
  assert.equal(replay.won, false);
  assert.equal(replay.wordsFound, 1);
  assert.equal(replayArenaRun({ ...input, moves: moves.slice(0, -1), score: game.score }), null);
  assert.equal(replayArenaRun({ ...input, moves: [moves[0], ...moves], score: game.score }), null);
  assert.equal(replayArenaRun({ ...input, rulesVersion: 2, score: game.score }), null, "timeout requires v3");

  // Verify full boss defeat produces complete vocabulary review across all racks of the fight.
  const winAct = fresh();
  let clearResult = null;
  while (winAct.status === "playing") {
    const pick = availableHints(winAct).find(w => w.length >= winAct.boss.goalLength) ?? availableHints(winAct)[0];
    clearResult = submitWord(winAct, pick);
  }
  assert.ok(winAct.status === "boss-cleared" || winAct.status === "won");
  assert.ok(clearResult?.review?.played.length >= 1);
  assert.ok(clearResult?.review?.suggestions.length >= 1);
  assert.ok(clearResult?.review?.allVocab.length >= clearResult.review.suggestions.length);
  if (winAct.status === "boss-cleared") assert.equal(nextBoss(winAct), true);

  // Legacy client replay compatibility.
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
  verifyTwoLetterLexicon();
  for (const difficulty of ["beginner", "intermediate", "advanced"]) verify(difficulty);
  console.log("PASS Inkbound Arena: clean 2-letter lexicon, arcade bonuses, boss counter & timer, full review and score replay");
}
