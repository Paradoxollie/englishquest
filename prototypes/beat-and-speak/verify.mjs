#!/usr/bin/env node
/**
 * Verification suite for Soundcaster (Les Pouvoirs de l'Écho · English Quest).
 * 1. Web and standalone builds, artwork parity, four music loops, nine effects and 700 voices.
 * 2. Profanity / appropriateness filter + 100% phonological & tier validation of all 4 massive word banks (609 challenges).
 * 3. Strictly monotonic BPM (ZERO slowdown on error!), Palier 5+ Hearts Lock & cadence tightening,
 *    Surpuissance x2, Ink-Power Bolts & 2-half Seal shatters, hero perks, voluntary cash-out, Game Over at 0 hearts,
 *    & 80-word Survival escalation across all 4 tracks.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { HEROES as COLLECTION_HEROES } from "../brewmaster/characters.mjs";
import { BEAT_ART_KEYS, BEAT_SHARED_ART } from "./art-manifest.mjs";
import { HEROES } from "./characters.mjs";
import { ROOMS } from "./rooms.mjs";
import { drawOpeningSong, SONG_META } from "./audio.mjs";
import {
  createGameState,
  endRunVoluntarily,
  getActiveWave,
  getRunGrade,
  getWordsCleared,
  MAX_BPM,
  setGameSongBpm,
  START_BPM,
  stepGame,
  triggerLaneSlash,
} from "./engine.mjs";
import {
  buildKokoroAudioManifest,
  ED_VERBS,
  MINIMAL_PAIRS,
  SILENT_WORDS,
  STRESS_WORDS,
  TRACKS,
} from "./phonology-bank.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

console.log("1. Checking both builds, the shared launch design, artwork, recording parity and opening song selection...");
const webJsPath = path.join(root, "public", "essais", "beat-and-speak", "beat-and-speak.js");
const webCssPath = path.join(root, "public", "essais", "beat-and-speak", "style.css");
const webHtmlPath = path.join(root, "public", "essais", "beat-and-speak", "index.html");
const standalonePath = path.join(root, "output", "beat-and-speak", "Soundcaster.html");
const compatPath = path.join(root, "output", "beat-and-speak", "Beat-And-Speak.html");
const manifestPath = path.join(here, "audio-manifest.json");

const jsCode = fs.readFileSync(webJsPath, "utf8");
const cssCode = fs.readFileSync(webCssPath, "utf8");
const webHtml = fs.readFileSync(webHtmlPath, "utf8");
const standaloneHtml = fs.readFileSync(standalonePath, "utf8");
const compatHtml = fs.readFileSync(compatPath, "utf8");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

assert.equal(standaloneHtml, compatHtml, "Soundcaster.html and Beat-And-Speak.html must match identically");
new vm.Script(jsCode, { filename: "beat-and-speak.js" });

const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for (const file of fs.readdirSync(here)) {
  if (!/\.(mjs|css|html|json)$/.test(file)) continue;
  const txt = fs.readFileSync(path.join(here, file), "utf8");
  assert.equal(emojiRegex.test(txt), false, `Source file ${file} must contain ZERO emojis`);
}
assert.equal(emojiRegex.test(jsCode), false, "Bundled JS must contain ZERO emojis");
assert.equal(emojiRegex.test(cssCode), false, "CSS must contain ZERO emojis");
assert.equal(jsCode.includes("liveBpm / BASE_SONG_BPM"), false, "Base music must NEVER be time-stretched/accelerated!");
assert.ok(jsCode.includes("el.playbackRate = 1.0"), "Base music must always play at natural 1.0x speed!");
assert.equal(jsCode.includes("duckUntilMs"), false, "Music must NEVER duck/pump when English words speak!");
assert.equal(jsCode.includes("missDipUntilMs"), false, "Music must NEVER dip/pump on misses!");
assert.ok(standaloneHtml.includes("data:image/webp;base64,"), "Standalone HTML must inline WebP artwork");
assert.ok(standaloneHtml.includes("data:font/woff2;base64,"), "Standalone HTML must inline WOFF2 fonts");
const sharedLaunchCss = fs.readFileSync(path.join(root, "public", "game-ui", "launch.css"), "utf8");
assert.ok(webHtml.includes("../../game-ui/launch.css"));
assert.ok(standaloneHtml.includes(sharedLaunchCss));

function parseJsonGlobal(html, varName) {
  const re = new RegExp(`window\\.${varName}\\s*=\\s*(\\{.*?\\});`);
  const m = html.match(re);
  assert.ok(m, `Missing ${varName} in HTML`);
  return JSON.parse(m[1]);
}

const webArt = parseJsonGlobal(webHtml, "__BEAT_AND_SPEAK_ART__");
const offlineArt = parseJsonGlobal(standaloneHtml, "__BEAT_AND_SPEAK_ART__");
const webDir = path.dirname(webHtmlPath);
const rooms = [
  ["ed-beatbox", "Studio des finales", "salle-finales"],
  ["stress-tap", "Salle des accents", "salle-accents"],
  ["silent-snipe", "Cabine du silence", "salle-silence"],
  ["minimal-pairs", "Galerie des échos", "salle-echos"],
];
assert.deepEqual(HEROES.map(({ id, name }) => [id, name]).sort(), COLLECTION_HEROES.map(({ id, name }) => [id, name]).sort());
assert.equal(HEROES.length, 22);
assert.equal(BEAT_ART_KEYS.length, 1 + 2 * HEROES.length + 2 * rooms.length + 6);
assert.deepEqual(Object.keys(webArt).sort(), [...BEAT_ART_KEYS].sort());
assert.deepEqual(Object.keys(offlineArt).sort(), [...BEAT_ART_KEYS].sort());
const webPath = key => new URL(webArt[key], "https://example.test/essais/beat-and-speak/index.html").pathname;
for (const hero of COLLECTION_HEROES) {
  assert.equal(webPath("face-" + hero.id), "/art/personnages/" + hero.id + "-visage.webp");
  assert.equal(webPath("sil-" + hero.id), hero.id === "ollie" ? "/art/personnages/ollie-silhouette.webp" :
    "/essais/word-run/art/heroes/" + hero.id + "-run.webp", hero.name + " must use the official full-length illustration");
}
assert.equal(webPath("cover-studio"), "/art/bd/heros-jeu-soundcaster-duo.webp");
for (const [id, name, key] of rooms) {
  assert.equal(ROOMS[id].name, name);
  assert.equal(ROOMS[id].art, key);
  assert.equal(TRACKS.find(track => track.id === id)?.nameFr, name);
  assert.equal(webPath(key), "/art/soundcaster/" + key + ".webp");
  assert.equal(webPath("thumb-" + key), "/art/soundcaster/vignettes/" + key + ".webp");
  const { width, height } = await sharp(path.join(webDir, webArt[key])).metadata();
  assert.deepEqual([width, height], [1672, 941], name);
  const thumbnail = await sharp(path.join(webDir, webArt["thumb-" + key])).metadata();
  assert.ok(thumbnail.width > 0 && thumbnail.width < width && thumbnail.height < height, name + " menu thumbnail");
}
assert.equal(new Set(rooms.map(([, , key]) => offlineArt[key])).size, 4, "Each room has a distinct painting");

for (const key of BEAT_ART_KEYS) {
  const bytes = fs.readFileSync(path.join(webDir, webArt[key]));
  const srcBytes = fs.readFileSync(path.join(root, BEAT_SHARED_ART[key]));
  assert.deepEqual(bytes, srcBytes, `Parity mismatch for web art ${key}`);
  assert.equal(
    offlineArt[key],
    `data:image/webp;base64,${bytes.toString("base64")}`,
    `Parity mismatch for offline art ${key}`
  );
}

const builtManifest = buildKokoroAudioManifest();
assert.equal(manifest.clipCount, 700);
const offlineVoices = parseJsonGlobal(standaloneHtml, "__BEAT_AND_SPEAK_VOICE_DATA__");
const offlineStudio = parseJsonGlobal(standaloneHtml, "__BEAT_AND_SPEAK_STUDIO_SFX__");
assert.equal(Object.keys(offlineVoices).length, 700, "Standalone HTML must embed all 700 Breeze MP3 voices");
assert.equal(Object.keys(offlineStudio).length, 13, "Standalone HTML must embed 4 complete Studio Songs + 9 Ink-Power SFX MP3s (13 total)");

const songIds = Object.keys(SONG_META);
for (const songId of songIds) {
  const source = fs.readFileSync(path.join(here, "studio-sfx", songId + ".mp3"));
  const webRecording = fs.readFileSync(path.join(webDir, "studio-sfx", songId + ".mp3"));
  assert.ok(source.length > 500_000);
  assert.deepEqual(webRecording, source, "Web recording differs from source " + songId);
  assert.equal(offlineStudio[songId], "data:audio/mpeg;base64," + source.toString("base64"), "Offline recording differs from source " + songId);
}
for (const previous of [null, ...songIds]) {
  const choices = songIds.filter(id => id !== previous);
  const drawn = choices.map((_, i) => drawOpeningSong(previous, () => (i + 0.5) / choices.length));
  assert.deepEqual(drawn, choices, "Every eligible track should have an equal draw interval");
}

for (const clip of builtManifest.clips) {
  const mp3Path = path.join(root, "public", "essais", "beat-and-speak", "audio", `${clip.id}.mp3`);
  assert.ok(fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 200, `Missing packaged Breeze MP3: ${clip.id}.mp3`);
}
for (const sid of Object.keys(offlineStudio)) {
  const sfxPath = path.join(root, "public", "essais", "beat-and-speak", "studio-sfx", `${sid}.mp3`);
  assert.ok(fs.existsSync(sfxPath) && fs.statSync(sfxPath).size > 200, `Missing packaged Studio MP3: ${sid}.mp3`);
}
console.log("   OK: 22 characters, four distinct HD rooms and thumbnails, four music loops, nine effects and 700 voices.");

console.log("2. Auditing all 4 massive phonology banks (609 items, Tiers 1..6, cleanliness & phonetic rules)...");
const BLOCKED_WORDS = new Set(["bitch", "shit", "fuck", "ass", "cunt", "dick", "cock", "pussy", "slut", "whore", "bastard"]);
const checkCleanWord = (w) => {
  const low = String(w || "").trim().toLowerCase();
  assert.ok(low.length > 0, "Word must be non-empty");
  assert.equal(BLOCKED_WORDS.has(low), false, `Inappropriate word detected: ${low}`);
};
const checkTier = (item, label) => {
  assert.ok(Number.isInteger(item.tier) && item.tier >= 1 && item.tier <= 6, `Invalid tier ${item.tier} on ${label}`);
};

assert.equal(ED_VERBS.length, 180);
const edSeen = new Set();
for (const v of ED_VERBS) {
  checkCleanWord(v.base);
  checkCleanWord(v.past);
  checkTier(v, v.past);
  assert.equal(edSeen.has(v.past), false, `Duplicate -ED verb: ${v.past}`);
  edSeen.add(v.past);
  const b = v.base.toLowerCase();
  if (v.sound === "id") {
    assert.ok(/(t|te|d|de)$/.test(b));
    assert.ok(v.ipa.endsWith("ɪd/"));
  } else if (v.sound === "t") {
    assert.equal(/(t|te|d|de)$/.test(b), false);
    assert.ok(/(p|pe|k|ke|f|gh|s|se|ss|ce|sh|ch|x)$/.test(b));
    assert.ok(v.ipa.endsWith("t/"));
  } else {
    assert.equal(/(t|te|d|de)$/.test(b), false);
    assert.ok(v.ipa.endsWith("d/") && !/[^eaɔ]ɪd\/$/.test(v.ipa));
  }
}

assert.equal(STRESS_WORDS.length, 204);
const stressSeen = new Set();
for (const sw of STRESS_WORDS) {
  checkCleanWord(sw.word);
  checkTier(sw, sw.word);
  assert.equal(stressSeen.has(sw.word.toLowerCase()), false);
  stressSeen.add(sw.word.toLowerCase());
  assert.equal(sw.syllables.join("").toLowerCase(), sw.word.toLowerCase());
  assert.ok(sw.syllables.length >= 2 && sw.syllables.length <= 4);
  assert.ok(sw.stressIndex >= 0 && sw.stressIndex < sw.syllables.length);
  assert.ok(sw.ipa.includes("ˈ"));
}
const byStressWord = Object.fromEntries(STRESS_WORDS.map((s) => [s.word.toLowerCase(), s]));
assert.equal(byStressWord.tomato.stressIndex, 1, "tomato must be stressed on syllable index 1 (to-MA-to)");

assert.equal(SILENT_WORDS.length, 120);
for (const sl of SILENT_WORDS) {
  checkCleanWord(sl.word);
  checkTier(sl, sl.word);
  assert.equal(sl.word[sl.silentIndex].toLowerCase(), sl.silentLetter);
  assert.ok(sl.candidates.includes(sl.silentLetter));
}

assert.equal(MINIMAL_PAIRS.length, 105);
for (const mp of MINIMAL_PAIRS) {
  checkCleanWord(mp.left.word);
  checkCleanWord(mp.right.word);
  checkTier(mp, mp.id);
}
console.log("   OK: 609 phonology challenges verified across Tiers 1..6!");

console.log("3. Testing strictly monotonic BPM (ZERO slowdown on error!), strict ornament ownership, Ink-Power bolts & Game Over...");
{
  assert.equal(START_BPM, 92);
  assert.equal(MAX_BPM, 168);
  for (const h of HEROES) {
    assert.equal("ornamentKey" in h, false, `Hero ${h.id} must NEVER carry built-in wings by default!`);
  }
  const st = createGameState({ trackId: "ed-beatbox", heroId: "juno", seed: 42 });
  assert.equal(st.equippedOrnamentId, null, "Default game state must have ZERO equipped wings/ornaments");
  const stWithOwnedOrn = createGameState({ trackId: "ed-beatbox", heroId: "juno", equippedOrnamentId: "ailes-phenix-solaire", songBpm: 128, seed: 42 });
  assert.equal(stWithOwnedOrn.equippedOrnamentId, "ailes-phenix-solaire");
  assert.equal(stWithOwnedOrn.songBpm, 128);
  const wBeat = getActiveWave(stWithOwnedOrn);
  const beatGrid = 60 / 128;
  assert.ok(
    Math.abs(wBeat.targetTimeSec / beatGrid - Math.round(wBeat.targetTimeSec / beatGrid)) < 1e-6,
    "When songBpm is set, seals must land dead-on an exact musical beat of the song!"
  );
  assert.equal(st.bpm, 92);
  const firstTarget = wBeat.targetTimeSec;
  for (const { bpm } of Object.values(SONG_META)) {
    setGameSongBpm(stWithOwnedOrn, bpm);
    const musicalBeat = wBeat.targetTimeSec * bpm / 60;
    assert.ok(Math.abs(musicalBeat - Math.round(musicalBeat)) < 1e-6);
    assert.ok(wBeat.targetTimeSec >= firstTarget - 1e-6);
    stepGame(stWithOwnedOrn, 0.015, 0.5);
    assert.ok(Math.abs(stWithOwnedOrn.beatPhase - 0.5 * bpm / 60) < 1e-6);
  }
  assert.equal(st.palier, 1);
  const w0 = getActiveWave(st);
  assert.ok(w0);

  // Word spoken BEFORE arrival
  stepGame(st, 0.05, w0.spawnTimeSec + 0.05);
  assert.equal(
    st.pendingEvents.some((ev) => ev.type === "speak-prompt" && ev.word === w0.spokenWord),
    true,
    "Must emit speak-prompt BEFORE the seal reaches the Invocation Circle!"
  );

  // Air cast when too early (> 0.98s before targetTimeSec)
  const air = triggerLaneSlash(st, w0.correctLane, w0.targetTimeSec - 1.4);
  assert.equal(air.hit, false);
  assert.equal(w0.resolved, false);

  // Exact PARFAIT within +/- 115ms -> +150 pts, Ink-Power Bolt & 2 shattered seal halves!
  const hit1 = triggerLaneSlash(st, w0.correctLane, w0.targetTimeSec - 0.06);
  assert.equal(hit1.verdict, "PARFAIT");
  assert.equal(hit1.points, 150);
  assert.ok(st.powerBolts.length >= 1, "Must spawn Superhero Ink-Power Bolt!");
  assert.equal(st.splitFragments.length, 2, "Must shatter seal into 2 halves!");

  // Reach Juno's 8-combo Surpuissance x2 threshold
  stepGame(st, 0.05, w0.targetTimeSec + 0.1);
  const w1 = getActiveWave(st);
  const hit2 = triggerLaneSlash(st, w1.correctLane, w1.targetTimeSec + 0.18);
  assert.equal(hit2.verdict, "BIEN");

  for (let i = 2; i < 8; i++) {
    const prev = getActiveWave(st) || st.waves[st.waves.length - 1];
    const nextT = prev.targetTimeSec + st.beatSec * 3.0;
    stepGame(st, 0.05, nextT);
    const w = getActiveWave(st);
    const r = triggerLaneSlash(st, w.correctLane, w.targetTimeSec + 0.02);
    if (i === 7) {
      assert.equal(st.overdrive, true, "Juno must awaken Surpuissance x2 at 8 combo!");
      assert.ok(r.points >= 300);
      assert.equal(st.palier, 1);
    }
  }

  // CRITICAL TEST: Make an error -> BPM MUST NOT SLOW DOWN!
  const bpmBeforeError = st.bpm;
  assert.ok(bpmBeforeError >= 100, `Expected escalated BPM >= 100 before error, got ${bpmBeforeError}`);
  const prevW = st.waves[st.waves.length - 1];
  stepGame(st, 0.05, prevW.targetTimeSec + st.beatSec * 3.5);
  const badW = getActiveWave(st);
  const badHit = triggerLaneSlash(st, (badW.correctLane + 1) % badW.lanes, badW.targetTimeSec);
  assert.equal(badHit.verdict, "RATÉ");
  assert.equal(st.palier, 1, "The ninth seal still belongs to the opening stage");
  assert.equal(st.combo, 0);
  assert.ok(
    st.bpm >= bpmBeforeError,
    `BPM MUST NEVER SLOW DOWN ON ERROR! Was ${bpmBeforeError}, became ${st.bpm}`
  );

  // Missed past +270ms -> MANQUE & BPM still never drops!
  const bpmBeforeMiss = st.bpm;
  stepGame(st, 0.05, badW.targetTimeSec + st.beatSec * 3.5);
  const missW = getActiveWave(st);
  stepGame(st, 0.05, missW.targetTimeSec + 0.35);
  assert.equal(missW.outcome, "miss");
  assert.ok(st.bpm >= bpmBeforeMiss, "BPM must never drop on a missed seal either!");

  // Game Over at 0 hearts ends run cleanly (never interminable!)
  const doom = createGameState({ trackId: "minimal-pairs", heroId: "sam", seed: 19 });
  while (doom.phase === "playing") {
    const lw = doom.waves[doom.waves.length - 1];
    stepGame(doom, 0.05, lw.targetTimeSec);
    const aw = getActiveWave(doom);
    triggerLaneSlash(doom, (aw.correctLane + 1) % aw.lanes, aw.targetTimeSec);
  }
  assert.equal(doom.hearts, 0);
  assert.equal(doom.endReason, "hearts");
  assert.ok(doom.bpm > START_BPM, "Even losing every word must push BPM upward!");

  // Griff shield & Yuki window bonus & Bluetooth offset
  const griff = createGameState({ heroId: "griff", seed: 7 });
  const gw = getActiveWave(griff);
  triggerLaneSlash(griff, (gw.correctLane + 1) % gw.lanes, gw.targetTimeSec);
  assert.equal(griff.shieldReady, false);
  assert.equal(griff.hearts, 6);

  const yuki = createGameState({ heroId: "yuki", seed: 8 });
  const yw = getActiveWave(yuki);
  assert.equal(triggerLaneSlash(yuki, yw.correctLane, yw.targetTimeSec + 0.132).verdict, "PARFAIT");

  const bt = createGameState({ audioOffsetMs: 80, seed: 9 });
  const btw = getActiveWave(bt);
  assert.equal(triggerLaneSlash(bt, btw.correctLane, btw.targetTimeSec + 0.08).dtMs, 0);
}

console.log("4. Testing board acceleration and the musical grid to 108 words on every activity and recording...");
for (const track of TRACKS) {
  for (const songBpm of [0, ...Object.values(SONG_META).map(song => song.bpm)]) {
    const st = createGameState({ trackId: track.id, heroId: "ollie", songBpm, seed: 2026 });
    let lastBpm = st.bpm;
    for (let frame = 0; frame < 300 * 30 && getWordsCleared(st) < 108; frame++) {
      const t = frame / 30;
      stepGame(st, 1 / 30, t);
      assert.ok(st.bpm >= lastBpm, `BPM regressed on ${track.id} at ${songBpm} BPM`);
      lastBpm = st.bpm;
      const w = getActiveWave(st);
      if (!w || t < w.targetTimeSec) continue;
      if (songBpm) {
        const grid = w.targetTimeSec * songBpm / 60 * (st.palier >= 4 ? 2 : 1);
        assert.ok(Math.abs(grid - Math.round(grid)) < 1e-6);
      }
      triggerLaneSlash(st, w.correctLane, t);
      const n = getWordsCleared(st);
      if (n === 11) assert.equal(st.palier, 1);
      if (n === 12) assert.equal(st.palier, 2);
      if (n === 27 && songBpm) assert.ok(st.palier === 3 && t > 82 && t < 89);
      if (n === 63) assert.equal(st.heartsLocked, false);
      if (n === 64) assert.equal(st.heartsLocked, true);
      if (n === 60) assert.ok(st.bpm >= 146 && st.bpm <= 151);
    }
    assert.equal(getWordsCleared(st), 108);
    assert.equal(st.palier, 7);
    assert.equal(st.peakBpm, MAX_BPM);
    endRunVoluntarily(st);
    assert.equal(getRunGrade(st), "S");
  }
}

console.log("All Soundcaster verification checks passed.");
