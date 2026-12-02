/**
 * Pure 60 FPS game engine for Word Survivor V3 (Brawl Stars Tactical & Mobile-Friendly Edition).
 *
 * Key Game Design Guarantees:
 * 1. ZERO Spawn-Camping Exploit: Enemies spawn in synchronized full squads (targets + decoys together).
 *    Killing a target NEVER spawns a lone replacement target—the squad clears only when all targets in
 *    that squad are eliminated, forcing genuine reading on every single shot!
 * 2. Dynamic Wave Variations & Evolutions:
 *    - Vocab alternates between:
 *        * "theme"   (Chasse au Thème: eliminate the 2 words matching the theme)
 *        * "translate" (Traduction Flash: find the exact English word for the French prompt)
 *        * "intruder"  (Débusque l'Intrus: 3 words share a theme + 1 odd-one-out to eliminate!)
 *    - Grammar alternates between Classic Squads and Speed-Bonus Blitz Squads (+2x XP under 6s)
 *    - Armored Squads (from 35s): targets wear 2-HP shields (clang on 1st hit, double XP on 2nd!)
 *    - Mini-Bosses every 45s
 * 3. Mobile-First Comfort: Supports compact zoomed viewport (600x500), tighter spawn ring so all
 *    words stay on screen, and tap-on-word/drone target lookup (`findEnemyAtWorldPoint`).
 */

import { ARENAS_BY_ID, DEFAULT_ARENA_ID } from "./arenas.mjs";
import { BOSS_QUESTIONS, BOSS_ROSTER } from "./boss-questions.mjs";
import { DEFAULT_HERO_ID, HEROES_BY_ID } from "./characters.mjs";
import { VOCAB_FAMILIES, VOCAB_TOPICS } from "./content-bank.mjs";
import { pickUpgradeChoices, UPGRADES_BY_ID } from "./upgrades.mjs";

export const VIEW_W = 840;
export const VIEW_H = 525;
export const MOBILE_VIEW_W = 600;
export const MOBILE_VIEW_H = 500;

export const WORLD_W = 1280;
export const WORLD_H = 720;
export const ARENA_MIN_X = 60;
export const ARENA_MAX_X = WORLD_W - 60;
export const ARENA_MIN_Y = 148;
export const ARENA_MAX_Y = WORLD_H - 42;
export const PHASE_DURATION_SEC = 40;
export const RUN_DURATION_SEC = Infinity;
export const BOSS_MILESTONES_SEC = Object.freeze([26, 66, 106]);

export const RUN_PHASES = Object.freeze([
  {
    phaseNum: 1,
    rule: "translate",
    titleFr: "Phase 1 · Traduction",
    announceFr: "PHASE 1/3 · TRANSLATE — Tire sur la traduction anglaise !",
    color: "#0284c7",
  },
  {
    phaseNum: 2,
    rule: "theme",
    titleFr: "Phase 2 · Thèmes",
    announceFr: "PHASE 2/3 · THEME HUNT — Tire sur les mots du thème !",
    color: "#d97706",
  },
  {
    phaseNum: 3,
    rule: "intruder",
    titleFr: "Phase 3 · Intrus",
    announceFr: "PHASE 3/3 · ODD ONE OUT — Élimine l'intrus !",
    color: "#db2777",
  },
]);

export function getPhaseForElapsed(elapsedSec) {
  const idx = Math.floor(Math.max(0, Number(elapsedSec) || 0) / PHASE_DURATION_SEC) % 3;
  return RUN_PHASES[idx];
}

export function getCycleForElapsed(elapsedSec) {
  return Math.floor(Math.max(0, Number(elapsedSec) || 0) / (PHASE_DURATION_SEC * 3)) + 1;
}

export function getEndlessSpeedScale(elapsedSec) {
  const t = Math.max(0, Number(elapsedSec) || 0);
  // Smooth asymptotic ramp: +18% at 1 min, +31% at 2 min, +45% at 4 min, capped at +58% so it stays playable!
  return 1 + 0.58 * (1 - Math.exp(-t / 170));
}

export function getEndlessExtraDecoys(state) {
  const cap = state.isCompact ? 2 : 3;
  return Math.min(cap, Math.floor(Math.max(0, state.elapsedSec || 0) / 60));
}

// Distinct Brawl Stars tactical cover layouts per arena!
export const ARENA_COVERS_BY_ID = Object.freeze({
  quays: Object.freeze([
    { id: "cov-nw", x: 420, y: 290, rx: 30, ry: 20 },
    { id: "cov-ne", x: 860, y: 290, rx: 30, ry: 20 },
    { id: "cov-sw", x: 420, y: 510, rx: 30, ry: 20 },
    { id: "cov-se", x: 860, y: 510, rx: 30, ry: 20 },
  ]),
  studio: Object.freeze([
    { id: "st-w", x: 375, y: 405, rx: 26, ry: 32 },
    { id: "st-e", x: 905, y: 405, rx: 26, ry: 32 },
    { id: "st-n", x: 640, y: 245, rx: 38, ry: 18 },
    { id: "st-s", x: 640, y: 558, rx: 38, ry: 18 },
  ]),
  observatory: Object.freeze([
    { id: "ob-nw", x: 455, y: 280, rx: 28, ry: 22 },
    { id: "ob-ne", x: 825, y: 280, rx: 28, ry: 22 },
    { id: "ob-s", x: 640, y: 535, rx: 34, ry: 22 },
  ]),
});

export const ARENA_COVERS = ARENA_COVERS_BY_ID.quays;

export function getArenaCovers(arenaId) {
  return ARENA_COVERS_BY_ID[arenaId] || ARENA_COVERS;
}

export const CEFR_OPTIONS = [
  {
    id: "A1",
    gradeFr: "Débutant",
    schoolFr: "Repère 6e",
    shortLabel: "A1 · Débutant",
    label: "A1 · Débutant (Repère 6e)",
    ruleSummaryFr:
      "Repère 6e / Cycle 3 · Mots fondamentaux, 3 drones en Phase 1, 2 exemples affichés en Phase 2, vitesse douce.",
    level: 1,
  },
  {
    id: "A2",
    gradeFr: "Élémentaire",
    schoolFr: "Repère 5e",
    shortLabel: "A2 · Élémentaire",
    label: "A2 · Élémentaire (Repère 5e)",
    ruleSummaryFr:
      "Repère 5e · Quotidien & voyages, 4 drones en Phase 1, 2 exemples affichés en Phase 2, rythme modéré.",
    level: 2,
  },
  {
    id: "A2+",
    gradeFr: "Pré-interm.",
    schoolFr: "Repère 4e",
    shortLabel: "A2+ · Pré-interm.",
    label: "A2+ · Pré-intermédiaire (Repère 4e)",
    ruleSummaryFr:
      "Repère 4e · Lexique consolidé, leurres proches, 1 seul exemple affiché en Phase 2, rythme standard.",
    level: 3,
  },
  {
    id: "B1",
    gradeFr: "Intermédiaire",
    schoolFr: "Repère 3e–2nde",
    shortLabel: "B1 · Intermédiaire",
    label: "B1 · Intermédiaire (Repère 3e–2nde)",
    ruleSummaryFr:
      "Repère 3e–2nde · Société & phrasal verbs, 5 drones, aucun exemple soufflé en Phase 2, rythme soutenu.",
    level: 4,
  },
  {
    id: "B2",
    gradeFr: "Avancé",
    schoolFr: "Repère 1re–Term",
    shortLabel: "B2 · Avancé",
    label: "B2 · Avancé (Repère 1re–Terminale)",
    ruleSummaryFr:
      "Repère 1re–Term (Bac) · 5 à 6 drones, consignes & thèmes en anglais dès la Phase 2, vitesse élevée.",
    level: 5,
  },
];

export const LEVEL_CONFIG = Object.freeze({
  1: Object.freeze({
    level: 1,
    cefr: "A1",
    speedMult: 0.84,
    fireIntervalBonus: 0.45,
    armoredAfterSec: 68,
    translateSameDecoys: 0,
    translateOtherDecoys: 2,
    themeTargetsEarly: 2,
    themeTargetsLate: 2,
    themeDecoys: 2,
    themeExamples: 2,
    themePromptEn: false,
    intruderSafeCount: 3,
    intruderPromptEn: false,
  }),
  2: Object.freeze({
    level: 2,
    cefr: "A2",
    speedMult: 0.92,
    fireIntervalBonus: 0.22,
    armoredAfterSec: 48,
    translateSameDecoys: 1,
    translateOtherDecoys: 2,
    themeTargetsEarly: 2,
    themeTargetsLate: 2,
    themeDecoys: 3,
    themeExamples: 2,
    themePromptEn: false,
    intruderSafeCount: 3,
    intruderPromptEn: false,
  }),
  3: Object.freeze({
    level: 3,
    cefr: "A2+",
    speedMult: 1.0,
    fireIntervalBonus: 0,
    armoredAfterSec: 36,
    translateSameDecoys: 2,
    translateOtherDecoys: 1,
    themeTargetsEarly: 2,
    themeTargetsLate: 3,
    themeDecoys: 3,
    themeExamples: 1,
    themePromptEn: false,
    intruderSafeCount: 3,
    intruderPromptEn: false,
  }),
  4: Object.freeze({
    level: 4,
    cefr: "B1",
    speedMult: 1.07,
    fireIntervalBonus: -0.14,
    armoredAfterSec: 28,
    translateSameDecoys: 3,
    translateOtherDecoys: 1,
    themeTargetsEarly: 2,
    themeTargetsLate: 3,
    themeDecoys: 3,
    themeExamples: 0,
    themePromptEn: false,
    intruderSafeCount: 4,
    intruderPromptEn: false,
  }),
  5: Object.freeze({
    level: 5,
    cefr: "B2",
    speedMult: 1.14,
    fireIntervalBonus: -0.25,
    armoredAfterSec: 20,
    translateSameDecoys: 3,
    translateOtherDecoys: 1,
    themeTargetsEarly: 3,
    themeTargetsLate: 3,
    themeDecoys: 3,
    themeExamples: 0,
    themePromptEn: true,
    intruderSafeCount: 4,
    intruderPromptEn: true,
  }),
});

export function getLevelConfig(stateOrLevel) {
  if (typeof stateOrLevel === "number") {
    return LEVEL_CONFIG[stateOrLevel] || LEVEL_CONFIG[1];
  }
  const opt = CEFR_BY_ID[stateOrLevel?.cefr];
  const lvl = opt?.level || 1;
  return LEVEL_CONFIG[lvl] || LEVEL_CONFIG[1];
}

const CEFR_BY_ID = {
  ...Object.fromEntries(CEFR_OPTIONS.map((c) => [c.id, c])),
  "B1+": CEFR_OPTIONS[4],
  "B2+": CEFR_OPTIONS[4],
  ALL: { id: "ALL", gradeFr: "6e – Term", shortLabel: "Tous", label: "Tous niveaux (6e → Term)", level: 0 },
};

