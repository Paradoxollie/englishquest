/**
 * Royalty-Free Studio Music Player (1.0x Natural Tempo — ZERO Time-Stretching!),
 * Soft Voice-First Mixing + Live Music Volume Control, Hardware Clock,
 * Organic Ink-Power SFX & Breeze HD Voice Engine for Soundcaster.
 *
 * Four edited recordings, played at their original speed. Automatic mode draws
 * one track per run. Gameplay and the equalizer read the same selection.
 */

import { clipIdForWord } from "./phonology-bank.mjs";

const MUTE_KEY = "eq-sound-muted";
export const DEFAULT_MUSIC_VOLUME = 52; // Balanced rhythm-game default (clearly audible + crisp voice headroom, ZERO pumping!)
const MAX_SONG_GAIN_AT_100 = 0.88;      // Full concert headroom when player pushes slider to 100%
const MEDIA_STALL_MS = 3500;

export const SONG_META = {
  "song-rock": { title: "Cool Rock", genre: "Rock", artist: "Kevin MacLeod", bpm: 129, bars: 48, url: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100279" },
  "song-electro": { title: "Ethernight Club", genre: "Électro", artist: "Kevin MacLeod", bpm: 117, bars: 40, url: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2100002" },
  "song-rap": { title: "Basic Implosion", genre: "Hip-hop", artist: "Kevin MacLeod", bpm: 95, bars: 40, url: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600032" },
  "song-funk": { title: "Funky Chunk", genre: "Funk", artist: "Kevin MacLeod", bpm: 115, bars: 44, url: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500054" },
};
const SONG_IDS = Object.keys(SONG_META);

export const MUSIC_MODES = [
  { id: "auto", labelFr: "Aléatoire" },
  ...Object.entries(SONG_META).map(([id, song]) => ({ id: id.slice(5), labelFr: song.genre })),
  { id: "minimal", labelFr: "Voix seule" },
];

const SFX_IDS = [
  "sfx-cast", "sfx-perfect", "sfx-good", "sfx-early", "sfx-bad",
  "sfx-awakening", "sfx-palier", "sfx-shield", "sfx-victory",
];

let autoSongId = null;

let ctx = null;
let masterGain = null;
let sfxBus = null;
let voiceBus = null;
let analyser = null;
let freqData = null;

let muted = false;
let musicStyle = "auto";
let musicVolumePct = DEFAULT_MUSIC_VOLUME;
let activeSongEl = null;
let activeSongId = null;

const studioBuffers = new Map();
const preloadedSongs = new Map();
let sfxLoadStarted = false;

try {
  if (typeof window !== "undefined") {
    muted = window.localStorage.getItem(MUTE_KEY) === "1";
  }
} catch {
  muted = false;
}

const clockState = {
  active: false,
  paused: false,
  // Game time is continuous. Media time wraps back to zero at each authored loop.
  position: 0,
  originMs: 0,
  cycleStart: 0,
  lastMediaSec: 0,
  mediaClock: false,
  mediaProgressMs: 0,
  retryOn: null,
};

function computeBaseSongGain() {
  const norm = Math.max(0, Math.min(100, musicVolumePct)) / 100;
  return norm * MAX_SONG_GAIN_AT_100;
}

export function getMusicVolume() {
  return musicVolumePct;
}

export function setMusicVolume(pct) {
  const num = Number(pct);
  musicVolumePct = Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num))) : DEFAULT_MUSIC_VOLUME;
  if (activeSongEl) updateSongVolume();
  return musicVolumePct;
}

export function drawOpeningSong(previousId, random = Math.random) {
  const choices = SONG_IDS.filter((id) => id !== previousId);
  autoSongId = choices[Math.floor(random() * choices.length)];
  return autoSongId;
}

export function getSelectedSongId() {
  if (musicStyle === "minimal") return null;
  if (musicStyle === "auto") return autoSongId || drawOpeningSong(null);
  return `song-${musicStyle}`;
}

export function getActiveSongBpm() {
  return SONG_META[getSelectedSongId()]?.bpm || 0;
}

function updateSongVolume() {
  activeSongEl.volume = computeBaseSongGain();
  activeSongEl.muted = muted || musicVolumePct === 0;
}

const eqArray = new Float32Array(16);

function dataUrlToArrayBuffer(dataUrl) {
  const comma = dataUrl.indexOf(",");
  const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

function resolveStudioAssetUrl(id) {
  if (typeof window === "undefined") return null;
  const inline = window.__BEAT_AND_SPEAK_STUDIO_SFX__;
  if (inline && inline[id]) return inline[id];
  return `./studio-sfx/${id}.mp3`;
}

function loadStudioSfxBuffers() {
  if (sfxLoadStarted || !ctx) return;
  sfxLoadStarted = true;
  for (const id of SFX_IDS) {
    const url = resolveStudioAssetUrl(id);
    if (!url) continue;
    if (url.startsWith("data:")) {
      try {
        const ab = dataUrlToArrayBuffer(url);
        ctx.decodeAudioData(ab).then((buf) => studioBuffers.set(id, buf)).catch(() => {});
      } catch {}
    } else if (typeof fetch !== "undefined") {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("404"))))
        .then((ab) => ctx.decodeAudioData(ab))
        .then((buf) => studioBuffers.set(id, buf))
        .catch(() => {});
    }
  }
}

