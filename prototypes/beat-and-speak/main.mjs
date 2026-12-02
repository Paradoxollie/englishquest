/**
 * UI Controller, Input Manager & 60 FPS Loop V5 for Soundcaster (Les Pouvoirs de l'Écho).
 * - 100% English Quest Lore: Superhero Ink Powers, 5 Atlas Worlds, and strict Shop Ornament ownership
 * - 4 Complete Multi-Genre Studio Songs (Pop-Rock, Techno/Electro, Rap/Trap, Pop-Funk — ZERO choirs!) + 700 Breeze HD Voices
 * - Relentless Monotonic Survival (never slows down on error; builds to Palier 5+ Citadel Tempest!)
 * - Zero emojis, Light & Dark themes, responsive from 320px to 1280px+
 */

import {
  DEFAULT_MUSIC_VOLUME,
  getActiveSongBpm,
  drawOpeningSong,
  getSelectedSongId,
  SONG_META,
  getMusicStyle,
  getMusicVolume,
  getSongTimeSec,
  isMuted,
  MUSIC_MODES,
  pauseBeatClock,
  playSfx,
  preloadWordAudio,
  resumeBeatClock,
  setMusicStyle,
  setMusicVolume,
  setMuted,
  speakWord,
  startBeatClock,
  stopBeatClock,
  stopWordSpeech,
  unlockAudio,
} from "./audio.mjs";
import {
  DEFAULT_HERO_ID,
  HEROES,
  HEROES_BY_ID,
  SHOP_ORNAMENTS_BY_ID,
} from "./characters.mjs";
import {
  createGameState,
  endRunVoluntarily,
  getAccuracyPct,
  getActiveWave,
  getRunGrade,
  getWordsCleared,

  stepGame,
} from "./engine.mjs";
import { advanceSoundcaster, applySoundcasterCommand, seedFromSession, MAX_SOUNDCASTER_EVENTS } from "./replay.mjs";
import {
  DEFAULT_TRACK_ID,
  TRACKS,
  TRACKS_BY_ID,
} from "./phonology-bank.mjs";
import { createBeatRenderer } from "./renderer.mjs";
import { computeGameRewards, FULL_REWARD_PLAYS_PER_DAY, gamePerformance } from "../../lib/profile/economy.ts";

const PROFILE_KEY = "eq-soundcaster-profile-v7";
const BRIDGE_CHANNEL = "englishquest-soundcaster-v1";
const embedded = window.parent !== window && new URLSearchParams(location.search).get("embed") === "1";
function postSite(type, fields = {}) {
  if (embedded) window.parent.postMessage({ channel: BRIDGE_CHANNEL, type, ...fields }, location.origin);
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function artUrl(key) {
  return (window.__BEAT_AND_SPEAK_ART__ || {})[key] || "";
}

const MUSIC_ORDER = MUSIC_MODES.map((m) => m.id);
const POWER_PREVIEWS = {
  "ed-beatbox": { art: "thumb-archives", task: "La terminaison -ed", example: "worked", answer: "/t/" },
  "stress-tap": { art: "thumb-studio", task: "La syllabe accentuée", example: "banana", answer: "ba·NA·na" },
  "silent-snipe": { art: "thumb-observatory", task: "La lettre muette", example: "knight", answer: "k" },
  "minimal-pairs": { art: "thumb-rooftops", task: "Deux sons proches", example: "ship / sheep", answer: "/ɪ/ ou /iː/" },
};

function songCaption() {
  const song = SONG_META[getSelectedSongId()];
  if (!song) return "Voix et effets uniquement";
  const mode = getMusicStyle() === "auto" ? "Aléatoire" : song.genre;
  return `${mode} · ${song.bpm} BPM`;
}

function rewardLabel({ xpEarned, goldEarned }) {
  const gold = goldEarned ? `${goldEarned} pièce${goldEarned > 1 ? "s" : ""} d’or` : "aucune pièce d’or";
  return `${xpEarned} XP et ${gold}`;
}

function catalogueUrl() {
  return location.protocol === "file:" ? "https://englishquest-omega.vercel.app/play" : "/play";
}

function siteTheme() {
  try {
    const theme = window.localStorage.getItem("eq-theme");
    if (theme === "light" || theme === "dark") return theme;
  } catch {}
  return null;
}

function loadProfile(storageScope = "") {
  const key = storageScope ? `${PROFILE_KEY}:${storageScope}` : PROFILE_KEY;
  const fallback = {
    theme: siteTheme() || "light",
    trackId: DEFAULT_TRACK_ID,
    heroId: DEFAULT_HERO_ID,
    equippedOrnamentId: null,
    customOrnament: false,
    musicStyle: "auto",
    musicVolume: DEFAULT_MUSIC_VOLUME,
    audioOffsetMs: 0,
    silentMode: false,
    voiceAuto: true,
    bestScoreByTrack: {},
    bestWordsByTrack: {},
    runsPlayed: 0,
  };
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const parsedVol = Number(parsed.musicVolume);
    return {
      ...fallback,
      ...parsed,
      theme: siteTheme() || (parsed.theme === "dark" ? "dark" : "light"),
      trackId: TRACKS_BY_ID[parsed.trackId] ? parsed.trackId : fallback.trackId,
      heroId: HEROES_BY_ID[parsed.heroId] ? parsed.heroId : fallback.heroId,
      equippedOrnamentId:
        typeof parsed.equippedOrnamentId === "string" && SHOP_ORNAMENTS_BY_ID[parsed.equippedOrnamentId]
          ? parsed.equippedOrnamentId
          : null,
      musicStyle: MUSIC_ORDER.includes(parsed.musicStyle) ? parsed.musicStyle : "auto",
      musicVolume: Number.isFinite(parsedVol) ? Math.max(0, Math.min(100, Math.round(parsedVol))) : DEFAULT_MUSIC_VOLUME,
      audioOffsetMs: Math.max(-120, Math.min(120, Number(parsed.audioOffsetMs) || 0)),
      bestScoreByTrack:
        parsed.bestScoreByTrack && typeof parsed.bestScoreByTrack === "object" ? parsed.bestScoreByTrack : {},
      bestWordsByTrack:
        parsed.bestWordsByTrack && typeof parsed.bestWordsByTrack === "object" ? parsed.bestWordsByTrack : {},
    };
  } catch {
    return fallback;
  }
}

function saveProfile(profile, storageScope = "") {
  const key = storageScope ? `${PROFILE_KEY}:${storageScope}` : PROFILE_KEY;
  try {
    window.localStorage.setItem(key, JSON.stringify(profile));
  } catch {}
}

