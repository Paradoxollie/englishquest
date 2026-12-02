/**
 * Main UI controller, input manager & 60 FPS loop for Word Survivor.
 * - Desktop: ZQSD/Arrows + Mouse aim/shoot + Space auto-aim + Shift Dash + E/Right-Click Super
 * - Mobile (>= 320px): smooth virtual joystick + twin-stick Shoot / Dash / Super touch pad
 * - Zero layout shift during play, Light & Dark themes, zero emojis
 */

import { ARENAS, ARENAS_BY_ID } from "./arenas.mjs";
import { isMuted, playSfx, setMuted, speakEnglish, stopEnglishAudio } from "./audio.mjs";
import { DEFAULT_HERO_ID, HEROES, HEROES_BY_ID } from "./characters.mjs";
import { VOCAB_FAMILIES, VOCAB_TOPICS } from "./content-bank.mjs";
import {
  answerBossQuestion,
  CEFR_OPTIONS,
  chooseUpgrade,
  createGameState,
  endEndlessRun,
  findEnemyAtWorldPoint,
  fireWeapon,
  getRunGrade,
  stepGame,
  triggerBossChallenge,
  triggerDash,
  triggerSuper,
  VIEW_H,
  VIEW_W,
} from "./engine.mjs";
import { createSurvivorRenderer } from "./renderer.mjs";

import { surgeRecorder, surgeAngle, SURGE_HZ, SURGE_OP } from "./replay.mjs";

const channel = "englishquest-hero-surge-v1";
const PROFILE_KEY = "eq-word-survivor-profile-v1";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function artUrl(key) {
  return (window.__WORD_SURVIVOR_ART__ || {})[key] || "";
}

function castFigure(key, className) {
  const [width, height, x, y, w, h] = window.__WORD_SURVIVOR_FRAMES__?.[key] || [1, 1, 0, 0, 1, 1];
  const pct = n => (n * 100).toFixed(3) + "%";
  return `<span class="ws-figure ${className}" aria-hidden="true"><span class="ws-figure-window"
    style="aspect-ratio:${w}/${h};width:min(100cqw,${(100*w/h).toFixed(3)}cqh)">
    <img alt="" draggable="false" src="${esc(artUrl(key))}" style="width:${pct(width/w)};height:${pct(height/h)};left:${pct(-x/w)};top:${pct(-y/h)}" />
    </span></span>`;
}

let storageKey = PROFILE_KEY;

function loadProfile() {
  const fallback = {
    theme: "light",
    mode: "vocab",
    cefr: "A1",
    vocabId: null,
    familyId: null,
    courseId: null,
    heroId: DEFAULT_HERO_ID,
    arenaId: "quays",
    bestScoreByMode: {},
    runsPlayed: 0,
    touchPadForced: null,
  };
  if (!storageKey) return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const normalizedCefr = parsed.cefr === "B1+" ? "B2" : parsed.cefr || fallback.cefr;
    return {
      ...fallback,
      ...parsed,
      cefr: normalizedCefr,
      bestScoreByMode:
        parsed.bestScoreByMode && typeof parsed.bestScoreByMode === "object"
          ? parsed.bestScoreByMode
          : {},
    };
  } catch {
    return fallback;
  }
}

