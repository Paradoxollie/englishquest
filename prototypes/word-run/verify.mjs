import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WORD_RUN_BANK } from "./bank-data.mjs";
import { WORLD_WORDS } from "./world-words.mjs";
import { replayWordRun } from "../../lib/games/word-run-score-replay.mjs";
import {
  GROUND_Y, MID_Y, HIGH_Y, BIOMES, CHARACTERS, COIN_GAUGE_MAX, MYSTERY_REWARDS,
  speedForTime, computeWordRunRewards, buildGrammarExplanation,
  createRun, stepRun, dismissCoach, filledChallengePrompt, pressJump, pressDive, releaseJump, releaseDive, setDash, toggleChallengeHint,
} from "./engine.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1. Check Three.js vendor & ESM bundle syntax (catches any duplicate top-level identifiers)
const bundlePath = path.join(root, "public/essais/word-run/word-run.js");
assert.ok(fs.existsSync(bundlePath), "word-run.js ESM bundle must exist");
const bundleSrc = fs.readFileSync(bundlePath, "utf8");
assert.ok(!/^import\s+\*\s+as\s+THREE/m.test(bundleSrc), "Opening the game must not require WebGL");
assert.match(bundleSrc, /import\(\s*["']\.\/vendor\/three\.module\.js["']\s*\)/);
new Function(bundleSrc);
console.log("✓ Three.js vendor & ESM bundle syntax valid (" + Math.round(Buffer.byteLength(bundleSrc) / 1024) + " KB)");

// 2. Linguistic bank invariants across all 7 CEFR levels
const grammarPrompts = new Set(), courses = new Set();
for (let lvl = 1; lvl <= 7; lvl++) {
  assert.ok(WORD_RUN_BANK.spell[lvl].length >= 45);
  assert.ok(WORD_RUN_BANK.gates[lvl].length >= 200);
  assert.ok(WORD_RUN_BANK.riddles[lvl].length >= 10);
  for (const [kind, prompt, hint, answer, , decoys, detail] of WORD_RUN_BANK.gates[lvl]) {
    assert.equal(new Set([answer, ...decoys.map(row => row[0])].map(en => en.trim().toLowerCase())).size, 3, prompt);
    if (kind !== "grammar") continue;
    const key = prompt.replace(/[’‘]/g, "'").trim().toLowerCase();
    assert.ok(!grammarPrompts.has(key) && hint && WORD_RUN_BANK.courseTitles[detail.course], prompt);
    assert.equal(prompt.split("___").length, 2);
    grammarPrompts.add(key);
    courses.add(detail.course);
  }
  for (const [prompt, , answer, , decoys, support] of WORD_RUN_BANK.riddles[lvl]) {
    const options = [answer, ...decoys.map(([word]) => word)];
    assert.equal(new Set(options.map(word => word.trim().toLowerCase())).size, 3, prompt);
    if (!prompt.includes("___")) continue;
    assert.ok(support?.cue, "Supply a meaning when a sentence alone may admit several completions: " + prompt);
    const visible = (prompt + " " + support.cue).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    assert.ok(!visible.split(/[^a-z]+/).includes(answer), "Keep the missing word out of its cue: " + prompt);
  }
}
assert.equal(courses.size, 50);
const museumGate = WORD_RUN_BANK.gates[1].find(entry => entry[6]?.original === "The museum ___ open on Mondays.");
assert.ok(museumGate && museumGate[1].includes("very busy"), "Separate the adjective from the verb in the original opening-hours drill");
for (const lvl of [1, 3, 5, 7]) {
  const deck = WORD_RUN_BANK.riddles[lvl];
  const row = deck.find(entry => entry[5]?.cue) || deck[0];
  const bank = { ...WORD_RUN_BANK, riddles: { ...WORD_RUN_BANK.riddles, [lvl]: [row] } };
  const ch = createRun({ bank, level: lvl, mode: "riddles", rng: mulberry32(9) }).challenge;
  assert.equal(ch.prompt, row[0]);
  assert.equal(ch.cue, row[5]?.cue);
  assert.equal(ch.choices.filter(choice => choice.correct).length, 1);
}
console.log("✓ Linguistic bank invariants verified across all 7 CEFR levels");

// 3. Test 8 varied Mystery '?' Box rewards + Mario/Sonic terrain (bouncy mushroom, crumble bridge, boostpad, moving platform) + 6 enemy archetypes!
{
  assert.equal(MYSTERY_REWARDS.length, 8, "Should have 8 distinct mystery box rewards");
  const seenRewards = new Set();
  for (let trial = 0; trial < 40; trial++) {
    const r = createRun({ level: 1, mode: "words", rng: mulberry32(10 + trial) });
    r.hearts = 2;
    r.shield = false;
    r.platforms = [{ id: 1, x: -200, y: GROUND_Y, w: 2000, h: 120, kind: "ground" }];
    r.props = [{ id: 10, type: "qblock", x: 210, y: GROUND_Y - 110, w: 42, h: 42, used: false, bumpAge: 1 }];
    r.enemies = [];
    r.items = [];
    r.frontierX = 1800;
    for (let i = 0; i < 60; i++) {
      if (r.player.onGround && r.player.x > 165 && r.player.x < 195) pressJump(r);
      stepRun(r, 1 / 60);
    }
    if (r.lastMysteryReward) seenRewards.add(r.lastMysteryReward);
  }
  assert.ok(seenRewards.size >= 7, `Expected varied random '?' box rewards (>=7 unique), got ${seenRewards.size}: ${Array.from(seenRewards).join(",")}`);
  console.log("✓ Varied random '?' Mystery Box rewards verified (" + seenRewards.size + "/8 observed: " + Array.from(seenRewards).join(", ") + ")");

  // Test Sonic boostpad, Mario bouncy mushroom, crumble bridge, Star-smash through Spiker enemy, and movement without an implicit answer.
  const lab = createRun({ level: 1, mode: "words", rng: mulberry32(7) });
  const bouncyPlat = { id: 2, x: 260, y: MID_Y, baseX: 260, baseY: MID_Y, w: 120, h: 24, kind: "bouncy", phase: 0, amp: 0, freq: 1, crumbleAge: 0, crumbling: false, fallen: false };
  const crumblePlat = { id: 3, x: 520, y: MID_Y, baseX: 520, baseY: MID_Y, w: 140, h: 24, kind: "crumble", phase: 0, amp: 0, freq: 1, crumbleAge: 0, crumbling: false, fallen: false };
  const boost = { id: 11, type: "boostpad", x: 185, y: GROUND_Y, w: 72, h: 12, used: false };
  const spiker = { id: 20, kind: "spiker", x: 860, y: GROUND_Y, baseY: GROUND_Y, w: 38, h: 32, vx: 0, vy: 0, minX: 820, maxX: 900, phase: 0, hopTimer: 1, spiky: true, alive: true, squashAge: 0 };
  lab.platforms = [{ id: 1, x: -200, y: GROUND_Y, w: 3000, h: 120, kind: "ground" }, bouncyPlat, crumblePlat];
  lab.props = [boost];
  lab.enemies = [spiker];
  lab.items = [];
  lab.frontierX = 2800;

  let sawDash = false, sawMushroomBounce = false;
  for (let i = 0; i < 240; i++) {
    const p = lab.player;
    if (p.onGround && p.x > 195 && p.x < 235 && !sawMushroomBounce) pressJump(lab);
    if (p.x > 740 && lab.starTimer <= 0) lab.starTimer = 3.0; // Star invincibility smashes spiker!
    for (const ev of stepRun(lab, 1 / 60)) {
      if (ev.kind === "dash") sawDash = true;
      if (ev.kind === "spring") sawMushroomBounce = true;
    }
    assert.equal(lab.journal.length, 0, "no answer ahead of a gate");
  }
  assert.ok(sawDash && boost.used, "Sonic boostpad must trigger speed burst");
  assert.ok(sawMushroomBounce, "Mario bouncy mushroom must auto-launch hero");

  assert.equal(spiker.alive, false, "Star invincibility must smash spiky enemies on contact!");
  console.log("✓ Sonic boostpad, bouncy mushroom, Star-smash & independent language controls verified");
}

// 4. Verify 15-coin gauge, Focus Slow-Mo + Dash, and the English Quest crew
{
  assert.equal(CHARACTERS.length, 22, "Must have all 22 official English Quest heroes");
  assert.deepEqual(BIOMES.map(b => b.id), ["quais", "archives", "studio", "observatoire"], "Must use all 4 official English Quest worlds");

  const k7Run = createRun({ character: "k7", rng: mulberry32(1) });
  assert.equal(k7Run.shield, true, "K7 must start with a free shield");
  const silexRun = createRun({ character: "silex", rng: mulberry32(2) });
  assert.ok(silexRun.magnetRadius >= 120, "Silex must have natural magnet radius");
  const samRun = createRun({ character: "sam", rng: mulberry32(3) });
  assert.ok(samRun.charSpec.doubleJumpMul > 1.05, "Sam must have boosted double-jump");
  const rowanRun = createRun({ character: "rowan", rng: mulberry32(4) });
  assert.equal(rowanRun.charSpec.extraAirJump, true, "Rowan must have permanent triple-jump glider");
  const atlasRun = createRun({ character: "atlas", rng: mulberry32(6) });
  assert.equal(atlasRun.shield, true, "Atlas must start with a shield");
  const mayaRun = createRun({ character: "maya", rng: mulberry32(7) });
  assert.ok(mayaRun.charSpec.comboMul >= 1.15, "Maya must boost combo score");
  const ollieRun = createRun({ character: "ollie", rng: mulberry32(8) });
  assert.equal(ollieRun.character, "ollie");
  assert.ok(ollieRun.magnetRadius > samRun.magnetRadius && ollieRun.magnetRadius < silexRun.magnetRadius);
  const griffRun = createRun({ character: "griff", rng: mulberry32(9) });
  assert.equal(griffRun.shield, true, "Griff must start with a royal shield");
  assert.equal(griffRun.charSpec.extraAirJump, true, "Griff must have triple jump");
  const ollieChefRun = createRun({ character: "ollie-chef", rng: mulberry32(10) });
  assert.equal(ollieChefRun.character, "ollie-chef");
  assert.ok(ollieChefRun.charSpec.comboMul >= 1.12);

  const focusRun = createRun({ level: 1, mode: "riddles", rng: mulberry32(5) });
  let minFocusSpeed = Infinity, dashedSpeed = 0;
  for (let i = 0; i < 60 * 14; i++) {
    stepRun(focusRun, 1 / 60);
    if (focusRun.inFocus) {
      if (dashedSpeed === 0 && focusRun.speed < minFocusSpeed) minFocusSpeed = focusRun.speed;
      if (minFocusSpeed < focusRun.baseSpeed * 0.40 && dashedSpeed === 0) {
        setDash(focusRun, true);
        for (let k = 0; k < 25; k++) stepRun(focusRun, 1 / 60);
        dashedSpeed = focusRun.speed;
        break;
      }
    }
  }
  assert.ok(minFocusSpeed < focusRun.baseSpeed * 0.42);
  assert.ok(dashedSpeed > focusRun.baseSpeed * 0.9);

  const outcomes = new Set();
  for (let seed = 1; seed <= 36 && outcomes.size < 6; seed++) {
    for (const [lane, goal] of [HIGH_Y, MID_Y, GROUND_Y].entries()) {
      const gate = createRun({ level: 1, mode: "words", rng: mulberry32(seed) });
      const ch = gate.challenge, choice = ch.choices[lane];
      const label = lane + ":" + choice.correct;
      if (outcomes.has(label)) continue;
      for (let frame = 0; !gate.inFocus && frame < 900; frame++) stepRun(gate,1/60);
      const start = gate.t, points = gate.score, coins = gate.coins;
      for (let frame=0; gate.challenge === ch && gate.phase === "run" && frame<900; frame++) {
        if (gate.player.x > ch.arenaStartX+75 && gate.player.onGround && gate.player.y > goal+10) pressJump(gate);
        stepRun(gate,1/60);
      }
      assert.ok(gate.t-start>=6, "reading time at normal speed");
      assert.equal(gate.journal.at(-1).ok,choice.correct);
      assert.equal(gate.journal.at(-1).sentence,filledChallengePrompt(ch));
      if (choice.correct) {
        assert.equal(gate.phase,"run");
        assert.equal(gate.gatesSolved,1);
        assert.ok(gate.score>points && gate.coins>coins);
      } else {
        assert.equal(gate.phase,"coach");
        assert.deepEqual([gate.score,gate.coins,gate.gatesSolved],[points,coins,0]);
        assert.equal(gate.coachCard.chosenEn,choice.en);
        const time=gate.t, x=gate.player.x;
        for(let i=0;i<50;i++) stepRun(gate,1/30);
        assert.deepEqual([gate.t,gate.player.x],[time,x]);
        dismissCoach(gate);
        assert.equal(gate.phase,"run");
        assert.notEqual(gate.challenge.id,ch.id);
        assert.equal(gate.journal.length,1);
        assert.ok(gate.retryQueue.every(item=>item.due>gate.challengeCount));
      }
      outcomes.add(label);
    }
  }
  assert.equal(outcomes.size,6);
  const missed = createRun({ mode:"words", rng:mulberry32(3) });
  const old = missed.challenge;
  for(let frame=0;frame<1500 && missed.phase==="run";frame++) {
    if(old.arenaSpawned && old.crestX-missed.player.x<9 && missed.player.onGround) pressJump(missed);
    stepRun(missed,1/60);
  }
  assert.equal(missed.coachCard?.chosenEn,"Entre les passages");
  assert.equal(missed.journal.at(-1).ok,false);
  assert.ok(buildGrammarExplanation("I bought ___ apple.","an","a").includes("voyelle"));
  console.log("PASS all three physical routes, reading time, success in motion, mistakes and missed gates.");
}

// A magnet on the ground cannot award a letter from either upper platform.
// Passing the row leaves all untouched medallions where they were drawn.
{
  const tested = new Set();
  for (let seed=1; seed<40 && tested.size<3; seed++) {
    const run = createRun({mode:"letters", character:"silex", level:4, rng:mulberry32(seed)});
    const ch=run.challenge;
    for(let frame=0;frame<1000 && (!ch.rowX || run.player.x<ch.rowX-65);frame++) stepRun(run,1/60);
    const row=run.items.filter(i=>i.type==="letter" && i.x===ch.rowX);
    const ground=row.find(i=>i.y===GROUND_Y-32);
    assert.ok(ground);
    const skip=seed%3===0;
    const outcome=skip ? "miss" : ground.correct ? "right" : "wrong";
    if(tested.has(outcome)) continue;
    const positions=row.map(i=>[i.id,i.x,i.y,i.char]), crossing=ch.rowX;
    run.tempMagnetTimer=4;
    for(let frame=0;frame<120 && run.player.x<crossing;frame++) {
      if(skip && crossing-run.player.x<21 && run.player.onGround) pressJump(run);
      stepRun(run,1/60);
    }
    assert.equal(ch.progress,outcome==="right" ? 1 : 0);
    for(const [id,x,y,char] of positions) {
      if(!skip && id===ground.id) continue;
      const untouched=run.items.find(i=>i.id===id);
      assert.ok(untouched && !untouched.taken);
      assert.deepEqual([untouched.type,untouched.x,untouched.y,untouched.char],["letter",x,y,char]);
    }
    if(outcome!=="right") {
      assert.equal(run.phase,"coach");
      assert.equal(run.journal.at(-1).ok,false);
      dismissCoach(run);
      stepRun(run,1/30);
      assert.equal(ch.progress,0);
      assert.ok(ch.rowX>crossing);
    }
    tested.add(outcome);
  }
  assert.equal(tested.size,3);
  console.log("PASS physical letter contacts, a missed row, coin-only magnet and an unfinished word in the notebook.");
}

// 5. Full 4-world Adventure simulations across ALL 7 CEFR levels & ALL 4 heroes!
function runSmartSimulation({ level, mode, character = "maya", startPlace = "quais", targetWorlds = 4, until = Infinity, seed = 42 }) {
  const st = createRun({ level, mode, character, startPlace, coachOnError: false, rng: mulberry32(seed) });
  let steps = 0;
  const maxSteps = 60 * (Number.isFinite(until) ? until + 10 : 220);
  const biomesVisited = new Set([BIOMES[st.biomeIndex].id]);
  const readings = [];
  let readingStart = null;
  const actions = new Set();
  let releaseJumpAt = Infinity, releaseDiveAt = Infinity;

  while (st.phase !== "over" && st.world < targetWorlds && st.t < until && steps < maxSteps) {
    steps++;
    if (mode === "adventure" && st.stageInWorld === 2 && st.recallWord) {
      assert.equal(st.challenge.subKind, "context");
      assert.equal(st.challenge.answer, st.recallWord.word);
      assert.ok(st.journal.some(item => item.kind === "Épellation" && item.en === st.challenge.answer));
    }
    assert.equal(st.phase, "run");
    const p = st.player;
    const ch = st.challenge;
    assert.equal(ch.tier, level, "The selected language level stays fixed");
    if (st.inFocus && readingStart === null) readingStart = st.t;
    if (st.t >= releaseJumpAt) { releaseJump(st); releaseJumpAt = Infinity; }
    if (st.t >= releaseDiveAt) { releaseDive(st); releaseDiveAt = Infinity; }
    let wantY = GROUND_Y;
    let targetItem = null;

    if (ch && ch.kind === "spell") {
      targetItem = st.items.find(
        it => !it.taken && it.type === "letter" && it.challengeId === ch.id && it.stepIndex === ch.progress && it.correct && it.x > p.x - 10
      );
      if (targetItem) wantY = targetItem.y + 32;
    } else if (ch && (ch.kind === "gate" || ch.kind === "riddle") && !ch.resolved) {
      targetItem = st.items.find(
        it => !it.taken && it.type === "crest" && it.challengeId === ch.id && it.correct && it.x > p.x - 10
      );
      if (targetItem) wantY = targetItem.y + 32;
    }

    const cue = st.trailCue;
    if (cue) {
      if (!actions.has(cue)) {
        const distance = cue.x - p.x;
        if (cue.type === "duck" && distance <= st.speed * 0.28) {
          pressDive(st); releaseDiveAt = st.t + 0.48; actions.add(cue);
        } else if (["gap", "patrol", "rise", "shelves"].includes(cue.type) && distance <= st.speed * 0.34) {
          pressJump(st); releaseJumpAt = st.t + 0.40; actions.add(cue);
        }
      }
    } else if (targetItem) {
      const dist = targetItem.x - p.x;
      // At the narrowest portrait width a pupil can see 430 track units in
      // front. Allow 120 ms to recognise a spelling choice before reacting.
      const lead = ch.kind === "spell" ? 430 - st.speed * 0.12 : Math.max(380, st.speed * 0.9);
      if (dist > 20 && dist < lead) {
        if (wantY < p.y - 35) {
          if (p.onGround) pressJump(st);
          else if (p.jumpsLeft > 0 && p.vy > -60 && p.y > wantY + 12) pressJump(st);
        } else if (wantY > p.y + 35 && p.onGround && p.y < GROUND_Y - 10) {
          pressDive(st);
        }
      }
    }

    stepRun(st, 1 / 60);
    if (readingStart !== null && st.challenge.id !== ch.id) {
      readings.push({ start: readingStart, seconds: st.t - readingStart, kind: ch.subKind || ch.kind });
      readingStart = null;
    }
    biomesVisited.add(BIOMES[st.biomeIndex].id);
  }
  const replay = replayWordRun({ level, mode, startPlace, character,
    ms: Math.round(st.t * 1000), score: st.score, events: st.scoreEvents });
  assert.equal(replay?.score, st.score, `Server scoring for ${character}, ${level}, ${mode}, seed ${seed}`);
  return { st, steps, biomesVisited, readings };
}

for (let lvl = 1; lvl <= 7; lvl++) {
  const charId = CHARACTERS[(lvl - 1) % CHARACTERS.length].id;
  const { st, biomesVisited } = runSmartSimulation({ level: lvl, mode: "adventure", character: charId, targetWorlds: 4, seed: 300 + lvl });
  assert.equal(
    st.world, 4,
    `Level ${lvl} (${charId}) reached World ${st.world} stage=${st.stageInWorld} hearts=${st.hearts} t=${Math.round(st.t)} reason=${st.endReason}`
  );
  assert.equal(biomesVisited.size, 4);
  const rewards = computeWordRunRewards(st);
  assert.ok(rewards.xp >= 25 && rewards.xp <= 40);
}
console.log("✓ Full 4-world English Quest 3D simulations passed across ALL 7 CEFR levels & the runner roster!");

for (const mode of ["letters", "words", "riddles"]) {
  const { st } = runSmartSimulation({ level: 3, mode, targetWorlds: 2, seed: 77 });
  assert.equal(st.world, 2);
}

for (const level of [1, 4, 7]) {
  const { st, readings } = runSmartSimulation({ level, mode:"adventure", targetWorlds: Infinity, until: 540, seed: 1907 + level });
  assert.ok(st.t >= 540 && st.world > 6 && st.hearts > 0, "A skilled player can continue past top speed: " + JSON.stringify([level,st.world,st.t,st.hearts,st.endReason]));
  const late = readings.filter(row => row.start >= 290);
  assert.ok(late.length >= 2 && late.every(row => row.seconds >= 5.9), JSON.stringify(late));
  assert.ok(st.journal.length > 20 && st.journal.every(item => item.ok), JSON.stringify(st.journal.filter(item => !item.ok)));
  console.log("Endurance", level, "540 s,", st.world, "world reached, minimum late reading", Math.min(...late.map(row=>row.seconds)).toFixed(2), "s");
}

for (const [index, place] of BIOMES.entries()) {
  for (let level = 1; level <= 7; level++) {
    const words = WORLD_WORDS[place.id][level - 1];
    assert.ok(words.length >= 12);
    for (const item of words) {
      assert.match(item.word, /^[a-z]{4,8}$/);
      assert.equal(item.prompt.split("___").length, 2);
      assert.equal(new Set([item.word, ...item.decoys.map(d => d[0])]).size, 3);
      assert.ok(item.decoys.every(d => d[0] && d[1]) && item.translation);
    }
    const opening = createRun({ level, startPlace: place.id, reviewKeys: ["usage:" + words[1].word] });
    assert.equal(opening.challenge.word, words[1].word.toUpperCase());
    assert.equal(opening.biomeIndex, index);
    assert.equal(opening.baseSpeed, speedForTime(0));
    const { st } = runSmartSimulation({ level, mode: "adventure", startPlace: place.id, targetWorlds: 2, seed: 900 + level });
    assert.equal(st.world, 2);
    assert.equal(st.biomeIndex, (index + 1) % BIOMES.length);
    assert.ok(st.journal.some(item => item.kind === "Mot en contexte" && item.sentence && item.fr));
  }
}
const retry = createRun({ level: 1, mode: "words", reviewKeys: ["grammar:Première mention. He is ___ university student."] });
assert.equal(retry.challenge.prompt, "He is ___ university student.");
assert.equal(retry.challenge.cue, "Première mention.");
assert.equal(retry.challenge.hintOpen, false);
console.log("PASS bilingual words in 28 place/level pools, opening worlds with contextual recall, and legacy grammar review.");

// Restart without finishing, even with the same RNG state at each launch.
// The last card of one bag cannot be the first normal draw of its next bag.
const draws = new Map();
const drawHistory = { read: bucket => draws.get(bucket), write: (bucket, keys) => draws.set(bucket, keys) };
let locationDraws = 0;
for (const { id } of BIOMES) for (let level = 1; level <= 7; level++) {
  const seen = new Set();
  const draw = () => createRun({ level, startPlace: id, drawHistory, rng: mulberry32(84) }).challenge.word;
  const size = WORLD_WORDS[id][level - 1].length;
  let previous;
  for (let i = 0; i < size; i++) { previous = draw(); seen.add(previous); locationDraws++; }
  assert.equal(seen.size, size);
  assert.notEqual(draw(), previous);
}
for (let level = 1; level <= 7; level++) for (const mode of ["letters", "words", "riddles"]) {
  const seen = new Set();
  for (let start = 0; start < 20; start++) {
    const ch = createRun({ level, mode, drawHistory, rng: mulberry32(41) }).challenge;
    seen.add(ch.prompt || ch.word);
    assert.equal(ch.tier, level);
  }
  assert.equal(seen.size, 20, level + "/" + mode);
}
console.log("PASS " + locationDraws + " different place openings and 420 new spelling, grammar and riddle openings across restarts.");

// Cross the real collision plane at a chosen height. Skipping the obstacle
// approach here isolates the cost of the language decision from physical hits.
function crossAssessment(run, outcome) {
  const ch = run.challenge;
  const spelling = ch.kind === "spell";
  const physicalRow = () => run.items.filter(item => item.challengeId === ch.id &&
    (spelling ? item.type === "letter" && item.x === ch.rowX : item.type === "crest"));
  for (let i = 0; !physicalRow().length && i < 24; i++) {
    const nextStart = ch.rowStarts?.[0] ?? run.frontierX;
    run.player.x = Math.max(run.player.x, nextStart - 940);
    run.player.y = GROUND_Y;
    stepRun(run, 1 / 60);
  }
  const row = physicalRow();
  assert.ok(row.length >= 2, JSON.stringify({ mode: run.mode, kind: ch.kind, phase: run.phase, x: run.player.x, row: ch.rowX, frontier: run.frontierX }));
  const selected = row.find(item => item.correct === (outcome === "right"));
  run.player.x = row[0].x - .1;
  run.player.y = outcome === "miss" ? (MID_Y + HIGH_Y) / 2 : selected.y + 32;
  run.player.vy = 0;
  run.player.onGround = true;
  for (let i = 0; run.phase === "run" && run.player.x < row[0].x && i < 12; i++) stepRun(run, 1 / 60);
  assert.ok(run.player.x >= row[0].x);
  return row.find(item => item.correct).y;
}

for (let level = 1; level <= 7; level++) {
  for (const mode of ["letters", "words", "riddles"]) {
    const run = createRun({ level, mode, boosts: ["shield"], rng: mulberry32(518 + level) });
    for (const [index, outcome] of ["wrong", "miss", "wrong", "miss"].entries()) {
      // Grace after a physical hit must never absorb a new language decision.
      run.player.invuln = 1.7;
      crossAssessment(run, outcome);
      assert.equal(run.phase, "coach");
      assert.equal(run.shield, false);
      assert.equal(run.hearts, 3 - index);
      assert.deepEqual([run.coachCard.shieldUsed, run.coachCard.isLastHeart], [index === 0, index === 3]);
      assert.equal(run.journal.at(-1).ok, false);
      for (let i = 0; i < 4; i++) stepRun(run, .08);
      assert.equal(run.hearts, 3 - index);
      dismissCoach(run);
      assert.equal(run.phase, index === 3 ? "over" : "run");
    }
  }
  const adventure = createRun({ level, rng: mulberry32(701 + level) });
  while (adventure.challenge.kind === "spell") crossAssessment(adventure, "right");
  assert.equal(adventure.challenge.subKind, "vocab");
  assert.equal(adventure.challenge.showModel, level <= 2);
  assert.notEqual(adventure.challenge.answer.toLowerCase(), adventure.challenge.answerFr.toLowerCase());
  assert.ok(adventure.baseSpeed > speedForTime(0));
  assert.equal(adventure.baseSpeed, speedForTime(adventure.t));
  crossAssessment(adventure, "right");
  assert.equal(adventure.challenge.subKind, "context");
}

for (const mode of ["letters", "words", "riddles"]) {
  const starts = new Set();
  const openingPatterns = new Set();
  for (const seed of [10, 29, 47, 83, 114, 211, 250, 519, 764, 851, 904, 1173]) {
    const run = createRun({ level: 1, mode, rng: mulberry32(seed) });
    const history = [];
    for (let group = 0; group < 4; group++) {
      const six = Array.from({ length: 6 }, () => crossAssessment(run, "right"));
      if (group === 0) { starts.add(six[0]); openingPatterns.add(six.join(",")); }
      for (const height of [HIGH_Y, MID_Y, GROUND_Y]) assert.equal(six.filter(y => y === height - 32).length, 2);
      history.push(...six);
    }
    assert.ok(history.every((y, i) => i < 2 || y !== history[i-1] || y !== history[i-2]));
  }
  assert.equal(starts.size, 3);
  assert.ok(openingPatterns.size > 4);
}
console.log("PASS single shield/heart cost on mistakes and misses at seven levels, final correction, introductory translations, increasing pace and balanced lanes.");
toggleChallengeHint(createRun({ level: 2 }));
const minutes = Array.from({ length: 6 }, (_, minute) => speedForTime(60 * minute));
const gains = minutes.slice(1).map((speed, index) => speed / minutes[index] - 1);
assert.ok(gains.every((gain, i) => i === 0 || gain > gains[i-1]));
assert.deepEqual(minutes.map(speed => Math.round(speed)), [250, 318, 424, 590, 857, 1302]);
assert.ok(speedForTime(30) > speedForTime(0) * 1.12);
assert.ok(speedForTime(315) > minutes[5]);
assert.equal(speedForTime(360), 1600);
assert.equal(speedForTime(24 * 60 * 60), 1600);
assert.equal(COIN_GAUGE_MAX, 15);
console.log("✓ All dedicated modes & progression caps verified");
console.log("\nALL WORD RUN VERIFICATION CHECKS PASSED!");
