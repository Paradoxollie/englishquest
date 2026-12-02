/**
 * Pure deterministic 60 FPS simulation engine for Brewmaster: The Quest Kitchen & Lab.
 * - Single continuous A1 -> B2+ Overcooked progression (ZERO global countdown timer, 3 Reputation Hearts)
 * - Real central Cooking/Prep stations (PEEL, SLICE, BOIL, FRY, BAKE, WHISK, CHOP, ROAST, BLEND, STEAM, SIMMER, SEAR, GLAZE, MARINATE)
 * - Wide spatial separation between Customer Counter (top) and Left/Right Stations (y >= 204)
 * - Full 4-table Alchemy Lab continuous loop (Phrasals I -> Collocations -> Phrasals II -> Word Alchemy)
 */

import { getStageForRun, getStartStageIdxForCefr } from "./campaigns.mjs";
import { CUSTOMER_HAPPY_LINES, CUSTOMER_VIP_LINES, HEROES, HEROES_BY_ID } from "./characters.mjs";
import {
  applyCafeTwist,
  evaluateKitchenTray,
  generateKitchenOrder,
  KITCHEN_ITEMS,
  PREP_VERBS,
} from "./content-cafe.mjs";
import { ALCHEMY_TABLES, evaluateLabBrew, formatLabRecipeLabel, pickLabRecipe } from "./content-lab.mjs";

export const WORLD_W = 960;
export const WORLD_H = 540;

export const FLOOR_MIN_X = 148;
export const FLOOR_MAX_X = 812;
export const FLOOR_MIN_Y = 152;
export const FLOOR_MAX_Y = 418;

export const HERO_RADIUS = 24;
export const CAULDRON_POS = { x: 480, y: 288, radius: 40 };

// Two spacious central Cooking/Prep stations with wide 200px center aisle between them!
export const PREP_SLOTS = [
  { idx: 0, x: 375, y: 292, radius: 32 },
  { idx: 1, x: 585, y: 292, radius: 32 },
];

export const CEFR_OPTIONS = [
  { id: "A1", label: "A1", descFr: "Démarrer au Palier 1 (A1 → B2+)" },
  { id: "A2", label: "A2", descFr: "Démarrer au Palier 5 (A2 → B2+)" },
  { id: "B1", label: "B1", descFr: "Démarrer au Palier 9 (B1 → B2+)" },
  { id: "B2", label: "B2", descFr: "Démarrer au Palier 13 (B2 → B2+)" },
];

/**
 * Progressive Scaffolding Fade-Out (Pierre's core memorization mechanic):
 *  - Discovery: Image + English word shown while wordHits[word] < 2.
 *  - Memory (Image-Only): Once a word is successfully used 2+ times (or on Master Loop 2+),
 *    the English text fades away -> only the icon remains!
 *  - Mistake Safety Net: On any mistake, missed stations temporarily flash their text for 3.8s!
 */
export const FADE_OUT_THRESHOLD = 2;

export function isStationLabelHidden(state, station) {
  if (!state || !station) return false;
  if (state.mode !== "cafe") return false;
  if (station.kind === "trash" || station.kind === "cauldron") return false;
  const key = station.value;
  if ((state.stationRevealTimers?.[key] || 0) > 0) return false;
  if ((state.activeStage?.loopNum || 0) >= 1) return true;
  return (state.wordHits?.[key] || 0) >= FADE_OUT_THRESHOLD;
}

export function isStationTemporarilyRevealed(state, station) {
  if (!state || !station || state.mode !== "cafe") return false;
  return (state.stationRevealTimers?.[station.value] || 0) > 0;
}

export function revealStationLabels(state, keys = [], duration = 3.8) {
  if (!state || !state.stationRevealTimers) return;
  for (const k of keys) {
    if (!k) continue;
    state.stationRevealTimers[k] = Math.max(state.stationRevealTimers[k] || 0, duration);
  }
}

export const CUSTOMER_SLOTS = [
  { slot: 0, x: 240, y: 92, ax: 240, ay: 136 },
  { slot: 1, x: 480, y: 92, ax: 480, ay: 136 },
  { slot: 2, x: 720, y: 92, ax: 720, ay: 136 },
];