export function preloadSelectedSong() {
  const id = getSelectedSongId();
  if (!id || typeof Audio === "undefined") return null;
  if (!preloadedSongs.has(id)) {
    const el = new Audio();
    el.preload = "auto";
    el.loop = true;
    el.addEventListener("error", () => {
      if (el === activeSongEl && clockState.mediaClock) setFallbackClock(getSongTimeSec());
    });
    el.addEventListener("canplay", () => {
      if (el === activeSongEl && clockState.retryOn === "canplay" && !clockState.paused) {
        switchSong(getSongTimeSec());
      }
    });
    el.src = resolveStudioAssetUrl(id);
    preloadedSongs.set(id, el);
  }
  return preloadedSongs.get(id);
}

function ensureAudioGraph() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    ctx = new Ctor();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -11;
    comp.knee.value = 14;
    comp.ratio.value = 3.0;
    comp.attack.value = 0.005;
    comp.release.value = 0.14;

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0.0001 : 0.94;

    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.68;

    // Crisp vocal EQ chain so English words cut cleanly over steady music with ZERO volume pumping!
    const voiceHpf = ctx.createBiquadFilter();
    voiceHpf.type = "highpass";
    voiceHpf.frequency.value = 95;

    const voicePresence = ctx.createBiquadFilter();
    voicePresence.type = "peaking";
    voicePresence.frequency.value = 2400;
    voicePresence.Q.value = 0.9;
    voicePresence.gain.value = 3.2;

    voiceBus = ctx.createGain();
    voiceBus.gain.value = 1.85;

    analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.74;
    freqData = new Uint8Array(analyser.frequencyBinCount);

    sfxBus.connect(analyser);
    voiceBus.connect(voiceHpf);
    voiceHpf.connect(voicePresence);
    voicePresence.connect(comp);
    analyser.connect(comp);
    comp.connect(masterGain);
    masterGain.connect(ctx.destination);
  }
  loadStudioSfxBuffers();
  if (ctx.state === "suspended" && !muted) {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function unlockAudio() {
  const c = ensureAudioGraph();
  if (c && c.state === "suspended") {
    c.resume().catch(() => {});
  }
  if (masterGain && c) {
    masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.94, c.currentTime, 0.02);
  }
  if (clockState.active && !clockState.paused && clockState.retryOn === "gesture") {
    switchSong(getSongTimeSec());
  }
  return c;
}

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  muted = Boolean(next);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    }
  } catch {}
  if (ctx && masterGain) {
    masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.94, ctx.currentTime, 0.02);
  }
  if (activeSongEl) {
    updateSongVolume();
  }
  if (muted) stopWordSpeech();
  return muted;
}