export function createSeededRng(seed = Date.now()) {
  let s = (Number(seed) >>> 0) || 123456789;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function shuffle(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function xpNeededForLevel(lvl) {
  if (lvl <= 1) return 4;
  if (lvl === 2) return 7;
  if (lvl === 3) return 10;
  if (lvl === 4) return 14;
  return 14 + (lvl - 4) * 5;
}

function resolveVocabTopics(cefrId, vocabId = null, familyId = null) {
  if (vocabId && vocabId >= 1 && vocabId <= VOCAB_TOPICS.length) {
    const exact = VOCAB_TOPICS.filter((t) => t.id === Number(vocabId));
    if (exact.length) return exact;
  }
  const opt = CEFR_BY_ID[cefrId] || CEFR_BY_ID.A1;
  let pool = opt.level === 0 ? VOCAB_TOPICS : VOCAB_TOPICS.filter((t) => t.level === opt.level);
  if (!pool.length) pool = VOCAB_TOPICS;
  if (familyId && VOCAB_FAMILIES[familyId]) {
    const byFam = pool.filter((t) => t.family === familyId);
    if (byFam.length) return byFam;
    const anyLevelFam = VOCAB_TOPICS.filter((t) => t.family === familyId);
    if (anyLevelFam.length) return anyLevelFam;
  }
  return pool;
}

function pushEvent(state, type, payload = {}) {
  state.events.push({ type, ...payload });
}

function pushOutOfCovers(entity, pad = 16, arenaId = "quays") {
  for (const cov of getArenaCovers(arenaId)) {
    const dx = entity.x - cov.x;
    const dy = entity.y - cov.y;
    const ex = cov.rx + pad;
    const ey = cov.ry + pad;
    if (Math.abs(dx) < ex && Math.abs(dy) < ey) {
      const penX = ex - Math.abs(dx);
      const penY = ey - Math.abs(dy);
      if (penX < penY) {
        entity.x += dx >= 0 ? penX : -penX;
      } else {
        entity.y += dy >= 0 ? penY : -penY;
      }
    }
  }
}

function hitsAnyCover(x, y, r = 6, arenaId = "quays") {
  for (const cov of getArenaCovers(arenaId)) {
    if (Math.abs(x - cov.x) <= cov.rx + r && Math.abs(y - cov.y) <= cov.ry + r) {
      return cov;
    }
  }
  return null;
}

function drawChapterEntries(state, chapter, count = 4) {
  if (!state.vocabWordQueues) state.vocabWordQueues = new Map();
  let queue = state.vocabWordQueues.get(chapter.id);
  if (!queue || queue.length < count) {
    const fresh = shuffle(chapter.entries, state.rng);
    const existingSet = new Set((queue || []).map(([en]) => en.toLowerCase()));
    queue = [...(queue || []), ...fresh.filter(([en]) => !existingSet.has(en.toLowerCase()))];
  }
  const picked = queue.splice(0, count);
  state.vocabWordQueues.set(chapter.id, queue);
  const pickedSet = new Set(picked.map(([en]) => en.toLowerCase()));
  const rest = shuffle(
    chapter.entries.filter(([en]) => !pickedSet.has(en.toLowerCase())),
    state.rng
  );
  return [...picked, ...rest];
}

export function pickTopicPair(state) {
  const pool = state.vocabPool;
  if (!state.vocabOrder.length) {
    state.vocabOrder = shuffle(pool.map((_, idx) => idx), state.rng);
  }
  const idx = state.vocabOrder.pop();
  const target = pool[idx];
  const allowedCategories = new Set(
    target.safeCategories || ["clothes", "food_cooking", "animals_nature"]
  );

  let decoyCandidates = VOCAB_TOPICS.filter(
    (t) => allowedCategories.has(t.category) && t.level === target.level
  );
  if (!decoyCandidates.length) {
    decoyCandidates = VOCAB_TOPICS.filter(
      (t) => allowedCategories.has(t.category) && Math.abs(t.level - target.level) <= 1
    );
  }
  if (!decoyCandidates.length) {
    decoyCandidates = VOCAB_TOPICS.filter((t) => allowedCategories.has(t.category));
  }
  const decoyTopic = decoyCandidates[Math.floor(state.rng() * decoyCandidates.length)] || VOCAB_TOPICS[0];

  const targetWords = new Set(
    VOCAB_TOPICS.filter((t) => t.category === target.category || t.id === target.id).flatMap((t) =>
      t.entries.map(([en]) => en.toLowerCase())
    )
  );
  const cleanDecoys = decoyTopic.entries.filter(([en]) => !targetWords.has(en.toLowerCase()));

  return {
    targetTopic: target,
    decoyTopic,
    targetEntries: drawChapterEntries(state, target, 6),
    decoyEntries: shuffle(cleanDecoys.length ? cleanDecoys : decoyTopic.entries, state.rng),
    targetWords,
  };
}

function pickEnemyVariant(state, slotIdx, isArmoredSquad, isBossWeak) {
  if (isArmoredSquad) return "goliath";
  if (isBossWeak && state.boss?.tier >= 3) return "ufo";
  const t = state.elapsedSec;
  const sq = state.squadSeq;
  if (t < 20 && sq <= 2) {
    return slotIdx % 2 === 0 ? "rotor" : "gyro";
  }
  if (t < 48 && sq <= 5) {
    return ["jet", "prism", "rotor", "gyro"][slotIdx % 4];
  }
  return ["ufo", "jet", "prism", "gyro"][slotIdx % 4];
}

function createEnemy(state, spec, slotIdx = 0) {
  const id = ++state.nextId;
  const pos = { x: spec.x, y: spec.y };
  pushOutOfCovers(pos, 24, state.arenaId);
  const variant =
    spec.variant || pickEnemyVariant(state, slotIdx, Boolean(spec.armored), Boolean(spec.isBossWeak));
  const lvlCfg = getLevelConfig(state);
  const waveScale = getEndlessSpeedScale(state.elapsedSec);
  const variantSpeedMult = variant === "jet" ? 1.18 : variant === "goliath" ? 0.92 : variant === "ufo" ? 1.1 : 1.0;
  const mobileEase = state.isCompact ? 0.85 : 1.0;
  const speed = (spec.baseSpeed || 47) * lvlCfg.speedMult * waveScale * variantSpeedMult * mobileEase;
  const baseDist = state.isCompact ? 148 : 182;
  const hp = spec.hp || 1;
  const radius = spec.radius || (variant === "goliath" ? 24 : 22);
  return {
    id,
    x: pos.x,
    y: pos.y,
    vx: 0,
    vy: 0,
    kbVx: 0,
    kbVy: 0,
    stunTimer: 0,
    squashTimer: 0,
    radius,
    hp,
    maxHp: hp,
    armored: Boolean(spec.armored),
    word: spec.word,
    fr: spec.fr || "",
    topicFr: spec.topicFr || "",
    isTarget: Boolean(spec.isTarget),
    isBossWeak: Boolean(spec.isBossWeak),
    scannedDecoy: false,
    revealedTarget: false,
    squadId: spec.squadId || 0,
    courseId: spec.courseId || null,
    variant,
    speed,
    orbitSign: id % 2 === 0 ? 1 : -1,
    preferredDist: baseDist + (id % 3) * (state.isCompact ? 18 : 26),
    wobblePhase: state.rng() * Math.PI * 2,
    spawnGrace: spec.spawnGrace ?? 0.65,
    chargeTimer: 0,
    flashTimer: 0,
  };
}

export function applyDecoyScanner() {
  // Intentionally empty: bonuses never pre-reveal answers so students always read & think!
}

function placeSquadInRing(state, specs) {
  const p = state.player;
  const count = specs.length;
  const baseAngle = state.rng() * Math.PI * 2;
  const crowdBonus = count >= 6 ? (state.isCompact ? 10 : 24) : 0;
  const ringDist = (state.isCompact ? 160 : 212) + crowdBonus;

  specs.forEach((spec, i) => {
    const angle = baseAngle + (i * Math.PI * 2) / count + (state.rng() - 0.5) * 0.16;
    const dist = ringDist + (i % 2) * (state.isCompact ? 18 : 26);
    const x = clamp(p.x + Math.cos(angle) * dist, ARENA_MIN_X + 52, ARENA_MAX_X - 52);
    const y = clamp(p.y + Math.sin(angle) * dist, ARENA_MIN_Y + 46, ARENA_MAX_Y - 46);
    state.enemies.push(createEnemy(state, { ...spec, x, y }, i));
  });
}

function chooseVocabWaveRule(state) {
  // 3-Phase Vampire Survivors Progression:
  // Phase 1 (0..50s) = Translate | Phase 2 (50..100s) = Theme | Phase 3 (100..150s) = Intruder
  return getPhaseForElapsed(state.elapsedSec).rule;
}

function setupNextVocabSquad(state, isInitial = false) {
  state.waveEpoch += 1;
  state.squadSeq += 1;
  const squadId = state.squadSeq;
  const pack = pickTopicPair(state);
  const lvlCfg = getLevelConfig(state.vocabId ? pack.targetTopic.level : state);
  const phaseDef = getPhaseForElapsed(state.elapsedSec);
  state.currentPhase = phaseDef.phaseNum;
  const rule = phaseDef.rule;
  const isArmoredSquad = state.elapsedSec >= lvlCfg.armoredAfterSec && squadId % 3 === 0;

  if (!isInitial) {
    for (const e of state.enemies) {
      spawnBurst(state, e.x, e.y, "#3ec6e8", 6);
    }
    state.enemies = [];
    state.enemyShots = [];
    state.projectiles = [];
    state.player.burstQueue = 0;
  }

  const fam = VOCAB_FAMILIES[pack.targetTopic.family] || VOCAB_FAMILIES.quotidien;
  let specs = [];
  let badge = "";
  let actionVerb = "";
  let headline = "";
  let subline = "";
  let safeTopicFr = "";
  let expectedSample = pack.targetEntries[0][0];
  let accentColor = fam.color;
  let totalTargets = 1;

  const extraDecoys = getEndlessExtraDecoys(state);
  const maxSquadSize = state.isCompact ? 6 : 8;

  if (rule === "translate") {
    // PHASE 1 — Pure Translation: 1 exact English translation target + level & endless-scaled decoys!
    const [targetEn, targetFr] = pack.targetEntries[0];
    const otherSame = pack.targetEntries
      .filter(([en, fr]) => en.toLowerCase() !== targetEn.toLowerCase() && fr !== targetFr)
      .slice(0, lvlCfg.translateSameDecoys);
    const totalDecoyGoal = Math.min(
      maxSquadSize - 1,
      lvlCfg.translateSameDecoys + lvlCfg.translateOtherDecoys + extraDecoys
    );
    const otherDecoys = pack.decoyEntries.slice(0, Math.max(1, totalDecoyGoal - otherSame.length));

    accentColor = "#0284c7";
    badge = isArmoredSquad ? "PHASE 1/3 · BLINDÉ" : "PHASE 1/3 · TRADUIS";
    actionVerb = "TIRE SUR :";
    headline = `« ${targetFr} »`;
    subline = isArmoredSquad ? `Blindé (2 tirs) · ${pack.targetTopic.titleFr}` : pack.targetTopic.titleFr;
    expectedSample = targetEn;
    totalTargets = 1;

    specs = shuffle(
      [
        {
          word: targetEn,
          fr: targetFr,
          topicFr: pack.targetTopic.titleFr,
          isTarget: true,
          isBossWeak: Boolean(state.boss),
          armored: isArmoredSquad,
          hp: isArmoredSquad ? 2 : 1,
          squadId,
        },
        ...otherSame.map(([en, fr]) => ({
          word: en,
          fr,
          topicFr: pack.targetTopic.titleFr,
          isTarget: false,
          armored: isArmoredSquad,
          hp: 1,
          squadId,
        })),
        ...otherDecoys.map(([en, fr]) => ({
          word: en,
          fr,
          topicFr: pack.decoyTopic.titleFr,
          isTarget: false,
          armored: isArmoredSquad,
          hp: 1,
          squadId,
        })),
      ],
      state.rng
    );
  } else if (rule === "intruder") {
    // PHASE 3 — Odd-One-Out Climax: N words share targetTopic + 1 intruder from decoyTopic!
    // Never write the group name in the banner so there is ZERO Stroop trap!
    const safeTopic = pack.targetTopic;
    const intruderTopic = pack.decoyTopic;
    const desiredSafe = Math.min(maxSquadSize - 1, lvlCfg.intruderSafeCount + Math.min(1, extraDecoys));
    const safeCount = Math.min(desiredSafe, pack.targetEntries.length);
    const safeMembers = pack.targetEntries.slice(0, safeCount);
    const [intruderEn, intruderFr] = pack.decoyEntries[0];

    accentColor = "#db2777";
    badge = isArmoredSquad
      ? lvlCfg.intruderPromptEn
        ? "PHASE 3/3 · ARMORED"
        : "PHASE 3/3 · BLINDÉ"
      : lvlCfg.intruderPromptEn
        ? "PHASE 3/3 · ODD ONE"
        : "PHASE 3/3 · INTRUS";
    actionVerb = "";
    headline = lvlCfg.intruderPromptEn
      ? `${safeCount} words belong together → Shoot the ODD ONE OUT!`
      : `${safeCount} mots vont ensemble → Tire sur l'INTRUS !`;
    subline = isArmoredSquad
      ? lvlCfg.intruderPromptEn
        ? "Armored target (2 hits)"
        : "Blindé (2 tirs)"
      : `${pack.targetTopic.cefr} · ${pack.targetTopic.gradeFr}`;
    safeTopicFr = safeTopic.titleFr;
    expectedSample = `${intruderEn} (${intruderTopic.titleFr})`;
    totalTargets = 1;

    specs = shuffle(
      [
        {
          word: intruderEn,
          fr: intruderFr,
          topicFr: intruderTopic.titleFr,
          isTarget: true,
          isBossWeak: Boolean(state.boss),
          armored: isArmoredSquad,
          hp: isArmoredSquad ? 2 : 1,
          squadId,
        },
        ...safeMembers.map(([en, fr]) => ({
          word: en,
          fr,
          topicFr: safeTopic.titleFr,
          isTarget: false,
          armored: isArmoredSquad,
          hp: 1,
          squadId,
        })),
      ],
      state.rng
    );
  } else {
    // PHASE 2 — Concrete Theme Hunt: shoot all words matching the displayed theme!
    // Scaffolding scales smoothly by CEFR: 2 examples (A1/A2) -> 1 example (A2+) -> 0 examples (B1) -> English prompt (B2)!
    const targetCount = state.elapsedSec >= 60 ? lvlCfg.themeTargetsLate : lvlCfg.themeTargetsEarly;
    const targets = pack.targetEntries.slice(0, targetCount);
    const maxDecoys = Math.max(2, maxSquadSize - targets.length);
    const decoys = pack.decoyEntries.slice(0, Math.min(maxDecoys, lvlCfg.themeDecoys + extraDecoys));
    totalTargets = targets.length;

    const spawnedSet = new Set(targets.map(([en]) => en.toLowerCase()));
    const unusedExamples =
      lvlCfg.themeExamples > 0
        ? pack.targetEntries
            .slice(targetCount)
            .filter(([en]) => !spawnedSet.has(en.toLowerCase()))
            .slice(0, lvlCfg.themeExamples)
            .map(([en]) => en)
        : [];
    const exampleHint = unusedExamples.length
      ? `ex. : ${unusedExamples.join(", ")}`
      : lvlCfg.themePromptEn
        ? `English immersion · ${targetCount} targets`
        : `Sans indice · ${pack.targetTopic.cefr}`;

    accentColor = fam.color;
    badge = isArmoredSquad
      ? `PHASE 2/3 · 2 TIRS`
      : lvlCfg.themePromptEn
        ? `PHASE 2/3 · THEME`
        : `PHASE 2/3 · THÈME`;
    actionVerb = lvlCfg.themePromptEn ? "TARGET :" : "TIRE SUR :";
    headline = lvlCfg.themePromptEn ? pack.targetTopic.titleEn : pack.targetTopic.titleFr;
    subline = isArmoredSquad ? `Blindés · ${exampleHint}` : exampleHint;
    expectedSample = targets[0][0];

    specs = shuffle(
      [
        ...targets.map(([en, fr]) => ({
          word: en,
          fr,
          topicFr: pack.targetTopic.titleFr,
          isTarget: true,
          isBossWeak: Boolean(state.boss),
          armored: isArmoredSquad,
          hp: isArmoredSquad ? 2 : 1,
          squadId,
        })),
        ...decoys.map(([en, fr]) => ({
          word: en,
          fr,
          topicFr: pack.decoyTopic.titleFr,
          isTarget: false,
          armored: isArmoredSquad,
          hp: 1,
          squadId,
        })),
      ],
      state.rng
    );
  }

  state.activeVocab = {
    squadId,
    phaseNum: phaseDef.phaseNum,
    rule,
    armored: isArmoredSquad,
    badge,
    actionVerb,
    headline,
    subline,
    safeTopicFr,
    accentColor,
    familyId: pack.targetTopic.family || "quotidien",
    familyLabel: fam.labelFr,
    familyColor: fam.color,
    topicId: pack.targetTopic.id,
    category: pack.targetTopic.category,
    gradeFr: pack.targetTopic.gradeFr,
    cefr: pack.targetTopic.cefr,
    titleFr: pack.targetTopic.titleFr,
    titleEn: pack.targetTopic.titleEn,
    level: pack.targetTopic.level,
    expectedAnswerSample: expectedSample,
    killsInSquad: 0,
    goalInSquad: totalTargets,
    resolved: false,
  };

  placeSquadInRing(state, specs);
  applyDecoyScanner(state);

  if (!isInitial) {
    pushEvent(state, "squad-change", {
      phaseNum: phaseDef.phaseNum,
      rule,
      headline,
      armored: isArmoredSquad,
    });
  }
}

function spawnBurst(state, x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = state.rng() * Math.PI * 2;
    const spd = 70 + state.rng() * 190;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      life: 0.35 + state.rng() * 0.25,
      maxLife: 0.6,
      size: 3 + state.rng() * 4,
      color,
    });
  }
}

