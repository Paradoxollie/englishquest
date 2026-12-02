import assert from "node:assert/strict";
import { CEFR_OPTIONS, createGameState } from "./engine.mjs";
import { ARENAS } from "./arenas.mjs";
import { HEROES } from "./characters.mjs";
import { VOCAB_TOPICS } from "./content-bank.mjs";
import { SURGE_OP, surgeAngle, surgeRecorder, replaySurge } from "./replay.mjs";

let total = 0, correct = 0, naturalEnds = 0;
for (const [i, hero] of HEROES.entries()) {
  for (const [j, level] of CEFR_OPTIONS.entries()) {
    const cfg = { heroId: hero.id, cefr: level.id, arenaId: ARENAS[(i + j) % ARENAS.length].id,
      isCompact: (i + j) % 2 === 0, vocabId: j % 2 ? VOCAB_TOPICS.find(v => v.cefr === level.id).id : null };
    const seed = i * 31 + j + 1;
    const state = createGameState({ ...cfg, seed });
    const recorder = surgeRecorder(state, true);
    for (let frame = 0; frame < 1900 && state.phase !== "ended"; frame++) {
      if (state.phase === "levelup") recorder.action(SURGE_OP.upgrade, 0);
      if (state.phase === "boss-quiz") recorder.action(SURGE_OP.boss, state.bossChallenge.correctIndex);
      if (frame === 180) recorder.action(SURGE_OP.resize, Number(!state.isCompact));
      if (frame % 57 === 0) recorder.action(SURGE_OP.dash);
      if (frame % 113 === 0) recorder.action(SURGE_OP.super);
      const target = state.enemies.find(enemy => enemy.isTarget);
      const aim = target ? Math.atan2(target.y - state.player.y, target.x - state.player.x) : null;
      if (target && frame % 17 === 0) recorder.action(SURGE_OP.fire, surgeAngle(aim), target.id);
      recorder.step({ moveX: Math.sin(frame / 70), moveY: Math.cos(frame / 50), firing: true, aimAngle: aim });
      state.events.length = 0;
    }
    if (state.phase === "ended") naturalEnds++;
    else recorder.action(SURGE_OP.end);
    const input = { ...cfg, ...recorder.result(), score: state.score };
    const replay = replaySurge(input, seed);
    assert.deepEqual(replay, { score: state.score, correct: state.hitsOk + state.bossesDefeated }, hero.id + " " + level.id);
    assert.equal(replaySurge({ ...input, score: input.score + 1 }, seed), null);
    assert.equal(replaySurge({ ...input, heroId: "unknown" }, seed), null);
    correct += replay.correct;
    total++;
  }
}
assert.ok(correct > 0);
console.log(total + " parties rejouées, " + correct + " réponses justes, " + naturalEnds + " fins naturelles.");
