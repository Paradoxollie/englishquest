// Cute, warm, evolving Nintendo / Yoshi's Island / Banjo-inspired procedural Web Audio soundtrack.
// Zero harsh SFX bleeps, zero robotic speech synthesis — pure pleasant adaptive video-game music!
const MUSIC_KEY = "eq-word-run-music";
let musicCtx = null;
let musicBus = null;
let musicFilter = null;
let musicReverb = null;
let musicEnabled = true;
let musicRunning = false;
let musicTimer = 0;
let nextNoteTime = 0;
let stepIdx = 0;
let activeBiomeMusic = 0;
let focusDucked = false;
let starBoosted = false;

try {
  musicEnabled = localStorage.getItem(MUSIC_KEY) !== "0";
} catch {}

export function isMusicOn() {
  return musicEnabled;
}

export function setMusicOn(on) {
  musicEnabled = Boolean(on);
  try { localStorage.setItem(MUSIC_KEY, musicEnabled ? "1" : "0"); } catch {}
  if (!musicEnabled) stopMusic();
  else startMusic(activeBiomeMusic);
  return musicEnabled;
}

function buildWarmReverb(ctx, dur = 0.52) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = buf.getChannelData(c);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.0) * 0.35;
    }
  }
  return buf;
}

export function prepareMusic() {
  if (!musicEnabled || typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!musicCtx) {
    musicCtx = new Ctor();
    const comp = musicCtx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;

    musicFilter = musicCtx.createBiquadFilter();
    musicFilter.type = "lowpass";
    musicFilter.frequency.value = 3400;
    musicFilter.Q.value = 0.55;

    const master = musicCtx.createGain();
    master.gain.value = 0.52;

    musicFilter.connect(comp);
    comp.connect(master);
    master.connect(musicCtx.destination);
    musicBus = musicFilter;

    try {
      const conv = musicCtx.createConvolver();
      conv.buffer = buildWarmReverb(musicCtx, 0.52);
      const wet = musicCtx.createGain();
      wet.gain.value = 0.22;
      conv.connect(wet);
      wet.connect(master);
      musicReverb = conv;
    } catch {
      musicReverb = null;
    }
  }
  if (musicCtx.state === "suspended") musicCtx.resume().catch(() => {});
  return musicCtx;
}

function midiToHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Warm wooden marimba / music-box celesta voice
function scheduleVoice(ctx, time, midi, dur, vol, kind = "lead") {
  if (!midi || !musicBus) return;
  const freq = midiToHz(midi);
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    if (kind === "lead") {
      // Soft rounded flute/marimba blend
      osc.type = "triangle";
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.014);
      g.gain.exponentialRampToValueAtTime(vol * 0.45, time + dur * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.frequency.setValueAtTime(freq, time);
      osc.connect(g);
      g.connect(musicBus);
      if (musicReverb) g.connect(musicReverb);

      // Gentle bell overtone shimmer
      const ov = ctx.createOscillator();
      const og = ctx.createGain();
      ov.type = "sine";
      ov.frequency.setValueAtTime(freq * 2, time);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(vol * 0.22, time + 0.008);
      og.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.48);
      ov.connect(og);
      og.connect(musicBus);
      ov.start(time);
      ov.stop(time + dur * 0.52 + 0.02);
    } else if (kind === "bass") {
      // Warm bouncy plucked bass
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(g);
      g.connect(musicBus);
    } else {
      // Soft chord pad / celesta sparkle
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(g);
      g.connect(musicBus);
      if (musicReverb) g.connect(musicReverb);
    }

    osc.start(time);
    osc.stop(time + dur + 0.03);
  } catch {}
}

// Soft woodblock/shaker beat (cute & cozy, never loud!)
function schedulePerc(ctx, time, accent) {
  if (!musicBus || focusDucked) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(accent ? 520 : 880, time);
    osc.frequency.exponentialRampToValueAtTime(accent ? 190 : 420, time + 0.04);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(accent ? 0.045 : 0.024, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
    osc.connect(g);
    g.connect(musicBus);
    osc.start(time);
    osc.stop(time + 0.07);
  } catch {}
}