function createSeededRng(seed) {
  let s = (Number(seed) || Date.now()) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createEmptyTray() {
  return {
    drink: null,    // main item id
    prep: null,     // latest applied cooking verb id (e.g. "boil", "roast", "simmer")
    preps: [],      // ordered sequence of applied cooking verb ids (e.g. ["peel", "slice"])
    mods: {},       // seasonings / options
    modTiming: {},  // modId -> "before" | "after" (recorded relative to cooking step!)
    snack: null,    // side fruit / veg / snack id
    // Mode B (Lab)
    verb: null,
    particle: null,
    potion: null,
  };
}

export function buildStationsForStage(mode, stage) {
  if (mode === "cafe") {
    // Auto-centered variable layouts: lighter & airier in A1 (8-10 stations), full kitchen in A2-B2+!
    const leftYs = stage.mains.length === 3 ? [224, 304, 384] : [204, 274, 344, 414];
    const rightYs = stage.sides.length === 2 ? [224, 314] : [204, 274, 344];
    const botXs = stage.mods.length === 2
      ? [360, 560]
      : stage.mods.length === 3
        ? [280, 460, 640]
        : [226, 374, 522, 670];
    const prepPosList = stage.preps.length === 1
      ? [{ idx: 0, x: 480, y: 292, radius: 32 }]
      : PREP_SLOTS;

    const mainStations = stage.mains.map((id, i) => {
      const m = KITCHEN_ITEMS[id];
      return {
        id: `drink-${id}`,
        kind: "drink",
        value: id,
        label: m.short,
        sub: m.label,
        x: 76,
        y: leftYs[i],
        ax: 128,
        ay: leftYs[i],
        color: m.color,
      };
    });

    const modStations = stage.mods.map((id, i) => {
      const m = KITCHEN_ITEMS[id];
      return {
        id: `mod-${id}`,
        kind: "mod",
        value: id,
        label: m.short,
        sub: m.label,
        x: botXs[i],
        y: 482,
        ax: botXs[i],
        ay: 436,
        color: m.color,
      };
    });

    const sideStations = stage.sides.map((id, i) => {
      const s = KITCHEN_ITEMS[id];
      return {
        id: `snack-${id}`,
        kind: "snack",
        value: id,
        label: s.short,
        sub: s.label,
        x: 884,
        y: rightYs[i],
        ax: 832,
        ay: rightYs[i],
        color: s.color,
      };
    });

    const prepStations = stage.preps.map((prepId, i) => {
      const pv = PREP_VERBS[prepId];
      const pos = prepPosList[i];
      return {
        id: `prep-${prepId}`,
        kind: "prep",
        prepIdx: i,
        value: prepId,
        label: pv.label,
        sub: pv.fr,
        x: pos.x,
        y: pos.y,
        ax: pos.x,
        ay: pos.y,
        radius: pos.radius || 32,
        color: pv.color,
        prepKind: pv.kind,
      };
    });

    return [
      ...mainStations,
      ...modStations,
      ...sideStations,
      ...prepStations,
      { id: "trash", kind: "trash", value: "trash", label: "TRASH", sub: "Vider", x: 884, y: 418, ax: 832, ay: 418, color: "#dc2626" },
    ];
  }

  // Alchemy Lab (shifted cleanly below Customer Counter and above bottom-right Trash so every station is reachable!)
  const table = ALCHEMY_TABLES[stage.tableId] || ALCHEMY_TABLES["daily-actions"];
  const wallYs = [190, 254, 318, 382];
  const botLeftXs = [186, 276, 366, 456];
  const botRightXs = [568, 658, 748];

  const leftStations = table.leftItems.slice(0, 8).map((item, idx) => {
    const onWall = idx < 4;
    return {
      id: `verb-${item}`,
      kind: "verb",
      value: item,
      label: item,
      sub: table.leftLabel,
      x: onWall ? 76 : botLeftXs[idx - 4],
      y: onWall ? wallYs[idx] : 482,
      ax: onWall ? 128 : botLeftXs[idx - 4],
      ay: onWall ? wallYs[idx] : 436,
      color: table.leftColor,
    };
  });

  const rightStations = table.rightItems.slice(0, 7).map((item, idx) => {
    const onWall = idx < 4;
    return {
      id: `part-${item}`,
      kind: "particle",
      value: item,
      label: item,
      sub: table.rightLabel,
      x: onWall ? 884 : botRightXs[idx - 4],
      y: onWall ? wallYs[idx] : 482,
      ax: onWall ? 832 : botRightXs[idx - 4],
      ay: onWall ? wallYs[idx] : 436,
      color: table.rightColor,
    };
  });

  return [
    ...leftStations,
    ...rightStations,
    { id: "cauldron", kind: "cauldron", value: "cauldron", label: "CAULDRON", sub: "Chaudron", x: CAULDRON_POS.x, y: CAULDRON_POS.y, ax: CAULDRON_POS.x, ay: CAULDRON_POS.y, color: "#10b981" },
    { id: "trash", kind: "trash", value: "trash", label: "TRASH", sub: "Vider", x: 884, y: 466, ax: 828, ay: 426, color: "#dc2626" },
  ];
}

export function formatTrayLabel(tray, mode) {
  if (mode === "lab") {
    if (tray.potion) return `Potion : ${formatLabRecipeLabel(tray.potion)}`;
    const parts = [];
    if (tray.verb) parts.push(tray.verb);
    if (tray.particle) parts.push(tray.particle);
    return parts.length ? parts.join(" + ") : "Mains vides";
  }

  const parts = [];
  if (tray.drink) {
    const base = KITCHEN_ITEMS[tray.drink]?.label || tray.drink;
    const donePreps = Array.isArray(tray.preps) && tray.preps.length
      ? tray.preps
      : (tray.prep ? [tray.prep] : []);
    const prefix = donePreps.length
      ? `${donePreps.map((pId) => PREP_VERBS[pId]?.past || pId).join(" → ")} `
      : "";
    parts.push(`${prefix}${base}`);
    for (const [mId, active] of Object.entries(tray.mods || {})) {
      if (!active) continue;
      const meta = KITCHEN_ITEMS[mId];
      parts.push(meta?.toggle ? meta.label : `+ ${meta?.label || mId}`);
    }
  }
  if (tray.snack) parts.push(`+ ${KITCHEN_ITEMS[tray.snack]?.label || tray.snack}`);
  return parts.length ? parts.join(" · ") : "Plateau vide";
}

export function createGameState({
  mode = "cafe",
  cefr = "A1",
  heroId = "maya",
  masteredWords = [],
  wordHits = {},
  discoveredPotions = [],
  missedRecipes = [],
  seed = 12345,
} = {}) {
  const actualMode = mode === "lab" ? "lab" : "cafe";
  const heroMeta = HEROES_BY_ID[heroId] || HEROES[0];
  const startIdx = getStartStageIdxForCefr(actualMode, cefr);
  const rng = createSeededRng(seed);

  const state = {
    mode: actualMode,
    startCefr: cefr,
    heroId: heroMeta.id,
    phase: "playing", // playing | paused | ended
    outcome: null, // failed | finished
    elapsedSec: 0,
    rng,

    // Single unified Overcooked ruleset (NO global timer, 3 Reputation Hearts!)
    lives: 3,
    maxLives: 3,
    stageIndex: startIdx,
    paliersCleared: 0,
    stageServed: 0,
    stageWalkouts: 0,
    activeStage: null,
    stations: [],

    // Progressive Label Fade-Out (word -> successful uses count; >= 2 hides label on station!)
    wordHits: { ...wordHits },
    stationRevealTimers: {},
    hasShownFadeIntro: Object.values(wordHits || {}).some((n) => n >= FADE_OUT_THRESHOLD),
    newlyFadedWords: [],

    // Central Cooking/Prep station live slots (2 slots in Kitchen mode)
    prepSlots: [
      { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
      { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
    ],

    // Scores & Progression
    score: 0,
    streak: 0,
    bestStreak: 0,
    isFever: false,
    servedCount: 0,
    vipServedCount: 0,
    walkoutsCount: 0,
    errorsCount: 0,
    boomsCount: 0,
    mistakeLog: [],

    masteredWords: [...masteredWords],
    newlyMasteredWords: [],
    discoveredPotions: [...discoveredPotions],
    missedRecipes: [...missedRecipes],
    newlyMissedRecipes: [],

    spawnedTotal: 0,
    nextSpawnTimer: 0.25,
    puddleSpawnTimer: 7.5,
    roamerSpawnTimer: 12.5,
    recentOrderPrompts: [],
    recentLabIds: [],
    bellBounce: [0, 0, 0],

    player: {
      x: 480,
      y: 374,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      walkCycle: 0,
      stepDustTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      turboTimer: 0,
      slipTimer: 0,
      slipImmunity: 0,
      knockTimer: 0,
      knockVx: 0,
      knockVy: 0,
      autoDropCooldown: 0,
      bubbleText: "",
      bubbleTimer: 0,
      bubbleTone: "neutral",
      tray: createEmptyTray(),
    },

    cauldron: {
      verb: null,
      particle: null,
      brewFlash: 0,
      boomFlash: 0,
    },

    customers: [null, null, null],
    puddles: [],
    roamer: null,
    particles: [],
    floatingTexts: [],
    afterimages: [],
    events: [],
    banner: null,
    shakeTimer: 0,
    shakeStrength: 0,
  };

  state.activeStage = getStageForRun(actualMode, startIdx);
  state.stations = buildStationsForStage(actualMode, state.activeStage);

  spawnCustomer(state, 0);
  spawnCustomer(state, 2);
  return state;
}

function pushEvent(state, type, payload = {}) {
  state.events.push({ type, ...payload });
}

function addFloatingText(state, x, y, text, color = "#f6c332", size = 17) {
  state.floatingTexts.push({ x, y, text, color, size, life: 1.2, maxLife: 1.2 });
}

function spawnBurst(state, x, y, color, count = 12, speed = 150) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (state.rng() - 0.5) * 0.4;
    const spd = speed * (0.45 + state.rng() * 0.75);
    state.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 20,
      size: 4 + state.rng() * 5,
      color,
      life: 0.4 + state.rng() * 0.35,
      maxLife: 0.75,
    });
  }
}