function spawnGems(state, x, y, count = 2, value = 1) {
  for (let i = 0; i < count; i++) {
    let gemVal = value;
    // Vampire Survivors floor-gem consolidation: if >55 gems lie on the floor, merge oldest into a gold gem!
    if (state.gems.length >= 55) {
      const oldestIdx = state.gems.findIndex((g) => !g.magnetized);
      if (oldestIdx >= 0) {
        gemVal += state.gems[oldestIdx].value;
        state.gems.splice(oldestIdx, 1);
      }
    }
    const a = state.rng() * Math.PI * 2;
    const spd = 55 + state.rng() * 75;
    state.gems.push({
      id: ++state.nextId,
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      value: gemVal,
      magnetized: false,
      color: gemVal > 1 ? "#f6c332" : "#3ec6e8",
      age: 0,
    });
  }
}

function recordMistake(state, entry) {
  const key = `${entry.kind}:${entry.prompt || entry.wrongWord}:${entry.expected}`;
  if (state.mistakeKeys.has(key)) return;
  state.mistakeKeys.add(key);
  state.mistakes.push(entry);
}

function drawBossQuestionForState(state) {
  const lvl = getLevelConfig(state).level || 1;
  let pool = BOSS_QUESTIONS.filter((q) => q.level === lvl);
  if (!pool.length) pool = BOSS_QUESTIONS;
  if (!state.bossQuestionOrder || !state.bossQuestionOrder.length) {
    state.bossQuestionOrder = shuffle(pool.map((q) => q.id), state.rng);
  }
  const nextId = state.bossQuestionOrder.pop();
  const q = pool.find((item) => item.id === nextId) || pool[0];
  const indexed = q.choices.map((text, idx) => ({ text, isCorrect: idx === q.answerIdx }));
  const shuffled = shuffle(indexed, state.rng);
  const correctIndex = shuffled.findIndex((c) => c.isCorrect);
  return {
    id: q.id,
    cefr: q.cefr,
    promptFr: q.promptFr,
    speakEn: q.speakEn,
    choices: shuffled.map((c) => c.text),
    correctIndex,
    correctText: shuffled[correctIndex]?.text || q.choices[q.answerIdx],
  };
}

export function triggerBossChallenge(state) {
  if (state.phase === "ended" || state.phase === "boss-quiz") return false;
  const bossMeta = BOSS_ROSTER[(Math.max(1, state.bossCount || 1) - 1) % BOSS_ROSTER.length];
  const title = state.boss?.title || `${bossMeta.name} MK-${Math.max(1, state.bossCount || 1)}`;
  const q = drawBossQuestionForState(state);
  state.enemyShots = [];
  state.player.burstQueue = 0;
  state.player.invulnTimer = Math.max(state.player.invulnTimer, 1.2);
  state.bossChallenge = {
    seq: ++state.questionSeq,
    bossTitle: title,
    bossSubEn: bossMeta.titleEn,
    accent: bossMeta.accent,
    ...q,
  };
  state.phase = "boss-quiz";
  pushEvent(state, "boss-quiz", {
    title,
    promptFr: q.promptFr,
    speakEn: q.speakEn,
  });
  return true;
}

export function answerBossQuestion(state, choiceIdx) {
  if (state.phase !== "boss-quiz" || !state.bossChallenge) return null;
  const ch = state.bossChallenge;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const bx = state.boss?.x ?? state.player.x;
  const by = state.boss?.y ?? state.player.y - 40;
  const isCorrect = Number(choiceIdx) === ch.correctIndex;

  state.boss = null;
  state.bossChallenge = null;
  state.enemyShots = [];
  state.player.invulnTimer = Math.max(state.player.invulnTimer, 1.35);

  if (isCorrect) {
    state.bossesDefeated += 1;
    const pts = hero.passiveId === "boss-hunter" ? 500 : 350;
    state.score += pts;
    if (state.lives < state.maxLives) {
      state.lives += 1;
    }
    spawnBurst(state, bx, by, "#fbbf24", 26);
    state.floatTexts.push({
      x: state.player.x,
      y: state.player.y - 34,
      text: `BOSS DEFEATED! +${pts}`,
      color: "#fde047",
      life: 1.5,
      maxLife: 1.5,
    });
    pushEvent(state, "boss-down", {
      title: ch.bossTitle,
      speakEn: ch.speakEn,
      pts,
    });

    const choices = pickUpgradeChoices(state, state.rng, 3);
    if (choices.length > 0) {
      state.pendingUpgrades = choices;
      state.upgradeSource = "boss";
      state.phase = "levelup";
      pushEvent(state, "levelup", { level: state.level, fromBoss: true });
    } else {
      state.score += 300;
      state.player.superCharge = 100;
      state.phase = "playing";
      pushEvent(state, "max-overcharge", { level: state.level });
    }
    return { correct: true, correctText: ch.correctText, speakEn: ch.speakEn };
  }

  // Wrong answer -> NO bonus! Record mistake & resume combat immediately!
  state.bossQuestionsMissed = (state.bossQuestionsMissed || 0) + 1;
  recordMistake(state, {
    kind: "boss",
    wrongWord: ch.choices[Number(choiceIdx)] || "—",
    wrongFr: ch.promptFr,
    wrongTopicFr: `Boss · ${ch.bossTitle}`,
    expected: ch.correctText,
  });
  spawnBurst(state, bx, by, "#94a3b8", 14);
  state.floatTexts.push({
    x: state.player.x,
    y: state.player.y - 32,
    text: "BOSS ESCAPED · NO BONUS",
    color: "#f87171",
    life: 1.4,
    maxLife: 1.4,
  });
  state.phase = "playing";
  pushEvent(state, "boss-fail", {
    title: ch.bossTitle,
    correctText: ch.correctText,
    speakEn: ch.speakEn,
    promptFr: ch.promptFr,
  });
  return { correct: false, correctText: ch.correctText, speakEn: ch.speakEn };
}

