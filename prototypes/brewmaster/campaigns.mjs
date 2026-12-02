/**
 * Unified A1 -> B2+ Continuous Progression Ladder for Brewmaster: The Quest Kitchen & Lab.
 * ULTRA-SIMPLE single ruleset (no Arcade/Zen split, no global timer):
 *  - Kitchen: 16 continuous paliers (A1 -> B2+, 138 concrete words)
 *  - Alchemy Lab: 8 continuous paliers (True A1 Actions & Compounds -> A2 BE/HAVE/DO & Questions -> B1 Collocations & Phrasals -> B2 Affixes)
 */

import { KITCHEN_STAGES } from "./content-cafe.mjs";

export const LAB_STAGES = [
  // --- A1 (6e — ZERO phrasal verbs!) ---
  {
    id: "lab-stage-1",
    index: 1,
    cefr: "A1",
    tableId: "daily-actions",
    titleFr: "Palier 1 (A1) · Actions du Quotidien",
    titleEn: "Daily Actions Lab",
    ordersNeeded: 4,
    maxCustomers: 2,
    patienceSec: 46,
    enableRoamer: false,
  },
  {
    id: "lab-stage-2",
    index: 2,
    cefr: "A1",
    tableId: "compounds",
    titleFr: "Palier 2 (A1+) · Mots Composés Magiques",
    titleEn: "Compound Words",
    ordersNeeded: 4,
    maxCustomers: 2,
    patienceSec: 44,
    enableRoamer: false,
  },
  // --- A2 (5e / 4e — Core Grammar & Questions!) ---
  {
    id: "lab-stage-3",
    index: 3,
    cefr: "A2",
    tableId: "be-have-do",
    titleFr: "Palier 3 (A2) · Accords BE / HAVE / DO",
    titleEn: "BE / HAVE / DO Lab",
    ordersNeeded: 5,
    maxCustomers: 2,
    patienceSec: 42,
    enableRoamer: true,
  },
  {
    id: "lab-stage-4",
    index: 4,
    cefr: "A2",
    tableId: "questions",
    titleFr: "Palier 4 (A2+) · Questions WH- & HOW",
    titleEn: "Question Alchemy",
    ordersNeeded: 5,
    maxCustomers: 2,
    patienceSec: 40,
    enableRoamer: true,
  },
  // --- B1 (Collocations & Phrasals) ---
  {
    id: "lab-stage-5",
    index: 5,
    cefr: "B1",
    tableId: "collocations",
    titleFr: "Palier 5 (B1) · Collocations MAKE / DO",
    titleEn: "Collocations Clash",
    ordersNeeded: 5,
    maxCustomers: 3,
    patienceSec: 39,
    enableRoamer: true,
  },
  {
    id: "lab-stage-6",
    index: 6,
    cefr: "B1",
    tableId: "phrasals-1",
    titleFr: "Palier 6 (B1) · Phrasal Potions I",
    titleEn: "Phrasal Potions I",
    ordersNeeded: 5,
    maxCustomers: 3,
    patienceSec: 38,
    enableRoamer: true,
  },
  {
    id: "lab-stage-7",
    index: 7,
    cefr: "B1",
    tableId: "phrasals-2",
    titleFr: "Palier 7 (B1+) · Phrasal Potions II",
    titleEn: "Phrasal Potions II",
    ordersNeeded: 6,
    maxCustomers: 3,
    patienceSec: 36,
    enableRoamer: true,
  },
  // --- B2 (Word Alchemy Morphology) ---
  {
    id: "lab-stage-8",
    index: 8,
    cefr: "B2",
    tableId: "word-alchemy",
    titleFr: "Palier 8 (B2) · Word Alchemy (Affixes)",
    titleEn: "Word Alchemy",
    ordersNeeded: 6,
    maxCustomers: 3,
    patienceSec: 35,
    enableRoamer: true,
  },
];

export const CHEF_RANKS = [
  { minWords: 0, title: "Apprenti du QG" },
  { minWords: 15, title: "Commis Bilingue" },
  { minWords: 35, title: "Chef du Port" },
  { minWords: 65, title: "Maître des Saveurs" },
  { minWords: 100, title: "Légende Brewmaster" },
];

export function getChefRank(masteredCount) {
  let current = CHEF_RANKS[0];
  for (const r of CHEF_RANKS) {
    if (masteredCount >= r.minWords) current = r;
  }
  return current;
}

// After Palier 8 (Word Alchemy B2), Lab loops through all 4 advanced B2 tables (61 B2 recipes!)
// instead of dropping a B2 player back down to A1 Daily Actions.
const LAB_B2_MASTER_CYCLE = [
  { baseIdx: 6, labelFr: "Phrasal Potions II" },
  { baseIdx: 5, labelFr: "Phrasal Potions I" },
  { baseIdx: 4, labelFr: "Collocations MAKE / DO" },
  { baseIdx: 7, labelFr: "Word Alchemy (Affixes)" },
];

export function getStageForRun(mode, stageIdx) {
  if (mode === "lab" && stageIdx >= LAB_STAGES.length) {
    const extra = stageIdx - LAB_STAGES.length;
    const entry = LAB_B2_MASTER_CYCLE[extra % LAB_B2_MASTER_CYCLE.length];
    const base = LAB_STAGES[entry.baseIdx];
    const loopNum = Math.floor(extra / LAB_B2_MASTER_CYCLE.length) + 1;
    const runPalier = stageIdx + 1;
    return {
      ...base,
      cefr: "B2",
      titleFr: `Palier ${runPalier} (B2) · ${entry.labelFr}`,
      runPalier,
      loopNum,
      ordersNeeded: 6 + (loopNum - 1) * 2,
      patienceSec: Math.max(25, 35 - loopNum * 2),
      maxCustomers: 3,
      enableRoamer: true,
    };
  }
  const list = mode === "lab" ? LAB_STAGES : KITCHEN_STAGES;
  const base = list[stageIdx % list.length];
  const loopNum = Math.floor(stageIdx / list.length);
  return {
    ...base,
    runPalier: stageIdx + 1,
    loopNum,
    ordersNeeded: base.ordersNeeded + loopNum * 2,
    patienceSec: Math.max(25, base.patienceSec - loopNum * 3),
    maxCustomers: loopNum > 0 ? 3 : base.maxCustomers,
    enableRoamer: loopNum > 0 ? true : base.enableRoamer,
  };
}

export function getStartStageIdxForCefr(mode, cefr) {
  if (mode === "lab") {
    // 8 Lab stages: A1 (0-1), A2 (2-3), B1 (4-6), B2 (7)
    if (cefr === "A2") return 2;
    if (cefr === "B1") return 4;
    if (cefr === "B2") return 7;
    return 0;
  }
  // 16 Kitchen stages: A1 (0-3), A2 (4-7), B1 (8-11), B2+ (12-15)
  if (cefr === "A2") return 4;
  if (cefr === "B1") return 8;
  if (cefr === "B2") return 12;
  return 0;
}
