/**
 * Audio & English pronunciation engine for Hero Surge.
 * - Shares `eq-sound-muted` with the rest of English Quest (`lib/games/audio.ts`).
 * - Plays real recorded English Quest `.mp3` files (`public/audio/mots/`, etc.) when available via
 *   `window.__WORD_SURVIVOR_AUDIO__`, falling back cleanly to Natural/Google Web Speech English voices.
 */

let audioCtx = null;
let muted = false;
let activeWordPlayer = null;
let cachedVoices = [];
let voicesBound = false;

try {
  if (typeof window !== "undefined") {
    muted = window.localStorage.getItem("eq-sound-muted") === "1";
  }
} catch {
  muted = false;
}

function getCtx() {
  if (muted || typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function isMuted() {
  return muted;
}

export function stopEnglishAudio() {
  if (activeWordPlayer) {
    try {
      activeWordPlayer.pause();
      activeWordPlayer.currentTime = 0;
    } catch {}
    activeWordPlayer = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

export function setMuted(next) {
  muted = Boolean(next);
  if (muted) stopEnglishAudio();
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("eq-sound-muted", muted ? "1" : "0");
    }
  } catch {}
  return muted;
}

export function wordAudioSlug(text) {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function getBestEnglishVoice() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length) cachedVoices = list;
    if (!voicesBound) {
      voicesBound = true;
      window.speechSynthesis.addEventListener?.("voiceschanged", () => {
        try {
          cachedVoices = window.speechSynthesis.getVoices() || [];
        } catch {}
      });
    }
  } catch {}
  const enPool = (cachedVoices || []).filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (!enPool.length) return null;
  const scoreVoice = (v) => {
    let s = 0;
    if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 6;
    else if (/google/i.test(v.name)) s += 4;
    if (/^en[-_](GB|US)/i.test(v.lang)) s += 3;
    return s;
  };
  return [...enPool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
}

function speakWithTts(cleanText, rate = 0.98) {
  if (muted || typeof window === "undefined" || !window.speechSynthesis) return false;
  try {
    window.speechSynthesis.cancel();
    const spoken = cleanText === "CEO" || cleanText === "DNA" || cleanText === "CV" || cleanText === "PE"
      ? cleanText
      : /[a-z]/.test(cleanText)
        ? cleanText
        : cleanText.toLowerCase();
    const utt = new SpeechSynthesisUtterance(spoken);
    const voice = getBestEnglishVoice();
    if (voice) {
      utt.voice = voice;
      utt.lang = voice.lang || "en-GB";
    } else {
      utt.lang = "en-GB";
    }
    utt.rate = rate;
    utt.volume = 0.92;
    window.speechSynthesis.speak(utt);
    return true;
  } catch {
    return false;
  }
}

export function speakEnglish(text, { force = false, rate = 0.98 } = {}) {
  if ((muted && !force) || typeof window === "undefined") return;
  const clean = String(text || "").trim();
  if (!clean) return;

  const slug = wordAudioSlug(clean);
  const audioMap = window.__WORD_SURVIVOR_AUDIO__ || null;
  const mp3Url = slug && audioMap ? audioMap[slug] : null;

  if (mp3Url && typeof Audio !== "undefined") {
    try {
      if (activeWordPlayer) {
        activeWordPlayer.pause();
        activeWordPlayer = null;
      }
      const player = new Audio(mp3Url);
      player.volume = 0.92;
      activeWordPlayer = player;
      player.onerror = () => {
        if (activeWordPlayer === player) activeWordPlayer = null;
        speakWithTts(clean, rate);
      };
      player.onended = () => {
        if (activeWordPlayer === player) activeWordPlayer = null;
      };
      const p = player.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (activeWordPlayer === player) activeWordPlayer = null;
          speakWithTts(clean, rate);
        });
      }
      return;
    } catch {}
  }
  speakWithTts(clean, rate);
}