export function getMusicStyle() {
  return musicStyle;
}

function loopSeconds(id) {
  const song = SONG_META[id];
  return song.bars * 4 * 60 / song.bpm;
}

function setFallbackClock(position, retryOn = null) {
  clockState.position = position;
  clockState.originMs = performance.now();
  clockState.mediaClock = false;
  clockState.retryOn = retryOn;
}

// Ignore late play promises from a stopped run, paused track or an earlier switch.
let playRequest = 0;
function playCurrentSong() {
  const el = activeSongEl;
  if (!el || !clockState.active || clockState.paused) return;
  const request = ++playRequest;
  el.play().catch((error) => {
    if (request === playRequest && clockState.mediaClock) {
      setFallbackClock(getSongTimeSec(), error.name === "NotAllowedError" ? "gesture" : null);
    }
  });
}

function switchSong(position) {
  ++playRequest;
  if (activeSongEl) activeSongEl.pause();
  activeSongId = getSelectedSongId();
  activeSongEl = preloadSelectedSong();
  setFallbackClock(position);
  if (!activeSongEl) return;

  const el = activeSongEl;
  const period = loopSeconds(activeSongId);
  const localTime = position % period;
  clockState.lastMediaSec = localTime;
  clockState.cycleStart = position - localTime;
  clockState.mediaClock = true;
  clockState.mediaProgressMs = performance.now();
  // Seeking before loadedmetadata sets the start position on slow connections.
  el.currentTime = localTime;
  el.playbackRate = 1.0;
  updateSongVolume();
  playCurrentSong();
}

export function setMusicStyle(style) {
  const previous = activeSongId;
  musicStyle = MUSIC_MODES.some((mode) => mode.id === style) ? style : "auto";
  if (clockState.active && previous !== getSelectedSongId()) switchSong(getSongTimeSec());
  return musicStyle;
}

export function startBeatClock() {
  stopBeatClock();
  clockState.active = true;
  switchSong(0);
}

export function pauseBeatClock() {
  if (!clockState.active || clockState.paused) return;
  clockState.position = getSongTimeSec();
  clockState.paused = true;
  ++playRequest;
  activeSongEl?.pause();
}

export function resumeBeatClock() {
  if (!clockState.active || !clockState.paused) return;
  clockState.paused = false;
  switchSong(clockState.position);
}

export function stopBeatClock() {
  ++playRequest;
  clockState.active = false;
  clockState.paused = false;
  activeSongEl?.pause();
  activeSongEl = null;
  activeSongId = null;
  setFallbackClock(0);
}

export function getSongTimeSec(nowMs = performance.now()) {
  if (!clockState.active) return 0;
  if (clockState.paused) return clockState.position;
  if (!clockState.mediaClock) {
    return clockState.position + Math.max(0, nowMs - clockState.originMs) / 1000;
  }
  // Wait through short stalls. Some offline decoders never resolve play() or
  // report an error. Keep that case playable and rejoin at game time if it loads.
  const period = loopSeconds(activeSongId);
  const local = activeSongEl.seeking ? clockState.lastMediaSec : Math.min(period, activeSongEl.currentTime);
  if (local !== clockState.lastMediaSec) {
    clockState.mediaProgressMs = nowMs;
  } else if (nowMs - clockState.mediaProgressMs >= MEDIA_STALL_MS) {
    ++playRequest;
    activeSongEl.pause();
    setFallbackClock(clockState.position, "canplay");
    return clockState.position;
  }
  // Encoder padding is outside the musical loop, including after several laps.
  if (local < clockState.lastMediaSec - period / 2) clockState.cycleStart += period;
  clockState.lastMediaSec = local;
  clockState.position = Math.max(clockState.position, clockState.cycleStart + local);
  return clockState.position;
}