function spawnMiniBoss(state) {
  state.bossCount += 1;
  const tier = ((state.bossCount - 1) % 4) + 1;
  const meta = BOSS_ROSTER[tier - 1];
  const bossTitle = `${meta.name} MK-${state.bossCount}`;
  const hp = 2;
  const p = state.player;
  const bx = clamp(p.x + (p.x > WORLD_W / 2 ? -220 : 220), ARENA_MIN_X + 75, ARENA_MAX_X - 75);
  const by = clamp(ARENA_MIN_Y + 95, ARENA_MIN_Y + 70, ARENA_MAX_Y - 120);

  state.boss = {
    id: ++state.nextId,
    tier,
    title: bossTitle,
    accent: meta.accent,
    x: bx,
    y: by,
    vx: 0,
    vy: 0,
    hp,
    maxHp: hp,
    radius: tier >= 3 ? 40 : 36,
    flashTimer: 0,
    age: 0,
    fireTimer: 2.4,
  };

  for (const e of state.enemies) {
    if (e.isTarget) e.isBossWeak = true;
  }

  state.floatTexts.push({
    x: bx,
    y: by - 44,
    text: "BOSS INCOMING!",
    color: "#fde047",
    life: 1.4,
    maxLife: 1.4,
  });
  spawnBurst(state, bx, by, "#f6c332", 18);
  pushEvent(state, "boss-spawn", { title: bossTitle, bossCount: state.bossCount });
}

function damageMiniBoss(state, fromX, fromY, hits = 1) {
  if (!state.boss) return;
  const boss = state.boss;
  boss.hp = Math.max(0, boss.hp - hits);
  boss.flashTimer = 0.25;
  state.bossBolts.push({
    x1: fromX,
    y1: fromY,
    x2: boss.x,
    y2: boss.y,
    life: 0.35,
    maxLife: 0.35,
  });
  spawnBurst(state, boss.x, boss.y, "#f6c332", 12);

  if (boss.hp <= 0) {
    // Shield broken -> Stop the game & pose the Boss English Question for the Bonus!
    triggerBossChallenge(state);
  }
}

function triggerRepulsePulse(
  state,
  radius = 185,
  color = "#f59e0b",
  knockbackForce = 320,
  stunSec = 0.35,
  originX = null,
  originY = null
) {
  const cx = originX ?? state.player.x;
  const cy = originY ?? state.player.y;
  state.superEffects.push({
    x: cx,
    y: cy,
    radius: 22,
    maxRadius: radius,
    color,
    style: "shockwave",
    life: 0.34,
    maxLife: 0.34,
  });
  state.enemyShots = state.enemyShots.filter((s) => {
    const hit = Math.hypot(s.x - cx, s.y - cy) <= radius + 18;
    if (hit) spawnBurst(state, s.x, s.y, color, 5);
    return !hit;
  });
  for (const e of state.enemies) {
    const dx = e.x - cx;
    const dy = e.y - cy;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < radius) {
      const ratio = 0.45 + 0.55 * (1 - dist / radius);
      e.kbVx = (dx / dist) * knockbackForce * ratio;
      e.kbVy = (dy / dist) * knockbackForce * ratio;
      e.stunTimer = Math.max(e.stunTimer || 0, stunSec);
      e.squashTimer = 0.28;
      e.chargeTimer = 0;
    }
  }
}

function spawnHoloClone(state) {
  const rank = state.upgrades.holo || 0;
  if (rank <= 0) return false;
  const p = state.player;
  const dur = state.evolutions?.holo ? 6.5 : 3.8 + rank * 0.8;
  state.holoClone = {
    id: ++state.nextId,
    x: p.x,
    y: p.y,
    facingX: p.facingX || 1,
    life: dur,
    maxLife: dur,
  };
  spawnBurst(state, p.x, p.y, "#22d3ee", 10);
  state.floatTexts.push({
    x: p.x,
    y: p.y - 36,
    text: "HOLO-CLONE!",
    color: "#38bdf8",
    life: 0.95,
    maxLife: 0.95,
  });
  pushEvent(state, "holo");
  return true;
}

function applyPlayerDamage(state, reason, toastText, toastTone = "bad") {
  const p = state.player;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  if (p.invulnTimer > 0 || p.dashTimer > 0) return false;

  if (p.shieldReady) {
    p.shieldReady = false;
    const baseCd = hero.passiveId === "pixel-shield" ? 16 : 21;
    p.shieldCooldown = state.evolutions?.shield
      ? 6.5
      : Math.max(8, baseCd - (state.upgrades.shield || 0) * 4);
    p.invulnTimer = 0.95;
    if (state.evolutions?.shield) {
      state.enemyShots = [];
      state.cryoTimer = Math.max(state.cryoTimer || 0, 3.0);
      triggerRepulsePulse(state, 220, "#60a5fa");
    }
    spawnBurst(state, p.x, p.y, "#60a5fa", 16);
    pushEvent(state, "shield", { message: `Bouclier activé ! (${toastText})` });
    return false;
  }

  state.lives = Math.max(0, state.lives - 1);
  state.combo = 0;
  p.invulnTimer = 1.35;
  p.hurtTimer = 0.35;
  state.cameraShake = 0.26;
  spawnBurst(state, p.x, p.y, "#ef4444", 14);
  pushEvent(state, "hurt", { message: toastText, tone: toastTone, reason });

  if (state.lives <= 0) {
    finishRun(state, false);
  }
  return true;
}

function finishRun(state, victory) {
  if (state.phase === "ended") return;
  state.phase = "ended";
  state.victory = Boolean(victory);
  if (victory) {
    state.score += state.lives * 80 + state.level * 50;
  }
  pushEvent(state, victory ? "victory" : "gameover", { score: state.score });
}

export function endEndlessRun(state) {
  finishRun(state, state.elapsedSec >= PHASE_DURATION_SEC * 3 || state.bossesDefeated >= 1);
}

export function getRunGrade(state) {
  const total = state.hitsOk + state.hitsBad;
  const accuracy = total > 0 ? state.hitsOk / total : 0;
  if (state.elapsedSec >= 120 && accuracy >= 0.82 && state.bossesDefeated >= 2) return "S";
  if ((state.elapsedSec >= 75 || state.bossesDefeated >= 1) && accuracy >= 0.7) return "A";
  if (state.elapsedSec >= 38 || state.hitsOk >= 8) return "B";
  return "C";
}

export function setViewportMode(state, isCompact) {
  state.isCompact = Boolean(isCompact);
  state.viewW = state.isCompact ? MOBILE_VIEW_W : VIEW_W;
  state.viewH = state.isCompact ? MOBILE_VIEW_H : VIEW_H;
  state.cameraX = clamp(state.player.x - state.viewW / 2, 0, WORLD_W - state.viewW);
  state.cameraY = clamp(state.player.y - state.viewH / 2, 0, WORLD_H - state.viewH);
}

// Allows tapping directly on an English word label OR drone body on mobile/desktop!
export function findEnemyAtWorldPoint(state, wx, wy) {
  let best = null;
  let bestDist = Infinity;
  for (const e of state.enemies) {
    if (!e || e.scannedDecoy) continue;
    // Check drone body radius + generous touch halo
    const bodyDist = Math.hypot(wx - e.x, wy - e.y);
    if (bodyDist <= e.radius + 24 && bodyDist < bestDist) {
      best = e;
      bestDist = bodyDist;
      continue;
    }
    // Check word pill box above (or below near top boss bar) the drone!
    const approxPillHalfW = Math.max(42, e.word.length * 6.5 + 18);
    const pillCy = e.y - e.radius - 21;
    if (Math.abs(wx - e.x) <= approxPillHalfW && Math.abs(wy - pillCy) <= 24) {
      const d = Math.hypot(wx - e.x, wy - pillCy);
      if (d < bestDist) {
        best = e;
        bestDist = d;
      }
    }
  }
  return best;
}

export function createGameState({
  mode = "survival",
  cefr = "A1",
  vocabId = null,
  familyId = null,
  heroId = DEFAULT_HERO_ID,
  arenaId = DEFAULT_ARENA_ID,
  isCompact = false,
  seed = Date.now(),
} = {}) {
  const hero = HEROES_BY_ID[heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const arena = ARENAS_BY_ID[arenaId] || ARENAS_BY_ID[DEFAULT_ARENA_ID];
  const cleanCefr = cefr === "B1+" || cefr === "B2+" ? "B2" : CEFR_BY_ID[cefr] ? cefr : "A1";
  const cleanVocabId = vocabId ? clamp(Math.round(Number(vocabId)), 1, VOCAB_TOPICS.length) : null;
  const cleanFamilyId = !cleanVocabId && familyId && VOCAB_FAMILIES[familyId] ? familyId : null;
  const rng = createSeededRng(seed);
  const viewW = isCompact ? MOBILE_VIEW_W : VIEW_W;
  const viewH = isCompact ? MOBILE_VIEW_H : VIEW_H;

  // 4 base hearts (5 for tank heroes Atlas & Griff) so mobile/classroom runs feel fair & achievable!
  const maxLives = 4 + (hero.extraHearts || 0);
  const state = {
    seed,
    rng,
    mode: mode || "survival",
    currentPhase: 1,
    currentCycle: 1,
    cefr: cleanCefr,
    vocabId: cleanVocabId,
    familyId: cleanFamilyId,
    heroId: hero.id,
    arenaId: arena.id,
    isCompact: Boolean(isCompact),
    viewW,
    viewH,
    phase: "playing",
    victory: false,
    waveEpoch: 0,
    squadSeq: 0,
    squadPauseTimer: 0,
    elapsedSec: 0,
    remainingSec: PHASE_DURATION_SEC,
    nextBossSpawnAt: 26,
    nextBossQuizAt: PHASE_DURATION_SEC,
    cryoTimer: 0,
    shockwaveTimer: 4.5,
    holoAutoTimer: 8.5,
    holoClone: null,
    bossCount: 0,
    bossesDefeated: 0,
    bossQuestionsMissed: 0,
    bossChallenge: null,
    bossQuestionOrder: [],
    upgradeSource: "xp",
    boss: null,
    bossBolts: [],
    enemyFireTimer: 2.5,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hitsOk: 0,
    hitsBad: 0,
    level: 1,
    weaponEvolved: false,
    xp: 0,
    xpNext: xpNeededForLevel(1),
    lives: maxLives,
    maxLives,
    nextId: 0,
    questionSeq: 0,
    cameraX: WORLD_W / 2 - viewW / 2,
    cameraY: clamp(348 - viewH / 2, 0, WORLD_H - viewH),
    cameraShake: 0,
    upgrades: {},
    evolutions: {},
    pendingUpgrades: [],
    vocabWordQueues: new Map(),
    vocabPool: resolveVocabTopics(cleanCefr, cleanVocabId, cleanFamilyId),
    vocabOrder: [],
    activeVocab: null,
    enemies: [],
    enemyShots: [],
    projectiles: [],
    gems: [],
    particles: [],
    afterimages: [],
    superEffects: [],
    floatTexts: [],
    mistakes: [],
    mistakeKeys: new Set(),
    events: [],
    player: {
      x: WORLD_W / 2,
      y: 348,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      aimAngle: 0,
      lockedTargetId: null,
      walkCycle: 0,
      fireCooldown: 0,
      burstQueue: 0,
      burstTimer: 0,
      burstAngle: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      pulseTimer: 5.5,
      invulnTimer: 0.9,
      hurtTimer: 0,
      superCharge: 0,
      turboTimer: 0,
      bassTimer: 4.0,
      orbitalAngle: 0,
      shadowStrikeReady: false,
      shieldReady: hero.passiveId === "royal-aegis",
      shieldCooldown: hero.passiveId === "pixel-shield" ? 6 : 0,
      quipText: "",
      quipTone: "ok",
      quipTimer: 0,
      stepDustTimer: 0,
      afterimageTimer: 0,
    },
  };

  setupNextVocabSquad(state, true);
  return state;
}

export function computeAutoAimAngle(state) {
  const p = state.player;
  if (p.lockedTargetId) {
    const locked = state.enemies.find((e) => e.id === p.lockedTargetId && !e.scannedDecoy);
    if (locked) return Math.atan2(locked.y - p.y, locked.x - p.x);
    p.lockedTargetId = null;
  }

  const candidates = state.enemies.filter((e) => !e.scannedDecoy);
  const pool = candidates.length ? candidates : state.enemies;
  if (!pool.length) {
    return Math.atan2(p.facingY || 0, p.facingX || 1);
  }
  const fLen = Math.hypot(p.facingX, p.facingY) || 1;
  const fx = p.facingX / fLen;
  const fy = p.facingY / fLen;

  let best = null;
  let bestScore = Infinity;
  for (const e of pool) {
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 560) continue;
    const nx = dx / (dist || 1);
    const ny = dy / (dist || 1);
    const dot = nx * fx + ny * fy;
    // Strong forward cone weighting so pushing the joystick toward a word aims at THAT word!
    const weighted = dist * (1.25 - dot * 0.42);
    if (weighted < bestScore) {
      bestScore = weighted;
      best = e;
    }
  }
  if (!best) return Math.atan2(p.facingY || 0, p.facingX || 1);
  return Math.atan2(best.y - p.y, best.x - p.x);
}

