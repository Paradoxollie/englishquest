/**
 * Main UI controller & 60 FPS loop for Brewmaster: The Quest Kitchen & Lab.
 * - Single continuous A1 -> B2+ Overcooked progression (no 12-level clutter, zero global timer)
 * - Strict zero-layout-shift play layout (fixed-height order bar + floating in-canvas banners)
 * - Coherent French UI / 100% English in-game commands + clickable instant French word glosses
 */

import { isMuted, playSfx, setMuted } from "./audio.mjs";
import { getChefRank, getStartStageIdxForCefr, LAB_STAGES } from "./campaigns.mjs";
import { BREWMASTER_STARTERS, HEROES, HEROES_BY_ID } from "./characters.mjs";
import { CLICKABLE_GLOSSARY, getLexiconCount, KITCHEN_ITEMS, PREP_VERBS, TASTE_CONCEPTS } from "./content-cafe.mjs";
import { ALCHEMY_TABLES, ALL_ALCHEMY_RECIPES, formatLabFormula } from "./content-lab.mjs";
import {
  CEFR_OPTIONS,
  createGameState,
  CUSTOMER_SLOTS,
  FADE_OUT_THRESHOLD,
  formatTrayLabel,
  getNearestInteractTarget,
  getShiftGrade,
  getStationsForState,
  interactAtTarget,
  interactByStationId,
  isStationLabelHidden,
  serveCustomerSlot,
  stepGame,
  triggerDash,
} from "./engine.mjs";
import { createBrewRenderer } from "./renderer.mjs";
import {
  applyBrewmasterCommand, brewmasterDuration, brewmasterSessionSeed, BREWMASTER_COMMAND, BREWMASTER_INPUT_SCALE,
  BREWMASTER_MAX_EVENTS, BREWMASTER_MAX_TICKS, BREWMASTER_TICK,
} from "./replay.mjs";

const PROFILE_KEY = "eq-brewmaster-profile-v4";
const BREWMASTER_SITE_CHANNEL = "englishquest-brewmaster-v1";
const TOTAL_KITCHEN_WORDS = getLexiconCount();

const GLOSS_KEYS = Object.keys(CLICKABLE_GLOSSARY).sort((a, b) => b.length - a.length);
const GLOSS_REGEX = new RegExp(
  `\\b(${GLOSS_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`,
  "gi"
);

function loadProfile(storageKey) {
  const fallback = {
    theme: "light",
    heroId: "maya",
    mode: "cafe",
    cefr: "A1",
    bestScoreByMode: {},
    bestPalierByMode: {},
    masteredWords: [],
    wordHits: {},
    discoveredPotions: [],
    missedRecipes: [],
    touchPadForced: null,
  };
  if (!storageKey) return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      bestScoreByMode: parsed.bestScoreByMode && typeof parsed.bestScoreByMode === "object" ? parsed.bestScoreByMode : {},
      bestPalierByMode: parsed.bestPalierByMode && typeof parsed.bestPalierByMode === "object" ? parsed.bestPalierByMode : {},
      masteredWords: Array.isArray(parsed.masteredWords) ? parsed.masteredWords : [],
      wordHits: parsed.wordHits && typeof parsed.wordHits === "object" ? parsed.wordHits : {},
      discoveredPotions: Array.isArray(parsed.discoveredPotions) ? parsed.discoveredPotions : [],
      missedRecipes: Array.isArray(parsed.missedRecipes) ? parsed.missedRecipes : [],
    };
  } catch {
    return fallback;
  }
}

