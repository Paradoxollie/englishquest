/**
 * Zero-dependency Web Audio API arcade sound synthesizer for Brewmaster.
 * Tactile kitchen & alchemy SFX: dash whoosh, pop pickup, cauldron bubble,
 * comic boom, slip slide, café bell, fever chord, victory fanfare.
 */

let audioCtx = null;
let muted = false;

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

export function setMuted(next) {
  muted = Boolean(next);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("eq-sound-muted", muted ? "1" : "0");
    }
  } catch {}
  return muted;
}

function tone(freq, duration, type = "triangle", gainVal = 0.1, delay = 0, endFreq = null) {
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
  const lift = Math.min(1.4, 1 + Math.max(0, combo - 1) * 0.06);
  switch (kind) {
    case "click":
      tone(660, 0.035, "sine", 0.05, 0, 780);
      break;
    case "step":
      tone(150, 0.03, "triangle", 0.025, 0, 110);
      break;
    case "dash":
      noiseBurst(0.11, 0.08, 0, 1600);
      tone(340, 0.11, "sine", 0.08, 0, 680);
      break;
    case "pickup":
      tone(520, 0.07, "triangle", 0.09, 0, 740);
      break;
    case "toggle":
      tone(440, 0.05, "sine", 0.07, 0, 660);
      break;
    case "trash":
      noiseBurst(0.08, 0.08, 0, 650);
      tone(220, 0.11, "triangle", 0.08, 0, 110);
      break;
    case "brew-splash":
      tone(310, 0.09, "sine", 0.1, 0, 560);
      tone(490, 0.11, "sine", 0.07, 0.06, 720);
      break;
    case "brew-ready":
      tone(523.25, 0.09, "triangle", 0.09, 0);
      tone(659.25, 0.09, "triangle", 0.09, 0.06);
      tone(1046.5, 0.18, "sine", 0.1, 0.12);
      break;
    case "cook-start":
      noiseBurst(0.14, 0.09, 0, 2200);
      tone(290, 0.09, "triangle", 0.07, 0, 420);
      break;
    case "cook-done":
      tone(740, 0.08, "sine", 0.09, 0);
      tone(1108.73, 0.14, "sine", 0.09, 0.06);
      break;
    case "boom":
      noiseBurst(0.28, 0.18, 0, 420);
      tone(160, 0.28, "sawtooth", 0.15, 0, 45);
      tone(320, 0.22, "triangle", 0.09, 0.05, 110);
      break;
    case "slip":
      tone(680, 0.16, "sine", 0.09, 0, 260);
      tone(260, 0.14, "sine", 0.08, 0.14, 520);
      break;
    case "bump":
      tone(140, 0.12, "square", 0.08, 0, 80);
      break;
    case "serve-ok":
      tone(987.77 * lift, 0.09, "sine", 0.1, 0);
      tone(1318.51 * lift, 0.2, "sine", 0.11, 0.07);
      if (combo >= 3) tone(1567.98 * lift, 0.18, "triangle", 0.08, 0.13);
      break;
    case "serve-bad":
      tone(240, 0.15, "sawtooth", 0.09, 0, 175);
      tone(175, 0.2, "sawtooth", 0.09, 0.13, 130);
      break;
    case "order-twist":
      tone(587.33, 0.08, "triangle", 0.08, 0);
      tone(880, 0.12, "triangle", 0.09, 0.08);
      break;
    case "fever":
      tone(523.25, 0.08, "triangle", 0.1, 0);
      tone(659.25, 0.08, "triangle", 0.1, 0.06);
      tone(783.99, 0.09, "triangle", 0.11, 0.12);
      tone(1046.5, 0.2, "sine", 0.11, 0.18);
      break;
    case "timeout":
      tone(330, 0.14, "triangle", 0.08, 0, 220);
      break;
    case "victory":
      tone(523.25, 0.1, "triangle", 0.1, 0);
      tone(659.25, 0.1, "triangle", 0.1, 0.09);
      tone(783.99, 0.12, "triangle", 0.11, 0.18);
      tone(1046.5, 0.28, "sine", 0.12, 0.28);
      break;
  }
}