export function triggerDash(state) {
  if (state.phase !== "playing") return false;
  const p = state.player;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  if (p.dashCooldown > 0 || p.dashTimer > 0) return false;
  const len = Math.hypot(p.vx, p.vy);
  if (len > 20) {
    p.dashDirX = p.vx / len;
    p.dashDirY = p.vy / len;
  } else {
    const fl = Math.hypot(p.facingX, p.facingY) || 1;
    p.dashDirX = p.facingX / fl;
    p.dashDirY = p.facingY / fl;
  }
  p.dashTimer = 0.2;
  const holoRank = state.upgrades.holo || 0;
  const heroCdMult = hero.dashCdMult || 1.0;
  p.dashCooldown = state.evolutions?.holo
    ? 1.15 * heroCdMult
    : Math.max(0.85, 2.05 * heroCdMult * Math.pow(0.87, holoRank));
  p.invulnTimer = Math.max(p.invulnTimer, 0.34);

  // Deploy Holo-Clone at starting spot before dashing away!
  if (holoRank > 0) {
    spawnHoloClone(state);
  }

  // Hero Dash Passives & Cryo 3/3 Evolution ("Zéro Absolu"):
  if (state.upgrades.cryo || hero.passiveId === "frost-dash") {
    const dur = state.evolutions?.cryo ? 5.0 : 2.4 + (state.upgrades.cryo || 0) * 0.6;
    state.cryoTimer = Math.max(state.cryoTimer || 0, dur);
    if (state.evolutions?.cryo) {
      state.enemyShots = [];
      triggerRepulsePulse(state, 240, "#38bdf8", 340, 0.5);
    }
  }
  if (hero.passiveId === "zoomies") {
    triggerRepulsePulse(state, 135, "#facc15", 240, 0.25);
  } else if (state.upgrades.shockwave) {
    triggerRepulsePulse(state, 155 + state.upgrades.shockwave * 24, "#f59e0b", 320, 0.35);
  }
  if (hero.passiveId === "shadow-reset") {
    p.shadowStrikeReady = true;
  }

  spawnBurst(state, p.x, p.y + 12, "#3ec6e8", 6);
  pushEvent(state, "dash");
  return true;
}

function spawnHeroProjectile(state, angle, isFollowUp = false) {
  const p = state.player;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const evolved = Boolean(state.weaponEvolved);
  const shadowCrit = !isFollowUp && Boolean(p.shadowStrikeReady);
  if (shadowCrit) p.shadowStrikeReady = false;

  const homingRank = (state.upgrades.homing || 0) + (hero.innateHoming ? 1 : 0);
  const powerEvo = Boolean(state.evolutions?.power);
  const spdMult = (1 + (state.upgrades.homing || 0) * 0.25) * (evolved ? 1.2 : 1.0);
  const speed = hero.projSpeed * spdMult;
  const baseDmg = hero.baseDamage || 1;
  const damage = baseDmg + (state.upgrades.power || 0) + (evolved ? 1 : 0) + (shadowCrit ? 1 : 0);

  state.projectiles.push({
    id: ++state.nextId,
    x: p.x + Math.cos(angle) * 24,
    y: p.y + Math.sin(angle) * 24,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    speed,
    angle,
    damage,
    bonusGems: shadowCrit ? 2 : 0,
    evolved: evolved || powerEvo,
    radius: hero.projRadius + (state.upgrades.power || 0) * 1.5 + (powerEvo ? 4 : 0) + (evolved ? 3 : 0),
    color: powerEvo || evolved ? "#fde047" : shadowCrit ? "#f43f5e" : hero.projColor,
    style: hero.weaponStyle,
    homingStrength: homingRank * 2.4,
    clearsEnemyShot: Boolean(hero.clearsEnemyShot || evolved || powerEvo),
    isFollowUp,
    life: 0.95,
    maxLife: 0.95,
  });
}

export function fireWeapon(state, explicitAngle = null) {
  if (state.phase !== "playing") return false;
  const p = state.player;
  if (p.fireCooldown > 0) return false;

  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const fervorMult = hero.passiveId === "streak-fervor" && state.combo >= 3 ? 1.18 : 1.0;
  const rapidMult = (1 + (state.upgrades.homing || 0) * 0.22) * fervorMult;
  p.fireCooldown = 0.32 / (hero.fireRateMult * rapidMult);

  const angle = Number.isFinite(explicitAngle) ? explicitAngle : computeAutoAimAngle(state);
  p.aimAngle = angle;
  p.facingX = Math.cos(angle);
  p.facingY = Math.sin(angle);

  spawnHeroProjectile(state, angle, false);
  const totalBurst = (hero.burstCount || 1) + (state.evolutions?.homing ? 1 : 0);
  if (totalBurst > 1) {
    p.burstQueue = totalBurst - 1;
    p.burstTimer = 0.08;
    p.burstAngle = angle;
  }

  pushEvent(state, "shoot");
  return true;
}

function triggerSelectiveRicochet(state, sourceEnemy) {
  const rank = state.upgrades.ricochet || 0;
  if (rank <= 0) return;

  const otherTargets = state.enemies.filter((e) => e.isTarget && e.id !== sourceEnemy.id);
  if (!otherTargets.length) {
    if (state.boss) {
      damageMiniBoss(state, sourceEnemy.x, sourceEnemy.y, 1);
    } else {
      spawnGems(state, sourceEnemy.x, sourceEnemy.y, 1, 1);
    }
    return;
  }

  const waveBefore = state.waveEpoch;
  const hitsToChain = otherTargets.slice(0, rank);
  for (const nxt of hitsToChain) {
    if (state.waveEpoch !== waveBefore || state.phase !== "playing") break;
    const idx = state.enemies.findIndex((e) => e.id === nxt.id);
    if (idx < 0) continue;
    state.enemies.splice(idx, 1);
    state.bossBolts.push({
      x1: sourceEnemy.x,
      y1: sourceEnemy.y,
      x2: nxt.x,
      y2: nxt.y,
      life: 0.3,
      maxLife: 0.3,
    });
    handleTargetEliminated(state, nxt, true);
  }
}

