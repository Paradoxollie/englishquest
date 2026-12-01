import { WORD_RUN_BANK } from "./bank-data.mjs";
import { WORLD_WORDS } from "./world-words.mjs";
import { PAPER_HERO_SIDE, heroArtUrl, getPaperHero, paperFrame, drawPaperFrame } from "./paper-hero.mjs";
import { isMusicOn, setMusicOn, prepareMusic, startMusic, updateMusicMood, stopMusic } from "./audio.mjs";
import {
  CEFR_LABELS, BIOMES, CHARACTERS, SHOP_BOOSTS, SHOP_COSMETICS, COIN_GAUGE_MAX,
  computeWordRunRewards, createRun, stepRun, dismissCoach, strideCyclesPerSecond, speedForTime, languageSupport,
  pressJump, releaseJump, pressDive, releaseDive, setDash, toggleChallengeHint, isModelOnApproach,
} from "./engine.mjs";
import { createRenderer } from "./graphics.mjs";
import { connectWordRunSite } from "./site-bridge.mjs";

// Each topic has a matching introductory exercise in the authored bank.
const LEVEL_TOPICS = ["", "Le présent de be", "Prétérit et comparatifs", "La durée avec for et since",
  "Hypothèses et voix passive", "Regrets et concession", "Antériorité et discours rapporté", "Déductions et futur antérieur"];

