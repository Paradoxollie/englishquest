import assert from "node:assert/strict";
import {
  CHARACTERS, GROUND_Y, createRun, pressDive, pressJump, releaseDive,
  releaseJump, speedForTime, stepRun, strideCyclesPerSecond,
} from "./engine.mjs";
import { visibleTrackFloor } from "./scenery.mjs";
import { paperPose, runnerShadowHeight } from "./paper-hero.mjs";

// A landing starts on a contact drawing. The cycle only runs while the runner
// can take a step, independent of position, renderer or a stopped reading clock.
{
  const state = createRun({ level: 1, mode: "letters", character: "maya", rng: () => 0.49 });
  const p = state.player;
  for (let i = 0; i < 12; i++) stepRun(state, 1 / 120);
  const takeoff = p.strideCycle;
  assert.ok(takeoff > 0 && takeoff < 0.5);
  pressJump(state);
  stepRun(state, 1 / 120);
  assert.equal(paperPose(p), "jump");
  assert.ok(runnerShadowHeight(state) > 0);
  releaseJump(state);
  for (let i = 0; !p.onGround && i < 250; i++) {
    assert.equal(p.strideCycle, takeoff);
    stepRun(state, 1 / 120);
  }
  assert.equal(runnerShadowHeight(state), 0);
  assert.equal(paperPose(p), "run");
  assert.equal(p.strideCycle, .5);
  pressDive(state);
  assert.equal(paperPose(p), "slide");
  for (let i = 0; i < 80; i++) stepRun(state, 1 / 120);
  assert.equal(paperPose(p), "slide");
  assert.equal(p.strideCycle, 0.5);
  releaseDive(state);
  for (let i = 0; p.slideTimer > 0 && i < 80; i++) stepRun(state, 1 / 120);
  assert.equal(paperPose(p), "run");
  assert.equal(p.strideCycle, 0);
  state.phase = "study";
  stepRun(state, 0.08);
  assert.equal(p.strideCycle, 0);
  const reading = strideCyclesPerSecond(speedForTime(0) * 0.27);
  const normal = strideCyclesPerSecond(speedForTime(0));
  const sprint = strideCyclesPerSecond(speedForTime(600) * 1.28);
  assert.ok(0 < reading && reading < normal && normal < sprint && sprint * 8 < 22);
  console.log("PASS running cadence, airborne phase, alternate landing contacts, slide release and reading pause.");
}

// The unplayed part of a spelling must already be on screen when the runner
// reaches the first letter. Crossing it must not suddenly extend the ledges.
{
  const state = createRun({ level: 1, mode: "letters", character: "maya", rng: () => 0.49 });
  const ch = state.challenge;
  assert.ok(ch.word.length >= 3 && ch.rowX != null);
  const firstRowX = ch.rowX;
  const futureTerrain = () => state.platforms.filter(platform => platform.x > firstRowX);
  const ledges = futureTerrain().filter(platform => platform.kind === "ledge");
  assert.equal(ledges.length, (ch.word.length - 1) * 2);
  for (const height of new Set(ledges.map(platform => platform.y))) {
    const lane = state.platforms.filter(platform => platform.kind === "ledge" && platform.y === height && platform.w > 200);
    assert.equal(lane.length, ch.word.length);
    for (let i = 1; i < lane.length; i++) assert.equal(lane[i - 1].x + lane[i - 1].w, lane[i].x);
  }
  const planned = futureTerrain().map(platform => platform.id);
  const frontier = state.frontierX;
  state.player.x = firstRowX - 0.1;
  state.player.y = state.items.find(item => item.x === firstRowX && item.correct).y + 32;
  stepRun(state, 1 / 60);
  assert.equal(ch.progress, 1);
  assert.equal(state.frontierX, frontier);
  assert.deepEqual(futureTerrain().map(platform => platform.id), planned);
  assert.ok(ch.rowX > firstRowX && ch.rowX < frontier);
}

// In particular, an ultrawide view can see further than the physics preloads.
// The visible floor keeps extending there. Only a real jump may interrupt it.
const pits = [{ start: 245, end: 321 }, { start: 420, end: 500 }];
for (const width of [320, 1280, 3440]) {
  const left = 200, right = left + width;
  assert.deepEqual(visibleTrackFloor(pits, left, right), [
    { x: left, w: 45 }, { x: 321, w: 99 }, { x: 500, w: right - 500 },
  ]);
}
assert.deepEqual(visibleTrackFloor(pits, 250, 275), []);
assert.deepEqual(visibleTrackFloor(pits, 270, 450), [{ x: 321, w: 99 }]);
console.log("PASS terrain present before the first letter and continuous to the edge of three view widths.");