function handleTargetEliminated(state, enemy, isChainOrSuper = false, extraGems = 0) {
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const p = state.player;

  state.hitsOk += 1;
  state.combo += 1;
  if (state.combo > state.maxCombo) state.maxCombo = state.combo;

  const comboBonus = Math.min(80, (state.combo - 1) * 10);
  const powerBonus = (state.upgrades.power || 0) * 25;
  const pts = (isChainOrSuper ? 65 : 50) + comboBonus + powerBonus + (enemy.armored ? 30 : 0);
  state.score += pts;

  const superMult = 1 + (state.upgrades.supercharge || 0) * 0.3;
  if (!isChainOrSuper) {
    p.superCharge = Math.min(100, p.superCharge + 26 * superMult);
  }

  // Hero On-Kill Passives & Heart 3/3 Evolution ("Cœur de Phénix"):
  if (hero.passiveId === "shadow-reset") {
    p.dashCooldown = 0;
  }
  if (hero.passiveId === "elixir-heal" && state.combo > 0 && state.combo % 5 === 0 && state.lives < state.maxLives) {
    state.lives += 1;
    spawnBurst(state, p.x, p.y, "#4ade80", 12);
  }
  if (state.evolutions?.heart && state.hitsOk > 0 && state.hitsOk % 8 === 0 && state.lives < state.maxLives) {
    state.lives += 1;
    spawnBurst(state, p.x, p.y, "#f43f5e", 14);
  }
  const vegaBonusGem = hero.passiveId === "boss-hunter" ? 1 : 0;

  spawnBurst(state, enemy.x, enemy.y, "#22c55e", 10);
  const gemCount = 2 + (enemy.armored ? 1 : 0) + vegaBonusGem + extraGems;
  spawnGems(state, enemy.x, enemy.y, gemCount, 1);

  if (enemy.isBossWeak && state.boss) {
    const bossHits =
      (hero.passiveId === "boss-hunter" ? 2 : 1) + (state.evolutions?.power ? 1 : 0);
    damageMiniBoss(state, enemy.x, enemy.y, bossHits);
  }

  // Crisp English arcade callout above eliminated target!
  let callout = "";
  let calloutCol = "#86efac";
  if (state.combo === 3) {
    callout = "x3 ON A ROLL!";
    calloutCol = "#fde047";
  } else if (state.combo === 5) {
    callout = "x5 ON FIRE!";
    calloutCol = "#fb923c";
  } else if (state.combo === 8) {
    callout = "x8 UNSTOPPABLE!";
    calloutCol = "#f43f5e";
  } else if (state.combo >= 12 && state.combo % 4 === 0) {
    callout = `x${state.combo} LEGENDARY!`;
    calloutCol = "#fde047";
  } else if (!isChainOrSuper) {
    const quips = ["NICE!", "GREAT SHOT!", "SPOT ON!", "BULLSEYE!"];
    callout = quips[state.hitsOk % quips.length];
  }
  if (callout) {
    state.floatTexts.push({
      x: enemy.x,
      y: enemy.y - 24,
      text: callout,
      color: calloutCol,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  pushEvent(state, "hit-ok", {
    word: enemy.word,
    speakEn: isChainOrSuper ? "" : enemy.word,
    combo: state.combo,
    pts,
  });

  // VOCAB SQUAD RESOLUTION: NO lone replacement spawns! Squad clears when all squad targets are down!
  // Note: XP gems remain on the arena floor so the player must physically move to collect them!
  if (state.activeVocab && !state.activeVocab.resolved) {
    state.activeVocab.killsInSquad += 1;
    const anyTargetLeft = state.enemies.some((e) => e.isTarget);
    if (!anyTargetLeft) {
      state.activeVocab.resolved = true;
      for (const other of state.enemies) {
        spawnBurst(state, other.x, other.y, "#3ec6e8", 6);
      }
      state.enemies = [];
      state.enemyShots = [];
      state.squadPauseTimer = 0.52;
    }
  }
}

function handleDecoyHit(state, enemy) {
  state.hitsBad += 1;
  pushEvent(state, "wrong-answer");
  spawnBurst(state, enemy.x, enemy.y, "#ef4444", 12);

  let toast = "";
  if (state.activeVocab) {
    const av = state.activeVocab;
    if (av.rule === "intruder") {
      const grp = av.safeTopicFr || av.titleFr;
      toast = `NON ! "${enemy.word}" (${enemy.fr}) va avec les 3 "${grp}" -> tire sur l'INTRUS : ${av.expectedAnswerSample} !`;
      recordMistake(state, {
        kind: "vocab",
        wrongWord: enemy.word,
        wrongFr: enemy.fr,
        wrongTopicFr: grp,
        expected: `Intrus à éliminer : ${av.expectedAnswerSample}`,
      });
    } else if (av.rule === "translate") {
      toast = `${enemy.word} = « ${enemy.fr} » (${av.headline} -> ${av.expectedAnswerSample})`;
      recordMistake(state, {
        kind: "vocab",
        wrongWord: enemy.word,
        wrongFr: enemy.fr,
        wrongTopicFr: av.headline,
        expected: av.expectedAnswerSample,
      });
    } else {
      toast = `${enemy.word} (${enemy.fr}) -> ${enemy.topicFr} (cible : ${av.titleFr})`;
      recordMistake(state, {
        kind: "vocab",
        wrongWord: enemy.word,
        wrongFr: enemy.fr,
        wrongTopicFr: enemy.topicFr,
        expected: `${av.titleFr} (ex: ${av.expectedAnswerSample})`,
      });
    }
  }

  applyPlayerDamage(state, "decoy", toast, "bad");
}

export function triggerSuper(state) {
  if (state.phase !== "playing") return false;
  const p = state.player;
  if (p.superCharge < 100) return false;

  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const retainedCharge = state.evolutions?.supercharge ? 45 : hero.passiveId === "boss-hunter" ? 30 : 0;
  p.superCharge = retainedCharge;
  p.invulnTimer = Math.max(p.invulnTimer, 0.9);
  if (hero.superStyle === "rush" || hero.passiveId === "streak-fervor" || hero.passiveId === "star-orbitals") {
    p.turboTimer = 4.0;
  }
  if (hero.passiveId === "frost-dash" || hero.passiveId === "winter-calm") {
    state.cryoTimer = Math.max(state.cryoTimer || 0, 4.2);
  } else if (hero.passiveId === "bass-aura") {
    state.cryoTimer = Math.max(state.cryoTimer || 0, 3.0);
  }
  if (hero.passiveId === "pixel-shield" || hero.passiveId === "royal-aegis") {
    p.shieldReady = true;
  }
  if (hero.passiveId === "elixir-heal" && state.lives < state.maxLives) {
    state.lives += 1;
  }

  state.cameraShake = 0.25;
  state.enemyShots = [];
  state.superEffects.push({
    x: p.x,
    y: p.y,
    radius: 26,
    maxRadius: 480,
    color: hero.superColor,
    style: hero.superStyle,
    life: 0.55,
    maxLife: 0.55,
  });

  // Super ONLY hits valid target enemies across the arena (instantly breaks armor too, NEVER hits decoys!)
  const targetsToEliminate = state.enemies.filter((e) => e.isTarget);
  const hitIds = new Set(targetsToEliminate.map((e) => e.id));
  state.enemies = state.enemies.filter((e) => !hitIds.has(e.id));
  const superBonusGems = hero.passiveId === "shadow-reset" ? 2 : hero.passiveId === "scholar-xp" ? 1 : 0;

  const waveBefore = state.waveEpoch;
  for (const target of targetsToEliminate) {
    state.bossBolts.push({
      x1: p.x,
      y1: p.y,
      x2: target.x,
      y2: target.y,
      life: 0.32,
      maxLife: 0.32,
    });
    if (state.waveEpoch === waveBefore) {
      handleTargetEliminated(state, target, true, superBonusGems);
    }
  }

  pushEvent(state, "super", {
    heroName: hero.name,
    superName: hero.superName,
    hits: targetsToEliminate.length,
  });
  return true;
}

export function chooseUpgrade(state, index) {
  if (state.phase !== "levelup") return false;
  const choice = state.pendingUpgrades?.[index];
  if (!choice) return false;
  const def = UPGRADES_BY_ID[choice.id];
  if (!def) return false;
  const prevRank = state.upgrades[def.id] || 0;
  if (prevRank >= def.maxRank) return false;

  def.apply(state);
  const newRank = state.upgrades[def.id] || 0;
  applyDecoyScanner(state);
  state.pendingUpgrades = [];
  state.player.invulnTimer = Math.max(state.player.invulnTimer, 1.0);
  triggerRepulsePulse(state, newRank >= def.maxRank ? 245 : 165, def.accent);
  spawnBurst(state, state.player.x, state.player.y, def.accent, newRank >= def.maxRank ? 24 : 14);

  if (newRank >= def.maxRank && def.evoTitleFr) {
    state.floatTexts.push({
      x: state.player.x,
      y: state.player.y - 34,
      text: `MAX 3/3 · ${def.evoTitleEn || def.evoTitleFr}!`,
      color: "#f6c332",
      life: 1.5,
      maxLife: 1.5,
    });
    pushEvent(state, "upgrade-evolved", {
      id: def.id,
      title: def.titleFr,
      evoTitleFr: def.evoTitleFr,
      evoEffectFr: def.evoEffectFr,
    });
  } else {
    pushEvent(state, "upgrade-picked", { title: def.titleFr, rank: newRank });
  }
  state.upgradeSource = "xp";

  while (state.xp >= state.xpNext) {
    state.xp = Number((state.xp - state.xpNext).toFixed(2));
    state.level += 1;
    if (state.level >= 4 && !state.weaponEvolved) {
      const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
      state.weaponEvolved = true;
      pushEvent(state, "weapon-evolved", { weaponName: hero.weaponName });
    }
    state.xpNext = xpNeededForLevel(state.level);
    const nextChoices = pickUpgradeChoices(state, state.rng, 3);
    if (nextChoices.length > 0) {
      state.pendingUpgrades = nextChoices;
      state.phase = "levelup";
      pushEvent(state, "levelup", { level: state.level });
      return true;
    }
    // All 8 upgrades are already 3/3 MAX -> grant instant Heroic Overcharge without opening a stale modal!
    state.score += 250;
    state.player.superCharge = Math.min(100, state.player.superCharge + 50);
    if (state.lives < state.maxLives) state.lives += 1;
    pushEvent(state, "max-overcharge", { level: state.level });
  }
  state.phase = "playing";
  return true;
}

function updatePlayer(state, dt, input) {
  const p = state.player;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];

  p.fireCooldown = Math.max(0, p.fireCooldown - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.hurtTimer = Math.max(0, p.hurtTimer - dt);
  p.turboTimer = Math.max(0, p.turboTimer - dt);
  p.quipTimer = Math.max(0, p.quipTimer - dt);
  p.orbitalAngle = ((p.orbitalAngle || 0) + dt * 2.9) % (Math.PI * 2);

  // Juno Passive ("Onde de Basse"): rhythmic defensive pulse every 4s (Vampire Survivors Garlic feel!)
  if (hero.passiveId === "bass-aura") {
    p.bassTimer = (p.bassTimer ?? 4.0) - dt;
    if (p.bassTimer <= 0) {
      p.bassTimer = 4.0;
      triggerRepulsePulse(state, 155, "#e879f9");
    }
  }

  if (p.burstQueue > 0) {
    p.burstTimer -= dt;
    if (p.burstTimer <= 0) {
      p.burstQueue -= 1;
      p.burstTimer = 0.085;
      spawnHeroProjectile(state, p.burstAngle, true);
    }
  }

  // Automatic Shockwave Pulse ("SHOCKWAVE PULSE" / "SUPERNOVA WAVE")
  if (state.upgrades.shockwave) {
    state.shockwaveTimer = (state.shockwaveTimer ?? 4.5) - dt;
    if (state.shockwaveTimer <= 0) {
      const rank = state.upgrades.shockwave;
      const isSupernova = Boolean(state.evolutions?.shockwave);
      state.shockwaveTimer = isSupernova ? 3.2 : Math.max(3.8, 6.2 - rank * 0.85);
      const rad = isSupernova ? 275 : 165 + rank * 30;
      const force = isSupernova ? 470 : 290 + rank * 55;
      const stun = isSupernova ? 0.9 : 0.35;
      triggerRepulsePulse(state, rad, "#f59e0b", force, stun);
      state.floatTexts.push({
        x: p.x,
        y: p.y - 38,
        text: isSupernova ? "SUPERNOVA!" : "SHOCKWAVE!",
        color: "#fde047",
        life: 0.75,
        maxLife: 0.75,
      });
      pushEvent(state, "shockwave");
    }
  }

  // Automatic & active Holo-Clone ("HOLO-CLONE" / "TWIN MIRAGE")
  if (state.holoClone) {
    state.holoClone.life -= dt;
    if (state.holoClone.life <= 0) {
      const cx = state.holoClone.x;
      const cy = state.holoClone.y;
      state.holoClone = null;
      if (state.evolutions?.holo) {
        state.cryoTimer = Math.max(state.cryoTimer || 0, 2.6);
        triggerRepulsePulse(state, 195, "#22d3ee", 320, 0.55, cx, cy);
      } else {
        spawnBurst(state, cx, cy, "#22d3ee", 8);
      }
    }
  } else if (state.upgrades.holo) {
    state.holoAutoTimer = (state.holoAutoTimer ?? 8.5) - dt;
    if (state.holoAutoTimer <= 0) {
      state.holoAutoTimer = state.evolutions?.holo ? 7.2 : 9.2;
      spawnHoloClone(state);
    }
  }

  // Shield regeneration: K7 regenerates his 8-Bit Shield natively, or any hero with Shield upgrade!
  const hasAutoShield = state.upgrades.shield || hero.passiveId === "pixel-shield";
  if (hasAutoShield && !p.shieldReady) {
    p.shieldCooldown = Math.max(0, p.shieldCooldown - dt);
    if (p.shieldCooldown <= 0) {
      p.shieldReady = true;
      pushEvent(state, "shield-ready");
    }
  }

  let mx = Number(input.moveX) || 0;
  let my = Number(input.moveY) || 0;
  const mLen = Math.hypot(mx, my);
  if (mLen > 1) {
    mx /= mLen;
    my /= mLen;
  }

  const fervorSpeed = hero.passiveId === "streak-fervor" && state.combo >= 3 ? 1.22 : 1.0;
  const speedMult =
    hero.speedMult *
    fervorSpeed *
    (1 + (state.upgrades.homing || 0) * 0.1) *
    (p.turboTimer > 0 ? 1.24 : 1);
  const moveSpeed = 258 * speedMult;

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.vx = p.dashDirX * 710;
    p.vy = p.dashDirY * 710;
    p.afterimageTimer -= dt;
    if (p.afterimageTimer <= 0) {
      p.afterimageTimer = 0.045;
      state.afterimages.push({
        x: p.x,
        y: p.y,
        facingX: p.facingX,
        life: 0.22,
        maxLife: 0.22,
      });
    }
  } else {
    p.vx = mx * moveSpeed;
    p.vy = my * moveSpeed;
    if (mLen > 0.12) {
      p.facingX = mx;
      p.facingY = my;
    }
  }

  p.x = clamp(p.x + p.vx * dt, ARENA_MIN_X + 24, ARENA_MAX_X - 24);
  p.y = clamp(p.y + p.vy * dt, ARENA_MIN_Y + 22, ARENA_MAX_Y - 24);
  pushOutOfCovers(p, 16, state.arenaId);

  const spd = Math.hypot(p.vx, p.vy);
  if (spd > 25) {
    p.walkCycle += (spd / 32) * dt;
    p.stepDustTimer -= dt;
    if (p.stepDustTimer <= 0) {
      p.stepDustTimer = p.dashTimer > 0 ? 0.04 : 0.14;
      state.particles.push({
        x: p.x + (state.rng() - 0.5) * 14,
        y: p.y + 16,
        vx: -p.vx * 0.12 + (state.rng() - 0.5) * 20,
        vy: -12 - state.rng() * 14,
        life: 0.28,
        maxLife: 0.28,
        size: 3.5 + state.rng() * 2,
        color: p.turboTimer > 0 ? "#fde047" : "rgba(226, 232, 240, 0.7)",
      });
    }
  }

  if (input.aimAngle !== undefined && input.aimAngle !== null && Number.isFinite(input.aimAngle)) {
    p.aimAngle = input.aimAngle;
  } else {
    p.aimAngle = computeAutoAimAngle(state);
  }

  if (input.firing) {
    fireWeapon(state, input.aimAngle ?? null);
  }
  if (input.dash) {
    triggerDash(state);
  }
  if (input.super) {
    triggerSuper(state);
  }
}

function steerProjectileHoming(state, proj, dt) {
  if (!proj.homingStrength) return;
  let best = null;
  let bestDist = 215;
  const dirX = Math.cos(proj.angle);
  const dirY = Math.sin(proj.angle);
  for (const e of state.enemies) {
    if (e.scannedDecoy) continue;
    const dx = e.x - proj.x;
    const dy = e.y - proj.y;
    const d = Math.hypot(dx, dy);
    if (d > bestDist || d < 4) continue;
    const dot = (dx / d) * dirX + (dy / d) * dirY;
    if (dot < 0.65) continue;
    bestDist = d;
    best = e;
  }
  if (!best) return;
  const desired = Math.atan2(best.y - proj.y, best.x - proj.x);
  let diff = desired - proj.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const maxTurn = proj.homingStrength * dt;
  proj.angle += clamp(diff, -maxTurn, maxTurn);
  proj.vx = Math.cos(proj.angle) * proj.speed;
  proj.vy = Math.sin(proj.angle) * proj.speed;
}

function updateProjectiles(state, dt) {
  const aliveProjectiles = [];
  for (const proj of state.projectiles) {
    if (state.phase !== "playing") break;
    proj.life -= dt;
    if (proj.life <= 0) continue;

    steerProjectileHoming(state, proj, dt);
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    if (
      proj.x < ARENA_MIN_X - 20 ||
      proj.x > ARENA_MAX_X + 20 ||
      proj.y < ARENA_MIN_Y - 20 ||
      proj.y > ARENA_MAX_Y + 20
    ) {
      continue;
    }

    if (proj.clearsEnemyShot && state.enemyShots.length) {
      for (let s = state.enemyShots.length - 1; s >= 0; s--) {
        const shot = state.enemyShots[s];
        if (Math.hypot(shot.x - proj.x, shot.y - proj.y) <= proj.radius + shot.radius + 4) {
          spawnBurst(state, shot.x, shot.y, "#fde047", 6);
          state.enemyShots.splice(s, 1);
          break;
        }
      }
    }

    let hitEnemy = null;
    let hitIdx = -1;
    let bestScore = Infinity;
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (!e) continue;
      const dist = Math.hypot(e.x - proj.x, e.y - proj.y);
      if (dist <= e.radius + proj.radius + 5) {
        const score = dist - (e.isTarget ? 22 : 0);
        if (score < bestScore) {
          bestScore = score;
          hitEnemy = e;
          hitIdx = i;
        }
      }
    }

    if (hitEnemy) {
      if (!hitEnemy.isTarget && proj.isFollowUp) {
        spawnBurst(state, proj.x, proj.y, proj.color, 4);
        continue;
      }

      const dmg = proj.damage || 1 + (state.upgrades.power || 0);
      if (hitEnemy.isTarget && hitEnemy.hp > dmg) {
        hitEnemy.hp -= dmg;
        hitEnemy.flashTimer = 0.22;
        spawnBurst(state, hitEnemy.x, hitEnemy.y, "#f6c332", 8);
        pushEvent(state, "armor-hit", { word: hitEnemy.word });
        continue;
      }

      state.enemies.splice(hitIdx, 1);
      if (hitEnemy.isTarget) {
        state.player.burstQueue = 0;
        handleTargetEliminated(state, hitEnemy, false, proj.bonusGems || 0);
      } else {
        handleDecoyHit(state, hitEnemy);
      }
      continue;
    }

    aliveProjectiles.push(proj);
  }
  state.projectiles = aliveProjectiles;
}

function spawnEnemyShot(state, fromX, fromY, angle, speed = 190) {
  state.enemyShots.push({
    id: ++state.nextId,
    x: fromX + Math.cos(angle) * 20,
    y: fromY + Math.sin(angle) * 20,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 8,
    life: 3.4,
  });
}

export function getHeroOrbitalPositions(state) {
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const baseCount = hero.orbitals || 0;
  if (baseCount <= 0) return [];
  const count = baseCount + (state.player.turboTimer > 0 ? 1 : 0);
  const p = state.player;
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = (p.orbitalAngle || 0) + (i * Math.PI * 2) / count;
    out.push({
      x: p.x + Math.cos(a) * 54,
      y: p.y + Math.sin(a) * 36,
      isGuardian: false,
    });
  }
  return out;
}