// 4 Distinct 32-step (8-bar) Catchy Evolving Themes — 1 per Biome!
// MIDI note numbers (0 = rest). Designed with joyful Nintendo/Banjo phrasing & turnarounds!
const BIOME_THEMES = [
  // 0. Collines Émeraude — Sunny C Major bouncy adventure (118 BPM)
  {
    bpm: 118,
    lead: [
      72, 0, 76, 79, 81, 0, 79, 76,  74, 0, 76, 72, 74, 0, 0, 0,
      76, 0, 79, 84, 83, 0, 79, 76,  77, 76, 74, 72, 74, 0, 79, 0,
      81, 0, 84, 81, 79, 0, 76, 72,  74, 76, 77, 79, 76, 0, 0, 0,
      79, 0, 81, 79, 77, 0, 76, 74,  72, 0, 76, 79, 72, 0, 0, 0,
    ],
    bass: [
      48, 0, 55, 0, 48, 0, 55, 0,    50, 0, 55, 0, 43, 0, 55, 0,
      48, 0, 55, 0, 52, 0, 55, 0,    53, 0, 57, 0, 55, 0, 43, 0,
      53, 0, 57, 0, 48, 0, 52, 0,    50, 0, 53, 0, 48, 0, 55, 0,
      53, 0, 57, 0, 55, 0, 47, 0,    48, 0, 55, 0, 48, 0, 0, 0,
    ],
    chords: [
      [60, 64, 67], [62, 67, 71], [60, 64, 67], [65, 69, 72],
      [65, 69, 72], [62, 65, 69], [65, 69, 72], [60, 64, 67],
    ],
  },
  // 1. Canopée Mystique — Playful G Major / Banjo forest bounce (122 BPM)
  {
    bpm: 122,
    lead: [
      79, 0, 83, 86, 84, 0, 83, 79,  81, 0, 79, 76, 74, 0, 0, 0,
      79, 81, 83, 86, 88, 0, 86, 83, 84, 83, 81, 79, 81, 0, 0, 0,
      83, 0, 86, 88, 91, 0, 88, 86,  84, 0, 83, 81, 79, 0, 76, 0,
      79, 81, 83, 79, 78, 0, 81, 78, 79, 0, 83, 86, 79, 0, 0, 0,
    ],
    bass: [
      55, 0, 62, 0, 55, 0, 62, 0,    52, 0, 59, 0, 50, 0, 57, 0,
      55, 0, 62, 0, 52, 0, 59, 0,    48, 0, 55, 0, 50, 0, 57, 0,
      55, 0, 59, 0, 48, 0, 55, 0,    57, 0, 60, 0, 52, 0, 59, 0,
      48, 0, 55, 0, 50, 0, 54, 0,    55, 0, 62, 0, 55, 0, 0, 0,
    ],
    chords: [
      [67, 71, 74], [64, 67, 71], [67, 71, 74], [60, 64, 67],
      [67, 71, 74], [60, 64, 67], [62, 66, 69], [67, 71, 74],
    ],
  },
  // 2. Canyon Solaire — Upbeat D Major adventure groove (128 BPM)
  {
    bpm: 128,
    lead: [
      74, 0, 78, 81, 83, 0, 81, 78,  79, 78, 76, 74, 76, 0, 81, 0,
      86, 0, 85, 83, 81, 0, 78, 74,  76, 0, 79, 78, 76, 0, 0, 0,
      78, 81, 86, 0, 83, 81, 79, 0,  81, 78, 76, 74, 78, 0, 81, 0,
      83, 0, 86, 85, 81, 0, 79, 76,  74, 0, 78, 81, 74, 0, 0, 0,
    ],
    bass: [
      50, 0, 57, 0, 50, 0, 57, 0,    55, 0, 59, 0, 57, 0, 52, 0,
      50, 0, 57, 0, 54, 0, 57, 0,    55, 0, 59, 0, 57, 0, 45, 0,
      50, 0, 54, 0, 55, 0, 59, 0,    57, 0, 61, 0, 50, 0, 57, 0,
      55, 0, 59, 0, 57, 0, 49, 0,    50, 0, 57, 0, 50, 0, 0, 0,
    ],
    chords: [
      [62, 66, 69], [67, 71, 74], [62, 66, 69], [64, 69, 73],
      [62, 66, 69], [67, 71, 74], [64, 69, 73], [62, 66, 69],
    ],
  },
  // 3. Archipel Astral — Dreamy sparkling F Lydian celesta (130 BPM)
  {
    bpm: 130,
    lead: [
      77, 0, 81, 84, 88, 0, 86, 84,  81, 0, 83, 84, 79, 0, 0, 0,
      77, 81, 84, 89, 88, 0, 84, 81, 83, 0, 84, 86, 84, 0, 0, 0,
      89, 0, 88, 86, 84, 0, 81, 77,  79, 81, 83, 84, 81, 0, 79, 0,
      81, 0, 84, 88, 86, 0, 84, 79,  77, 0, 81, 84, 77, 0, 0, 0,
    ],
    bass: [
      53, 0, 60, 0, 53, 0, 60, 0,    55, 0, 62, 0, 48, 0, 55, 0,
      53, 0, 60, 0, 57, 0, 60, 0,    55, 0, 59, 0, 48, 0, 55, 0,
      58, 0, 62, 0, 53, 0, 57, 0,    55, 0, 59, 0, 57, 0, 60, 0,
      58, 0, 62, 0, 60, 0, 52, 0,    53, 0, 60, 0, 53, 0, 0, 0,
    ],
    chords: [
      [65, 69, 72], [67, 71, 74], [65, 69, 72], [60, 64, 67],
      [70, 74, 77], [65, 69, 72], [67, 71, 74], [65, 69, 72],
    ],
  },
];