// A fixture starts on the approach to the selected passage. From the first
// physics tick onward the runner only receives ordinary button presses. A
// fall or a shield absorbing damage fails the trial immediately.
function approach(world, stage, character, boosted, seed, elapsed = world > 8 ? 600 : 0) {
  let n = seed;
  const rng = () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const state = createRun({ level: 1, mode: "words", character, rng });
  state.world = world;
  state.biomeIndex = (world - 1) % 4;
  state.stageInWorld = stage;
  state.t = elapsed;
  state.baseSpeed = speedForTime(state.t);
  state.speed = state.baseSpeed * (boosted ? 1.26 : 1);
  state.turboTimer = boosted ? 30 : 0;
  // Discard the opening preview tiles, leaving the safe initial runway.
  state.platforms = [state.platforms[0]];
  state.props = [];
  state.enemies = [];
  state.items = [];
  state.frontierX = 420;
  state.trackGaps = [];
  state.trail = null;
  state.challenge.arenaSpawned = false;
  stepRun(state, 1 / 60);
  return state;
}

function cross(world, stage, character, boosted, timing, seed, elapsed) {
  const state = approach(world, stage, character, boosted, seed, elapsed);
  const trail = state.trail;
  const { cues, startX, endX } = trail;
  for (const { start, end } of state.trackGaps) {
    const ground = state.platforms.filter(platform => platform.kind === "ground");
    assert.ok(ground.some(platform => platform.x + platform.w === start));
    assert.ok(ground.some(platform => platform.x === end));
    assert.ok(ground.every(platform => platform.x >= end || platform.x + platform.w <= start));
  }
  const label = `${world}/${stage + 1} ${character} ${state.speed} ${timing}`;
  assert.ok(cues.length >= 1 && cues.length <= 7, label);
  if (state.t >= 525) assert.equal(cues.length, 7, label);
  assert.ok(cues[0].x - startX >= state.baseSpeed * 0.85, label);
  for (let i = 1; i < cues.length; i++)
    assert.ok(cues[i].x - cues[i-1].x >= state.baseSpeed * 1.28 * 0.95, label);
  const activated = new Set();
  let releaseJumpAt = Infinity, releaseDiveAt = Infinity;
  for (let frame = 0; frame < 1800 && state.player.x < endX + 2; frame++) {
    const p = state.player, speed = state.speed;
    if (state.t >= releaseJumpAt) { releaseJump(state); releaseJumpAt = Infinity; }
    if (state.t >= releaseDiveAt) { releaseDive(state); releaseDiveAt = Infinity; }
    const cue = state.trailCue;
    if (cue && !activated.has(cue)) {
      const dist = cue.x - p.x;
      const seconds = (timing === "early" ? 0.07 : timing === "late" ? -0.065 : 0);
      const gap = cue.type === "gap" && state.trackGaps.find(g => Math.abs(cue.x - (g.start + g.end) / 2) < 1);
      const edge = gap ? (gap.end - gap.start) / 2 : 0;
      // A player on the narrowest 2D view recognises the leading edge in
      // 120 ms. No part of an off-screen obstacle is used to time the input.
      const visibleLead = timing === "portrait" ? 430 + edge - speed * 0.12 : Infinity;
      if (cue.type === "duck" && dist <= Math.min(visibleLead, speed * (0.28 + seconds))) {
        pressDive(state);
        releaseDiveAt = state.t + (timing === "tap" ? 0.09 : 0.80);
        activated.add(cue);
      } else if (["gap","patrol","rise","shelves"].includes(cue.type) && dist <= Math.min(visibleLead, speed * (0.34 + seconds))) {
        pressJump(state);
        releaseJumpAt = state.t + (timing === "tap" ? 0.16 : 0.42);
        activated.add(cue);
      } else if (["boost","spring","flyover"].includes(cue.type)) activated.add(cue);
    }
    const events = stepRun(state, 1 / 60);
    assert.equal(events.some(e => e.kind === "hurt"), false, "Damage: " + label);
    assert.ok(state.player.y < GROUND_Y + 30, "Missed landing: " + label);
    assert.equal(state.phase, "run", "Interrupted before the end: " + label);
    assert.equal(state.inFocus, false, "Question inside movement passage: " + label);
  }
  assert.equal(activated.size, cues.length, label);
  assert.ok(state.player.x >= endX, label);
  assert.equal(state.trailCue, null, label);
  assert.ok(state.challenge.arenaStartX >= endX, "Arena must follow the passage");
  assert.ok(state.enemies.every(e => e.maxX < endX), "Enemy inside the choice arena");
  const arenaGround = state.platforms.some(p => p.kind === "ground" &&
    p.x <= state.challenge.arenaStartX && p.x + p.w >= state.challenge.arenaEndX);
  assert.ok(arenaGround, "There must be no hole through the choice arena");
}