function saveProfile(profile) {
  try {
    if (storageKey) window.localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {}
}

function svgIcon(kind, filled = false) {
  switch (kind) {
    case "heart":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="${filled ? "#e11d48" : "none"}" stroke="${filled ? "#9f1239" : "currentColor"}" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.3 5c2.1 0 3.6 1.15 4.7 2.5C12.1 6.15 13.6 5 15.7 5c3.9 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/></svg>`;
    case "shield":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="${filled ? "#3b82f6" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5.25-3.4 9.74-8 11-4.6-1.26-8-5.75-8-11V6l8-4z"/></svg>`;
    case "sun":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
    case "moon":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    case "sound-on":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    case "sound-off":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    case "pause":
      return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
    case "play":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
    case "gamepad":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>`;
    case "bolt":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
    case "crosshair":
      return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;
    default:
      return "";
  }
}

function formatClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function renderHeartsInline(lives, max, shieldReady) {
  let out = "";
  for (let i = 1; i <= max; i++) out += svgIcon("heart", i <= lives);
  if (shieldReady) out += svgIcon("shield", true);
  return `<span class="ws-heart-row" aria-label="${lives} cœurs sur ${max}">${out}</span>`;
}

function renderUpgradeEmblem(iconId, accent = "#f59e0b") {
  switch (iconId) {
    case "shockwave":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="none" stroke="${accent}" stroke-width="2.4" stroke-dasharray="5 3" opacity="0.75"/>
        <circle cx="24" cy="24" r="13.5" fill="none" stroke="#fde047" stroke-width="3"/>
        <polygon points="24,9 28,19 39,24 28,29 24,39 20,29 9,24 20,19" fill="${accent}" stroke="#141d2f" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="4.5" fill="#ffffff"/>
      </svg>`;
    case "holo":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <ellipse cx="24" cy="39" rx="15" ry="4.5" fill="none" stroke="#22d3ee" stroke-width="2.4"/>
        <circle cx="19" cy="16" r="5.5" fill="none" stroke="#67e8f9" stroke-width="2.2" stroke-dasharray="3 2"/>
        <path d="M11 33c0-5 3.6-8.5 8-8.5s8 3.5 8 8.5" fill="none" stroke="#67e8f9" stroke-width="2.2" stroke-dasharray="3 2"/>
        <circle cx="28" cy="15" r="6" fill="#22d3ee" stroke="#141d2f" stroke-width="2"/>
        <path d="M19 35c0-5.5 4-9.5 9-9.5s9 4 9 9.5z" fill="#06b6d4" stroke="#141d2f" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
    case "cryo":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <g stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round">
          <line x1="24" y1="6" x2="24" y2="42"/><line x1="8.5" y1="15" x2="39.5" y2="33"/><line x1="39.5" y1="15" x2="8.5" y2="33"/>
        </g>
        <polygon points="24,13 33,24 24,35 15,24" fill="#bae6fd" stroke="#141d2f" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="4" fill="#ffffff"/>
      </svg>`;
    case "power":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <polygon points="24,6 29,16 40,14 33,24 40,34 29,32 24,42 19,32 8,34 15,24 8,14 19,16" fill="${accent}" stroke="#141d2f" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="7.5" fill="#fde047" stroke="#141d2f" stroke-width="2"/>
      </svg>`;
    case "shield":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <path d="M24 6l15 6.5v10.5c0 9.8-6.4 17.6-15 20.5C15.4 40.6 9 32.8 9 23V12.5L24 6z" fill="#3b82f6" stroke="#141d2f" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M24 11l10 4.4v7.4c0 6.8-4.3 12.2-10 14.5-5.7-2.3-10-7.7-10-14.5v-7.4L24 11z" fill="#93c5fd"/>
        <polygon points="24,16 26.8,22 33,22.6 28.2,26.8 29.6,33 24,29.5 18.4,33 19.8,26.8 15,22.6 21.2,22" fill="#ffffff"/>
      </svg>`;
    case "homing":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <polygon points="22,6 10,25 20,25 17,42 33,21 23,21" fill="#c084fc" stroke="#141d2f" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="33,9 25,22 31,22 29,34 39,20 33,20" fill="#fde047" stroke="#141d2f" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`;
    case "supercharge":
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(-30 24 24)" fill="none" stroke="#34d399" stroke-width="2.4"/>
        <ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(30 24 24)" fill="none" stroke="#34d399" stroke-width="2.4"/>
        <circle cx="24" cy="24" r="8.5" fill="#10b981" stroke="#141d2f" stroke-width="2"/>
        <polygon points="25,16 19,25 24,25 23,32 29,23 24,23" fill="#fde047"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <path d="M24 39s-13-7.8-16.5-15.2C4.6 17.6 8 10 15 10c3.8 0 6.8 2.1 9 4.8C26.2 12.1 29.2 10 33 10c7 0 10.4 7.6 7.5 13.8C37 31.2 24 39 24 39z" fill="#e11d48" stroke="#141d2f" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M16 16c2-2 4.5-2 6.5 0" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;
  }
}

function normalizeCefr(val) {
  if (val === "B1+" || val === "B2+") return "B2";
  return CEFR_OPTIONS.some((c) => c.id === val) ? val : "A1";
}

function parseUrlConfig() {
  const params = new URLSearchParams(window.location.search);
  const res = {};
  const vocab = Number(params.get("vocab") || params.get("theme"));
  if (Number.isInteger(vocab) && vocab >= 1 && vocab <= VOCAB_TOPICS.length) {
    res.vocabId = vocab;
    const ch = VOCAB_TOPICS[vocab - 1];
    if (ch) res.cefr = normalizeCefr(ch.cefr);
  }
  const cefr = params.get("cefr");
  if (cefr) res.cefr = normalizeCefr(cefr);
  const hero = params.get("hero");
  if (hero && HEROES_BY_ID[hero]) res.heroId = hero;
  const arena = params.get("arena");
  if (arena && ARENAS_BY_ID[arena]) res.arenaId = arena;
  return res;
}

function mountApp(rootEl) {
  const embedded = window.parent !== window && new URLSearchParams(window.location.search).get("embed") === "1";
  const isFileProtocol = window.location.protocol === "file:";
  if (embedded) storageKey = null;
  let profile = loadProfile();
  let site = null, runId = null, pending = null, receipt = null, recorder = null;
  let remainder = 0, startError = "", ornament = null;
  const post = (type, fields = {}) => {
    if (embedded) window.parent.postMessage({ channel, type, runId, ...fields }, location.origin);
  };
  if (embedded) document.documentElement.classList.add("eq-embedded");
  const shortScreen = (embedded ? window.parent : window).matchMedia("(max-height: 540px) and (orientation: landscape)");
  const narrowMenu = window.matchMedia("(max-width: 550px)");
  const applyMenuSize = () => document.documentElement.classList.toggle("ws-short-screen", shortScreen.matches);
  applyMenuSize();
  shortScreen.addEventListener("change", applyMenuSize);
  function reportLayout() {
    if (embedded) post("layout", { screen, height: Math.ceil(rootEl.getBoundingClientRect().height) });
  }
  function leave() {
    if (runId) post("abandon");
    clearTimeout(pending?.timer);
    runId = pending = receipt = null;
    stopLoop();
    stopEnglishAudio();
    releaseArena();
    state = null;
    renderLobby();
  }
  profile.cefr = normalizeCefr(profile.cefr);
  profile.familyId = null;
  const urlCfg = parseUrlConfig();
  if (urlCfg.vocabId) profile.vocabId = urlCfg.vocabId;
  if (urlCfg.cefr) profile.cefr = normalizeCefr(urlCfg.cefr);
  if (urlCfg.heroId) profile.heroId = urlCfg.heroId;
  if (urlCfg.arenaId) profile.arenaId = urlCfg.arenaId;

  let screen = "lobby"; // "lobby" | "play" | "summary"
  let state = null;
  let renderer = null;
  let rafId = 0;
  let lastTs = 0;
  let artworkLoading = false;
  let toastTimer = 0;
  let lastMissionSig = "";
  let lastLevelUpSig = "";
  let lastBossSig = "";
  let syncedPhase = "";
  let lastHudSig = "", lastHearts = "", lastDash = "", lastSuper = "";

  const keysDown = new Set();
  const joyVec = { x: 0, y: 0, pointerId: null };
  const mouseState = { down: false, worldX: 0, worldY: 0, active: false, lastActiveAt: 0 };
  const touchShoot = { active: false, pointerId: null, startX: 0, startY: 0, aimAngle: null };

  function applyTheme() {
    document.documentElement.dataset.theme = profile.theme === "dark" ? "dark" : "light";
  }
  applyTheme();

  function isCompactViewport() {
    return window.innerWidth <= 620;
  }

  function isTouchMode() {
    if (profile.touchPadForced !== null) return Boolean(profile.touchPadForced);
    return (
      window.matchMedia?.("(pointer: coarse)").matches ||
      window.innerWidth <= 860 ||
      "ontouchstart" in window
    );
  }

  function renderHeader(inPlay) {
    const dark = profile.theme === "dark";
    const mute = isMuted();
    return `
      <header class="ws-mast">
        <button type="button" class="ws-logo-btn" id="btn-home" aria-label="Retour à l'accueil">
          <span class="ws-badge-mark">HS</span>
          <span class="ws-brand-text">
            <strong class="ws-wordmark" lang="en">Hero Surge</strong>
            <span class="ws-edition">English Quest</span>
          </span>
        </button>
        <nav class="ws-nav" aria-label="Outils">
          <button type="button" class="ws-chip-btn" id="btn-theme" title="Changer de thème">
            ${svgIcon(dark ? "sun" : "moon")}<span class="ws-hide-xs">${dark ? "Clair" : "Sombre"}</span>
          </button>
          <button type="button" class="ws-chip-btn" id="btn-mute" title="Activer ou couper le son">
            ${svgIcon(mute ? "sound-off" : "sound-on")}<span class="ws-hide-xs">${mute ? "Muet" : "Son"}</span>
          </button>
          ${
            inPlay
              ? `<button type="button" class="ws-chip-btn" id="btn-touch-toggle" title="Afficher ou masquer les contrôles tactiles">${svgIcon("gamepad")}<span class="ws-hide-xs">Pad</span></button>
                 <button type="button" class="ws-chip-btn" id="btn-pause" title="Mettre en pause">${svgIcon("pause")}<span class="ws-hide-xs">Pause</span></button>`
              : ""
          }
        </nav>
      </header>
    `;
  }

  function renderTopicsDialogBody(activeCefr) {
    const levelPills = `
      <div class="ws-dialog-levels" role="group" aria-label="Choisir le palier">
        ${CEFR_OPTIONS.map(
          (opt) => `
            <button type="button" class="launch-action ws-dialog-lvl-btn" data-dialog-cefr="${opt.id}" aria-pressed="${activeCefr.id === opt.id}">
              ${esc(opt.shortLabel)}
            </button>`
        ).join("")}
      </div>
    `;
    const topics = VOCAB_TOPICS.filter((t) => t.level === activeCefr.level);
    return `
      ${levelPills}
      <div class="ws-topic-dialog-grid">
        <button type="button" class="launch-choice ws-topic-mix-btn" data-pick-vocab="" aria-pressed="${!profile.vocabId}">
          <span class="launch-choice-copy">
            <strong>Mélanger les ${topics.length} thèmes (${esc(activeCefr.shortLabel)})</strong>
            <small>Varier automatiquement les thèmes pendant les 3 phases</small>
          </span>
        </button>
        ${topics
          .map((t) => {
            const fam = VOCAB_FAMILIES[t.family];
            return `
              <button type="button" class="launch-choice" data-pick-vocab="${t.id}" aria-pressed="${Number(profile.vocabId) === t.id}">
                <span class="launch-choice-copy">
                  <strong class="ws-topic-choice-title">
                    <span class="ws-fam-dot" style="--fam-col:${esc(fam?.color || "#254d85")}" aria-hidden="true"></span>
                    <span>${esc(t.titleFr)}</span>
                  </strong>
                  <small>${esc(t.entries.slice(0, 3).map(([en]) => en).join(", "))}...</small>
                </span>
              </button>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderLobby(reopenTopicsDialog = false) {
    screen = "lobby";
    profile.cefr = normalizeCefr(profile.cefr);
    const activeCefr = CEFR_OPTIONS.find((c) => c.id === profile.cefr) || CEFR_OPTIONS[0];
    const hero = HEROES_BY_ID[profile.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const arena = ARENAS_BY_ID[profile.arenaId] || ARENAS[0];
    const selectedVocab = profile.vocabId ? VOCAB_TOPICS[profile.vocabId - 1] : null;
    const activeBest = site?.mode === "account" ? 0 : (profile.bestScoreByMode[profile.cefr] || profile.bestScoreByMode.vocab || 0);
    const dark = profile.theme === "dark", mute = isMuted();
    const heroIndex = HEROES.indexOf(hero);
    const goalText = "Vise la bonne traduction, retrouve les mots d’une même famille et débusque l’intrus.";

    const headHtml = embedded
      ? ""
      : `<header class="ws-launch-head">
           <div class="launch-page-tools">
             ${
               isFileProtocol
                 ? `<span class="ws-brand-crumb">English Quest</span>`
                 : `<a class="ws-back-link" href="/play"><span aria-hidden="true">←</span> Tous les jeux</a>`
             }
             <nav class="ws-nav" aria-label="Outils">
               <button type="button" class="ws-chip-btn" id="btn-theme" title="Changer de thème">
                 ${svgIcon(dark ? "sun" : "moon")}<span class="ws-hide-xs">${dark ? "Clair" : "Sombre"}</span>
               </button>
             </nav>
           </div>
           <div class="ws-launch-cover">
             <div class="launch-cover-copy">
               <h1 class="ws-cover-title" lang="en">Hero Surge</h1>
               <p class="ws-cover-sub">
                 <b>Survie infinie et réflexes</b> <span>· 3 phases en boucle &amp; Duels de Boss</span>
               </p>
             </div>
             <div class="ws-cover-vignette" aria-hidden="true">
               <img class="ws-cover-bg" src="${esc(artUrl(arena.artKey))}" alt="" />
               <img class="ws-cover-hero" src="${esc(artUrl(`sil-${hero.id}`))}" alt="" />
             </div>
           </div>
         </header>`;

    rootEl.innerHTML = `
      <main class="ws-shell ws-shell-lobby ${embedded ? "is-embedded" : ""}">
        ${headHtml}

        <section class="launch-panel ws-prep" aria-label="Préparer la partie de Hero Surge">
          <div class="ws-hero-card">
            <div class="ws-scene">
              <img class="ws-scenery" src="${esc(artUrl(arena.artKey))}" alt="" />
              ${ornament ? `<img class="ws-stage-ornament" alt="" src="/art/ornements/${ornament}.webp" />` : ""}
              ${castFigure("sil-" + hero.id, "ws-stage-hero")}
              <button type="button" class="ws-step" data-hero-step="-1" aria-label="Héros précédent">‹</button>
              <button type="button" class="ws-step" data-hero-step="1" aria-label="Héros suivant">›</button>
            </div>
            <div class="ws-identity">
              <div aria-live="polite"><strong class="ws-hero-name" id="ws-hero-name">${esc(hero.name)}</strong>
                <span class="ws-hero-role">${esc(hero.roleFr)}</span></div>
              <button type="button" id="btn-open-heroes" class="ws-collection-btn" aria-haspopup="dialog" aria-controls="ws-cast-dialog">Tous les héros</button>
            </div>
          </div>

          <div class="ws-preferences">
            <p class="ws-objective" id="ws-goal-desc">${esc(goalText)}</p>
            <fieldset class="ws-field ws-level-field">
              <legend>Niveau d’anglais</legend>
              <div class="ws-levels" role="group" aria-label="Niveau d’anglais">
                ${CEFR_OPTIONS.map(opt => `<button type="button" class="ws-level-choice" data-cefr="${opt.id}" aria-pressed="${activeCefr.id === opt.id}" title="${esc(opt.label)}">${esc(opt.id)}</button>`).join("")}
              </div>
            </fieldset>
            <div class="ws-options">
              <label class="ws-field" for="ws-arena"><span id="ws-arena-heading">Arène</span>
                <span class="ws-select-wrap">
                  <span class="ws-select-value" aria-hidden="true">${esc(arena.nameFr)}</span>
                  <select id="ws-arena" aria-labelledby="ws-arena-heading">${ARENAS.map(a => `<option value="${a.id}" ${a.id === arena.id ? "selected" : ""}>${esc(a.nameFr)}</option>`).join("")}</select>
                </span>
              </label>
              <div class="ws-field"><span id="ws-focus-label">Vocabulaire</span>
                <button type="button" class="ws-select-button" id="btn-open-topics" aria-labelledby="ws-focus-label ws-focus-note" aria-haspopup="dialog" aria-controls="ws-topics-dialog"><span id="ws-focus-note">${esc(selectedVocab?.titleFr || "Thèmes mélangés")}</span></button>
              </div>
            </div>
            <div class="ws-launch-actions">
              <button type="button" class="launch-play" ${embedded && (!site || pending) ? "disabled" : ""} id="btn-start" aria-describedby="ws-goal-desc">Jouer</button>
              <button type="button" class="launch-action" id="btn-open-rules" aria-haspopup="dialog" aria-controls="ws-rules-dialog">Règles</button>
              <button type="button" class="launch-action ws-sound" id="btn-mute" aria-label="${mute ? "Activer le son" : "Couper le son"}" aria-pressed="${!mute}">${svgIcon(mute ? "sound-off" : "sound-on")}</button>
            </div>
            ${startError ? `<p role="alert" class="launch-note">${esc(startError)}</p>` : ""}
          </div>

          <dialog id="ws-cast-dialog" class="launch-dialog ws-cast-dialog" aria-labelledby="ws-cast-title">
            <header class="launch-dialog-head"><h2 id="ws-cast-title">Choisir un héros</h2>
              <form method="dialog"><button class="launch-action" aria-label="Fermer la galerie">Fermer</button></form></header>
            <div class="ws-cast-grid" id="ws-cast-grid" role="group" aria-label="Héros"></div>
            <nav class="ws-cast-pages" aria-label="Pages de héros">
              <button type="button" class="ws-page-btn" data-cast-page="-1" aria-label="Page précédente">‹</button>
              <span id="ws-page-status" aria-live="polite"></span>
              <button type="button" class="ws-page-btn" data-cast-page="1" aria-label="Page suivante">›</button>
            </nav>
          </dialog>
          <dialog id="ws-rules-dialog" class="launch-dialog" aria-labelledby="ws-rules-title">
            <header class="launch-dialog-head">
              <h2 id="ws-rules-title">Règles du jeu</h2>
              <form method="dialog"><button type="submit" class="launch-action" autofocus>Fermer</button></form>
            </header>
            <div class="launch-dialog-body">
              <p id="ws-level-rule-note">${esc(activeCefr.ruleSummaryFr)}</p>
              <p><strong>${esc(hero.name)} · ${esc(hero.passiveName)}</strong><br>${esc(hero.passiveDescFr)}</p>
              <p><strong>${esc(hero.superName)}</strong><br>${esc(hero.superDescFr)}</p>
              ${activeBest > 0 ? `<p>Ton record en ${esc(activeCefr.id)} est de <strong>${activeBest} points</strong>.</p>` : ""}
              <ul>
                <li><strong>Survie infinie en 3 phases :</strong> Les phases s’enchaînent en boucle (<strong>Traduction</strong>, <strong>Thèmes</strong>, puis <strong>L’Intrus</strong>) avec des ennemis de plus en plus nombreux et rapides.</li>
                <li><strong>Duels de Boss en anglais :</strong> Chaque Boss arrête le combat et te pose une question d’anglais vivant : <strong>bonne réponse = 1 Bonus au choix</strong>, mauvaise réponse = aucun bonus !</li>
                <li><strong>Du niveau A1 au B2 :</strong> Chaque palier adapte le lexique officiel (repères 6e à Terminale), le nombre de drones, les exemples affichés en Phase 2 et la vitesse des vagues, avec la prononciation audio des mots.</li>
                <li><strong>Commandes simples :</strong> Sur PC : <strong>ZQSD / Flèches</strong> + clic sur un mot (ou <strong>Espace</strong>), <strong>Maj</strong> pour le Dash et <strong>E</strong> pour le Super. Sur mobile : joystick à gauche + tap direct sur un mot ou boutons à droite.</li>
                <li><strong>Pouvoirs &amp; Évolutions 3/3 :</strong> Débloque l’<strong>Onde de Choc</strong>, le <strong>Clone Hologramme</strong> ou le <strong>Givre Temporel</strong> jusqu’au rang <strong>3/3 LEGENDARY MAX</strong> !</li>
              </ul>
            </div>
          </dialog>

          <dialog id="ws-topics-dialog" class="launch-dialog" aria-labelledby="ws-topics-title">
            <header class="launch-dialog-head">
              <h2 id="ws-topics-title">Choisir un thème de vocabulaire</h2>
              <form method="dialog"><button type="submit" class="launch-action" autofocus>Fermer</button></form>
            </header>
            <div class="launch-dialog-body" id="ws-topics-dialog-body">
              ${renderTopicsDialogBody(activeCefr)}
            </div>
          </dialog>
        </section>
      </main>
    `;

    reportLayout();
    bindCommonEvents();
    const rulesDialog = rootEl.querySelector("#ws-rules-dialog");
    const topicsDialog = rootEl.querySelector("#ws-topics-dialog");

    const castDialog = rootEl.querySelector("#ws-cast-dialog");
    const castGrid = rootEl.querySelector("#ws-cast-grid");
    const pageSize = () => shortScreen.matches || narrowMenu.matches ? 4 : 6;
    let castPage = Math.floor(heroIndex / pageSize());

    function showCastPage() {
      const size = pageSize();
      const last = Math.ceil(HEROES.length / size) - 1;
      castPage = Math.max(0, Math.min(last, castPage));
      const first = castPage * size;
      castGrid.innerHTML = HEROES.slice(first, first + size).map(h =>
        `<button type="button" class="ws-cast-tile" data-hero="${h.id}" aria-pressed="${h.id === hero.id}">
          ${castFigure("face-" + h.id, "ws-portrait")}<strong>${esc(h.name)}</strong>
        </button>`).join("");
      rootEl.querySelector("#ws-page-status").textContent = `Page ${castPage + 1} sur ${last + 1}`;
      castDialog.querySelector('[data-cast-page="-1"]').disabled = castPage === 0;
      castDialog.querySelector('[data-cast-page="1"]').disabled = castPage === last;
    }

    function chooseHero(id, focusSelector) {
      profile.heroId = id;
      saveProfile(profile);
      if (castDialog.open) castDialog.close();
      renderLobby();
      rootEl.querySelector(focusSelector)?.focus({ preventScroll: true });
    }

    rootEl.querySelector("#btn-open-heroes").addEventListener("click", () => {
      castPage = Math.floor(heroIndex / pageSize());
      showCastPage();
      castDialog.showModal();
      narrowMenu.addEventListener("change", resizeCast);
      shortScreen.addEventListener("change", resizeCast);
      castGrid.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    });
    castGrid.addEventListener("click", event => {
      const id = event.target.closest("[data-hero]")?.dataset.hero;
      if (Object.hasOwn(HEROES_BY_ID, id)) chooseHero(id, "#btn-open-heroes");
    });
    castDialog.addEventListener("click", event => {
      const step = event.target.closest("[data-cast-page]")?.dataset.castPage;
      if (step) { castPage += Number(step); showCastPage(); }
    });
    const resizeCast = () => { if (castDialog.open) showCastPage(); };
    castDialog.addEventListener("close", () => {
      narrowMenu.removeEventListener("change", resizeCast);
      shortScreen.removeEventListener("change", resizeCast);
    });
    for (const dlg of [rulesDialog, topicsDialog, castDialog]) {
      dlg?.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    }

    rootEl.querySelector("#btn-open-rules")?.addEventListener("click", () => {
      playSfx("click");
      rulesDialog?.showModal();
    });
    rootEl.querySelector("#btn-open-topics")?.addEventListener("click", () => {
      playSfx("click");
      topicsDialog?.showModal();
    });
    rootEl.querySelector("#btn-start")?.addEventListener("click", () => {
      playSfx("click");
      startGame();
    });

    rootEl.querySelectorAll("[data-cefr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("click");
        const nextCefr = normalizeCefr(btn.dataset.cefr);
        profile.cefr = nextCefr;
        profile.vocabId = null;
        saveProfile(profile);
        renderLobby();
        rootEl.querySelector(`[data-cefr="${nextCefr}"]`)?.focus({ preventScroll: true });
      });
    });

    rootEl.querySelector("#ws-arena").addEventListener("change", event => {
      playSfx("click");
      profile.arenaId = event.target.value;
      saveProfile(profile);
      renderLobby();
      rootEl.querySelector("#ws-arena")?.focus({ preventScroll: true });
    });
    rootEl.querySelectorAll("[data-hero-step]").forEach(btn => btn.addEventListener("click", () => {
      const step = Number(btn.dataset.heroStep);
      chooseHero(HEROES[(heroIndex + step + HEROES.length) % HEROES.length].id, `[data-hero-step="${step}"]`);
    }));

    function bindTopicsDialogEvents() {
      topicsDialog?.querySelectorAll("[data-dialog-cefr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("click");
          profile.cefr = normalizeCefr(btn.dataset.dialogCefr);
          profile.vocabId = null;
          saveProfile(profile);
          renderLobby(true);
        });
      });
      topicsDialog?.querySelectorAll("[data-pick-vocab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("click");
          const val = Number(btn.dataset.pickVocab);
          if (Number.isInteger(val) && val >= 1 && val <= VOCAB_TOPICS.length) {
            profile.vocabId = val;
            const ch = VOCAB_TOPICS[val - 1];
            if (ch) profile.cefr = normalizeCefr(ch.cefr);
          } else {
            profile.vocabId = null;
          }
          saveProfile(profile);
          topicsDialog.close();
          renderLobby();
          rootEl.querySelector('#btn-open-topics')?.focus({ preventScroll: true });
        });
      });
    }

    bindTopicsDialogEvents();
    if (reopenTopicsDialog && topicsDialog && !topicsDialog.open) {
      topicsDialog.showModal();
    }
  }

  function showToast(message, tone = "info", durationMs = 2600) {
    const el = rootEl.querySelector("#ws-toast");
    if (!el) return;
    el.className = `ws-canvas-toast is-${tone}`;
    el.textContent = message;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      if (el) el.hidden = true;
    }, durationMs);
  }

  function flushEvents() {
    if (!state || !state.events.length) return;
    const evts = state.events.splice(0, state.events.length);
    for (const ev of evts) {
      if (site?.mode === "classroom") {
        if (ev.type === "hit-ok" || ev.type === "boss-down") post("answer", { correct: true });
        if (ev.type === "wrong-answer" || ev.type === "boss-fail") post("answer", { correct: false });
      }
      switch (ev.type) {
        case "shoot":
          playSfx("shoot");
          break;
        case "dash":
          playSfx("dash");
          break;
        case "shockwave":
          playSfx("shockwave");
          break;
        case "holo":
          playSfx("holo");
          break;
        case "hit-ok":
          playSfx("hit-ok", ev.combo);
          if (ev.speakEn) speakEnglish(ev.speakEn);
          break;
        case "armor-hit":
          playSfx("armor-hit");
          break;
        case "gem":
          playSfx("gem");
          break;
        case "shield":
          playSfx("shield");
          showToast(ev.message, "shield", 2500);
          break;
        case "hurt":
          playSfx("hit-bad");
          showToast(ev.message, ev.tone === "warn" ? "warn" : "bad", 3000);
          break;
        case "squad-change":
          break;
        case "phase-change":
          playSfx("super");
          showToast(ev.announceFr, "super", 2800);
          break;
        case "levelup":
          playSfx("levelup");
          break;
        case "weapon-evolved":
          playSfx("super");
          showToast(`WEAPON EVOLVED · ${ev.weaponName} (Brise-armure & dissipe les tirs)`, "super", 2600);
          break;
        case "upgrade-evolved":
          playSfx("super");
          showToast(`LEGENDARY 3/3 — ${ev.evoTitleFr} : ${ev.evoEffectFr}`, "super", 3200);
          break;
        case "max-overcharge":
          playSfx("super");
          showToast(`FULL MAX ! Heroic Overcharge (+300 pts & Super rechargé)`, "super", 2600);
          break;
        case "super":
          playSfx("super");
          break;
        case "boss-spawn":
          playSfx("boss-spawn");
          showToast(`BOSS INCOMING : ${ev.title} ! Abats les bonnes cibles pour le défier !`, "warn", 3000);
          break;
        case "boss-quiz":
          playSfx("boss-quiz");
          break;
        case "boss-down":
          playSfx("boss-down");
          if (ev.speakEn) speakEnglish(ev.speakEn);
          showToast(`BOSS DEFEATED ! « ${ev.speakEn} » -> Bonus débloqué !`, "super", 2800);
          break;
        case "boss-fail":
          playSfx("boss-fail");
          if (ev.speakEn) speakEnglish(ev.speakEn);
          showToast(`Pas de bonus ! Bonne réponse : « ${ev.correctText} »`, "bad", 3400);
          break;
        case "victory":
          playSfx("victory");
          break;
        case "gameover":
          playSfx("gameover");
          break;
      }
    }
  }

  function syncPlayDom() {
    if (!state) return;
    syncedPhase = state.phase;
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const elapsedFloor = Math.floor(state.elapsedSec);
    const hudSig = `${state.lives}/${state.maxLives}/${state.player.shieldReady}/${state.level}/${state.xp}/${state.xpNext}/${Math.floor(state.player.superCharge)}/${state.score}/${state.combo}/${elapsedFloor}/${state.currentPhase}/${state.currentCycle}/${state.player.dashCooldown.toFixed(1)}`;
    if (hudSig !== lastHudSig) {
      lastHudSig = hudSig;
      const hearts = [state.lives, state.maxLives, state.player.shieldReady].join("/");
      if (hearts !== lastHearts) {
        lastHearts = hearts;
        rootEl.querySelector("#hud-lives").innerHTML = renderHeartsInline(state.lives, state.maxLives, state.player.shieldReady);
      }

      const bonusCount = Object.values(state.upgrades || {}).reduce((s, v) => s + v, 0);
      const lvlEl = rootEl.querySelector("#hud-lvl");
      if (lvlEl) {
        lvlEl.textContent = state.weaponEvolved
          ? `Niv. ${state.level} · EVOLVED`
          : bonusCount > 0
            ? `Niv. ${state.level} · +${bonusCount}`
            : `Niv. ${state.level}`;
      }
      const xpBar = rootEl.querySelector("#hud-xp-fill");
      if (xpBar) xpBar.style.width = `${Math.min(100, Math.round((state.xp / state.xpNext) * 100))}%`;

      const superPct = Math.min(100, Math.floor(state.player.superCharge));
      const superEl = rootEl.querySelector("#hud-super");
      if (superEl) {
        superEl.textContent = superPct >= 100 ? "READY (E)" : `${superPct}%`;
        superEl.className = `ws-hud-val ${superPct >= 100 ? "is-super-ready" : ""}`;
      }
      const superBar = rootEl.querySelector("#hud-super-fill");
      if (superBar) superBar.style.width = `${superPct}%`;

      const scoreEl = rootEl.querySelector("#hud-score");
      if (scoreEl) scoreEl.textContent = state.combo >= 2 ? `${state.score} · x${state.combo}` : String(state.score);

      const clockEl = rootEl.querySelector("#hud-clock");
      if (clockEl) {
        const prefix =
          (state.currentCycle || 1) > 1
            ? `C${state.currentCycle}·P${state.currentPhase || 1}`
            : `P${state.currentPhase || 1}/3`;
        clockEl.textContent = `${prefix} · ${formatClock(elapsedFloor)}`;
        clockEl.className = "ws-hud-val";
      }

      const touchDash = rootEl.querySelector("#ws-btn-dash");
      const dash = state.player.dashCooldown.toFixed(1);
      if (touchDash && dash !== lastDash) {
        lastDash = dash;
        const ready = state.player.dashCooldown <= 0;
        touchDash.disabled = false;
        touchDash.classList.toggle("is-cooling", !ready);
        touchDash.innerHTML = ready ? "<strong>DASH</strong><small>Shift</small>" : `<strong>${state.player.dashCooldown.toFixed(1)}s</strong><small>Wait</small>`;
      }
      const touchSuper = rootEl.querySelector("#ws-btn-super");
      if (touchSuper && superPct !== lastSuper) {
        lastSuper = superPct;
        const ready = superPct >= 100;
        touchSuper.classList.toggle("is-ready", ready);
        touchSuper.innerHTML = ready
          ? `<strong>SUPER</strong><small>${esc(hero.superName)}</small>`
          : `<strong>${superPct}%</strong><small>Super</small>`;
      }
    }

    // Mission strip (fixed height -> 0 px layout shift, color-coded by phase & family!)
    const av = state.activeVocab;
    const missionSig = av ? `v:${av.squadId}:${av.killsInSquad}:${av.resolved}:${state.currentPhase}` : "";
    if (missionSig !== lastMissionSig) {
      lastMissionSig = missionSig;
      const strip = rootEl.querySelector("#ws-mission-strip");
      if (av) {
        const ruleCls = av.rule === "intruder" ? "is-intruder" : av.rule === "translate" ? "is-translate" : "is-theme";
        strip.className = "ws-mission-strip " + ruleCls;
        strip.style.setProperty("--mission-accent", av.accentColor || "#d97706");
        strip.innerHTML = `
          <span class="ws-mission-badge ${ruleCls}">${esc(av.badge)}</span>
          ${av.actionVerb ? `<span class="ws-mission-verb">${esc(av.actionVerb)}</span>` : ""}
          <strong class="ws-mission-main is-vocab-main">${esc(av.headline)}</strong>
          ${av.subline ? `<span class="ws-mission-tag">${esc(av.subline)}</span>` : ""}
          ${av.resolved ? "" : `<span class="ws-mission-prog">${av.killsInSquad}/${av.goalInSquad}</span>`}`;
      } else {
        strip.className = "ws-mission-strip";
        strip.replaceChildren();
      }
    }

    // Boss English Duel Overlay ("BOSS CHALLENGE" — right answer = Bonus, wrong answer = NO Bonus!)
    const bossSig = state.phase === "boss-quiz" && state.bossChallenge ? `bq:${state.bossChallenge.seq}` : "";
    if (bossSig !== lastBossSig) {
      lastBossSig = bossSig;
      const bossBackdrop = rootEl.querySelector("#ws-boss-overlay");
      if (bossBackdrop) {
        if (bossSig) {
          const ch = state.bossChallenge;
          const letters = ["A", "B", "C"];
          const choicesHtml = ch.choices
            .map(
              (choiceText, idx) => `
              <button type="button" class="ws-boss-choice" data-boss-choice="${idx}">
                <span class="ws-boss-letter">${letters[idx] || idx + 1}</span>
                <span class="ws-boss-choice-txt">${esc(choiceText)}</span>
                <span class="ws-boss-key">Touche ${idx + 1}</span>
              </button>`
            )
            .join("");
          bossBackdrop.innerHTML = `
            <div class="ws-boss-box" role="dialog" aria-modal="true" aria-label="Défi d'anglais du Boss" style="--boss-accent:${esc(ch.accent || "#f59e0b")}">
              <div class="ws-boss-head">
                <span class="ws-boss-kicker">BOSS CHALLENGE · ${esc(ch.bossSubEn || "OVERLORD")}</span>
                <h2>${esc(ch.bossTitle)}</h2>
                <p class="ws-boss-stakes">Bonne réponse = <strong>1 Bonus débloqué</strong> · Erreur = <strong>Aucun bonus</strong></p>
              </div>
              <div class="ws-boss-prompt">
                <span class="ws-boss-cefr">${esc(ch.cefr)}</span>
                <p>${esc(ch.promptFr)}</p>
              </div>
              <div class="ws-boss-choices">${choicesHtml}</div>
            </div>
          `;
          bossBackdrop.hidden = false;
          bossBackdrop.querySelectorAll("[data-boss-choice]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const idx = Number(btn.dataset.bossChoice);
              recorder.action(SURGE_OP.boss, idx);
              flushEvents();
              syncPlayDom();
            });
          });
        } else {
          bossBackdrop.hidden = true;
        }
      }
    }

    // Prestigious Illustrated Bonus Tome Cards (Level-Up or Boss Reward!)
    const lvlSig =
      state.phase === "levelup"
        ? `lvl:${state.level}:${state.upgradeSource}:${state.pendingUpgrades.map((u) => `${u.id}-${u.nextRank}`).join(",")}`
        : "";
    if (lvlSig !== lastLevelUpSig) {
      lastLevelUpSig = lvlSig;
      const lvlBackdrop = rootEl.querySelector("#ws-levelup-overlay");
      if (lvlBackdrop) {
        if (lvlSig) {
          const fromBoss = state.upgradeSource === "boss";
          const cardsHtml = state.pendingUpgrades
            .map((u, idx) => {
              const isEvo = u.nextRank === u.maxRank && u.evoTitleFr;
              const rarity = isEvo ? "legendary" : u.nextRank === 2 ? "epic" : "rare";
              const rarityBadge = isEvo ? "LEGENDARY · MAX" : u.nextRank === 2 ? "EPIC · 2/3" : "RARE · 1/3";
              const pipsHtml = [1, 2, 3]
                .map((r) => `<span class="ws-pip ${r <= u.nextRank ? "is-on" : ""}"></span>`)
                .join("");
              return `
              <button type="button" class="ws-upgrade-card is-${rarity} ${isEvo ? "is-ultimate" : ""}" data-upg-idx="${idx}" style="--upg-accent:${esc(u.accent)}; --upg-glow:${esc(u.glow || "rgba(245,158,11,0.28)")}">
                <div class="ws-upg-top">
                  <span class="ws-upg-tag">${esc(rarityBadge)}</span>
                  <span class="ws-upg-pips" aria-label="Rang ${u.nextRank} sur ${u.maxRank}">${pipsHtml}</span>
                </div>
                <div class="ws-upg-hero-row">
                  <div class="ws-upg-medallion">${renderUpgradeEmblem(u.iconId || u.id, u.accent)}</div>
                  <div class="ws-upg-titles">
                    <span class="ws-upg-en" lang="en">${esc(isEvo ? u.evoTitleEn || u.titleEn : u.titleEn)}</span>
                    <strong>${esc(isEvo ? `${u.titleFr} -> ${u.evoTitleFr}` : u.titleFr)}</strong>
                  </div>
                </div>
                <small class="ws-upg-desc">${esc(isEvo ? u.evoEffectFr : u.effectFr)}</small>
                <div class="ws-upg-foot">
                  <span class="ws-upg-role">${esc(u.tag)}</span>
                  <span class="ws-upg-key">Touche ${idx + 1}</span>
                </div>
              </button>`;
            })
            .join("");
          lvlBackdrop.innerHTML = `
            <div class="ws-levelup-box ${fromBoss ? "is-boss-reward" : ""}" role="dialog" aria-modal="true" aria-label="Choix de bonus">
              <div class="ws-levelup-head">
                <span class="ws-upg-pill">${fromBoss ? "BOSS DEFEATED · BONUS REWARD" : `LEVEL UP · NIVEAU ${state.level}`}</span>
                <h2>${fromBoss ? "Défi réussi ! Choisis ta récompense" : "Choisis 1 pouvoir"}</h2>
              </div>
              <div class="ws-upgrade-grid">${cardsHtml}</div>
            </div>
          `;
          lvlBackdrop.hidden = false;
          lvlBackdrop.querySelectorAll("[data-upg-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const idx = Number(btn.dataset.upgIdx);
              if (recorder.action(SURGE_OP.upgrade, idx)) {
                playSfx("click");
                flushEvents();
                syncPlayDom();
              }
            });
          });
        } else {
          lvlBackdrop.hidden = true;
        }
      }
    }

    const pauseOverlay = rootEl.querySelector("#ws-pause-overlay");
    const hidePause = state.phase !== "paused";
    if (pauseOverlay && pauseOverlay.hidden !== hidePause) pauseOverlay.hidden = hidePause;

    if (state.phase === "ended") {
      stopLoop();
      finishToSummary();
    }
  }

  function releaseArena() {
    renderer?.dispose();
    renderer = null;
  }

  function finishToSummary() {
    releaseArena();
    if (embedded && runId) {
      receipt = { state: "pending" };
      post("finish", { ...recorder.result(), score: state.score });
    }
    profile.runsPlayed = (profile.runsPlayed || 0) + 1;
    const prevBest = profile.bestScoreByMode[state.cefr] || 0;
    if (site?.mode !== "account" && (state.hitsOk + state.bossesDefeated) > 0 && state.score > prevBest) profile.bestScoreByMode[state.cefr] = state.score;
    saveProfile(profile);
    renderSummary();
  }

  function renderSummary() {
    screen = "summary";
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const grade = getRunGrade(state);
    const total = state.hitsOk + state.hitsBad;
    const accuracy = total > 0 ? Math.round((state.hitsOk / total) * 100) + "%" : "—";
    const survivedStr = formatClock(Math.floor(state.elapsedSec));
    const vocabSummaryLabel = state.vocabId
      ? `Thème : ${VOCAB_TOPICS[state.vocabId - 1]?.titleFr || ""}`
      : `Niveau ${state.cefr}`;

    rootEl.innerHTML = `
      <main class="ws-shell">
        ${renderHeader(false)}
        <section class="ws-summary-card">
          <div class="ws-summary-top">
            <div class="ws-rank-badge ${grade === "C" ? "is-fail" : ""}">${esc(grade)}</div>
            <img class="ws-summary-face" src="${esc(artUrl(`face-${hero.id}`))}" alt="${esc(hero.name)}" width="58" height="58" />
            <div>
              <h1>Bilan de Survie · ${esc(survivedStr)}</h1>
              <p>${esc(hero.name)} · ${esc(vocabSummaryLabel)} · Cycle ${state.currentCycle || 1}</p>
            </div>
          </div>

          <div class="ws-stats-row">
            <div class="ws-stat-box"><span>Score</span><strong>${state.score}</strong></div>
            <div class="ws-stat-box"><span>Survécu</span><strong>${esc(survivedStr)}</strong></div>
            <div class="ws-stat-box"><span>Réussis</span><strong>${state.hitsOk}</strong></div>
            <div class="ws-stat-box"><span>Précision</span><strong>${accuracy}</strong></div>
            <div class="ws-stat-box"><span>Série max</span><strong>x${state.maxCombo}</strong></div>
            <div class="ws-stat-box"><span>Boss vaincus</span><strong>${state.bossesDefeated}</strong></div>
          </div>

          <div class="ws-review-box">
            <h2>Mots &amp; expressions à retenir (${state.mistakes.length})</h2>
            ${
              state.mistakes.length === 0
                ? `<div class="ws-perfect-note">${total > 0 ? "Aucune erreur à revoir." : "Aucune réponse à revoir."}</div>`
                : `<div class="ws-review-list">
                    ${state.mistakes
                      .map(
                        (m) => `<div class="ws-review-item">
                          <div><strong>${esc(m.wrongWord)}</strong> (${esc(m.wrongFr)}) · ${esc(m.wrongTopicFr)}</div>
                          <div class="ws-review-hint">Bonne réponse : <span class="ws-ok-txt">${esc(m.expected)}</span></div>
                        </div>`
                      )
                      .join("")}
                  </div>`
            }
          </div>

          ${receipt ? `<p class="ws-receipt" role="status">${esc(
            receipt.state === "saved" ? "Score enregistré · " + receipt.rewards.xpEarned + " XP · " + receipt.rewards.goldEarned + " pièces." +
              (receipt.personalBest ? " Ton record : " + receipt.personalBest + " points." : "") :
            receipt.state === "guest" ? "Partie en invité. Ton record reste sur cet appareil." :
            receipt.state === "classroom" ? "Tes réponses ont été transmises à la séance." :
            receipt.state === "pending" ? "Enregistrement de la partie…" : receipt.error
          )} ${receipt.retryable ? '<button type="button" class="ws-chip-btn" id="btn-retry">Réessayer</button>' : ""}</p>` : ""}
          <div class="ws-summary-actions">
            ${embedded && site?.mode !== "classroom" ? `<a class="ws-chip-btn" target="_top" href="/leaderboard?game=hero-surge&amp;difficulty=${esc(state.cefr.toLowerCase().replace("+","plus"))}">Classement ${esc(state.cefr)}</a>` : ""}
            <button type="button" class="ws-primary-btn" id="btn-replay">Rejouer</button>
            <button type="button" class="ws-chip-btn" id="btn-back-lobby">Changer de héros ou de niveau</button>
          </div>
        </section>
      </main>
    `;

    reportLayout();
    bindCommonEvents();
    rootEl.querySelector("#btn-retry")?.addEventListener("click", () => post("retry"));
    rootEl.querySelector("#btn-replay")?.addEventListener("click", () => {
      playSfx("click");
      startGame();
    });
    rootEl.querySelector("#btn-back-lobby")?.addEventListener("click", () => {
      playSfx("click");
      renderLobby();
    });
  }

  function startGame(overrides = {}) {
    if (!embedded) return openGame(overrides);
    if (!site || pending) return;
    startError = "";
    runId = crypto.randomUUID();
    receipt = null;
    const cfg = { heroId: profile.heroId, arenaId: profile.arenaId, cefr: profile.cefr,
      vocabId: profile.vocabId || null, isCompact: isCompactViewport() };
    const timer = setTimeout(() => {
      if (!pending) return;
      startError = "Le lancement a pris trop de temps. Tu peux réessayer.";
      leave();
    }, 25000);
    pending = { cfg, timer };
    const start = rootEl.querySelector("#btn-start, #btn-replay");
    if (start) { start.disabled = true; start.textContent = "Ouverture…"; }
    post("begin", cfg);
  }

  function openGame(overrides = {}) {
    stopLoop();
    releaseArena();
    stopEnglishAudio();
    const cfg = {
      cefr: overrides.cefr ?? profile.cefr,
      vocabId: overrides.vocabId !== undefined ? overrides.vocabId : profile.vocabId,
      familyId: overrides.familyId !== undefined ? overrides.familyId : profile.familyId,
      heroId: overrides.heroId ?? profile.heroId,
      arenaId: overrides.arenaId ?? profile.arenaId,
      isCompact: overrides.isCompact ?? isCompactViewport(),
      seed: overrides.seed ?? Date.now(),
    };
    state = createGameState(cfg);
    recorder = surgeRecorder(state, site?.mode === "account");
    remainder = 0;
    screen = "play";
    lastHudSig = lastHearts = lastDash = lastSuper = "";
    lastMissionSig = "";
    lastLevelUpSig = "";
    lastBossSig = "";
    keysDown.clear();
    joyVec.x = 0;
    joyVec.y = 0;
    mouseState.down = false;
    mouseState.active = false;
    touchShoot.active = false;
    touchShoot.aimAngle = null;

    const showTouch = isTouchMode();
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];

    rootEl.innerHTML = `
      <main class="ws-shell ws-shell-play">
        ${renderHeader(true)}
        <section class="ws-hud" aria-label="Indicateurs de combat">
          <div class="ws-hud-item">
            <span class="ws-hud-lbl">Santé</span>
            <div class="ws-hud-val" id="hud-lives"></div>
          </div>
          <div class="ws-hud-item">
            <span class="ws-hud-lbl">Niveau &amp; XP</span>
            <div class="ws-hud-val" id="hud-lvl">Niv. 1</div>
            <div class="ws-mini-bar"><span id="hud-xp-fill" style="width:0%"></span></div>
          </div>
          <div class="ws-hud-item">
            <span class="ws-hud-lbl">Jauge Super</span>
            <div class="ws-hud-val" id="hud-super">0%</div>
            <div class="ws-mini-bar is-super"><span id="hud-super-fill" style="width:0%"></span></div>
          </div>
          <div class="ws-hud-item">
            <span class="ws-hud-lbl">Score &amp; Série</span>
            <div class="ws-hud-val" id="hud-score">0</div>
          </div>
          <div class="ws-hud-item">
            <span class="ws-hud-lbl">Survie</span>
            <div class="ws-hud-val" id="hud-clock">P1/3 · 00:00</div>
          </div>
        </section>

        <section class="ws-mission-strip" id="ws-mission-strip" aria-live="polite"></section>

        <div class="ws-stage-wrap">
          <div class="ws-canvas-frame">
            <div class="ws-arena-surface">
              <div class="ws-arena-backdrop" aria-hidden="true"></div>
              <canvas id="game-canvas" width="${state.viewW}" height="${state.viewH}"></canvas>
            </div>
            <div class="ws-art-loading" id="ws-art-loading">Chargement de l'arène...</div>
            <div class="ws-canvas-toast" id="ws-toast" hidden></div>
            <div class="ws-boss-overlay" id="ws-boss-overlay" hidden></div>
            <div class="ws-levelup-overlay" id="ws-levelup-overlay" hidden></div>
            <div class="ws-pause-overlay" id="ws-pause-overlay" hidden>
              <div class="ws-pause-card">
                <h2>Combat en pause</h2>
                <p>${esc(hero.name)} attend tes ordres.</p>
                <div class="ws-pause-actions">
                  <button type="button" class="ws-primary-btn" id="btn-resume">Reprendre</button>
                  <button type="button" class="ws-chip-btn" id="btn-finish-run">Terminer &amp; voir mon bilan</button>
                  <button type="button" class="ws-chip-btn" id="btn-quit">Quitter vers l'accueil</button>
                </div>
              </div>
            </div>
          </div>

          <div class="ws-touch-pad" id="ws-touch-pad" ${showTouch ? "" : "hidden"}>
            <div class="ws-joy-zone" id="ws-joy-zone" aria-label="Joystick de déplacement">
              <div class="ws-joy-ring" id="ws-joy-ring">
                <div class="ws-joy-knob" id="ws-joy-knob"></div>
              </div>
              <small>Déplacer</small>
            </div>
            <div class="ws-touch-actions">
              <button type="button" class="ws-touch-btn ws-btn-dash" id="ws-btn-dash"><strong>DASH</strong><small>Shift</small></button>
              <button type="button" class="ws-touch-btn ws-btn-super" id="ws-btn-super"><strong>0%</strong><small>Super</small></button>
              <button type="button" class="ws-touch-btn ws-btn-shoot" id="ws-btn-shoot">${svgIcon("crosshair")}<strong>TIRER</strong></button>
            </div>
          </div>
        </div>
      </main>
    `;

    reportLayout();
    bindCommonEvents();
    bindPlayControls();

    const canvas = rootEl.querySelector("#game-canvas");
    renderer = createSurvivorRenderer(canvas, window.__WORD_SURVIVOR_ART__, ornament);
    artworkLoading = true;
    syncPlayDom();

    const openingState = state;
    renderer.preload(state).then(() => {
      if (state !== openingState || screen !== "play") return;
      artworkLoading = false;
      const loadingEl = rootEl.querySelector("#ws-art-loading");
      if (loadingEl) loadingEl.hidden = true;
      renderer?.draw(state, profile.theme, getAimState());
      startLoop();
    });
  }

  function togglePause(force) {
    if (!state || state.phase === "ended" || state.phase === "levelup" || state.phase === "boss-quiz") return;
    const nextPaused = force !== undefined ? Boolean(force) : state.phase === "playing";
    remainder = 0;
    lastTs = performance.now();
    state.phase = nextPaused ? "paused" : "playing";
    syncPlayDom();
  }

  function bindCommonEvents() {
    rootEl.querySelector("#btn-home")?.addEventListener("click", () => {
      playSfx("click");
      leave();
    });
    rootEl.querySelector("#btn-theme")?.addEventListener("click", () => {
      playSfx("click");
      profile.theme = profile.theme === "dark" ? "light" : "dark";
      saveProfile(profile);
      applyTheme();
      if (screen === "lobby") renderLobby();
      else if (screen === "summary") renderSummary();
      else if (screen === "play") {
        const btn = rootEl.querySelector("#btn-theme");
        if (btn)
          btn.innerHTML = `${svgIcon(profile.theme === "dark" ? "sun" : "moon")}<span class="ws-hide-xs">${profile.theme === "dark" ? "Clair" : "Sombre"}</span>`;
        renderer?.draw(state, profile.theme, getAimState());
      }
    });
    rootEl.querySelector("#btn-mute")?.addEventListener("click", () => {
      const next = setMuted(!isMuted());
      if (!next) playSfx("click");
      const btn = rootEl.querySelector("#btn-mute");
      if (btn) {
        btn.setAttribute("aria-label", next ? "Activer le son" : "Couper le son");
        btn.setAttribute("aria-pressed", String(!next));
        btn.innerHTML = svgIcon(next ? "sound-off" : "sound-on") + (screen === "lobby" ? "" : `<span class="ws-hide-xs">${next ? "Muet" : "Son"}</span>`);
      }
    });
    rootEl.querySelector("#btn-pause")?.addEventListener("click", () => {
      playSfx("click");
      togglePause();
    });
    rootEl.querySelector("#btn-touch-toggle")?.addEventListener("click", () => {
      playSfx("click");
      profile.touchPadForced = !isTouchMode();
      saveProfile(profile);
      const pad = rootEl.querySelector("#ws-touch-pad");
      if (pad) pad.hidden = !profile.touchPadForced;
    });
  }

  function bindPlayControls() {
    rootEl.querySelector("#btn-resume")?.addEventListener("click", () => {
      playSfx("click");
      togglePause(false);
    });
    rootEl.querySelector("#btn-finish-run")?.addEventListener("click", () => {
      playSfx("click");
      if (state) {
        recorder.action(SURGE_OP.end);
        flushEvents();
        syncPlayDom();
      }
    });
    rootEl.querySelector("#btn-quit")?.addEventListener("click", () => {
      playSfx("click");
      leave();
    });

    // Canvas mouse & mobile touch tap-on-word/drone shooting + right-click Super!
    const canvas = rootEl.querySelector("#game-canvas");
    if (canvas) {
      const pointerToWorld = (ev) => {
        const rect = canvas.getBoundingClientRect();
        const vw = state?.viewW || VIEW_W;
        const vh = state?.viewH || VIEW_H;
        const vx = ((ev.clientX - rect.left) / rect.width) * vw;
        const vy = ((ev.clientY - rect.top) / rect.height) * vh;
        const displayed = renderer?.getDisplayedState() || state;
        return { wx: vx + (displayed?.cameraX || 0), wy: vy + (displayed?.cameraY || 0) };
      };
      const updateMouseWorld = (ev) => {
        if (!state) return;
        const { wx, wy } = pointerToWorld(ev);
        mouseState.worldX = wx;
        mouseState.worldY = wy;
        mouseState.active = true;
        mouseState.lastActiveAt = performance.now();
      };
      canvas.addEventListener("pointermove", (ev) => {
        if (ev.pointerType === "mouse") updateMouseWorld(ev);
      });
      canvas.addEventListener("pointerdown", (ev) => {
        if (!state || state.phase !== "playing" || artworkLoading) return;
        if (ev.button === 2) {
          ev.preventDefault();
          recorder.action(SURGE_OP.super);
          flushEvents();
          return;
        }
        const { wx, wy } = pointerToWorld(ev);
        // If user taps/clicks directly on a word pill or drone, lock & fire straight at its center!
        const displayed = renderer?.getDisplayedState() || state;
        const picked = findEnemyAtWorldPoint(displayed, wx, wy);
        const tappedEnemy = picked && state.enemies.find(enemy => enemy.id === picked.id);
        const aimAngle = tappedEnemy
          ? Math.atan2(tappedEnemy.y - state.player.y, tappedEnemy.x - state.player.x)
          : Math.atan2(wy - state.player.y, wx - state.player.x);



        if (ev.pointerType === "mouse" && ev.button === 0) {
          mouseState.worldX = tappedEnemy ? tappedEnemy.x : wx;
          mouseState.worldY = tappedEnemy ? tappedEnemy.y : wy;
          mouseState.active = true;
          mouseState.lastActiveAt = performance.now();
          mouseState.down = true;
          recorder.action(SURGE_OP.fire, surgeAngle(aimAngle), tappedEnemy?.id || 0);
          flushEvents();
        } else if (ev.pointerType !== "mouse") {
          // Mobile / Tablet: direct tap-to-shoot on any word in the arena!
          ev.preventDefault();
          recorder.action(SURGE_OP.fire, surgeAngle(aimAngle), tappedEnemy?.id || 0);
          flushEvents();
        }
      });
      canvas.addEventListener("contextmenu", (ev) => ev.preventDefault());
    }

    // Virtual Joystick
    const joyZone = rootEl.querySelector("#ws-joy-zone");
    const joyRing = rootEl.querySelector("#ws-joy-ring");
    const joyKnob = rootEl.querySelector("#ws-joy-knob");
    if (joyZone && joyRing && joyKnob) {
      const updateJoy = (clientX, clientY) => {
        const rect = joyRing.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = rect.width * 0.42;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joyVec.x = dx / maxR;
        joyVec.y = dy / maxR;
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      };
      const resetJoy = () => {
        joyVec.x = 0;
        joyVec.y = 0;
        joyVec.pointerId = null;
        joyKnob.style.transform = "translate(0px, 0px)";
      };
      joyZone.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        joyVec.pointerId = ev.pointerId;
        joyZone.setPointerCapture?.(ev.pointerId);
        updateJoy(ev.clientX, ev.clientY);
      });
      joyZone.addEventListener("pointermove", (ev) => {
        if (joyVec.pointerId !== ev.pointerId) return;
        updateJoy(ev.clientX, ev.clientY);
      });
      joyZone.addEventListener("pointerup", resetJoy);
      joyZone.addEventListener("pointercancel", resetJoy);
    }

    // Touch Dash & Super buttons
    rootEl.querySelector("#ws-btn-dash")?.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      if (state) {
        recorder.action(SURGE_OP.dash);
        flushEvents();
      }
    });
    rootEl.querySelector("#ws-btn-super")?.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      if (state) {
        recorder.action(SURGE_OP.super);
        flushEvents();
      }
    });

    // Twin-stick Brawl Stars Shoot button: tap = auto-aim, drag = manual aim!
    const shootBtn = rootEl.querySelector("#ws-btn-shoot");
    if (shootBtn) {
      shootBtn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        touchShoot.active = true;
        touchShoot.pointerId = ev.pointerId;
        touchShoot.startX = ev.clientX;
        touchShoot.startY = ev.clientY;
        touchShoot.aimAngle = null;
        shootBtn.setPointerCapture?.(ev.pointerId);
        if (state && state.phase === "playing") {
          recorder.action(SURGE_OP.fire, 255, 0);
          flushEvents();
        }
      });
      shootBtn.addEventListener("pointermove", (ev) => {
        if (touchShoot.pointerId !== ev.pointerId) return;
        const dx = ev.clientX - touchShoot.startX;
        const dy = ev.clientY - touchShoot.startY;
        if (Math.hypot(dx, dy) > 10) {
          touchShoot.aimAngle = Math.atan2(dy, dx);
        }
      });
      const stopShoot = () => {
        touchShoot.active = false;
        touchShoot.pointerId = null;
        touchShoot.aimAngle = null;
      };
      shootBtn.addEventListener("pointerup", stopShoot);
      shootBtn.addEventListener("pointercancel", stopShoot);
    }
  }

  function getAimState() {
    if (!state) return null;
    if (touchShoot.active && touchShoot.aimAngle !== null) {
      return { active: true, angle: touchShoot.aimAngle };
    }
    const recentlyMovedMouse = mouseState.active && performance.now() - mouseState.lastActiveAt < 2500;
    if (mouseState.down || recentlyMovedMouse) {
      return {
        active: true,
        angle: Math.atan2(mouseState.worldY - state.player.y, mouseState.worldX - state.player.x),
      };
    }
    return { active: false, angle: null };
  }

  function readInput() {
    let moveX = joyVec.x;
    let moveY = joyVec.y;
    if (keysDown.has("left")) moveX -= 1;
    if (keysDown.has("right")) moveX += 1;
    if (keysDown.has("up")) moveY -= 1;
    if (keysDown.has("down")) moveY += 1;

    const aim = getAimState();
    const firing = mouseState.down || touchShoot.active || keysDown.has("fire");
    return {
      moveX,
      moveY,
      aimAngle: aim?.active ? aim.angle : null,
      firing,
    };
  }

  function startLoop() {
    stopLoop();
    lastTs = performance.now();
    const tick = (now) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      if (screen === "play" && state) {
        try {
          let advanced = false;
          const wasPlaying = state.phase === "playing";
          if (wasPlaying && !artworkLoading) {
            remainder += Math.min(0.1, dt);
            const controls = readInput();
            while (remainder >= 1 / SURGE_HZ && state.phase === "playing") {
              renderer.capture(state);
              recorder.step(controls);
              advanced = true;
              remainder -= 1 / SURGE_HZ;
            }
            if (state.phase !== "playing") remainder = 0;
            flushEvents();
          }
          if (screen === "play" && state) {
            if (advanced || state.phase !== syncedPhase) syncPlayDom();
            if (screen === "play" && (wasPlaying || renderer.needsResize())) {
              const alpha = state.phase === "playing" ? remainder * SURGE_HZ : 1;
              renderer.draw(state, profile.theme, getAimState(), alpha);
            }
          }
        } catch (err) {
          console.error(err);
        }
        if (screen === "play" && state && state.phase !== "ended") {
          rafId = requestAnimationFrame(tick);
        }
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function mapKeyDir(e) {
    const code = e.code || "";
    const k = (e.key || "").toLowerCase();
    if (code === "ArrowUp" || code === "KeyW" || k === "z" || k === "w") return "up";
    if (code === "ArrowDown" || code === "KeyS" || k === "s") return "down";
    if (code === "ArrowLeft" || code === "KeyA" || k === "q" || k === "a") return "left";
    if (code === "ArrowRight" || code === "KeyD" || k === "d") return "right";
    return null;
  }

  window.addEventListener("keydown", (e) => {
    if (screen !== "play" || !state || artworkLoading) return;

    if (state.phase === "boss-quiz") {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e.preventDefault();
        recorder.action(SURGE_OP.boss, Number(e.key) - 1);
        flushEvents();
        syncPlayDom();
      }
      return;
    }

    if (state.phase === "levelup") {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e.preventDefault();
        if (recorder.action(SURGE_OP.upgrade, Number(e.key) - 1)) {
          playSfx("click");
          flushEvents();
          syncPlayDom();
        }
      }
      return;
    }

    if ((e.code === "Space" || e.code === "Enter") && e.target instanceof Element &&
        e.target.closest("button, a, input, select, summary")) {
      return;
    }

    const dir = mapKeyDir(e);
    if (dir) {
      e.preventDefault();
      keysDown.add(dir);
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      keysDown.add("fire");
      recorder.action(SURGE_OP.fire, 255, 0);
      flushEvents();
      return;
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      e.preventDefault();
      recorder.action(SURGE_OP.dash);
      flushEvents();
      return;
    }
    if (e.code === "KeyE") {
      e.preventDefault();
      recorder.action(SURGE_OP.super);
      flushEvents();
      return;
    }
    if (e.code === "Escape" || e.code === "KeyP") {
      e.preventDefault();
      togglePause();
    }
  });

  window.addEventListener("keyup", (e) => {
    const dir = mapKeyDir(e);
    if (dir) keysDown.delete(dir);
    if (e.code === "Space") keysDown.delete("fire");
  });

  window.addEventListener("resize", () => {
    if (state && screen === "play") {
      if (state.isCompact !== isCompactViewport()) {
        recorder.action(SURGE_OP.resize, Number(isCompactViewport()));
        renderer?.draw(state, profile.theme, getAimState());
      }
    }
  });

  window.addEventListener("pointerup", (ev) => {
    if (ev.pointerType === "mouse") mouseState.down = false;
  });

  window.addEventListener("blur", () => {
    keysDown.clear();
    mouseState.down = false;
  });

  if (!embedded) window.__WORD_SURVIVOR_DEBUG__ = {
    getProfile: () => profile,
    getState: () => state,
    getScreen: () => screen,
    startRun: (opts = {}) => {
      startGame(opts);
      return state;
    },
    step: (dt, input) => {
      if (!state) return null;
      stepGame(state, dt, input);
      flushEvents();
      if (screen === "play") {
        syncPlayDom();
        if (screen === "play") renderer?.draw(state, profile.theme, getAimState());
      }
      return state;
    },
    fire: (angle) => (state ? fireWeapon(state, angle) : false),
    dash: () => (state ? triggerDash(state) : false),
    superAttack: () => (state ? triggerSuper(state) : false),
    chooseUpgrade: (idx) => {
      if (!state) return false;
      const ok = chooseUpgrade(state, idx);
      flushEvents();
      syncPlayDom();
      return ok;
    },
    triggerBossQuiz: () => {
      if (!state) return false;
      const ok = triggerBossChallenge(state);
      flushEvents();
      syncPlayDom();
      return ok;
    },
    answerBoss: (idx) => {
      if (!state) return null;
      const res = answerBossQuestion(state, idx);
      flushEvents();
      syncPlayDom();
      return res;
    },
    endRun: () => {
      if (!state) return;
      endEndlessRun(state);
      flushEvents();
      syncPlayDom();
    },
  };

  if (embedded) {
    new ResizeObserver(reportLayout).observe(rootEl);
    window.addEventListener("message", event => {
      const m = event.data;
      if (event.origin !== location.origin || event.source !== window.parent || m?.channel !== channel) return;
      if (m.type === "configure" && ["classroom", "guest", "account"].includes(m.mode)) {
        const scope = m.mode === "classroom" ? null : PROFILE_KEY + ":" + String(m.storageScope);
        const first = !site || storageKey !== scope || site.mode !== m.mode;
        const oldOrnament = ornament;
        site = { mode: m.mode };
        const equipped = m.equippedOrnamentId;
        ornament = m.mode === "account" && typeof equipped === "string" && /^[a-z0-9-]+$/.test(equipped) &&
          Array.isArray(m.ownedOrnaments) && m.ownedOrnaments.includes(equipped) ? equipped : null;
        if (first) {
          storageKey = scope;
          profile = loadProfile();
          let saved = false;
          try { saved = Boolean(scope && localStorage.getItem(scope)); } catch {}
          if (!saved && Object.hasOwn(HEROES_BY_ID, m.equippedHero)) profile.heroId = m.equippedHero;
          Object.assign(profile, parseUrlConfig());
          renderLobby();
        } else if (oldOrnament !== ornament && screen === "lobby") renderLobby();
        post("configured");
        reportLayout();
        return;
      }
      if (m.type === "return-to-setup" && site?.mode !== "classroom") { leave(); return; }
      if (!runId || m.runId !== runId) return;
      if (pending && ["started", "start-failed"].includes(m.type)) {
        const cfg = pending.cfg;
        clearTimeout(pending.timer);
        pending = null;
        if (m.type === "started" && Number.isSafeInteger(m.seed)) openGame({ ...cfg, seed: m.seed });
        else { runId = null; startError = m.error || "La partie n’a pas pu démarrer."; renderLobby(); }
      } else if (m.type === "receipt" && screen === "summary") { receipt = m; renderSummary(); }
    });
    post("ready");
  }
  renderLobby();
}

const rootEl = document.getElementById("word-survivor-root");
if (rootEl) mountApp(rootEl);