function tone(freq, duration, type = "triangle", gainVal = 0.09, delay = 0, endFreq = null) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(duration, gainVal = 0.08, delay = 0, filterFreq = 1200) {
  const c = getCtx();
  if (!c) return;
  const len = Math.max(1, Math.floor(c.sampleRate * duration));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gain = c.createGain();
  gain.gain.value = gainVal;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start(c.currentTime + delay);
}

export function playSfx(kind, combo = 1) {
  if (muted) return;
  const lift = Math.min(1.45, 1 + Math.max(0, combo - 1) * 0.05);
  switch (kind) {
    case "click":
      tone(640, 0.035, "sine", 0.05, 0, 780);
      break;
    case "shoot":
      tone(460, 0.055, "triangle", 0.055, 0, 260);
      break;
    case "dash":
      noiseBurst(0.11, 0.08, 0, 1700);
      tone(340, 0.11, "sine", 0.07, 0, 700);
      break;
    case "shockwave":
      noiseBurst(0.18, 0.12, 0, 420);
      tone(190, 0.18, "triangle", 0.12, 0, 68);
      tone(380, 0.12, "sine", 0.08, 0.03, 620);
      break;
    case "holo":
      tone(540, 0.08, "sine", 0.07, 0, 860);
      tone(860, 0.12, "triangle", 0.07, 0.05, 1180);
      break;
    case "hit-ok":
      tone(660 * lift, 0.08, "triangle", 0.09, 0, 920 * lift);
      tone(990 * lift, 0.11, "sine", 0.08, 0.04, 1240 * lift);
      break;
    case "armor-hit":
      tone(420, 0.07, "square", 0.07, 0, 620);
      tone(760, 0.09, "triangle", 0.08, 0.03, 540);
      break;
    case "hit-bad":
      noiseBurst(0.16, 0.12, 0, 520);
      tone(220, 0.14, "sawtooth", 0.09, 0, 140);
      tone(150, 0.18, "sawtooth", 0.09, 0.1, 105);
      break;
    case "shield":
      tone(520, 0.1, "sine", 0.09, 0, 880);
      tone(880, 0.14, "triangle", 0.08, 0.05, 620);
      break;
    case "gem":
      tone(920, 0.055, "sine", 0.06, 0, 1340);
      break;
    case "levelup":
      tone(523.25, 0.09, "triangle", 0.1, 0);
      tone(659.25, 0.09, "triangle", 0.1, 0.07);
      tone(783.99, 0.09, "triangle", 0.1, 0.14);
      tone(1046.5, 0.22, "sine", 0.11, 0.21);
      break;
    case "super":
      noiseBurst(0.24, 0.14, 0, 950);
      tone(392, 0.14, "triangle", 0.11, 0, 784);
      tone(784, 0.2, "sine", 0.12, 0.08, 1174);
      tone(1174, 0.24, "sine", 0.1, 0.16, 1568);
      break;
    case "boss-spawn":
    case "boss-quiz":
      tone(196, 0.16, "sawtooth", 0.09, 0, 146);
      tone(293.66, 0.18, "triangle", 0.1, 0.12, 392);
      break;
    case "boss-down":
      noiseBurst(0.26, 0.16, 0, 700);
      tone(523.25, 0.1, "triangle", 0.1, 0);
      tone(659.25, 0.1, "triangle", 0.1, 0.08);
      tone(1046.5, 0.28, "sine", 0.12, 0.16);
      break;
    case "boss-fail":
      tone(280, 0.14, "sawtooth", 0.08, 0, 196);
      tone(196, 0.22, "sawtooth", 0.08, 0.12, 130);
      break;
    case "victory":
      tone(523.25, 0.1, "triangle", 0.1, 0);
      tone(659.25, 0.1, "triangle", 0.1, 0.09);
      tone(783.99, 0.12, "triangle", 0.11, 0.18);
      tone(1046.5, 0.3, "sine", 0.12, 0.28);
      break;
    case "gameover":
      tone(330, 0.14, "triangle", 0.09, 0, 240);
      tone(240, 0.2, "sawtooth", 0.08, 0.14, 140);
      break;
  }
}