function bootWordRun() {
  const STORE_KEY = "eq-word-run-v3";
  const siteFrame = !window.wordRunMedia && window.parent !== window &&
    new URLSearchParams(location.search).get("embed") === "1";
  let storageScope = siteFrame ? null : "";
  let site = null;
  let pendingChoice = null;
  let runStartPlace = "";
  function storageKey(key) { return storageScope ? key + "/" + storageScope : key; }
  const MODE_LABELS = {
    adventure: "Aventure",
    letters: "Lettres",
    words: "Mots & Grammaire",
    riddles: "Énigmes",
  };

  // Crisp custom inline SVG game icons (ZERO raw OS emojis!)
  const SVG_ICONS = {
    ring: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="3.2"/><circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".45"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.7-9.6-9.2C.9 8.6 2.8 5 6.4 5c2.1 0 3.7 1.1 4.6 2.5C11.9 6.1 13.5 5 15.6 5c3.6 0 5.5 3.6 4 6.8C19.5 16.3 12 21 12 21z"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2L4 5.5v6c0 5 3.4 9.6 8 10.9 4.6-1.3 8-5.9 8-10.9v-6L12 2z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.3l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9z"/></svg>`,
    magnet: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M6 4v8a6 6 0 0012 0V4"/><path fill="currentColor" d="M4.5 3h3v4h-3zm12 0h3v4h-3z"/></svg>`,
    zen: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 3h12M6 21h12M7 3v3.5l5 5.5-5 5.5V21M17 3v3.5L12 12l5 5.5V21"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z"/></svg>`,
    wings: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 7c5 0 8.5 2.4 10 6.5C13.5 9.4 17 7 22 7c-1 5.2-4.2 9-10 10.5C6.2 16 3 12.2 2 7z"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2L4 14h6.5l-1 8L20 10h-6.5l1-8z"/></svg>`,
    musicOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3v10.55A4 4 0 1014 17V7h6V3h-8z"/></svg>`,
    musicOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3v7.2l2 2V7h6V3h-8zM3.3 2.3L2 3.6l8 8v1.95A4 4 0 1014 17v-.4l6.7 6.7 1.3-1.3L3.3 2.3z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.5" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1.5" fill="currentColor"/></svg>`,
    play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4.5l14 7.5-14 7.5z"/></svg>`,
  };

  function svgIcon(name, cls = "ico") {
    return `<span class="${cls}">${SVG_ICONS[name] || ""}</span>`;
  }

  function loadStore() {
    try {
      const persist = storageScope !== null && storageScope !== "classroom";
      const raw = persist ? JSON.parse(localStorage.getItem(storageKey(STORE_KEY)) || "{}") : {};
      const validChar = CHARACTERS.some(c => c.id === raw.character) ? raw.character : "maya";
      return {
        level: Math.max(1, Math.min(7, Math.trunc(Number(raw.level)) || 1)),
        mode: MODE_LABELS[raw.mode] ? raw.mode : "adventure",
        character: validChar,
        place: BIOMES.some(place => place.id === raw.place) ? raw.place : BIOMES[0].id,
        wallet: Number.isFinite(raw.wallet) ? Math.max(0, Math.floor(raw.wallet)) : 25,
        ownedCosmetics: Array.isArray(raw.ownedCosmetics) ? raw.ownedCosmetics : [],
        equippedCosmetics: Array.isArray(raw.equippedCosmetics) ? raw.equippedCosmetics : [],
        bestByLevel: raw.bestByLevel && typeof raw.bestByLevel === "object" ? raw.bestByLevel : {},
        reviewKeys: Array.isArray(raw.reviewKeys) ? raw.reviewKeys.slice(0, 60) : [],
      };
    } catch {
      return {
        level: 1, mode: "adventure", character: "maya", place: BIOMES[0].id, wallet: 25,
        ownedCosmetics: [], equippedCosmetics: [], bestByLevel: {}, reviewKeys: [],
      };
    }
  }

  function saveStore(data) {
    if (storageScope === null || storageScope === "classroom") return;
    try { localStorage.setItem(storageKey(STORE_KEY), JSON.stringify(data)); } catch {}
  }

  const temporaryDraws = new Map();
  const drawHistory = {
    read(bucket) {
      if (temporaryDraws.has(bucket)) return temporaryDraws.get(bucket);
      if (storageScope === null || storageScope === "classroom") return null;
      try { return JSON.parse(localStorage.getItem(storageKey("eq-word-run-draws/" + bucket))); }
      catch { return null; }
    },
    write(bucket, keys) {
      if (storageScope === null || storageScope === "classroom") { temporaryDraws.set(bucket, keys); return; }
      try {
        localStorage.setItem(storageKey("eq-word-run-draws/" + bucket), JSON.stringify(keys));
        temporaryDraws.delete(bucket);
      } catch { temporaryDraws.set(bucket, keys); }
    },
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    screenHome: $("screen-home"),
    screenPlay: $("screen-play"),
    screenEnd: $("screen-end"),
    heroPreview: $("hero-preview"),
    runPreview: $("run-preview"),
    posterBackdrop: $("poster-backdrop"),
    placeName: $("place-name"),
    poseDemo: $("pose-demo"),
    activeMode: $("active-mode"),
    homeWallet: $("home-wallet"),
    btnHomeMusic: $("btn-home-music"),
    heroBadgeName: $("hero-badge-name"),
    heroBadgePerk: $("hero-badge-perk"),
    charGrid: $("char-grid"),
    boostGrid: $("boost-grid"),
    cosmeticGrid: $("cosmetic-grid"),
    levelGrid: $("level-grid"),
    levelGuide: $("level-guide"),
    levelSummary: $("level-summary"),
    modeGrid: $("mode-grid"),
    bankSummary: $("bank-summary"),
    homeBest: $("home-best"),
    btnStart: $("btn-start"),
    stage: $("stage"),
    canvas: $("game-canvas"),
    fxCanvas: $("fx-canvas"),
    hudWorld: $("hud-world"),
    hudCefr: $("hud-cefr"),
    hudHearts: $("hud-hearts"),
    hudCoins: $("hud-coins"),
    hudCoinBar: $("hud-coin-bar"),
    hudPowers: $("hud-powers"),
    hudScore: $("hud-score"),
    hudCombo: $("hud-combo"),
    hudStars: $("hud-stars"),
    btnMusic: $("btn-music"),
    btnPause: $("btn-pause"),
    bubble: $("hero-bubble"),
    trailInstruction: $("trail-instruction"),
    trailTitle: $("trail-title"),
    trailAction: $("trail-action"),
    bubbleKind: $("bubble-kind"),
    bubbleFocusTag: $("bubble-focus-tag"),
    bubblePrompt: $("bubble-prompt"),
    bubbleContext: $("bubble-context"),
    bubbleSlots: $("bubble-slots"),
    bubbleHintText: $("bubble-hint-text"),
    routeMap: $("route-map"),
    btnBubbleDash: $("btn-bubble-dash"),
    btnBubbleHint: $("btn-bubble-hint"),
    toast: $("game-toast"),
    touchCues: $("touch-cues"),
    cueDive: $("cue-dive"),
    cueJump: $("cue-jump"),
    pauseModal: $("pause-modal"),
    pauseSummary: $("pause-summary"),
    btnResume: $("btn-resume"),
    btnPauseMusic: $("btn-pause-music"),
    btnPauseRestart: $("btn-pause-restart"),
    btnPauseEnd: $("btn-pause-end"),
    coachModal: $("coach-modal"),
    coachKind: $("coach-kind"),
    coachLife: $("coach-life"),
    coachChosen: $("coach-chosen"),
    coachAnswer: $("coach-answer"),
    coachSentence: $("coach-sentence"),
    coachWhy: $("coach-why"),
    coachTip: $("coach-tip"),
    btnCoachContinue: $("btn-coach-continue"),
    endTitle: $("end-title"),
    endSub: $("end-sub"),
    endRecord: $("end-record"),
    endStats: $("end-stats"),
    endCoinsBanner: $("end-coins-banner"),
    endRewards: $("end-rewards"),
    reviewBox: $("review-box"),
    reviewPrompt: $("review-prompt"),
    reviewAnswer: $("review-answer"),
    reviewCounter: $("review-counter"),
    reviewForm: $("review-form"),
    reviewResponse: $("review-response"),
    reviewFeedback: $("review-feedback"),
    btnReviewReveal: $("btn-review-reveal"),
    btnReviewNext: $("btn-review-next"),
    journalBody: $("journal-body"),
    journalEmpty: $("journal-empty"),
    btnReplay: $("btn-replay"),
    btnBackHome: $("btn-back-home"),
  };

  if (!el.canvas) return;
  const renderer = createRenderer(el.canvas, el.fxCanvas);
  let store = loadStore();
  const freeRehearsal = !siteFrame && (Boolean(window.wordRunMedia) || location.protocol === "file:");
  const starters = new Set(["maya", "sam"]);
  let roster = new Map();
  let member = false;
  let collectionUnavailable = false;
  let waitingForRoster = false;
  let collectionRequest = 0;
  let pickedHero = false;
  let crewPage = Math.floor(CHARACTERS.findIndex(c => c.id === store.character) / 6);
  const homeQuays = el.posterBackdrop.getAttribute("src");
  let previewTimer = 0;
  const previewCtx = el.runPreview.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const previewCadence = strideCyclesPerSecond(speedForTime(0));
  let homeFrameRequest = 0;
  let previewCycle = 0;
  let previewLastTime = null;
  let previousDrawing = null;
  let nextPose = "jump";

  const selectedBoosts = new Set();
  let run = null;
  let paused = false;
  let rafId = 0;
  let lastTs = 0;
  let lastHudKey = "";
  let displayedTrailCue = null;
  let guideSize = null;
  let guideNeedsMeasure = true;
  let guideBottom = null;
  let guideTime = null;
  let view = null;
  let lastBubbleKey = "";
  let lastToastKey = "";
  let reviewDeck = [];
  let reviewAssisted = false;
  let reviewIdx = 0;
  const activePointers = new Map();

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setScreen(name) {
    el.screenHome.hidden = name !== "home";
    el.screenPlay.hidden = name !== "play";
    el.screenEnd.hidden = name !== "end";
    document.body.dataset.screen = name;
    site?.reportLayout();
    if (name === "home" && !pendingChoice) void refreshCollection();
    syncPreviewClock();
  }

  function paintPreview(now) {
    if (el.heroPreview.dataset.pose === "run") {
      const elapsed = previewLastTime == null ? 0 : Math.min(.05, (now - previewLastTime) / 1000);
      previewCycle = (previewCycle + elapsed * previewCadence) % 1;
      const frame = paperFrame(getPaperHero(store.character), "run", previewCycle);
      if (frame.ready && frame !== previousDrawing) {
        previewCtx.clearRect(0, 0, el.runPreview.width, el.runPreview.height);
        drawPaperFrame(previewCtx, frame, 0, 0, el.runPreview.width, el.runPreview.height);
        previousDrawing = frame;
        el.runPreview.hidden = false;
        el.heroPreview.hidden = true;
      }
    }
    previewLastTime = now;
    homeFrameRequest = requestAnimationFrame(paintPreview);
  }

  function syncPreviewClock() {
    cancelAnimationFrame(homeFrameRequest);
    previewLastTime = null;
    if (!el.screenHome.hidden && !document.hidden && !reducedMotion.matches && previewCtx) {
      homeFrameRequest = requestAnimationFrame(paintPreview);
    } else {
      previousDrawing = null;
      el.runPreview.hidden = true;
      el.heroPreview.hidden = false;
    }
  }

  function syncMusicButtons() {
    const on = isMusicOn();
    const ico = svgIcon(on ? "musicOn" : "musicOff");
    if (el.btnHomeMusic) {
      el.btnHomeMusic.innerHTML = `${ico}<span>${on ? "Musique activée" : "Musique coupée"}</span>`;
      el.btnHomeMusic.setAttribute("aria-pressed", String(on));
      el.btnHomeMusic.setAttribute("aria-label", on ? "Couper la musique" : "Activer la musique");
    }
    if (el.btnMusic) {
      el.btnMusic.innerHTML = ico;
      el.btnMusic.setAttribute("aria-label", on ? "Couper la musique" : "Activer la musique");
      el.btnMusic.setAttribute("aria-pressed", String(on));
    }
    if (el.btnPauseMusic) {
      el.btnPauseMusic.innerHTML = `${ico}<span>${on ? "Musique activée" : "Musique coupée"}</span>`;
    }
  }

  function toggleMusic() {
    setMusicOn(!isMusicOn());
    syncMusicButtons();
  }

  function selectedBoostCost() {
    let total = 0;
    for (const b of SHOP_BOOSTS) {
      if (selectedBoosts.has(b.id)) total += b.cost;
    }
    return total;
  }

  function showStartPlace() {
    const place = BIOMES.find(item => item.id === store.place) || BIOMES[0];
    if (el.posterBackdrop.dataset.place === place.id) return;
    el.posterBackdrop.dataset.place = place.id;
    el.posterBackdrop.src = place === BIOMES[0] ? homeQuays : (window.wordRunMedia?.[place.backdrop] ?? place.backdrop);
    el.placeName.textContent = place.name;
  }

  function changeStartPlace(direction) {
    const index = BIOMES.findIndex(place => place.id === store.place);
    store.place = BIOMES[(index + direction + BIOMES.length) % BIOMES.length].id;
    updateHomeMeta();
    saveStore(store);
  }

  function resetPreview() {
    clearTimeout(previewTimer);
    previewCycle = 0;
    previewLastTime = null;
    previousDrawing = null;
    el.runPreview.hidden = true;
    el.heroPreview.hidden = false;
    el.heroPreview.dataset.pose = "run";
    el.heroPreview.src = getPaperHero(store.character).stride0.image.src;
  }

  function demonstratePose() {
    const pose = nextPose;
    nextPose = pose === "jump" ? "slide" : "jump";
    el.poseDemo.textContent = nextPose === "jump" ? "Essayer le saut" : "Essayer la glissade";
    clearTimeout(previewTimer);
    el.runPreview.hidden = true;
    el.heroPreview.hidden = false;
    el.heroPreview.dataset.pose = pose;
    el.heroPreview.src = heroArtUrl(store.character, pose);
    previewTimer = setTimeout(resetPreview, 850);
  }

  function canRunAs(id) {
    return freeRehearsal || starters.has(id) || roster.get(id)?.playable === true;
  }

  async function refreshCollection() {
    if (freeRehearsal || document.hidden || el.screenHome.hidden) return;
    if (siteFrame && site?.mode !== "account") return;
    const request = ++collectionRequest;
    try {
      const response = await fetch("/api/word-run/collection", { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error("Collection indisponible");
      const result = await response.json();
      if (request !== collectionRequest) return;
      member = result.member === true;
      const entries = member && Array.isArray(result.characters) ? result.characters : [];
      roster = new Map(entries.map(c => [c.id, c]));
      collectionUnavailable = false;
      if (!pickedHero) {
        const worn = entries.find(c => c.equipped && canRunAs(c.id) && CHARACTERS.some(hero => hero.id === c.id));
        store.character = worn?.id || (canRunAs(store.character) ? store.character : "maya");
        crewPage = Math.floor(CHARACTERS.findIndex(c => c.id === store.character) / 6);
      }
    } catch {
      if (request !== collectionRequest) return;
      roster.clear();
      member = false;
      collectionUnavailable = true;
      if (!pickedHero && !starters.has(store.character)) {
        store.character = "maya";
        crewPage = 0;
      }
    }
    waitingForRoster = false;
    renderCharacterAndShop();
  }

  function changeCrewPage(direction) {
    const count = Math.ceil(CHARACTERS.length / 6);
    crewPage = (crewPage + direction + count) % count;
    renderCharacterAndShop();
  }

  function renderCharacterAndShop() {
    const remainingWallet = Math.max(0, store.wallet - selectedBoostCost());
    el.homeWallet.innerHTML = `${svgIcon("ring", "ico is-gold")}<span>${store.wallet} pièce${store.wallet > 1 ? "s" : ""} de piste</span>`;

    const curChar = CHARACTERS.find(c => c.id === store.character) || CHARACTERS[0];
    if (el.heroPreview.dataset.character !== curChar.id) {
      el.heroPreview.dataset.character = curChar.id;
      resetPreview();
      nextPose = "jump";
      el.poseDemo.textContent = "Essayer le saut";
    }
    el.heroBadgeName.textContent = curChar.name;
    el.heroBadgePerk.textContent = curChar.perk;

    if (el.charGrid.dataset.page !== String(crewPage)) {
      el.charGrid.dataset.page = String(crewPage);
      $("crew-page").textContent = (crewPage+1) + " / " + Math.ceil(CHARACTERS.length/6);
      el.charGrid.innerHTML = CHARACTERS.slice(crewPage*6, crewPage*6+6).map(c => `
        <button type="button" data-char="${c.id}" class="char-btn" title="${escapeHtml(c.role)}">
          <img class="char-avatar" src="${c.face}" alt="" width="28" height="32">
          <span>${c.name}</span>
        </button>`).join("");
    }
    for (const btn of el.charGrid.children) {
      const selected = btn.dataset.char === curChar.id;
      const hero = CHARACTERS.find(c => c.id === btn.dataset.char);
      btn.toggleAttribute("data-locked", !canRunAs(hero.id));
      btn.setAttribute("aria-label", hero.name + (canRunAs(hero.id) ? "" : " · à recruter"));
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-pressed", String(selected));
    }

    if (el.boostGrid) {
      el.boostGrid.innerHTML = SHOP_BOOSTS.map(b => {
        const armed = selectedBoosts.has(b.id);
        const affordable = armed || remainingWallet >= b.cost;
        return `<button type="button" data-boost="${b.id}" class="shop-btn ${armed ? "is-armed" : ""}" ${affordable ? "" : "disabled"} aria-pressed="${armed}" title="${b.desc}">
          ${svgIcon(b.icon, "ico shop-ico")}
          <span class="shop-name">${b.name}</span>
          <span class="shop-tag">${armed ? "Prêt" : b.cost}</span>
        </button>`;
      }).join("");
    }

    if (el.cosmeticGrid) {
      el.cosmeticGrid.innerHTML = SHOP_COSMETICS.map(c => {
        const owned = store.ownedCosmetics.includes(c.id);
        const equipped = store.equippedCosmetics.includes(c.id);
        const canBuy = owned || store.wallet >= c.cost;
        const tag = equipped ? "Actif" : owned ? "Mettre" : String(c.cost);
        return `<button type="button" data-cosmetic="${c.id}" class="shop-btn ${equipped ? "is-armed" : owned ? "is-owned" : ""}" ${canBuy ? "" : "disabled"} aria-pressed="${equipped}" title="${c.desc}">
          ${svgIcon(c.icon, "ico shop-ico")}
          <span class="shop-name">${c.name}</span>
          <span class="shop-tag">${tag}</span>
        </button>`;
      }).join("");
    }

    const canPlay = canRunAs(curChar.id);
    const entry = roster.get(curChar.id), notice = $("crew-state"), shop = $("crew-shop");
    el.btnStart.hidden = !canPlay;
    el.btnStart.disabled = waitingForRoster || (siteFrame && (!site?.mode || Boolean(pendingChoice)));
    shop.hidden = canPlay || site?.mode === "classroom";
    shop.href = entry?.key ? "/boutique?objet=" + encodeURIComponent(entry.key) : "/boutique?categorie=personnages";
    shop.textContent = member ? "Recruter " + curChar.name + " dans la boutique" : "Ouvrir la boutique";
    notice.textContent = waitingForRoster ? "Chargement de tes personnages…" :
      collectionUnavailable ? "Collection indisponible. Maya et Sam restent jouables." :
      !canPlay && entry ? `Niveau ${entry.level} · ${entry.gold} pièces d’or dans la boutique.` :
      !canPlay ? "Connecte-toi pour retrouver tes personnages." :
      freeRehearsal ? "Essai libre · tous les personnages sont jouables." :
      member && !starters.has(curChar.id) ? "Personnage de ta collection." : "";
    notice.hidden = !notice.textContent;
    const boostCost = selectedBoostCost();
    el.btnStart.textContent = boostCost > 0 ? `Jouer · ${boostCost} pièces` : "Jouer";
    $("crew-choice").textContent = curChar.name + " · " + (BIOMES.find(place => place.id === store.place) || BIOMES[0]).name;
  }

  function compareLevels() {
    const place = BIOMES.find(item => item.id === store.place) || BIOMES[0];
    const examples = $("level-examples");
    $("level-place").textContent = "Mots du lieu « " + place.name + " » et exemples de grammaire";
    examples.replaceChildren();
    for (let tier = 1; tier < CEFR_LABELS.length; tier++) {
      const { word, fr } = WORLD_WORDS[place.id][tier - 1][0];
      const grammar = WORD_RUN_BANK.gates[tier].find(question => question[0] === "grammar" && question[6]?.example);
      const row = examples.insertRow();
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = CEFR_LABELS[tier];
      if (tier === store.level) row.setAttribute("aria-current", "true");
      row.append(name);
      const english = document.createElement("strong");
      english.lang = "en";
      english.textContent = word;
      row.insertCell().append(english, document.createElement("br"), fr);
      const example = document.createElement("span");
      example.lang = "en";
      example.textContent = grammar[1].replace("___", grammar[3]);
      row.insertCell().append(LEVEL_TOPICS[tier], document.createElement("br"), example);
    }
    $("level-progression").textContent = "Tu gardes le niveau " + CEFR_LABELS[store.level] +
      " pour le vocabulaire et la grammaire dans tous les mondes.";
    el.levelGuide.showModal();
  }

  function updateHomeMeta() {
    const lvl = store.level;
    const sp = WORD_RUN_BANK.spell[lvl].length;
    const gt = WORD_RUN_BANK.gates[lvl].length;
    const rd = WORD_RUN_BANK.riddles[lvl].length;
    const cefr = CEFR_LABELS[lvl];
    const support = languageSupport(lvl);
    const letters = support.lettersPerRow + " lettres par rangée";
    if (store.mode === "letters") {
      el.levelSummary.textContent = "Épeler des mots comme " + WORD_RUN_BANK.spell[lvl][0][0].toLowerCase() + " · " + letters;
      el.bankSummary.textContent = `${cefr} : ${sp} mots anglais à épeler en attrapant les lettres.`;
    } else if (store.mode === "words") {
      el.levelSummary.textContent = LEVEL_TOPICS[lvl] + (support.previewWords ? " · Traductions avec modèle" : " · Traductions de mémoire");
      el.bankSummary.textContent = `${cefr} : ${gt} défis vocabulaire, grammaire et familles de mots.`;
    } else if (store.mode === "riddles") {
      el.levelSummary.textContent = "Deviner des mots comme " + WORD_RUN_BANK.riddles[lvl][0][2] + " · 3 passages au choix";
      el.bankSummary.textContent = `${cefr} : ${rd} énigmes anglaises pour ouvrir les portails.`;
    } else {
      el.levelSummary.textContent = LEVEL_TOPICS[lvl] + " · " + letters;
      el.bankSummary.textContent = `${cefr} : ${sp} mots · ${gt} défis grammaire/vocabulaire · ${rd} énigmes.`;
    }

    const best = store.bestByLevel[siteFrame ? lvl + "/" + store.mode : String(lvl)];
    el.homeBest.hidden = !(best && best.score > 0);
    el.homeBest.textContent = el.homeBest.hidden ? "" : `Record ${cefr} · ${best.score} pts · Monde ${best.world}`;
    el.activeMode.textContent = MODE_LABELS[store.mode];
    showStartPlace();

    for (const btn of el.levelGrid.querySelectorAll("button[data-level]")) {
      const active = Number(btn.dataset.level) === lvl;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    for (const btn of el.modeGrid.querySelectorAll("button[data-mode]")) {
      const active = btn.dataset.mode === store.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    renderCharacterAndShop();
  }

  function updateHud(state) {
    const cue = state.trailCue;
    if (cue !== displayedTrailCue) {
      displayedTrailCue = cue;
      guideNeedsMeasure = true;
      el.bubble.toggleAttribute("data-trail", Boolean(cue));
      el.trailInstruction.hidden = !cue;
      if (cue) {
        el.trailTitle.textContent = cue.title;
        el.trailAction.textContent = cue.action;
      }
    }
    const biome = BIOMES[state.biomeIndex % BIOMES.length];
    const pStar = Math.ceil(state.starTimer);
    const pMag = Math.ceil(state.tempMagnetTimer);
    const pDbl = Math.ceil(state.doubleTimer);
    const pTri = Math.ceil(state.tripleJumpTimer);
    const key = [
      state.world, state.tier, state.hearts, state.shield ? 1 : 0,
      state.coinGauge, state.score, state.combo, state.stars,
      pStar, pMag, pDbl, pTri,
    ].join("|");
    if (key === lastHudKey) return;
    lastHudKey = key;

    el.hudWorld.textContent = `Monde ${state.world}`;
    el.hudWorld.title = biome.name;
    el.hudCefr.textContent = CEFR_LABELS[state.tier];
    el.hudScore.textContent = String(state.score);
    el.hudStars.innerHTML = `${svgIcon("star", "ico is-gold")}<span>${state.stars}</span>`;
    el.hudCoins.innerHTML = `${svgIcon("ring", "ico is-gold")}<span>${state.coinGauge}/${COIN_GAUGE_MAX}</span>`;
    if (el.hudCoinBar) {
      el.hudCoinBar.style.width = Math.min(100, Math.round((state.coinGauge / COIN_GAUGE_MAX) * 100)) + "%";
    }

    if (state.combo >= 2) {
      el.hudCombo.textContent = `×${state.combo}`;
      el.hudCombo.hidden = false;
    } else {
      el.hudCombo.hidden = true;
    }

    const heartsHtml = [];
    for (let i = 0; i < 3; i++) {
      heartsHtml.push(`<span class="heart ${i < state.hearts ? "is-full" : "is-empty"}">${svgIcon("heart", "ico")}</span>`);
    }
    if (state.shield) heartsHtml.push(`<span class="shield-badge" title="Bouclier actif">${svgIcon("shield", "ico")}</span>`);
    el.hudHearts.innerHTML = heartsHtml.join("");
    el.hudHearts.setAttribute("aria-label", `${state.hearts} ${state.hearts > 1 ? "cœurs" : "cœur"} sur 3`);

    // Active '?' Mystery Box power-up timers!
    if (el.hudPowers) {
      const chips = [];
      if (pStar > 0) chips.push(`<span class="pwr-chip is-star">${svgIcon("star", "ico")} ${pStar}s</span>`);
      if (pDbl > 0) chips.push(`<span class="pwr-chip is-dbl">×2 ${pDbl}s</span>`);
      if (pMag > 0) chips.push(`<span class="pwr-chip is-mag">${svgIcon("magnet", "ico")} ${pMag}s</span>`);
      if (pTri > 0) chips.push(`<span class="pwr-chip is-tri">${svgIcon("wings", "ico")} 3× ${pTri}s</span>`);
      el.hudPowers.innerHTML = chips.join("");
      el.hudPowers.hidden = chips.length === 0;
    }
  }

  // Keep the reading panel in sync with the current challenge.
  function updateBubbleContent(state) {
    const ch = state.challenge;
    if (!ch) return;
    const introduce = isModelOnApproach(state);
    const key = [ch.id, state.phase, ch.progress, ch.hintOpen, state.inFocus, introduce].join("|");
    if (key === lastBubbleKey) return;
    lastBubbleKey = key;
    guideNeedsMeasure = true;
    el.bubble.dataset.kind = ch.kind;
    el.bubble.toggleAttribute("data-model", Boolean(introduce || state.phase === "study"));
    el.bubble.classList.toggle("is-focus", state.inFocus);
    el.bubbleFocusTag.hidden = !state.inFocus;
    el.btnBubbleDash.hidden = !state.inFocus;
    el.touchCues.hidden = state.phase !== "run";
    el.bubbleContext.hidden = !ch.cue;
    el.bubbleContext.textContent = ch.cue || "";
    el.routeMap.hidden = !ch.choices || introduce;

    if (ch.kind === "spell" || introduce) {
      const studying = state.phase === "study";
      const spelling = ch.kind === "spell";
      el.bubbleKind.textContent = studying || introduce ? "À mémoriser" : "Épelle en anglais";
      el.bubblePrompt.lang = "fr";
      if (studying || introduce) {
        const model = document.createElement("strong");
        model.lang = "en";
        model.textContent = spelling ? ch.word.toLowerCase() : ch.answer;
        el.bubblePrompt.replaceChildren(model, " · " + (spelling ? ch.fr : ch.answerFr));
      } else {
        el.bubblePrompt.textContent = `« ${ch.fr} »`;
      }
      const showHintChar = studying;
      el.bubbleSlots.hidden = !spelling || introduce && !studying;
      el.bubbleSlots.innerHTML = (ch.word || "").split("").map((letter, idx) => {
        if (idx < ch.progress) return `<span class="slot is-done">${letter}</span>`;
        if (idx === ch.progress) {
          return showHintChar
            ? `<span class="slot is-now is-hint">${letter}</span>`
            : `<span class="slot is-now">?</span>`;
        }
        return `<span class="slot">·</span>`;
      }).join("");
      el.bubbleHintText.hidden = !studying;
      el.bubbleHintText.textContent = studying ? "La course est en pause." : "";
      el.btnBubbleHint.hidden = false;
      el.btnBubbleHint.textContent = studying ? "Reprendre" : introduce ? "Prendre le temps" : "Revoir le mot";
      return;
    }
    el.bubbleKind.textContent = ch.subKind === "context" ? "Réutilise le mot du lieu" : ch.kind === "riddle" ? "Énigme" : ch.subKind === "grammar" ? "Complète la phrase" : ch.subKind === "family" ? "Famille de mots" : "Traduis en anglais";
    el.bubblePrompt.lang = ch.kind === "riddle" || ch.subKind === "grammar" || ch.subKind === "context" ? "en" : "fr";
    el.bubbleSlots.hidden = true;
    if (ch.prompt.includes("___")) {
      const blank = document.createElement("span");
      blank.className = "blank-pill";
      blank.setAttribute("aria-label", "mot manquant");
      blank.textContent = "…";
      const [before, after] = ch.prompt.split("___");
      el.bubblePrompt.replaceChildren(before, blank, after);
    } else {
      el.bubblePrompt.textContent = ch.prompt;
    }
    el.btnBubbleHint.hidden = true;
    el.bubbleHintText.hidden = true;
    el.routeMap.toggleAttribute("data-phrases", ch.choices.some(choice => choice.en.length > 15));
    el.routeMap.replaceChildren(...ch.choices.map((choice, index) => {
      const item = document.createElement("li");
      const lane = document.createElement("span");
      lane.className = "route-height";
      lane.textContent = ["▲ Haut", "◆ Milieu", "▼ Bas"][index];
      const word = document.createElement("strong");
      word.lang = "en";
      word.textContent = choice.en;
      item.append(lane, word);
      return item;
    }));
  }

  function showCoachModal(card) {
    if (!card || !el.coachModal) return;
    activePointers.clear();
    el.coachKind.textContent = card.course ? `Grammaire · Cours ${card.course}` : `Comprendre son erreur · ${card.kind}`;
    el.coachLife.toggleAttribute("data-shield", card.shieldUsed);
    const cost = card.shieldUsed ? "Bouclier utilisé" : "−1 cœur";
    el.coachLife.innerHTML = svgIcon(card.shieldUsed ? "shield" : "heart") + cost + " · " + card.hearts + "/3";
    el.coachChosen.innerHTML = `<span class="coach-pill-lbl">Ton choix</span><strong>${escapeHtml(card.chosenEn)}</strong>${card.chosenFr ? `<small>${escapeHtml(card.chosenFr)}</small>` : ""}`;
    el.coachAnswer.innerHTML = `<span class="coach-pill-lbl">Bonne réponse</span><strong>${escapeHtml(card.answerEn)}</strong>${card.answerFr ? `<small>${escapeHtml(card.answerFr)}</small>` : ""}`;

    if (card.filledSentence) {
      el.coachSentence.innerHTML = escapeHtml(card.filledSentence).replace(
        /\[([^\]]+)\]/g,
        '<span class="coach-hl">$1</span>'
      );
      el.coachSentence.hidden = false;
    } else {
      el.coachSentence.textContent = card.prompt;
      el.coachSentence.hidden = !card.prompt;
    }
    el.coachWhy.textContent = card.why;
    const courseTitle = WORD_RUN_BANK.courseTitles[card.course];
    el.coachTip.textContent = card.retryTip || (courseTitle ? "À revoir dans les cours · " + courseTitle : "");
    el.coachTip.hidden = !el.coachTip.textContent;
    el.btnCoachContinue.textContent = card.isLastHeart ? "J’ai compris · Voir le bilan" : "Continuer la course";
    el.btnCoachContinue.disabled = true;
    el.coachModal.hidden = false;
    // A tap already in flight when the card appears belongs to the course.
    setTimeout(() => {
      if (el.coachModal.hidden || run?.coachCard !== card) return;
      el.btnCoachContinue.disabled = false;
      el.btnCoachContinue.focus({ preventScroll: true });
    }, 320);
  }

  function handleCoachContinue() {
    if (!run || run.phase !== "coach" || el.btnCoachContinue.disabled) return;
    el.coachModal.hidden = true;
    dismissCoach(run);
    lastHudKey = "";
    lastBubbleKey = "";
    lastTs = performance.now();
    if (run.phase === "over") {
      finishRun();
    }
  }

  function updateToast(state) {
    const key = state.toast ? state.toast.kind + "|" + state.toast.text : "";
    if (key === lastToastKey) return;
    lastToastKey = key;
    if (!state.toast) {
      el.toast.hidden = true;
      return;
    }
    el.toast.hidden = false;
    el.toast.dataset.kind = state.toast.kind;
    el.toast.textContent = state.toast.text;
  }

  function startNewRun() {
    if (waitingForRoster || !canRunAs(store.character) || pendingChoice) return;
    const choice = {
      level: store.level, mode: store.mode, character: store.character, startPlace: store.place,
      boosts: [...selectedBoosts], cost: selectedBoostCost(), cosmetics: [...store.equippedCosmetics],
    };
    if (!siteFrame) { launchRun(choice); return; }
    if (!site?.begin(choice.level, choice.mode)) return;
    // Keep the browser's user gesture while the site opens the score session.
    if (site.mode !== "classroom") prepareMusic();
    pendingChoice = choice;
    cancelAnimationFrame(rafId);
    stopMusic();
    run = null;
    paused = false;
    el.pauseModal.hidden = true;
    setScreen("home");
    el.screenHome.querySelector(".welcome-layout").inert = true;
    $("site-start-status").hidden = false;
    $("site-start-status").textContent = "Ouverture de ta partie…";
    el.btnStart.disabled = true;
  }

  function launchRun(choice) {
    cancelAnimationFrame(rafId);
    resetPreview();
    activePointers.clear();
    paused = false;
    el.pauseModal.hidden = true;
    if (el.coachModal) el.coachModal.hidden = true;
    lastHudKey = "";
    lastBubbleKey = "";
    lastToastKey = "__init__";
    guideBottom = null;
    guideTime = null;

    const activeBoostList = [];
    if (choice.cost > 0 && store.wallet >= choice.cost) {
      store.wallet -= choice.cost;
      activeBoostList.push(...choice.boosts);
      saveStore(store);
    }
    selectedBoosts.clear();

    runStartPlace = choice.startPlace;
    run = createRun({
      level: choice.level,
      mode: choice.mode,
      character: choice.character,
      startPlace: choice.startPlace,
      boosts: activeBoostList,
      cosmetics: choice.cosmetics,
      reviewKeys: store.reviewKeys,
      drawHistory,
      bank: WORD_RUN_BANK,
    });

    el.stage.setAttribute("aria-label", "Course avec " + run.charSpec.name);
    setScreen("play");
    el.stage.focus({ preventScroll: true });
    const touchDevice = window.matchMedia("(any-pointer: coarse)").matches;
    el.cueDive.textContent = touchDevice ? "À gauche · Glisser" : "↓ · Glisser";
    el.cueJump.textContent = touchDevice ? "À droite · Sauter" : "Espace · Sauter";
    el.touchCues.classList.remove("is-dim");
    updateHud(run);
    updateBubbleContent(run);
    updateToast(run);
    fitReadingPanel();
    drawCourse();

    startMusic(run.biomeIndex);
    updateMusicMood({ biomeIndex: run.biomeIndex, inFocus: false, starActive: false });

    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function openPause() {
    if (!run || !["run","study"].includes(run.phase) || paused) return;
    paused = true;
    activePointers.clear();
    releaseJump(run);
    releaseDive(run);
    setDash(run, false);
    stopMusic();
    const biome = BIOMES[run.biomeIndex % BIOMES.length];
    const minutes = Math.floor(run.t / 60), seconds = String(Math.floor(run.t % 60)).padStart(2, "0");
    const pace = (run.baseSpeed / speedForTime(0)).toLocaleString("fr-FR", { maximumFractionDigits: 2 });
    el.pauseSummary.textContent = `${run.charSpec.name} · Monde ${run.world} (${biome.name}) · ${run.score} pts · ${run.coins} pièces · ${minutes} min ${seconds} s · Vitesse de piste ×${pace}`;
    syncMusicButtons();
    el.pauseModal.hidden = false;
    el.btnResume.focus();
  }

  function closePause() {
    if (!paused) return;
    paused = false;
    el.pauseModal.hidden = true;
    if (run && isMusicOn()) startMusic(run.biomeIndex);
    lastTs = performance.now();
  }

  function renderReviewCard() {
    if (!reviewDeck.length) return;
    const item = reviewDeck[reviewIdx % reviewDeck.length];
    el.reviewCounter.textContent = `${(reviewIdx % reviewDeck.length) + 1} / ${reviewDeck.length}`;
    el.reviewPrompt.textContent = item.prompt ? [item.cue, item.prompt].filter(Boolean).join(" ") : "Comment dit-on « " + item.fr + " » en anglais ?";
    reviewAssisted = false;
    el.reviewResponse.value = "";
    el.reviewFeedback.textContent = "";
    el.reviewAnswer.textContent = item.sentence || item.en;
    el.reviewAnswer.hidden = true;
    el.btnReviewReveal.hidden = false;
  }

  function renderReceipt(result) {
    const { state } = result;
    const status = el.endRewards;
    status.dataset.state = state;
    status.removeAttribute("data-xp");
    status.removeAttribute("data-gold");
    el.btnReplay.disabled = state === "pending";
    el.btnBackHome.disabled = state === "pending";
    $("btn-score-retry").hidden = state !== "error" || !result.retryable;
    const link = $("run-ranking");
    link.hidden = !site?.rankingUrl || site.mode === "classroom";
    if (!link.hidden) link.href = site.rankingUrl;
    if (state === "saved") {
      const { xpEarned, goldEarned } = result.rewards;
      status.dataset.xp = String(xpEarned);
      status.dataset.gold = String(goldEarned);
      const text = ["Course enregistrée", "+" + xpEarned + " XP", "+" + goldEarned + " or"];
      if (result.recordEligible === false) {
        text.push("Attrape une bonne lettre ou réussis une réponse pour entrer au classement.");
      } else if (Number.isFinite(result.personalBest)) {
        text.push("Ton record sur ce parcours est de " + result.personalBest + " points.");
      }
      if (result.dailyChallenge?.bonusGranted) {
        text.push("Défi du jour réussi (+" + result.dailyChallenge.xpBonus + " XP et +" + result.dailyChallenge.goldBonus + " or).");
      }
      status.textContent = text.join(" · ");
      el.endRecord.hidden = !result.isNewPersonalBest;
    } else if (state === "guest") {
      status.textContent = "Course en invité. Connecte-toi pour enregistrer tes prochains scores au classement.";
    } else if (state === "classroom") {
      status.textContent = "Course en classe terminée. Tu peux revoir les mots rencontrés dans ton carnet.";
    } else if (state === "error") {
      status.textContent = result.error || "Le score n’a pas pu être enregistré.";
    } else {
      status.textContent = "Enregistrement de ton score…";
    }
  }

  function finishRun(manualReason) {
    if (!run || el.screenPlay.hidden) return;
    cancelAnimationFrame(rafId);
    paused = false;
    el.pauseModal.hidden = true;
    if (el.coachModal) el.coachModal.hidden = true;
    stopMusic();
    run.phase = "over";
    if (manualReason) run.endReason = manualReason;

    const earnedCoins = run.coins;
    store.wallet += earnedCoins;

    const lvlKey = siteFrame ? run.startLevel + "/" + run.mode : String(run.startLevel);
    const prevBest = store.bestByLevel[lvlKey] || { score: 0, world: 1, stars: 0 };
    const isRecord = run.score > prevBest.score;
    store.bestByLevel[lvlKey] = {
      score: Math.max(prevBest.score, run.score),
      world: Math.max(prevBest.world, run.world),
      stars: Math.max(prevBest.stars, run.stars),
    };
    store.reviewKeys = Array.from(run.reviewKeys).slice(-60);
    saveStore(store);

    const solvedTotal = run.wordsCompleted + run.gatesSolved + run.riddlesSolved;

    el.endTitle.textContent = run.world >= 3 || solvedTotal >= 5
      ? `Superbe expédition avec ${run.charSpec.name} !`
      : `Belle course avec ${run.charSpec.name} !`;
    el.endSub.textContent = run.endReason || "Course terminée.";
    el.endRecord.hidden = site?.mode === "account" || !isRecord || run.score <= 0;

    el.endStats.innerHTML = [
      ["Score", String(run.score)],
      ["Monde", `${run.world} (${CEFR_LABELS[run.tier]})`],
      ["Défis réussis", String(solvedTotal)],
      ["Étoiles", String(run.stars)],
      ["Combo max", `×${run.maxCombo}`],
      ["Pièces de piste", String(earnedCoins)],
    ].map(([label, val]) => `<div class="stat-card"><span class="stat-label">${label}</span><strong class="stat-val">${val}</strong></div>`).join("");

    el.endCoinsBanner.innerHTML = `${svgIcon("ring", "ico is-gold")}<span>Ton atelier dispose de <strong>${store.wallet} pièces de piste</strong> pour les pouvoirs et les accessoires.</span>`;
    if (site) {
      renderReceipt({ state: site.mode === "account" ? "pending" : site.mode });
      site.finish(run, runStartPlace);
    } else if (freeRehearsal) {
      const rewards = computeWordRunRewards(run);
      el.endRewards.textContent = "Estimation pour cette course d’essai · +" + rewards.xp + " XP · +" + rewards.gold + " or";
    } else {
      el.endRewards.textContent = "Course d’essai sur cet appareil.";
    }

    const byPrompt = new Map();
    for (const item of run.journal) byPrompt.set(item.key, item);
    const entries = Array.from(byPrompt.values());
    reviewDeck = entries.slice().sort((a, b) => Number(a.ok) - Number(b.ok));
    reviewIdx = 0;
    $("journal-box").open = false;

    if (entries.length > 0) {
      el.reviewBox.hidden = false;
      el.reviewBox.open = false;
      renderReviewCard();
      el.journalEmpty.hidden = true;
      el.journalBody.innerHTML = "";
      for (const item of entries) {
        const tr = document.createElement("tr");
        tr.className = item.ok ? "is-ok" : "is-miss";
        const tdEn = document.createElement("td");
        tdEn.innerHTML = `<strong>${escapeHtml(item.sentence || item.en)}</strong>`;
        const tdFr = document.createElement("td");
        tdFr.textContent = item.fr || "—";
        const tdKind = document.createElement("td");
        tdKind.textContent = item.kind;
        const tdRes = document.createElement("td");
        tdRes.className = "col-res";
        tdRes.textContent = item.ok ? "Réussi" : item.assisted ? "Avec aide" : "À revoir";
        tr.append(tdEn, tdFr, tdKind, tdRes);
        el.journalBody.appendChild(tr);
      }
    } else {
      el.reviewBox.hidden = true;
      el.journalEmpty.hidden = false;
      el.journalBody.innerHTML = "";
    }

    updateHomeMeta();
    setScreen("end");
    el.btnReplay.focus();
  }

  function loop(ts) {
    if (!run) return;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if (!paused && run.phase === "run") {
      const challengeKind = run.challenge.kind;
      const contacts = stepRun(run, dt);
      if (site?.mode === "classroom") {
        for (const contact of contacts) {
          if (contact.kind === "wrong") site.answer(false);
          else if (contact.kind === "letter" || (contact.kind === "word" && challengeKind !== "spell")) site.answer(true);
        }
      }
      updateMusicMood({ biomeIndex: run.biomeIndex, inFocus: run.inFocus || run.phase === "coach", starActive: run.starTimer > 0 });
      if (run.t > 4.5 && !el.touchCues.classList.contains("is-dim")) {
        el.touchCues.classList.add("is-dim");
      }
      updateHud(run);
      updateBubbleContent(run);
      updateToast(run);
      drawCourse();
      if (run.phase === "coach" && run.coachCard) {
        showCoachModal(run.coachCard);
      } else if (run.phase === "over") {
        finishRun();
        return;
      }
    } else {
      updateMusicMood({ biomeIndex: run.biomeIndex, inFocus: true, starActive: false });
      drawCourse();
    }

    rafId = requestAnimationFrame(loop);
  }

  // Character selection & Shop clicks
  $("place-prev").addEventListener("click", () => changeStartPlace(-1));
  $("place-next").addEventListener("click", () => changeStartPlace(1));
  el.poseDemo.addEventListener("click", demonstratePose);
  $("crew-prev").addEventListener("click", () => changeCrewPage(-1));
  $("crew-next").addEventListener("click", () => changeCrewPage(1));
  window.addEventListener("pageshow", event => { if (event.persisted) void refreshCollection(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) void refreshCollection(); });
  el.charGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-char]");
    if (!btn) return;
    pickedHero = true;
    store.character = btn.dataset.char;
    if (canRunAs(store.character)) saveStore(store);
    renderCharacterAndShop();
  });

  el.boostGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-boost]");
    if (!btn || btn.disabled) return;
    const id = btn.dataset.boost;
    if (selectedBoosts.has(id)) selectedBoosts.delete(id);
    else selectedBoosts.add(id);
    renderCharacterAndShop();
  });

  el.cosmeticGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-cosmetic]");
    if (!btn || btn.disabled) return;
    const id = btn.dataset.cosmetic;
    const spec = SHOP_COSMETICS.find(c => c.id === id);
    if (!spec) return;
    if (!store.ownedCosmetics.includes(id)) {
      if (store.wallet < spec.cost) return;
      store.wallet -= spec.cost;
      store.ownedCosmetics.push(id);
      store.equippedCosmetics.push(id);
    } else if (store.equippedCosmetics.includes(id)) {
      store.equippedCosmetics = store.equippedCosmetics.filter(x => x !== id);
    } else {
      store.equippedCosmetics.push(id);
    }
    saveStore(store);
    renderCharacterAndShop();
  });

  $("compare-levels").addEventListener("click", compareLevels);
  el.levelGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-level]");
    if (!btn) return;
    store.level = Number(btn.dataset.level);
    saveStore(store);
    updateHomeMeta();
  });

  el.modeGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-mode]");
    if (!btn) return;
    store.mode = btn.dataset.mode;
    saveStore(store);
    updateHomeMeta();
  });

  el.btnStart.addEventListener("click", startNewRun);
  el.btnHomeMusic.addEventListener("click", toggleMusic);
  el.btnMusic.addEventListener("click", toggleMusic);
  el.btnPauseMusic.addEventListener("click", toggleMusic);
  el.btnPause.addEventListener("click", openPause);
  el.btnResume.addEventListener("click", closePause);
  el.btnPauseRestart.addEventListener("click", startNewRun);
  el.btnPauseEnd.addEventListener("click", () => finishRun("Partie arrêtée depuis la pause."));
  el.btnCoachContinue?.addEventListener("click", handleCoachContinue);
  el.btnReplay.addEventListener("click", startNewRun);
  $("btn-score-retry").addEventListener("click", () => {
    renderReceipt({ state: "pending" });
    site?.retry();
  });
  function returnToSetup() {
    cancelAnimationFrame(rafId);
    stopMusic();
    run = null;
    paused = false;
    activePointers.clear();
    el.pauseModal.hidden = true;
    if (el.coachModal) el.coachModal.hidden = true;
    updateHomeMeta();
    setScreen("home");
    el.btnStart.focus();
  }
  el.btnBackHome.addEventListener("click", returnToSetup);

  // Hero bubble controls
  el.btnBubbleHint.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!run || paused) return;
    toggleChallengeHint(run);
    updateBubbleContent(run);
  });
  el.btnBubbleDash.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (run && !paused) setDash(run, true);
  });
  el.btnBubbleDash.addEventListener("pointerup", (e) => {
    e.stopPropagation();
    if (run) setDash(run, false);
  });
  el.btnBubbleDash.addEventListener("pointerleave", () => {
    if (run) setDash(run, false);
  });

  el.reviewBox.addEventListener("toggle", () => {
    if (el.reviewBox.open) $("journal-box").open = false;
  });
  $("journal-box").addEventListener("toggle", () => {
    if ($("journal-box").open) el.reviewBox.open = false;
  });

  // Self-test buttons
  el.reviewForm.addEventListener("submit", event => {
    event.preventDefault();
    const item = reviewDeck[reviewIdx % reviewDeck.length];
    if (!item) return;
    const normalized = value => value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").replace(/[.!?]+$/, "");
    const answer = normalized(el.reviewResponse.value);
    const correct = [item.en, item.sentence].filter(Boolean).some(value => normalized(value) === answer);
    if (!correct || !reviewAssisted) {
      const due = new Set(store.reviewKeys);
      if (correct) due.delete(item.key);
      else due.add(item.key);
      store.reviewKeys = [...due].slice(-60);
      saveStore(store);
    }
    if (!correct) reviewAssisted = true;
    el.reviewFeedback.textContent = correct ? "Bonne réponse !" : "Essaie encore, ou affiche la correction.";
    el.reviewAnswer.hidden = !correct;
    el.btnReviewReveal.hidden = correct;
  });
  el.btnReviewReveal.addEventListener("click", () => {
    reviewAssisted = true;
    const item = reviewDeck[reviewIdx % reviewDeck.length];
    if (item) {
      store.reviewKeys = [...new Set([...store.reviewKeys, item.key])].slice(-60);
      saveStore(store);
    }
    el.reviewAnswer.hidden = false;
    el.btnReviewReveal.hidden = true;
  });
  el.btnReviewNext.addEventListener("click", () => {
    reviewIdx++;
    renderReviewCard();
  });

  // Keyboard controls
  window.addEventListener("keydown", (e) => {
    if (el.screenPlay.hidden) return;
    if (run && run.phase === "coach") {
      if (!e.repeat && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        handleCoachContinue();
      }
      return;
    }
    if ((e.code === "Escape" && (paused || run?.phase !== "study")) || e.code === "KeyP") {
      e.preventDefault();
      if (paused) closePause();
      else openPause();
      return;
    }
    if (paused || !run) return;
    if (run.phase === "study") {
      if (!e.repeat && (e.code === "KeyH" || e.code === "Escape" || ((e.code === "Space" || e.code === "Enter") && (e.target === el.btnBubbleHint || e.target === document.body)))) {
        e.preventDefault();
        toggleChallengeHint(run);
        updateBubbleContent(run);
      }
      return;
    }
    if (run.phase !== "run") return;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "KeyZ") {
      e.preventDefault();
      if (!e.repeat) {
        pressJump(run);
        el.cueJump.classList.add("is-pressed");
      }
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      e.preventDefault();
      if (!e.repeat) {
        pressDive(run);
        el.cueDive.classList.add("is-pressed");
      }
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      e.preventDefault();
      if (!e.repeat) setDash(run, true);
    } else if (e.code === "KeyH") {
      e.preventDefault();
      toggleChallengeHint(run);
      updateBubbleContent(run);
    }
  });

  window.addEventListener("keyup", (e) => {
    if (!run) return;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "KeyZ") {
      releaseJump(run);
      el.cueJump.classList.remove("is-pressed");
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      releaseDive(run);
      el.cueDive.classList.remove("is-pressed");
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      setDash(run, false);
    }
  });

  // Multi-touch split-screen controls on stage
  el.stage.addEventListener("pointerdown", (e) => {
    if (paused || !run || run.phase !== "run") return;
    if (e.target.closest("button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    const rect = el.stage.getBoundingClientRect();
    const isJumpZone = e.clientX >= rect.left + rect.width * 0.5;
    if (isJumpZone) {
      activePointers.set(e.pointerId, "jump");
      pressJump(run);
      el.cueJump.classList.add("is-pressed");
    } else {
      activePointers.set(e.pointerId, "dive");
      pressDive(run);
      el.cueDive.classList.add("is-pressed");
    }
  });

  function releasePointer(e) {
    const kind = activePointers.get(e.pointerId);
    if (!kind) return;
    activePointers.delete(e.pointerId);
    if (!run) return;
    if (kind === "jump") {
      releaseJump(run);
      el.cueJump.classList.remove("is-pressed");
    } else if (kind === "dive") {
      releaseDive(run);
      el.cueDive.classList.remove("is-pressed");
    }
  }
  window.addEventListener("pointerup", releasePointer);
  window.addEventListener("pointercancel", releasePointer);
  el.stage.addEventListener("contextmenu", (e) => e.preventDefault());

  document.addEventListener("visibilitychange", () => {
    syncPreviewClock();
    if (document.hidden && run && run.phase === "run" && !paused) openPause();
  });
  reducedMotion.addEventListener("change", syncPreviewClock);

  // Text and fonts can reflow without a resize of the stage. Reserve sky
  // for the tallest note only when there is no room alongside the runner.
  function fitReadingPanel() {
    const height = el.stage.clientHeight;
    if (!height) return;
    const width = el.stage.clientWidth;
    const side = width >= 900 && height >= 360;
    el.bubble.toggleAttribute("data-side", side);
    const cardHeight = el.bubble.offsetHeight;
    const minSky = width < height ? 0.32 : 0.25;
    const inset = side ? 0 : Math.min(height * .60, Math.max(0, Math.ceil((cardHeight + 39 - height * minSky) / (1 - minSky))));
    if (guideSize?.width !== width || guideSize?.height !== height) guideBottom = null;
    el.stage.style.setProperty("--reading-inset", inset + "px");
    const clearance = Math.max(13, Math.min(22, height * .027));
    const minimumHeroTop = side ? 5 : Math.max(5, cardHeight + 7 + clearance - inset);
    guideSize = { width, height, cardWidth: el.bubble.offsetWidth, cardHeight, inset, side, clearance, minimumHeroTop };
    guideNeedsMeasure = false;
  }

  // A narrow screen has room above the runner until a coin or obstacle
  // enters the note's column. Anticipate it by a short distance so the guide
  // rises smoothly. During language choices the three lanes stay clear.
  function trailGuideLimit(frame, left, right, bottom) {
    const p = run.player;
    const scaleX = (frame.heroX - frame.heroLeft) / (PAPER_HERO_SIDE / 2);
    const scaleY = (frame.heroY - frame.heroTop) / (PAPER_HERO_SIDE - 48);
    const ahead = Math.min(70, frame.width * .14);
    let limit = bottom;
    function keepClear(x, topY, radius) {
      const center = frame.heroX + (x - p.x) * scaleX;
      const distance = Math.max(0, left - center - radius * scaleX, center - radius * scaleX - right);
      if (distance >= ahead) return;
      const top = frame.heroTop + (topY - p.y + PAPER_HERO_SIDE) * scaleY - 16;
      limit = Math.min(limit, bottom + (top - bottom) * (1 - distance / ahead));
    }
    for (const item of run.items) {
      if (!item.taken) keepClear(item.x, item.y - (item.r || item.h / 2) - 7, item.r || item.w / 2);
    }
    for (const prop of run.props) keepClear(prop.x, prop.y - prop.h, prop.w / 2);
    for (const enemy of run.enemies) {
      if (enemy.alive) keepClear(enemy.x, enemy.y - enemy.h, enemy.w / 2);
    }
    return limit;
  }

  function drawCourse() {
    if (guideNeedsMeasure) fitReadingPanel();
    const frame = view = renderer.draw(run, guideSize?.minimumHeroTop);
    if (!frame || !guideSize) return;
    const { width, height, cardWidth, cardHeight, inset, side, clearance } = guideSize;
    const left = Math.round(Math.max(8, Math.min(width - cardWidth - 8, frame.heroLeft - cardWidth - 3)));
    let bottom = frame.heroTop - clearance;
    if (!side) {
      bottom = run.trailCue ? trailGuideLimit(frame, left, left + cardWidth, bottom) : Math.min(bottom, frame.upperLaneY - 26);
    }
    const target = inset + bottom;
    const now = performance.now();
    if (guideBottom == null || reducedMotion.matches) guideBottom = target;
    else {
      const elapsed = Math.max(0, now - guideTime);
      guideBottom += (target - guideBottom) * -Math.expm1(-elapsed / 85);
      // When the note extends over the runner's column (portrait), its tail
      // must clear the head even at the apex of a second jump.
      guideBottom = Math.min(guideBottom, target);
    }
    guideTime = now;
    const top = Math.round(Math.max(5, Math.min(height - cardHeight - 12, guideBottom - cardHeight)));
    const style = el.bubble.style;
    const transform = `translate3d(${left}px, ${top}px, 0px)`;
    if (style.transform !== transform) style.transform = transform;
    if (!side) {
      const tip = Math.round(Math.max(15, Math.min(cardWidth - 23, frame.heroX - left - 8))) + "px";
      if (style.getPropertyValue("--guide-tail") !== tip) style.setProperty("--guide-tail", tip);
    }
  }
  const readingObserver = new ResizeObserver(fitReadingPanel);
  readingObserver.observe(el.stage);
  readingObserver.observe(el.bubble);

  window.addEventListener("resize", () => {
    fitReadingPanel();
    if (run && !el.screenPlay.hidden) {
      drawCourse();
    }
  });

  // Render pause icon
  if (el.btnPause) el.btnPause.innerHTML = svgIcon("pause");

  if (siteFrame) {
    document.documentElement.classList.add("word-run-embedded");
    el.screenHome.querySelector(".brand-link").target = "_top";
    $("crew-shop").target = "_top";
    site = connectWordRunSite({
      configure(config) {
        storageScope = config.mode === "guest" ? "" : config.storageScope;
        temporaryDraws.clear();
        store = loadStore();
        member = config.mode === "account";
        waitingForRoster = member;
        if (!member && !canRunAs(store.character)) store.character = "maya";
        crewPage = Math.floor(CHARACTERS.findIndex(c => c.id === store.character) / 6);
        updateHomeMeta();
        if (config.mode === "classroom") {
          window.addEventListener("pointerdown", prepareMusic, { once: true });
          window.addEventListener("keydown", prepareMusic, { once: true });
          startNewRun();
        } else if (member) void refreshCollection();
      },
      started() {
        const choice = pendingChoice;
        pendingChoice = null;
        el.screenHome.querySelector(".welcome-layout").inert = false;
        $("site-start-status").hidden = true;
        if (choice) launchRun(choice);
      },
      startFailed() {
        pendingChoice = null;
        el.screenHome.querySelector(".welcome-layout").inert = false;
        $("site-start-status").textContent = "La session n’a pas pu être ouverte. Réessaie de lancer la course.";
        renderCharacterAndShop();
        el.btnStart.focus();
      },
      receipt: renderReceipt,
      returnToSetup,
    });
  }
  if (freeRehearsal || location.hostname.endsWith(".test") || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    window.__WORD_RUN_DEBUG__ = {
      getState: () => run,
      getView: () => view,
      isPaused: () => paused,
      finishNow: () => finishRun("Fin de session test."),
    };
  }

  syncMusicButtons();
  updateHomeMeta();
  setScreen("home");
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootWordRun);
  else bootWordRun();
}