function updateEnemyShots(state, dt) {
  const p = state.player;
  const clone = state.holoClone;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const winterMult = hero.passiveId === "winter-calm" ? 0.78 : 1.0;
  const cryoMult = (state.cryoTimer > 0 ? (state.cryoFactor || 0.45) : 1.0) * winterMult;
  const orbitals = getHeroOrbitalPositions(state);
  const alive = [];
  for (const shot of state.enemyShots) {
    shot.life -= dt;
    if (shot.life <= 0) continue;
    shot.x += shot.vx * cryoMult * dt;
    shot.y += shot.vy * cryoMult * dt;

    if (
      shot.x < ARENA_MIN_X ||
      shot.x > ARENA_MAX_X ||
      shot.y < ARENA_MIN_Y ||
      shot.y > ARENA_MAX_Y
    ) {
      continue;
    }

    if (hitsAnyCover(shot.x, shot.y, shot.radius, state.arenaId)) {
      spawnBurst(state, shot.x, shot.y, "#f59e0b", 5);
      continue;
    }

    // Holo-Clone absorbs incoming plasma shots harmlessly!
    if (clone && Math.hypot(shot.x - clone.x, shot.y - clone.y) <= shot.radius + 20) {
      spawnBurst(state, shot.x, shot.y, "#22d3ee", 7);
      continue;
    }

    // Zénith Star Orbitals block incoming plasma shots automatically!
    if (orbitals.some((orb) => Math.hypot(shot.x - orb.x, shot.y - orb.y) <= shot.radius + 15)) {
      spawnBurst(state, shot.x, shot.y, "#34d399", 7);
      continue;
    }

    if (Math.hypot(shot.x - p.x, shot.y - p.y) <= shot.radius + 14) {
      applyPlayerDamage(state, "enemy-shot", "Tir plasma ! Utilise le Dash ou les abris !", "warn");
      if (state.phase === "ended") return;
      continue;
    }

    alive.push(shot);
  }
  state.enemyShots = alive;
}

function updateEnemies(state, dt) {
  const p = state.player;
  const aimAnchor = state.holoClone || p;
  const list = state.enemies;

  // Fair, readable Brawl Stars cadence scaled by CEFR level, endless time & screen size
  const lvlCfg = getLevelConfig(state);
  const endlessScale = getEndlessSpeedScale(state.elapsedSec);
  state.enemyFireTimer -= dt;
  const maxActiveOrbs = state.elapsedSec < 50 && lvlCfg.level <= 3 ? 1 : state.elapsedSec >= 160 ? 3 : 2;
  if (state.enemyFireTimer <= 0 && list.length > 0 && state.enemyShots.length < maxActiveOrbs) {
    const progress = Math.min(1, state.elapsedSec / 180);
    const baseInterval = (state.isCompact ? 2.85 : 2.5) + lvlCfg.fireIntervalBonus;
    state.enemyFireTimer = Math.max(1.25, baseInterval - progress * 0.9);
    const readyShooters = list.filter(
      (e) =>
        e.spawnGrace <= 0 &&
        (e.stunTimer || 0) <= 0 &&
        e.chargeTimer <= 0 &&
        Math.hypot(e.x - aimAnchor.x, e.y - aimAnchor.y) <= 430
    );
    if (readyShooters.length > 0) {
      const shooter = readyShooters[Math.floor(state.rng() * readyShooters.length)];
      shooter.chargeTimer = 0.8;
    }
  }

  const minSep = state.isCompact
    ? list.length >= 6
      ? 104
      : 116
    : list.length >= 6
      ? 124
      : 140;

  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!e) continue;
    e.spawnGrace = Math.max(0, e.spawnGrace - dt);
    e.flashTimer = Math.max(0, e.flashTimer - dt);
    e.stunTimer = Math.max(0, (e.stunTimer || 0) - dt);
    e.squashTimer = Math.max(0, (e.squashTimer || 0) - dt);
    e.wobblePhase += dt * 3.0;

    if (e.chargeTimer > 0 && e.stunTimer <= 0) {
      e.chargeTimer -= dt;
      if (e.chargeTimer <= 0) {
        e.chargeTimer = 0;
        const aim = Math.atan2(aimAnchor.y - e.y, aimAnchor.x - e.x);
        const baseSpd = state.isCompact ? 166 : 190;
        const shotSpd = baseSpd * lvlCfg.speedMult * Math.min(1.38, endlessScale);
        spawnEnemyShot(state, e.x, e.y, aim, shotSpd);
      }
    }

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;

    let radialFactor = 0;
    if (dist > e.preferredDist + 28) radialFactor = 0.88;
    else if (dist < e.preferredDist - 24) radialFactor = -0.8;
    if (e.variant === "ufo") {
      radialFactor += Math.sin(e.wobblePhase * 1.35) * 0.34;
    }

    const strafeBase = e.variant === "jet" ? 0.86 : 0.68;
    const strafeFactor = e.chargeTimer > 0 ? 0.2 : strafeBase;
    const stunMult = e.stunTimer > 0 ? 0.12 : 1.0;
    let vx = (nx * e.speed * radialFactor + -ny * e.speed * strafeFactor * e.orbitSign) * stunMult;
    let vy = (ny * e.speed * radialFactor + nx * e.speed * strafeFactor * e.orbitSign) * stunMult;

    for (let j = 0; j < list.length; j++) {
      if (i === j) continue;
      const other = list[j];
      if (!other) continue;
      const sdx = e.x - other.x;
      const sdy = e.y - other.y;
      const sDist = Math.hypot(sdx, sdy) || 0.01;
      if (sDist < minSep) {
        const force = ((minSep - sDist) / minSep) * 235;
        vx += (sdx / sDist) * force;
        vy += (sdy / sDist) * force;
      }
    }

    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const winterMult = hero.passiveId === "winter-calm" ? 0.78 : 1.0;
    const cryoMult = (state.cryoTimer > 0 ? (state.cryoFactor || 0.45) : 1.0) * winterMult;

    // Smooth Megabonk knockback velocity decay!
    const kbDecay = Math.pow(0.035, dt);
    e.kbVx = (e.kbVx || 0) * kbDecay;
    e.kbVy = (e.kbVy || 0) * kbDecay;

    e.vx = vx * cryoMult + e.kbVx;
    e.vy = vy * cryoMult + e.kbVy;
    const maxLeashX = state.isCompact ? state.viewW * 0.44 : WORLD_W;
    const maxLeashY = state.isCompact ? state.viewH * 0.41 : WORLD_H;
    const minX = Math.max(ARENA_MIN_X + 38, p.x - maxLeashX);
    const maxX = Math.min(ARENA_MAX_X - 38, p.x + maxLeashX);
    const minY = Math.max(ARENA_MIN_Y + 34, p.y - maxLeashY);
    const maxY = Math.min(ARENA_MAX_Y - 36, p.y + maxLeashY);

    e.x = clamp(e.x + e.vx * dt, minX, maxX);
    e.y = clamp(e.y + e.vy * dt, minY, maxY);
    pushOutOfCovers(e, 24, state.arenaId);

    if (e.spawnGrace <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.radius + 15) {
      const msg = `Garde tes distances ! (${e.word} = ${e.fr || e.topicFr})`;
      const hurt = applyPlayerDamage(state, "collision", msg, "warn");
      const kx = (e.x - p.x) / (Math.hypot(e.x - p.x, e.y - p.y) || 1);
      const ky = (e.y - p.y) / (Math.hypot(e.x - p.x, e.y - p.y) || 1);
      e.kbVx = kx * 260;
      e.kbVy = ky * 260;
      e.x = clamp(e.x + kx * 65, ARENA_MIN_X + 38, ARENA_MAX_X - 38);
      e.y = clamp(e.y + ky * 65, ARENA_MIN_Y + 34, ARENA_MAX_Y - 36);
      pushOutOfCovers(e, 24, state.arenaId);
      if (hurt && state.phase === "ended") return;
    }
  }

  if (state.boss) {
    const boss = state.boss;
    boss.age += dt;
    boss.flashTimer = Math.max(0, boss.flashTimer - dt);
    boss.fireTimer -= dt;
    if (boss.fireTimer <= 0) {
      boss.fireTimer = state.isCompact ? 3.1 : 2.7;
      const base = Math.atan2(aimAnchor.y - boss.y, aimAnchor.x - boss.x);
      const spd = (state.isCompact ? 178 : 204) * Math.min(1.3, endlessScale);
      spawnEnemyShot(state, boss.x, boss.y, base - 0.18, spd);
      spawnEnemyShot(state, boss.x, boss.y, base + 0.18, spd);
    }

    const dx = p.x - boss.x;
    const dy = p.y - boss.y;
    const dist = Math.hypot(dx, dy) || 1;
    const desiredDist = state.isCompact ? 175 : 215;
    const radial = dist > desiredDist ? 0.8 : -0.5;
    boss.vx = (dx / dist) * 42 * radial + (-dy / dist) * 32;
    boss.vy = (dy / dist) * 42 * radial + (dx / dist) * 32;
    boss.x = clamp(boss.x + boss.vx * dt, ARENA_MIN_X + 58, ARENA_MAX_X - 58);
    boss.y = clamp(boss.y + boss.vy * dt, ARENA_MIN_Y + 54, ARENA_MAX_Y - 54);
    pushOutOfCovers(boss, 32, state.arenaId);

    if (Math.hypot(boss.x - p.x, boss.y - p.y) < boss.radius + 18) {
      applyPlayerDamage(state, "boss-contact", `${boss.title} ! Abats les bonnes cibles !`, "warn");
    }
  }
}

