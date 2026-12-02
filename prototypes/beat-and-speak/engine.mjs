/**
 * Pure 60 FPS Relentless Survival & Ink-Power Engine V4 for Soundcaster (English Quest).
 *
 * Key upgrades from Pierre's playtest:
 * 1. Each resolved seal and time in play gradually increase board speed.
 *    Recordings play at their original tempo, including when a player misses a seal.
 * 2. Real Endgame Climax (never interminable):
 *    - Finite Hearts (no free passive healing loop).
 *    - From Palier 5+ ("Tempête de la Citadelle"), Hearts are LOCKED (zero healing) and runic seals
 *      compress from 4.0 beats down to 1.85 beats apart so runs always build to an electric climax!
 * 3. 100% English Quest Lore: Heroes cast Ink-Power Bolts across the 5 Worlds of the Atlas and
 *    unfurl evolving Magical Wings & Auras in Surpuissance x2!
 */

import { DEFAULT_HERO_ID, HEROES_BY_ID } from "./characters.mjs";
import {
  DEFAULT_TRACK_ID,
  ED_VERBS,
  MINIMAL_PAIRS,
  SILENT_WORDS,
  STRESS_WORDS,
  TRACKS_BY_ID,
} from "./phonology-bank.mjs";

export const START_BPM = 92;
export const MAX_BPM = 168;
export const BASE_HEARTS = 5;
export const PERFECT_WINDOW_SEC = 0.115; // +/- 115 ms
export const GOOD_WINDOW_SEC = 0.230;    // +/- 230 ms
export const MISS_PAST_SEC = 0.270;      // Past Invocation Circle -> missed

export const SPEED_STAGES = [
  { id: 1, name: "ARCHIVES ROYALES", worldKey: "world-archives", powerKey: "power-plume", primary: "#38bdf8", secondary: "#f59e0b", bgTint: "#131c36" },
  { id: 2, name: "STUDIO MINUIT", worldKey: "world-studio", powerKey: "power-copper", primary: "#c084fc", secondary: "#38bdf8", bgTint: "#1e1538" },
  { id: 3, name: "TOITS SOUS L'ORAGE", worldKey: "world-rooftops", powerKey: "power-electric", primary: "#f59e0b", secondary: "#ec4899", bgTint: "#1c1836" },
  { id: 4, name: "OBSERVATOIRE BORÉAL", worldKey: "world-observatory", powerKey: "power-aurora", primary: "#10b981", secondary: "#38bdf8", bgTint: "#0e2634" },
  { id: 5, name: "CITADELLE · TEMPÊTE", worldKey: "world-citadel", powerKey: "power-phoenix", primary: "#fb923c", secondary: "#facc15", bgTint: "#2b1624" },
  { id: 6, name: "SURCHARGE ASTRALE !", worldKey: "world-citadel", powerKey: "power-astral", primary: "#f43f5e", secondary: "#fde047", bgTint: "#2d1024" },
];