function setHeroBubble(state, text, tone = "neutral", duration = 1.6) {
  state.player.bubbleText = text;
  state.player.bubbleTone = tone;
  state.player.bubbleTimer = duration;
}

function setBanner(state, tone, title, detail, duration = 4.0) {
  state.banner = { tone, title, detail, timer: duration };
}

function pickCustomerCharacter(state) {
  const activeIds = new Set(state.customers.filter(Boolean).map((c) => c.char.id));
  const candidates = HEROES.filter((h) => h.id !== state.heroId && !activeIds.has(h.id));
  const pool = candidates.length ? candidates : HEROES.filter((h) => h.id !== state.heroId);
  return pool[Math.floor(state.rng() * pool.length)];
}

export function spawnCustomer(state, slotIdx) {
  if (slotIdx < 0 || slotIdx >= CUSTOMER_SLOTS.length || state.customers[slotIdx]) return null;
  state.spawnedTotal += 1;
  const isVip = state.spawnedTotal % 4 === 0;
  const char = pickCustomerCharacter(state);

  const existingOrderIds = new Set(
    state.customers
      .filter((c) => c && !c.leaving)
      .map((c) => (state.mode === "lab" ? c.order?.recipe?.id : c.order?.id))
      .filter(Boolean)
  );

  const stage = state.activeStage;
  const patience = (stage.patienceSec || 38) + (isVip ? 3 : 0);

  let order;
  if (state.mode === "lab") {
    const picked = pickLabRecipe(
      stage.cefr,
      state.servedCount,
      state.rng,
      stage.tableId,
      existingOrderIds,
      state.missedRecipes,
      state.recentLabIds
    );
    order = {
      recipe: picked.recipe,
      activePrompt: picked.prompt,
      level: stage.cefr,
    };
    state.recentLabIds.push(picked.recipe.id);
    if (state.recentLabIds.length > 5) state.recentLabIds.shift();
  } else {
    order = generateKitchenOrder(stage, state.rng, existingOrderIds, state.recentOrderPrompts, isVip);
    state.recentOrderPrompts.push(order.prompt);
    if (state.recentOrderPrompts.length > 6) state.recentOrderPrompts.shift();
  }

  const customer = {
    uid: state.spawnedTotal,
    slot: slotIdx,
    char,
    isVip,
    order,
    ageSec: 0,
    patience,
    maxPatience: patience,
    reactText: "",
    reactTone: "neutral",
    reactTimer: 0,
    leaving: false,
    leaveTimer: 0,
    enterAnim: 0,
  };
  state.customers[slotIdx] = customer;
  if (isVip) pushEvent(state, "vip", { charId: char.id });
  return customer;
}

export function getStationsForState(state) {
  return state.stations || [];
}

/**
 * Spatial-corridor aware nearest target selector:
 * - In the top service corridor (y <= 178): strictly prioritizes customers (no overlap with top stations!)
 * - In the main kitchen floor (y > 184): never accidentally triggers a customer behind you!
 */
export function getNearestInteractTarget(state, maxDist = 78) {
  const { player, mode, customers } = state;
  const tray = player.tray;

  // Top Service Corridor priority (y <= 180)
  if (player.y <= 180) {
    let bestCustomer = null;
    let bestCustDist = Infinity;
    for (const slot of CUSTOMER_SLOTS) {
      const c = customers[slot.slot];
      if (!c || c.leaving) continue;
      const d = Math.hypot(player.x - slot.ax, player.y - slot.ay);
      if (d <= 84 && d < bestCustDist) {
        bestCustDist = d;
        bestCustomer = { kind: "customer", slot: slot.slot, customer: c, dist: d, x: slot.ax, y: slot.ay };
      }
    }
    if (bestCustomer) return bestCustomer;
  }

  // Lab Cauldron priority when holding raw verb/particle nearby
  if (mode === "lab" && (tray.verb || tray.particle)) {
    const dc = Math.hypot(player.x - CAULDRON_POS.x, player.y - CAULDRON_POS.y);
    if (dc <= 102) {
      const cauldronSt = state.stations.find((s) => s.id === "cauldron");
      if (cauldronSt) {
        return { kind: "station", station: cauldronSt, dist: dc, x: CAULDRON_POS.x, y: CAULDRON_POS.y };
      }
    }
  }

  let bestStation = null;
  let bestStDist = Infinity;
  for (const st of state.stations) {
    const d = Math.hypot(player.x - st.ax, player.y - st.ay);
    const limit = st.kind === "cauldron" ? 102 : st.kind === "prep" ? 86 : maxDist;
    if (d <= limit && d < bestStDist) {
      bestStDist = d;
      bestStation = { kind: "station", station: st, dist: d, x: st.ax, y: st.ay };
    }
  }

  return bestStation;
}

export function triggerDash(state) {
  if (state.phase !== "playing") return false;
  const p = state.player;
  if (p.dashCooldown > 0 || p.dashTimer > 0 || p.knockTimer > 0) return false;
  let dx = p.facingX;
  let dy = p.facingY;
  const mag = Math.hypot(dx, dy) || 1;
  dx /= mag;
  dy /= mag;
  p.dashDirX = dx;
  p.dashDirY = dy;
  p.dashTimer = 0.16;
  p.dashCooldown = 0.7;
  p.slipTimer = 0;
  spawnBurst(state, p.x, p.y + 8, "#3ec6e8", 10, 130);
  pushEvent(state, "sfx", { kind: "dash" });
  return true;
}

export function interactAtTarget(state, explicitTarget = null) {
  if (state.phase !== "playing") return null;
  const target = explicitTarget || getNearestInteractTarget(state, 78);
  if (!target) return null;
  if (target.kind === "customer") return serveCustomerSlot(state, target.slot);
  if (target.kind === "station") return interactWithStation(state, target.station);
  return null;
}

export function interactByStationId(state, stationId) {
  const st = state.stations.find((s) => s.id === stationId);
  if (!st) return null;
  return interactWithStation(state, st);
}