export function getEqBands(songTimeSec, bpm, combo, overdrive) {
  const naturalBpm = (activeSongId && SONG_META[activeSongId]?.bpm) || bpm || 115;
  const beat = (songTimeSec * naturalBpm) / 60;
  const kickPulse = Math.pow(Math.max(0, 1 - (beat % 1) * 2.2), 2);
  const snarePulse = Math.pow(Math.max(0, 1 - ((beat + 0.5) % 1) * 2.5), 2);
  const boost = musicStyle === "minimal" || muted || musicVolumePct === 0 ? 0.22 : overdrive ? 1.0 : Math.min(0.95, 0.52 + combo * 0.04);
  for (let i = 0; i < 16; i++) {
    const wave = 0.30 + 0.38 * Math.sin(songTimeSec * 7.8 + i * 0.62) * 0.5 + 0.18;
    const drumLift = i < 4 ? kickPulse * 0.62 : i < 10 ? snarePulse * 0.42 : kickPulse * 0.28;
    eqArray[i] = Math.min(1, (wave + drumLift) * boost);
  }
  return eqArray;
}

function triggerSample(id, time, bus, gainVal = 0.8, rate = 1.0, maxDur = null) {
  if (!ctx || !bus) return false;
  const buf = studioBuffers.get(id);
  if (!buf) return false;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  if (rate !== 1.0) src.playbackRate.setValueAtTime(rate, time);
  const g = ctx.createGain();
  if (maxDur && maxDur < buf.duration) {
    g.gain.setValueAtTime(gainVal, time);
    g.gain.setValueAtTime(gainVal, time + Math.max(0.02, maxDur - 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, time + maxDur);
    src.start(time);
    src.stop(time + maxDur + 0.01);
  } else {
    g.gain.setValueAtTime(gainVal, time);
    src.start(time);
  }
  src.connect(g);
  g.connect(bus);
  return true;
}

function sfxSoftChime(freq, dur = 0.12, gainVal = 0.09) {
  const c = ensureAudioGraph();
  if (!c || !sfxBus || c.state !== "running") return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, c.currentTime);
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.linearRampToValueAtTime(gainVal, c.currentTime + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  osc.connect(g);
  g.connect(sfxBus);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + dur + 0.01);
}

const HARMONIC_LIFTS = [1.0, 1.0, 1.06, 1.122, 1.189, 1.26];

export function playSfx(kind, combo = 0) {
  if (muted) return;
  const c = ensureAudioGraph();
  if (!c || !sfxBus || c.state !== "running") return;
  const now = c.currentTime;
  const rate = HARMONIC_LIFTS[Math.min(HARMONIC_LIFTS.length - 1, Math.floor(combo / 3))] || 1.0;

  switch (kind) {
    case "click":
      if (!triggerSample("sfx-early", now, sfxBus, 0.38, 1.25, 0.18)) sfxSoftChime(660, 0.06, 0.07);
      break;
    case "countdown":
      if (!triggerSample("sfx-early", now, sfxBus, 0.45, 0.95, 0.16)) sfxSoftChime(587.33, 0.08, 0.08);
      break;
    case "countdown-go":
      if (!triggerSample("sfx-good", now, sfxBus, 0.72, 1.0)) sfxSoftChime(783.99, 0.16, 0.11);
      break;
    case "swing":
      if (!triggerSample("sfx-cast", now, sfxBus, 0.62, 1.0)) sfxSoftChime(520, 0.07, 0.06);
      break;
    case "perfect":
      triggerSample("sfx-cast", now, sfxBus, 0.42, 1.05);
      if (!triggerSample("sfx-perfect", now, sfxBus, 0.80, rate)) sfxSoftChime(783.99, 0.15, 0.12);
      break;
    case "good":
      triggerSample("sfx-cast", now, sfxBus, 0.38, 1.0);
      if (!triggerSample("sfx-good", now, sfxBus, 0.74, rate)) sfxSoftChime(659.25, 0.12, 0.10);
      break;
    case "early":
      if (!triggerSample("sfx-early", now, sfxBus, 0.68, 1.0)) sfxSoftChime(523.25, 0.10, 0.08);
      break;
    case "bad":
      if (!triggerSample("sfx-bad", now, sfxBus, 0.82, 1.0)) sfxSoftChime(196, 0.16, 0.09);
      break;
    case "shield":
      if (!triggerSample("sfx-shield", now, sfxBus, 0.85, 1.0)) sfxSoftChime(880, 0.18, 0.11);
      break;
    case "speedup":
      if (!triggerSample("sfx-palier", now, sfxBus, 0.84, 1.0)) sfxSoftChime(783.99, 0.2, 0.12);
      break;
    case "overdrive":
      if (!triggerSample("sfx-awakening", now, sfxBus, 0.88, 1.0)) sfxSoftChime(987.77, 0.24, 0.13);
      break;
    case "victory":
      if (!triggerSample("sfx-victory", now, sfxBus, 0.90, 1.0)) sfxSoftChime(783.99, 0.3, 0.13);
      break;
    case "gameover":
      if (!triggerSample("sfx-bad", now, sfxBus, 0.78, 0.92)) sfxSoftChime(220, 0.24, 0.09);
      break;
  }
}

