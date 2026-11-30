import assert from "node:assert/strict";
import {
  BIOMES, CHARACTERS, createRun, dismissCoach, pressDive, pressJump,
  releaseDive, releaseJump, setDash, stepRun,
} from "../../prototypes/word-run/engine.mjs";
import { replayWordRun } from "../../lib/games/word-run-score-replay.mjs";

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

const defaults = { level: 1, mode: "words", character: "sam", startPlace: "archives" };
const first = createRun({ ...defaults, rng: random(42) });
const [opening, round] = first.scoreEvents;
const answer = first.challenge.answer;
const wrong = first.challenge.choices.find(choice => !choice.correct).en;
function check(contacts, score, extra = {}) {
  return replayWordRun({ ...defaults, ms: 20_000, events: [opening, round, ...contacts], score, ...extra });
}

assert.equal(check([], 0).performance, 0);
assert.equal(check([[1500, "ring", 0]], 10).recordEligible, false);
assert.equal(check([[8000, "choice", wrong]], 0).recordEligible, false);
assert.equal(check([[8000, "choice", answer]], 140).solved, 1);
const doubled = [[2400, "prize", "double"], [8000, "choice", answer]];
assert.equal(check(doubled, 280).score, 280);
assert.equal(check([...doubled, [14_400, "double-off"], [15_000, "ring", 0]], 290).score, 290);
for (const invalid of [
  check(doubled, 99999),
  check(doubled, 280, { ms: 3000 }),
  check(doubled, 280, { mode: "letters" }),
  check(doubled, 280, { level: 8 }),
  check(doubled, 280, { startPlace: "quais" }),
  check([[1500, "choice", answer]], 140),
  check([[6000, "choice", "A choice from another question"]], 0),
  check([[1000, "prize", "heart"]], 0),
  check([[1000, "boost"]], 35),
  check([[1000, "stomp", true]], 110),
  check([[1000, "ring", 1]], 10),
  check(Array.from({ length: 4 }, (_, i) => [1500 + i * 100, "ring", 0]), 40),
  check([[1000, "hit"], [1010, "hit"]], 0),
  check([[2000, "hit"], [4000, "hit"], [6000, "hit"], [8000, "choice", answer]], 140),
  check([[2000, "prize", "double"], [13_000, "double-off"]], 0),
  check([[2000, "prize", "double"], [15_000, "choice", answer]], 280),
  check([[1500, "award", 100000]], 0),
]) assert.equal(invalid, null);

const modes = ["adventure", "letters", "words", "riddles"];
const contacts = new Set();
let finishes = 0;
for (let seed = 1; seed <= 130; seed++) {
  const options = {
    level: 1 + seed % 7, mode: modes[Math.floor(seed / 4) % modes.length],
    character: CHARACTERS[seed % CHARACTERS.length].id, startPlace: BIOMES[seed % BIOMES.length].id,
  };
  const st = createRun({ ...options, rng: random(seed), coachOnError: seed % 2 === 0,
    boosts: seed % 3 === 0 ? ["shield", "magnet"] : [] });
  for (let tick = 0; tick < 15_500 && st.phase !== "over"; tick++) {
    if (st.phase === "coach") { dismissCoach(st); continue; }
    if (seed % 8 && tick % (11 + seed % 47) === 0) pressJump(st);
    if (tick % 23 === 10) releaseJump(st);
    if (tick % (33 + seed % 53) === 0) pressDive(st);
    if (tick % 77 === 0) releaseDive(st);
    if (seed % 3 === 0) setDash(st, true);
    stepRun(st, 1 / 60);
  }
  const evidence = { ...options, ms: Math.round(st.t * 1000), events: st.scoreEvents, score: st.score };
  for (const [, contact] of st.scoreEvents) contacts.add(contact);
  assert.equal(replayWordRun(evidence)?.score, st.score, `Score after ${options.mode}, seed ${seed}`);
  assert.equal(replayWordRun({ ...evidence, score: st.score + 1 }), null);
  if (st.hearts === 0) finishes++;
}
for (const required of ["round", "boost", "ring", "stomp", "hit", "prize", "letter", "choice"]) assert.ok(contacts.has(required), required);
assert.equal(finishes, 130);
console.log("PASS Word Run scoring: 130 last-heart finishes, all contact types, learning eligibility, exact scores and rejected receipts.");