export function interactWithStation(state, st) {
  const p = state.player;
  const tray = p.tray;

  if (st.kind === "trash") {
    const hadAnything = Boolean(
      tray.drink || tray.snack || tray.verb || tray.particle || tray.potion ||
      state.cauldron.verb || state.cauldron.particle
    );
    p.tray = createEmptyTray();
    if (state.mode === "lab") {
      state.cauldron.verb = null;
      state.cauldron.particle = null;
    }
    if (hadAnything) {
      spawnBurst(state, st.x, st.y, "#94a3b8", 8, 90);
      setHeroBubble(state, "Cleared!", "neutral", 1.0);
      pushEvent(state, "sfx", { kind: "trash" });
    }
    return { action: "trash", hadAnything };
  }

  // Kitchen Mode (with real central Cooking/Prep stations!)
  if (state.mode === "cafe") {
    if (st.kind === "prep") {
      const slot = state.prepSlots[st.prepIdx];
      // Case 1: Pick up a finished cooked dish waiting on the stove/board!
      if (slot.itemId && slot.ready) {
        if (tray.drink) {
          setHeroBubble(state, "Hands full! Serve or Trash", "warn", 1.3);
          pushEvent(state, "sfx", { kind: "serve-bad" });
          return { action: "hands-full" };
        }
        tray.drink = slot.itemId;
        const nextPreps = [...(slot.preps || []), slot.prepId];
        tray.preps = nextPreps;
        tray.prep = slot.prepId;
        tray.mods = { ...(slot.mods || {}), ...(tray.mods || {}) };
        tray.modTiming = { ...(slot.modTiming || {}), ...(tray.modTiming || {}) };
        slot.itemId = null;
        slot.prepId = null;
        slot.preps = [];
        slot.mods = {};
        slot.modTiming = {};
        slot.progress = 0;
        slot.ready = false;
        spawnBurst(state, st.x, st.y - 8, "#22c55e", 10, 110);
        const stepTag = nextPreps.length >= 2 ? "Step 2: " : "";
        setHeroBubble(state, `${stepTag}${PREP_VERBS[tray.prep].past} ${KITCHEN_ITEMS[tray.drink].label}!`, "ok", 1.3);
        pushEvent(state, "sfx", { kind: "cook-done" });
        return { action: "prep-pickup", prep: tray.prep, preps: [...nextPreps], item: tray.drink };
      }

      // Case 2: Currently cooking
      if (slot.itemId && !slot.ready) {
        setHeroBubble(state, "Cooking...", "neutral", 0.8);
        return { action: "cooking" };
      }

      // Case 3: Start cooking/prepping the main ingredient in hands (supports 2-step recipes!)
      if (!tray.drink) {
        setHeroBubble(state, "Grab an ingredient left first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "need-drink" };
      }
      const donePreps = Array.isArray(tray.preps) && tray.preps.length
        ? tray.preps
        : (tray.prep ? [tray.prep] : []);
      if (donePreps.includes(st.value)) {
        setHeroBubble(state, `Already ${PREP_VERBS[st.value].past}!`, "neutral", 1.1);
        return { action: "noop" };
      }
      if (donePreps.length >= 2) {
        setHeroBubble(state, "Already 2 steps done!", "warn", 1.2);
        return { action: "noop" };
      }

      slot.itemId = tray.drink;
      slot.prepId = st.value;
      slot.preps = [...donePreps];
      slot.mods = { ...(tray.mods || {}) };
      slot.modTiming = { ...(tray.modTiming || {}) };
      slot.progress = 0;
      slot.ready = false;
      tray.drink = null;
      tray.prep = null;
      tray.preps = [];
      tray.mods = {};
      tray.modTiming = {};
      spawnBurst(state, st.x, st.y - 8, st.color, 10, 100);
      setHeroBubble(state, `${st.label}...`, "ok", 0.9);
      pushEvent(state, "sfx", { kind: "cook-start" });
      return { action: "prep-start", prep: st.value, item: slot.itemId };
    }

    if (st.kind === "drink") {
      const mMeta = KITCHEN_ITEMS[st.value];
      const hasPrep = Boolean((tray.preps && tray.preps.length) || tray.prep);
      if (tray.drink === st.value && !hasPrep) {
        setHeroBubble(state, `${mMeta.label} ready!`, "neutral", 1.0);
        return { action: "noop" };
      }
      const hasMods = Object.values(tray.mods || {}).some(Boolean);
      if (tray.drink && (hasMods || hasPrep)) {
        setHeroBubble(state, "Serve or Trash first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.drink = st.value;
      tray.prep = null;
      tray.preps = [];
      tray.modTiming = {};
      spawnBurst(state, st.x, st.y, st.color, 9, 95);
      setHeroBubble(state, `+ ${mMeta.label}`, "ok", 1.0);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "drink", value: st.value };
    }

    if (st.kind === "mod") {
      const modMeta = KITCHEN_ITEMS[st.value];
      if (!tray.drink) {
        setHeroBubble(state, "Grab main ingredient first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "need-drink" };
      }
      const hasPrep = Boolean((tray.preps && tray.preps.length) || tray.prep);
      if (!tray.modTiming) tray.modTiming = {};
      if (modMeta?.toggle) {
        tray.mods[st.value] = !tray.mods[st.value];
        if (tray.mods[st.value]) tray.modTiming[st.value] = hasPrep ? "after" : "before";
        else delete tray.modTiming[st.value];
        spawnBurst(state, st.x, st.y, st.color, 7, 85);
        setHeroBubble(state, tray.mods[st.value] ? `${modMeta.short}: ON` : `${modMeta.offLabel || "For Here"}`, "ok", 1.1);
        pushEvent(state, "sfx", { kind: "toggle" });
        return { action: "mod", value: st.value, state: tray.mods[st.value] };
      }
      if (tray.mods[st.value]) {
        setHeroBubble(state, `Already +${modMeta.label}`, "neutral", 1.0);
        return { action: "noop" };
      }
      tray.mods[st.value] = true;
      tray.modTiming[st.value] = hasPrep ? "after" : "before";
      spawnBurst(state, st.x, st.y, st.color, 8, 95);
      setHeroBubble(state, modMeta?.container ? modMeta.prepPhrase : `+ ${modMeta.label}`, "ok", 1.0);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "mod", value: st.value, state: true };
    }

    if (st.kind === "snack") {
      const sideMeta = KITCHEN_ITEMS[st.value];
      if (tray.snack === st.value) {
        setHeroBubble(state, `${sideMeta.label} on tray!`, "neutral", 1.0);
        return { action: "noop" };
      }
      if (tray.snack && tray.snack !== st.value) {
        setHeroBubble(state, "Trash old side first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.snack = st.value;
      spawnBurst(state, st.x, st.y, st.color, 9, 95);
      setHeroBubble(state, `+ ${sideMeta.label}`, "ok", 1.0);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "snack", value: st.value };
    }
  }

  // Alchemy Lab
  if (state.mode === "lab") {
    if (st.kind === "verb") {
      if (tray.potion) {
        setHeroBubble(state, "Deliver Potion first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.verb = st.value;
      spawnBurst(state, st.x, st.y, st.color, 8, 90);
      setHeroBubble(state, `Picked: ${st.value}`, "ok", 1.1);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "verb", value: st.value };
    }
    if (st.kind === "particle") {
      if (tray.potion) {
        setHeroBubble(state, "Deliver Potion first!", "warn", 1.3);
        pushEvent(state, "sfx", { kind: "serve-bad" });
        return { action: "hands-full" };
      }
      tray.particle = st.value;
      spawnBurst(state, st.x, st.y, st.color, 8, 90);
      setHeroBubble(state, `Picked: ${st.value}`, "ok", 1.1);
      pushEvent(state, "sfx", { kind: "pickup" });
      return { action: "particle", value: st.value };
    }
    if (st.kind === "cauldron") {
      return pourIntoCauldron(state);
    }
  }

  return null;
}

export function pourIntoCauldron(state) {
  if (state.mode !== "lab") return null;
  const p = state.player;
  const tray = p.tray;
  if (tray.potion) return null;

  let pouredSomething = false;
  if (tray.verb) {
    state.cauldron.verb = tray.verb;
    tray.verb = null;
    pouredSomething = true;
  }
  if (tray.particle) {
    state.cauldron.particle = tray.particle;
    tray.particle = null;
    pouredSomething = true;
  }

  const tbl = ALCHEMY_TABLES[state.activeStage?.tableId || "phrasals-1"];
  if (!pouredSomething) {
    setHeroBubble(state, `Grab ${tbl.leftLabel} + ${tbl.rightLabel}!`, "warn", 1.3);
    return { action: "cauldron-wait" };
  }

  p.autoDropCooldown = 0.45;
  spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 10, "#10b981", 12, 110);
  pushEvent(state, "sfx", { kind: "brew-splash" });

  if (!state.cauldron.verb || !state.cauldron.particle) {
    const missing = !state.cauldron.verb ? tbl.leftLabel : tbl.rightLabel;
    setHeroBubble(state, `Added! Now grab ${missing}`, "ok", 1.2);
    return { action: "cauldron-half", verb: state.cauldron.verb, particle: state.cauldron.particle };
  }

  const verb = state.cauldron.verb;
  const particle = state.cauldron.particle;
  const activeCustomers = state.customers.filter((c) => c && !c.leaving);
  const res = evaluateLabBrew(verb, particle, activeCustomers, tbl.id);

  state.cauldron.verb = null;
  state.cauldron.particle = null;

  if (res.ok) {
    tray.potion = { ...res.recipe };
    if (!state.discoveredPotions.includes(res.recipe.id)) {
      state.discoveredPotions.push(res.recipe.id);
    }
    const brewedLabel = formatLabRecipeLabel(res.recipe);
    state.cauldron.brewFlash = 0.55;
    spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 12, res.recipe.color, 20, 175);
    addFloatingText(state, CAULDRON_POS.x, CAULDRON_POS.y - 44, `${brewedLabel}!`, "#22c55e", 19);
    setHeroBubble(state, `Ready: ${brewedLabel}!`, "ok", 1.5);
    pushEvent(state, "sfx", { kind: "brew-ready" });
    return { action: "brew-success", recipe: res.recipe };
  }

  // PEDAGOGICAL BOOM!
  state.boomsCount += 1;
  state.errorsCount += 1;
  state.streak = 0;
  state.isFever = false;
  state.cauldron.boomFlash = 0.75;
  state.shakeTimer = 0.35;
  state.shakeStrength = 10;

  if (res.targetRecipe && !state.newlyMissedRecipes.includes(res.targetRecipe.id)) {
    state.newlyMissedRecipes.push(res.targetRecipe.id);
  }

  let kx = p.x - CAULDRON_POS.x;
  let ky = p.y - CAULDRON_POS.y;
  const klen = Math.hypot(kx, ky);
  if (klen < 1) {
    kx = 0;
    ky = 1;
  } else {
    kx /= klen;
    ky /= klen;
  }
  p.knockTimer = 0.36;
  p.knockVx = kx * 430;
  p.knockVy = ky * 430;

  spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 10, "#f97316", 24, 240);
  spawnBurst(state, CAULDRON_POS.x, CAULDRON_POS.y - 10, "#e11d48", 16, 190);
  addFloatingText(state, CAULDRON_POS.x, CAULDRON_POS.y - 52, "KA-BOOM!", "#ff6b6b", 24);
  setHeroBubble(state, "WHOA! Wrong potion!", "bad", 1.7);
  setBanner(state, "boom", res.boomTitle, res.boomExplainFr, 5.2);
  state.mistakeLog.push({
    mode: "lab",
    attempt: `${verb} + ${particle}`,
    expected: res.targetRecipe ? `${res.targetRecipe.verb} + ${res.targetRecipe.particle}` : "-",
    explainFr: res.boomExplainFr,
  });
  pushEvent(state, "sfx", { kind: "boom" });
  return { action: "boom", ...res };
}

export function serveCustomerSlot(state, slotIdx) {
  const c = state.customers[slotIdx];
  if (!c || c.leaving) return null;

  const p = state.player;
  const tray = p.tray;
  const slotPos = CUSTOMER_SLOTS[slotIdx];

  if (state.mode === "cafe") {
    const check = evaluateKitchenTray(tray, c.order);
    if (!check.ok) {
      c.reactText = check.lineEn;
      c.reactTone = "bad";
      c.reactTimer = 2.4;
      if (check.revealWords?.length) {
        revealStationLabels(state, check.revealWords, 3.8);
      }
      setHeroBubble(state, check.needsTrash ? "To the Trash!" : check.lineEn, "warn", 1.6);
      setBanner(state, "warn", `${c.char.name} : "${check.lineEn}"`, check.lineFr, 4.6);
      if (check.needsTrash) {
        state.errorsCount += 1;
        state.streak = 0;
        state.isFever = false;
        state.mistakeLog.push({
          mode: "cafe",
          attempt: formatTrayLabel(tray, "cafe"),
          expected: c.order.activePrompt,
          explainFr: check.lineFr,
        });
      }
      pushEvent(state, "sfx", { kind: "serve-bad" });
      return { action: "serve-error", ...check };
    }
    return completeCustomerOrder(state, c, slotPos);
  }

  // Lab delivery
  if (!tray.potion) {
    setHeroBubble(state, (tray.verb || tray.particle) ? "Brew in Cauldron first!" : "Brew a Potion first!", "warn", 1.4);
    pushEvent(state, "sfx", { kind: "serve-bad" });
    return { action: "need-potion" };
  }
  const wantedKey = `${c.order.recipe.verb}+${c.order.recipe.particle}`;
  const heldKey = `${tray.potion.verb}+${tray.potion.particle}`;
  if (wantedKey !== heldKey) {
    c.reactText = `Not ${formatLabRecipeLabel(tray.potion)}!`;
    c.reactTone = "bad";
    c.reactTimer = 2.3;
    setHeroBubble(state, "Wrong hero for this potion!", "warn", 1.5);
    pushEvent(state, "sfx", { kind: "serve-bad" });
    return { action: "wrong-customer" };
  }
  return completeCustomerOrder(state, c, slotPos);
}

function advanceToNextStage(state) {
  state.paliersCleared += 1;
  const recoveredHeart =
    state.stageWalkouts === 0 &&
    state.paliersCleared % 2 === 0 &&
    state.lives < state.maxLives;
  if (recoveredHeart) state.lives += 1;

  state.stageIndex += 1;
  state.stageServed = 0;
  state.stageWalkouts = 0;
  state.score += 200;

  // Softly rotate kitchen stock to the next Palier (A1 -> A1+ -> A2 -> B1 -> B2+ -> ...)
  state.customers = [null, null, null];
  state.player.tray = createEmptyTray();
  state.cauldron.verb = null;
  state.cauldron.particle = null;
  state.prepSlots = [
    { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
    { itemId: null, prepId: null, preps: [], mods: {}, modTiming: {}, progress: 0, ready: false },
  ];
  state.puddles = [];

  state.activeStage = getStageForRun(state.mode, state.stageIndex);
  state.stations = buildStationsForStage(state.mode, state.activeStage);

  spawnBurst(state, WORLD_W / 2, WORLD_H / 2, "#f6c332", 26, 220);
  addFloatingText(state, WORLD_W / 2, 185, `PALIER ${state.activeStage.runPalier} (${state.activeStage.cefr}) !`, "#f6c332", 23);
  const nextDetail = state.mode === "lab"
    ? (recoveredHeart
      ? "+200 pts + 1 Cœur Réputation récupéré ! Nouvelle table d'alchimie en place."
      : "+200 pts ! Nouvelle table d'alchimie et nouvelles formules débloquées.")
    : (recoveredHeart
      ? "+200 pts + 1 Cœur Réputation récupéré ! Nouveaux mots et verbes de cuisson en place."
      : "+200 pts ! Nouveaux ingrédients et nouveaux verbes d'anglais débloqués.");
  setBanner(
    state,
    "fever",
    `${state.activeStage.titleFr} !`,
    nextDetail,
    4.5
  );
  pushEvent(state, "sfx", { kind: "victory" });

  spawnCustomer(state, 0);
  spawnCustomer(state, 2);
}

function completeCustomerOrder(state, c, slotPos) {
  const p = state.player;
  const ratio = c.maxPatience > 0 ? c.patience / c.maxPatience : 0.5;
  const speedBonus = ratio >= 0.55 ? 60 : ratio >= 0.3 ? 30 : 0;

  state.servedCount += 1;
  state.stageServed += 1;
  if (c.isVip) state.vipServedCount += 1;

  // Record every English word actively practiced + advance Progressive Fade-Out!
  const usedKeys = [];
  if (state.mode === "cafe") {
    if (p.tray.drink) usedKeys.push(p.tray.drink);
    const donePreps = Array.isArray(p.tray.preps) && p.tray.preps.length
      ? p.tray.preps
      : (p.tray.prep ? [p.tray.prep] : []);
    for (const pKey of donePreps) usedKeys.push(pKey);
    for (const [mId, active] of Object.entries(p.tray.mods || {})) {
      if (active) usedKeys.push(mId);
    }
    if (p.tray.snack) usedKeys.push(p.tray.snack);

    for (const key of usedKeys) {
      const prev = state.wordHits[key] || 0;
      const next = prev + 1;
      state.wordHits[key] = next;
      if (prev < FADE_OUT_THRESHOLD && next >= FADE_OUT_THRESHOLD) {
        if (!state.newlyFadedWords.includes(key)) state.newlyFadedWords.push(key);
        const stObj = state.stations.find((s) => s.value === key);
        if (stObj) {
          addFloatingText(state, stObj.x, stObj.y - 24, "IMAGE SEULE !", "#f6c332", 14);
        }
        if (!state.hasShownFadeIntro) {
          state.hasShownFadeIntro = true;
          setBanner(
            state,
            "gloss",
            "Mode Mémoire activé !",
            "Les mots réussis 2 fois passent en image seule : retrouve-les sans lire l'étiquette !",
            4.6
          );
        }
      }
    }
  }

  if (c.order?.targetWords) {
    for (const w of c.order.targetWords) {
      const clean = w.toLowerCase();
      if (!state.newlyMasteredWords.includes(clean)) state.newlyMasteredWords.push(clean);
      if (!state.masteredWords.includes(clean)) state.masteredWords.push(clean);
    }
  }

  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const justFever = !state.isFever && state.streak >= 3;
  if (state.streak >= 3) state.isFever = true;

  const feverMult = state.isFever ? (state.streak >= 6 ? 2.5 : 2.0) : 1.0;
  const vipMult = c.isVip ? 2.0 : 1.0;
  const basePts = state.mode === "lab" ? 140 : 120;
  const recipeBonus = c.order?.isOrderedRecipe ? 50 : 0;
  const points = Math.round((basePts + speedBonus + recipeBonus) * feverMult * vipMult);
  state.score += points;

  p.tray = createEmptyTray();
  const happyPool = c.isVip ? CUSTOMER_VIP_LINES : CUSTOMER_HAPPY_LINES;
  c.reactText = happyPool[Math.floor(state.rng() * happyPool.length)];
  c.reactTone = "ok";
  c.reactTimer = 1.1;
  c.leaving = true;
  c.leaveTimer = 0.6;

  const heroQuips = HEROES_BY_ID[state.heroId]?.quipsOk || ["Served!"];
  setHeroBubble(state, heroQuips[Math.floor(state.rng() * heroQuips.length)], "ok", 1.2);

  spawnBurst(state, slotPos.x, slotPos.y + 22, c.isVip ? "#f6c332" : "#22c55e", c.isVip ? 24 : 16, c.isVip ? 190 : 150);
  addFloatingText(state, slotPos.x, slotPos.y + 4, `+${points}${c.isVip ? " VIP!" : ""}`, c.isVip ? "#f6c332" : "#5bd39a", 20);
  if (c.order?.isOrderedRecipe) {
    addFloatingText(state, slotPos.x, slotPos.y - 18, "RECETTE 1→2 !", "#fde047", 14);
  }
  if (state.bellBounce) state.bellBounce[c.slot] = 0.55;

  if (c.isVip) {
    p.turboTimer = 3.8;
    addFloatingText(state, p.x, p.y - 52, "TURBO VIP !", "#38bdf8", 16);
  }

  if (justFever) {
    setBanner(state, "fever", "COUP DE FEU x2 !", "3 commandes d'affilée sans erreur : points doublés !", 3.0);
    pushEvent(state, "sfx", { kind: "fever" });
  } else {
    pushEvent(state, "sfx", { kind: "serve-ok", combo: state.streak });
  }

  // Seamless Overcooked Palier Up! (A1 -> A1+ -> A2 -> A2+ -> B1 -> B1+ -> B2 -> B2+ ...)
  if (state.stageServed >= state.activeStage.ordersNeeded) {
    advanceToNextStage(state);
    return { action: "served", points, isVip: c.isVip, justFever, palierUp: true };
  }

  return { action: "served", points, isVip: c.isVip, justFever };
}

function resolveIslandCollisions(state, p) {
  if (state.mode === "lab") {
    const dx = p.x - CAULDRON_POS.x;
    const dy = p.y - CAULDRON_POS.y;
    const minD = HERO_RADIUS + CAULDRON_POS.radius;
    const dist = Math.hypot(dx, dy);
    if (dist > 0 && dist < minD) {
      p.x = CAULDRON_POS.x + (dx / dist) * minD;
      p.y = CAULDRON_POS.y + (dy / dist) * minD;
    } else if (dist === 0) {
      p.y = CAULDRON_POS.y + minD;
    }
    return;
  }

  const prepStations = state.stations.filter((s) => s.kind === "prep");
  for (const ps of prepStations) {
    const dx = p.x - ps.x;
    const dy = p.y - ps.y;
    const minD = HERO_RADIUS + (ps.radius || 32);
    const dist = Math.hypot(dx, dy);
    if (dist > 0 && dist < minD) {
      p.x = ps.x + (dx / dist) * minD;
      p.y = ps.y + (dy / dist) * minD;
    } else if (dist === 0) {
      p.y = ps.y + minD;
    }
  }
}

function spawnFloorPuddle(state) {
  if (state.puddles.length >= 2) return;
  const activePreps = state.stations.filter((s) => s.kind === "prep");
  for (let attempt = 0; attempt < 10; attempt++) {
    const px = 200 + state.rng() * 560;
    const py = 188 + state.rng() * 195;
    if (state.mode === "lab" && Math.hypot(px - CAULDRON_POS.x, py - CAULDRON_POS.y) < 105) continue;
    if (state.mode === "cafe" && activePreps.some((ps) => Math.hypot(px - ps.x, py - ps.y) < 90)) continue;
    if (Math.hypot(px - state.player.x, py - state.player.y) < 95) continue;
    if (state.puddles.some((pd) => Math.hypot(pd.x - px, pd.y - py) < 120)) continue;
    state.puddles.push({
      x: px,
      y: py,
      radius: 25,
      life: 15,
      kind: state.mode === "lab" ? "potion" : "water",
    });
    break;
  }
}

function spawnRoamer(state) {
  if (state.roamer) return;
  const fromLeft = state.rng() < 0.5;
  const lanes = [208, 376];
  const y = lanes[Math.floor(state.rng() * lanes.length)];
  const roamerCharId = state.heroId === "k7" ? "ollie" : "k7";
  state.roamer = {
    charId: roamerCharId,
    x: fromLeft ? 120 : 840,
    y,
    dir: fromLeft ? 1 : -1,
    speed: 255,
    warnTimer: 1.35,
    hitHero: false,
  };
}

export function stepGame(state, rawDt, input = { moveX: 0, moveY: 0 }) {
  if (state.phase !== "playing") return;
  const dt = Math.min(0.05, Math.max(0, rawDt));
  state.elapsedSec += dt;

  const p = state.player;
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.turboTimer > 0) p.turboTimer = Math.max(0, p.turboTimer - dt);
  if (p.slipImmunity > 0) p.slipImmunity = Math.max(0, p.slipImmunity - dt);
  if (p.autoDropCooldown > 0) p.autoDropCooldown = Math.max(0, p.autoDropCooldown - dt);
  if (p.bubbleTimer > 0) p.bubbleTimer = Math.max(0, p.bubbleTimer - dt);
  if (state.cauldron.brewFlash > 0) state.cauldron.brewFlash = Math.max(0, state.cauldron.brewFlash - dt);
  if (state.cauldron.boomFlash > 0) state.cauldron.boomFlash = Math.max(0, state.cauldron.boomFlash - dt);
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  if (state.bellBounce) {
    for (let i = 0; i < state.bellBounce.length; i++) {
      if (state.bellBounce[i] > 0) state.bellBounce[i] = Math.max(0, state.bellBounce[i] - dt);
    }
  }
  if (state.banner) {
    state.banner.timer -= dt;
    if (state.banner.timer <= 0) state.banner = null;
  }
  for (const key of Object.keys(state.stationRevealTimers || {})) {
    state.stationRevealTimers[key] -= dt;
    if (state.stationRevealTimers[key] <= 0) delete state.stationRevealTimers[key];
  }

  // Advance central Cooking / Prep stations (0.55s crisp cooking!)
  if (state.mode === "cafe") {
    const activePreps = state.stations.filter((s) => s.kind === "prep");
    for (let i = 0; i < state.prepSlots.length; i++) {
      const slot = state.prepSlots[i];
      if (!slot.itemId || slot.ready) continue;
      slot.progress = Math.min(1, slot.progress + dt / 0.55);
      if (slot.progress >= 1) {
        slot.ready = true;
        const pos = activePreps[i] || PREP_SLOTS[i] || { x: 480, y: 292 };
        spawnBurst(state, pos.x, pos.y - 12, "#fde047", 10, 95);
        pushEvent(state, "sfx", { kind: "cook-done" });
        if (!p.tray.drink && Math.hypot(p.x - pos.x, p.y - pos.y) <= 92) {
          p.tray.drink = slot.itemId;
          const nextPreps = [...(slot.preps || []), slot.prepId];
          p.tray.preps = nextPreps;
          p.tray.prep = slot.prepId;
          p.tray.mods = { ...(slot.mods || {}), ...(p.tray.mods || {}) };
          p.tray.modTiming = { ...(slot.modTiming || {}), ...(p.tray.modTiming || {}) };
          slot.itemId = null;
          slot.prepId = null;
          slot.preps = [];
          slot.mods = {};
          slot.modTiming = {};
          slot.progress = 0;
          slot.ready = false;
          const stepTag = nextPreps.length >= 2 ? "Step 2: " : "";
          setHeroBubble(state, `${stepTag}${PREP_VERBS[p.tray.prep].past} ${KITCHEN_ITEMS[p.tray.drink].label}!`, "ok", 1.2);
        }
      }
    }
  }

  // Movement
  let ix = Number(input.moveX) || 0;
  let iy = Number(input.moveY) || 0;
  const inMag = Math.hypot(ix, iy);
  if (inMag > 1) {
    ix /= inMag;
    iy /= inMag;
  }
  if (inMag > 0.08) {
    p.facingX = ix / Math.max(inMag, 0.001);
    p.facingY = iy / Math.max(inMag, 0.001);
  }

  if (p.knockTimer > 0) {
    p.knockTimer = Math.max(0, p.knockTimer - dt);
    p.vx = p.knockVx;
    p.vy = p.knockVy;
    p.knockVx *= Math.pow(0.03, dt);
    p.knockVy *= Math.pow(0.03, dt);
  } else if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    const dashSpeed = 735;
    p.vx = p.dashDirX * dashSpeed;
    p.vy = p.dashDirY * dashSpeed;
    if (Math.floor((p.dashTimer + dt) * 60) !== Math.floor(p.dashTimer * 60)) {
      state.afterimages.push({ x: p.x, y: p.y, facingX: p.facingX, life: 0.18, maxLife: 0.18 });
    }
  } else if (p.slipTimer > 0) {
    p.slipTimer = Math.max(0, p.slipTimer - dt);
    p.vx *= Math.pow(0.16, dt);
    p.vy *= Math.pow(0.16, dt);
  } else {
    const maxSpeed = p.turboTimer > 0 ? 420 : 330;
    const accel = p.turboTimer > 0 ? 3300 : 2750;
    const targetVx = ix * maxSpeed;
    const targetVy = iy * maxSpeed;
    const dvx = targetVx - p.vx;
    const dvy = targetVy - p.vy;
    const dv = Math.hypot(dvx, dvy);
    const step = accel * dt;
    if (dv <= step) {
      p.vx = targetVx;
      p.vy = targetVy;
    } else if (dv > 0) {
      p.vx += (dvx / dv) * step;
      p.vy += (dvy / dv) * step;
    }
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  p.x = Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, p.x));
  p.y = Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, p.y));
  resolveIslandCollisions(state, p);

  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 25 && p.slipTimer <= 0 && p.knockTimer <= 0) {
    p.walkCycle += (speed / 330) * dt * 13.5;
    p.stepDustTimer -= dt;
    if (p.stepDustTimer <= 0) {
      p.stepDustTimer = p.dashTimer > 0 ? 0.04 : (p.turboTimer > 0 || state.isFever ? 0.075 : 0.14);
      const trailColor = p.dashTimer > 0
        ? "#7dd3fc"
        : p.turboTimer > 0
          ? "#38bdf8"
          : state.isFever
            ? "#f6c332"
            : "#e2d9c8";
      state.particles.push({
        x: p.x + (state.rng() - 0.5) * 14,
        y: p.y + 12,
        vx: -p.vx * 0.08 + (state.rng() - 0.5) * 20,
        vy: -12 - state.rng() * 14,
        size: p.dashTimer > 0 || p.turboTimer > 0 ? 6 : 4,
        color: trailColor,
        life: 0.3,
        maxLife: 0.3,
      });
    }
  } else {
    p.walkCycle *= Math.pow(0.05, dt);
  }

  // Lab auto-pour on cauldron contact
  if (
    state.mode === "lab" &&
    p.autoDropCooldown <= 0 &&
    !p.tray.potion &&
    (p.tray.verb || p.tray.particle) &&
    Math.hypot(p.x - CAULDRON_POS.x, p.y - CAULDRON_POS.y) <= 78
  ) {
    pourIntoCauldron(state);
  }

  // Puddles
  state.puddleSpawnTimer -= dt;
  if (state.puddleSpawnTimer <= 0) {
    spawnFloorPuddle(state);
    state.puddleSpawnTimer = Math.max(8, 13 - state.paliersCleared * 0.5);
  }
  for (let i = state.puddles.length - 1; i >= 0; i--) {
    const pd = state.puddles[i];
    pd.life -= dt;
    if (pd.life <= 0) {
      state.puddles.splice(i, 1);
      continue;
    }
    if (
      p.dashTimer <= 0 &&
      p.slipTimer <= 0 &&
      p.slipImmunity <= 0 &&
      p.knockTimer <= 0 &&
      Math.hypot(p.x - pd.x, p.y - pd.y) < pd.radius + 8
    ) {
      p.slipTimer = 0.44;
      p.slipImmunity = 2.0;
      const quips = HEROES_BY_ID[state.heroId]?.quipsSlip || ["Whoa!"];
      setHeroBubble(state, quips[Math.floor(state.rng() * quips.length)], "warn", 1.2);
      spawnBurst(state, p.x, p.y + 8, "#38bdf8", 10, 120);
      pushEvent(state, "sfx", { kind: "slip" });
    }
  }

  // Roamer K7 / Ollie (active from A2 / Palier 5 onward)
  if (state.activeStage.enableRoamer) {
    state.roamerSpawnTimer -= dt;
    if (!state.roamer && state.roamerSpawnTimer <= 0) {
      spawnRoamer(state);
      state.roamerSpawnTimer = Math.max(9.5, 14.5 - state.paliersCleared * 0.45);
    }
  }
  if (state.roamer) {
    const r = state.roamer;
    if (r.warnTimer > 0) {
      r.warnTimer -= dt;
    } else {
      r.x += r.dir * r.speed * dt;
      if (!r.hitHero && p.dashTimer <= 0 && Math.hypot(p.x - r.x, p.y - r.y) < 38) {
        r.hitHero = true;
        p.knockTimer = 0.28;
        p.knockVx = r.dir * 260;
        p.knockVy = (p.y >= r.y ? 1 : -1) * 230;
        setHeroBubble(state, "Excuse me!", "warn", 1.2);
        spawnBurst(state, (p.x + r.x) / 2, (p.y + r.y) / 2, "#facc15", 8, 120);
        pushEvent(state, "sfx", { kind: "bump" });
      }
      if (r.x < 105 || r.x > 855) state.roamer = null;
    }
  }

  const desiredMaxCustomers =
    state.activeStage.maxCustomers >= 3 && (state.stageServed >= 2 || state.paliersCleared >= 1)
      ? 3
      : Math.min(2, state.activeStage.maxCustomers || 2);

  let activeCount = 0;
  for (let i = 0; i < state.customers.length; i++) {
    const c = state.customers[i];
    if (!c) continue;
    c.ageSec += dt;
    c.enterAnim = Math.min(1, c.enterAnim + dt * 4);
    if (c.reactTimer > 0) c.reactTimer = Math.max(0, c.reactTimer - dt);

    if (c.leaving) {
      c.leaveTimer -= dt;
      if (c.leaveTimer <= 0) state.customers[i] = null;
      continue;
    }

    activeCount += 1;

    if (
      state.mode === "cafe" &&
      c.order.twistPrompt &&
      !c.order.hasTwisted &&
      c.ageSec >= (c.order.twistDelay || 4.4)
    ) {
      applyCafeTwist(c.order);
      c.reactText = "UPDATED!";
      c.reactTone = "warn";
      c.reactTimer = 2.2;
      setBanner(state, "twist", `${c.char.name} change d'avis !`, `"${c.order.activePrompt}"`, 3.4);
      pushEvent(state, "sfx", { kind: "order-twist" });
    }

    c.patience -= dt;
    if (c.patience <= 0) {
      c.leaving = true;
      c.leaveTimer = 0.65;
      c.reactText = "Too slow!";
      c.reactTone = "bad";
      c.reactTimer = 0.7;
      state.streak = 0;
      state.isFever = false;
      state.walkoutsCount += 1;
      state.stageWalkouts += 1;
      state.lives = Math.max(0, state.lives - 1);
      const slotPos = CUSTOMER_SLOTS[i];
      addFloatingText(state, slotPos.x, slotPos.y + 16, "-1 COEUR !", "#ff6b6b", 19);
      setBanner(
        state,
        "boom",
        `${c.char.name} est parti sans sa commande !`,
        state.lives > 0 ? `Réputation restante : ${state.lives} / ${state.maxLives} cœurs.` : "Cuisine débordée !",
        3.5
      );
      pushEvent(state, "sfx", { kind: "timeout" });

      if (state.lives <= 0) {
        state.phase = "ended";
        state.outcome = "failed";
        pushEvent(state, "ended", { reason: "overwhelmed" });
        return;
      }
    }
  }

  state.nextSpawnTimer -= dt;
  if (activeCount === 0 && state.nextSpawnTimer > 0.45) {
    state.nextSpawnTimer = 0.45;
  }
  if (activeCount < desiredMaxCustomers && state.nextSpawnTimer <= 0) {
    const openSlots = [0, 1, 2].filter((idx) => state.customers[idx] === null);
    if (openSlots.length > 0) {
      const chosen = openSlots[Math.floor(state.rng() * openSlots.length)];
      spawnCustomer(state, chosen);
      state.nextSpawnTimer = activeCount === 0 ? 0.45 : Math.max(1.2, 2.2 - state.paliersCleared * 0.12);
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.afterimages.length - 1; i >= 0; i--) {
    state.afterimages[i].life -= dt;
    if (state.afterimages[i].life <= 0) state.afterimages.splice(i, 1);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.y -= 28 * dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
}

export function getShiftGrade(state) {
  if (state.paliersCleared >= 4 || state.score >= 2800) return { grade: "S", label: "Légende de la Cuisine" };
  if (state.paliersCleared >= 2 || state.score >= 1400) return { grade: "A", label: "Chef Confirmé" };
  if (state.servedCount >= 4 || state.score >= 550) return { grade: "B", label: "Commis Prometteur" };
  return { grade: "C", label: "Échauffement" };
}