// ---------- Neural Breeze TTS 2 MP3 Player (Preload + Offline Inline + Web) ----------

let activeAudioEl = null;
let activeBufferSource = null;
const decodedBufferCache = new Map();
const preloadAudioMap = new Map();
let voicesCache = [];
let speechToken = 0;

function resolveClipUrl(clipId) {
  if (typeof window === "undefined") return null;
  const inlineMap = window.__BEAT_AND_SPEAK_VOICE_DATA__;
  if (inlineMap && inlineMap[clipId]) return inlineMap[clipId];
  const clips = window.__BEAT_AND_SPEAK_CLIPS__;
  if (Array.isArray(clips) && clips.includes(clipId)) {
    return `./audio/${clipId}.mp3`;
  }
  return null;
}

export function preloadWordAudio(word) {
  const clipId = clipIdForWord(word);
  if (!clipId || decodedBufferCache.has(clipId) || preloadAudioMap.has(clipId)) return;
  const url = resolveClipUrl(clipId);
  if (!url) return;

  // Pre-decode into Web Audio buffer so words play through the crisp voiceBus EQ with ZERO latency!
  if (ctx) {
    if (url.startsWith("data:")) {
      try {
        preloadAudioMap.set(clipId, true);
        const ab = dataUrlToArrayBuffer(url);
        ctx.decodeAudioData(ab).then((buf) => decodedBufferCache.set(clipId, buf)).catch(() => {});
        return;
      } catch {}
    } else if (typeof fetch !== "undefined") {
      preloadAudioMap.set(clipId, true);
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("404"))))
        .then((ab) => ctx.decodeAudioData(ab))
        .then((buf) => decodedBufferCache.set(clipId, buf))
        .catch(() => {
          preloadAudioMap.delete(clipId);
        });
      return;
    }
  }

  if (typeof Audio !== "undefined") {
    try {
      const el = new Audio();
      el.preload = "auto";
      el.src = url;
      preloadAudioMap.set(clipId, el);
    } catch {}
  }
}

function getEnglishVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  try {
    const raw = window.speechSynthesis.getVoices();
    if (raw.length) voicesCache = raw;
  } catch {}
  return voicesCache.filter((v) => /^en([-_]|$)/i.test(v.lang));
}