function updateGems(state, dt) {
  const p = state.player;
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const heroMag = hero.passiveId === "scholar-xp" ? 1.25 : 1.0;
  const xpMult = hero.passiveId === "scholar-xp" ? 1.35 : 1.0;
  // Tight Vampire Survivors / Megabonk pickup radius: player must genuinely move to gem drops!
  const magnetRadius = 44 * heroMag * (1 + (state.upgrades.magnet || 0) * 0.45);

  const remaining = [];
  for (const g of state.gems) {
    g.age += dt;
    const dx = p.x - g.x;
    const dy = p.y - g.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist <= magnetRadius) g.magnetized = true;

    if (g.magnetized) {
      const pullSpeed = 500 + Math.min(240, g.age * 160);
      g.vx = (dx / dist) * pullSpeed;
      g.vy = (dy / dist) * pullSpeed;
    } else {
      g.vx *= Math.pow(0.08, dt);
      g.vy *= Math.pow(0.08, dt);
    }

    g.x = clamp(g.x + g.vx * dt, ARENA_MIN_X + 12, ARENA_MAX_X - 12);
    g.y = clamp(g.y + g.vy * dt, ARENA_MIN_Y + 12, ARENA_MAX_Y - 12);

    if (Math.hypot(p.x - g.x, p.y - g.y) <= 26) {
      state.xp = Number((state.xp + g.value * xpMult).toFixed(2));
      state.score += g.value * 10;
      pushEvent(state, "gem", { value: g.value });
      if (state.xp >= state.xpNext && state.phase === "playing") {
        state.xp = Number((state.xp - state.xpNext).toFixed(2));
        state.level += 1;
        if (state.level >= 4 && !state.weaponEvolved) {
          state.weaponEvolved = true;
          pushEvent(state, "weapon-evolved", { weaponName: hero.weaponName });
        }
        state.xpNext = xpNeededForLevel(state.level);
        const choices = pickUpgradeChoices(state, state.rng, 3);
        if (choices.length > 0) {
          state.pendingUpgrades = choices;
          state.phase = "levelup";
          pushEvent(state, "levelup", { level: state.level });
        } else {
          state.score += 250;
          state.player.superCharge = Math.min(100, state.player.superCharge + 50);
          if (state.lives < state.maxLives) state.lives += 1;
          pushEvent(state, "max-overcharge", { level: state.level });
        }
      }
      continue;
    }
    remaining.push(g);
  }
  state.gems = remaining;
}

function updateEffects(state, dt) {
  state.cameraShake = Math.max(0, state.cameraShake - dt);
  state.particles = state.particles.filter((pt) => {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    return pt.life > 0;
  });
  state.afterimages = state.afterimages.filter((a) => {
    a.life -= dt;
    return a.life > 0;
  });
  state.superEffects = state.superEffects.filter((s) => {
    s.life -= dt;
    const progress = 1 - s.life / s.maxLife;
    s.radius = 28 + (s.maxRadius - 28) * progress;
    return s.life > 0;
  });
  state.bossBolts = state.bossBolts.filter((b) => {
    b.life -= dt;
    return b.life > 0;
  });
  state.floatTexts = state.floatTexts.filter((f) => {
    f.life -= dt;
    f.y -= 28 * dt;
    return f.life > 0;
  });
}

function updateCamera(state, dt) {
  const p = state.player;
  const vw = state.viewW || VIEW_W;
  const vh = state.viewH || VIEW_H;
  const targetX = clamp(p.x + p.vx * 0.12 - vw / 2, 0, WORLD_W - vw);
  const targetY = clamp(p.y + p.vy * 0.12 - vh / 2, 0, WORLD_H - vh);
  const lerp = 1 - Math.exp(-8 * dt);
  state.cameraX += (targetX - state.cameraX) * lerp;
  state.cameraY += (targetY - state.cameraY) * lerp;
}

export function stepGame(state, rawDt, input = {}) {
  const dt = Math.min(0.05, Math.max(0, Number(rawDt) || 0));
  if (state.phase !== "playing" || dt <= 0) return state;

  state.elapsedSec += dt;
  const phaseInto = state.elapsedSec % PHASE_DURATION_SEC;
  state.remainingSec = Math.max(0, PHASE_DURATION_SEC - phaseInto);
  state.currentCycle = getCycleForElapsed(state.elapsedSec);
  const cryoFactor = state.evolutions?.cryo ? 0.28 : 0.45;
  state.cryoFactor = cryoFactor;
  state.cryoTimer = Math.max(0, (state.cryoTimer || 0) - dt);

  // Endless Boss Spawns & Guaranteed Boss English Quiz every phase!
  if (state.elapsedSec >= state.nextBossSpawnAt) {
    state.nextBossSpawnAt += PHASE_DURATION_SEC;
    if (!state.boss) {
      spawnMiniBoss(state);
    }
  }

  // Endless 3-Phase Cycle Transition (Phase 1 -> Phase 2 -> Phase 3 -> Cycle 2 Phase 1 -> ...)
  const targetPhaseDef = getPhaseForElapsed(state.elapsedSec);
  const triggerGuaranteedBossQuiz = state.elapsedSec >= state.nextBossQuizAt;
  if (triggerGuaranteedBossQuiz) {
    state.nextBossQuizAt += PHASE_DURATION_SEC;
  }

  if (targetPhaseDef.phaseNum !== state.currentPhase) {
    state.currentPhase = targetPhaseDef.phaseNum;
    state.waveEpoch += 1;
    for (const e of state.enemies) {
      spawnBurst(state, e.x, e.y, targetPhaseDef.color, 8);
    }
    state.enemies = [];
    state.enemyShots = [];
    state.projectiles = [];
    state.player.burstQueue = 0;
    state.player.invulnTimer = Math.max(state.player.invulnTimer, 1.4);
    triggerRepulsePulse(state, 280, targetPhaseDef.color, 340, 0.4);
    state.squadPauseTimer = 1.1;
    const cycleTag = state.currentCycle > 1 ? ` · CYCLE ${state.currentCycle}` : "";
    state.activeVocab = {
      squadId: ++state.squadSeq,
      phaseNum: targetPhaseDef.phaseNum,
      rule: targetPhaseDef.rule,
      armored: false,
      badge: `PHASE ${targetPhaseDef.phaseNum}/3${cycleTag}`,
      actionVerb: "",
      headline: targetPhaseDef.announceFr,
      subline: "",
      safeTopicFr: "",
      accentColor: targetPhaseDef.color,
      killsInSquad: 0,
      goalInSquad: 1,
      resolved: true,
    };
    pushEvent(state, "phase-change", {
      phaseNum: targetPhaseDef.phaseNum,
      cycle: state.currentCycle,
      titleFr: targetPhaseDef.titleFr,
      announceFr: targetPhaseDef.announceFr,
    });
  }

  // If the Boss wasn't finished off in the arena yet when the Phase concludes, confront the player now!
  if (triggerGuaranteedBossQuiz && state.boss) {
    triggerBossChallenge(state);
    updateCamera(state, dt);
    return state;
  }

  updatePlayer(state, dt, input);
  if (state.phase !== "playing") {
    updateCamera(state, dt);
    return state;
  }

  updateProjectiles(state, dt);
  if (state.phase !== "playing") {
    updateCamera(state, dt);
    return state;
  }

  updateEnemies(state, dt);
  if (state.phase !== "playing") {
    updateCamera(state, dt);
    return state;
  }

  updateEnemyShots(state, dt);
  if (state.phase !== "playing") {
    updateCamera(state, dt);
    return state;
  }

  updateGems(state, dt);
  updateEffects(state, dt);

  if (state.phase === "playing") {
    if (state.squadPauseTimer > 0) {
      state.squadPauseTimer -= dt;
      if (state.squadPauseTimer <= 0) {
        setupNextVocabSquad(state, false);
      }
    } else if (!state.enemies.some((e) => e.isTarget)) {
      setupNextVocabSquad(state, false);
    }
  }

  updateCamera(state, dt);
  return state;
}