export function createSeededRng(seed = Date.now()) {
  let s = (Number(seed) >>> 0) || 987654321;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffle(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function rawBankForTrack(trackId) {
  if (trackId === "ed-beatbox") return ED_VERBS;
  if (trackId === "stress-tap") return STRESS_WORDS;
  if (trackId === "silent-snipe") return SILENT_WORDS;
  return MINIMAL_PAIRS;
}

function buildTierDecks(trackId, rng) {
  const bank = rawBankForTrack(trackId);
  const decks = {};
  for (let t = 1; t <= 6; t++) {
    decks[t] = shuffle(bank.filter((item) => item.tier === t), rng);
  }
  return decks;
}

export function getWordsCleared(state) {
  return state.perfects + state.goods + state.earlies;
}

export function getWavesEncountered(state) {
  return state.perfects + state.goods + state.earlies + state.bads + state.misses;
}

export function computePalierFromProgress(encountered) {
  if (encountered < 12) return 1;
  if (encountered < 27) return 2;
  if (encountered < 44) return 3;
  if (encountered < 64) return 4;
  if (encountered < 86) return 5;
  return 6 + Math.floor((encountered - 86) / 22);
}

/**
 * Strictly monotonic BPM escalation:
 * Driven by total waves encountered (including errors/misses!) + continuous time pressure.
 * NEVER decreases when combo breaks!
 */
export function computeTargetBpm(state) {
  const encountered = getWavesEncountered(state);
  const waveClimb = Math.min(encountered, 40) * 0.88 + Math.max(0, encountered - 40) * 0.65;
  const timePressure = Math.max(0, state.songTimeSec - 6) * 0.055;
  const raw = Math.round(Math.min(MAX_BPM, START_BPM + waveClimb + timePressure));
  return Math.max(state.bpm || START_BPM, raw);
}

export function getStageForPalier(palier) {
  const idx = Math.min(SPEED_STAGES.length - 1, Math.max(0, palier - 1));
  return SPEED_STAGES[idx];
}

function earlyCutLimitSec(state) {
  // Tighten early window as speed rises so high paliers demand genuine rhythm
  if (state.palier >= 6) return 0.62;
  if (state.palier >= 4) return 0.78;
  return 0.98;
}

function cadenceForWave(palier, variant) {
  // Progressive density tightening so endgame becomes a thrilling storm!
  let intervalBeats = 5.2;
  let travelBeats = 4.9;
  if (palier === 2) {
    intervalBeats = 4.8;
    travelBeats = 4.6;
  } else if (palier === 3) {
    intervalBeats = 4.55;
    travelBeats = 4.3;
  } else if (palier === 4) {
    intervalBeats = 4.2;
    travelBeats = 4;
  } else if (palier === 5) {
    intervalBeats = 3.8;
    travelBeats = 3.65;
  } else if (palier === 6) {
    intervalBeats = 3.55;
    travelBeats = 3.4;
  } else if (palier >= 7) {
    intervalBeats = Math.max(3.1, 3.35 - (palier - 7) * 0.05);
    travelBeats = 3.25;
  }
  if (variant === "rush") {
    intervalBeats *= 0.84;
    travelBeats *= 0.90;
  }
  return { intervalBeats, travelBeats };
}

function drawNextEntry(state) {
  const maxBankTier = Math.min(6, state.palier);
  let chosenTier = maxBankTier;
  if (state.palier >= 2 && state.palier <= 5 && state.rng() < 0.22) {
    chosenTier = Math.max(1, maxBankTier - 1);
  } else if (state.palier >= 6 && state.rng() < 0.35) {
    chosenTier = 5 + Math.floor(state.rng() * 2); // High-intensity Tier 5 & 6 Master pool
  }

  if (!state.tierDecks[chosenTier] || state.tierDecks[chosenTier].length === 0) {
    const bank = rawBankForTrack(state.trackId);
    state.tierDecks[chosenTier] = shuffle(
      bank.filter((item) => item.tier === chosenTier),
      state.rng
    );
  }
  return state.tierDecks[chosenTier].shift();
}

function pickWaveVariant(waveNumber, palier) {
  if (waveNumber === 0) return "normal";
  if (waveNumber % 16 === 15) return "prism"; // Rare Astral Relic
  if (waveNumber % 6 === 5) return "gold";    // Solar Seal x2
  if (palier >= 3 && waveNumber % 4 === 2) return "rush";
  if (palier >= 5 && waveNumber % 3 === 1) return "rush";
  return "normal";
}

function buildWaveObject(state, waveNumber, targetTimeSec, spawnTimeSec, variant) {
  const entry = drawNextEntry(state);
  const variantBadge =
    variant === "gold"
      ? "SCEAU SOLAIRE x2"
      : variant === "prism"
      ? "RELIQUE ASTRALE"
      : variant === "rush"
      ? "ONDE ÉCLAIR"
      : null;

  if (state.trackId === "ed-beatbox") {
    const laneIdx = entry.sound === "t" ? 0 : entry.sound === "d" ? 1 : 2;
    return {
      id: waveNumber + 1,
      variant,
      variantBadge,
      tier: entry.tier,
      trackId: state.trackId,
      entryId: entry.id,
      lanes: 3,
      correctLane: laneIdx,
      options: [
        { label: "/t/", sub: "sourd", color: "#38bdf8" },
        { label: "/d/", sub: "voisé", color: "#ec4899" },
        { label: "/ɪd/", sub: "+syllabe", color: "#f59e0b" },
      ],
      headline: entry.past.toUpperCase(),
      displayWord: entry.past,
      spokenWord: entry.past,
      subPromptFr: `${entry.base} au prétérit · « ${entry.fr} »`,
      ipa: entry.ipa,
      french: entry.fr,
      correctLabel: laneIdx === 0 ? "/t/" : laneIdx === 1 ? "/d/" : "/ɪd/",
      revealText: `${entry.past} → ${laneIdx === 0 ? "/t/" : laneIdx === 1 ? "/d/" : "/ɪd/"}`,
      ruleFr: entry.ruleFr,
      cefr: entry.cefr,
      targetTimeSec,
      spawnTimeSec,
      z: 1,
      resolved: false,
      spokenOnSpawn: false,
      outcome: null,
    };
  }

  if (state.trackId === "stress-tap") {
    const n = entry.syllables.length;
    const laneColors = ["#38bdf8", "#ec4899", "#f59e0b", "#a855f7"];
    return {
      id: waveNumber + 1,
      variant,
      variantBadge,
      tier: entry.tier,
      trackId: state.trackId,
      entryId: entry.id,
      lanes: n,
      correctLane: entry.stressIndex,
      options: entry.syllables.map((syl, i) => ({
        label: syl.toLowerCase(),
        sub: `Syllabe ${i + 1}`,
        color: laneColors[i % laneColors.length],
      })),
      headline: entry.syllables.map((s) => s.toLowerCase()).join(" · "),
      displayWord: entry.word,
      spokenWord: entry.word,
      subPromptFr: `Choisis la syllabe accentuée · « ${entry.fr} »`,
      ipa: entry.ipa,
      french: entry.fr,
      correctLabel: entry.syllables[entry.stressIndex].toUpperCase(),
      revealText: entry.syllables
        .map((s, i) => (i === entry.stressIndex ? s.toUpperCase() : s.toLowerCase()))
        .join("-"),
      ruleFr: entry.ruleFr,
      cefr: entry.cefr,
      targetTimeSec,
      spawnTimeSec,
      z: 1,
      resolved: false,
      spokenOnSpawn: false,
      outcome: null,
    };
  }

  if (state.trackId === "silent-snipe") {
    const n = entry.candidates.length;
    const correctLane = entry.candidates.indexOf(entry.silentLetter);
    const laneColors = ["#38bdf8", "#f59e0b", "#ec4899", "#10b981"];
    return {
      id: waveNumber + 1,
      variant,
      variantBadge,
      tier: entry.tier,
      trackId: state.trackId,
      entryId: entry.id,
      lanes: n,
      correctLane,
      options: entry.candidates.map((ch, i) => ({
        label: ch.toUpperCase(),
        sub: "Lettre",
        color: laneColors[i % laneColors.length],
      })),
      headline: entry.word.split("").join(" "),
      displayWord: entry.word,
      spokenWord: entry.word,
      subPromptFr: `Choisis la lettre muette · « ${entry.fr} »`,
      ipa: entry.ipa,
      french: entry.fr,
      correctLabel: entry.silentLetter.toUpperCase(),
      revealText: `${entry.word} (lettre « ${entry.silentLetter} » muette)`,
      ruleFr: entry.ruleFr,
      cefr: entry.cefr,
      targetTimeSec,
      spawnTimeSec,
      z: 1,
      resolved: false,
      spokenOnSpawn: false,
      outcome: null,
    };
  }

  const targetSide = state.rng() < 0.5 ? 0 : 1;
  const chosen = targetSide === 0 ? entry.left : entry.right;
  const other = targetSide === 0 ? entry.right : entry.left;
  return {
    id: waveNumber + 1,
    variant,
    variantBadge,
    tier: entry.tier,
    trackId: state.trackId,
    entryId: entry.id,
    lanes: 2,
    correctLane: targetSide,
    options: [
      { label: entry.left.word, sub: entry.left.ipa, color: "#38bdf8" },
      { label: entry.right.word, sub: entry.right.ipa, color: "#ec4899" },
    ],
    headline: `${entry.left.word}  /  ${entry.right.word}`,
    displayWord: chosen.word,
    spokenWord: chosen.word,
    subPromptFr: `Quel mot entends-tu ? · ${entry.contrastFr}`,
    silentClueFr: `${chosen.ipa} · « ${chosen.fr} »`,
    ipa: chosen.ipa,
    french: chosen.fr,
    correctLabel: chosen.word,
    revealText: `${chosen.word} ${chosen.ipa} (« ${chosen.fr} » vs ${other.word})`,
    ruleFr: `${entry.categoryFr} : ${chosen.word} ${chosen.ipa} (« ${chosen.fr} ») ≠ ${other.word} ${other.ipa} (« ${other.fr} »).`,
    cefr: entry.cefr,
    targetTimeSec,
    spawnTimeSec,
    z: 1,
    resolved: false,
    spokenOnSpawn: false,
    outcome: null,
  };
}

export function createGameState({
  trackId = DEFAULT_TRACK_ID,
  heroId = DEFAULT_HERO_ID,
  equippedOrnamentId = null,
  songBpm = 0,
  audioOffsetMs = 0,
  silentMode = false,
  voiceAuto = true,
  seed = Date.now(),
} = {}) {
  const safeTrack = TRACKS_BY_ID[trackId] ? trackId : DEFAULT_TRACK_ID;
  const safeHero = HEROES_BY_ID[heroId] ? heroId : DEFAULT_HERO_ID;
  const hero = HEROES_BY_ID[safeHero];
  const rng = createSeededRng(seed);
  const maxHearts = BASE_HEARTS + (hero.extraHearts || 0);

  const state = {
    phase: "playing",
    trackId: safeTrack,
    heroId: safeHero,
    equippedOrnamentId: equippedOrnamentId || null,
    songBpm: Number(songBpm) > 0 ? Number(songBpm) : 0,
    baseBpm: START_BPM,
    maxBpm: MAX_BPM,
    bpm: START_BPM,
    peakBpm: START_BPM,
    beatSec: 60 / START_BPM,
    beatPhase: 0,
    palier: 1,
    speedStage: 1,
    heartsLocked: false,
    stageBannerText: "",
    stageBannerTimer: 0,
    audioOffsetMs: Math.max(-120, Math.min(120, Number(audioOffsetMs) || 0)),
    silentMode: Boolean(silentMode),
    voiceAuto: Boolean(voiceAuto),
    seed,
    rng,
    tierDecks: buildTierDecks(safeTrack, rng),
    waves: [],
    waveIndex: 0,
    songTimeSec: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    overdrive: false,
    overdriveReq: hero.overdriveReq || 10,
    hearts: maxHearts,
    maxHearts,
    shieldReady: Boolean(hero.firstShield),
    graceUsed: false,
    perfects: 0,
    goods: 0,
    earlies: 0,
    bads: 0,
    misses: 0,
    healCounter: 0,
    history: [],
    mistakes: [],
    lastFeedback: null,
    slashArcs: [],
    powerBolts: [],
    splitFragments: [],
    particles: [],
    shockwaves: [],
    popups: [],
    heroLane: 1,
    heroSwingSide: 1,
    heroSwingTimer: 0,
    heroCrossSlash: false,
    shakeTimer: 0,
    shakeMag: 0,
    flashTimer: 0,
    flashColor: "#38bdf8",
    victory: false,
    endReason: null,
    pendingEvents: [],
  };

  spawnNextWave(state);
  return state;
}

export function setGameSongBpm(state, nextSongBpm) {
  if (!state) return;
  const bpm = Number(nextSongBpm) > 0 ? Number(nextSongBpm) : 0;
  if (state.songBpm === bpm) return;
  state.songBpm = bpm;
  if (!bpm) return;
  const grid = 60 / bpm / (state.palier >= 4 ? 2 : 1);
  let previousTarget = -Infinity;
  for (const wave of state.waves) {
    if (wave.resolved || wave.targetTimeSec <= state.songTimeSec) continue;
    const target = Math.ceil((Math.max(wave.targetTimeSec, previousTarget + grid) - 0.000001) / grid) * grid;
    wave.spawnTimeSec += target - wave.targetTimeSec;
    wave.targetTimeSec = target;
    previousTarget = target;
  }
}

function spawnNextWave(state) {
  const variant = pickWaveVariant(state.waveIndex, state.palier);
  const beatSec = 60 / state.bpm;
  const prev = state.waves[state.waves.length - 1];
  const { intervalBeats, travelBeats } = cadenceForWave(state.palier, variant);
  const readingSec = state.palier <= 2 ? 2.45 : state.palier <= 4 ? 2.1 : 1.75;

  let targetTimeSec = prev
    ? Math.max(state.songTimeSec + readingSec, prev.targetTimeSec + Math.max(readingSec, intervalBeats * beatSec))
    : 3.5;

  // Quantize every seal target onto the exact real drum beat / half-beat of the active song!
  if (state.songBpm > 0) {
    const songBeatSec = 60 / state.songBpm;
    const gridSec = state.palier >= 4 ? songBeatSec * 0.5 : songBeatSec;
    if (!prev) {
      // First seal lands cleanly on a real downbeat right after the 4-beat intro!
      const introBeats = Math.ceil(3.5 / songBeatSec);
      targetTimeSec = introBeats * songBeatSec;
    } else {
      targetTimeSec = Math.ceil((targetTimeSec - 0.005) / gridSec) * gridSec;
    }
  }

  const spawnTimeSec = Math.max(0, targetTimeSec - Math.max(readingSec, travelBeats * beatSec));
  const wave = buildWaveObject(state, state.waveIndex, targetTimeSec, spawnTimeSec, variant);
  state.waves.push(wave);
  state.waveIndex += 1;
  return wave;
}

export function getActiveWave(state) {
  return state.waves.find((w) => !w.resolved) || null;
}

function addPowerCastVisual(state, laneIdx, lanes, color, isHit, twinCast = false) {
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  state.heroLane = laneIdx;
  state.heroSwingSide = laneIdx < lanes / 2 ? -1 : 1;
  state.heroSwingTimer = 0.28;
  state.heroCrossSlash = twinCast;

  state.powerBolts.push({
    laneIdx,
    lanes,
    color,
    twin: twinCast,
    life: 0.26,
    maxLife: 0.26,
  });

  if (twinCast) {
    state.slashArcs.push(
      { laneIdx, lanes, color: hero.saberLeft, side: -1, life: 0.34, maxLife: 0.34, isHit, cross: true },
      { laneIdx, lanes, color: hero.saberRight, side: 1, life: 0.34, maxLife: 0.34, isHit, cross: true }
    );
  } else {
    state.slashArcs.push({
      laneIdx,
      lanes,
      color,
      side: state.heroSwingSide,
      life: 0.30,
      maxLife: 0.30,
      isHit,
      cross: false,
    });
  }
}

function spawnSealShatter(state, wave, laneIdx, color, verdictText, ptsText, isBad = false) {
  const opt = wave.options[laneIdx] || { label: "" };
  const n = wave.lanes;
  const baseZ = Math.max(0.02, Math.min(0.9, wave.z));

  state.shockwaves.push({
    laneIdx,
    lanes: n,
    z: baseZ,
    color: isBad ? "#f43f5e" : color,
    radius: 16,
    maxRadius: wave.variant === "gold" || wave.variant === "prism" ? 132 : 92,
    life: 0.38,
    maxLife: 0.38,
  });

  for (const side of [-1, 1]) {
    state.splitFragments.push({
      laneIdx,
      lanes: n,
      z: baseZ,
      side,
      label: opt.label,
      color: isBad ? "#f43f5e" : color,
      offsetX: side * 10,
      offsetY: 0,
      vx: side * (175 + state.rng() * 115),
      vy: -150 - state.rng() * 90,
      rot: side * 0.12,
      rotVel: side * (4.0 + state.rng() * 2.8),
      life: 0.64,
      maxLife: 0.64,
    });
  }

  const count = isBad ? 14 : wave.variant === "gold" || wave.variant === "prism" ? 30 : 20;
  const palette = ["#38bdf8", "#fbbf24", "#c084fc", "#34d399", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const ang = state.rng() * Math.PI * 2;
    const spd = 95 + state.rng() * 270;
    state.particles.push({
      laneIdx,
      lanes: n,
      z: baseZ,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 50,
      x: 0,
      y: 0,
      radius: 2.6 + state.rng() * 4.0,
      color: isBad ? "#f43f5e" : wave.variant === "gold" ? "#fbbf24" : palette[i % palette.length],
      life: 0.46 + state.rng() * 0.28,
      maxLife: 0.74,
    });
  }

  state.popups.push({
    laneIdx,
    lanes: n,
    z: Math.max(0.04, baseZ),
    text: ptsText ? `${verdictText} ${ptsText}` : verdictText,
    color: isBad ? "#fb7185" : color,
    y: 0,
    life: 0.82,
    maxLife: 0.82,
  });
}

function advanceEscalation(state) {
  // Strictly monotonic BPM — never drops!
  state.bpm = computeTargetBpm(state);
  if (state.bpm > state.peakBpm) state.peakBpm = state.bpm;
  state.beatSec = 60 / state.bpm;

  const nextPalier = computePalierFromProgress(getWavesEncountered(state));
  if (nextPalier > state.palier) {
    state.palier = nextPalier;
    state.speedStage = Math.min(SPEED_STAGES.length, nextPalier);
    state.heartsLocked = nextPalier >= 5;
    const stg = getStageForPalier(nextPalier);
    state.stageBannerText =
      nextPalier === 5
        ? `PALIER 5 · ${stg.name} · CŒURS VERROUILLÉS !`
        : `PALIER ${nextPalier} · ${stg.name}`;
    state.stageBannerTimer = 2.2;
    state.pendingEvents.push({ type: "sfx", kind: "speedup", combo: state.combo });
  }
}

function recordError(state, wave, givenLane, kind) {
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const givenLabel = givenLane >= 0 && wave.options[givenLane] ? wave.options[givenLane].label : "Aucune incantation";
  state.mistakes.push({
    id: wave.entryId,
    word: wave.displayWord,
    spokenWord: wave.spokenWord,
    ipa: wave.ipa,
    french: wave.french,
    expected: wave.correctLabel,
    given: givenLabel,
    kind,
    ruleFr: wave.ruleFr,
    cefr: wave.cefr,
  });
  state.history.push({
    id: wave.entryId,
    word: wave.displayWord,
    spokenWord: wave.spokenWord,
    ipa: wave.ipa,
    french: wave.french,
    expected: wave.correctLabel,
    ruleFr: wave.ruleFr,
    ok: false,
    verdict: kind === "miss" ? "MANQUÉ" : "RATÉ",
  });

  if (kind === "miss") state.misses += 1;
  else state.bads += 1;

  state.healCounter = 0;

  if (hero.graceCombo && !state.graceUsed && state.combo >= 5) {
    state.graceUsed = true;
    state.overdrive = false;
  } else {
    state.combo = 0;
    state.overdrive = false;
  }

  // IMPORTANT: Speed NEVER slows down on error — in fact, progress continues forward!
  advanceEscalation(state);

  if (state.shieldReady) {
    state.shieldReady = false;
    state.pendingEvents.push({ type: "sfx", kind: "shield", combo: 0 });
  } else {
    state.hearts = Math.max(0, state.hearts - 1);
  }

  state.shakeTimer = 0.24;
  state.shakeMag = 7.2;
  state.flashTimer = 0.20;
  state.flashColor = "#f43f5e";

  if (state.hearts <= 0) {
    state.phase = "ended";
    state.victory = getWordsCleared(state) >= 18;
    state.endReason = "hearts";
    state.pendingEvents.push({ type: "ended", victory: state.victory });
  }
}

export function endRunVoluntarily(state) {
  if (state.phase === "ended") return;
  state.phase = "ended";
  state.victory = getWordsCleared(state) >= 12;
  state.endReason = "cashout";
  state.pendingEvents.push({ type: "ended", victory: state.victory });
}

export function triggerLaneSlash(state, laneIdx, nowSongTime = state.songTimeSec) {
  if (state.phase !== "playing") return { hit: false, verdict: "inactive" };

  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const wave = getActiveWave(state);
  const offsetSec = (state.audioOffsetMs || 0) / 1000;
  const lanes = wave ? wave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);
  const clampedLane = Math.max(0, Math.min(lanes - 1, laneIdx));
  const powerColor = clampedLane < lanes / 2 ? hero.saberLeft : hero.saberRight;

  if (!wave) {
    addPowerCastVisual(state, clampedLane, lanes, powerColor, false, false);
    state.pendingEvents.push({ type: "sfx", kind: "swing", combo: state.combo });
    return { hit: false, verdict: "air" };
  }

  const judgeTime = nowSongTime - offsetSec;
  const dt = judgeTime - wave.targetTimeSec;
  const absDt = Math.abs(dt);

  const bonusSec = (hero.windowBonusMs || 0) / 1000;
  const perfectLim = PERFECT_WINDOW_SEC + bonusSec;
  const goodLim = GOOD_WINDOW_SEC + bonusSec;

  if (dt < -earlyCutLimitSec(state)) {
    addPowerCastVisual(state, clampedLane, lanes, powerColor, false, false);
    state.pendingEvents.push({ type: "sfx", kind: "swing", combo: state.combo });
    return { hit: false, verdict: "too-far" };
  }

  wave.resolved = true;
  const isCorrect = clampedLane === wave.correctLane;
  const isTwinCast = isCorrect && (wave.variant === "prism" || wave.variant === "gold" || state.overdrive);
  addPowerCastVisual(state, clampedLane, lanes, isCorrect ? powerColor : "#f43f5e", true, isTwinCast);

  if (!isCorrect) {
    wave.outcome = "bad";
    spawnSealShatter(state, wave, clampedLane, "#f43f5e", "RATÉ", "", true);
    state.lastFeedback = {
      ok: false,
      verdict: "RATÉ",
      textFr: `${wave.revealText} — ${wave.ruleFr}`,
    };
    recordError(state, wave, clampedLane, "bad");
    state.pendingEvents.push({ type: "sfx", kind: "bad", combo: state.combo });
    return { hit: true, ok: false, verdict: "RATÉ", wave };
  }

  let verdict = "TÔT";
  let basePts = 75;
  let sfxKind = "early";
  let verdictColor = "#38bdf8";

  if (absDt <= perfectLim) {
    verdict = "PARFAIT";
    basePts = 150;
    sfxKind = "perfect";
    verdictColor = "#fbbf24";
    state.perfects += 1;
  } else if (absDt <= goodLim) {
    verdict = "BIEN";
    basePts = 100;
    sfxKind = "good";
    verdictColor = "#34d399";
    state.goods += 1;
  } else {
    state.earlies += 1;
  }

  const prevOverdrive = state.overdrive;
  state.combo += 1;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  if (state.combo >= state.overdriveReq) state.overdrive = true;

  advanceEscalation(state);

  const overdriveMult = state.overdrive ? 2 : 1;
  const goldMult = wave.variant === "gold" ? 2 : 1;
  const prismBonus = wave.variant === "prism" ? 150 : 0;
  const rushBonus = wave.variant === "rush" ? 50 : 0;
  const heroMult =
    verdict === "PARFAIT"
      ? hero.scoreMult || 1
      : hero.scoreMult > 1
      ? 1 + (hero.scoreMult - 1) * 0.5
      : 1;
  const vegaBonus = state.overdrive && hero.overdriveFlatBonus ? hero.overdriveFlatBonus : 0;
  const points = Math.round(basePts * overdriveMult * goldMult * heroMult) + prismBonus + rushBonus + vegaBonus;

  state.score += points;
  wave.outcome = verdict.toLowerCase();

  // Strictly capped healing (ONLY before Palier 5 Tempest, never endless!)
  if (!state.heartsLocked) {
    if (wave.variant === "prism" && state.hearts < state.maxHearts) {
      state.hearts += 1;
    } else if (hero.healEvery && hero.healEvery > 0) {
      state.healCounter += 1;
      if (state.healCounter >= hero.healEvery) {
        state.healCounter = 0;
        if (state.hearts < state.maxHearts) {
          state.hearts += 1;
        }
      }
    }
  }

  state.history.push({
    id: wave.entryId,
    word: wave.displayWord,
    spokenWord: wave.spokenWord,
    ipa: wave.ipa,
    french: wave.french,
    expected: wave.correctLabel,
    ruleFr: wave.ruleFr,
    ok: true,
    verdict,
    points,
  });

  const specialTag =
    wave.variant === "gold"
      ? " [SOLAIRE x2]"
      : wave.variant === "prism"
      ? " [RELIQUE]"
      : wave.variant === "rush"
      ? " [ÉCLAIR]"
      : "";

  state.lastFeedback = {
    ok: true,
    verdict,
    textFr:
      verdict === "TÔT"
        ? `${wave.revealText}${specialTag} (+${points} · attends le Cercle d'Incantation pour PARFAIT !)`
        : `${wave.revealText} · ${wave.ipa}${specialTag} (+${points})`,
  };

  const popLabel = wave.variant === "gold" ? `${verdict} x2` : verdict;
  spawnSealShatter(state, wave, clampedLane, wave.variant === "prism" ? "#34d399" : verdictColor, popLabel, `+${points}`, false);
  state.shakeTimer = verdict === "PARFAIT" || isTwinCast ? 0.14 : 0.07;
  state.shakeMag = isTwinCast ? 5.8 : verdict === "PARFAIT" ? 4.4 : 2.2;
  state.flashTimer = 0.15;
  state.flashColor = wave.variant === "prism" ? "#34d399" : verdictColor;

  state.pendingEvents.push({ type: "sfx", kind: sfxKind, combo: state.combo });
  if (!prevOverdrive && state.overdrive) {
    state.pendingEvents.push({ type: "sfx", kind: "overdrive", combo: state.combo });
  }

  return { hit: true, ok: true, verdict, points, dtMs: Math.round(dt * 1000), wave };
}

export function stepGame(state, dt, songTimeSec) {
  if (state.phase !== "playing") return;
  const safeDt = Math.max(0, Math.min(0.1, dt));
  state.songTimeSec = Math.max(state.songTimeSec, songTimeSec);

  // Continuous time pressure keeps BPM strictly rising even between hits!
  const nextBpm = computeTargetBpm(state);
  if (nextBpm > state.bpm) {
    state.bpm = nextBpm;
    if (state.bpm > state.peakBpm) state.peakBpm = state.bpm;
    state.beatSec = 60 / state.bpm;
  }

  const visualBpm = state.songBpm > 0 ? state.songBpm : state.bpm;
  state.beatPhase = state.songBpm ? state.songTimeSec * visualBpm / 60 : state.beatPhase + safeDt * visualBpm / 60;

  if (state.stageBannerTimer > 0) {
    state.stageBannerTimer = Math.max(0, state.stageBannerTimer - safeDt);
  }

  const offsetSec = (state.audioOffsetMs || 0) / 1000;
  const judgeTime = state.songTimeSec - offsetSec;

  // Keep the Astral Bridge continuously fed (allows overlapping seals at high Paliers!)
  const unresolvedCount = state.waves.filter((w) => !w.resolved).length;
  const lastWave = state.waves[state.waves.length - 1];
  const lookahead = state.palier >= 4 ? state.beatSec * 1.45 : state.beatSec * 0.55;
  if (
    unresolvedCount === 0 ||
    (unresolvedCount < 2 && lastWave && judgeTime >= lastWave.targetTimeSec - lookahead)
  ) {
    spawnNextWave(state);
  }

  for (const wave of state.waves) {
    if (wave.resolved) continue;
    const travelDur = Math.max(0.35, wave.targetTimeSec - wave.spawnTimeSec);
    const remain = wave.targetTimeSec - judgeTime;
    wave.z = remain / travelDur;

    if (!wave.spokenOnSpawn && wave.z <= 1.02) {
      wave.spokenOnSpawn = true;
      state.pendingEvents.push({
        type: "speak-prompt",
        word: wave.spokenWord,
        trackId: state.trackId,
        waveId: wave.id,
      });
    }

    if (judgeTime - wave.targetTimeSec > MISS_PAST_SEC) {
      wave.resolved = true;
      wave.outcome = "miss";
      spawnSealShatter(state, wave, wave.correctLane, "#f43f5e", "MANQUÉ", "", true);
      state.lastFeedback = {
        ok: false,
        verdict: "MANQUÉ",
        textFr: `Sceau dissipé ! ${wave.revealText} — ${wave.ruleFr}`,
      };
      recordError(state, wave, -1, "miss");
      state.pendingEvents.push({ type: "sfx", kind: "bad", combo: 0 });
    }
  }

  if (state.heroSwingTimer > 0) state.heroSwingTimer = Math.max(0, state.heroSwingTimer - safeDt);
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - safeDt);
  if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - safeDt);

  for (let i = state.powerBolts.length - 1; i >= 0; i--) {
    state.powerBolts[i].life -= safeDt;
    if (state.powerBolts[i].life <= 0) state.powerBolts.splice(i, 1);
  }

  for (let i = state.slashArcs.length - 1; i >= 0; i--) {
    state.slashArcs[i].life -= safeDt;
    if (state.slashArcs[i].life <= 0) state.slashArcs.splice(i, 1);
  }

  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.life -= safeDt;
    const p = 1 - sw.life / sw.maxLife;
    sw.radius = 16 + (sw.maxRadius - 16) * p;
    if (sw.life <= 0) state.shockwaves.splice(i, 1);
  }

  for (let i = state.splitFragments.length - 1; i >= 0; i--) {
    const f = state.splitFragments[i];
    f.life -= safeDt;
    f.offsetX += f.vx * safeDt;
    f.offsetY += f.vy * safeDt;
    f.vy += 720 * safeDt;
    f.rot += f.rotVel * safeDt;
    if (f.life <= 0) state.splitFragments.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.vy += 450 * safeDt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.life -= safeDt;
    pop.y -= 54 * safeDt;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }

  if (state.waves.length > 26) {
    state.waves = state.waves.filter((w) => !w.resolved || judgeTime - w.targetTimeSec < 2.0);
  }
}

export function getAccuracyPct(state) {
  const total = state.perfects + state.goods + state.earlies + state.bads + state.misses;
  if (total === 0) return 0;
  const weighted = state.perfects * 1.0 + state.goods * 0.88 + state.earlies * 0.72;
  return Math.round((weighted / total) * 100);
}

export function getRunGrade(state) {
  const cleared = getWordsCleared(state);
  const acc = getAccuracyPct(state);
  if (cleared >= 45 && acc >= 88) return "S";
  if (cleared >= 26 && acc >= 80) return "A";
  if (cleared >= 12 && acc >= 65) return "B";
  return "C";
}