function saveProfile(profile, storageKey) {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {}
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderGlossableText(text) {
  const s = String(text ?? "");
  let out = "";
  let last = 0;
  GLOSS_REGEX.lastIndex = 0;
  let m;
  while ((m = GLOSS_REGEX.exec(s)) !== null) {
    if (m.index > last) out += esc(s.slice(last, m.index));
    const matched = m[0];
    const def = CLICKABLE_GLOSSARY[matched.toLowerCase()];
    if (def) {
      out += `<button type="button" class="bm-gloss-word" data-gword="${esc(matched)}" data-gdef="${esc(def)}">${esc(matched)}</button>`;
    } else {
      out += esc(matched);
    }
    last = m.index + matched.length;
  }
  if (last < s.length) out += esc(s.slice(last));
  return out;
}

function artUrl(key) {
  const map = window.__BREWMASTER_ART__ || {};
  return map[key] || "";
}

function lexiconArt(key) {
  const src = artUrl(key);
  return src ? `<img class="bm-recipe-art" src="${esc(src)}" alt="" width="45" height="45" loading="lazy" decoding="async" />` : "";
}

function svgIcon(kind, filled = false) {
  switch (kind) {
    case "heart":
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="${filled ? "#e11d48" : "none"}" stroke="${filled ? "#9f1239" : "currentColor"}" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.3 5c2.1 0 3.6 1.15 4.7 2.5C12.1 6.15 13.6 5 15.7 5c3.9 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/></svg>`;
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
    default:
      return "";
  }
}

function renderHeartsInline(lives, max = 3) {
  let out = "";
  for (let i = 1; i <= max; i++) out += svgIcon("heart", i <= lives);
  return `<span class="bm-heart-row" aria-label="${lives} cœurs sur ${max}">${out}</span>`;
}

function mountApp(rootEl) {
  const embedded = window.parent !== window && new URLSearchParams(location.search).get("embed") === "1";
  let profileKey = embedded ? null : PROFILE_KEY;
  let profile = loadProfile(profileKey);
  let site = null;
  let opening = null;
  let liveRun = null;
  let receipt = null;
  let launchError = "";
  let ticks = 0;
  let controls = { x: 0, y: 0 };
  let screen = "lobby"; // lobby | play | summary
  let state = null;
  let renderer = null;
  let artworkLoading = false;
  let rafId = 0;
  let lastTs = 0;
  let grimoireOpen = false;
  let grimoireTab = "cooking";

  const keysDown = new Set();
  const joy = { active: false, pointerId: null, dx: 0, dy: 0, baseX: 0, baseY: 0 };

  function applyTheme() {
    if (embedded) {
      profile.theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      return;
    }
    document.documentElement.setAttribute("data-theme", profile.theme === "dark" ? "dark" : "light");
  }
  applyTheme();

  function postGame(type, fields = {}) {
    if (embedded) window.parent.postMessage({ channel: BREWMASTER_SITE_CHANNEL, type, ...fields }, location.origin);
  }

  function playableHeroes() {
    const ids = embedded ? site?.heroIds ?? [] : BREWMASTER_STARTERS;
    return HEROES.filter(({ id }) => ids.includes(id));
  }

  function selectedHero(heroes = playableHeroes()) {
    return heroes.find(({ id }) => id === profile.heroId) ?? heroes[0];
  }

  function launchStatus() {
    const pending = embedded && (!site || opening);
    return pending ? "Ouverture de l’atelier…" : launchError;
  }

  function syncLaunchStatus() {
    const status = rootEl.querySelector("#bm-site-status");
    const text = launchStatus();
    if (status) {
      status.textContent = text;
      status.hidden = !text;
    }
    const canStart = Boolean(selectedHero()) && !opening;
    for (const button of rootEl.querySelectorAll("[data-start]")) button.disabled = !canStart;
  }

  function leaveSiteRun() {
    if (opening) {
      window.clearTimeout(opening.timer);
      postGame("abandon", { runId: opening.id });
      opening = null;
    }
    if (liveRun && screen === "play") postGame("abandon", { runId: liveRun.id });
    liveRun = null;
    launchError = "";
  }

  function returnToSetup() {
    playSfx("click");
    stopLoop();
    leaveSiteRun();
    screen = "lobby";
    renderLobby();
    rootEl.querySelector("[data-start]")?.focus();
  }

  function isTouchEnvironment() {
    if (profile.touchPadForced !== null) return profile.touchPadForced;
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    return window.innerWidth <= 860 || coarse;
  }

  function renderHeader(inPlay = false) {
    const dark = profile.theme === "dark";
    const muted = isMuted();
    const pauseLabel = state?.phase === "paused" ? "Reprendre" : "Pause";
    return `
      <header class="bm-mast">
        <div class="bm-brand">
          <button type="button" class="bm-logo-btn" id="btn-home" title="Retour au menu">
            <span class="bm-badge-mark">EQ</span>
            <span class="bm-brand-text">
              <strong class="bm-wordmark">${screen === "lobby" ? "English Quest" : "Brewmaster"}</strong>
              ${screen === "lobby" ? "" : '<span class="bm-edition">The Quest Café &amp; Lab</span>'}
            </span>
          </button>
        </div>
        <nav class="bm-nav" aria-label="Outils du jeu">
          ${inPlay ? `
            <button type="button" class="bm-chip-btn" id="btn-toggle-pad" title="Afficher ou masquer le pad tactile">
              ${svgIcon("gamepad")}
              <span class="bm-hide-xs">Pad</span>
            </button>
            <button type="button" class="bm-chip-btn" id="btn-pause" aria-label="${pauseLabel}" aria-controls="bm-pause-overlay">
              ${svgIcon("pause")}
              <span class="bm-hide-xs">${pauseLabel}</span>
            </button>
          ` : ""}
          <button type="button" class="bm-chip-btn" id="btn-grimoire" aria-label="Lexique et grimoire">
            <img class="bm-nav-art" src="${esc(artUrl("prop-book"))}" alt="" width="22" height="18" />
            <span>Lexique</span>
          </button>
          ${embedded ? "" : `<button type="button" class="bm-chip-btn" id="btn-theme" aria-label="Changer de thème">
            ${svgIcon(dark ? "sun" : "moon")}
            <span class="bm-hide-xs">${dark ? "Clair" : "Sombre"}</span>
          </button>`}
          <button type="button" class="bm-chip-btn" id="btn-mute" aria-label="Activer ou couper le son">
            ${svgIcon(muted ? "sound-off" : "sound-on")}
            <span class="bm-hide-xs">${muted ? "Muet" : "Son"}</span>
          </button>
        </nav>
      </header>
    `;
  }

  function renderLobby() {
    const heroList = playableHeroes();
    const activeHero = selectedHero(heroList);
    const activeLevel = CEFR_OPTIONS.find((level) => level.id === profile.cefr) || CEFR_OPTIONS[0];
    const alchemy = profile.mode === "lab";
    const chefRank = getChefRank(profile.masteredWords.length);
    const bestScore = profile.bestScoreByMode[profile.mode] || 0;
    const bestPalier = profile.bestPalierByMode[profile.mode] || 0;
    const memorizedCount = Object.values(profile.wordHits).filter((n) => n >= FADE_OUT_THRESHOLD).length;
    const rulesOpen = rootEl.querySelector(".bm-rules")?.open;
    const goal = "Déchiffre les commandes en anglais, cours d’un poste à l’autre et sers tes clients.";
    const rulesContent = `
        <p>${alchemy
          ? "Lis l’indice en anglais, prends les bons éléments et mélange-les au chaudron. Apporte la potion au client."
          : "Lis le ticket, récupère les ingrédients et prépare le plat demandé. Clique sur un mot du ticket pour le traduire. Après deux réussites, l’image seule te sert d’indice au poste."}</p>
        <div class="bm-controls-pills">
          <span><strong>ZQSD / Flèches</strong> se déplacer</span>
          <span><strong>Espace / Maj</strong> accélérer</span>
          <span><strong>E / Entrée / Clic</strong> prendre, préparer, servir</span>
          <span><strong>Tactile</strong> joystick et boutons à l’écran</span>
        </div>`;
    const rules = embedded ? `
      <dialog id="bm-launch-rules" class="launch-dialog" aria-labelledby="bm-launch-rules-title">
        <header class="launch-dialog-head">
          <h2 id="bm-launch-rules-title">Règles du jeu</h2>
          <form method="dialog"><button type="submit" class="launch-action" autofocus>Fermer</button></form>
        </header>
        <div class="launch-dialog-body">${rulesContent}</div>
      </dialog>` : `
      <details class="bm-rules" ${rulesOpen ? "open" : ""}>
        <summary>Comment jouer</summary>
        ${rulesContent}
      </details>`;
    const launchStatus = `<p class="bm-site-status" id="bm-site-status" role="status" hidden></p>`;

    const workshops = `
      <div class="bm-pillar-row" role="group" aria-labelledby="bm-workshop-title">
        <button type="button" class="bm-mode-btn ${!alchemy ? "is-active" : ""}" data-mode="cafe" aria-pressed="${!alchemy}">
          <img class="bm-mode-art" src="${esc(artUrl("bg-quays"))}" alt="" />
          <span class="bm-mode-body">
            ${embedded ? "" : `<img src="${esc(artUrl("item-tea"))}" alt="" />`}
            <span><strong>Cuisine des héros</strong><small>Prépare les commandes</small></span>
          </span>
        </button>
        <button type="button" class="bm-mode-btn ${alchemy ? "is-active" : ""}" data-mode="lab" aria-pressed="${alchemy}">
          <img class="bm-mode-art" src="${esc(artUrl("bg-lab"))}" alt="" />
          <span class="bm-mode-body">
            ${embedded ? "" : `<img src="${esc(artUrl("item-potion-ready"))}" alt="" />`}
            <span><strong>Alambic des potions</strong><small>Assemble les formules</small></span>
          </span>
        </button>
      </div>`;
    const levelPicker = `
      <div class="bm-start-level">
        ${embedded ? `<div class="launch-level-heading">
          <h3 id="bm-level-title">Choisis ton niveau d’anglais</h3>
          <span class="launch-selection">Palier ${getStartStageIdxForCefr(profile.mode, activeLevel.id) + 1}</span>
        </div>` : `<h3 id="bm-level-title">Niveau de départ</h3>`}
        <div class="bm-pill-group" role="group" aria-labelledby="bm-level-title">
          ${CEFR_OPTIONS.map((c) => `
            <button type="button" class="bm-pill ${activeLevel.id === c.id ? "is-active" : ""}" data-cefr="${esc(c.id)}" title="Démarrer au palier ${getStartStageIdxForCefr(profile.mode, c.id) + 1}" aria-pressed="${activeLevel.id === c.id}">
              ${esc(c.label)}
            </button>
          `).join("")}
        </div>
      </div>`;
    const workshopDescription = `
      <p class="bm-level-desc">
        ${alchemy
          ? "Combine des mots, des verbes et des affixes pour préparer tes potions."
          : "Seize paliers, du café du QG à la haute cuisine. À chaque palier, de nouveaux mots et gestes."}
      </p>`;
    const cast = `
      <section class="bm-card" aria-labelledby="bm-cast-title">
        <div class="bm-card-head"><h2 id="bm-cast-title">Personnage</h2></div>
        ${activeHero ? `<div class="bm-cast">
          <figure class="bm-hero-spotlight">
            <div class="bm-hero-plinth">
              <img class="bm-hero-preview" src="${esc(artUrl("hero-" + activeHero.id))}" alt="" />
            </div>
            <figcaption class="bm-spotlight-tag">
              <strong>${esc(activeHero.name)}</strong><small>${esc(activeHero.roleFr)}</small>
            </figcaption>
          </figure>
          <div id="bm-hero-grid" class="bm-hero-grid" role="group" aria-labelledby="bm-cast-title">
            ${heroList.map((h) => `
              <button type="button" class="bm-hero-tile ${activeHero.id === h.id ? "is-active" : ""}" data-hero="${esc(h.id)}" aria-pressed="${activeHero.id === h.id}" title="${esc(h.roleFr)}">
                <img src="${esc(artUrl("hero-" + h.id))}" alt="" />
                <strong>${esc(h.name)}</strong>
              </button>
            `).join("")}
          </div>
        </div>` : `<p role="status">${!site ? "Chargement de ta collection…" : "Aucun personnage disponible."}</p>`}
      </section>`;

    rootEl.innerHTML = `
      <div class="bm-shell bm-shell-lobby">
        ${renderHeader(false)}
        <main class="bm-lobby">
          ${embedded ? `<section class="launch-panel launch-layout" id="bm-setup" aria-labelledby="bm-goal">
            <div class="launch-brief">
              <div class="launch-intro"><h2 id="bm-goal">But du jeu</h2><p>${goal}</p></div>
              <section class="launch-settings" aria-labelledby="bm-workshop-title">
                <h3 id="bm-workshop-title" class="launch-label">Choisis ton atelier</h3>
                ${workshops}
                ${workshopDescription}
              </section>
              <div class="launch-tools">
                <button type="button" class="launch-action" id="bm-rules-open" aria-haspopup="dialog" aria-controls="bm-launch-rules">Règles du jeu</button>
              </div>
            </div>
            <section class="launch-ready" aria-label="Ta partie">
              <h2>Ta partie</h2>
              ${levelPicker}
              ${cast}
              <button type="button" class="launch-play" id="btn-start" data-start>Jouer</button>
              ${launchStatus}
            </section>
            ${rules}
          </section>` : `<section class="bm-hero-panel" aria-labelledby="bm-title">
            <div class="bm-hero-copy">
              <p class="bm-hero-subtitle">The Quest Café &amp; Lab</p>
              <h1 id="bm-title">Brewmaster</h1>
              <p class="bm-lead">${goal}</p>
              <div class="bm-hero-actions">
                <button type="button" class="bm-primary-btn" id="btn-start" data-start>
                  ${svgIcon("play")} <span>Jouer · ${esc(activeLevel.label)}</span>
                </button>
              </div>
              ${launchStatus}
            </div>
            <div class="bm-hero-art-card">
              <img class="bm-cover-bg" src="${esc(artUrl("cover"))}" alt="Maya, Sam et Ollie au comptoir du café du port" fetchpriority="high" />
            </div>
          </section>
          <div class="bm-config-grid" id="bm-setup">
            <section class="bm-card" aria-labelledby="bm-workshop-title">
              <h2 id="bm-workshop-title">Atelier</h2>
              ${workshops}
              <div class="bm-sub-row">${levelPicker}${workshopDescription}</div>
            </section>
            ${cast}
          </div>
          <div class="bm-lobby-bottom">
            ${rules}
            <button type="button" class="bm-primary-btn" id="btn-start-config" data-start>
              ${svgIcon("play")} <span>Jouer avec ${esc(activeHero?.name)}</span>
            </button>
          </div>`}

          ${profile.masteredWords.length || memorizedCount || bestScore > 0 ? `
            <section class="bm-career-strip" aria-label="Progression">
              <div class="bm-career-pill"><strong>${esc(chefRank.title)}</strong></div>
              <div class="bm-career-pill"><strong>${profile.masteredWords.length} / ${TOTAL_KITCHEN_WORDS}</strong> mots pratiqués</div>
              <div class="bm-career-pill"><strong>${memorizedCount}</strong> postes en image seule</div>
              ${bestScore > 0 ? `<div class="bm-career-pill">Record <strong>${bestScore} pts</strong> · Palier ${bestPalier}</div>` : ""}
            </section>
          ` : ""}
        </main>
      </div>
      ${renderGrimoireModal()}
    `;

    bindCommonEvents();
    rootEl.querySelector("#bm-rules-open")?.addEventListener("click", () => rootEl.querySelector("#bm-launch-rules").showModal());
    syncLaunchStatus();
    for (const [attribute, property] of [["data-mode", "mode"], ["data-cefr", "cefr"], ["data-hero", "heroId"]]) {
      for (const button of rootEl.querySelectorAll(`[${attribute}]`)) {
        button.addEventListener("click", () => {
          playSfx("click");
          const value = button.getAttribute(attribute);
          profile[property] = value;
          saveProfile(profile, profileKey);
          renderLobby();
          rootEl.querySelector(`[${attribute}="${value}"]`)?.focus({ preventScroll: true });
        });
      }
    }
    for (const button of rootEl.querySelectorAll("[data-start]")) {
      button.addEventListener("click", () => {
        playSfx("click");
        startShift();
      });
    }
  }

  function startShift(overrideOpts = null) {
    if (embedded && (!site || opening)) return;
    if (overrideOpts) {
      Object.assign(profile, overrideOpts);
    }
    const hero = selectedHero();
    if (!hero) return;
    profile.heroId = hero.id;
    saveProfile(profile, profileKey);
    const selection = {
      mode: profile.mode === "lab" ? "lab" : "cafe",
      cefr: CEFR_OPTIONS.find(({ id }) => id === profile.cefr)?.id ?? "A1",
      heroId: hero.id,
    };
    if (!embedded) {
      openShift(selection, Date.now());
      return;
    }

    leaveSiteRun();
    const id = crypto.randomUUID();
    opening = { id, selection, timer: window.setTimeout(() => {
      if (opening?.id !== id) return;
      postGame("abandon", { runId: id });
      opening = null;
      launchError = "L’atelier tarde à s’ouvrir. Tu peux réessayer.";
      syncLaunchStatus();
    }, 16000) };
    postGame("begin", { runId: id, ...selection });
    syncLaunchStatus();
  }

  function openShift(selection, seed) {
    stopLoop();
    ticks = 0;
    controls = { x: 0, y: 0 };
    receipt = null;
    state = createGameState({
      ...selection,
      masteredWords: profile.masteredWords,
      wordHits: profile.wordHits,
      discoveredPotions: profile.discoveredPotions,
      missedRecipes: site?.mode === "account" ? [] : profile.missedRecipes,
      seed,
    });
    screen = "play";
    artworkLoading = true;
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    keysDown.clear();
    lastOrderSignature = "";
    lastBannerSignature = "";
    lastLivesSignature = "";
    renderPlayShell();
    window.scrollTo(0, 0);
    showShiftWhenReady(state, renderer);
  }

  async function showShiftWhenReady(shift, shiftRenderer) {
    let timer;
    await Promise.race([
      shiftRenderer.preload(shift),
      new Promise((resolve) => { timer = window.setTimeout(resolve, 2200); }),
    ]);
    window.clearTimeout(timer);
    if (screen !== "play" || state !== shift || renderer !== shiftRenderer) return;
    artworkLoading = false;
    rootEl.querySelector("#bm-art-loading").hidden = true;
    startLoop();
  }

  function renderPlayShell() {
    const showPad = isTouchEnvironment();
    const title = state.mode === "lab" ? "L'Alambic des Potions" : "Le Comptoir des Héros";

    rootEl.innerHTML = `
      <div class="bm-shell bm-shell-play">
        ${renderHeader(true)}
        <section class="bm-hud" aria-label="Tableau de bord">
          <div class="bm-hud-item">
            <span class="bm-hud-lbl">Palier / Objectif</span>
            <strong class="bm-hud-val" id="hud-goal">P1 · 0/4</strong>
          </div>
          <div class="bm-hud-item">
            <span class="bm-hud-lbl">Réputation</span>
            <strong class="bm-hud-val" id="hud-lives"></strong>
          </div>
          <div class="bm-hud-item">
            <span class="bm-hud-lbl">Score &amp; Série</span>
            <strong class="bm-hud-val" id="hud-score">0</strong>
          </div>
          <div class="bm-hud-item bm-hud-held">
            <span class="bm-hud-lbl">En main</span>
            <strong class="bm-hud-val" id="hud-held">Plateau vide</strong>
          </div>
        </section>

        <!-- STRICT FIXED-HEIGHT ORDER STRIP (Zero vertical canvas bounce!) -->
        <section class="bm-orders-strip" id="bm-orders-strip" aria-live="polite"></section>

        <section class="bm-stage-wrap">
          <div class="bm-canvas-frame">
            <canvas id="game-canvas" aria-label="${esc(title)}"></canvas>
            <div class="bm-art-loading" id="bm-art-loading" role="status">Ouverture de l’atelier…</div>
            <!-- Floating overlay banner INSIDE canvas frame -> ZERO layout shift! -->
            <div class="bm-canvas-toast" id="bm-banner" hidden></div>
            <div class="bm-pause-overlay" id="bm-pause-overlay" hidden>
              <div class="bm-pause-card">
                <h2>Partie en pause</h2>
                <p>${esc(state.activeStage?.titleFr || title)}</p>
                <div class="bm-pause-actions">
                  <button type="button" class="bm-primary-btn" id="btn-resume">Reprendre</button>
                  <button type="button" class="bm-chip-btn" id="btn-restart">Recommencer</button>
                  <button type="button" class="bm-chip-btn" id="btn-end-now">Terminer &amp; voir le bilan</button>
                  <button type="button" class="bm-chip-btn" id="btn-quit">Quitter au menu</button>
                </div>
                <p class="bm-site-status" id="bm-site-status" role="status" hidden></p>
              </div>
            </div>
          </div>

          <div class="bm-touch-pad" id="bm-touch-pad" ${showPad ? "" : "hidden"}>
            <div class="bm-joy-zone" id="bm-joy-zone" aria-label="Joystick virtuel">
              <div class="bm-joy-ring">
                <div class="bm-joy-knob" id="bm-joy-knob"></div>
              </div>
              <span class="bm-joy-hint">BOUGER</span>
            </div>
            <div class="bm-touch-actions">
              <button type="button" class="bm-touch-btn bm-touch-act" id="btn-touch-act">AGIR</button>
              <button type="button" class="bm-touch-btn bm-touch-dash" id="btn-touch-dash">DASH</button>
            </div>
          </div>
        </section>
      </div>
      ${renderGrimoireModal()}
    `;

    const canvas = rootEl.querySelector("#game-canvas");
    renderer = createBrewRenderer(canvas, window.__BREWMASTER_ART__ || {});

    bindCommonEvents();
    bindPlayEvents(canvas);
    syncPlayDom();
  }

  function bindPlayEvents(canvas) {
    rootEl.querySelector("#btn-pause")?.addEventListener("click", () => togglePause());
    rootEl.querySelector("#btn-resume")?.addEventListener("click", () => togglePause(false));
    rootEl.querySelector("#btn-restart")?.addEventListener("click", () => {
      playSfx("click");
      startShift();
    });
    rootEl.querySelector("#btn-end-now")?.addEventListener("click", () => {
      playSfx("click");
      if (state) {
        state.phase = "ended";
        state.outcome = "finished";
        finishShift();
      }
    });
    rootEl.querySelector("#btn-quit")?.addEventListener("click", returnToSetup);
    rootEl.querySelector("#btn-toggle-pad")?.addEventListener("click", () => {
      playSfx("click");
      const current = isTouchEnvironment();
      profile.touchPadForced = !current;
      saveProfile(profile, profileKey);
      const pad = rootEl.querySelector("#bm-touch-pad");
      if (pad) pad.hidden = !profile.touchPadForced;
    });

    // Clickable instant French glossary (with matching ChatGPT illustration!)
    rootEl.querySelector("#bm-orders-strip")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".bm-gloss-word");
      if (!btn || !state) return;
      playSfx("click");
      const low = String(btn.dataset.gword || "").toLowerCase();
      const itemMatch = Object.values(KITCHEN_ITEMS).find((it) => it.id === low || it.label.toLowerCase() === low || it.short.toLowerCase() === low);
      const prepMatch = Object.values(PREP_VERBS).find((pv) => pv.id === low || pv.label.toLowerCase() === low || pv.past.toLowerCase() === low);
      const tasteMatch = TASTE_CONCEPTS[low];
      const iconKey = tasteMatch
        ? `taste-${tasteMatch.id}`
        : itemMatch
          ? `item-${itemMatch.id}`
          : prepMatch
            ? (artUrl(`action-${prepMatch.id}`) ? `action-${prepMatch.id}` : `prep-${prepMatch.kind}`)
            : "";
      state.banner = {
        tone: "gloss",
        iconKey,
        title: `Traduction : « ${btn.dataset.gword} »`,
        detail: btn.dataset.gdef,
        timer: 3.4,
      };
      syncPlayDom();
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (artworkLoading || !state || state.phase !== "playing" || !renderer) return;
      const world = renderer.screenToWorld(e.clientX, e.clientY, state);

      for (const slot of CUSTOMER_SLOTS) {
        const c = state.customers[slot.slot];
        if (!c || c.leaving) continue;
        if (Math.hypot(world.x - slot.x, world.y - slot.y) <= 58 || Math.hypot(world.x - slot.ax, world.y - slot.ay) <= 50) {
          if (Math.hypot(state.player.x - slot.ax, state.player.y - slot.ay) <= 130) {
            playCommand(BREWMASTER_COMMAND.serve, slot.slot);
            syncPlayDom();
            return;
          }
        }
      }

      for (const st of getStationsForState(state)) {
        if (Math.hypot(world.x - st.x, world.y - st.y) <= 48) {
          if (Math.hypot(state.player.x - st.ax, state.player.y - st.ay) <= 130) {
            playCommand(BREWMASTER_COMMAND.station, st.id);
            syncPlayDom();
            return;
          }
        }
      }

      playCommand(BREWMASTER_COMMAND.act);
      syncPlayDom();
    });

    const joyZone = rootEl.querySelector("#bm-joy-zone");
    const joyKnob = rootEl.querySelector("#bm-joy-knob");
    const maxR = 40;

    function updateJoy(clientX, clientY) {
      let dx = clientX - joy.baseX;
      let dy = clientY - joy.baseY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joy.dx = Math.abs(dx) < 6 ? 0 : dx / maxR;
      joy.dy = Math.abs(dy) < 6 ? 0 : dy / maxR;
      if (joyKnob) joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    function resetJoy() {
      joy.active = false;
      joy.pointerId = null;
      joy.dx = 0;
      joy.dy = 0;
      if (joyKnob) joyKnob.style.transform = "translate(0px, 0px)";
    }

    if (joyZone) {
      joyZone.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const rect = joyZone.getBoundingClientRect();
        joy.active = true;
        joy.pointerId = e.pointerId;
        joy.baseX = rect.left + rect.width / 2;
        joy.baseY = rect.top + rect.height / 2;
        joyZone.setPointerCapture?.(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });
      joyZone.addEventListener("pointermove", (e) => {
        if (!joy.active || e.pointerId !== joy.pointerId) return;
        updateJoy(e.clientX, e.clientY);
      });
      joyZone.addEventListener("pointerup", resetJoy);
      joyZone.addEventListener("pointercancel", resetJoy);
    }

    rootEl.querySelector("#btn-touch-act")?.addEventListener("click", () => {
      playCommand(BREWMASTER_COMMAND.act);
      syncPlayDom();
    });

    rootEl.querySelector("#btn-touch-dash")?.addEventListener("click", () => {
      playCommand(BREWMASTER_COMMAND.dash);
    });
  }

  function rememberControl(type, ...values) {
    if (!liveRun || site?.mode !== "account") return;
    if (liveRun.events.length >= BREWMASTER_MAX_EVENTS) {
      liveRun.overflow = true;
      return;
    }
    liveRun.events.push([ticks, type, ...values]);
  }

  function playCommand(type, value) {
    if (artworkLoading || state?.phase !== "playing") return;
    const result = applyBrewmasterCommand(state, type, value);
    if (result) rememberControl(type, ...(value === undefined ? [] : [value]));
    if (result && liveRun && site?.mode === "classroom") {
      if (result.action === "served") postGame("answer", { runId: liveRun.id, correct: true });
      else if (result.action === "boom" || result.action === "wrong-customer" ||
          (result.action === "serve-error" && result.needsTrash)) {
        postGame("answer", { runId: liveRun.id, correct: false });
      }
    }
  }

  function togglePause(forcePaused = null) {
    if (!state || screen !== "play" || state.phase === "ended") return;
    const nextPaused = forcePaused !== null ? forcePaused : state.phase === "playing";
    state.phase = nextPaused ? "paused" : "playing";
    const overlay = rootEl.querySelector("#bm-pause-overlay");
    if (overlay) overlay.hidden = state.phase !== "paused";
    const button = rootEl.querySelector("#btn-pause");
    const label = nextPaused ? "Reprendre" : "Pause";
    button.setAttribute("aria-label", label);
    button.querySelector("span").textContent = label;
  }

  function readMoveInput() {
    let mx = joy.active ? joy.dx : 0;
    let my = joy.active ? joy.dy : 0;
    if (keysDown.has("up")) my -= 1;
    if (keysDown.has("down")) my += 1;
    if (keysDown.has("left")) mx -= 1;
    if (keysDown.has("right")) mx += 1;
    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }
    return { moveX: mx, moveY: my };
  }

  let lastOrderSignature = "";
  let lastBannerSignature = "";
  let lastLivesSignature = "";

  function syncPlayDom() {
    if (!state || screen !== "play") return;

    const goalEl = rootEl.querySelector("#hud-goal");
    const livesEl = rootEl.querySelector("#hud-lives");
    const scoreEl = rootEl.querySelector("#hud-score");
    const heldEl = rootEl.querySelector("#hud-held");

    if (goalEl) {
      goalEl.textContent = window.innerWidth <= 480
        ? `P${state.activeStage.runPalier} · ${state.stageServed}/${state.activeStage.ordersNeeded}`
        : `P${state.activeStage.runPalier} (${state.activeStage.cefr}) · ${state.stageServed}/${state.activeStage.ordersNeeded}`;
    }
    const livesSig = `${state.lives}/${state.maxLives}`;
    if (livesEl && livesSig !== lastLivesSignature) {
      lastLivesSignature = livesSig;
      livesEl.innerHTML = renderHeartsInline(state.lives, state.maxLives);
    }
    if (scoreEl) {
      scoreEl.textContent = state.isFever ? `${state.score} · FEU x2` : `${state.score} (x${state.streak})`;
      scoreEl.classList.toggle("is-fever", state.isFever);
    }
    if (heldEl) {
      heldEl.textContent = formatTrayLabel(state.player.tray, state.mode);
    }

    const actBtn = rootEl.querySelector("#btn-touch-act");
    const dashBtn = rootEl.querySelector("#btn-touch-dash");
    if (actBtn) {
      const nearest = getNearestInteractTarget(state, 78);
      if (nearest?.kind === "customer") {
        actBtn.textContent = `SERVIR ${nearest.customer.char.name.toUpperCase()}`;
      } else if (nearest?.kind === "station") {
        const st = nearest.station;
        const hidden = isStationLabelHidden(state, st);
        if (st.id === "cauldron") actBtn.textContent = "VERSER";
        else if (st.kind === "trash") actBtn.textContent = "POUBELLE";
        else if (hidden) actBtn.textContent = st.kind === "prep" ? "PRÉPARER" : "PRENDRE";
        else actBtn.textContent = st.label;
      } else {
        actBtn.textContent = "AGIR";
      }
    }
    if (dashBtn) {
      dashBtn.classList.toggle("is-cooling", state.player.dashCooldown > 0);
    }

    const orders = state.customers.filter((c) => c && !c.leaving);
    const sig = orders
      .map((c) => `${c.uid}:${c.order.activePrompt}:${Math.round(c.patience * 2)}:${c.order.hasTwisted ? 1 : 0}`)
      .join("|");
    if (sig !== lastOrderSignature) {
      lastOrderSignature = sig;
      const strip = rootEl.querySelector("#bm-orders-strip");
      if (strip) {
        strip.innerHTML = orders.length
          ? orders.map((c) => {
              const pct = c.maxPatience > 0 ? Math.max(0, Math.min(100, Math.round((c.patience / c.maxPatience) * 100))) : 100;
              return `
                <div class="bm-order-pill ${c.isVip ? "is-vip" : ""} ${c.order.hasTwisted ? "is-twisted" : ""} ${c.order.isOrderedRecipe ? "is-ordered" : ""}">
                  <img src="${esc(artUrl("face-" + c.char.id))}" alt="${esc(c.char.name)}" />
                  <div class="bm-order-txt">
                    <div class="bm-order-top">
                      <strong>${esc(c.char.name)}</strong>
                      <span class="bm-cefr-tag">${esc(c.order.level)}${c.isVip ? " · VIP x2" : ""}${c.order.recipeBadge ? " · " + esc(c.order.recipeBadge) : ""}${c.order.hasTwisted ? " · MODIFIÉ" : ""}</span>
                    </div>
                    <p>${state.mode === "cafe" ? renderGlossableText(c.order.activePrompt) : esc(c.order.activePrompt)}</p>
                    <div class="bm-mini-bar"><span style="width:${pct}%;background:${pct > 45 ? "var(--mint)" : pct > 22 ? "var(--gold)" : "var(--crimson)"}"></span></div>
                  </div>
                </div>
              `;
            }).join("")
          : `<div class="bm-order-empty">Nouveaux héros en approche...</div>`;
      }
    }

    const bannerEl = rootEl.querySelector("#bm-banner");
    const bSig = state.banner ? `${state.banner.tone}:${state.banner.iconKey || ""}:${state.banner.title}:${state.banner.detail}` : "";
    if (bannerEl && bSig !== lastBannerSignature) {
      lastBannerSignature = bSig;
      if (!state.banner) {
        bannerEl.hidden = true;
      } else {
        bannerEl.hidden = false;
        bannerEl.className = `bm-canvas-toast is-${state.banner.tone}`;
        const iconSrc = state.banner.iconKey ? artUrl(state.banner.iconKey) : "";
        const iconHtml = iconSrc ? `<img class="bm-toast-ico" src="${esc(iconSrc)}" alt="" width="24" height="24" />` : "";
        bannerEl.innerHTML = `${iconHtml}<span class="bm-toast-body"><strong>${esc(state.banner.title)}</strong> <span>${esc(state.banner.detail)}</span></span>`;
      }
    }
  }

  function flushEvents() {
    if (!state || !state.events.length) return;
    for (const ev of state.events) {
      if (ev.type === "sfx") playSfx(ev.kind, state.streak);
      else if (ev.type === "vip") playSfx("order-twist");
      else if (ev.type === "ended") finishShift();
    }
    state.events.length = 0;
  }

  function finishShift() {
    if (screen !== "play") return;
    stopLoop();
    profile.bestScoreByMode[state.mode] = Math.max(profile.bestScoreByMode[state.mode] || 0, state.score);
    profile.bestPalierByMode[state.mode] = Math.max(profile.bestPalierByMode[state.mode] || 0, state.activeStage.runPalier);

    const masteredSet = new Set([...profile.masteredWords, ...state.newlyMasteredWords]);
    profile.masteredWords = [...masteredSet];
    profile.wordHits = { ...(profile.wordHits || {}), ...(state.wordHits || {}) };

    const potionsSet = new Set([...profile.discoveredPotions, ...state.discoveredPotions]);
    const missedRecSet = new Set([...profile.missedRecipes, ...state.newlyMissedRecipes]);
    for (const r of state.discoveredPotions) missedRecSet.delete(r);
    profile.discoveredPotions = [...potionsSet];
    profile.missedRecipes = [...missedRecSet];

    saveProfile(profile, profileKey);
    screen = "summary";
    renderSummary();
    if (liveRun) postGame("finish", {
      runId: liveRun.id, score: state.score, ticks, ms: brewmasterDuration(ticks),
      events: liveRun.events, overflow: liveRun.overflow || ticks > BREWMASTER_MAX_TICKS,
    });
  }

  function renderScoreReceipt() {
    if (site?.mode !== "account") return "";
    if (!receipt) return '<p class="bm-site-status" role="status">Enregistrement du service…</p>';
    if (receipt.state === "error") return `
      <p class="bm-site-status" role="status">${esc(receipt.error)}</p>
      ${receipt.retryable ? '<button type="button" class="bm-chip-btn" id="btn-retry-score">Renvoyer le score</button>' : ""}
    `;
    if (!receipt.recordEligible) return '<p class="bm-site-status" role="status">Sers au moins une commande pour entrer au classement.</p>';
    const rewards = receipt.rewards;
    return `<p class="bm-site-status" role="status">${receipt.isNewPersonalBest ? "Nouveau record. " : "Score enregistré. "}
      +${esc(rewards.xpEarned)} XP · +${esc(rewards.goldEarned)} or</p>`;
  }

  function renderSummary() {
    const rank = getShiftGrade(state);
    const hero = HEROES_BY_ID[state.heroId] || HEROES[0];
    const isLab = state.mode === "lab";
    const best = site?.mode === "account" ? receipt?.personalBest : profile.bestScoreByMode[state.mode] || state.score;

    rootEl.innerHTML = `
      <div class="bm-shell">
        ${renderHeader(false)}
        <main class="bm-summary">
          <div class="bm-summary-card">
            <div class="bm-summary-top">
              <div class="bm-rank-badge">${esc(rank.grade)}</div>
              <div>
                <div class="bm-kicker">${esc(state.activeStage.titleFr)} · ${esc(rank.label)}</div>
                <h1>Bilan de service avec ${esc(hero.name)} !</h1>
              </div>
            </div>

            <div class="bm-stats-row">
              <div class="bm-stat-box"><span>Score</span><strong>${state.score}</strong></div>
              <div class="bm-stat-box"><span>Record</span><strong>${esc(best ?? "—")}</strong></div>
              <div class="bm-stat-box"><span>Palier atteint</span><strong>P${state.activeStage.runPalier} (${esc(state.activeStage.cefr)})</strong></div>
              <div class="bm-stat-box"><span>Commandes</span><strong>${state.servedCount}</strong></div>
              <div class="bm-stat-box"><span>Série max</span><strong>${state.bestStreak}</strong></div>
            </div>

            ${state.newlyMasteredWords.length > 0 ? `
              <div class="bm-perfect-note">
                Mots anglais pratiqués sur cette partie (${state.newlyMasteredWords.length}) : ${esc(state.newlyMasteredWords.slice(0, 14).join(", "))}${state.newlyMasteredWords.length > 14 ? "..." : ""}
              </div>
            ` : ""}

            ${state.mistakeLog.length > 0 ? `
              <div class="bm-review-box">
                <h2>Carnet d'apprentissage (${state.mistakeLog.length} point${state.mistakeLog.length > 1 ? "s" : ""} revu${state.mistakeLog.length > 1 ? "s" : ""})</h2>
                <div class="bm-review-list">
                  ${state.mistakeLog.slice(0, 5).map((m) => `
                    <div class="bm-review-item">
                      <div><strong>Essai :</strong> ${esc(m.attempt)} · <strong>Cible :</strong> ${esc(m.expected)}</div>
                      <p>${esc(m.explainFr)}</p>
                    </div>
                  `).join("")}
                </div>
              </div>
            ` : `
              <div class="bm-perfect-note">${state.servedCount > 0
                ? "Zéro erreur linguistique sur cette partie."
                : "Aucune commande servie. Tu peux reprendre l’entraînement dans cet atelier."}</div>
            `}

            ${renderScoreReceipt()}
            <p class="bm-site-status" id="bm-site-status" role="status" hidden></p>
            <div class="bm-summary-actions">
              <button type="button" class="bm-primary-btn" id="btn-replay" data-start>
                ${svgIcon("play")}
                <span>Rejouer</span>
              </button>
              <button type="button" class="bm-chip-btn" id="btn-switch-mode" data-start>
                Essayer ${isLab ? "Le Comptoir des Héros" : "L'Alambic des Potions"}
              </button>
              ${liveRun?.rankingUrl ? `<a class="bm-chip-btn bm-rank-link" href="${esc(liveRun.rankingUrl)}" target="_parent">Voir le classement</a>` : ""}
              <button type="button" class="bm-chip-btn" id="btn-back-lobby">Menu principal</button>
            </div>
          </div>
        </main>
      </div>
      ${renderGrimoireModal()}
    `;

    bindCommonEvents();
    syncLaunchStatus();
    rootEl.querySelector("#btn-retry-score")?.addEventListener("click", () => {
      if (liveRun) postGame("retry", { runId: liveRun.id });
    });
    rootEl.querySelector("#btn-replay")?.addEventListener("click", () => {
      playSfx("click");
      startShift();
    });
    rootEl.querySelector("#btn-switch-mode")?.addEventListener("click", () => {
      playSfx("click");
      startShift({ mode: isLab ? "cafe" : "lab" });
    });
    rootEl.querySelector("#btn-back-lobby")?.addEventListener("click", () => {
      playSfx("click");
      leaveSiteRun();
      screen = "lobby";
      renderLobby();
    });
  }

  function renderGrimoireModal() {
    if (!grimoireOpen) return "";
    const discovered = new Set(profile.discoveredPotions);
    const mastered = new Set(profile.masteredWords);
    const hits = state?.wordHits || profile.wordHits || {};
    const activeTable = ALCHEMY_TABLES[grimoireTab];

    return `
      <div class="bm-modal-backdrop" id="bm-grimoire-backdrop" role="dialog" aria-modal="true" aria-label="Lexique et Grimoire">
        <div class="bm-modal">
          <div class="bm-modal-head">
            <div>
              <h2>Lexique Cuisine (${TOTAL_KITCHEN_WORDS} mots) &amp; Grimoire</h2>
              <p>${mastered.size} / ${TOTAL_KITCHEN_WORDS} mots pratiqués · ${Object.values(hits).filter((n) => n >= FADE_OUT_THRESHOLD).length} en mode Image seule</p>
            </div>
            <div class="bm-filter-row">
              <button type="button" class="bm-chip-btn" id="btn-reset-fade" title="Réafficher tous les textes sur les postes">Réafficher textes</button>
              <button type="button" class="bm-chip-btn" id="btn-close-grimoire">Fermer</button>
            </div>
          </div>

          <div class="bm-modal-tabs">
            <button type="button" class="bm-pill ${grimoireTab === "cooking" ? "is-active" : ""}" data-gtab="cooking">Actions (${Object.keys(PREP_VERBS).length})</button>
            <button type="button" class="bm-pill ${grimoireTab === "foods" ? "is-active" : ""}" data-gtab="foods">Aliments (${Object.keys(KITCHEN_ITEMS).length})</button>
            <button type="button" class="bm-pill ${grimoireTab === "tastes" ? "is-active" : ""}" data-gtab="tastes">Goûts (${Object.keys(TASTE_CONCEPTS).length})</button>
            <button type="button" class="bm-pill ${grimoireTab === "daily-actions" ? "is-active" : ""}" data-gtab="daily-actions">A1 Actions</button>
            <button type="button" class="bm-pill ${grimoireTab === "compounds" ? "is-active" : ""}" data-gtab="compounds">A1+ Composés</button>
            <button type="button" class="bm-pill ${grimoireTab === "be-have-do" ? "is-active" : ""}" data-gtab="be-have-do">A2 Accords</button>
            <button type="button" class="bm-pill ${grimoireTab === "questions" ? "is-active" : ""}" data-gtab="questions">A2+ Questions</button>
            <button type="button" class="bm-pill ${grimoireTab === "collocations" ? "is-active" : ""}" data-gtab="collocations">B1 Collocations</button>
            <button type="button" class="bm-pill ${grimoireTab === "phrasals-1" ? "is-active" : ""}" data-gtab="phrasals-1">B1 Phrasals I</button>
            <button type="button" class="bm-pill ${grimoireTab === "phrasals-2" ? "is-active" : ""}" data-gtab="phrasals-2">B1+ Phrasals II</button>
            <button type="button" class="bm-pill ${grimoireTab === "word-alchemy" ? "is-active" : ""}" data-gtab="word-alchemy">B2 Affixes</button>
          </div>

          <div class="bm-modal-body">
            ${grimoireTab === "cooking" ? `
              <div class="bm-recipe-grid">
                ${Object.values(PREP_VERBS).map((v) => {
                  const faded = (hits[v.id] || 0) >= FADE_OUT_THRESHOLD;
                  return `
                    <article class="bm-recipe-card ${faded || mastered.has(v.id) ? "is-unlocked" : ""}">
                      <div class="bm-recipe-visual">
                        ${lexiconArt(artUrl(`action-${v.id}`) ? `action-${v.id}` : `prep-${v.kind}`)}
                        <div>
                          <div class="bm-recipe-top">
                            <span class="bm-formula" style="border-color:${esc(v.color)}">${esc(v.label)} (${esc(v.past)})</span>
                            <span class="bm-cefr-tag">${faded ? "IMAGE SEULE" : mastered.has(v.id) ? "EN COURS" : "ACTION"}</span>
                          </div>
                          <strong>${esc(v.fr)}</strong>
                        </div>
                      </div>
                    </article>
                  `;
                }).join("")}
              </div>
            ` : grimoireTab === "foods" ? `
              <div class="bm-recipe-grid">
                ${Object.values(KITCHEN_ITEMS).map((it) => {
                  const faded = (hits[it.id] || 0) >= FADE_OUT_THRESHOLD;
                  return `
                    <article class="bm-recipe-card ${faded || mastered.has(it.label.toLowerCase()) ? "is-unlocked" : ""}">
                      <div class="bm-recipe-visual">
                        ${lexiconArt(`item-${it.id}`)}
                        <div>
                          <div class="bm-recipe-top">
                            <span class="bm-formula" style="border-color:${esc(it.color)}">${esc(it.label)}</span>
                            <span class="bm-cefr-tag">${faded ? "IMAGE SEULE" : it.container ? "CONTENANT" : "MOT"}</span>
                          </div>
                          <strong>${esc(it.fr)}</strong>
                        </div>
                      </div>
                    </article>
                  `;
                }).join("")}
              </div>
            ` : grimoireTab === "tastes" ? `
              <div class="bm-recipe-grid">
                ${Object.values(TASTE_CONCEPTS).map((tc) => `
                  <article class="bm-recipe-card ${mastered.has(tc.id) ? "is-unlocked" : ""}">
                    <div class="bm-recipe-visual">
                      ${lexiconArt(`taste-${tc.id}`)}
                      <div>
                        <div class="bm-recipe-top">
                          <span class="bm-formula" style="border-color:var(--primary)">${esc(tc.label)}</span>
                          <span class="bm-cefr-tag">${mastered.has(tc.id) ? "VU EN JEU" : "CONCEPT"}</span>
                        </div>
                        <strong>${esc(tc.fr)}</strong>
                      </div>
                    </div>
                  </article>
                `).join("")}
              </div>
            ` : activeTable ? `
              <div class="bm-recipe-grid">
                ${activeTable.recipes.map((r) => {
                  const unlocked = discovered.has(r.id);
                  return `
                    <article class="bm-recipe-card ${unlocked ? "is-unlocked" : ""}">
                      <div class="bm-recipe-top">
                        <span class="bm-formula" style="border-color:${esc(r.color)}">${esc(formatLabFormula(r))}</span>
                        <span class="bm-cefr-tag">${esc(r.level)}${unlocked ? " · OK" : ""}</span>
                      </div>
                      <strong>${esc(r.meaningFr)}</strong>
                      <small>${esc(r.exampleEn)}</small>
                    </article>
                  `;
                }).join("")}
              </div>
            ` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function refreshGrimoireDom() {
    const existing = rootEl.querySelector("#bm-grimoire-backdrop");
    if (existing) existing.remove();
    if (grimoireOpen) {
      rootEl.insertAdjacentHTML("beforeend", renderGrimoireModal());
      bindGrimoireEvents();
    }
  }

  function bindGrimoireEvents() {
    rootEl.querySelector("#btn-reset-fade")?.addEventListener("click", () => {
      playSfx("click");
      profile.wordHits = {};
      if (state) state.wordHits = {};
      saveProfile(profile, profileKey);
      refreshGrimoireDom();
    });
    rootEl.querySelector("#btn-close-grimoire")?.addEventListener("click", () => {
      playSfx("click");
      grimoireOpen = false;
      if (state && screen === "play" && state.phase === "paused") togglePause(false);
      refreshGrimoireDom();
    });
    rootEl.querySelector("#bm-grimoire-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "bm-grimoire-backdrop") {
        grimoireOpen = false;
        if (state && screen === "play" && state.phase === "paused") togglePause(false);
        refreshGrimoireDom();
      }
    });
    rootEl.querySelectorAll("[data-gtab]").forEach((el) => {
      el.addEventListener("click", () => {
        playSfx("click");
        grimoireTab = el.dataset.gtab;
        refreshGrimoireDom();
      });
    });
  }

  function selectDefaultGrimoireTab() {
    if (screen === "play" && state?.mode === "lab" && state.activeStage?.tableId && ALCHEMY_TABLES[state.activeStage.tableId]) {
      grimoireTab = state.activeStage.tableId;
    } else if (screen === "lobby" && profile.mode === "lab") {
      const startStage = LAB_STAGES[getStartStageIdxForCefr("lab", profile.cefr)];
      if (startStage?.tableId && ALCHEMY_TABLES[startStage.tableId]) grimoireTab = startStage.tableId;
    }
  }

  function bindCommonEvents() {
    rootEl.querySelector("#btn-home")?.addEventListener("click", returnToSetup);
    rootEl.querySelector("#btn-theme")?.addEventListener("click", () => {
      playSfx("click");
      profile.theme = profile.theme === "dark" ? "light" : "dark";
      saveProfile(profile, profileKey);
      applyTheme();
      if (screen === "lobby") renderLobby();
      else if (screen === "summary") renderSummary();
      else if (screen === "play") {
        const btn = rootEl.querySelector("#btn-theme");
        if (btn) btn.innerHTML = `${svgIcon(profile.theme === "dark" ? "sun" : "moon")}<span class="bm-hide-xs">${profile.theme === "dark" ? "Clair" : "Sombre"}</span>`;
      }
    });
    rootEl.querySelector("#btn-mute")?.addEventListener("click", () => {
      const next = setMuted(!isMuted());
      if (!next) playSfx("click");
      const btn = rootEl.querySelector("#btn-mute");
      if (btn) btn.innerHTML = `${svgIcon(next ? "sound-off" : "sound-on")}<span class="bm-hide-xs">${next ? "Muet" : "Son"}</span>`;
    });
    rootEl.querySelector("#btn-grimoire")?.addEventListener("click", () => {
      playSfx("click");
      selectDefaultGrimoireTab();
      grimoireOpen = true;
      if (state && screen === "play" && state.phase === "playing") togglePause(true);
      refreshGrimoireDom();
    });
    bindGrimoireEvents();
  }

  function startLoop() {
    stopLoop();
    lastTs = performance.now();
    let remaining = 0;
    const tick = (now) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      if (screen === "play" && state) {
        if (state.phase === "playing") {
          const input = readMoveInput();
          if (embedded) {
            remaining += Math.min(Math.max(0, dt), 0.1);
            if (remaining >= BREWMASTER_TICK) {
              const x = Math.round(input.moveX * BREWMASTER_INPUT_SCALE);
              const y = Math.round(input.moveY * BREWMASTER_INPUT_SCALE);
              if (x !== controls.x || y !== controls.y) {
                controls = { x, y };
                rememberControl(BREWMASTER_COMMAND.move, x, y);
              }
              const movement = { moveX: x / BREWMASTER_INPUT_SCALE, moveY: y / BREWMASTER_INPUT_SCALE };
              while (remaining >= BREWMASTER_TICK && state.phase === "playing") {
                remaining -= BREWMASTER_TICK;
                stepGame(state, BREWMASTER_TICK, movement);
                ticks++;
              }
            }
          } else {
            stepGame(state, dt, input);
          }
          flushEvents();
        } else remaining = 0;
        if (screen === "play") {
          syncPlayDom();
          renderer?.draw(state, profile.theme);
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

  function mapKeyDirection(e) {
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
    if ((e.code === "Space" || e.code === "Enter") && e.target instanceof Element &&
        e.target.closest("button, a, input, select, summary")) return;

    const dir = mapKeyDirection(e);
    if (dir) {
      e.preventDefault();
      keysDown.add(dir);
      return;
    }
    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      e.preventDefault();
      playCommand(BREWMASTER_COMMAND.dash);
      return;
    }
    if (e.code === "KeyE" || e.code === "Enter" || e.code === "KeyF") {
      e.preventDefault();
      playCommand(BREWMASTER_COMMAND.act);
      syncPlayDom();
      return;
    }
    if (e.code === "KeyG") {
      e.preventDefault();
      grimoireOpen = !grimoireOpen;
      if (grimoireOpen) selectDefaultGrimoireTab();
      if (grimoireOpen && state.phase === "playing") togglePause(true);
      else if (!grimoireOpen && state.phase === "paused") togglePause(false);
      refreshGrimoireDom();
      return;
    }
    if (e.code === "Escape") {
      if (grimoireOpen) {
        grimoireOpen = false;
        refreshGrimoireDom();
      }
      togglePause();
    }
  });

  window.addEventListener("keyup", (e) => {
    const dir = mapKeyDirection(e);
    if (dir) keysDown.delete(dir);
  });

  window.addEventListener("blur", () => keysDown.clear());

  if (!embedded) window.__BREWMASTER_DEBUG__ = {
    getProfile: () => profile,
    getState: () => state,
    getScreen: () => screen,
    startShift: (opts = {}) => {
      startShift(opts);
      return state;
    },
    step: (dt, input) => {
      if (!state) return null;
      stepGame(state, dt, input);
      flushEvents();
      if (screen === "play") {
        syncPlayDom();
        renderer?.draw(state, profile.theme);
      }
      return state;
    },
    interact: () => {
      if (!state) return null;
      const res = interactAtTarget(state);
      flushEvents();
      if (screen === "play") syncPlayDom();
      return res;
    },
    interactStation: (id) => {
      if (!state) return null;
      const res = interactByStationId(state, id);
      flushEvents();
      if (screen === "play") syncPlayDom();
      return res;
    },
    serveSlot: (slot) => {
      if (!state) return null;
      const res = serveCustomerSlot(state, slot);
      flushEvents();
      if (screen === "play") syncPlayDom();
      return res;
    },
    dash: () => (state ? triggerDash(state) : false),
  };

  renderLobby();
  if (embedded) {
    document.documentElement.classList.add("bm-embedded");
    let lastLayout = "";
    const reportLayout = () => {
      const height = Math.ceil(rootEl.getBoundingClientRect().height);
      const signature = `${screen}:${height}`;
      if (signature === lastLayout) return;
      lastLayout = signature;
      postGame("layout", { screen, height });
    };
    new ResizeObserver(reportLayout).observe(rootEl);
    new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    window.addEventListener("message", (event) => {
      const message = event.data;
      if (event.origin !== location.origin || event.source !== window.parent || message?.channel !== BREWMASTER_SITE_CHANNEL) return;
      if (message.type === "configure" && ["guest", "account", "classroom"].includes(message.mode)) {
        const firstConfiguration = !site;
        const heroIds = message.mode === "account"
          ? (Array.isArray(message.heroIds) ? message.heroIds.filter(id => typeof id === "string" && Object.hasOwn(HEROES_BY_ID, id)) : [])
          : BREWMASTER_STARTERS;
        const rosterChanged = site?.heroIds.join() !== heroIds.join();
        site = { mode: message.mode, heroIds };
        if (firstConfiguration) {
          if (message.mode !== "classroom" && /^[a-z0-9-]{1,70}$/i.test(message.storageScope || "")) {
            profileKey = `${PROFILE_KEY}:${message.storageScope}`;
            profile = loadProfile(profileKey);
          }
          applyTheme();
        }
        if (screen === "lobby" && (firstConfiguration || rosterChanged)) renderLobby();
        if (firstConfiguration && site.mode === "classroom") startShift();
        postGame("configured");
        reportLayout();
        return;
      }
      if (message.type === "return-to-setup" && site?.mode !== "classroom" && screen === "play") {
        returnToSetup();
        reportLayout();
        return;
      }
      if (opening && message.runId === opening.id && (message.type === "started" || message.type === "start-failed")) {
        const request = opening;
        window.clearTimeout(request.timer);
        opening = null;
        if (message.type === "start-failed" || !Number.isSafeInteger(message.seed)) {
          launchError = typeof message.error === "string" ? message.error : "L’atelier ne s’est pas ouvert. Tu peux réessayer.";
          syncLaunchStatus();
          return;
        }
        liveRun = {
          id: request.id, events: [], overflow: false,
          rankingUrl: typeof message.rankingUrl === "string" && message.rankingUrl.startsWith("/leaderboard?") ? message.rankingUrl : null,
        };
        const seed = site.mode === "account" ? brewmasterSessionSeed(message.sessionId) : message.seed;
        openShift(request.selection, seed);
        reportLayout();
        return;
      }
      if (message.type === "receipt" && liveRun && screen === "summary" && message.runId === liveRun.id) {
        receipt = message;
        renderSummary();
        reportLayout();
      }
    });
    postGame("ready");
  }
}

const rootEl = document.getElementById("brewmaster-root");
if (rootEl) mountApp(rootEl);