let trials = 0;
for (let world = 1; world <= 16; world++) {
  for (let stage = 0; stage < 3; stage++) {
    for (const hero of CHARACTERS) {
      for (const timing of ["early","late","tap","portrait"]) {
        for (const boosted of [false,true]) {
          cross(world, stage, hero.id, boosted, timing, ++trials);
        }
      }
    }
  }
}
console.log(`PASS ${trials} movement passages, ${CHARACTERS.length} heroes, four biomes, short/held inputs and maximum boost; zero hits or falls.`);

let mobileTrials = 0;
for (const elapsed of [30, 60, 120, 180, 240, 300, 328]) {
  for (let world = 1; world <= 4; world++) {
    for (let stage = 0; stage < 3; stage++) {
      for (const hero of CHARACTERS) {
        for (const boosted of [false, true]) {
          cross(world, stage, hero.id, boosted, "portrait", ++mobileTrials, elapsed);
        }
      }
    }
  }
}
console.log(`PASS ${mobileTrials} portrait passages throughout the acceleration curve.`);

const chainSamples = [300, 360, 420, 480, 540, 660].map(seconds =>
  approach(9, 1, "maya", false, 184, seconds));
assert.deepEqual(chainSamples.map(state => state.trail.cues.length), [3, 4, 5, 6, 7, 7]);
const lateIntervals = chainSamples.slice(3).map(state =>
  (state.trail.cues[1].x - state.trail.cues[0].x) / state.baseSpeed);
assert.ok(lateIntervals[2] < lateIntervals[1] && lateIntervals[1] < lateIntervals[0]);

for (const [world, stage] of [[1,1],[1,2],[4,0],[12,2]]) {
  for (const boosted of [false,true]) {
    const state = approach(world, stage, "maya", boosted, 310);
    let contact = false;
    for (let frame = 0; frame < 800 && state.player.x < state.trail.endX && !contact; frame++) {
      contact = stepRun(state, 1 / 60).some(event => event.kind === "hurt");
    }
    assert.ok(contact, `Ignoring the first hazard must have a consequence: world ${world}, passage ${stage + 1}`);
  }
}

// Spell an entire word with real jumps and platform drops at every level.
// Each letter has continuous floor below its lanes and space on both sides.
for (let level = 1; level <= 7; level++) {
  for (const [index, hero] of CHARACTERS.entries()) {
    let seed = 60 * level + index;
    const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    const state = createRun({ level, mode: "letters", character: hero.id, rng });
    for (let frame = 0; frame < 60 * 90 && !state.wordsCompleted; frame++) {
      const p = state.player, ch = state.challenge;
      const target = state.items.find(it => it.type === "letter" && !it.taken && it.correct &&
        it.challengeId === ch.id && it.stepIndex === ch.progress && it.x > p.x - 5);
      if (target && !state.trailCue) {
        const x = target.x, targetY = target.y + 32;
        assert.ok(state.platforms.some(pl => pl.kind === "ground" && pl.x <= x - 95 && pl.x + pl.w >= x + 95));
        assert.ok(state.enemies.every(e => e.maxX < x - 95 || e.minX > x + 95));
        assert.ok(!state.props.some(pr => pr.type === "arch" && Math.abs(pr.x - x) <= 95));
        if (x - p.x < 370 && x - p.x > 22) {
          if (targetY < p.y - 36 && (p.onGround || (p.jumpsLeft > 0 && p.vy > -60 && p.y > targetY + 12))) {
            pressJump(state);
          } else if (targetY > p.y + 35 && p.onGround && p.y < GROUND_Y - 8) {
            pressDive(state);
          }
        }
      }
      const events = stepRun(state, 1 / 60);
      assert.equal(events.some(e => e.kind === "hurt"), false);
      if (!state.wordsCompleted) assert.equal(state.phase, "run");
    }
    assert.equal(state.wordsCompleted, 1, `Spelling lanes ${hero.name} / level ${level}`);
  }
}
console.log(`PASS ${7 * CHARACTERS.length} complete spellings with real platform traversal and clear reading lanes.`);
