import assert from "node:assert/strict";
import { HEROES as COLLECTION_HEROES } from "../brewmaster/characters.mjs";
import { SONG_META } from "./audio.mjs";
import {
  createGameState, endRunVoluntarily, getActiveWave, getWavesEncountered, getWordsCleared,
} from "./engine.mjs";
import {
  advanceSoundcaster, applySoundcasterCommand, MAX_SOUNDCASTER_EVENTS, replaySoundcaster, seedFromSession,
} from "./replay.mjs";

const sessionId = "452cc7fb-633d-4432-8751-94fd1bf2e318";
const frameGapsMs = [8, 41, 12, 19, 16, 33, 75];

function recordRun(trackId, heroId, songId, seals = 22) {
  const initialOffset = -30;
  const state = createGameState({
    seed: seedFromSession(sessionId), trackId, heroId,
    songBpm: songId === null ? 0 : SONG_META[songId].bpm, audioOffsetMs: initialOffset,
  });
  assert.equal(state.heroId, heroId, "The selected character must also be used by the engine");
  let ms = 0, frames = 0, pausedMs = 0;
  const events = [];
  function drawUntil(target) {
    while (ms < target && state.phase === "playing") {
      ms = Math.min(target, ms + frameGapsMs[frames++ % frameGapsMs.length]);
      advanceSoundcaster(state, ms / 1000);
      state.pendingEvents.length = 0;
    }
  }
  function change(type, value) {
    assert.equal(applySoundcasterCommand(state, type, value, ms), true);
    events.push([ms, type, value]);
  }
  // A swing before the first seal can be left out of the replay.
  assert.equal(applySoundcasterCommand(state, "tap", 0, 0).hit, false);

  for (let i = 0; i < seals; i++) {
    assert.equal(state.phase, "playing");
    if (i === 3) change("song", "song-electro");
    if (i === 5) {
      state.phase = "paused";
      pausedMs = 75_000;
      assert.equal(advanceSoundcaster(state, (ms + pausedMs) / 1000), ms);
      change("offset", 120);
      change("song", null);
      state.phase = "playing";
    }
    if (i === 10) change("song", "song-rock");
    if (i === 14) change("offset", -120);
    if (i === 17) change("song", "song-rap");
    if (i === 20) change("song", "song-funk");

    while (!getActiveWave(state)) drawUntil(ms + 17);
    const wave = getActiveWave(state);
    const target = Math.round(wave.targetTimeSec * 1000) + state.audioOffsetMs;
    if (i === 8) {
      const before = state.misses;
      drawUntil(target + 360);
      assert.equal(state.misses, before + 1);
      continue;
    }
    // Include early, good, perfect and incorrect answers. Only the player's lane goes in the log.
    const shift = i % 5 === 1 ? -380 : i % 5 === 3 ? 158 : 0;
    drawUntil(target + shift);
    const wrong = i === 6 || i === 19;
    const lane = wrong ? (wave.correctLane + 1) % wave.lanes : wave.correctLane;
    const strike = applySoundcasterCommand(state, "tap", lane, ms);
    assert.ok(strike?.hit);
    assert.equal(strike.ok, !wrong);
    events.push([ms, "tap", lane]);
  }

  endRunVoluntarily(state);
  const input = {
    sessionId, trackId, heroId, songId, offsetMs: initialOffset,
    playedMs: ms, ms: ms + pausedMs, endReason: "cashout", score: state.score, events,
  };
  assert.deepEqual(replaySoundcaster(input), {
    score: state.score, correct: seals - 3, encountered: seals, recordEligible: true,
  });
  assert.ok(state.perfects > 0 && state.goods > 0 && state.earlies > 0);
  return input;
}

const settings = [["ed-beatbox", "song-rock"], ["stress-tap", "song-electro"], ["silent-snipe", "song-funk"], ["minimal-pairs", null]];
for (const [i, hero] of COLLECTION_HEROES.entries()) {
  const [track, song] = settings[i % settings.length];
  recordRun(track, hero.id, song);
}
const long = recordRun("minimal-pairs", "vega", "song-rap", 100);
assert.ok(long.playedMs > 100_000);
assert.deepEqual(replaySoundcaster(long), replaySoundcaster(structuredClone(long)));

// No intervention after the last mistake: stop on the exact death tick, even if the next frame is delayed.
const missed = createGameState({ seed: seedFromSession(sessionId), trackId: "ed-beatbox", heroId: "griff" });
const terminal = advanceSoundcaster(missed, 200);
assert.equal(missed.endReason, "hearts");
assert.equal(terminal, advanceSoundcaster(missed, 201));
assert.ok(terminal < 200_000);
assert.equal(getWordsCleared(missed), 0);
const loss = {
  sessionId, trackId: "ed-beatbox", heroId: "griff", songId: null, offsetMs: 0,
  playedMs: terminal, ms: terminal, endReason: "hearts", score: 0, events: [],
};
assert.deepEqual(replaySoundcaster(loss), {
  score: 0, correct: 0, encountered: getWavesEncountered(missed), recordEligible: false,
});
assert.equal(replaySoundcaster({ ...loss, endReason: "cashout" }), null);
assert.equal(replaySoundcaster({ ...loss, playedMs: terminal + 500 }), null);
assert.equal(replaySoundcaster({ ...loss, events: [[terminal, "offset", 0]] }), null);

const abandoned = { ...loss, ms: 0, playedMs: 0, endReason: "cashout" };
assert.deepEqual(replaySoundcaster(abandoned), { score: 0, correct: 0, encountered: 0, recordEligible: false });
for (const patch of [
  { sessionId: "not-a-session" }, { sessionId: "91a45571-dabc-4345-bc99-030b80e96b40" },
  { trackId: "__proto__" }, { heroId: "constructor" }, { heroId: "unknown-character" }, { songId: "song-unknown" },
  { offsetMs: -121 }, { ms: -1 }, { ms: 7_200_001 }, { ms: 0 }, { playedMs: Infinity },
  { playedMs: long.events.at(-1)[0] - 1 }, { endReason: "hearts" }, { score: long.score + 1 },
  { events: [...long.events].reverse() }, { events: [[0, "tap", 0], ...long.events] },
  { events: [[0, "tap", 9]] }, { events: [[0, "tap", -1]] }, { events: [[0, "offset", 121]] },
  { events: [[0, "song", "auto"]] }, { events: [[0, "song", "constructor"]] },
  { events: [[0, "unknown", 0]] }, { events: [[0.5, "offset", 0]] },
  { events: [[0, "tap", 0, "extra"]] }, { events: new Array(MAX_SOUNDCASTER_EVENTS + 1) },
]) assert.equal(replaySoundcaster({ ...long, ...patch }), null);

console.log("Soundcaster replays match the live score with all 22 characters, all four rooms, five audio choices, calibration, pauses, misses and cash-out.");