function pickBestEnglishVoice() {
  const pool = getEnglishVoices();
  if (!pool.length) return null;
  const score = (v) => {
    let s = 0;
    if (/^en[-_]US/i.test(v.lang)) s += 4;
    else if (/^en[-_]GB/i.test(v.lang)) s += 2;
    if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 6;
    else if (/google/i.test(v.name)) s += 3;
    return s;
  };
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

export function getVoiceEngineStatus() {
  if (typeof window !== "undefined") {
    const inlineMap = window.__BEAT_AND_SPEAK_VOICE_DATA__;
    if (inlineMap && Object.keys(inlineMap).length > 0) {
      return { mode: "breeze-inline", labelFr: `Voix Studio HD embarquées (${Object.keys(inlineMap).length} mots)` };
    }
    const clips = window.__BEAT_AND_SPEAK_CLIPS__;
    if (Array.isArray(clips) && clips.length > 0) {
      return { mode: "breeze", labelFr: `Voix Studio HD (${clips.length} mots)` };
    }
  }
  const enVoices = getEnglishVoices();
  if (enVoices.length > 0) {
    return { mode: "tts", labelFr: `Voix navigateur (${enVoices[0].name})` };
  }
  return { mode: "visual", labelFr: "Grimoire phonétique IPA" };
}

export function stopWordSpeech() {
  speechToken += 1;
  if (activeBufferSource) {
    try {
      activeBufferSource.stop();
    } catch {}
    activeBufferSource = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {}
    activeAudioEl = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

export function speakWord(word, { rate = 1.0, force = false } = {}) {
  if (!word || (muted && !force)) return false;
  const clean = String(word).trim();
  const clipId = clipIdForWord(clean);
  if (!clipId) return false;

  stopWordSpeech();
  const myToken = speechToken;
  // ZERO volume ducking / ZERO pumping on activeSongEl!

  const c = ensureAudioGraph();
  const clipUrl = resolveClipUrl(clipId);
  if (clipUrl) {
    if (c && decodedBufferCache.has(clipId)) {
      const src = c.createBufferSource();
      src.buffer = decodedBufferCache.get(clipId);
      src.playbackRate.value = rate;
      src.connect(voiceBus);
      activeBufferSource = src;
      src.onended = () => {
        if (activeBufferSource === src) activeBufferSource = null;
      };
      src.start(0);
      return true;
    }

    if (c && clipUrl.startsWith("data:")) {
      try {
        const ab = dataUrlToArrayBuffer(clipUrl);
        c.decodeAudioData(ab)
          .then((buf) => {
            decodedBufferCache.set(clipId, buf);
            if (myToken !== speechToken) return;
            const src = c.createBufferSource();
            src.buffer = buf;
            src.playbackRate.value = rate;
            src.connect(voiceBus);
            activeBufferSource = src;
            src.onended = () => {
              if (activeBufferSource === src) activeBufferSource = null;
            };
            src.start(0);
          })
          .catch(() => {
            if (myToken === speechToken) speakViaSpeechSynthesis(clean, rate);
          });
        return true;
      } catch {}
    }

    if (typeof Audio !== "undefined") {
      try {
        const cached = preloadAudioMap.get(clipId);
        const audio = cached && typeof cached === "object" ? cached : new Audio(clipUrl);
        preloadAudioMap.delete(clipId);
        audio.playbackRate = rate;
        audio.volume = 1.0;
        activeAudioEl = audio;

        if (c && typeof fetch !== "undefined" && !clipUrl.startsWith("data:")) {
          fetch(clipUrl)
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("404"))))
            .then((ab) => c.decodeAudioData(ab))
            .then((buf) => decodedBufferCache.set(clipId, buf))
            .catch(() => {});
        }

        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            if (myToken === speechToken) speakViaSpeechSynthesis(clean, rate);
          });
        }
        return true;
      } catch {}
    }
  }

  return speakViaSpeechSynthesis(clean, rate);
}

function speakViaSpeechSynthesis(text, rate = 0.98) {
  if (typeof window === "undefined" || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance === "undefined") {
    return false;
  }
  try {
    const utter = new window.SpeechSynthesisUtterance(text);
    const voice = pickBestEnglishVoice();
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = "en-US";
    }
    utter.rate = rate;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  getEnglishVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    getEnglishVoices();
  });
}