function schedulerTick() {
  if (!musicRunning || !musicEnabled) return;
  const ctx = prepareMusic();
  if (!ctx || ctx.state !== "running") return;

  // Smooth adaptive filter: softer cozy tone during Focus Slow-Mo, sparkling bright during Star!
  const targetFreq = starBoosted ? 5600 : focusDucked ? 1450 : 3400;
  musicFilter.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.14);

  const theme = BIOME_THEMES[activeBiomeMusic % BIOME_THEMES.length];
  const bpm = theme.bpm * (starBoosted ? 1.14 : focusDucked ? 0.92 : 1.0);
  const stepDur = (60 / bpm) / 2; // 8th-note steps

  while (nextNoteTime < ctx.currentTime + 0.18) {
    const s = stepIdx % theme.lead.length;
    const leadNote = theme.lead[s];
    const bassNote = theme.bass[s];

    if (leadNote) {
      scheduleVoice(ctx, nextNoteTime, leadNote + (starBoosted ? 12 : 0), stepDur * 1.45, focusDucked ? 0.085 : 0.115, "lead");
    }
    if (bassNote) {
      scheduleVoice(ctx, nextNoteTime, bassNote, stepDur * 1.3, focusDucked ? 0.065 : 0.105, "bass");
    }
    // Gentle warm chord shimmer on each bar start (every 8 eighth-notes)
    if (s % 8 === 0) {
      const chord = theme.chords[Math.floor(s / 8) % theme.chords.length];
      chord.forEach((n, idx) => scheduleVoice(ctx, nextNoteTime + idx * 0.02, n, stepDur * 5.2, 0.032, "pad"));
    }
    // Cute soft woodblock pulse on beats
    if (s % 2 === 0) {
      schedulePerc(ctx, nextNoteTime, s % 4 === 0);
    }

    nextNoteTime += stepDur;
    stepIdx = (stepIdx + 1) % theme.lead.length;
  }
}

export function startMusic(biomeIdx = 0) {
  activeBiomeMusic = biomeIdx % BIOME_THEMES.length;
  const ctx = prepareMusic();
  if (!ctx) return;
  if (!musicRunning) {
    musicRunning = true;
    nextNoteTime = ctx.currentTime + 0.06;
    clearInterval(musicTimer);
    musicTimer = setInterval(schedulerTick, 55);
  }
}

export function updateMusicMood({ biomeIndex = 0, inFocus = false, starActive = false } = {}) {
  activeBiomeMusic = biomeIndex % BIOME_THEMES.length;
  focusDucked = Boolean(inFocus);
  starBoosted = Boolean(starActive);
}

export function stopMusic() {
  musicRunning = false;
  clearInterval(musicTimer);
  musicTimer = 0;
}