function svgIcon(kind, filled = false) {
  switch (kind) {
    case "spark":
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z"/></svg>`;
    case "music":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    case "heart":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="${filled ? "#f43f5e" : "none"}" stroke="${filled ? "#be123c" : "currentColor"}" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.3 5c2.1 0 3.6 1.15 4.7 2.5C12.1 6.15 13.6 5 15.7 5c3.9 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/></svg>`;
    case "shield":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="${filled ? "#fbbf24" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5.25-3.4 9.74-8 11-4.6-1.26-8-5.75-8-11V6l8-4z"/></svg>`;
    case "sun":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
    case "moon":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    case "sound-on":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    case "sound-off":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    case "sliders":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;
    case "book":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    case "play":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
    case "pause":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
    case "eye":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    case "flag":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`;
    default:
      return "";
  }
}

function renderHearts(hearts, max, shieldReady, locked = false) {
  let html = "";
  for (let i = 1; i <= max; i++) {
    html += svgIcon("heart", i <= hearts);
  }
  if (shieldReady) html += svgIcon("shield", true);
  const lockTag = locked ? `<span class="bs-lock-tag" title="Tempête finale : plus de régénération de Cœurs">TEMPÊTE</span>` : "";
  return `<span class="bs-hearts" aria-label="${hearts} cœurs sur ${max}">${html}${lockTag}</span>`;
}

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const out = {};
  const track = params.get("track") || params.get("piste");
  if (track && TRACKS_BY_ID[track]) out.trackId = track;
  const hero = params.get("hero");
  if (hero && HEROES_BY_ID[hero]) out.heroId = hero;
  if (params.get("silent") === "1") out.silentMode = true;
  return out;
}

function laneKeysForCount(lanes, idx) {
  const arrows = lanes === 2 ? ["←", "→"] : lanes === 3 ? ["←", "↓", "→"] : ["←", "↓", "↑", "→"];
  return `${idx + 1} · ${arrows[idx]}`;
}

function laneFromKeyEvent(e, lanes) {
  const code = e.code || "";
  const key = (e.key || "").toLowerCase();

  if (lanes === 2) {
    if (code === "ArrowLeft" || code === "KeyA" || code === "KeyQ" || code === "Digit1" || code === "Numpad1" || key === "a" || key === "q") return 0;
    if (code === "ArrowRight" || code === "KeyD" || code === "KeyS" || code === "Digit2" || code === "Numpad2" || key === "d" || key === "s") return 1;
    return -1;
  }
  if (lanes === 3) {
    if (code === "ArrowLeft" || code === "KeyA" || code === "KeyQ" || code === "Digit1" || code === "Numpad1" || key === "a" || key === "q") return 0;
    if (code === "ArrowDown" || code === "KeyS" || code === "Digit2" || code === "Numpad2" || key === "s") return 1;
    if (code === "ArrowRight" || code === "KeyD" || code === "Digit3" || code === "Numpad3" || key === "d") return 2;
    return -1;
  }
  if (code === "ArrowLeft" || code === "KeyA" || code === "KeyQ" || code === "Digit1" || code === "Numpad1" || key === "a" || key === "q") return 0;
  if (code === "ArrowDown" || code === "KeyS" || code === "Digit2" || code === "Numpad2" || key === "s") return 1;
  if (code === "ArrowUp" || code === "KeyD" || code === "Digit3" || code === "Numpad3" || key === "d") return 2;
  if (code === "ArrowRight" || code === "KeyF" || code === "Digit4" || code === "Numpad4" || key === "f") return 3;
  return -1;
}

function mountApp(rootEl) {
  let collection = {
    mode: "guest",
    storageScope: "",
    heroIds: null,
    ownedOrnaments: [],
  };

  let profile = loadProfile();
  const urlCfg = parseUrlParams();
  Object.assign(profile, urlCfg);
  drawOpeningSong(profile.lastOpeningSongId);
  setMusicStyle(profile.musicStyle);
  setMusicVolume(profile.musicVolume);

  let screen = "lobby";
  let state = null;
  let renderer = null;
  let canvasObserver = null;
  let rafId = 0;
  let lastFrameMs = 0;
  let lastHudSig = "";
  let lastPadsSig = "";
  let lastCountdownCue = -1;
  let resumeAfterDialog = false;
  let debugHandle = null;
  let liveRun = null;
  let startTimer = 0;
  let receipt = null;
  let readyForSite = false;
  let lastLayout = "";
  function reportLayout() {
    if (!embedded) return;
    const height = Math.ceil(rootEl.getBoundingClientRect().height);
    const key = screen + "/" + height;
    if (key !== lastLayout) { lastLayout = key; postSite("layout", { screen, height }); }
  }
  if (embedded) new ResizeObserver(reportLayout).observe(rootEl);

  function command(type, value, seconds) {
    const at = advanceSoundcaster(state, seconds);
    const result = applySoundcasterCommand(state, type, value, at);
    if (collection.mode === "account" && liveRun && (type === "tap" ? result?.hit : result)) {
      if (liveRun.events.length < MAX_SOUNDCASTER_EVENTS) liveRun.events.push([at, type, value]);
      else liveRun.overflow = true;
    }
    return result;
  }

  function persistProfile() {
    saveProfile(profile, collection.storageScope);
  }

  // STRICT COLLECTION RULE: Wings/Ornaments ONLY appear when owned AND chosen!
  function getActiveOrnamentId() {
    const id = profile.equippedOrnamentId;
    if (!id || !SHOP_ORNAMENTS_BY_ID[id]) return null;
    if (!collection.ownedOrnaments.includes(id)) return null;
    return id;
  }

  function getAvailableHeroes() {
    if (Array.isArray(collection.heroIds) && collection.heroIds.length > 0) {
      const filtered = HEROES.filter((h) => collection.heroIds.includes(h.id));
      if (filtered.length > 0) return filtered;
    }
    return HEROES;
  }

  function applyCollectionConfig(cfg = {}) {
    if (!cfg || typeof cfg !== "object") return;
    const newScope = cfg.storageScope !== collection.storageScope;
    if (typeof cfg.storageScope === "string" && cfg.storageScope !== collection.storageScope) {
      collection.storageScope = cfg.storageScope;
      profile = loadProfile(collection.storageScope);
      Object.assign(profile, urlCfg);
      if (screen === "lobby") drawOpeningSong(profile.lastOpeningSongId);
      setMusicStyle(profile.musicStyle);
      setMusicVolume(profile.musicVolume);
    }
    if (typeof cfg.mode === "string") {
      collection.mode = cfg.mode;
    }
    if (Array.isArray(cfg.heroIds)) {
      const validHeroes = cfg.heroIds.filter((id) => Boolean(HEROES_BY_ID[id]));
      collection.heroIds = validHeroes.length > 0 ? validHeroes : null;
      if (collection.heroIds && !collection.heroIds.includes(profile.heroId)) {
        profile.heroId = collection.heroIds[0];
      }
      if (newScope && cfg.equippedHero && collection.heroIds?.includes(cfg.equippedHero) &&
          !profile.bestWordsByTrack?.[profile.trackId] && !profile.runsPlayed) profile.heroId = cfg.equippedHero;
    }
    if (Array.isArray(cfg.ownedOrnaments)) {
      collection.ownedOrnaments = cfg.ownedOrnaments.filter((id) => Boolean(SHOP_ORNAMENTS_BY_ID[id]));
    } else {
      collection.ownedOrnaments = [];
    }
    if (profile.equippedOrnamentId && !collection.ownedOrnaments.includes(profile.equippedOrnamentId)) {
      profile.customOrnament = false;
    }
    if (!profile.customOrnament && "equippedOrnament" in cfg) {
      const reqOrn = cfg.equippedOrnament;
      profile.equippedOrnamentId =
        typeof reqOrn === "string" && collection.ownedOrnaments.includes(reqOrn) ? reqOrn : null;
    } else if (!collection.ownedOrnaments.includes(profile.equippedOrnamentId)) {
      profile.equippedOrnamentId = null;
    }
    if (state) {
      state.equippedOrnamentId = getActiveOrnamentId();
      if (renderer && state.equippedOrnamentId) {
        renderer.preload(state.heroId, state.equippedOrnamentId);
      }
    }
    persistProfile();
    applyTheme();
  }

  if (typeof window !== "undefined" && window.__SOUNDCASTER_COLLECTION__) {
    applyCollectionConfig(window.__SOUNDCASTER_COLLECTION__);
  }

  function applyTheme() {
    document.documentElement.dataset.theme = profile.theme;
  }
  applyTheme();

  function stopLoop() {
    canvasObserver?.disconnect();
    canvasObserver = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    stopBeatClock();
    stopWordSpeech();
  }

  function preloadUpcomingWords() {
    if (!state) return;
    for (const w of state.waves) {
      if (!w.resolved) preloadWordAudio(w.spokenWord);
    }
    const tier = Math.min(6, state.palier || 1);
    const deck = state.tierDecks?.[tier] || [];
    for (let i = 0; i < Math.min(4, deck.length); i++) {
      const item = deck[i];
      const w = item.past || item.word || item.left?.word;
      if (w) preloadWordAudio(w);
      if (item.right?.word) preloadWordAudio(item.right.word);
    }
  }

  function selectMusicStyle(next) {
    const at = state && screen === "play" ? getSongTimeSec() : 0;
    const previousSong = getSelectedSongId();
    const applied = setMusicStyle(next);
    profile.musicStyle = applied;
    if (state && screen === "play" && previousSong !== getSelectedSongId()) command("song", getSelectedSongId(), at);
    persistProfile();
    rootEl.querySelectorAll("[data-music]").forEach((choice) => {
      choice.setAttribute("aria-pressed", String(choice.dataset.music === applied));
    });
    const title = SONG_META[getSelectedSongId()]?.title || "Voix seule";
    const songName = document.getElementById("bs-song-title");
    if (songName) songName.textContent = title;
    const caption = document.getElementById("bs-song-caption");
    if (caption) caption.textContent = songCaption();
    const hud = document.getElementById("hud-song");
    if (hud) hud.textContent = title;
  }

  function applyMusicVolume(nextPct) {
    profile.musicVolume = setMusicVolume(nextPct);
    persistProfile();
    const v = profile.musicVolume;
    const optVal = document.getElementById("opt-music-vol-val");
    if (optVal) optVal.textContent = `${v} %`;
    const optIn = document.getElementById("opt-music-vol");
    if (optIn) optIn.value = String(v);
  }

  function renderHeader() {
    const lobby = screen === "lobby";
    return `
      <header class="bs-mast">
        ${lobby
          ? `<a class="bs-back" target="_top" href="${catalogueUrl()}">← Tous les jeux</a>`
          : '<button type="button" class="bs-back" id="btn-home">← Retour au menu</button>'}
        <div class="bs-nav">
          ${lobby ? "" : `<button type="button" class="bs-chip-btn" id="btn-options" aria-haspopup="dialog">
            ${svgIcon("sliders")}<span>Audio</span></button>`}
          <button type="button" class="bs-chip-btn" id="btn-sound" aria-pressed="${isMuted()}" aria-label="Couper le son">
            ${svgIcon(isMuted() ? "sound-off" : "sound-on")}<span>${isMuted() ? "Son coupé" : "Son"}</span>
          </button>
          <button type="button" class="bs-chip-btn" id="btn-theme" aria-label="Changer de thème">
            ${svgIcon(profile.theme === "dark" ? "sun" : "moon")}<span>${profile.theme === "dark" ? "Clair" : "Sombre"}</span>
          </button>
        </div>
      </header>`;
  }

  function dialog(id, title, body) {
    return `<dialog class="launch-dialog" id="bs-${id}-modal" aria-labelledby="bs-${id}-title">
      <header class="launch-dialog-head">
        <h2 id="bs-${id}-title">${title}</h2>
        <form method="dialog"><button class="launch-action" id="btn-close-${id}" autofocus>Fermer</button></form>
      </header>
      <div class="launch-dialog-body">${body}</div>
    </dialog>`;
  }

  function renderModals() {
    const track = TRACKS_BY_ID[profile.trackId];
    const sample = POWER_PREVIEWS[track.id];
    const credits = Object.values(SONG_META).map((song) =>
      `<li><a href="${esc(song.url)}" target="_blank" rel="noopener noreferrer">${esc(song.title)}</a> · ${esc(song.artist)}</li>`
    ).join("");
    const rules = dialog("rules", "Règles du jeu", `
      <ol class="bs-rule-list">
        <li>Écoute le mot anglais. Pour l’entendre à nouveau, appuie sur « Réécouter » ou sur la barre d’espace.</li>
        <li>Repère la bonne réponse. Quand son sceau atteint le cercle, touche la réponse ou utilise la touche indiquée.</li>
        <li>Enchaîne les bonnes réponses pour marquer plus de points. Les sceaux se rapprochent à chaque palier. Une erreur te coûte un cœur.</li>
      </ol>
      <div class="launch-sample"><small>${esc(track.nameFr)}</small><p lang="en">${esc(sample.example)} → ${esc(sample.answer)}</p></div>
      <details class="bs-credits"><summary>Crédits musicaux</summary>
        <ul>${credits}</ul>
        <p>Extraits découpés, égalisés et mis en boucle pour le jeu. <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener noreferrer">Licence CC BY 4.0</a>.</p>
      </details>`);
    const options = dialog("options", "Réglages audio", `
      <fieldset class="launch-field"><legend>Musique</legend>
        <div class="bs-genre-grid">${MUSIC_MODES.map(({ id, labelFr }) => {
          const song = SONG_META[`song-${id}`];
          const sub = song ? song.title : id === "auto" ? "Tirage à chaque partie" : "Voix et effets";
          return `<button type="button" class="launch-choice" data-music="${id}" aria-pressed="${getMusicStyle() === id}">
            <span class="launch-choice-copy"><strong>${esc(labelFr)}</strong><small>${esc(sub)}</small></span></button>`;
        }).join("")}</div>
      </fieldset>
      <div class="bs-opt-row">
        <label for="opt-music-vol">Volume de la musique <strong id="opt-music-vol-val">${profile.musicVolume} %</strong></label>
        <input id="opt-music-vol" type="range" min="0" max="100" step="1" value="${profile.musicVolume}">
      </div>
      <div class="bs-opt-row">
        <label for="opt-offset-range">Décalage audio <strong id="opt-offset-val">${profile.audioOffsetMs} ms</strong></label>
        <input id="opt-offset-range" type="range" min="-120" max="120" step="10" value="${profile.audioOffsetMs}">
        <p class="bs-opt-note">Si le son de ton casque arrive après le cercle, augmente le délai de frappe.</p>
      </div>
      <label class="bs-switch-row"><input type="checkbox" id="opt-voice-auto" ${profile.voiceAuto ? "checked" : ""}>
        Prononcer les mots à l’approche du cercle</label>
      <label class="bs-switch-row"><input type="checkbox" id="opt-silent" ${profile.silentMode ? "checked" : ""}>
        Afficher la prononciation et le sens dans le Duel des Sosies</label>`);
    return (screen === "lobby" ? rules : "") + options;
  }

  function renderCrewDialog(hero) {
    const ornaments = collection.ownedOrnaments.map((id) => SHOP_ORNAMENTS_BY_ID[id]).filter(Boolean);
    return dialog("crew", "Choisis ton personnage", `
      <p><strong>${esc(hero.name)} · ${esc(hero.perkName)}</strong><br>${esc(hero.perkDescFr)}</p>
      <div class="bs-hero-grid">${getAvailableHeroes().map((h) => `
        <button type="button" class="launch-choice bs-hero-chip" data-hero="${h.id}"
          aria-pressed="${h.id === hero.id}" title="${esc(h.perkDescFr)}">
          <img src="${esc(artUrl(`face-${h.id}`))}" alt=""><strong>${esc(h.name)}</strong>
        </button>`).join("")}</div>
      ${ornaments.length ? `<fieldset class="launch-field bs-ornament-block"><legend>Ornement pour Soundcaster</legend>
        <div class="bs-ornament-row">
          <button type="button" class="launch-choice" data-ornament="" aria-pressed="${!getActiveOrnamentId()}">Sans ornement</button>
          ${ornaments.map((orn) => `<button type="button" class="launch-choice" data-ornament="${orn.id}" aria-pressed="${orn.id === getActiveOrnamentId()}">
            <img src="${esc(artUrl(orn.artKey))}" alt="">${esc(orn.nameFr)}</button>`).join("")}
        </div></fieldset>` : ""}`);
  }

  function returnToLobby() {
    if (liveRun && screen !== "summary") postSite("abandon", { runId: liveRun.id });
    clearTimeout(startTimer);
    liveRun = null;
    receipt = null;
    rootEl.inert = false;
    stopLoop();
    screen = "lobby";
    state = null;
    resumeAfterDialog = false;
    drawOpeningSong(profile.lastOpeningSongId);
    renderLobby();
    reportLayout();
    window.scrollTo(0, 0);
    document.getElementById("btn-start")?.focus({ preventScroll: true });
  }

  function renderLobby() {
    const hero = HEROES_BY_ID[profile.heroId];
    const track = TRACKS_BY_ID[profile.trackId];
    const best = profile.bestScoreByTrack[track.id] || 0;
    const ornament = SHOP_ORNAMENTS_BY_ID[getActiveOrnamentId()];
    const song = SONG_META[getSelectedSongId()];
    rootEl.innerHTML = `
      <main class="bs-shell bs-shell-lobby eq-game" data-game="soundcaster">
        ${renderHeader()}
        <header class="eq-game-head">
          <div class="launch-cover">
            <div class="launch-cover-copy">
              <h1 class="eq-game-title">Soundcaster</h1>
              <p class="eq-game-sub"><b>Prononciation</b> <span>· Les Pouvoirs de l’Écho</span></p>
            </div>
            <div class="eq-game-head-vignette" aria-hidden="true">
              <img class="bs-cover-world" src="${esc(artUrl("cover-studio"))}" alt="">
              ${ornament ? `<img class="bs-showcase-wings" src="${esc(artUrl(ornament.artKey))}" alt="">` : ""}
              <img class="bs-cover-hero" src="${esc(artUrl(`sil-${hero.id}`))}" alt="">
            </div>
          </div>
        </header>
        <section class="launch-panel launch-layout" aria-label="Préparer la partie de Soundcaster">
          <div class="launch-brief">
            <div class="launch-intro"><h2>But du jeu</h2>
              <p>Écoute le mot anglais. Touche la bonne réponse quand son sceau atteint le cercle.</p>
            </div>
            <fieldset class="launch-field"><legend>Choisis ton pouvoir</legend>
              <div class="bs-track-grid">${TRACKS.map((t) => {
                const info = POWER_PREVIEWS[t.id];
                return `<button type="button" class="launch-choice bs-track-card" data-track="${t.id}" aria-pressed="${track.id === t.id}">
                  <img class="launch-choice-image" src="${esc(artUrl(info.art))}" alt="">
                  <span class="launch-choice-copy"><strong>${esc(t.nameFr)}</strong><small>${esc(info.task)}</small></span>
                </button>`;
              }).join("")}</div>
            </fieldset>
            <div class="launch-tools"><button type="button" class="launch-action" id="btn-rules" aria-haspopup="dialog">Règles du jeu</button></div>
          </div>
          <section class="launch-ready" aria-label="Ta partie">
            <h2>Ta partie</h2>
            <div class="bs-ready-row">
              <img class="bs-ready-face" src="${esc(artUrl(`face-${hero.id}`))}" alt="">
              <div><small>Personnage</small><strong>${esc(hero.name)}</strong></div>
              <button type="button" id="btn-crew" aria-haspopup="dialog" aria-label="Changer de personnage">Changer</button>
            </div>
            <p class="launch-note bs-perk"><strong>${esc(hero.perkName)}</strong> · ${esc(hero.perkDescFr)}</p>
            <div class="bs-ready-row bs-song-row">
              <span class="bs-song-icon" aria-hidden="true">${svgIcon("music")}</span>
              <div><small>Musique</small><strong id="bs-song-title">${esc(song?.title || "Voix seule")}</strong><span id="bs-song-caption">${esc(songCaption())}</span></div>
              <button type="button" id="btn-options" aria-haspopup="dialog" aria-label="Changer la musique et régler le son">Changer</button>
            </div>
            ${best ? `<p class="launch-note bs-track-rec">Record pour ce pouvoir · ${best} points</p>` : ""}
            <button type="button" class="launch-play" id="btn-start">Jouer</button>
          </section>
        </section>
      </main>${renderModals()}${renderCrewDialog(hero)}`;

    bindCommonEvents();
    rootEl.querySelectorAll("[data-track]").forEach((button) => {
      button.addEventListener("click", () => {
        profile.trackId = button.dataset.track;
        playSfx("click");
        persistProfile();
        renderLobby();
        rootEl.querySelector(`[data-track="${profile.trackId}"]`).focus({ preventScroll: true });
      });
    });
    rootEl.querySelectorAll("[data-hero], [data-ornament]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.hero) {
          profile.heroId = button.dataset.hero;
        } else {
          const id = button.dataset.ornament;
          profile.equippedOrnamentId = collection.ownedOrnaments.includes(id) ? id : null;
          profile.customOrnament = true;
        }
        persistProfile();
        renderLobby();
        document.getElementById("btn-crew").focus({ preventScroll: true });
      });
    });

    const start = document.getElementById("btn-start");
    start.disabled = embedded && (!readyForSite || Boolean(liveRun?.opening));
    start.addEventListener("click", startRun);
  }

  function renderPlayShell() {
    const track = TRACKS_BY_ID[state.trackId];
    rootEl.innerHTML = `
      <div class="bs-shell bs-shell-play">
        ${renderHeader()}

        <div class="bs-play-hud" id="bs-hud">
          <div class="bs-hud-left">
            <span class="bs-hud-track" id="hud-track">Palier 1</span>
            <span class="bs-hud-song" id="hud-song">${esc(SONG_META[getSelectedSongId()]?.title || "Voix seule")}</span>
            <span class="bs-hud-clock" id="hud-words">0 mot</span>
            <span id="hud-hearts">${renderHearts(state.hearts, state.maxHearts, state.shieldReady, state.heartsLocked)}</span>
          </div>
          <div class="bs-hud-right">
            <span class="bs-hud-score" id="hud-score">0 pts</span>
            <span class="bs-hud-combo" id="hud-combo">x0</span>
            <button type="button" class="bs-chip-btn bs-hud-btn" id="btn-replay-word" title="Réécouter le mot (Espace)">${svgIcon("sound-on")}<span>Réécouter</span></button>
            ${track.id === "minimal-pairs" ? `<button type="button" class="bs-chip-btn bs-hud-btn" id="btn-toggle-silent" title="Afficher la prononciation et le sens" aria-pressed="${state.silentMode}">
              ${svgIcon("eye")}<span>Sans casque</span>
            </button>` : ""}
            <button type="button" class="bs-chip-btn bs-hud-btn" id="btn-pause">${svgIcon("pause")}<span>Pause</span></button>
          </div>
        </div>

        <div class="bs-feedback-strip" id="bs-feedback" aria-live="polite">
          <span class="bs-fb-badge">Consigne</span>
          <span class="bs-fb-text">${esc(track.subtitleFr)}</span>
        </div>

        <div class="bs-stage-wrap" id="bs-stage-wrap">
          <canvas id="bs-scenery" class="bs-scenery" aria-hidden="true"></canvas>
          <canvas id="game-canvas" class="bs-canvas" aria-label="Pont d'Éther Soundcaster"></canvas>
          <dialog class="bs-pause-overlay" id="bs-pause-overlay" aria-labelledby="bs-pause-title" hidden>
            <div class="bs-pause-card">
              <h2 id="bs-pause-title">Pause</h2>
              <div class="bs-pause-actions">
                <button type="button" class="bs-btn-primary" id="btn-resume">${svgIcon("play")}<span>Reprendre</span></button>
                <button type="button" class="bs-chip-btn" id="btn-cashout">${svgIcon("flag")}<span>Terminer &amp; voir le bilan</span></button>
                <button type="button" class="bs-chip-btn" id="btn-restart">Recommencer</button>
                <button type="button" class="bs-chip-btn" id="btn-quit">Retour au menu</button>
              </div>
            </div>
          </dialog>
        </div>

        <div class="bs-pads-grid" id="bs-pads" data-lanes="${track.lanes}"></div>
      </div>
      ${renderModals()}
    `;

    bindCommonEvents();

    const canvas = document.getElementById("game-canvas");
    renderer = createBeatRenderer(canvas, document.getElementById("bs-scenery"), window.__BEAT_AND_SPEAK_ART__);
    canvasObserver = new ResizeObserver(([entry]) => {
      if (screen !== "play" || !canvas.isConnected) return;
      renderer.resize(entry.contentRect.width, entry.contentRect.height);
      renderer.render(state, profile.theme, 0);
    });
    canvasObserver.observe(canvas);

    document.getElementById("bs-pause-overlay").addEventListener("cancel", (event) => {
      event.preventDefault();
      togglePause();
    });
    document.getElementById("btn-pause")?.addEventListener("click", togglePause);
    document.getElementById("btn-resume")?.addEventListener("click", togglePause);
    document.getElementById("btn-cashout")?.addEventListener("click", () => {
      endRunVoluntarily(state);
      drainPendingEvents();
      finishRun();
    });
    document.getElementById("btn-restart")?.addEventListener("click", () => startRun());
    document.getElementById("btn-quit")?.addEventListener("click", returnToLobby);

    document.getElementById("btn-replay-word")?.addEventListener("click", () => {
      const w = getActiveWave(state);
      if (w) speakWord(w.spokenWord, { force: true });
    });

    document.getElementById("btn-toggle-silent")?.addEventListener("click", () => setSilentClues(!state.silentMode));

    let pointerStart = null;
    canvas.addEventListener("pointerdown", (e) => {
      if (state.phase !== "playing") return;
      unlockAudio();
      pointerStart = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener("pointerup", (e) => {
      if (!pointerStart || state.phase !== "playing") return;
      const dx = e.clientX - pointerStart.x;
      const dy = e.clientY - pointerStart.y;
      pointerStart = null;
      const wave = getActiveWave(state);
      const lanes = wave ? wave.lanes : track.lanes;

      let lane = -1;
      if (Math.abs(dx) >= 24 && Math.abs(dx) >= Math.abs(dy)) {
        lane = dx < 0 ? 0 : lanes - 1;
      } else if (dy >= 26 && lanes >= 3) {
        lane = Math.floor(lanes / 2);
      } else {
        lane = renderer.laneFromCanvasPoint(state, e.clientX, e.clientY);
      }
      if (lane >= 0) performSlash(lane);
    });
    canvas.addEventListener("pointercancel", () => {
      pointerStart = null;
    });
  }

  function setSilentClues(enabled) {
    profile.silentMode = enabled;
    if (state) state.silentMode = enabled;
    persistProfile();
    const option = document.getElementById("opt-silent");
    if (option) option.checked = enabled;
    document.getElementById("btn-toggle-silent")?.setAttribute("aria-pressed", String(enabled));
    if (screen === "play") renderer.render(state, profile.theme, 0);
  }

  function performSlash(laneIdx, overrideSongTime = null) {
    if (!state || state.phase !== "playing") return;
    unlockAudio();
    const songTime = overrideSongTime !== null ? overrideSongTime : Math.max(state.songTimeSec, getSongTimeSec());
    const res = command("tap", laneIdx, songTime);
    drainPendingEvents();
    preloadUpcomingWords();
    updateHudAndPads(true);
    const pad = document.querySelector(`#bs-pads [data-lane="${laneIdx}"]`);
    if (pad) {
      pad.classList.remove("is-flash-ok", "is-flash-bad");
      void pad.offsetWidth;
      pad.classList.add(res?.ok === false ? "is-flash-bad" : "is-flash-ok");
    }
    if (state.phase === "ended") {
      finishRun();
    }
  }

  function drainPendingEvents() {
    if (liveRun && collection.mode === "classroom") {
      while (liveRun.answers < state.history.length) {
        postSite("answer", { runId: liveRun.id, correct: state.history[liveRun.answers++].ok });
      }
    }
    if (!state || !state.pendingEvents.length) return;
    const events = state.pendingEvents.splice(0, state.pendingEvents.length);
    for (const ev of events) {
      if (ev.type === "sfx") {
        playSfx(ev.kind, ev.combo || 0);
      } else if (ev.type === "speak-prompt") {
        const shouldSpeak = state.trackId === "minimal-pairs" ? !state.silentMode : state.voiceAuto;
        if (shouldSpeak && !isMuted()) {
          speakWord(ev.word, { rate: 1.0 });
        }
        preloadUpcomingWords();
      } else if (ev.type === "ended") {
        playSfx(ev.victory ? "victory" : "gameover");
      }
    }
  }

  function updateHudAndPads(forcePads = false) {
    if (!state) return;
    const track = TRACKS_BY_ID[state.trackId];
    const cleared = getWordsCleared(state);
    const hudSig = `${state.palier}|${cleared}|${state.hearts}|${state.shieldReady}|${state.heartsLocked}|${state.score}|${state.combo}|${state.overdrive}|${state.lastFeedback?.verdict}|${state.lastFeedback?.textFr}`;
    if (hudSig !== lastHudSig) {
      lastHudSig = hudSig;
      const trkEl = document.getElementById("hud-track");
      if (trkEl) trkEl.textContent = `Palier ${state.palier}`;
      const wordsEl = document.getElementById("hud-words");
      if (wordsEl) wordsEl.textContent = `${cleared} ${cleared > 1 ? "mots" : "mot"}`;
      const heartsEl = document.getElementById("hud-hearts");
      if (heartsEl) heartsEl.innerHTML = renderHearts(state.hearts, state.maxHearts, state.shieldReady, state.heartsLocked);
      const scoreEl = document.getElementById("hud-score");
      if (scoreEl) scoreEl.textContent = `${state.score} pts`;
      const comboEl = document.getElementById("hud-combo");
      if (comboEl) {
        comboEl.textContent = state.overdrive ? `x${state.combo} · SURPUISSANCE x2` : `x${state.combo}`;
        comboEl.classList.toggle("is-overdrive", state.overdrive);
      }
      const fbEl = document.getElementById("bs-feedback");
      if (fbEl && state.lastFeedback) {
        fbEl.className = `bs-feedback-strip ${state.lastFeedback.ok ? "is-ok" : "is-bad"}`;
        fbEl.innerHTML = `<span class="bs-fb-badge">${esc(state.lastFeedback.verdict)}</span><span class="bs-fb-text">${esc(state.lastFeedback.textFr)}</span>`;
      }
    }

    const wave = getActiveWave(state);
    const options = wave
      ? wave.options
      : state.trackId === "ed-beatbox"
      ? [
          { label: "/t/", sub: "sourd", color: "#38bdf8" },
          { label: "/d/", sub: "voisé", color: "#ec4899" },
          { label: "/ɪd/", sub: "+syllabe", color: "#f59e0b" },
        ]
      : state.trackId === "minimal-pairs"
      ? [
          { label: "Gauche", sub: "Sceau 1", color: "#38bdf8" },
          { label: "Droite", sub: "Sceau 2", color: "#ec4899" },
        ]
      : Array.from({ length: track.lanes }, (_, i) => ({
          label: `Sceau ${i + 1}`,
          sub: "",
          color: i % 2 === 0 ? "#38bdf8" : "#f59e0b",
        }));

    const padsSig = `${wave ? wave.id : 0}|${options.map((o) => o.label).join(",")}`;
    if (forcePads || padsSig !== lastPadsSig) {
      lastPadsSig = padsSig;
      const padsEl = document.getElementById("bs-pads");
      if (padsEl) {
        padsEl.dataset.lanes = String(options.length);
        padsEl.innerHTML = options
          .map(
            (opt, idx) => `
            <button type="button" class="bs-pad-btn" data-lane="${idx}" style="--pad-col:${opt.color}">
              <span class="bs-pad-key">${esc(laneKeysForCount(options.length, idx))}</span>
              <strong class="bs-pad-main">${esc(opt.label)}</strong>
              <span class="bs-pad-sub">${esc(opt.sub || "")}</span>
            </button>
          `
          )
          .join("");

        padsEl.querySelectorAll("[data-lane]").forEach((btn) => {
          btn.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            performSlash(Number(btn.dataset.lane));
          });
          btn.addEventListener("click", (e) => {
            if (e.detail === 0) performSlash(Number(btn.dataset.lane));
          });
        });
      }
    }
  }

  function togglePause() {
    if (!state || state.phase === "ended") return;
    if (state.phase === "playing") {
      advanceSoundcaster(state, getSongTimeSec());
      if (state.phase === "ended") { drainPendingEvents(); finishRun(); return; }
      state.phase = "paused";
      pauseBeatClock();
      stopWordSpeech();
      document.getElementById("bs-pause-title").textContent = `Pause · palier ${state.palier}`;
      const pause = document.getElementById("bs-pause-overlay");
      pause.hidden = false;
      pause.showModal();
      document.getElementById("btn-resume").focus({ preventScroll: true });
    } else if (state.phase === "paused") {
      state.phase = "playing";
      resumeBeatClock();
      lastFrameMs = performance.now();
      const pause = document.getElementById("bs-pause-overlay");
      pause.close();
      pause.hidden = true;
      document.getElementById("btn-pause").focus({ preventScroll: true });
    }
  }

  function finishRun() {
    if (screen !== "play") return;
    if (liveRun) {
      postSite("finish", { runId: liveRun.id, ms: Math.round(performance.now() - liveRun.startedAt),
        playedMs: state.playedMs || 0, endReason: state.endReason, score: state.score, events: liveRun.events, overflow: liveRun.overflow });
    }
    stopLoop();
    screen = "summary";
    profile.runsPlayed = (profile.runsPlayed || 0) + 1;
    const cleared = getWordsCleared(state);
    const prevBestScore = profile.bestScoreByTrack?.[state.trackId] || 0;
    const prevBestWords = profile.bestWordsByTrack?.[state.trackId] || 0;
    if (state.score > prevBestScore) {
      profile.bestScoreByTrack = { ...profile.bestScoreByTrack, [state.trackId]: state.score };
    }
    if (cleared > prevBestWords) {
      profile.bestWordsByTrack = { ...profile.bestWordsByTrack, [state.trackId]: cleared };
    }
    persistProfile();
    renderSummary();
    reportLayout();
  }

  function renderSummary() {
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const track = TRACKS_BY_ID[state.trackId];
    const grade = getRunGrade(state);
    const acc = getAccuracyPct(state);
    const cleared = getWordsCleared(state);
    const rewardInput = {
      performance: gamePerformance.soundcaster(cleared),
      difficulty: "medium",
      isNewPersonalBest: false,
      isNewGlobalBest: false,
    };
    const full = computeGameRewards({ ...rewardInput, playsToday: 0 });
    const reduced = computeGameRewards({ ...rewardInput, playsToday: FULL_REWARD_PLAYS_PER_DAY });
    const bestScore = profile.bestScoreByTrack?.[state.trackId] || state.score;
    const bestWords = profile.bestWordsByTrack?.[state.trackId] || cleared;

    const reviewMap = new Map();
    for (const h of state.history) {
      const existing = reviewMap.get(h.id);
      if (!existing || !h.ok) reviewMap.set(h.id, h);
    }
    const reviewItems = [...reviewMap.values()].sort((a, b) => Number(a.ok) - Number(b.ok));

    rootEl.innerHTML = `
      <div class="bs-shell bs-shell-summary">
        ${renderHeader()}

        <section class="bs-summary-card">
          <div class="bs-summary-top">
            <div class="bs-summary-hero">
              <img class="bs-summary-avatar" src="${esc(artUrl(`face-${hero.id}`))}" alt="${esc(hero.name)}">
              <div>
                <span class="bs-kicker">Bilan de la partie · Palier ${state.palier}</span>
                <h1>${esc(track.nameFr)}</h1>
                <p class="bs-summary-sub">${esc(hero.name)} · Record de ${bestWords} mots et ${bestScore} points</p>
              </div>
            </div>
            <div class="bs-grade-badge bs-grade-${grade.toLowerCase()}" aria-label="Rang ${grade}">${grade}</div>
          </div>

          <div class="bs-stats-grid">
            <div class="bs-stat-box"><span>Sceaux brisés</span><strong>${cleared}</strong></div>
            <div class="bs-stat-box"><span>Palier max</span><strong>${state.palier}</strong></div>
            <div class="bs-stat-box"><span>Score</span><strong>${state.score}</strong></div>
            <div class="bs-stat-box"><span>Précision</span><strong>${acc} %</strong></div>
            <div class="bs-stat-box"><span>Combo max</span><strong>x${state.bestCombo}</strong></div>
            <div class="bs-stat-box"><span>Parfaits</span><strong>${state.perfects}</strong></div>
          </div>

          ${embedded ? `<p class="bs-summary-sub" id="bs-rewards" role="status">${!receipt ?
            (collection.mode === "account" ? "Enregistrement de la partie…" : "") :
            receipt.state === "saved" ? `<strong>${rewardLabel(receipt.rewards)} crédités</strong> · Record pour ce pouvoir : ${Number(receipt.personalBest)} points` :
            receipt.state === "error" ? `${esc(receipt.error)} ${receipt.retryable ? '<button id="bs-retry" type="button" class="bs-chip-btn">Réessayer</button>' : ""}` :
            receipt.state === "classroom" ? "Les réponses ont été transmises à la classe." :
            "Avec un compte, tes prochaines parties pourront te rapporter de l’XP et de l’or."}</p>` :
            `<p class="bs-summary-sub" id="bs-rewards"><strong>Gains indicatifs · ${rewardLabel(full)}</strong>
            ${full.xpEarned ? `<br>À partir de la ${FULL_REWARD_PLAYS_PER_DAY + 1}ᵉ partie de Soundcaster du jour, ce résultat vaut ${rewardLabel(reduced)}.` : ""}
          </p>`}
          <div class="bs-summary-actions">
            <button type="button" class="bs-btn-primary" id="btn-replay">${svgIcon("play")}<span>Rejouer</span></button>
            <button type="button" class="bs-chip-btn" id="btn-back-lobby">Retour au menu</button>
            ${embedded && collection.mode !== "classroom" ? `<a class="bs-chip-btn" id="bs-ranking" href="/leaderboard?game=soundcaster&amp;mode=${esc(state.trackId)}" target="_top">Classement de ce pouvoir</a>` : ""}
          </div>
        </section>

        <section class="bs-card">
          <h2>Grimoire : ${esc(track.nameFr)}</h2>
          <div class="bs-golden-grid">
            ${track.ruleSummaryFr
              .map(
                (r) => `
              <div class="bs-golden-item">
                <strong>${esc(r.label)}</strong>
                <p>${esc(r.detail)}</p>
              </div>
            `
              )
              .join("")}
          </div>
        </section>

        <section class="bs-card">
          <div class="bs-sec-head">
            <h2>Carnet d'Échos (${reviewItems.length} mots rencontrés)</h2>
            <span class="bs-sec-meta">Les erreurs apparaissent en premier.</span>
          </div>
          ${
            reviewItems.length === 0
              ? `<p class="bs-empty-note">Aucun sceau invoqué lors de cette sortie.</p>`
              : `
            <div class="bs-review-list">
              ${reviewItems
                .map(
                  (item) => `
                <div class="bs-review-item ${item.ok ? "is-ok" : "is-bad"}">
                  <div class="bs-review-main">
                    <div class="bs-review-word-row">
                      <span class="bs-rev-status">${esc(item.verdict)}</span>
                      <strong>${esc(item.word)}</strong>
                      <span class="bs-rev-ipa">${esc(item.ipa)}</span>
                      <span class="bs-rev-fr">« ${esc(item.french)} »</span>
                      <span class="bs-rev-ans">Sceau : ${esc(item.expected)}</span>
                    </div>
                    <p class="bs-rev-rule">${esc(item.ruleFr)}</p>
                  </div>
                  <button type="button" class="bs-chip-btn bs-listen-btn" data-speak="${esc(item.spokenWord || item.word)}">
                    ${svgIcon("sound-on")}
                    <span>Écouter</span>
                  </button>
                </div>
              `
                )
                .join("")}
            </div>
          `
          }
        </section>
      </div>
      ${renderModals()}
    `;

    bindCommonEvents();
    document.getElementById("btn-replay")?.addEventListener("click", () => startRun());
    document.getElementById("btn-back-lobby")?.addEventListener("click", returnToLobby);
    document.getElementById("bs-retry")?.addEventListener("click", () => postSite("retry", { runId: liveRun?.id }));
    rootEl.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        speakWord(btn.dataset.speak, { force: true, rate: 0.96 });
      });
    });
  }

  function bindCommonEvents() {
    document.getElementById("btn-home")?.addEventListener("click", returnToLobby);
    document.getElementById("btn-sound")?.addEventListener("click", () => {
      const nextMuted = !isMuted();
      setMuted(nextMuted);
      if (!nextMuted) unlockAudio();
      const btn = document.getElementById("btn-sound");
      if (btn) {
        btn.setAttribute("aria-pressed", nextMuted ? "true" : "false");
        btn.innerHTML = `${svgIcon(nextMuted ? "sound-off" : "sound-on")}<span>${nextMuted ? "Son coupé" : "Son"}</span>`;
      }
    });
    document.getElementById("btn-theme")?.addEventListener("click", () => {
      profile.theme = profile.theme === "dark" ? "light" : "dark";
      try { window.localStorage.setItem("eq-theme", profile.theme); } catch {}
      persistProfile();
      applyTheme();
      const btn = document.getElementById("btn-theme");
      if (btn) {
        btn.innerHTML = `${svgIcon(profile.theme === "dark" ? "sun" : "moon")}<span>${profile.theme === "dark" ? "Clair" : "Sombre"}</span>`;
      }
      if (screen === "play" && renderer && state) {
        renderer.render(state, profile.theme, 0);
      }
    });

    ["rules", "options", "crew"].forEach((name) => {
      const btn = document.getElementById(`btn-${name}`);
      const popup = document.getElementById(`bs-${name}-modal`);
      if (!btn || !popup) return;
      btn.addEventListener("click", () => {
        resumeAfterDialog = screen === "play" && state.phase === "playing";
        if (resumeAfterDialog) togglePause();
        popup.showModal();
      });
      popup.addEventListener("close", () => {
        if (resumeAfterDialog && screen === "play" && state.phase === "paused") togglePause();
        resumeAfterDialog = false;
        btn.focus({ preventScroll: true });
      });
      popup.addEventListener("click", (event) => {
        if (event.target !== popup) return;
        const bounds = popup.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) popup.close();
      });
    });

    const optMusicVol = document.getElementById("opt-music-vol");
    if (optMusicVol) {
      optMusicVol.addEventListener("input", () => {
        unlockAudio();
        applyMusicVolume(Number(optMusicVol.value));
      });
    }

    rootEl.querySelectorAll("[data-music]").forEach((btn) => {
      btn.addEventListener("click", () => {
        unlockAudio();
        playSfx("click");
        selectMusicStyle(btn.dataset.music);
      });
    });

    const optOffset = document.getElementById("opt-offset-range");
    if (optOffset) {
      optOffset.addEventListener("input", () => {
        profile.audioOffsetMs = Number(optOffset.value) || 0;
        if (state && screen === "play") command("offset", profile.audioOffsetMs, getSongTimeSec());
        persistProfile();
        const valEl = document.getElementById("opt-offset-val");
        if (valEl) valEl.textContent = `${profile.audioOffsetMs >= 0 ? "+" : ""}${profile.audioOffsetMs} ms`;

      });
    }

    const optSilent = document.getElementById("opt-silent");
    if (optSilent) {
      optSilent.addEventListener("change", () => {
        setSilentClues(optSilent.checked);
      });
    }

    const optVoice = document.getElementById("opt-voice-auto");
    if (optVoice) {
      optVoice.addEventListener("change", () => {
        profile.voiceAuto = optVoice.checked;
        if (state) state.voiceAuto = profile.voiceAuto;
        persistProfile();
      });
    }

  }

  function startRun() {
    if (embedded && (!readyForSite || liveRun?.opening)) return;
    if (embedded && liveRun && screen === "play") postSite("abandon", { runId: liveRun.id });
    stopLoop();
    if (screen !== "lobby") drawOpeningSong(profile.lastOpeningSongId);
    const opening = getSelectedSongId();
    receipt = null;
    unlockAudio();
    if (embedded) {
      liveRun = { id: crypto.randomUUID(), opening: true, events: [], answers: 0, overflow: false };
      // Prime the selected element during the click, including browsers that require a gesture for media.
      startBeatClock();
      pauseBeatClock();
      postSite("begin", { runId: liveRun.id, trackId: profile.trackId, heroId: profile.heroId,
        songId: opening, offsetMs: profile.audioOffsetMs });
      rootEl.inert = true;
      startTimer = setTimeout(() => failStart("Le départ a expiré. Tu peux relancer la partie."), 15000);
      return;
    }
    launchRun(Date.now());
  }

  function failStart(message) {
    returnToLobby();
    const hint = document.createElement("p");
    hint.setAttribute("role", "alert");
    hint.textContent = message;
    document.getElementById("btn-start")?.after(hint);
  }

  function launchRun(seed) {
    const opening = getSelectedSongId();
    if (opening) {
      profile.lastOpeningSongId = opening;
      persistProfile();
    }
    screen = "play";
    resumeAfterDialog = false;
    lastHudSig = "";
    lastPadsSig = "";
    lastCountdownCue = -1;
    unlockAudio();

    state = createGameState({
      trackId: profile.trackId,
      heroId: profile.heroId,
      equippedOrnamentId: getActiveOrnamentId(),
      songBpm: getActiveSongBpm(),
      audioOffsetMs: profile.audioOffsetMs,
      silentMode: profile.silentMode,
      voiceAuto: profile.voiceAuto,
      seed,
    });

    renderPlayShell();
    reportLayout();
    updateHudAndPads(true);
    window.scrollTo(0, 0);

    // Start the soundtrack during the player's click, including on mobile Safari.
    // The bridge and controls already work while the illustrations decode.
    startBeatClock();
    renderer.preload(state.heroId, state.equippedOrnamentId);
    preloadUpcomingWords();
    lastFrameMs = performance.now();
    const tick = (nowMs) => {
      const dt = Math.max(0.001, Math.min(0.05, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      if (state.phase === "playing") {
        const songTime = getSongTimeSec(nowMs);
        const cdBpm = state.songBpm || state.baseBpm;
        const beatIdx = Math.floor(songTime / (60 / cdBpm));
        if (beatIdx <= 3 && beatIdx !== lastCountdownCue) {
          lastCountdownCue = beatIdx;
          playSfx(beatIdx === 3 ? "countdown-go" : "countdown");
        }

        advanceSoundcaster(state, songTime);
        drainPendingEvents();
        updateHudAndPads(false);
      }

      renderer.render(state, profile.theme, dt);
      if (state.phase === "ended") {
        finishRun();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener("message", (event) => {
    const data = event?.data;
    if (!embedded || event.source !== window.parent || event.origin !== location.origin ||
        !data || typeof data !== "object" || data.channel !== BRIDGE_CHANNEL) return;
    if (data.type === "configure") {
      const startForClass = !readyForSite && data.mode === "classroom";
      applyCollectionConfig(data);
      readyForSite = data.mode !== "account" || Boolean(data.heroIds?.length);
      if (screen === "lobby") renderLobby();
      postSite("configured");
      if (startForClass && screen === "lobby") startRun();
      reportLayout();
      return;
    }
    if (data.type === "return-to-setup") { returnToLobby(); return; }
    if (!liveRun || data.runId !== liveRun.id) return;
    if (data.type === "start-failed" && liveRun.opening) { failStart(data.error); return; }
    if (data.type === "started" && liveRun.opening) {
      const seed = seedFromSession(data.sessionId) ?? Date.now();
      clearTimeout(startTimer);
      liveRun.opening = false;
      liveRun.startedAt = performance.now();
      rootEl.inert = false;
      launchRun(seed);
    }
    if (data.type === "receipt" && screen === "summary") { receipt = data; renderSummary(); reportLayout(); }
  });

  window.addEventListener("keydown", (e) => {
    if (rootEl.querySelector("dialog[open]")) return;
    if (screen !== "play" || !state) return;
    if (e.key === "Escape") {
      togglePause();
      return;
    }
    if (e.target.closest?.("button, input, select, a") && (e.code === "Space" || e.key === "Enter")) return;


    if (e.key === "p" || e.key === "P") {
      togglePause();
      return;
    }
    if (state.phase !== "playing") return;

    if (e.code === "Space") {
      e.preventDefault();
      const w = getActiveWave(state);
      if (w) speakWord(w.spokenWord, { force: true });
      return;
    }

    const wave = getActiveWave(state);
    const lanes = wave ? wave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);
    const lane = laneFromKeyEvent(e, lanes);
    if (lane >= 0) {
      e.preventDefault();
      performSlash(lane);
    }
  });

  debugHandle = {
    getState: () => state,
    getSong: () => SONG_META[getSelectedSongId()] || null,
    getCollection: () => ({
      ...collection,
      ownedOrnaments: [...collection.ownedOrnaments],
      equippedOrnamentId: getActiveOrnamentId(),
    }),
    setCollection: (cfg) => {
      applyCollectionConfig(cfg);
      if (screen === "lobby") renderLobby();
    },
    setMusicStyle: (style) => {
      selectMusicStyle(style);
      return getMusicStyle();
    },
    getMusicVolume: () => getMusicVolume(),
    setMusicVolume: (pct) => {
      applyMusicVolume(pct);
      return profile.musicVolume;
    },
    slashLane: (idx) => performSlash(idx, state ? state.songTimeSec : 0),
    step: (dt, songTime) => {
      if (!state) return;
      stepGame(state, dt, songTime !== undefined ? songTime : state.songTimeSec + dt);
      drainPendingEvents();
      updateHudAndPads(false);
      if (renderer) renderer.render(state, profile.theme, dt);
      if (state.phase === "ended" && screen === "play") finishRun();
    },
    pause: () => togglePause(),
    setOffsetMs: (ms) => {
      profile.audioOffsetMs = Math.max(-120, Math.min(120, Number(ms) || 0));
      if (state) state.audioOffsetMs = profile.audioOffsetMs;
      persistProfile();
    },
    setSilentMode: (v) => {
      profile.silentMode = Boolean(v);
      if (state) state.silentMode = profile.silentMode;
      persistProfile();
    },
    endRunNow: () => {
      if (!state) return;
      endRunVoluntarily(state);
      drainPendingEvents();
      finishRun();
    },
  };
  if (!embedded) {
    window.__BEAT_AND_SPEAK_DEBUG__ = debugHandle;
    window.__SOUNDCASTER_DEBUG__ = debugHandle;
  }

  renderLobby();

  postSite("ready");
}

const root = document.getElementById("beat-and-speak-root");
if (root) mountApp(root);
