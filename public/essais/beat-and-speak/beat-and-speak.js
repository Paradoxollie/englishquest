"use strict";
(() => {
const COLLECTION_HEROES = [{"id":"maya","name":"Maya","roleFr":"Héroïne des Mots","accent":"#e11d48","ring":"#f6c332"},{"id":"sam","name":"Sam","roleFr":"Éclaireur du Savoir","accent":"#1e4ed8","ring":"#3ec6e8"},{"id":"juno","name":"Juno","roleFr":"Rebelle du Rythme","accent":"#9333ea","ring":"#f472b6"},{"id":"k7","name":"K7","roleFr":"Automate Arcade","accent":"#ea580c","ring":"#2dd4bf"},{"id":"basile","name":"Basile","roleFr":"Limier de Londres","accent":"#b45309","ring":"#facc15"},{"id":"alma","name":"Alma","roleFr":"Exploratrice d'Atlas","accent":"#0f766e","ring":"#fb7185"},{"id":"ollie","name":"Ollie","roleFr":"Mascotte du Port","accent":"#2563eb","ring":"#f6c332"},{"id":"brune","name":"Brune","roleFr":"Gardienne des Clés","accent":"#991b1b","ring":"#f59e0b"},{"id":"atlas","name":"Atlas","roleFr":"Gardien Polaire","accent":"#0284c7","ring":"#7dd3fc"},{"id":"zenith","name":"Zénith","roleFr":"Tisseuse d'Étoiles","accent":"#7e22ce","ring":"#34d399"},{"id":"rowan","name":"Rowan","roleFr":"Courrier du Ciel","accent":"#9a3412","ring":"#fbbf24"},{"id":"iona","name":"Iona","roleFr":"Coureuse des Brumes","accent":"#0d9488","ring":"#a7f3d0"},{"id":"silex","name":"Silex","roleFr":"Dragon d'Ambre","accent":"#c2410c","ring":"#fde047"},{"id":"leo","name":"Léo","roleFr":"Skateur des Quais","accent":"#1d4ed8","ring":"#facc15"},{"id":"toby","name":"Toby","roleFr":"Renard Messager","accent":"#c2410c","ring":"#fbbf24"},{"id":"ollie-chef","name":"Ollie Maître-Chef","roleFr":"Chef Étoilé","accent":"#b91c1c","ring":"#fde047"},{"id":"nora","name":"Laura","roleFr":"Apothicaire","accent":"#15803d","ring":"#86efac"},{"id":"milo","name":"Milo","roleFr":"Gardien des Lettres","accent":"#b45309","ring":"#fde047"},{"id":"yuki","name":"Yuki","roleFr":"Chouette des Archives","accent":"#475569","ring":"#fbbf24"},{"id":"sora","name":"Sora","roleFr":"Aviatrice des Toits","accent":"#dc2626","ring":"#e2e8f0"},{"id":"vega","name":"Vega","roleFr":"Capitaine Céleste","accent":"#1e3a8a","ring":"#fcd34d"},{"id":"griff","name":"Griff","roleFr":"Griffon Royal","accent":"#a16207","ring":"#fde68a"}];
/* === ../../lib/profile/economy.ts === */
/**
 * Économie unique d'English Quest.
 *
 * Un seul barème pour tout le site, pensé pour tenir sur des années :
 * - l'expérience (XP) récompense les bonnes réponses, jamais le temps passé ;
 * - l'or permet de choisir des portraits, des décors et des vaisseaux ;
 * - les parties répétées rapportent de moins en moins dans la journée ;
 * - un record personnel ou global donne un bonus visible mais borné ;
 * - les cours et les missions rapportent plus que les parties, parce que
 *   c'est là que l'apprentissage se fait.
 *
 * Principes repris du système d'origine (lib/profile/leveling.ts) :
 * XP lents à farmer, or très rare, bonus pour un record, niveau tous les 200 XP.
 */
const XP_PER_LEVEL = 200;
/**
 * Or offert à la création du compte. Les quais de la Tamise (18) ou le portrait
 * d’Alma la messagère (25) sont accessibles dès le niveau 1.
 */
const WELCOME_GOLD = 30;
/** Parties rémunérées à plein tarif par jour et par jeu. */
const FULL_REWARD_PLAYS_PER_DAY = 5;
/** Au-delà, les XP sont divisés par quatre et l'or tombe à zéro. */
const REDUCED_REWARD_RATIO = 0.25;
/** XP d'une partie "de référence" (performance = 1), avant difficulté. */
const GAME_REFERENCE_XP = 25;
/** XP maximum d'une partie, bonus de record exclus. */
const GAME_MAX_XP = 40;
/** XP minimum dès qu'il y a eu au moins une bonne réponse. */
const GAME_MIN_XP = 2;
/** Un point d'or tous les 8 XP de partie, 3 maximum (évite les parties honnêtes à 0 or). */
const GOLD_PER_XP = 8;
const GAME_MAX_GOLD = 3;
const PERSONAL_BEST_BONUS = { xp: 10, gold: 1 };
const GLOBAL_BEST_BONUS = { xp: 30, gold: 3 };
const DIFFICULTY_MULTIPLIER = {
    easy: 0.8,
    medium: 1,
    hard: 1.3,
};
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
function computeGameRewards(input) {
    const performance = clamp(Number.isFinite(input.performance) ? input.performance : 0, 0, 1.5);
    if (performance <= 0) {
        return { xpEarned: 0, goldEarned: 0, reduced: false, breakdown: { base: 0, personalBest: 0, globalBest: 0 } };
    }
    const multiplier = DIFFICULTY_MULTIPLIER[input.difficulty] ?? 1;
    let base = Math.round(GAME_REFERENCE_XP * performance * multiplier);
    base = clamp(base, GAME_MIN_XP, GAME_MAX_XP);
    const reduced = input.playsToday >= FULL_REWARD_PLAYS_PER_DAY;
    if (reduced) {
        base = Math.max(1, Math.round(base * REDUCED_REWARD_RATIO));
    }
    const personalBest = input.isNewPersonalBest && !input.isNewGlobalBest ? PERSONAL_BEST_BONUS.xp : 0;
    const globalBest = input.isNewGlobalBest ? GLOBAL_BEST_BONUS.xp : 0;
    let gold = reduced ? 0 : Math.min(GAME_MAX_GOLD, Math.floor(base / GOLD_PER_XP));
    if (input.isNewGlobalBest) {
        gold += GLOBAL_BEST_BONUS.gold;
    }
    else if (input.isNewPersonalBest) {
        gold += PERSONAL_BEST_BONUS.gold;
    }
    return {
        xpEarned: base + personalBest + globalBest,
        goldEarned: gold,
        reduced,
        breakdown: { base, personalBest, globalBest },
    };
}
/** Récompense d'un cours validé (quiz à 80 %), par palier. */
function getCourseCompletionReward(palierId) {
    const palier = clamp(Math.round(palierId), 1, 5);
    return {
        xp: 80 + (palier - 1) * 20,
        gold: 6 + (palier - 1) * 2,
    };
}
/** Examen de chapitre réussi (15 questions, 12 bonnes réponses) : l'équivalent de deux missions. */
function getChapterExamReward(chapterId) {
    const base = getCourseCompletionReward(chapterId);
    return { xp: base.xp * 2, gold: base.gold * 2 };
}
/** Défi du jour : trois jeux tirés au sort, bonus fixe plus série de jours. */
const DAILY_CHALLENGE_REWARD = { xp: 30, gold: 3 };
function getDailyStreakMultiplier(streakDays) {
    // +10 % par jour de série, plafonné à +50 %.
    return 1 + Math.min(5, Math.max(0, streakDays - 1)) * 0.1;
}
function getLevelFromXP(xp) {
    return 1 + Math.floor(Math.max(0, xp) / XP_PER_LEVEL);
}
function getLevelProgress(xp) {
    const safeXp = Math.max(0, xp);
    const level = getLevelFromXP(safeXp);
    const into = safeXp - (level - 1) * XP_PER_LEVEL;
    return {
        level,
        xpIntoLevel: into,
        xpForLevel: XP_PER_LEVEL,
        percent: Math.round((into / XP_PER_LEVEL) * 100),
        xpToNext: XP_PER_LEVEL - into,
    };
}
/**
 * Normalisations par jeu. Chaque jeu fournit ce qu'il mesure ; on en fait
 * une performance comparable entre jeux (1 = bonne partie type).
 */
const gamePerformance = {
    speedVerb(correctCount, difficulty) {
        const reference = difficulty === "hard" ? 15 : 18;
        return correctCount / reference;
    },
    enigmaScroll(wordsFound) {
        return wordsFound / 5;
    },
    wordfall(wordsCompleted, mode) {
        return wordsCompleted / (mode === "exact" ? 10 : 12);
    },
    flashTranslation(correctRounds, totalRounds) {
        return totalRounds > 0 ? correctRounds / totalRounds : 0;
    },
    flashback(score) {
        return score / 30;
    },
    grammarRush(correct) {
        return correct / 10;
    },
    lexiconBlaster(wordsMastered, wave) {
        return wordsMastered / 25 + Math.max(0, wave - 1) * 0.05;
    },
    lexiconBlasterPatrol(hits, cleanFormations) {
        return hits / 21 + cleanFormations * 0.02;
    },
    inkboundArena(damage, totalHp, difficulty) {
        // DIFFICULTY_MULTIPLIER (0.8 / 1 / 1.3) s'applique déjà dans computeGameRewards : pas de double pénalité en Facile.
        const victoryPerformance = { easy: 1.15, medium: 1.15, hard: 1.2 };
        return totalHp > 0 ? clamp(damage / totalHp, 0, 1) * victoryPerformance[difficulty] : 0;
    },
    spellStrike(correctWords, totalRounds) {
        return totalRounds > 0 ? correctWords / totalRounds : 0;
    },
    heroSurge(correctAnswers) {
        return correctAnswers / 14;
    },
    mindTheTrack(correctTrains) {
        return correctTrains / 10;
    },
    soundcaster(correctAnswers) {
        // Thirty correct seals take about one minute on the musical grid.
        return correctAnswers / 30;
    },
    echoSignal(correctAnswers, totalQuestions) {
        return totalQuestions > 0 ? correctAnswers / totalQuestions : 0;
    },
};


/* === ../../lib/shop/ornament-anchors.ts === */
const DEFAULT_ORNAMENT_ANCHOR = {
    ratio: 0.72,
    wingX: 50,
    wingY: 42,
    wingSize: 112,
    auraX: 50,
    auraY: 45,
    auraSize: 108,
    haloX: 50,
    haloY: 2,
    haloSize: 66,
};
const CHARACTER_ORNAMENT_ANCHORS = {
    alma: {
        ratio: 0.766,
        wingX: 59, wingY: 41, wingSize: 108,
        auraX: 56, auraY: 45, auraSize: 106,
        haloX: 56, haloY: -3, haloSize: 60,
    },
    atlas: {
        ratio: 0.667,
        wingX: 50, wingY: 39, wingSize: 118,
        auraX: 50, auraY: 44, auraSize: 110,
        haloX: 48, haloY: -3, haloSize: 60,
    },
    basile: {
        ratio: 0.789,
        wingX: 53, wingY: 46, wingSize: 110,
        auraX: 51, auraY: 47, auraSize: 106,
        haloX: 50, haloY: -3, haloSize: 64,
    },
    brune: {
        ratio: 0.667,
        wingX: 52, wingY: 39, wingSize: 114,
        auraX: 51, auraY: 45, auraSize: 108,
        haloX: 52, haloY: -3, haloSize: 64,
    },
    griff: {
        ratio: 1.168,
        wingX: 52, wingY: 30, wingSize: 178,
        auraX: 54, auraY: 43, auraSize: 162,
        haloX: 60, haloY: -6, haloSize: 82,
    },
    iona: {
        ratio: 0.667,
        wingX: 49, wingY: 41, wingSize: 110,
        auraX: 50, auraY: 46, auraSize: 106,
        haloX: 47, haloY: 0, haloSize: 60,
    },
    juno: {
        ratio: 0.667,
        wingX: 45, wingY: 39, wingSize: 108,
        auraX: 46, auraY: 45, auraSize: 106,
        haloX: 45, haloY: -3, haloSize: 60,
    },
    k7: {
        ratio: 0.93,
        wingX: 49, wingY: 45, wingSize: 120,
        auraX: 50, auraY: 47, auraSize: 114,
        haloX: 50, haloY: -1, haloSize: 76,
    },
    leo: {
        ratio: 0.732,
        wingX: 52, wingY: 41, wingSize: 106,
        auraX: 51, auraY: 46, auraSize: 104,
        haloX: 51, haloY: -4, haloSize: 58,
    },
    maya: {
        ratio: 0.763,
        wingX: 48, wingY: 42, wingSize: 110,
        auraX: 49, auraY: 47, auraSize: 106,
        haloX: 48, haloY: -3, haloSize: 60,
    },
    milo: {
        ratio: 0.912,
        wingX: 60, wingY: 48, wingSize: 112,
        auraX: 58, auraY: 50, auraSize: 108,
        haloX: 61, haloY: 4, haloSize: 64,
    },
    nora: {
        ratio: 0.559,
        wingX: 49, wingY: 41, wingSize: 104,
        auraX: 50, auraY: 46, auraSize: 102,
        haloX: 49, haloY: -4, haloSize: 58,
    },
    "ollie-chef": {
        ratio: 1.151,
        wingX: 50, wingY: 36, wingSize: 176,
        auraX: 55, auraY: 46, auraSize: 162,
        haloX: 67, haloY: -7, haloSize: 78,
    },
    ollie: {
        ratio: 1.196,
        wingX: 48, wingY: 35, wingSize: 178,
        auraX: 55, auraY: 46, auraSize: 164,
        haloX: 73, haloY: -2, haloSize: 82,
    },
    rowan: {
        ratio: 0.667,
        wingX: 48, wingY: 42, wingSize: 112,
        auraX: 50, auraY: 47, auraSize: 108,
        haloX: 57, haloY: 3, haloSize: 60,
    },
    sam: {
        ratio: 0.698,
        wingX: 50, wingY: 39, wingSize: 112,
        auraX: 50, auraY: 45, auraSize: 108,
        haloX: 51, haloY: -2, haloSize: 60,
    },
    silex: {
        ratio: 0.667,
        wingX: 47, wingY: 41, wingSize: 120,
        auraX: 48, auraY: 46, auraSize: 112,
        haloX: 51, haloY: -3, haloSize: 62,
    },
    sora: {
        ratio: 0.871,
        wingX: 39, wingY: 47, wingSize: 106,
        auraX: 40, auraY: 50, auraSize: 104,
        haloX: 35, haloY: 3, haloSize: 62,
    },
    toby: {
        ratio: 1.076,
        wingX: 51, wingY: 37, wingSize: 172,
        auraX: 56, auraY: 47, auraSize: 158,
        haloX: 66, haloY: -4, haloSize: 78,
    },
    vega: {
        ratio: 0.861,
        wingX: 45, wingY: 44, wingSize: 112,
        auraX: 45, auraY: 48, auraSize: 108,
        haloX: 45, haloY: -3, haloSize: 64,
    },
    yuki: {
        ratio: 0.754,
        wingX: 56, wingY: 44, wingSize: 134,
        auraX: 56, auraY: 48, auraSize: 120,
        haloX: 58, haloY: -4, haloSize: 68,
    },
    zenith: {
        ratio: 0.667,
        wingX: 55, wingY: 43, wingSize: 120,
        auraX: 54, auraY: 47, auraSize: 112,
        haloX: 54, haloY: -2, haloSize: 62,
    },
};
function characterSlugFromFace(face) {
    return face?.match(/^\/art\/personnages\/([a-z0-9-]+)-visage\.webp/)?.[1] ?? null;
}
function getCharacterOrnamentAnchor(face) {
    const slug = characterSlugFromFace(face);
    return (slug && CHARACTER_ORNAMENT_ANCHORS[slug]) || DEFAULT_ORNAMENT_ANCHOR;
}


/* === rooms.mjs === */
// The IDs also identify existing game records and classroom links.const ROOMS = {
  "ed-beatbox": { name: "Studio des finales", art: "salle-finales", task: "La terminaison -ed", example: "worked", answer: "/t/" },
  "stress-tap": { name: "Salle des accents", art: "salle-accents", task: "La syllabe accentuée", example: "banana", answer: "ba·NA·na" },
  "silent-snipe": { name: "Cabine du silence", art: "salle-silence", task: "La lettre muette", example: "knight", answer: "k" },
  "minimal-pairs": { name: "Galerie des échos", art: "salle-echos", task: "Deux sons proches", example: "ship / sheep", answer: "/ɪ/ ou /iː/" },
};


/* === characters.mjs === */
/**
 * The English Quest cast plays Soundcaster with its own rhythm bonuses.
 *
 * IMPORTANT COLLECTION RULE (matching English Quest /recompenses & Brewmaster):
 * - Heroes NEVER wear wings or shop auras by default!
 * - Wings & Auras (`SHOP_ORNAMENTS`) are strictly displayed ONLY when the player owns them
 *   in their English Quest collection AND has chosen to equip one (`equippedOrnamentId`).
 */const SHOP_ORNAMENTS = [
  {
    id: "ailes-plume-encre",
    artKey: "power-plume",
    nameFr: "Ailes Plume et Encre",
    kind: "wings",
  },
  {
    id: "ailes-cuivre-steampunk",
    artKey: "power-copper",
    nameFr: "Ailes de Cuivre",
    kind: "wings",
  },
  {
    id: "aura-electrique-studio",
    artKey: "power-electric",
    nameFr: "Aura Électrique",
    kind: "aura",
  },
  {
    id: "ailes-phenix-solaire",
    artKey: "power-phoenix",
    nameFr: "Ailes Phénix Solaire",
    kind: "wings",
  },
  {
    id: "ailes-aurore-boreale",
    artKey: "power-aurora",
    nameFr: "Ailes Aurore Boréale",
    kind: "wings",
  },
  {
    id: "ailes-halo-astral",
    artKey: "power-astral",
    nameFr: "Ailes et Halo Astral",
    kind: "wings-halo",
  },
];const SHOP_ORNAMENTS_BY_ID = Object.fromEntries(SHOP_ORNAMENTS.map((o) => [o.id, o]));

const ORIGINAL_HEROES = [
  {
    id: "maya",
    name: "Maya",
    season: 1,
    roleFr: "Héroïne des Mots",
    perkId: "scholar-precision",
    perkName: "Plume Précise",
    perkDescFr: "+15 % de score sur chaque incantation Parfaite en rythme.",
    saberLeft: "#38bdf8",
    saberRight: "#f59e0b",
    aura: "#f59e0b",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.15,
  },
  {
    id: "sam",
    name: "Sam",
    season: 1,
    roleFr: "Éclaireur du Savoir",
    perkId: "twin-edge",
    perkName: "Second Souffle",
    perkDescFr: "Sauve ton combo 1 fois par partie si une erreur coupe une série ≥ 5.",
    saberLeft: "#f97316",
    saberRight: "#facc15",
    aura: "#ea580c",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    graceCombo: true,
    scoreMult: 1.0,
  },
  {
    id: "juno",
    name: "Juno",
    season: 1,
    roleFr: "Rebelle du Studio",
    perkId: "groove-overdrive",
    perkName: "Résonance Vive",
    perkDescFr: "Éveille la Surpuissance x2 dès 8 sceaux consécutifs au lieu de 10.",
    saberLeft: "#38bdf8",
    saberRight: "#c084fc",
    aura: "#a855f7",
    extraHearts: 0,
    overdriveReq: 8,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "ollie",
    name: "Ollie",
    season: 1,
    roleFr: "Éclaireuse des Quais",
    perkId: "sonic-ear",
    perkName: "Flair Fidèle",
    perkDescFr: "Restaure +1 Cœur après 14 réussites d'affilée (avant la Tempête finale).",
    saberLeft: "#38bdf8",
    saberRight: "#fbbf24",
    aura: "#f59e0b",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 10,
    healEvery: 14,
    scoreMult: 1.0,
  },
  {
    id: "k7",
    name: "K7",
    season: 1,
    roleFr: "Automate Acoustique",
    perkId: "arcade-sync",
    perkName: "Ressort d'Horloger",
    perkDescFr: "Élargit la fenêtre Parfait de +20 ms sur le Cercle d'Incantation.",
    saberLeft: "#2dd4bf",
    saberRight: "#fb923c",
    aura: "#d97706",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 20,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "atlas",
    name: "Atlas",
    season: 1,
    roleFr: "Gardien Polaire",
    perkId: "polar-bass",
    perkName: "Bastion Polaire",
    perkDescFr: "Démarre l'ascension avec 6 Cœurs de Vitalité au lieu de 5.",
    saberLeft: "#34d399",
    saberRight: "#38bdf8",
    aura: "#0284c7",
    extraHearts: 1,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "zenith",
    name: "Zénith",
    season: 1,
    roleFr: "Tisseuse d'Étoiles",
    perkId: "astral-echo",
    perkName: "Écho Céleste",
    perkDescFr: "+10 % de score et +15 ms de précision d'incantation.",
    saberLeft: "#fbbf24",
    saberRight: "#c084fc",
    aura: "#7e22ce",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 15,
    healEvery: 0,
    scoreMult: 1.1,
  },
  {
    id: "nora",
    name: "Laura",
    season: 2,
    roleFr: "Alchimiste des Serres",
    perkId: "vital-chord",
    perkName: "Élixir d'Aube",
    perkDescFr: "Restaure +1 Cœur après 12 réussites d'affilée (avant la Tempête finale).",
    saberLeft: "#4ade80",
    saberRight: "#facc15",
    aura: "#16a34a",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 12,
    scoreMult: 1.0,
  },
  {
    id: "sora",
    name: "Sora",
    season: 2,
    roleFr: "Lame du Vent",
    perkId: "wind-slash",
    perkName: "Élan Vif",
    perkDescFr: "Surpuissance x2 dès 9 combos + +10 % de score.",
    saberLeft: "#fb7185",
    saberRight: "#fbbf24",
    aura: "#e11d48",
    extraHearts: 0,
    overdriveReq: 9,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.1,
  },
  {
    id: "vega",
    name: "Vega",
    season: 2,
    roleFr: "Capitaine Céleste",
    perkId: "star-beat",
    perkName: "Nova Stellaire",
    perkDescFr: "Bonus fixe de +30 pts sur chaque sceau brisé en Surpuissance x2.",
    saberLeft: "#38bdf8",
    saberRight: "#fde047",
    aura: "#2563eb",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    overdriveFlatBonus: 30,
    scoreMult: 1.0,
  },
  {
    id: "yuki",
    name: "Yuki",
    season: 2,
    roleFr: "Chouette des Neiges",
    perkId: "calm-tempo",
    perkName: "Plume Silencieuse",
    perkDescFr: "Fenêtre d'incantation élargie (+25 ms Parfait & Bien) pour viser sereinement.",
    saberLeft: "#7dd3fc",
    saberRight: "#a7f3d0",
    aura: "#0ea5e9",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 25,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "griff",
    name: "Griff",
    season: 2,
    roleFr: "Griffon Royal",
    perkId: "royal-shield",
    perkName: "Égide Royale",
    perkDescFr: "6 Cœurs de départ + un Bouclier d'Or qui absorbe la 1re erreur.",
    saberLeft: "#f59e0b",
    saberRight: "#38bdf8",
    aura: "#d97706",
    extraHearts: 1,
    firstShield: true,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.0,
  },
];

// Share the established bonuses so every character can enter the same rankings.
const originals = Object.fromEntries(ORIGINAL_HEROES.map(hero => [hero.id, hero]));
const sharedBonus = {
  basile: "k7", alma: "sam", brune: "griff", rowan: "sora", iona: "yuki",
  silex: "vega", leo: "juno", toby: "sam", "ollie-chef": "ollie", milo: "atlas",
};const HEROES = COLLECTION_HEROES.map(({ id, name, roleFr, accent, ring }) => {
  if (Object.hasOwn(originals, id)) return originals[id];
  const bonus = originals[sharedBonus[id] ?? "k7"];
  return { ...bonus, id, name, roleFr, saberLeft: accent, saberRight: ring, aura: accent };
});const HEROES_BY_ID = Object.fromEntries(HEROES.map(hero => [hero.id, hero]));const DEFAULT_HERO_ID = "maya";


/* === phonology-bank.mjs === */
/**
 * Massive Graded Phonology & Pronunciation Bank V3 for Beat & Speak (Endless Survival).
 * 609 curated challenges (~670 unique spoken words) graded across Tiers 1..6 (A1 -> B2+):
 *   1. -ED Beatbox         : 180 regular verbs (60 /t/, 60 /d/, 60 /ɪd/)
 *   2. Stress Tap          : 204 multi-syllable words (2, 3, and 4 syllables, unambiguous stress)
 *   3. Silent Letter Snipe : 120 silent-letter words (unambiguous pronounced decoys)
 *   4. Minimal Pairs Clash : 105 contrastive couples (210 target words)
 */const TRACKS = [
  {
    id: "ed-beatbox",
    nameFr: ROOMS["ed-beatbox"].name,
    badgeFr: "180 verbes · 3 sceaux",
    lanes: 3,
    subtitleFr: "Écoute le verbe au prétérit et touche le son que tu entends à la fin.",
    ruleSummaryFr: [
      { label: "/t/", detail: "Après un son sourd sans vibration (p, k, f, s, sh, ch, x) : worked, watched, laughed." },
      { label: "/d/", detail: "Après un son voisé qui vibre ou une voyelle (l, n, m, v, r, z, g, voyelle) : played, lived, called." },
      { label: "/ɪd/", detail: "Uniquement après les sons /t/ ou /d/ (ajoute une syllabe) : wanted, needed, decided." },
    ],
    keyHintFr: "Touches <- / v / ->  ou  A / S / D  ou  1 / 2 / 3",
    silentPlayable: true,
    accent: "#38bdf8",
  },
  {
    id: "stress-tap",
    nameFr: ROOMS["stress-tap"].name,
    badgeFr: "204 mots · 2-4 syllabes",
    lanes: 4,
    subtitleFr: "Repère à l'oreille la syllabe accentuée et brise son sceau sur le temps fort.",
    ruleSummaryFr: [
      { label: "-tion / -ic / -ity", detail: "Ces suffixes placent toujours l'accent juste avant : at-TEN-tion, fan-TAS-tic, ac-TI-vi-ty." },
      { label: "Noms vs Verbes", detail: "Beaucoup de noms courts portent l'accent au début (DOC-tor), et les verbes sur le radical (de-CIDE)." },
      { label: "Pièges francophones", detail: "Ne mets pas l'accent à la fin : CHO-co-late, AN-i-mal, com-PU-ter, pho-TO-gra-pher." },
    ],
    keyHintFr: "Touches 1 / 2 / 3 / 4  ou  <- / v / ^ / ->  ou  Q-A / S / D / F",
    silentPlayable: true,
    accent: "#f59e0b",
  },
  {
    id: "silent-snipe",
    nameFr: ROOMS["silent-snipe"].name,
    badgeFr: "120 mots · Lettres muettes",
    lanes: 4,
    subtitleFr: "Écoute le mot et dissipe la lettre muette cachée avant le Cercle d'Incantation.",
    ruleSummaryFr: [
      { label: "Groupes initiaux", detail: "Le k devant n (knife, knee), le w devant r (write, wrong) et le h de hour/honest restent muets." },
      { label: "Fins -mb / -bt / -stle", detail: "Le b après m (climb, thumb), devant t (debt, doubt) et le t dans -stle/-sten (castle, listen) s'effacent." },
      { label: "Pièges célèbres", detail: "Attention au s de island/aisle, au d de Wednesday, au p de receipt et au l de walk/half/calm." },
    ],
    keyHintFr: "Touches 1 / 2 / 3 / 4  ou  <- / v / ^ / ->  ou  clic sur le sceau",
    silentPlayable: true,
    accent: "#a855f7",
  },
  {
    id: "minimal-pairs",
    nameFr: ROOMS["minimal-pairs"].name,
    badgeFr: "105 paires · 2 sceaux",
    lanes: 2,
    subtitleFr: "Distingue les mots jumeaux à l'oreille (ou via le grimoire IPA sans casque).",
    ruleSummaryFr: [
      { label: "Voyelles courtes / longues", detail: "Distingue /ɪ/ bref (ship, live, sit) et /iː/ tendu (sheep, leave, seat), ou /ʊ/ (pull) et /uː/ (pool)." },
      { label: "Le H aspiré & TH", detail: "Le H initial change tout (angry / hungry, ear / hear), tout comme /θ/ entre les dents (three / tree)." },
      { label: "Consonnes proches", detail: "Contraste /ʃ/ vs /tʃ/ (sheep / cheap, wash / watch), /b/ vs /p/ et /v/ vs /w/." },
    ],
    keyHintFr: "Touches <- / ->  ou  A-Q / D  ou  Swipe Gauche / Droite (Espace = réécouter)",
    silentPlayable: false,
    accent: "#10b981",
  },
];const TRACKS_BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t]));const DEFAULT_TRACK_ID = "ed-beatbox";

const TIER_TO_CEFR = { 1: "A1", 2: "A2", 3: "A2+", 4: "B1", 5: "B1+", 6: "B2" };

function ed(tier, base, past, sound, ipa, fr, ruleFr) {
  return {
    id: `ed-${past.toLowerCase()}`,
    tier,
    cefr: TIER_TO_CEFR[tier] || "B1",
    base,
    past,
    sound,
    ipa,
    fr,
    ruleFr,
  };
}

// ============================================================================
// 1. -ED BEATBOX : 180 Regular Verbs (60 /t/, 60 /d/, 60 /id/)
// ============================================================================const ED_VERBS = [
  // --- /t/ (60 verbs: voiceless stem ending /p, k, f, s, sh, ch, ks/) ---
  ed(1, "work", "worked", "t", "/wɜːrkt/", "travaillé", "Après /k/ sourd, -ed sonne /t/."),
  ed(1, "look", "looked", "t", "/lʊkt/", "regardé", "Après /k/ sourd, -ed sonne /t/."),
  ed(1, "cook", "cooked", "t", "/kʊkt/", "cuisiné", "Après /k/ sourd, -ed sonne /t/."),
  ed(1, "help", "helped", "t", "/helpt/", "aidé", "Après /p/ sourd, -ed sonne /t/."),
  ed(1, "like", "liked", "t", "/laɪkt/", "aimé", "Le e est muet : après /k/ sourd -> /t/."),
  ed(1, "walk", "walked", "t", "/wɔːkt/", "marché", "Après /k/ sourd, -ed sonne /t/."),
  ed(1, "talk", "talked", "t", "/tɔːkt/", "parlé", "Après /k/ sourd, -ed sonne /t/."),
  ed(1, "ask", "asked", "t", "/ɑːskt/", "demandé", "Après /k/ sourd, -ed sonne /t/."),
  ed(1, "jump", "jumped", "t", "/dʒʌmpt/", "sauté", "Après /p/ sourd, -ed sonne /t/."),
  ed(1, "stop", "stopped", "t", "/stɒpt/", "arrêté", "Après /p/ sourd, -ed sonne /t/."),

  ed(2, "watch", "watched", "t", "/wɒtʃt/", "regardé", "Après /tʃ/ sourd (ch), -ed sonne /t/."),
  ed(2, "wash", "washed", "t", "/wɒʃt/", "lavé", "Après /ʃ/ sourd (sh), -ed sonne /t/."),
  ed(2, "dance", "danced", "t", "/dɑːnst/", "dansé", "Le ce final sonne /s/ sourd -> /t/."),
  ed(2, "kiss", "kissed", "t", "/kɪst/", "embrassé", "Après /s/ sourd, -ed sonne /t/."),
  ed(2, "miss", "missed", "t", "/mɪst/", "manqué", "Après /s/ sourd, -ed sonne /t/."),
  ed(2, "push", "pushed", "t", "/pʊʃt/", "poussé", "Après /ʃ/ sourd (sh), -ed sonne /t/."),
  ed(2, "brush", "brushed", "t", "/brʌʃt/", "brossé", "Après /ʃ/ sourd (sh), -ed sonne /t/."),
  ed(2, "kick", "kicked", "t", "/kɪkt/", "frappé du pied", "Après /k/ sourd, -ed sonne /t/."),
  ed(2, "pick", "picked", "t", "/pɪkt/", "choisi / ramassé", "Après /k/ sourd, -ed sonne /t/."),
  ed(2, "finish", "finished", "t", "/ˈfɪnɪʃt/", "fini", "Après /ʃ/ sourd (sh), -ed sonne /t/."),

  ed(3, "laugh", "laughed", "t", "/lɑːft/", "ri", "Ici gh sonne /f/ sourd -> /t/."),
  ed(3, "fix", "fixed", "t", "/fɪkst/", "réparé", "La lettre x sonne /ks/ sourd -> /t/."),
  ed(3, "mix", "mixed", "t", "/mɪkst/", "mélangé", "La lettre x sonne /ks/ sourd -> /t/."),
  ed(3, "check", "checked", "t", "/tʃekt/", "vérifié", "Après /k/ sourd, -ed sonne /t/."),
  ed(3, "drop", "dropped", "t", "/drɒpt/", "laissé tomber", "Après /p/ sourd, -ed sonne /t/."),
  ed(3, "bake", "baked", "t", "/beɪkt/", "cuit au four", "Après /k/ sourd, -ed sonne /t/."),
  ed(3, "pack", "packed", "t", "/pækt/", "fait sa valise", "Après /k/ sourd, -ed sonne /t/."),
  ed(3, "lock", "locked", "t", "/lɒkt/", "verrouillé", "Après /k/ sourd, -ed sonne /t/."),
  ed(3, "knock", "knocked", "t", "/nɒkt/", "frappé", "Après /k/ sourd, -ed sonne /t/."),
  ed(3, "hope", "hoped", "t", "/hoʊpt/", "espéré", "Après /p/ sourd, -ed sonne /t/."),

  ed(4, "reach", "reached", "t", "/riːtʃt/", "atteint", "Après /tʃ/ sourd, -ed sonne /t/."),
  ed(4, "promise", "promised", "t", "/ˈprɒmɪst/", "promis", "Ici -se sonne /s/ sourd -> /t/."),
  ed(4, "relax", "relaxed", "t", "/rɪˈlækst/", "détendu", "La lettre x sonne /ks/ sourd -> /t/."),
  ed(4, "touch", "touched", "t", "/tʌtʃt/", "touché", "Après /tʃ/ sourd, -ed sonne /t/."),
  ed(4, "pass", "passed", "t", "/pɑːst/", "passé / réussi", "Après /s/ sourd, -ed sonne /t/."),
  ed(4, "cross", "crossed", "t", "/krɒst/", "traversé", "Après /s/ sourd, -ed sonne /t/."),
  ed(4, "guess", "guessed", "t", "/ɡest/", "deviné", "Après /s/ sourd, -ed sonne /t/."),
  ed(4, "wish", "wished", "t", "/wɪʃt/", "souhaité", "Après /ʃ/ sourd, -ed sonne /t/."),
  ed(4, "crash", "crashed", "t", "/kræʃt/", "percuté", "Après /ʃ/ sourd, -ed sonne /t/."),
  ed(4, "joke", "joked", "t", "/dʒoʊkt/", "plaisanté", "Après /k/ sourd, -ed sonne /t/."),

  ed(5, "cough", "coughed", "t", "/kɒft/", "toussé", "Ici gh sonne /f/ sourd -> /t/."),
  ed(5, "escape", "escaped", "t", "/ɪˈskeɪpt/", "échappé", "Après /p/ sourd, -ed sonne /t/."),
  ed(5, "develop", "developed", "t", "/dɪˈveləpt/", "développé", "Après /p/ sourd, -ed sonne /t/."),
  ed(5, "notice", "noticed", "t", "/ˈnoʊtɪst/", "remarqué", "Le ce final sonne /s/ sourd -> /t/."),
  ed(5, "practice", "practiced", "t", "/ˈpræktɪst/", "pratiqué", "Le ce final sonne /s/ sourd -> /t/."),
  ed(5, "produce", "produced", "t", "/prəˈduːst/", "produit", "Le ce final sonne /s/ sourd -> /t/."),
  ed(5, "reduce", "reduced", "t", "/rɪˈduːst/", "réduit", "Le ce final sonne /s/ sourd -> /t/."),
  ed(5, "introduce", "introduced", "t", "/ˌɪntrəˈduːst/", "présenté", "Le ce final sonne /s/ sourd -> /t/."),
  ed(5, "search", "searched", "t", "/sɜːrtʃt/", "cherché", "Après /tʃ/ sourd, -ed sonne /t/."),
  ed(5, "switch", "switched", "t", "/swɪtʃt/", "changé / basculé", "Après /tʃ/ sourd, -ed sonne /t/."),

  ed(6, "announce", "announced", "t", "/əˈnaʊnst/", "annoncé", "Le ce final sonne /s/ sourd -> /t/."),
  ed(6, "convince", "convinced", "t", "/kənˈvɪnst/", "convaincu", "Le ce final sonne /s/ sourd -> /t/."),
  ed(6, "embarrass", "embarrassed", "t", "/ɪmˈbærəst/", "embarrassé", "Après /s/ sourd, -ed sonne /t/."),
  ed(6, "impress", "impressed", "t", "/ɪmˈprest/", "impressionné", "Après /s/ sourd, -ed sonne /t/."),
  ed(6, "express", "expressed", "t", "/ɪkˈsprest/", "exprimé", "Après /s/ sourd, -ed sonne /t/."),
  ed(6, "publish", "published", "t", "/ˈpʌblɪʃt/", "publié", "Après /ʃ/ sourd, -ed sonne /t/."),
  ed(6, "punish", "punished", "t", "/ˈpʌnɪʃt/", "puni", "Après /ʃ/ sourd, -ed sonne /t/."),
  ed(6, "establish", "established", "t", "/ɪˈstæblɪʃt/", "établi", "Après /ʃ/ sourd, -ed sonne /t/."),
  ed(6, "accomplish", "accomplished", "t", "/əˈkʌmplɪʃt/", "accompli", "Après /ʃ/ sourd, -ed sonne /t/."),
  ed(6, "launch", "launched", "t", "/lɔːntʃt/", "lancé", "Après /tʃ/ sourd, -ed sonne /t/."),

  // --- /d/ (60 verbs: voiced stem ending /b, g, v, z, dʒ, m, n, ŋ, l, r, vowel/) ---
  ed(1, "play", "played", "d", "/pleɪd/", "joué", "Après voyelle /eɪ/, -ed sonne /d/."),
  ed(1, "call", "called", "d", "/kɔːld/", "appelé", "Après /l/ voisé, -ed sonne /d/."),
  ed(1, "clean", "cleaned", "d", "/kliːnd/", "nettoyé", "Après /n/ voisé, -ed sonne /d/."),
  ed(1, "live", "lived", "d", "/lɪvd/", "vécu / habité", "Après /v/ voisé, -ed sonne /d/."),
  ed(1, "love", "loved", "d", "/lʌvd/", "adoré", "Après /v/ voisé, -ed sonne /d/."),
  ed(1, "open", "opened", "d", "/ˈoʊpənd/", "ouvert", "Après /n/ voisé, -ed sonne /d/."),
  ed(1, "stay", "stayed", "d", "/steɪd/", "resté", "Après voyelle /eɪ/, -ed sonne /d/."),
  ed(1, "rain", "rained", "d", "/reɪnd/", "plu", "Après /n/ voisé, -ed sonne /d/."),
  ed(1, "snow", "snowed", "d", "/snoʊd/", "neigé", "Après voyelle /oʊ/, -ed sonne /d/."),
  ed(1, "show", "showed", "d", "/ʃoʊd/", "montré", "Après voyelle /oʊ/, -ed sonne /d/."),

  ed(2, "close", "closed", "d", "/kloʊzd/", "fermé", "Dans close (verbe), s sonne /z/ voisé -> /d/."),
  ed(2, "try", "tried", "d", "/traɪd/", "essayé", "Après voyelle /aɪ/, -ed sonne /d/."),
  ed(2, "cry", "cried", "d", "/kraɪd/", "pleuré", "Après voyelle /aɪ/, -ed sonne /d/."),
  ed(2, "study", "studied", "d", "/ˈstʌdid/", "étudié", "Après voyelle /i/, -ed sonne /d/."),
  ed(2, "carry", "carried", "d", "/ˈkærid/", "porté", "Après voyelle /i/, -ed sonne /d/."),
  ed(2, "smile", "smiled", "d", "/smaɪld/", "souri", "Après /l/ voisé, -ed sonne /d/."),
  ed(2, "move", "moved", "d", "/muːvd/", "bougé", "Après /v/ voisé, -ed sonne /d/."),
  ed(2, "save", "saved", "d", "/seɪvd/", "sauvé / économisé", "Après /v/ voisé, -ed sonne /d/."),
  ed(2, "turn", "turned", "d", "/tɜːrnd/", "tourné", "Après /n/ voisé, -ed sonne /d/."),
  ed(2, "climb", "climbed", "d", "/klaɪmd/", "grimpé", "Le b est muet : après /m/ voisé -> /d/."),

  ed(3, "answer", "answered", "d", "/ˈɑːnsərd/", "répondu", "Après finale voisée, -ed sonne /d/."),
  ed(3, "listen", "listened", "d", "/ˈlɪsənd/", "écouté", "Après /n/ voisé, -ed sonne /d/."),
  ed(3, "arrive", "arrived", "d", "/əˈraɪvd/", "arrivé", "Après /v/ voisé, -ed sonne /d/."),
  ed(3, "enjoy", "enjoyed", "d", "/ɪnˈdʒɔɪd/", "apprécié", "Après voyelle /ɔɪ/, -ed sonne /d/."),
  ed(3, "change", "changed", "d", "/tʃeɪndʒd/", "changé", "Après /dʒ/ voisé, -ed sonne /d/."),
  ed(3, "follow", "followed", "d", "/ˈfɒloʊd/", "suivi", "Après voyelle /oʊ/, -ed sonne /d/."),
  ed(3, "happen", "happened", "d", "/ˈhæpənd/", "eu lieu", "Après /n/ voisé, -ed sonne /d/."),
  ed(3, "join", "joined", "d", "/dʒɔɪnd/", "rejoint", "Après /n/ voisé, -ed sonne /d/."),
  ed(3, "plan", "planned", "d", "/plænd/", "prévu", "Après /n/ voisé, -ed sonne /d/."),
  ed(3, "pull", "pulled", "d", "/pʊld/", "tiré", "Après /l/ voisé, -ed sonne /d/."),

  ed(4, "share", "shared", "d", "/ʃeərd/", "partagé", "Après finale voisée, -ed sonne /d/."),
  ed(4, "explain", "explained", "d", "/ɪkˈspleɪnd/", "expliqué", "Après /n/ voisé, -ed sonne /d/."),
  ed(4, "imagine", "imagined", "d", "/ɪˈmædʒɪnd/", "imaginé", "Après /n/ voisé, -ed sonne /d/."),
  ed(4, "remember", "remembered", "d", "/rɪˈmembərd/", "rappelé", "Après finale voisée, -ed sonne /d/."),
  ed(4, "enter", "entered", "d", "/ˈentərd/", "entré", "Après finale voisée, -ed sonne /d/."),
  ed(4, "agree", "agreed", "d", "/əˈɡriːd/", "accepté", "Après voyelle /iː/, -ed sonne /d/."),
  ed(4, "offer", "offered", "d", "/ˈɒfərd/", "offert", "Après finale voisée, -ed sonne /d/."),
  ed(4, "borrow", "borrowed", "d", "/ˈbɒroʊd/", "emprunté", "Après voyelle /oʊ/, -ed sonne /d/."),
  ed(4, "prepare", "prepared", "d", "/prɪˈpeərd/", "préparé", "Après finale voisée, -ed sonne /d/."),
  ed(4, "worry", "worried", "d", "/ˈwʌrid/", "inquiété", "Après voyelle /i/, -ed sonne /d/."),

  ed(5, "discover", "discovered", "d", "/dɪˈskʌvərd/", "découvert", "Après finale voisée, -ed sonne /d/."),
  ed(5, "achieve", "achieved", "d", "/əˈtʃiːvd/", "accompli", "Après /v/ voisé, -ed sonne /d/."),
  ed(5, "improve", "improved", "d", "/ɪmˈpruːvd/", "amélioré", "Après /v/ voisé, -ed sonne /d/."),
  ed(5, "survive", "survived", "d", "/sərˈvaɪvd/", "survécu", "Après /v/ voisé, -ed sonne /d/."),
  ed(5, "belong", "belonged", "d", "/bɪˈlɒŋd/", "appartenu", "Après /ŋ/ voisé, -ed sonne /d/."),
  ed(5, "complain", "complained", "d", "/kəmˈpleɪnd/", "plaint", "Après /n/ voisé, -ed sonne /d/."),
  ed(5, "continue", "continued", "d", "/kənˈtɪnjuːd/", "continué", "Après voyelle /uː/, -ed sonne /d/."),
  ed(5, "deliver", "delivered", "d", "/dɪˈlɪvərd/", "livré", "Après finale voisée, -ed sonne /d/."),
  ed(5, "manage", "managed", "d", "/ˈmænɪdʒd/", "géré / réussi", "Après /dʒ/ voisé, -ed sonne /d/."),
  ed(5, "refuse", "refused", "d", "/rɪˈfjuːzd/", "refusé", "Ici -se sonne /z/ voisé -> /d/."),

  ed(6, "encourage", "encouraged", "d", "/ɪnˈkʌrɪdʒd/", "encouragé", "Après /dʒ/ voisé, -ed sonne /d/."),
  ed(6, "apologize", "apologized", "d", "/əˈpɒlədʒaɪzd/", "excusé", "Après /z/ voisé, -ed sonne /d/."),
  ed(6, "recognize", "recognized", "d", "/ˈrekəɡnaɪzd/", "reconnu", "Après /z/ voisé, -ed sonne /d/."),
  ed(6, "organize", "organized", "d", "/ˈɔːrɡənaɪzd/", "organisé", "Après /z/ voisé, -ed sonne /d/."),
  ed(6, "admire", "admired", "d", "/ədˈmaɪərd/", "admiré", "Après finale voisée, -ed sonne /d/."),
  ed(6, "inspire", "inspired", "d", "/ɪnˈspaɪərd/", "inspiré", "Après finale voisée, -ed sonne /d/."),
  ed(6, "compare", "compared", "d", "/kəmˈpeərd/", "comparé", "Après finale voisée, -ed sonne /d/."),
  ed(6, "guarantee", "guaranteed", "d", "/ˌɡærənˈtiːd/", "garanti", "Après voyelle /iː/, -ed sonne /d/."),
  ed(6, "overwhelm", "overwhelmed", "d", "/ˌoʊvərˈwelmd/", "submergé", "Après /m/ voisé, -ed sonne /d/."),
  ed(6, "disappear", "disappeared", "d", "/ˌdɪsəˈpɪərd/", "disparu", "Après finale voisée, -ed sonne /d/."),

  // --- /id/ (60 verbs: stem ending in /t/ or /d/) ---
  ed(1, "want", "wanted", "id", "/ˈwɒntɪd/", "voulu", "Racine finissant par /t/ -> /ɪd/."),
  ed(1, "start", "started", "id", "/ˈstɑːrtɪd/", "commencé", "Racine finissant par /t/ -> /ɪd/."),
  ed(1, "wait", "waited", "id", "/ˈweɪtɪd/", "attendu", "Racine finissant par /t/ -> /ɪd/."),
  ed(1, "need", "needed", "id", "/ˈniːdɪd/", "eu besoin", "Racine finissant par /d/ -> /ɪd/."),
  ed(1, "visit", "visited", "id", "/ˈvɪzɪtɪd/", "visité", "Racine finissant par /t/ -> /ɪd/."),
  ed(1, "end", "ended", "id", "/ˈendɪd/", "terminé", "Racine finissant par /d/ -> /ɪd/."),
  ed(1, "add", "added", "id", "/ˈædɪd/", "ajouté", "Racine finissant par /d/ -> /ɪd/."),
  ed(1, "paint", "painted", "id", "/ˈpeɪntɪd/", "peint", "Racine finissant par /t/ -> /ɪd/."),
  ed(1, "count", "counted", "id", "/ˈkaʊntɪd/", "compté", "Racine finissant par /t/ -> /ɪd/."),
  ed(1, "skate", "skated", "id", "/ˈskeɪtɪd/", "patiné", "Le e est muet : après /t/ -> /ɪd/."),

  ed(2, "invite", "invited", "id", "/ɪnˈvaɪtɪd/", "invité", "Le e est muet : après /t/ -> /ɪd/."),
  ed(2, "decide", "decided", "id", "/dɪˈsaɪdɪd/", "décidé", "Le e est muet : après /d/ -> /ɪd/."),
  ed(2, "land", "landed", "id", "/ˈlændɪd/", "atterri", "Racine finissant par /d/ -> /ɪd/."),
  ed(2, "hate", "hated", "id", "/ˈheɪtɪd/", "détesté", "Le e est muet : après /t/ -> /ɪd/."),
  ed(2, "shout", "shouted", "id", "/ˈʃaʊtɪd/", "crié", "Racine finissant par /t/ -> /ɪd/."),
  ed(2, "point", "pointed", "id", "/ˈpɔɪntɪd/", "pointé", "Racine finissant par /t/ -> /ɪd/."),
  ed(2, "taste", "tasted", "id", "/ˈteɪstɪd/", "goûté", "Le e est muet : après /t/ -> /ɪd/."),
  ed(2, "rest", "rested", "id", "/ˈrestɪd/", "reposé", "Racine finissant par /t/ -> /ɪd/."),
  ed(2, "test", "tested", "id", "/ˈtestɪd/", "testé", "Racine finissant par /t/ -> /ɪd/."),
  ed(2, "sound", "sounded", "id", "/ˈsaʊndɪd/", "sonné", "Racine finissant par /d/ -> /ɪd/."),

  ed(3, "create", "created", "id", "/kriˈeɪtɪd/", "créé", "Le e est muet : après /t/ -> /ɪd/."),
  ed(3, "complete", "completed", "id", "/kəmˈpliːtɪd/", "complété", "Le e est muet : après /t/ -> /ɪd/."),
  ed(3, "repeat", "repeated", "id", "/rɪˈpiːtɪd/", "répété", "Racine finissant par /t/ -> /ɪd/."),
  ed(3, "collect", "collected", "id", "/kəˈlektɪd/", "collectionné", "Racine finissant par /t/ -> /ɪd/."),
  ed(3, "celebrate", "celebrated", "id", "/ˈselɪbreɪtɪd/", "célébré", "Le e est muet : après /t/ -> /ɪd/."),
  ed(3, "fold", "folded", "id", "/ˈfoʊldɪd/", "plié", "Racine finissant par /d/ -> /ɪd/."),
  ed(3, "mend", "mended", "id", "/ˈmendɪd/", "réparé", "Racine finissant par /d/ -> /ɪd/."),
  ed(3, "melt", "melted", "id", "/ˈmeltɪd/", "fondu", "Racine finissant par /t/ -> /ɪd/."),
  ed(3, "print", "printed", "id", "/ˈprɪntɪd/", "imprimé", "Racine finissant par /t/ -> /ɪd/."),
  ed(3, "waste", "wasted", "id", "/ˈweɪstɪd/", "gaspillé", "Le e est muet : après /t/ -> /ɪd/."),

  ed(4, "protect", "protected", "id", "/prəˈtektɪd/", "protégé", "Racine finissant par /t/ -> /ɪd/."),
  ed(4, "attend", "attended", "id", "/əˈtendɪd/", "assisté à", "Racine finissant par /d/ -> /ɪd/."),
  ed(4, "expect", "expected", "id", "/ɪkˈspektɪd/", "attendu / prévu", "Racine finissant par /t/ -> /ɪd/."),
  ed(4, "translate", "translated", "id", "/trænsˈleɪtɪd/", "traduit", "Le e est muet : après /t/ -> /ɪd/."),
  ed(4, "connect", "connected", "id", "/kəˈnektɪd/", "connecté", "Racine finissant par /t/ -> /ɪd/."),
  ed(4, "accept", "accepted", "id", "/əkˈseptɪd/", "accepté", "Racine finissant par /t/ -> /ɪd/."),
  ed(4, "invent", "invented", "id", "/ɪnˈventɪd/", "inventé", "Racine finissant par /t/ -> /ɪd/."),
  ed(4, "include", "included", "id", "/ɪnˈkluːdɪd/", "inclus", "Le e est muet : après /d/ -> /ɪd/."),
  ed(4, "divide", "divided", "id", "/dɪˈvaɪdɪd/", "divisé", "Le e est muet : après /d/ -> /ɪd/."),
  ed(4, "provide", "provided", "id", "/prəˈvaɪdɪd/", "fourni", "Le e est muet : après /d/ -> /ɪd/."),

  ed(5, "suggest", "suggested", "id", "/səˈdʒestɪd/", "suggéré", "Racine finissant par /t/ -> /ɪd/."),
  ed(5, "recommend", "recommended", "id", "/ˌrekəˈmendɪd/", "recommandé", "Racine finissant par /d/ -> /ɪd/."),
  ed(5, "graduate", "graduated", "id", "/ˈɡrædʒueɪtɪd/", "diplômé", "Le e est muet : après /t/ -> /ɪd/."),
  ed(5, "avoid", "avoided", "id", "/əˈvɔɪdɪd/", "évité", "Racine finissant par /d/ -> /ɪd/."),
  ed(5, "pretend", "pretended", "id", "/prɪˈtendɪd/", "fait semblant", "Racine finissant par /d/ -> /ɪd/."),
  ed(5, "succeed", "succeeded", "id", "/səkˈsiːdɪd/", "réussi", "Racine finissant par /d/ -> /ɪd/."),
  ed(5, "respect", "respected", "id", "/rɪˈspektɪd/", "respecté", "Racine finissant par /t/ -> /ɪd/."),
  ed(5, "arrest", "arrested", "id", "/əˈrestɪd/", "arrêté (police)", "Racine finissant par /t/ -> /ɪd/."),
  ed(5, "admit", "admitted", "id", "/ədˈmɪtɪd/", "admis", "Racine finissant par /t/ -> /ɪd/."),
  ed(5, "remind", "reminded", "id", "/rɪˈmaɪndɪd/", "rappelé à qqn", "Racine finissant par /d/ -> /ɪd/."),

  ed(6, "hesitate", "hesitated", "id", "/ˈhezɪteɪtɪd/", "hésité", "Le e est muet : après /t/ -> /ɪd/."),
  ed(6, "investigate", "investigated", "id", "/ɪnˈvestɪɡeɪtɪd/", "enquêté", "Le e est muet : après /t/ -> /ɪd/."),
  ed(6, "participate", "participated", "id", "/pɑːrˈtɪsɪpeɪtɪd/", "participé", "Le e est muet : après /t/ -> /ɪd/."),
  ed(6, "appreciate", "appreciated", "id", "/əˈpriːʃieɪtɪd/", "apprécié", "Le e est muet : après /t/ -> /ɪd/."),
  ed(6, "exaggerate", "exaggerated", "id", "/ɪɡˈzædʒəreɪtɪd/", "exagéré", "Le e est muet : après /t/ -> /ɪd/."),
  ed(6, "communicate", "communicated", "id", "/kəˈmjuːnɪkeɪtɪd/", "communiqué", "Le e est muet : après /t/ -> /ɪd/."),
  ed(6, "persuade", "persuaded", "id", "/pərˈsweɪdɪd/", "persuadé", "Le e est muet : après /d/ -> /ɪd/."),
  ed(6, "conclude", "concluded", "id", "/kənˈkluːdɪd/", "conclu", "Le e est muet : après /d/ -> /ɪd/."),
  ed(6, "expand", "expanded", "id", "/ɪkˈspændɪd/", "étendu", "Racine finissant par /d/ -> /ɪd/."),
  ed(6, "demand", "demanded", "id", "/dɪˈmɑːndɪd/", "exigé", "Racine finissant par /d/ -> /ɪd/."),
];

function stress(tier, syllables, stressIndex, ipa, fr, ruleFr) {
  const word = syllables.join("");
  return {
    id: `stress-${word.toLowerCase()}`,
    tier,
    cefr: TIER_TO_CEFR[tier] || "B1",
    word,
    syllables,
    stressIndex,
    ipa,
    fr,
    ruleFr,
  };
}

// ============================================================================
// 2. STRESS TAP : 204 Multi-Syllable Words (2, 3, and 4 syllables)
// ============================================================================const STRESS_WORDS = [
  // --- TIER 1 (34 words: accessible A1/A2 2 & 3 syllables) ---
  stress(1, ["pa", "per"], 0, "/ˈpeɪpər/", "papier", "Nom de 2 syllabes : accent sur PA-per."),
  stress(1, ["mu", "sic"], 0, "/ˈmjuːzɪk/", "musique", "Piège francophone : accent sur MU-sic."),
  stress(1, ["doc", "tor"], 0, "/ˈdɒktər/", "médecin", "Accent sur la 1re syllabe : DOC-tor."),
  stress(1, ["ti", "cket"], 0, "/ˈtɪkɪt/", "billet", "Accent sur la 1re syllabe : TI-cket."),
  stress(1, ["ta", "ble"], 0, "/ˈteɪbəl/", "table", "Accent sur la 1re syllabe : TA-ble."),
  stress(1, ["win", "dow"], 0, "/ˈwɪndoʊ/", "fenêtre", "Accent sur la 1re syllabe : WIN-dow."),
  stress(1, ["gar", "den"], 0, "/ˈɡɑːrdən/", "jardin", "Accent sur la 1re syllabe : GAR-den."),
  stress(1, ["kit", "chen"], 0, "/ˈkɪtʃɪn/", "cuisine", "Accent sur la 1re syllabe : KIT-chen."),
  stress(1, ["ri", "ver"], 0, "/ˈrɪvər/", "rivière", "Accent sur la 1re syllabe : RI-ver."),
  stress(1, ["mo", "ther"], 0, "/ˈmʌðər/", "mère", "Accent sur la 1re syllabe : MO-ther."),
  stress(1, ["bro", "ther"], 0, "/ˈbrʌðər/", "frère", "Accent sur la 1re syllabe : BRO-ther."),
  stress(1, ["sis", "ter"], 0, "/ˈsɪstər/", "sœur", "Accent sur la 1re syllabe : SIS-ter."),
  stress(1, ["tea", "cher"], 0, "/ˈtiːtʃər/", "professeur", "Accent sur la 1re syllabe : TEA-cher."),
  stress(1, ["stu", "dent"], 0, "/ˈstuːdənt/", "élève / étudiant", "Accent sur la 1re syllabe : STU-dent."),
  stress(1, ["win", "ter"], 0, "/ˈwɪntər/", "hiver", "Accent sur la 1re syllabe : WIN-ter."),
  stress(1, ["sum", "mer"], 0, "/ˈsʌmər/", "été", "Accent sur la 1re syllabe : SUM-mer."),
  stress(1, ["morn", "ing"], 0, "/ˈmɔːrnɪŋ/", "matin", "Accent sur la 1re syllabe : MORN-ing."),
  stress(1, ["ho", "tel"], 1, "/hoʊˈtel/", "hôtel", "Piège francophone : accent sur ho-TEL."),
  stress(1, ["gui", "tar"], 1, "/ɡɪˈtɑːr/", "guitare", "Accent sur la 2e syllabe : gui-TAR."),
  stress(1, ["po", "lice"], 1, "/pəˈliːs/", "police", "1re voyelle réduite : po-LICE."),
  stress(1, ["bal", "loon"], 1, "/bəˈluːn/", "ballon", "Les mots en -oon : bal-LOON."),
  stress(1, ["car", "toon"], 1, "/kɑːrˈtuːn/", "dessin animé", "Suffixe -oon accentué : car-TOON."),
  stress(1, ["to", "day"], 1, "/təˈdeɪ/", "aujourd'hui", "1re syllabe faible : to-DAY."),
  stress(1, ["be", "hind"], 1, "/bɪˈhaɪnd/", "derrière", "Préfixe be- faible : be-HIND."),
  stress(1, ["be", "tween"], 1, "/bɪˈtwiːn/", "entre", "Préfixe be- faible : be-TWEEN."),
  stress(1, ["ba", "na", "na"], 1, "/bəˈnɑːnə/", "banane", "Accent au milieu : ba-NA-na."),
  stress(1, ["to", "ma", "to"], 1, "/təˈmeɪtoʊ/", "tomate", "Accent au milieu : to-MA-to."),
  stress(1, ["po", "ta", "to"], 1, "/pəˈteɪtoʊ/", "pomme de terre", "Accent au milieu : po-TA-to."),
  stress(1, ["an", "i", "mal"], 0, "/ˈænɪməl/", "animal", "Piège francophone : AN-i-mal."),
  stress(1, ["fa", "mi", "ly"], 0, "/ˈfæməli/", "famille", "Accent au début : FA-mi-ly."),
  stress(1, ["ci", "ne", "ma"], 0, "/ˈsɪnəmə/", "cinéma", "Piège francophone : CI-ne-ma."),
  stress(1, ["ca", "me", "ra"], 0, "/ˈkæmərə/", "caméra", "Piège francophone : CA-me-ra."),
  stress(1, ["hos", "pi", "tal"], 0, "/ˈhɒspɪtəl/", "hôpital", "Piège francophone : HOS-pi-tal."),
  stress(1, ["um", "brel", "la"], 1, "/ʌmˈbrelə/", "parapluie", "Accent au milieu : um-BREL-la."),

  // --- TIER 2 (34 words: A2 nouns, verbs & 3-syllable classics) ---
  stress(2, ["sha", "dow"], 0, "/ˈʃædoʊ/", "ombre", "Nom de 2 syllabes : SHA-dow."),
  stress(2, ["pro", "blem"], 0, "/ˈprɒbləm/", "problème", "Accent au début : PRO-blem."),
  stress(2, ["vil", "lage"], 0, "/ˈvɪlɪdʒ/", "village", "Piège francophone : VIL-lage."),
  stress(2, ["mes", "sage"], 0, "/ˈmesɪdʒ/", "message", "Piège francophone : MES-sage."),
  stress(2, ["lan", "guage"], 0, "/ˈlæŋɡwɪdʒ/", "langue", "Accent au début : LAN-guage."),
  stress(2, ["moun", "tain"], 0, "/ˈmaʊntən/", "montagne", "Accent au début : MOUN-tain."),
  stress(2, ["for", "est"], 0, "/ˈfɒrɪst/", "forêt", "Accent au début : FOR-est."),
  stress(2, ["o", "cean"], 0, "/ˈoʊʃən/", "océan", "Piège francophone : O-cean."),
  stress(2, ["sta", "tion"], 0, "/ˈsteɪʃən/", "gare / station", "Suffixe -tion : STA-tion."),
  stress(2, ["ques", "tion"], 0, "/ˈkwestʃən/", "question", "Piège francophone : QUES-tion."),
  stress(2, ["ma", "chine"], 1, "/məˈʃiːn/", "machine", "1re voyelle faible : ma-CHINE."),
  stress(2, ["de", "cide"], 1, "/dɪˈsaɪd/", "décider", "Verbe préfixé : de-CIDE."),
  stress(2, ["for", "get"], 1, "/fərˈɡet/", "oublier", "Verbe préfixé : for-GET."),
  stress(2, ["be", "gin"], 1, "/bɪˈɡɪn/", "commencer", "Verbe préfixé : be-GIN."),
  stress(2, ["ar", "rive"], 1, "/əˈraɪv/", "arriver", "1re syllabe schwa : ar-RIVE."),
  stress(2, ["en", "joy"], 1, "/ɪnˈdʒɔɪ/", "apprécier", "Verbe : accent sur en-JOY."),
  stress(2, ["re", "turn"], 1, "/rɪˈtɜːrn/", "revenir", "Verbe : accent sur re-TURN."),
  stress(2, ["sur", "prise"], 1, "/sərˈpraɪz/", "surprise", "1re syllabe faible : sur-PRISE."),
  stress(2, ["mis", "take"], 1, "/mɪˈsteɪk/", "erreur", "Accent sur la 2e syllabe : mis-TAKE."),
  stress(2, ["a", "wake"], 1, "/əˈweɪk/", "éveillé", "1re syllabe schwa : a-WAKE."),
  stress(2, ["cho", "co", "late"], 0, "/ˈtʃɒkələt/", "chocolat", "Piège francophone : CHO-co-late."),
  stress(2, ["com", "pu", "ter"], 1, "/kəmˈpjuːtər/", "ordinateur", "Accent au milieu : com-PU-ter."),
  stress(2, ["to", "mor", "row"], 1, "/təˈmɒroʊ/", "demain", "Accent au milieu : to-MOR-row."),
  stress(2, ["hol", "i", "day"], 0, "/ˈhɒlɪdeɪ/", "vacances", "Accent au début : HOL-i-day."),
  stress(2, ["yes", "ter", "day"], 0, "/ˈjestərdeɪ/", "hier", "Accent au début : YES-ter-day."),
  stress(2, ["af", "ter", "noon"], 2, "/ˌɑːftərˈnuːn/", "après-midi", "Accent principal à la fin : af-ter-NOON."),
  stress(2, ["mu", "se", "um"], 1, "/mjuːˈziːəm/", "musée", "Accent au milieu : mu-SE-um."),
  stress(2, ["li", "bra", "ry"], 0, "/ˈlaɪbrəri/", "bibliothèque", "Accent au début : LI-bra-ry."),
  stress(2, ["dan", "ger", "ous"], 0, "/ˈdeɪndʒərəs/", "dangereux", "Accent au début : DAN-ger-ous."),
  stress(2, ["beau", "ti", "ful"], 0, "/ˈbjuːtɪfəl/", "magnifique", "Accent au début : BEAU-ti-ful."),
  stress(2, ["won", "der", "ful"], 0, "/ˈwʌndərfəl/", "merveilleux", "Accent au début : WON-der-ful."),
  stress(2, ["el", "e", "phant"], 0, "/ˈelɪfənt/", "éléphant", "Piège francophone : EL-e-phant."),
  stress(2, ["bi", "cy", "cle"], 0, "/ˈbaɪsɪkəl/", "vélo", "Accent au début : BI-cy-cle."),
  stress(2, ["tel", "e", "phone"], 0, "/ˈtelɪfoʊn/", "téléphone", "Piège francophone : TEL-e-phone."),

  // --- TIER 3 (34 words: A2+/B1 French false-friend stress traps) ---
  stress(3, ["cli", "mate"], 0, "/ˈklaɪmət/", "climat", "Piège francophone : CLI-mate."),
  stress(3, ["cul", "ture"], 0, "/ˈkʌltʃər/", "culture", "Piège francophone : CUL-ture."),
  stress(3, ["na", "ture"], 0, "/ˈneɪtʃər/", "nature", "Piège francophone : NA-ture."),
  stress(3, ["fu", "ture"], 0, "/ˈfjuːtʃər/", "futur", "Piège francophone : FU-ture."),
  stress(3, ["pic", "ture"], 0, "/ˈpɪktʃər/", "image", "Accent au début : PIC-ture."),
  stress(3, ["sci", "ence"], 0, "/ˈsaɪəns/", "science", "Accent au début : SCI-ence."),
  stress(3, ["ex", "plain"], 1, "/ɪkˈspleɪn/", "expliquer", "Verbe : accent sur ex-PLAIN."),
  stress(3, ["be", "lieve"], 1, "/bɪˈliːv/", "croire", "Verbe : accent sur be-LIEVE."),
  stress(3, ["suc", "cess"], 1, "/səkˈses/", "succès", "Piège francophone : suc-CESS."),
  stress(3, ["ad", "vice"], 1, "/ədˈvaɪs/", "conseil", "Accent sur la 2e syllabe : ad-VICE."),
  stress(3, ["re", "spect"], 1, "/rɪˈspekt/", "respect", "Accent sur la 2e syllabe : re-SPECT."),
  stress(3, ["re", "sult"], 1, "/rɪˈzʌlt/", "résultat", "Accent sur la 2e syllabe : re-SULT."),
  stress(3, ["sup", "port"], 1, "/səˈpɔːrt/", "soutien", "Accent sur la 2e syllabe : sup-PORT."),
  stress(3, ["de", "gree"], 1, "/dɪˈɡriː/", "diplôme / degré", "Finale -ee accentuée : de-GREE."),
  stress(3, ["im", "por", "tant"], 1, "/ɪmˈpɔːrtənt/", "important", "Piège francophone : im-POR-tant."),
  stress(3, ["de", "ve", "lop"], 1, "/dɪˈveləp/", "développer", "Piège francophone : de-VE-lop."),
  stress(3, ["re", "mem", "ber"], 1, "/rɪˈmembər/", "se souvenir", "Accent au milieu : re-MEM-ber."),
  stress(3, ["ex", "pen", "sive"], 1, "/ɪkˈspensɪv/", "coûteux", "Accent au milieu : ex-PEN-sive."),
  stress(3, ["de", "li", "cious"], 1, "/dɪˈlɪʃəs/", "délicieux", "Suffixe -ious : de-LI-cious."),
  stress(3, ["fan", "tas", "tic"], 1, "/fænˈtæstɪk/", "fantastique", "Suffixe -ic : fan-TAS-tic."),
  stress(3, ["e", "lec", "tric"], 1, "/ɪˈlektrɪk/", "électrique", "Suffixe -ic : e-LEC-tric."),
  stress(3, ["at", "ten", "tion"], 1, "/əˈtenʃən/", "attention", "Suffixe -tion : at-TEN-tion."),
  stress(3, ["de", "ci", "sion"], 1, "/dɪˈsɪʒən/", "décision", "Suffixe -sion : de-CI-sion."),
  stress(3, ["va", "ca", "tion"], 1, "/veɪˈkeɪʃən/", "vacances", "Suffixe -tion : va-CA-tion."),
  stress(3, ["di", "rec", "tion"], 1, "/dəˈrekʃən/", "direction", "Suffixe -tion : di-REC-tion."),
  stress(3, ["pol", "lu", "tion"], 1, "/pəˈluːʃən/", "pollution", "Suffixe -tion : pol-LU-tion."),
  stress(3, ["in", "ter", "net"], 0, "/ˈɪntərnet/", "internet", "Piège francophone : IN-ter-net."),
  stress(3, ["en", "er", "gy"], 0, "/ˈenərdʒi/", "énergie", "Piège francophone : EN-er-gy."),
  stress(3, ["me", "mo", "ry"], 0, "/ˈmeməri/", "mémoire", "Piège francophone : ME-mo-ry."),
  stress(3, ["his", "to", "ry"], 0, "/ˈhɪstəri/", "histoire", "Piège francophone : HIS-to-ry."),
  stress(3, ["en", "gi", "neer"], 2, "/ˌendʒɪˈnɪər/", "ingénieur", "Suffixe -eer à la fin : en-gi-NEER."),
  stress(3, ["vo", "lun", "teer"], 2, "/ˌvɒlənˈtɪər/", "bénévole", "Suffixe -eer à la fin : vo-lun-TEER."),
  stress(3, ["ma", "ga", "zine"], 2, "/ˌmæɡəˈziːn/", "magazine", "Accent sur la fin : ma-ga-ZINE."),
  stress(3, ["kan", "ga", "roo"], 2, "/ˌkæŋɡəˈruː/", "kangourou", "Suffixe -oo à la fin : kan-ga-ROO."),

  // --- TIER 4 (34 words: B1 3 & 4 syllables) ---
  stress(4, ["ad", "ven", "ture"], 1, "/ədˈventʃər/", "aventure", "Accent au milieu : ad-VEN-ture."),
  stress(4, ["ex", "am", "ple"], 1, "/ɪɡˈzɑːmpəl/", "exemple", "Accent au milieu : ex-AM-ple."),
  stress(4, ["i", "ma", "gine"], 1, "/ɪˈmædʒɪn/", "imaginer", "Accent au milieu : i-MA-gine."),
  stress(4, ["con", "ti", "nue"], 1, "/kənˈtɪnjuː/", "continuer", "Accent au milieu : con-TI-nue."),
  stress(4, ["dis", "co", "ver"], 1, "/dɪˈskʌvər/", "découvrir", "Accent au milieu : dis-CO-ver."),
  stress(4, ["to", "ge", "ther"], 1, "/təˈɡeðər/", "ensemble", "Accent au milieu : to-GE-ther."),
  stress(4, ["al", "rea", "dy"], 1, "/ɔːlˈredi/", "déjà", "Accent au milieu : al-REA-dy."),
  stress(4, ["a", "no", "ther"], 1, "/əˈnʌðər/", "un autre", "Accent au milieu : a-NO-ther."),
  stress(4, ["go", "vern", "ment"], 0, "/ˈɡʌvərnmənt/", "gouvernement", "Piège francophone : GO-vern-ment."),
  stress(4, ["pre", "si", "dent"], 0, "/ˈprezɪdənt/", "président", "Piège francophone : PRE-si-dent."),
  stress(4, ["ac", "ci", "dent"], 0, "/ˈæksɪdənt/", "accident", "Piège francophone : AC-ci-dent."),
  stress(4, ["in", "stru", "ment"], 0, "/ˈɪnstrəmənt/", "instrument", "Piège francophone : IN-stru-ment."),
  stress(4, ["do", "cu", "ment"], 0, "/ˈdɒkjumənt/", "document", "Piège francophone : DO-cu-ment."),
  stress(4, ["cha", "rac", "ter"], 0, "/ˈkærəktər/", "personnage", "Piège francophone : CHA-rac-ter."),
  stress(4, ["ci", "ti", "zen"], 0, "/ˈsɪtɪzən/", "citoyen", "Accent au début : CI-ti-zen."),
  stress(4, ["pas", "sen", "ger"], 0, "/ˈpæsɪndʒər/", "passager", "Piège francophone : PAS-sen-ger."),
  stress(4, ["mes", "sen", "ger"], 0, "/ˈmesɪndʒər/", "messager", "Accent au début : MES-sen-ger."),
  stress(4, ["un", "der", "stand"], 2, "/ˌʌndərˈstænd/", "comprendre", "Verbe composé : un-der-STAND."),
  stress(4, ["dis", "ap", "pear"], 2, "/ˌdɪsəˈpɪər/", "disparaître", "Préfixe dis- : dis-ap-PEAR."),
  stress(4, ["re", "com", "mend"], 2, "/ˌrekəˈmend/", "recommander", "Accent à la fin : re-com-MEND."),
  stress(4, ["in", "tro", "duce"], 2, "/ˌɪntrəˈduːs/", "présenter", "Accent à la fin : in-tro-DUCE."),
  stress(4, ["su", "per", "mar", "ket"], 0, "/ˈsuːpərmɑːrkɪt/", "supermarché", "Nom composé : SU-per-mar-ket."),
  stress(4, ["te", "le", "vi", "sion"], 0, "/ˈtelɪvɪʒən/", "télévision", "Piège francophone : TE-le-vi-sion."),
  stress(4, ["he", "li", "cop", "ter"], 0, "/ˈhelɪkɒptər/", "hélicoptère", "Piège francophone : HE-li-cop-ter."),
  stress(4, ["wa", "ter", "mel", "on"], 0, "/ˈwɔːtərmelən/", "pastèque", "Nom composé : WA-ter-mel-on."),
  stress(4, ["in", "for", "ma", "tion"], 2, "/ˌɪnfərˈmeɪʃən/", "information", "Suffixe -tion : in-for-MA-tion."),
  stress(4, ["ed", "u", "ca", "tion"], 2, "/ˌedʒuˈkeɪʃən/", "éducation", "Suffixe -tion : ed-u-CA-tion."),
  stress(4, ["con", "ver", "sa", "tion"], 2, "/ˌkɒnvərˈseɪʃən/", "conversation", "Suffixe -tion : con-ver-SA-tion."),
  stress(4, ["ce", "le", "bra", "tion"], 2, "/ˌselɪˈbreɪʃən/", "célébration", "Suffixe -tion : ce-le-BRA-tion."),
  stress(4, ["si", "tu", "a", "tion"], 2, "/ˌsɪtʃuˈeɪʃən/", "situation", "Suffixe -tion : si-tu-A-tion."),
  stress(4, ["in", "vi", "ta", "tion"], 2, "/ˌɪnvɪˈteɪʃən/", "invitation", "Suffixe -tion : in-vi-TA-tion."),
  stress(4, ["ex", "pla", "na", "tion"], 2, "/ˌekspləˈneɪʃən/", "explication", "Suffixe -tion : ex-pla-NA-tion."),
  stress(4, ["ac", "ti", "vi", "ty"], 1, "/ækˈtɪvəti/", "activité", "Suffixe -ity : ac-TI-vi-ty."),
  stress(4, ["pho", "to", "gra", "pher"], 1, "/fəˈtɒɡrəfər/", "photographe", "Déplacement d'accent : pho-TO-gra-pher."),

  // --- TIER 5 (34 words: B1+/B2 3 & 4 syllable suffixes) ---
  stress(5, ["ge", "o", "gra", "phy"], 1, "/dʒiˈɒɡrəfi/", "géographie", "Suffixe -graphy : ge-O-gra-phy."),
  stress(5, ["bi", "o", "lo", "gy"], 1, "/baɪˈɒlədʒi/", "biologie", "Suffixe -logy : bi-O-lo-gy."),
  stress(5, ["tech", "no", "lo", "gy"], 1, "/tekˈnɒlədʒi/", "technologie", "Suffixe -logy : tech-NO-lo-gy."),
  stress(5, ["psy", "cho", "lo", "gy"], 1, "/saɪˈkɒlədʒi/", "psychologie", "Suffixe -logy : psy-CHO-lo-gy."),
  stress(5, ["e", "co", "no", "my"], 1, "/ɪˈkɒnəmi/", "économie", "Suffixe -nomy : e-CO-no-my."),
  stress(5, ["de", "mo", "cra", "cy"], 1, "/dɪˈmɒkrəsi/", "démocratie", "Suffixe -cracy : de-MO-cra-cy."),
  stress(5, ["phi", "lo", "so", "phy"], 1, "/fɪˈlɒsəfi/", "philosophie", "Suffixe -sophy : phi-LO-so-phy."),
  stress(5, ["a", "stro", "no", "my"], 1, "/əˈstrɒnəmi/", "astronomie", "Suffixe -nomy : a-STRO-no-my."),
  stress(5, ["ex", "pe", "ri", "ence"], 1, "/ɪkˈspɪəriəns/", "expérience", "Accent sur la 2e syllabe : ex-PE-ri-ence."),
  stress(5, ["in", "tel", "li", "gent"], 1, "/ɪnˈtelɪdʒənt/", "intelligent", "Piège francophone : in-TEL-li-gent."),
  stress(5, ["en", "vi", "ron", "ment"], 1, "/ɪnˈvaɪrənmənt/", "environnement", "Accent sur la 2e syllabe : en-VI-ron-ment."),
  stress(5, ["re", "la", "tion", "ship"], 1, "/rɪˈleɪʃənʃɪp/", "relation", "Accent sur LA : re-LA-tion-ship."),
  stress(5, ["im", "pos", "si", "ble"], 1, "/ɪmˈpɒsəbəl/", "impossible", "Accent sur la 2e syllabe : im-POS-si-ble."),
  stress(5, ["in", "vi", "si", "ble"], 1, "/ɪnˈvɪzəbəl/", "invisible", "Accent sur la 2e syllabe : in-VI-si-ble."),
  stress(5, ["re", "spon", "si", "ble"], 1, "/rɪˈspɒnsəbəl/", "responsable", "Accent sur la 2e syllabe : re-SPON-si-ble."),
  stress(5, ["un", "for", "tu", "nate"], 1, "/ʌnˈfɔːrtʃənət/", "malheureux", "Accent sur FOR : un-FOR-tu-nate."),
  stress(5, ["tra", "di", "tion", "al"], 1, "/trəˈdɪʃənəl/", "traditionnel", "Accent sur DI : tra-DI-tion-al."),
  stress(5, ["pro", "fes", "sion", "al"], 1, "/prəˈfeʃənəl/", "professionnel", "Accent sur FES : pro-FES-sion-al."),
  stress(5, ["po", "li", "ti", "cal"], 1, "/pəˈlɪtɪkəl/", "politique", "Suffixe -ical : po-LI-ti-cal."),
  stress(5, ["his", "to", "ri", "cal"], 1, "/hɪˈstɒrɪkəl/", "historique", "Suffixe -ical : his-TO-ri-cal."),
  stress(5, ["me", "cha", "ni", "cal"], 1, "/məˈkænɪkəl/", "mécanique", "Suffixe -ical : me-CHA-ni-cal."),
  stress(5, ["a", "bi", "li", "ty"], 1, "/əˈbɪləti/", "capacité", "Suffixe -ity : a-BI-li-ty."),
  stress(5, ["com", "mu", "ni", "ty"], 1, "/kəˈmjuːnəti/", "communauté", "Suffixe -ity : com-MU-ni-ty."),
  stress(5, ["se", "cu", "ri", "ty"], 1, "/sɪˈkjʊərəti/", "sécurité", "Suffixe -ity : se-CU-ri-ty."),
  stress(5, ["ma", "jo", "ri", "ty"], 1, "/məˈdʒɒrəti/", "majorité", "Suffixe -ity : ma-JO-ri-ty."),
  stress(5, ["mi", "no", "ri", "ty"], 1, "/maɪˈnɒrəti/", "minorité", "Suffixe -ity : mi-NO-ri-ty."),
  stress(5, ["e", "mer", "gen", "cy"], 1, "/ɪˈmɜːrdʒənsi/", "urgence", "Accent sur MER : e-MER-gen-cy."),
  stress(5, ["co", "in", "ci", "dence"], 1, "/koʊˈɪnsɪdəns/", "coïncidence", "Accent sur IN : co-IN-ci-dence."),
  stress(5, ["po", "pu", "la", "tion"], 2, "/ˌpɒpjuˈleɪʃən/", "population", "Suffixe -tion : po-pu-LA-tion."),
  stress(5, ["ge", "ne", "ra", "tion"], 2, "/ˌdʒenəˈreɪʃən/", "génération", "Suffixe -tion : ge-ne-RA-tion."),
  stress(5, ["des", "ti", "na", "tion"], 2, "/ˌdestɪˈneɪʃən/", "destination", "Suffixe -tion : des-ti-NA-tion."),
  stress(5, ["re", "pu", "ta", "tion"], 2, "/ˌrepjuˈteɪʃən/", "réputation", "Suffixe -tion : re-pu-TA-tion."),
  stress(5, ["com", "pe", "ti", "tion"], 2, "/ˌkɒmpəˈtɪʃən/", "compétition", "Suffixe -tion : com-pe-TI-tion."),
  stress(5, ["po", "li", "ti", "cian"], 2, "/ˌpɒlɪˈtɪʃən/", "politicien", "Suffixe -cian : po-li-TI-cian."),

  // --- TIER 6 (34 words: B2/C1 Master Traps) ---
  stress(6, ["cer", "ti", "fi", "cate"], 1, "/sərˈtɪfɪkət/", "certificat", "Piège expert : cer-TI-fi-cate."),
  stress(6, ["a", "po", "lo", "gize"], 1, "/əˈpɒlədʒaɪz/", "s'excuser", "Accent sur PO : a-PO-lo-gize."),
  stress(6, ["par", "ti", "cu", "lar"], 1, "/pərˈtɪkjələr/", "particulier", "Accent sur TI : par-TI-cu-lar."),
  stress(6, ["sig", "ni", "fi", "cant"], 1, "/sɪɡˈnɪfɪkənt/", "significatif", "Accent sur NI : sig-NI-fi-cant."),
  stress(6, ["mag", "ni", "fi", "cent"], 1, "/mæɡˈnɪfɪsənt/", "magnifique", "Accent sur NI : mag-NI-fi-cent."),
  stress(6, ["ri", "di", "cu", "lous"], 1, "/rɪˈdɪkjələs/", "ridicule", "Accent sur DI : ri-DI-cu-lous."),
  stress(6, ["my", "ste", "ri", "ous"], 1, "/mɪˈstɪəriəs/", "mystérieux", "Suffixe -ious : my-STE-ri-ous."),
  stress(6, ["in", "du", "stri", "al"], 1, "/ɪnˈdʌstriəl/", "industriel", "Accent sur DU : in-DU-stri-al."),
  stress(6, ["ma", "te", "ri", "al"], 1, "/məˈtɪəriəl/", "matériau", "Accent sur TE : ma-TE-ri-al."),
  stress(6, ["o", "ri", "gi", "nal"], 1, "/əˈrɪdʒənəl/", "original", "Accent sur RI : o-RI-gi-nal."),
  stress(6, ["au", "tho", "ri", "ty"], 1, "/ɔːˈθɒrəti/", "autorité", "Suffixe -ity : au-THO-ri-ty."),
  stress(6, ["re", "a", "li", "ty"], 1, "/riˈæləti/", "réalité", "Suffixe -ity : re-A-li-ty."),
  stress(6, ["so", "ci", "e", "ty"], 1, "/səˈsaɪəti/", "société", "Suffixe -ety : so-CI-e-ty."),
  stress(6, ["va", "ri", "e", "ty"], 1, "/vəˈraɪəti/", "variété", "Suffixe -ety : va-RI-e-ty."),
  stress(6, ["an", "xi", "e", "ty"], 1, "/æŋˈzaɪəti/", "anxiété", "Suffixe -ety : an-XI-e-ty."),
  stress(6, ["ca", "pa", "ci", "ty"], 1, "/kəˈpæsəti/", "capacité", "Suffixe -ity : ca-PA-ci-ty."),
  stress(6, ["i", "den", "ti", "ty"], 1, "/aɪˈdentəti/", "identité", "Suffixe -ity : i-DEN-ti-ty."),
  stress(6, ["e", "qua", "li", "ty"], 1, "/ɪˈkwɒləti/", "égalité", "Suffixe -ity : e-QUA-li-ty."),
  stress(6, ["cha", "ri", "ta", "ble"], 0, "/ˈtʃærɪtəbəl/", "charitable", "Accent conservé au début : CHA-ri-ta-ble."),
  stress(6, ["for", "tu", "nate", "ly"], 0, "/ˈfɔːrtʃənətli/", "heureusement", "-ly ne déplace pas l'accent : FOR-tu-nate-ly."),
  stress(6, ["ac", "cu", "rate", "ly"], 0, "/ˈækjərətli/", "précisément", "-ly garde l'accent au début : AC-cu-rate-ly."),
  stress(6, ["ne", "ces", "sa", "ry"], 0, "/ˈnesəseri/", "nécessaire", "Accent principal au début : NE-ces-sa-ry."),
  stress(6, ["or", "di", "na", "ry"], 0, "/ˈɔːrdəneri/", "ordinaire", "Accent principal au début : OR-di-na-ry."),
  stress(6, ["mi", "li", "ta", "ry"], 0, "/ˈmɪləteri/", "militaire", "Accent au début : MI-li-ta-ry."),
  stress(6, ["li", "te", "ra", "ture"], 0, "/ˈlɪtərətʃər/", "littérature", "Piège expert : LI-te-ra-ture."),
  stress(6, ["ar", "chi", "tec", "ture"], 0, "/ˈɑːrkɪtektʃər/", "architecture", "Piège expert : AR-chi-tec-ture."),
  stress(6, ["ag", "ri", "cul", "ture"], 0, "/ˈæɡrɪkʌltʃər/", "agriculture", "Piège expert : AG-ri-cul-ture."),
  stress(6, ["in", "de", "pen", "dent"], 2, "/ˌɪndɪˈpendənt/", "indépendant", "Accent sur la 3e syllabe : in-de-PEN-dent."),
  stress(6, ["sym", "pa", "the", "tic"], 2, "/ˌsɪmpəˈθetɪk/", "compatissant", "Suffixe -ic : sym-pa-THE-tic."),
  stress(6, ["sci", "en", "ti", "fic"], 2, "/ˌsaɪənˈtɪfɪk/", "scientifique", "Suffixe -ic : sci-en-TI-fic."),
  stress(6, ["e", "co", "no", "mic"], 2, "/ˌiːkəˈnɒmɪk/", "économique", "Suffixe -ic : e-co-NO-mic."),
  stress(6, ["de", "mo", "cra", "tic"], 2, "/ˌdeməˈkrætɪk/", "démocratique", "Suffixe -ic : de-mo-CRA-tic."),
  stress(6, ["di", "plo", "ma", "tic"], 2, "/ˌdɪpləˈmætɪk/", "diplomatique", "Suffixe -ic : di-plo-MA-tic."),
  stress(6, ["en", "er", "ge", "tic"], 2, "/ˌenərˈdʒetɪk/", "énergique", "Suffixe -ic : en-er-GE-tic."),
];

function silent(tier, word, silentIndex, candidates, ipa, fr, ruleFr) {
  const silentLetter = word[silentIndex].toLowerCase();
  return {
    id: `silent-${word.toLowerCase()}`,
    tier,
    cefr: TIER_TO_CEFR[tier] || "B1",
    word,
    silentIndex,
    silentLetter,
    candidates,
    ipa,
    fr,
    ruleFr,
  };
}

// ============================================================================
// 3. SILENT LETTER SNIPE : 120 Verified Silent-Letter Words
// ============================================================================const SILENT_WORDS = [
  // --- TIER 1 (20 words) ---
  silent(1, "knife", 0, ["k", "n", "i", "f"], "/naɪf/", "couteau", "Dans kn-, le k initial est muet."),
  silent(1, "knee", 0, ["k", "n", "e"], "/niː/", "genou", "Dans kn-, le k ne se prononce pas."),
  silent(1, "know", 0, ["k", "n", "o"], "/noʊ/", "savoir", "Le k devant n est muet."),
  silent(1, "write", 0, ["w", "r", "i", "t"], "/raɪt/", "écrire", "Dans wr-, le w initial est muet."),
  silent(1, "hour", 0, ["h", "o", "u", "r"], "/ˈaʊər/", "heure", "Le h initial de hour est muet."),
  silent(1, "island", 1, ["i", "s", "l", "d"], "/ˈaɪlənd/", "île", "Le s de island est muet."),
  silent(1, "school", 2, ["s", "c", "h", "l"], "/skuːl/", "école", "Dans sch = /sk/, le h est muet."),
  silent(1, "guitar", 1, ["g", "u", "t", "r"], "/ɡɪˈtɑːr/", "guitare", "Le u après g est muet."),
  silent(1, "castle", 3, ["c", "s", "t", "l"], "/ˈkɑːsəl/", "château", "Dans -stle, le t est muet."),
  silent(1, "listen", 3, ["l", "s", "t", "n"], "/ˈlɪsən/", "écouter", "Dans -sten, le t est muet."),
  silent(1, "Wednesday", 2, ["w", "d", "n", "s"], "/ˈwenzdeɪ/", "mercredi", "Le premier d de Wednesday est muet."),
  silent(1, "sandwich", 3, ["s", "n", "d", "w"], "/ˈsænwɪtʃ/", "sandwich", "Le d de sandwich s'efface à l'oral."),
  silent(1, "climb", 4, ["c", "l", "m", "b"], "/klaɪm/", "grimper", "Après m final (-mb), le b est muet."),
  silent(1, "answer", 3, ["a", "n", "s", "w"], "/ˈɑːnsər/", "réponse", "Le w de answer est muet."),
  silent(1, "walk", 2, ["w", "a", "l", "k"], "/wɔːk/", "marcher", "Dans -alk, le l est muet."),
  silent(1, "talk", 2, ["t", "a", "l", "k"], "/tɔːk/", "parler", "Dans -alk, le l est muet."),
  silent(1, "half", 2, ["h", "a", "l", "f"], "/hɑːf/", "moitié", "Dans -alf, le l est muet."),
  silent(1, "two", 1, ["t", "w", "o"], "/tuː/", "deux", "Dans two, le w est muet."),
  silent(1, "who", 0, ["w", "h", "o"], "/huː/", "qui", "Dans who, c'est le w qui est muet (/huː/)."),
  silent(1, "white", 1, ["w", "h", "i", "t"], "/waɪt/", "blanc", "En anglais standard, le h de wh- est muet."),

  // --- TIER 2 (20 words) ---
  silent(2, "knock", 0, ["k", "n", "o"], "/nɒk/", "frapper", "Dans kn-, le k est muet."),
  silent(2, "wrong", 0, ["w", "r", "o", "n"], "/rɒŋ/", "faux", "Dans wr-, le w est muet."),
  silent(2, "wrap", 0, ["w", "r", "a", "p"], "/ræp/", "emballer", "Dans wr-, le w est muet."),
  silent(2, "honest", 0, ["h", "n", "s", "t"], "/ˈɒnɪst/", "honnête", "Le h initial de honest est muet."),
  silent(2, "ghost", 1, ["g", "h", "s", "t"], "/ɡoʊst/", "fantôme", "Après g initial, le h est muet."),
  silent(2, "guess", 1, ["g", "u", "e", "s"], "/ɡes/", "deviner", "Le u après g est muet."),
  silent(2, "guide", 1, ["g", "u", "i", "d"], "/ɡaɪd/", "guide", "Le u après g est muet."),
  silent(2, "build", 1, ["b", "u", "i", "d"], "/bɪld/", "construire", "Le u de build est muet."),
  silent(2, "biscuit", 4, ["b", "s", "u", "t"], "/ˈbɪskɪt/", "biscuit", "Le u de biscuit est muet."),
  silent(2, "ballet", 5, ["b", "a", "l", "t"], "/ˈbæleɪ/", "ballet", "Emprunt français : le t final est muet."),
  silent(2, "comb", 3, ["c", "o", "m", "b"], "/koʊm/", "peigne", "Après m final, le b est muet."),
  silent(2, "thumb", 4, ["t", "u", "m", "b"], "/θʌm/", "pouce", "Après m final, le b est muet."),
  silent(2, "lamb", 3, ["l", "a", "m", "b"], "/læm/", "agneau", "Après m final, le b est muet."),
  silent(2, "cupboard", 2, ["c", "p", "b", "d"], "/ˈkʌbərd/", "placard", "Le p de cupboard est muet."),
  silent(2, "calm", 2, ["c", "a", "l", "m"], "/kɑːm/", "calme", "Dans -alm, le l est muet."),
  silent(2, "palm", 2, ["p", "a", "l", "m"], "/pɑːm/", "paume / palmier", "Dans -alm, le l est muet."),
  silent(2, "chalk", 3, ["c", "a", "l", "k"], "/tʃɔːk/", "craie", "Dans -alk, le l est muet."),
  silent(2, "autumn", 5, ["a", "t", "m", "n"], "/ˈɔːtəm/", "automne", "Après m final (-mn), le n est muet."),
  silent(2, "sign", 2, ["s", "i", "g", "n"], "/saɪn/", "signe / panneau", "Devant n final, le g est muet."),
  silent(2, "whole", 0, ["w", "h", "l"], "/hoʊl/", "entier", "Dans whole (/hoʊl/), le w est muet."),

  // --- TIER 3 (20 words) ---
  silent(3, "kneel", 0, ["k", "n", "e", "l"], "/niːl/", "s'agenouiller", "Dans kn-, le k est muet."),
  silent(3, "knit", 0, ["k", "n", "i", "t"], "/nɪt/", "tricoter", "Dans kn-, le k est muet."),
  silent(3, "wrist", 0, ["w", "r", "s", "t"], "/rɪst/", "poignet", "Dans wr-, le w est muet."),
  silent(3, "guest", 1, ["g", "u", "s", "t"], "/ɡest/", "invité", "Le u après g est muet."),
  silent(3, "guard", 1, ["g", "u", "a", "d"], "/ɡɑːrd/", "garde", "Le u après g est muet."),
  silent(3, "guilty", 1, ["g", "u", "l", "t"], "/ˈɡɪlti/", "coupable", "Le u après g est muet."),
  silent(3, "handsome", 3, ["h", "n", "d", "m"], "/ˈhænsəm/", "beau / élégant", "Le d de handsome est muet."),
  silent(3, "bridge", 3, ["b", "r", "d", "g"], "/brɪdʒ/", "pont", "Devant ge (/dʒ/), la lettre d fusionne/s'efface."),
  silent(3, "badge", 2, ["b", "a", "d", "g"], "/bædʒ/", "badge", "Dans -dge, le d ne se prononce pas séparément."),
  silent(3, "edge", 1, ["e", "d", "g"], "/edʒ/", "bord", "Dans -dge, le d est muet devant g."),
  silent(3, "sword", 1, ["s", "w", "o", "d"], "/sɔːrd/", "épée", "Le w de sword est muet."),
  silent(3, "salmon", 2, ["s", "l", "m", "n"], "/ˈsæmən/", "saumon", "Le l de salmon est muet."),
  silent(3, "calf", 2, ["c", "a", "l", "f"], "/kɑːf/", "veau / mollet", "Dans -alf, le l est muet."),
  silent(3, "could", 3, ["c", "o", "l", "d"], "/kʊd/", "pourrait", "Le l de could est muet."),
  silent(3, "should", 4, ["s", "o", "l", "d"], "/ʃʊd/", "devrait", "Le l de should est muet."),
  silent(3, "would", 3, ["w", "o", "l", "d"], "/wʊd/", "conditionnel", "Le l de would est muet."),
  silent(3, "scene", 1, ["s", "c", "e", "n"], "/siːn/", "scène", "Après s devant e/i, le c est muet."),
  silent(3, "science", 1, ["s", "c", "i", "n"], "/ˈsaɪəns/", "science", "Après s devant i, le c est muet."),
  silent(3, "stomach", 6, ["s", "t", "m", "h"], "/ˈstʌmək/", "estomac", "Dans ch = /k/, le h est muet."),
  silent(3, "echo", 2, ["e", "c", "h", "o"], "/ˈekoʊ/", "écho", "Dans ch = /k/, le h est muet."),

  // --- TIER 4 (20 words) ---
  silent(4, "knot", 0, ["k", "n", "o", "t"], "/nɒt/", "nœud", "Dans kn-, le k est muet."),
  silent(4, "knob", 0, ["k", "n", "o", "b"], "/nɒb/", "poignée ronde", "Dans kn-, le k est muet."),
  silent(4, "gnome", 0, ["g", "n", "o", "m"], "/noʊm/", "lutin / gnome", "Dans gn-, le g initial est muet."),
  silent(4, "rhythm", 1, ["r", "h", "y", "m"], "/ˈrɪðəm/", "rythme", "Dans rh-, le h est muet."),
  silent(4, "rhyme", 1, ["r", "h", "y", "m"], "/raɪm/", "rime", "Dans rh-, le h est muet."),
  silent(4, "whistle", 4, ["w", "s", "t", "l"], "/ˈwɪsəl/", "sifflet", "Dans -stle, le t est muet."),
  silent(4, "fasten", 3, ["f", "s", "t", "n"], "/ˈfɑːsən/", "attacher", "Dans -sten, le t est muet."),
  silent(4, "soften", 3, ["s", "f", "t", "n"], "/ˈsɒfən/", "adoucir", "Dans soften, le t est muet."),
  silent(4, "debt", 2, ["d", "e", "b", "t"], "/det/", "dette", "Devant t, le b de debt est muet."),
  silent(4, "doubt", 3, ["d", "o", "b", "t"], "/daʊt/", "doute", "Devant t, le b de doubt est muet."),
  silent(4, "crumb", 4, ["c", "r", "m", "b"], "/krʌm/", "miette", "Après m final, le b est muet."),
  silent(4, "numb", 3, ["n", "u", "m", "b"], "/nʌm/", "engourdi", "Après m final, le b est muet."),
  silent(4, "plumber", 4, ["p", "l", "m", "b"], "/ˈplʌmər/", "plombier", "Même avec -er, le b après m reste muet."),
  silent(4, "receipt", 5, ["r", "c", "p", "t"], "/rɪˈsiːt/", "reçu", "Le p de receipt est muet."),
  silent(4, "column", 5, ["c", "l", "m", "n"], "/ˈkɒləm/", "colonne", "Après m final (-mn), le n est muet."),
  silent(4, "muscle", 3, ["m", "s", "c", "l"], "/ˈmʌsəl/", "muscle", "Le c de muscle est muet."),
  silent(4, "design", 4, ["d", "s", "g", "n"], "/dɪˈzaɪn/", "concevoir / design", "Devant n final, le g est muet."),
  silent(4, "foreign", 5, ["f", "r", "g", "n"], "/ˈfɒrən/", "étranger", "Devant n final, le g est muet."),
  silent(4, "yolk", 2, ["y", "o", "l", "k"], "/joʊk/", "jaune d'œuf", "Dans -olk, le l est muet."),
  silent(4, "folk", 2, ["f", "o", "l", "k"], "/foʊk/", "gens / folk", "Dans -olk, le l est muet."),

  // --- TIER 5 (20 words) ---
  silent(5, "knuckle", 0, ["k", "n", "u", "l"], "/ˈnʌkəl/", "phalange", "Dans kn-, le k est muet."),
  silent(5, "knead", 0, ["k", "n", "e", "d"], "/niːd/", "pétrir", "Dans kn-, le k est muet."),
  silent(5, "wreck", 0, ["w", "r", "e", "k"], "/rek/", "épave", "Dans wr-, le w est muet."),
  silent(5, "wrinkle", 0, ["w", "r", "n", "k"], "/ˈrɪŋkəl/", "ride / pli", "Dans wr-, le w est muet."),
  silent(5, "wrestle", 0, ["w", "r", "s", "l"], "/ˈresəl/", "lutter", "Le w initial est muet."),
  silent(5, "heir", 0, ["h", "e", "i", "r"], "/eər/", "héritier", "Le h initial de heir est muet."),
  silent(5, "honour", 0, ["h", "n", "u", "r"], "/ˈɒnər/", "honneur", "Le h initial de honour est muet."),
  silent(5, "vehicle", 2, ["v", "e", "h", "c"], "/ˈviːɪkəl/", "véhicule", "Le h interne de vehicle est muet."),
  silent(5, "exhaust", 2, ["e", "x", "h", "t"], "/ɪɡˈzɔːst/", "épuiser / échappement", "Le h de exhaust est muet."),
  silent(5, "anchor", 3, ["a", "n", "h", "r"], "/ˈæŋkər/", "ancre", "Dans ch = /k/, le h est muet."),
  silent(5, "mechanic", 3, ["m", "e", "h", "n"], "/məˈkænɪk/", "mécanicien", "Dans ch = /k/, le h est muet."),
  silent(5, "chemist", 1, ["c", "h", "m", "t"], "/ˈkemɪst/", "pharmacien / chimiste", "Dans ch = /k/, le h est muet."),
  silent(5, "aisle", 2, ["a", "i", "s", "l"], "/aɪl/", "allée", "Le s de aisle est muet."),
  silent(5, "debris", 5, ["d", "b", "r", "s"], "/dəˈbriː/", "débris", "Le s final de debris est muet."),
  silent(5, "circuit", 4, ["c", "r", "u", "t"], "/ˈsɜːrkɪt/", "circuit", "Le u de circuit est muet."),
  silent(5, "disguise", 4, ["d", "g", "u", "s"], "/dɪsˈɡaɪz/", "déguisement", "Le u après g est muet."),
  silent(5, "tongue", 4, ["t", "n", "g", "u"], "/tʌŋ/", "langue (organe)", "Dans -gue final, le u est muet."),
  silent(5, "scent", 1, ["s", "c", "n", "t"], "/sent/", "parfum / odeur", "Après s devant e, le c est muet."),
  silent(5, "campaign", 6, ["c", "m", "p", "g"], "/kæmˈpeɪn/", "campagne", "Devant n final, le g est muet."),
  silent(5, "almond", 1, ["a", "l", "m", "d"], "/ˈɑːmənd/", "amande", "Le l de almond est muet."),

  // --- TIER 6 (20 words) ---
  silent(6, "psychology", 0, ["p", "s", "y", "l"], "/saɪˈkɒlədʒi/", "psychologie", "Dans ps-, le p initial est muet."),
  silent(6, "pneumonia", 0, ["p", "n", "m", "a"], "/nuːˈmoʊniə/", "pneumonie", "Dans pn-, le p initial est muet."),
  silent(6, "gnat", 0, ["g", "n", "a", "t"], "/næt/", "moucheron", "Dans gn-, le g initial est muet."),
  silent(6, "wreath", 0, ["w", "r", "e", "t"], "/riːθ/", "couronne de fleurs", "Dans wr-, le w initial est muet."),
  silent(6, "wrench", 0, ["w", "r", "e", "n"], "/rentʃ/", "clé à molette", "Dans wr-, le w initial est muet."),
  silent(6, "chaos", 1, ["c", "h", "a", "s"], "/ˈkeɪɒs/", "chaos", "Dans ch = /k/, le h est muet."),
  silent(6, "orchestra", 3, ["o", "r", "h", "s"], "/ˈɔːrkɪstrə/", "orchestre", "Dans ch = /k/, le h est muet."),
  silent(6, "architect", 3, ["a", "r", "h", "t"], "/ˈɑːrkɪtekt/", "architecte", "Dans ch = /k/, le h est muet."),
  silent(6, "shepherd", 4, ["s", "p", "h", "d"], "/ˈʃepərd/", "berger", "Le second h de shepherd est muet."),
  silent(6, "subtle", 2, ["s", "b", "t", "l"], "/ˈsʌtəl/", "subtil", "Le b de subtle est muet."),
  silent(6, "tomb", 3, ["t", "o", "m", "b"], "/tuːm/", "tombeau", "Après m final, le b est muet."),
  silent(6, "limb", 3, ["l", "i", "m", "b"], "/lɪm/", "membre / branche", "Après m final, le b est muet."),
  silent(6, "solemn", 5, ["s", "l", "m", "n"], "/ˈsɒləm/", "solennel", "Après m final (-mn), le n est muet."),
  silent(6, "hymn", 3, ["h", "y", "m", "n"], "/hɪm/", "hymne", "Après m final (-mn), le n est muet."),
  silent(6, "condemn", 6, ["c", "d", "m", "n"], "/kənˈdem/", "condamner", "Après m final (-mn), le n est muet."),
  silent(6, "mortgage", 3, ["m", "r", "t", "g"], "/ˈmɔːrɡɪdʒ/", "hypothèque / prêt", "Le t de mortgage est totalement muet."),
  silent(6, "gourmet", 6, ["g", "r", "m", "t"], "/ˈɡʊərmeɪ/", "gourmet", "Le t final de gourmet est muet."),
  silent(6, "debut", 4, ["d", "e", "b", "t"], "/ˈdeɪbjuː/", "débuts (scène)", "Le t final de debut est muet."),
  silent(6, "raspberry", 3, ["r", "s", "p", "b"], "/ˈræzberi/", "framboise", "Le p de raspberry est muet."),
  silent(6, "champagne", 6, ["c", "m", "p", "g"], "/ʃæmˈpeɪn/", "champagne", "Le g devant ne est muet."),
];

function pair(tier, categoryFr, leftWord, leftIpa, leftFr, rightWord, rightIpa, rightFr, contrastFr) {
  return {
    id: `mp-${leftWord.toLowerCase()}-${rightWord.toLowerCase()}`,
    tier,
    cefr: TIER_TO_CEFR[tier] || "B1",
    categoryFr,
    contrastFr,
    left: { word: leftWord, ipa: leftIpa, fr: leftFr },
    right: { word: rightWord, ipa: rightIpa, fr: rightFr },
  };
}

// ============================================================================
// 4. MINIMAL PAIRS CLASH : 105 Contrastive Couples (210 Target Words)
// ============================================================================const MINIMAL_PAIRS = [
  // --- TIER 1 (18 pairs) ---
  pair(1, "Voyelle /ɪ/ vs /iː/", "ship", "/ʃɪp/", "navire", "sheep", "/ʃiːp/", "mouton", "Bref /ɪ/ vs long /iː/"),
  pair(1, "Voyelle /ɪ/ vs /iː/", "live", "/lɪv/", "vivre", "leave", "/liːv/", "partir", "Bref /ɪ/ vs long /iː/"),
  pair(1, "Voyelle /ɪ/ vs /iː/", "sit", "/sɪt/", "s'asseoir", "seat", "/siːt/", "siège", "Bref /ɪ/ vs long /iː/"),
  pair(1, "Voyelle /ɪ/ vs /iː/", "fit", "/fɪt/", "en forme", "feet", "/fiːt/", "pieds", "Bref /ɪ/ vs long /iː/"),
  pair(1, "Voyelle /e/ vs /æ/", "bed", "/bed/", "lit", "bad", "/bæd/", "mauvais", "/e/ fermé vs /æ/ ouvert"),
  pair(1, "Voyelle /e/ vs /æ/", "pen", "/pen/", "stylo", "pan", "/pæn/", "poêle", "/e/ fermé vs /æ/ ouvert"),
  pair(1, "Voyelle /e/ vs /æ/", "men", "/men/", "hommes", "man", "/mæn/", "homme", "/e/ fermé vs /æ/ ouvert"),
  pair(1, "Voyelle /æ/ vs /ʌ/", "cat", "/kæt/", "chat", "cut", "/kʌt/", "couper", "/æ/ ouvert vs /ʌ/ central"),
  pair(1, "Voyelle /æ/ vs /ʌ/", "cap", "/kæp/", "casquette", "cup", "/kʌp/", "tasse", "/æ/ ouvert vs /ʌ/ central"),
  pair(1, "Voyelle /æ/ vs /ɑː/", "hat", "/hæt/", "chapeau", "heart", "/hɑːrt/", "cœur", "Bref /æ/ vs long /ɑːr/"),
  pair(1, "Le H aspiré /h/", "angry", "/ˈæŋɡri/", "en colère", "hungry", "/ˈhʌŋɡri/", "affamé", "Sans H vs H aspiré /h/"),
  pair(1, "Le H aspiré /h/", "eat", "/iːt/", "manger", "heat", "/hiːt/", "chauffer", "Sans H vs H aspiré /h/"),
  pair(1, "Le H aspiré /h/", "ear", "/ɪər/", "oreille", "hear", "/hɪər/", "entendre", "Sans H vs H aspiré /h/"),
  pair(1, "Le H aspiré /h/", "air", "/eər/", "air", "hair", "/heər/", "cheveux", "Sans H vs H aspiré /h/"),
  pair(1, "Le TH /θ/ vs /t/", "three", "/θriː/", "trois", "tree", "/triː/", "arbre", "Souffle /θ/ vs /t/"),
  pair(1, "Voyelle /ɔː/ vs /ɜːr/", "walk", "/wɔːk/", "marcher", "work", "/wɜːrk/", "travailler", "/ɔː/ arrondi vs /ɜːr/"),
  pair(1, "Consonnes /ʃ/ vs /tʃ/", "wash", "/wɒʃ/", "laver", "watch", "/wɒtʃ/", "regarder", "Doux /ʃ/ vs claqué /tʃ/"),
  pair(1, "Consonnes /r/ vs /l/", "right", "/raɪt/", "droite", "light", "/laɪt/", "lumière", "R anglais vs L"),

  // --- TIER 2 (18 pairs) ---
  pair(2, "Voyelle /ɪ/ vs /iː/", "bit", "/bɪt/", "un peu", "beat", "/biːt/", "battre", "Bref /ɪ/ vs long /iː/"),
  pair(2, "Voyelle /ɪ/ vs /iː/", "chip", "/tʃɪp/", "frite / puce", "cheap", "/tʃiːp/", "pas cher", "Bref /ɪ/ vs long /iː/"),
  pair(2, "Voyelle /ɪ/ vs /iː/", "slip", "/slɪp/", "glisser", "sleep", "/sliːp/", "dormir", "Bref /ɪ/ vs long /iː/"),
  pair(2, "Voyelle /ɪ/ vs /iː/", "fill", "/fɪl/", "remplir", "feel", "/fiːl/", "ressentir", "Bref /ɪ/ vs long /iː/"),
  pair(2, "Voyelle /ɪ/ vs /iː/", "bin", "/bɪn/", "poubelle", "bean", "/biːn/", "haricot", "Bref /ɪ/ vs long /iː/"),
  pair(2, "Voyelle /ʊ/ vs /uː/", "pull", "/pʊl/", "tirer", "pool", "/puːl/", "piscine", "Court /ʊ/ vs tendu /uː/"),
  pair(2, "Voyelle /e/ vs /æ/", "set", "/set/", "poser", "sat", "/sæt/", "assis", "/e/ fermé vs /æ/ ouvert"),
  pair(2, "Voyelle /e/ vs /æ/", "send", "/send/", "envoyer", "sand", "/sænd/", "sable", "/e/ fermé vs /æ/ ouvert"),
  pair(2, "Voyelle /e/ vs /æ/", "ten", "/ten/", "dix", "tan", "/tæn/", "bronzage", "/e/ fermé vs /æ/ ouvert"),
  pair(2, "Voyelle /æ/ vs /ʌ/", "bag", "/bæɡ/", "sac", "bug", "/bʌɡ/", "insecte", "/æ/ ouvert vs /ʌ/ central"),
  pair(2, "Voyelle /æ/ vs /ʌ/", "fan", "/fæn/", "ventilateur", "fun", "/fʌn/", "plaisir", "/æ/ ouvert vs /ʌ/ central"),
  pair(2, "Le H aspiré /h/", "at", "/æt/", "à / chez", "hat", "/hæt/", "chapeau", "Sans H vs H aspiré /h/"),
  pair(2, "Le H aspiré /h/", "old", "/oʊld/", "vieux", "hold", "/hoʊld/", "tenir", "Sans H vs H aspiré /h/"),
  pair(2, "Le TH /ð/ vs /d/", "they", "/ðeɪ/", "ils / elles", "day", "/deɪ/", "jour", "TH voisé /ð/ vs /d/"),
  pair(2, "Consonnes /ʃ/ vs /tʃ/", "share", "/ʃeər/", "partager", "chair", "/tʃeər/", "chaise", "Doux /ʃ/ vs claqué /tʃ/"),
  pair(2, "Consonnes /ʃ/ vs /tʃ/", "shoes", "/ʃuːz/", "chaussures", "choose", "/tʃuːz/", "choisir", "Doux /ʃ/ vs claqué /tʃ/"),
  pair(2, "Consonnes /b/ vs /p/", "beach", "/biːtʃ/", "plage", "peach", "/piːtʃ/", "pêche", "Voisé /b/ vs sourd /p/"),
  pair(2, "Consonnes /l/ vs /r/", "glass", "/ɡlɑːs/", "verre", "grass", "/ɡrɑːs/", "herbe", "L latéral vs R anglais"),

  // --- TIER 3 (18 pairs) ---
  pair(3, "Voyelle /ɪ/ vs /iː/", "hit", "/hɪt/", "frapper", "heat", "/hiːt/", "chaleur", "Bref /ɪ/ vs long /iː/"),
  pair(3, "Voyelle /ɪ/ vs /iː/", "dip", "/dɪp/", "tremper", "deep", "/diːp/", "profond", "Bref /ɪ/ vs long /iː/"),
  pair(3, "Voyelle /ɪ/ vs /iː/", "list", "/lɪst/", "liste", "least", "/liːst/", "le moins", "Bref /ɪ/ vs long /iː/"),
  pair(3, "Voyelle /ɪ/ vs /iː/", "mill", "/mɪl/", "moulin", "meal", "/miːl/", "repas", "Bref /ɪ/ vs long /iː/"),
  pair(3, "Voyelle /e/ vs /ɪ/", "desk", "/desk/", "bureau", "disk", "/dɪsk/", "disque", "/e/ ouvert vs /ɪ/ haut"),
  pair(3, "Voyelle /e/ vs /ɪ/", "bell", "/bel/", "cloche", "bill", "/bɪl/", "addition", "/e/ ouvert vs /ɪ/ haut"),
  pair(3, "Voyelle /e/ vs /æ/", "head", "/hed/", "tête", "had", "/hæd/", "avait", "/e/ fermé vs /æ/ ouvert"),
  pair(3, "Voyelle /æ/ vs /ʌ/", "mad", "/mæd/", "fou / furieux", "mud", "/mʌd/", "boue", "/æ/ ouvert vs /ʌ/ central"),
  pair(3, "Voyelle /æ/ vs /ʌ/", "ran", "/ræn/", "a couru", "run", "/rʌn/", "courir", "/æ/ ouvert vs /ʌ/ central"),
  pair(3, "Le H aspiré /h/", "ill", "/ɪl/", "malade", "hill", "/hɪl/", "colline", "Sans H vs H aspiré /h/"),
  pair(3, "Le H aspiré /h/", "eye", "/aɪ/", "œil", "high", "/haɪ/", "haut", "Sans H vs H aspiré /h/"),
  pair(3, "Le H aspiré /h/", "arm", "/ɑːrm/", "bras", "harm", "/hɑːrm/", "mal / nuire", "Sans H vs H aspiré /h/"),
  pair(3, "Le TH /θ/ vs /s/", "think", "/θɪŋk/", "penser", "sink", "/sɪŋk/", "évier", "Souffle /θ/ vs /s/"),
  pair(3, "Le TH /θ/ vs /t/", "thank", "/θæŋk/", "remercier", "tank", "/tæŋk/", "réservoir", "Souffle /θ/ vs /t/"),
  pair(3, "Consonnes /ʃ/ vs /tʃ/", "sheep", "/ʃiːp/", "mouton", "cheap", "/tʃiːp/", "bon marché", "Doux /ʃ/ vs claqué /tʃ/"),
  pair(3, "Consonnes /b/ vs /p/", "bear", "/beər/", "ours", "pear", "/peər/", "poire", "Voisé /b/ vs sourd /p/"),
  pair(3, "Consonnes /b/ vs /p/", "back", "/bæk/", "dos", "pack", "/pæk/", "sac / paquet", "Voisé /b/ vs sourd /p/"),
  pair(3, "Consonnes /l/ vs /r/", "play", "/pleɪ/", "jouer", "pray", "/preɪ/", "prier", "L latéral vs R anglais"),

  // --- TIER 4 (17 pairs) ---
  pair(4, "Voyelle /ɪ/ vs /iː/", "rich", "/rɪtʃ/", "riche", "reach", "/riːtʃ/", "atteindre", "Bref /ɪ/ vs long /iː/"),
  pair(4, "Voyelle /ɪ/ vs /iː/", "pick", "/pɪk/", "choisir", "peek", "/piːk/", "jeter un œil", "Bref /ɪ/ vs long /iː/"),
  pair(4, "Voyelle /ʊ/ vs /uː/", "full", "/fʊl/", "plein", "fool", "/fuːl/", "idiot / duper", "Court /ʊ/ vs tendu /uː/"),
  pair(4, "Voyelle /ʌ/ vs /ʊ/", "luck", "/lʌk/", "chance", "look", "/lʊk/", "regarder", "Central /ʌ/ vs arrondi /ʊ/"),
  pair(4, "Voyelle /e/ vs /eɪ/", "wet", "/wet/", "mouillé", "wait", "/weɪt/", "attendre", "Simple /e/ vs diphtongue /eɪ/"),
  pair(4, "Voyelle /e/ vs /eɪ/", "pepper", "/ˈpepər/", "poivre", "paper", "/ˈpeɪpər/", "papier", "Simple /e/ vs diphtongue /eɪ/"),
  pair(4, "Voyelle /e/ vs /eɪ/", "test", "/test/", "test", "taste", "/teɪst/", "goût", "Simple /e/ vs diphtongue /eɪ/"),
  pair(4, "Voyelle /oʊ/ vs /ɔː/", "coat", "/koʊt/", "manteau", "caught", "/kɔːt/", "attrapé", "Diphtongue /oʊ/ vs /ɔː/"),
  pair(4, "Voyelle /oʊ/ vs /ɔː/", "boat", "/boʊt/", "bateau", "bought", "/bɔːt/", "acheté", "Diphtongue /oʊ/ vs /ɔː/"),
  pair(4, "Le TH /θ/ vs /t/", "thin", "/θɪn/", "mince", "tin", "/tɪn/", "boîte métal", "Souffle /θ/ vs /t/"),
  pair(4, "Le TH /θ/ vs /s/", "mouth", "/maʊθ/", "bouche", "mouse", "/maʊs/", "souris", "Finale /θ/ vs /s/"),
  pair(4, "Consonnes /ʃ/ vs /s/", "sheet", "/ʃiːt/", "feuille / drap", "seat", "/siːt/", "siège", "Chuintante /ʃ/ vs /s/"),
  pair(4, "Consonnes /ʃ/ vs /s/", "save", "/seɪv/", "sauver", "shave", "/ʃeɪv/", "se raser", "Sifflante /s/ vs /ʃ/"),
  pair(4, "Consonnes /v/ vs /w/", "vest", "/vest/", "gilet", "west", "/west/", "ouest", "Lèvre-dents /v/ vs /w/"),
  pair(4, "Consonnes /v/ vs /w/", "vine", "/vaɪn/", "vigne", "wine", "/waɪn/", "vin", "Lèvre-dents /v/ vs /w/"),
  pair(4, "Consonnes /v/ vs /b/", "very", "/ˈveri/", "très", "berry", "/ˈberi/", "baie", "Fricative /v/ vs /b/"),
  pair(4, "Consonnes /l/ vs /r/", "read", "/riːd/", "lire", "lead", "/liːd/", "mener", "R anglais vs L"),

  // --- TIER 5 (17 pairs) ---
  pair(5, "Voyelle /ɪ/ vs /iː/", "grin", "/ɡrɪn/", "sourire large", "green", "/ɡriːn/", "vert", "Bref /ɪ/ vs long /iː/"),
  pair(5, "Voyelle /ɪ/ vs /iː/", "still", "/stɪl/", "immobile", "steal", "/stiːl/", "voler / dérober", "Bref /ɪ/ vs long /iː/"),
  pair(5, "Voyelle /æ/ vs /e/", "flash", "/flæʃ/", "éclair", "flesh", "/fleʃ/", "chair", "/æ/ ouvert vs /e/ fermé"),
  pair(5, "Voyelle /æ/ vs /e/", "band", "/bænd/", "groupe", "bend", "/bend/", "plier", "/æ/ ouvert vs /e/ fermé"),
  pair(5, "Voyelle /æ/ vs /ʌ/", "ankle", "/ˈæŋkəl/", "cheville", "uncle", "/ˈʌŋkəl/", "oncle", "/æ/ ouvert vs /ʌ/ central"),
  pair(5, "Voyelle /ɑːr/ vs /ɜːr/", "far", "/fɑːr/", "loin", "fur", "/fɜːr/", "fourrure", "/ɑːr/ ouvert vs /ɜːr/"),
  pair(5, "Voyelle /ɔːr/ vs /ɜːr/", "warm", "/wɔːrm/", "tiède / chaud", "worm", "/wɜːrm/", "ver", "/ɔːr/ arrondi vs /ɜːr/"),
  pair(5, "Voyelle /ɔːr/ vs /ɜːr/", "born", "/bɔːrn/", "né", "burn", "/bɜːrn/", "brûler", "/ɔːr/ arrondi vs /ɜːr/"),
  pair(5, "Voyelle /ɔː/ vs /oʊ/", "law", "/lɔː/", "loi", "low", "/loʊ/", "bas", "/ɔː/ ouvert vs /oʊ/"),
  pair(5, "Voyelle /ɔː/ vs /oʊ/", "hall", "/hɔːl/", "couloir / salle", "hole", "/hoʊl/", "trou", "/ɔː/ ouvert vs /oʊ/"),
  pair(5, "Le TH /θ/ vs /t/", "bath", "/bɑːθ/", "bain", "bat", "/bæt/", "chauve-souris", "Finale /θ/ vs /t/"),
  pair(5, "Le TH /θ/ vs /f/", "three", "/θriː/", "trois", "free", "/friː/", "libre / gratuit", "Langue /θ/ vs lèvre /f/"),
  pair(5, "Consonnes /ʃ/ vs /tʃ/", "cash", "/kæʃ/", "espèces", "catch", "/kætʃ/", "attraper", "Doux /ʃ/ vs claqué /tʃ/"),
  pair(5, "Consonnes /dʒ/ vs /j/", "jet", "/dʒet/", "avion à réaction", "yet", "/jet/", "pourtant / encore", "Claqué /dʒ/ vs doux /j/"),
  pair(5, "Consonnes /v/ vs /w/", "vet", "/vet/", "vétérinaire", "wet", "/wet/", "mouillé", "Lèvre-dents /v/ vs /w/"),
  pair(5, "Consonnes /r/ vs /l/", "crowd", "/kraʊd/", "foule", "cloud", "/klaʊd/", "nuage", "Groupe CR vs CL"),
  pair(5, "Consonnes /r/ vs /l/", "fright", "/fraɪt/", "frayeur", "flight", "/flaɪt/", "vol (avion)", "Groupe FR vs FL"),

  // --- TIER 6 (17 pairs) ---
  pair(6, "Voyelle /ɪ/ vs /iː/", "pitch", "/pɪtʃ/", "terrain / ton", "peach", "/piːtʃ/", "pêche", "Bref /ɪ/ vs long /iː/"),
  pair(6, "Voyelle /ʌ/ vs /ʊ/", "stud", "/stʌd/", "clou / goujon", "stood", "/stʊd/", "se tenait debout", "Central /ʌ/ vs /ʊ/"),
  pair(6, "Voyelle /ɔːr/ vs /ɜːr/", "torn", "/tɔːrn/", "déchiré", "turn", "/tɜːrn/", "tourner", "/ɔːr/ arrondi vs /ɜːr/"),
  pair(6, "Voyelle /eə/ vs /ɪə/", "dare", "/deər/", "oser", "deer", "/dɪər/", "cerf", "Ouvert /eər/ vs fermé /ɪər/"),
  pair(6, "Voyelle /eə/ vs /ɪə/", "fare", "/feər/", "tarif", "fear", "/fɪər/", "peur", "Ouvert /eər/ vs fermé /ɪər/"),
  pair(6, "Le TH /ð/ vs /d/", "then", "/ðen/", "ensuite", "den", "/den/", "tanière", "TH voisé /ð/ vs /d/"),
  pair(6, "Le TH /ð/ vs /d/", "breathe", "/briːð/", "respirer", "breed", "/briːd/", "élever / race", "Finale /ð/ vs /d/"),
  pair(6, "Le TH /θ/ vs /s/", "worth", "/wɜːrθ/", "valeur", "worse", "/wɜːrs/", "pire", "Finale /θ/ vs /s/"),
  pair(6, "Le TH /θ/ vs /t/", "thick", "/θɪk/", "épais", "tick", "/tɪk/", "tic / cocher", "Souffle /θ/ vs /t/"),
  pair(6, "Le TH /θ/ vs /f/", "thirst", "/θɜːrst/", "soif", "first", "/fɜːrst/", "premier", "Langue /θ/ vs lèvre /f/"),
  pair(6, "Consonnes /s/ vs /z/", "price", "/praɪs/", "prix", "prize", "/praɪz/", "récompense", "Sourd /s/ vs voisé /z/"),
  pair(6, "Consonnes /s/ vs /z/", "cease", "/siːs/", "cesser", "seize", "/siːz/", "saisir", "Sourd /s/ vs voisé /z/"),
  pair(6, "Consonnes /s/ vs /z/", "dose", "/doʊs/", "dose", "doze", "/doʊz/", "somnoler", "Sourd /s/ vs voisé /z/"),
  pair(6, "Consonnes /tʃ/ vs /dʒ/", "chin", "/tʃɪn/", "menton", "gin", "/dʒɪn/", "gin", "Sourd /tʃ/ vs voisé /dʒ/"),
  pair(6, "Consonnes /tʃ/ vs /dʒ/", "choke", "/tʃoʊk/", "s'étouffer", "joke", "/dʒoʊk/", "blague", "Sourd /tʃ/ vs voisé /dʒ/"),
  pair(6, "Consonnes /l/ vs /r/", "loyal", "/ˈlɔɪəl/", "loyal", "royal", "/ˈrɔɪəl/", "royal", "L latéral vs R anglais"),
  pair(6, "Consonnes /n/ vs /ŋ/", "thin", "/θɪn/", "mince", "thing", "/θɪŋ/", "chose", "Alvéolaire /n/ vs vélaire /ŋ/"),
];function clipIdForWord(word) {
  return String(word || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}function buildKokoroAudioManifest() {
  const seen = new Map();
  const addWord = (word, track, cefr, ipa, fr, stressInfo = null) => {
    const id = clipIdForWord(word);
    if (!id) return;
    if (!seen.has(id)) {
      seen.set(id, {
        id,
        text: word,
        cefr,
        ipa,
        french: fr,
        voiceProfile: "female_us",
        tracks: [track],
        ...(stressInfo ? { syllables: stressInfo.syllables, stressIndex: stressInfo.stressIndex } : {}),
        file: `public/essais/beat-and-speak/audio/${id}.mp3`,
        webUrl: `./audio/${id}.mp3`,
      });
    } else {
      const entry = seen.get(id);
      if (!entry.tracks.includes(track)) entry.tracks.push(track);
      if (stressInfo && entry.stressIndex === undefined) {
        entry.syllables = stressInfo.syllables;
        entry.stressIndex = stressInfo.stressIndex;
      }
    }
  };

  for (const item of ED_VERBS) addWord(item.past, "ed-beatbox", item.cefr, item.ipa, item.fr);
  for (const item of STRESS_WORDS) {
    addWord(item.word, "stress-tap", item.cefr, item.ipa, item.fr, {
      syllables: item.syllables,
      stressIndex: item.stressIndex,
    });
  }
  for (const item of SILENT_WORDS) addWord(item.word, "silent-snipe", item.cefr, item.ipa, item.fr);
  for (const p of MINIMAL_PAIRS) {
    addWord(p.left.word, "minimal-pairs", p.cefr, p.left.ipa, p.left.fr);
    addWord(p.right.word, "minimal-pairs", p.cefr, p.right.ipa, p.right.fr);
  }

  const clips = [...seen.values()].sort((a, b) => a.id.localeCompare(b.id));
  return {
    game: "beat-and-speak",
    title: "Beat & Speak V3 (Endless Survival)",
    accent: "american",
    kokoroCompatible: true,
    clipCount: clips.length,
    clips,
  };
}


/* === audio.mjs === */
/**
 * Royalty-Free Studio Music Player (1.0x Natural Tempo — ZERO Time-Stretching!),
 * Soft Voice-First Mixing + Live Music Volume Control, Hardware Clock,
 * Organic Ink-Power SFX & Breeze HD Voice Engine for Soundcaster.
 *
 * Four edited recordings, played at their original speed. Automatic mode draws
 * one track per run. Gameplay and the equalizer read the same selection.
 */
const MUTE_KEY = "eq-sound-muted";const DEFAULT_MUSIC_VOLUME = 52; // Balanced rhythm-game default (clearly audible + crisp voice headroom, ZERO pumping!)
const MAX_SONG_GAIN_AT_100 = 0.88;      // Full concert headroom when player pushes slider to 100%
const MEDIA_STALL_MS = 3500;const SONG_META = {
  "song-rock": { title: "Neon Riff", genre: "Rock", artist: "English Quest Studio", bpm: 135, bars: 48 },
  "song-electro": { title: "Pulse Arcade", genre: "Électro", artist: "English Quest Studio", bpm: 123, bars: 44 },
  "song-rap": { title: "Street Beat", genre: "Hip-hop", artist: "English Quest Studio", bpm: 94, bars: 36 },
  "song-funk": { title: "Groove Spark", genre: "Funk", artist: "English Quest Studio", bpm: 120, bars: 44 },
};
const SONG_IDS = Object.keys(SONG_META);const MUSIC_MODES = [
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
}function getMusicVolume() {
  return musicVolumePct;
}function setMusicVolume(pct) {
  const num = Number(pct);
  musicVolumePct = Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num))) : DEFAULT_MUSIC_VOLUME;
  if (activeSongEl) updateSongVolume();
  return musicVolumePct;
}function drawOpeningSong(previousId, random = Math.random) {
  const choices = SONG_IDS.filter((id) => id !== previousId);
  autoSongId = choices[Math.floor(random() * choices.length)];
  return autoSongId;
}function getSelectedSongId() {
  if (musicStyle === "minimal") return null;
  if (musicStyle === "auto") return autoSongId || drawOpeningSong(null);
  return `song-${musicStyle}`;
}function getActiveSongBpm() {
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
}function preloadSelectedSong() {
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
}function unlockAudio() {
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
}function isMuted() {
  return muted;
}function setMuted(next) {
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
}function getMusicStyle() {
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
}function setMusicStyle(style) {
  const previous = activeSongId;
  musicStyle = MUSIC_MODES.some((mode) => mode.id === style) ? style : "auto";
  if (clockState.active && previous !== getSelectedSongId()) switchSong(getSongTimeSec());
  return musicStyle;
}function startBeatClock() {
  stopBeatClock();
  clockState.active = true;
  switchSong(0);
}function pauseBeatClock() {
  if (!clockState.active || clockState.paused) return;
  clockState.position = getSongTimeSec();
  clockState.paused = true;
  ++playRequest;
  activeSongEl?.pause();
}function resumeBeatClock() {
  if (!clockState.active || !clockState.paused) return;
  clockState.paused = false;
  switchSong(clockState.position);
}function stopBeatClock() {
  ++playRequest;
  clockState.active = false;
  clockState.paused = false;
  activeSongEl?.pause();
  activeSongEl = null;
  activeSongId = null;
  setFallbackClock(0);
}function getSongTimeSec(nowMs = performance.now()) {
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
}function getEqBands(songTimeSec, bpm, combo, overdrive) {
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

const HARMONIC_LIFTS = [1.0, 1.0, 1.06, 1.122, 1.189, 1.26];function playSfx(kind, combo = 0) {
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
}function preloadWordAudio(word) {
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
}function getVoiceEngineStatus() {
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
}function stopWordSpeech() {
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
}function speakWord(word, { rate = 1.0, force = false } = {}) {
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


/* === engine.mjs === */
/**
 * Pure 60 FPS Relentless Survival & Ink-Power Engine V4 for Soundcaster (English Quest).
 *
 * Key upgrades from Pierre's playtest:
 * 1. Each resolved seal and time in play gradually increase board speed.
 *    Recordings play at their original tempo, including when a player misses a seal.
 * 2. Real Endgame Climax (never interminable):
 *    - Finite Hearts (no free passive healing loop).
 *    - From Palier 5+ ("Tempête de la Citadelle"), Hearts are LOCKED (zero healing) and runic seals
 *      compress from 4.0 beats down to 1.85 beats apart so runs always build to an electric climax!
 * 3. 100% English Quest Lore: Heroes cast Ink-Power Bolts across the 5 Worlds of the Atlas and
 *    unfurl evolving Magical Wings & Auras in Surpuissance x2!
 */const START_BPM = 92;const MAX_BPM = 168;const BASE_HEARTS = 5;const PERFECT_WINDOW_SEC = 0.115; // +/- 115 msconst GOOD_WINDOW_SEC = 0.230;    // +/- 230 msconst MISS_PAST_SEC = 0.270;      // Past Invocation Circle -> missedconst SPEED_STAGES = [
  { id: 1, name: "OUVERTURE", primary: "#38bdf8", secondary: "#f59e0b", bgTint: "#131c36" },
  { id: 2, name: "EN CADENCE", primary: "#c084fc", secondary: "#38bdf8", bgTint: "#1e1538" },
  { id: 3, name: "CRESCENDO", primary: "#f59e0b", secondary: "#ec4899", bgTint: "#1c1836" },
  { id: 4, name: "VIVACE", primary: "#10b981", secondary: "#38bdf8", bgTint: "#0e2634" },
  { id: 5, name: "FORTISSIMO", primary: "#fb923c", secondary: "#facc15", bgTint: "#2b1624" },
  { id: 6, name: "GRAND FINAL", primary: "#f43f5e", secondary: "#fde047", bgTint: "#2d1024" },
];function createSeededRng(seed = Date.now()) {
  let s = (Number(seed) >>> 0) || 987654321;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffle(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function rawBankForTrack(trackId) {
  if (trackId === "ed-beatbox") return ED_VERBS;
  if (trackId === "stress-tap") return STRESS_WORDS;
  if (trackId === "silent-snipe") return SILENT_WORDS;
  return MINIMAL_PAIRS;
}

function buildTierDecks(trackId, rng) {
  const bank = rawBankForTrack(trackId);
  const decks = {};
  for (let t = 1; t <= 6; t++) {
    decks[t] = shuffle(bank.filter((item) => item.tier === t), rng);
  }
  return decks;
}function getWordsCleared(state) {
  return state.perfects + state.goods + state.earlies;
}function getWavesEncountered(state) {
  return state.perfects + state.goods + state.earlies + state.bads + state.misses;
}function computePalierFromProgress(encountered) {
  if (encountered < 12) return 1;
  if (encountered < 27) return 2;
  if (encountered < 44) return 3;
  if (encountered < 64) return 4;
  if (encountered < 86) return 5;
  return 6 + Math.floor((encountered - 86) / 22);
}

/**
 * Strictly monotonic BPM escalation:
 * Driven by total waves encountered (including errors/misses!) + continuous time pressure.
 * NEVER decreases when combo breaks!
 */function computeTargetBpm(state) {
  const encountered = getWavesEncountered(state);
  const waveClimb = Math.min(encountered, 40) * 0.88 + Math.max(0, encountered - 40) * 0.65;
  const timePressure = Math.max(0, state.songTimeSec - 6) * 0.055;
  const raw = Math.round(Math.min(MAX_BPM, START_BPM + waveClimb + timePressure));
  return Math.max(state.bpm || START_BPM, raw);
}function getStageForPalier(palier) {
  const idx = Math.min(SPEED_STAGES.length - 1, Math.max(0, palier - 1));
  return SPEED_STAGES[idx];
}

function earlyCutLimitSec(state) {
  // Tighten early window as speed rises so high paliers demand genuine rhythm
  if (state.palier >= 6) return 0.62;
  if (state.palier >= 4) return 0.78;
  return 0.98;
}

function cadenceForWave(palier, variant) {
  // Progressive density tightening so endgame becomes a thrilling storm!
  let intervalBeats = 5.2;
  let travelBeats = 4.9;
  if (palier === 2) {
    intervalBeats = 4.8;
    travelBeats = 4.6;
  } else if (palier === 3) {
    intervalBeats = 4.55;
    travelBeats = 4.3;
  } else if (palier === 4) {
    intervalBeats = 4.2;
    travelBeats = 4;
  } else if (palier === 5) {
    intervalBeats = 3.8;
    travelBeats = 3.65;
  } else if (palier === 6) {
    intervalBeats = 3.55;
    travelBeats = 3.4;
  } else if (palier >= 7) {
    intervalBeats = Math.max(3.1, 3.35 - (palier - 7) * 0.05);
    travelBeats = 3.25;
  }
  if (variant === "rush") {
    intervalBeats *= 0.84;
    travelBeats *= 0.90;
  }
  return { intervalBeats, travelBeats };
}

function drawNextEntry(state) {
  const maxBankTier = Math.min(6, state.palier);
  let chosenTier = maxBankTier;
  if (state.palier >= 2 && state.palier <= 5 && state.rng() < 0.22) {
    chosenTier = Math.max(1, maxBankTier - 1);
  } else if (state.palier >= 6 && state.rng() < 0.35) {
    chosenTier = 5 + Math.floor(state.rng() * 2); // High-intensity Tier 5 & 6 Master pool
  }

  if (!state.tierDecks[chosenTier] || state.tierDecks[chosenTier].length === 0) {
    const bank = rawBankForTrack(state.trackId);
    state.tierDecks[chosenTier] = shuffle(
      bank.filter((item) => item.tier === chosenTier),
      state.rng
    );
  }
  return state.tierDecks[chosenTier].shift();
}

function pickWaveVariant(waveNumber, palier) {
  if (waveNumber === 0) return "normal";
  if (waveNumber % 16 === 15) return "prism"; // Rare Astral Relic
  if (waveNumber % 6 === 5) return "gold";    // Solar Seal x2
  if (palier >= 3 && waveNumber % 4 === 2) return "rush";
  if (palier >= 5 && waveNumber % 3 === 1) return "rush";
  return "normal";
}

function buildWaveObject(state, waveNumber, targetTimeSec, spawnTimeSec, variant) {
  const entry = drawNextEntry(state);
  const variantBadge =
    variant === "gold"
      ? "SCEAU SOLAIRE x2"
      : variant === "prism"
      ? "RELIQUE ASTRALE"
      : variant === "rush"
      ? "ONDE ÉCLAIR"
      : null;

  if (state.trackId === "ed-beatbox") {
    const laneIdx = entry.sound === "t" ? 0 : entry.sound === "d" ? 1 : 2;
    return {
      id: waveNumber + 1,
      variant,
      variantBadge,
      tier: entry.tier,
      trackId: state.trackId,
      entryId: entry.id,
      lanes: 3,
      correctLane: laneIdx,
      options: [
        { label: "/t/", sub: "sourd", color: "#38bdf8" },
        { label: "/d/", sub: "voisé", color: "#ec4899" },
        { label: "/ɪd/", sub: "+syllabe", color: "#f59e0b" },
      ],
      headline: entry.past.toUpperCase(),
      displayWord: entry.past,
      spokenWord: entry.past,
      subPromptFr: `${entry.base} au prétérit · « ${entry.fr} »`,
      ipa: entry.ipa,
      french: entry.fr,
      correctLabel: laneIdx === 0 ? "/t/" : laneIdx === 1 ? "/d/" : "/ɪd/",
      revealText: `${entry.past} → ${laneIdx === 0 ? "/t/" : laneIdx === 1 ? "/d/" : "/ɪd/"}`,
      ruleFr: entry.ruleFr,
      cefr: entry.cefr,
      targetTimeSec,
      spawnTimeSec,
      z: 1,
      resolved: false,
      spokenOnSpawn: false,
      outcome: null,
    };
  }

  if (state.trackId === "stress-tap") {
    const n = entry.syllables.length;
    const laneColors = ["#38bdf8", "#ec4899", "#f59e0b", "#a855f7"];
    return {
      id: waveNumber + 1,
      variant,
      variantBadge,
      tier: entry.tier,
      trackId: state.trackId,
      entryId: entry.id,
      lanes: n,
      correctLane: entry.stressIndex,
      options: entry.syllables.map((syl, i) => ({
        label: syl.toLowerCase(),
        sub: `Syllabe ${i + 1}`,
        color: laneColors[i % laneColors.length],
      })),
      headline: entry.syllables.map((s) => s.toLowerCase()).join(" · "),
      displayWord: entry.word,
      spokenWord: entry.word,
      subPromptFr: `Choisis la syllabe accentuée · « ${entry.fr} »`,
      ipa: entry.ipa,
      french: entry.fr,
      correctLabel: entry.syllables[entry.stressIndex].toUpperCase(),
      revealText: entry.syllables
        .map((s, i) => (i === entry.stressIndex ? s.toUpperCase() : s.toLowerCase()))
        .join("-"),
      ruleFr: entry.ruleFr,
      cefr: entry.cefr,
      targetTimeSec,
      spawnTimeSec,
      z: 1,
      resolved: false,
      spokenOnSpawn: false,
      outcome: null,
    };
  }

  if (state.trackId === "silent-snipe") {
    const n = entry.candidates.length;
    const correctLane = entry.candidates.indexOf(entry.silentLetter);
    const laneColors = ["#38bdf8", "#f59e0b", "#ec4899", "#10b981"];
    return {
      id: waveNumber + 1,
      variant,
      variantBadge,
      tier: entry.tier,
      trackId: state.trackId,
      entryId: entry.id,
      lanes: n,
      correctLane,
      options: entry.candidates.map((ch, i) => ({
        label: ch.toUpperCase(),
        sub: "Lettre",
        color: laneColors[i % laneColors.length],
      })),
      headline: entry.word.split("").join(" "),
      displayWord: entry.word,
      spokenWord: entry.word,
      subPromptFr: `Choisis la lettre muette · « ${entry.fr} »`,
      ipa: entry.ipa,
      french: entry.fr,
      correctLabel: entry.silentLetter.toUpperCase(),
      revealText: `${entry.word} (lettre « ${entry.silentLetter} » muette)`,
      ruleFr: entry.ruleFr,
      cefr: entry.cefr,
      targetTimeSec,
      spawnTimeSec,
      z: 1,
      resolved: false,
      spokenOnSpawn: false,
      outcome: null,
    };
  }

  const targetSide = state.rng() < 0.5 ? 0 : 1;
  const chosen = targetSide === 0 ? entry.left : entry.right;
  const other = targetSide === 0 ? entry.right : entry.left;
  return {
    id: waveNumber + 1,
    variant,
    variantBadge,
    tier: entry.tier,
    trackId: state.trackId,
    entryId: entry.id,
    lanes: 2,
    correctLane: targetSide,
    options: [
      { label: entry.left.word, sub: entry.left.ipa, color: "#38bdf8" },
      { label: entry.right.word, sub: entry.right.ipa, color: "#ec4899" },
    ],
    headline: `${entry.left.word}  /  ${entry.right.word}`,
    displayWord: chosen.word,
    spokenWord: chosen.word,
    subPromptFr: `Quel mot entends-tu ? · ${entry.contrastFr}`,
    silentClueFr: `${chosen.ipa} · « ${chosen.fr} »`,
    ipa: chosen.ipa,
    french: chosen.fr,
    correctLabel: chosen.word,
    revealText: `${chosen.word} ${chosen.ipa} (« ${chosen.fr} » vs ${other.word})`,
    ruleFr: `${entry.categoryFr} : ${chosen.word} ${chosen.ipa} (« ${chosen.fr} ») ≠ ${other.word} ${other.ipa} (« ${other.fr} »).`,
    cefr: entry.cefr,
    targetTimeSec,
    spawnTimeSec,
    z: 1,
    resolved: false,
    spokenOnSpawn: false,
    outcome: null,
  };
}function createGameState({
  trackId = DEFAULT_TRACK_ID,
  heroId = DEFAULT_HERO_ID,
  equippedOrnamentId = null,
  songBpm = 0,
  audioOffsetMs = 0,
  silentMode = false,
  voiceAuto = true,
  seed = Date.now(),
} = {}) {
  const safeTrack = TRACKS_BY_ID[trackId] ? trackId : DEFAULT_TRACK_ID;
  const safeHero = HEROES_BY_ID[heroId] ? heroId : DEFAULT_HERO_ID;
  const hero = HEROES_BY_ID[safeHero];
  const rng = createSeededRng(seed);
  const maxHearts = BASE_HEARTS + (hero.extraHearts || 0);

  const state = {
    phase: "playing",
    trackId: safeTrack,
    heroId: safeHero,
    equippedOrnamentId: equippedOrnamentId || null,
    songBpm: Number(songBpm) > 0 ? Number(songBpm) : 0,
    baseBpm: START_BPM,
    maxBpm: MAX_BPM,
    bpm: START_BPM,
    peakBpm: START_BPM,
    beatSec: 60 / START_BPM,
    beatPhase: 0,
    palier: 1,
    speedStage: 1,
    heartsLocked: false,
    stageBannerText: "",
    stageBannerTimer: 0,
    audioOffsetMs: Math.max(-120, Math.min(120, Number(audioOffsetMs) || 0)),
    silentMode: Boolean(silentMode),
    voiceAuto: Boolean(voiceAuto),
    seed,
    rng,
    tierDecks: buildTierDecks(safeTrack, rng),
    waves: [],
    waveIndex: 0,
    songTimeSec: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    overdrive: false,
    overdriveReq: hero.overdriveReq || 10,
    hearts: maxHearts,
    maxHearts,
    shieldReady: Boolean(hero.firstShield),
    graceUsed: false,
    perfects: 0,
    goods: 0,
    earlies: 0,
    bads: 0,
    misses: 0,
    healCounter: 0,
    history: [],
    mistakes: [],
    lastFeedback: null,
    slashArcs: [],
    powerBolts: [],
    splitFragments: [],
    particles: [],
    shockwaves: [],
    popups: [],
    heroLane: 1,
    heroSwingSide: 1,
    heroSwingTimer: 0,
    heroCrossSlash: false,
    shakeTimer: 0,
    shakeMag: 0,
    flashTimer: 0,
    flashColor: "#38bdf8",
    victory: false,
    endReason: null,
    pendingEvents: [],
  };

  spawnNextWave(state);
  return state;
}function setGameSongBpm(state, nextSongBpm) {
  if (!state) return;
  const bpm = Number(nextSongBpm) > 0 ? Number(nextSongBpm) : 0;
  if (state.songBpm === bpm) return;
  state.songBpm = bpm;
  if (!bpm) return;
  const grid = 60 / bpm / (state.palier >= 4 ? 2 : 1);
  let previousTarget = -Infinity;
  for (const wave of state.waves) {
    if (wave.resolved || wave.targetTimeSec <= state.songTimeSec) continue;
    const target = Math.ceil((Math.max(wave.targetTimeSec, previousTarget + grid) - 0.000001) / grid) * grid;
    wave.spawnTimeSec += target - wave.targetTimeSec;
    wave.targetTimeSec = target;
    previousTarget = target;
  }
}

function spawnNextWave(state) {
  const variant = pickWaveVariant(state.waveIndex, state.palier);
  const beatSec = 60 / state.bpm;
  const prev = state.waves[state.waves.length - 1];
  const { intervalBeats, travelBeats } = cadenceForWave(state.palier, variant);
  const readingSec = state.palier <= 2 ? 2.45 : state.palier <= 4 ? 2.1 : 1.75;

  let targetTimeSec = prev
    ? Math.max(state.songTimeSec + readingSec, prev.targetTimeSec + Math.max(readingSec, intervalBeats * beatSec))
    : 3.5;

  // Quantize every seal target onto the exact real drum beat / half-beat of the active song!
  if (state.songBpm > 0) {
    const songBeatSec = 60 / state.songBpm;
    const gridSec = state.palier >= 4 ? songBeatSec * 0.5 : songBeatSec;
    if (!prev) {
      // First seal lands cleanly on a real downbeat right after the 4-beat intro!
      const introBeats = Math.ceil(3.5 / songBeatSec);
      targetTimeSec = introBeats * songBeatSec;
    } else {
      targetTimeSec = Math.ceil((targetTimeSec - 0.005) / gridSec) * gridSec;
    }
  }

  const spawnTimeSec = Math.max(0, targetTimeSec - Math.max(readingSec, travelBeats * beatSec));
  const wave = buildWaveObject(state, state.waveIndex, targetTimeSec, spawnTimeSec, variant);
  state.waves.push(wave);
  state.waveIndex += 1;
  return wave;
}function getActiveWave(state) {
  return state.waves.find((w) => !w.resolved) || null;
}

function addPowerCastVisual(state, laneIdx, lanes, color, isHit, twinCast = false) {
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  state.heroLane = laneIdx;
  state.heroSwingSide = laneIdx < lanes / 2 ? -1 : 1;
  state.heroSwingTimer = 0.28;
  state.heroCrossSlash = twinCast;

  state.powerBolts.push({
    laneIdx,
    lanes,
    color,
    twin: twinCast,
    life: 0.26,
    maxLife: 0.26,
  });

  if (twinCast) {
    state.slashArcs.push(
      { laneIdx, lanes, color: hero.saberLeft, side: -1, life: 0.34, maxLife: 0.34, isHit, cross: true },
      { laneIdx, lanes, color: hero.saberRight, side: 1, life: 0.34, maxLife: 0.34, isHit, cross: true }
    );
  } else {
    state.slashArcs.push({
      laneIdx,
      lanes,
      color,
      side: state.heroSwingSide,
      life: 0.30,
      maxLife: 0.30,
      isHit,
      cross: false,
    });
  }
}

function spawnSealShatter(state, wave, laneIdx, color, verdictText, ptsText, isBad = false) {
  const opt = wave.options[laneIdx] || { label: "" };
  const n = wave.lanes;
  const baseZ = Math.max(0.02, Math.min(0.9, wave.z));

  state.shockwaves.push({
    laneIdx,
    lanes: n,
    z: baseZ,
    color: isBad ? "#f43f5e" : color,
    radius: 16,
    maxRadius: wave.variant === "gold" || wave.variant === "prism" ? 132 : 92,
    life: 0.38,
    maxLife: 0.38,
  });

  for (const side of [-1, 1]) {
    state.splitFragments.push({
      laneIdx,
      lanes: n,
      z: baseZ,
      side,
      label: opt.label,
      color: isBad ? "#f43f5e" : color,
      offsetX: side * 10,
      offsetY: 0,
      vx: side * (175 + state.rng() * 115),
      vy: -150 - state.rng() * 90,
      rot: side * 0.12,
      rotVel: side * (4.0 + state.rng() * 2.8),
      life: 0.64,
      maxLife: 0.64,
    });
  }

  const count = isBad ? 14 : wave.variant === "gold" || wave.variant === "prism" ? 30 : 20;
  const palette = ["#38bdf8", "#fbbf24", "#c084fc", "#34d399", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const ang = state.rng() * Math.PI * 2;
    const spd = 95 + state.rng() * 270;
    state.particles.push({
      laneIdx,
      lanes: n,
      z: baseZ,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 50,
      x: 0,
      y: 0,
      radius: 2.6 + state.rng() * 4.0,
      color: isBad ? "#f43f5e" : wave.variant === "gold" ? "#fbbf24" : palette[i % palette.length],
      life: 0.46 + state.rng() * 0.28,
      maxLife: 0.74,
    });
  }

  state.popups.push({
    laneIdx,
    lanes: n,
    z: Math.max(0.04, baseZ),
    text: ptsText ? `${verdictText} ${ptsText}` : verdictText,
    color: isBad ? "#fb7185" : color,
    y: 0,
    life: 0.82,
    maxLife: 0.82,
  });
}

function advanceEscalation(state) {
  // Strictly monotonic BPM — never drops!
  state.bpm = computeTargetBpm(state);
  if (state.bpm > state.peakBpm) state.peakBpm = state.bpm;
  state.beatSec = 60 / state.bpm;

  const nextPalier = computePalierFromProgress(getWavesEncountered(state));
  if (nextPalier > state.palier) {
    state.palier = nextPalier;
    state.speedStage = Math.min(SPEED_STAGES.length, nextPalier);
    state.heartsLocked = nextPalier >= 5;
    const stg = getStageForPalier(nextPalier);
    state.stageBannerText =
      nextPalier === 5
        ? `PALIER 5 · ${stg.name} · CŒURS VERROUILLÉS !`
        : `PALIER ${nextPalier} · ${stg.name}`;
    state.stageBannerTimer = 2.2;
    state.pendingEvents.push({ type: "sfx", kind: "speedup", combo: state.combo });
  }
}

function recordError(state, wave, givenLane, kind) {
  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const givenLabel = givenLane >= 0 && wave.options[givenLane] ? wave.options[givenLane].label : "Aucune incantation";
  state.mistakes.push({
    id: wave.entryId,
    word: wave.displayWord,
    spokenWord: wave.spokenWord,
    ipa: wave.ipa,
    french: wave.french,
    expected: wave.correctLabel,
    given: givenLabel,
    kind,
    ruleFr: wave.ruleFr,
    cefr: wave.cefr,
  });
  state.history.push({
    id: wave.entryId,
    word: wave.displayWord,
    spokenWord: wave.spokenWord,
    ipa: wave.ipa,
    french: wave.french,
    expected: wave.correctLabel,
    ruleFr: wave.ruleFr,
    ok: false,
    verdict: kind === "miss" ? "MANQUÉ" : "RATÉ",
  });

  if (kind === "miss") state.misses += 1;
  else state.bads += 1;

  state.healCounter = 0;

  if (hero.graceCombo && !state.graceUsed && state.combo >= 5) {
    state.graceUsed = true;
    state.overdrive = false;
  } else {
    state.combo = 0;
    state.overdrive = false;
  }

  // IMPORTANT: Speed NEVER slows down on error — in fact, progress continues forward!
  advanceEscalation(state);

  if (state.shieldReady) {
    state.shieldReady = false;
    state.pendingEvents.push({ type: "sfx", kind: "shield", combo: 0 });
  } else {
    state.hearts = Math.max(0, state.hearts - 1);
  }

  state.shakeTimer = 0.24;
  state.shakeMag = 7.2;
  state.flashTimer = 0.20;
  state.flashColor = "#f43f5e";

  if (state.hearts <= 0) {
    state.phase = "ended";
    state.victory = getWordsCleared(state) >= 18;
    state.endReason = "hearts";
    state.pendingEvents.push({ type: "ended", victory: state.victory });
  }
}function endRunVoluntarily(state) {
  if (state.phase === "ended") return;
  state.phase = "ended";
  state.victory = getWordsCleared(state) >= 12;
  state.endReason = "cashout";
  state.pendingEvents.push({ type: "ended", victory: state.victory });
}function triggerLaneSlash(state, laneIdx, nowSongTime = state.songTimeSec) {
  if (state.phase !== "playing") return { hit: false, verdict: "inactive" };

  const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
  const wave = getActiveWave(state);
  const offsetSec = (state.audioOffsetMs || 0) / 1000;
  const lanes = wave ? wave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);
  const clampedLane = Math.max(0, Math.min(lanes - 1, laneIdx));
  const powerColor = clampedLane < lanes / 2 ? hero.saberLeft : hero.saberRight;

  if (!wave) {
    addPowerCastVisual(state, clampedLane, lanes, powerColor, false, false);
    state.pendingEvents.push({ type: "sfx", kind: "swing", combo: state.combo });
    return { hit: false, verdict: "air" };
  }

  const judgeTime = nowSongTime - offsetSec;
  const dt = judgeTime - wave.targetTimeSec;
  const absDt = Math.abs(dt);

  const bonusSec = (hero.windowBonusMs || 0) / 1000;
  const perfectLim = PERFECT_WINDOW_SEC + bonusSec;
  const goodLim = GOOD_WINDOW_SEC + bonusSec;

  if (dt < -earlyCutLimitSec(state)) {
    addPowerCastVisual(state, clampedLane, lanes, powerColor, false, false);
    state.pendingEvents.push({ type: "sfx", kind: "swing", combo: state.combo });
    return { hit: false, verdict: "too-far" };
  }

  wave.resolved = true;
  const isCorrect = clampedLane === wave.correctLane;
  const isTwinCast = isCorrect && (wave.variant === "prism" || wave.variant === "gold" || state.overdrive);
  addPowerCastVisual(state, clampedLane, lanes, isCorrect ? powerColor : "#f43f5e", true, isTwinCast);

  if (!isCorrect) {
    wave.outcome = "bad";
    spawnSealShatter(state, wave, clampedLane, "#f43f5e", "RATÉ", "", true);
    state.lastFeedback = {
      ok: false,
      verdict: "RATÉ",
      textFr: `${wave.revealText} — ${wave.ruleFr}`,
    };
    recordError(state, wave, clampedLane, "bad");
    state.pendingEvents.push({ type: "sfx", kind: "bad", combo: state.combo });
    return { hit: true, ok: false, verdict: "RATÉ", wave };
  }

  let verdict = "TÔT";
  let basePts = 75;
  let sfxKind = "early";
  let verdictColor = "#38bdf8";

  if (absDt <= perfectLim) {
    verdict = "PARFAIT";
    basePts = 150;
    sfxKind = "perfect";
    verdictColor = "#fbbf24";
    state.perfects += 1;
  } else if (absDt <= goodLim) {
    verdict = "BIEN";
    basePts = 100;
    sfxKind = "good";
    verdictColor = "#34d399";
    state.goods += 1;
  } else {
    state.earlies += 1;
  }

  const prevOverdrive = state.overdrive;
  state.combo += 1;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  if (state.combo >= state.overdriveReq) state.overdrive = true;

  advanceEscalation(state);

  const overdriveMult = state.overdrive ? 2 : 1;
  const goldMult = wave.variant === "gold" ? 2 : 1;
  const prismBonus = wave.variant === "prism" ? 150 : 0;
  const rushBonus = wave.variant === "rush" ? 50 : 0;
  const heroMult =
    verdict === "PARFAIT"
      ? hero.scoreMult || 1
      : hero.scoreMult > 1
      ? 1 + (hero.scoreMult - 1) * 0.5
      : 1;
  const vegaBonus = state.overdrive && hero.overdriveFlatBonus ? hero.overdriveFlatBonus : 0;
  const points = Math.round(basePts * overdriveMult * goldMult * heroMult) + prismBonus + rushBonus + vegaBonus;

  state.score += points;
  wave.outcome = verdict.toLowerCase();

  // Strictly capped healing (ONLY before Palier 5 Tempest, never endless!)
  if (!state.heartsLocked) {
    if (wave.variant === "prism" && state.hearts < state.maxHearts) {
      state.hearts += 1;
    } else if (hero.healEvery && hero.healEvery > 0) {
      state.healCounter += 1;
      if (state.healCounter >= hero.healEvery) {
        state.healCounter = 0;
        if (state.hearts < state.maxHearts) {
          state.hearts += 1;
        }
      }
    }
  }

  state.history.push({
    id: wave.entryId,
    word: wave.displayWord,
    spokenWord: wave.spokenWord,
    ipa: wave.ipa,
    french: wave.french,
    expected: wave.correctLabel,
    ruleFr: wave.ruleFr,
    ok: true,
    verdict,
    points,
  });

  const specialTag =
    wave.variant === "gold"
      ? " [SOLAIRE x2]"
      : wave.variant === "prism"
      ? " [RELIQUE]"
      : wave.variant === "rush"
      ? " [ÉCLAIR]"
      : "";

  state.lastFeedback = {
    ok: true,
    verdict,
    textFr:
      verdict === "TÔT"
        ? `${wave.revealText}${specialTag} (+${points} · attends le Cercle d'Incantation pour PARFAIT !)`
        : `${wave.revealText} · ${wave.ipa}${specialTag} (+${points})`,
  };

  const popLabel = wave.variant === "gold" ? `${verdict} x2` : verdict;
  spawnSealShatter(state, wave, clampedLane, wave.variant === "prism" ? "#34d399" : verdictColor, popLabel, `+${points}`, false);
  state.shakeTimer = verdict === "PARFAIT" || isTwinCast ? 0.14 : 0.07;
  state.shakeMag = isTwinCast ? 5.8 : verdict === "PARFAIT" ? 4.4 : 2.2;
  state.flashTimer = 0.15;
  state.flashColor = wave.variant === "prism" ? "#34d399" : verdictColor;

  state.pendingEvents.push({ type: "sfx", kind: sfxKind, combo: state.combo });
  if (!prevOverdrive && state.overdrive) {
    state.pendingEvents.push({ type: "sfx", kind: "overdrive", combo: state.combo });
  }

  return { hit: true, ok: true, verdict, points, dtMs: Math.round(dt * 1000), wave };
}function stepGame(state, dt, songTimeSec) {
  if (state.phase !== "playing") return;
  const safeDt = Math.max(0, Math.min(0.1, dt));
  state.songTimeSec = Math.max(state.songTimeSec, songTimeSec);

  // Continuous time pressure keeps BPM strictly rising even between hits!
  const nextBpm = computeTargetBpm(state);
  if (nextBpm > state.bpm) {
    state.bpm = nextBpm;
    if (state.bpm > state.peakBpm) state.peakBpm = state.bpm;
    state.beatSec = 60 / state.bpm;
  }

  const visualBpm = state.songBpm > 0 ? state.songBpm : state.bpm;
  state.beatPhase = state.songBpm ? state.songTimeSec * visualBpm / 60 : state.beatPhase + safeDt * visualBpm / 60;

  if (state.stageBannerTimer > 0) {
    state.stageBannerTimer = Math.max(0, state.stageBannerTimer - safeDt);
  }

  const offsetSec = (state.audioOffsetMs || 0) / 1000;
  const judgeTime = state.songTimeSec - offsetSec;

  // Keep the Astral Bridge continuously fed (allows overlapping seals at high Paliers!)
  const unresolvedCount = state.waves.filter((w) => !w.resolved).length;
  const lastWave = state.waves[state.waves.length - 1];
  const lookahead = state.palier >= 4 ? state.beatSec * 1.45 : state.beatSec * 0.55;
  if (
    unresolvedCount === 0 ||
    (unresolvedCount < 2 && lastWave && judgeTime >= lastWave.targetTimeSec - lookahead)
  ) {
    spawnNextWave(state);
  }

  for (const wave of state.waves) {
    if (wave.resolved) continue;
    const travelDur = Math.max(0.35, wave.targetTimeSec - wave.spawnTimeSec);
    const remain = wave.targetTimeSec - judgeTime;
    wave.z = remain / travelDur;

    if (!wave.spokenOnSpawn && wave.z <= 1.02) {
      wave.spokenOnSpawn = true;
      state.pendingEvents.push({
        type: "speak-prompt",
        word: wave.spokenWord,
        trackId: state.trackId,
        waveId: wave.id,
      });
    }

    if (judgeTime - wave.targetTimeSec > MISS_PAST_SEC) {
      wave.resolved = true;
      wave.outcome = "miss";
      spawnSealShatter(state, wave, wave.correctLane, "#f43f5e", "MANQUÉ", "", true);
      state.lastFeedback = {
        ok: false,
        verdict: "MANQUÉ",
        textFr: `Sceau dissipé ! ${wave.revealText} — ${wave.ruleFr}`,
      };
      recordError(state, wave, -1, "miss");
      state.pendingEvents.push({ type: "sfx", kind: "bad", combo: 0 });
    }
  }

  if (state.heroSwingTimer > 0) state.heroSwingTimer = Math.max(0, state.heroSwingTimer - safeDt);
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - safeDt);
  if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - safeDt);

  for (let i = state.powerBolts.length - 1; i >= 0; i--) {
    state.powerBolts[i].life -= safeDt;
    if (state.powerBolts[i].life <= 0) state.powerBolts.splice(i, 1);
  }

  for (let i = state.slashArcs.length - 1; i >= 0; i--) {
    state.slashArcs[i].life -= safeDt;
    if (state.slashArcs[i].life <= 0) state.slashArcs.splice(i, 1);
  }

  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.life -= safeDt;
    const p = 1 - sw.life / sw.maxLife;
    sw.radius = 16 + (sw.maxRadius - 16) * p;
    if (sw.life <= 0) state.shockwaves.splice(i, 1);
  }

  for (let i = state.splitFragments.length - 1; i >= 0; i--) {
    const f = state.splitFragments[i];
    f.life -= safeDt;
    f.offsetX += f.vx * safeDt;
    f.offsetY += f.vy * safeDt;
    f.vy += 720 * safeDt;
    f.rot += f.rotVel * safeDt;
    if (f.life <= 0) state.splitFragments.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.vy += 450 * safeDt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.life -= safeDt;
    pop.y -= 54 * safeDt;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }

  if (state.waves.length > 26) {
    state.waves = state.waves.filter((w) => !w.resolved || judgeTime - w.targetTimeSec < 2.0);
  }
}function getAccuracyPct(state) {
  const total = state.perfects + state.goods + state.earlies + state.bads + state.misses;
  if (total === 0) return 0;
  const weighted = state.perfects * 1.0 + state.goods * 0.88 + state.earlies * 0.72;
  return Math.round((weighted / total) * 100);
}function getRunGrade(state) {
  const cleared = getWordsCleared(state);
  const acc = getAccuracyPct(state);
  if (cleared >= 45 && acc >= 88) return "S";
  if (cleared >= 26 && acc >= 80) return "A";
  if (cleared >= 12 && acc >= 65) return "B";
  return "C";
}


/* === replay.mjs === */

/** @typedef {"song-rock" | "song-electro" | "song-rap" | "song-funk" | null} SoundcasterSong */
/** @typedef {[number, "tap", number] | [number, "song", SoundcasterSong] | [number, "offset", number]} SoundcasterEvent */
/**
 * @typedef {object} SoundcasterSubmission
 * @property {string} sessionId
 * @property {"ed-beatbox" | "stress-tap" | "silent-snipe" | "minimal-pairs"} trackId
 * @property {string} heroId
 * @property {SoundcasterSong} songId
 * @property {number} offsetMs
 * @property {number} ms Wall-clock duration, including pauses.
 * @property {number} playedMs Musical time in milliseconds, including completed loops.
 * @property {"hearts" | "cashout"} endReason
 * @property {number} score
 * @property {SoundcasterEvent[]} events Successful and incorrect strikes, song switches and calibration changes in input order.
 */

const TICKS_PER_SECOND = 60;
const MAX_SESSION_MS = 2 * 60 * 60 * 1000;
const CLOCK_TOLERANCE_MS = 3000;const MAX_SOUNDCASTER_EVENTS = 30000;
const SESSION_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;function seedFromSession(id) {
  return typeof id === "string" && SESSION_UUID.test(id) ? Number.parseInt(id.slice(0, 8), 16) || 1 : null;
}

function isSoundcasterSong(id) {
  return id === null || (typeof id === "string" && Object.hasOwn(SONG_META, id));
}

function isSoundcasterOffset(value) {
  return Number.isInteger(value) && value >= -120 && value <= 120;
}

/** Drive the same simulation from irregular media frames on a phone or from recorded inputs on the server. */function advanceSoundcaster(state, seconds) {
  const previousMs = state.playedMs || 0;
  if (state.phase !== "playing" || !Number.isFinite(seconds)) return previousMs;
  const ms = Math.max(previousMs, Math.round(seconds * 1000));
  const until = Math.floor(ms * TICKS_PER_SECOND / 1000);
  let tick = Math.round(state.songTimeSec * TICKS_PER_SECOND);
  while (tick < until && state.phase === "playing") {
    tick++;
    stepGame(state, 1 / TICKS_PER_SECOND, tick / TICKS_PER_SECOND);
  }
  // A backgrounded tab can wake well after the last heart was lost.
  state.playedMs = state.phase === "ended" ? Math.ceil(tick * 1000 / TICKS_PER_SECOND) : ms;
  return state.playedMs;
}

/**
 * Advance to atMs first. Taps return the engine's hit result. A settings change returns true.
 * A tap in empty space or too early does not alter any later outcome and can be omitted from the log.
 */function applySoundcasterCommand(state, type, value, atMs) {
  if (state.phase === "ended") return null;
  if (type === "song" && isSoundcasterSong(value)) {
    setGameSongBpm(state, value === null ? 0 : SONG_META[value].bpm);
    return true;
  }
  if (type === "offset" && isSoundcasterOffset(value)) {
    state.audioOffsetMs = value;
    return true;
  }
  if (type !== "tap" || state.phase !== "playing" || !Number.isInteger(value) || value < 0 ||
      value >= (getActiveWave(state)?.lanes ?? TRACKS_BY_ID[state.trackId].lanes)) return null;
  return triggerLaneSlash(state, value, atMs / 1000);
}

/** @param {SoundcasterSubmission} input */function replaySoundcaster(input) {
  if (!input || typeof input !== "object") return null;
  const seed = seedFromSession(input.sessionId);
  if (seed === null || typeof input.trackId !== "string" || !Object.hasOwn(TRACKS_BY_ID, input.trackId) ||
      typeof input.heroId !== "string" || !Object.hasOwn(HEROES_BY_ID, input.heroId) ||
      !isSoundcasterSong(input.songId) || !isSoundcasterOffset(input.offsetMs) ||
      !Number.isSafeInteger(input.ms) || input.ms < 0 || input.ms > MAX_SESSION_MS ||
      !Number.isSafeInteger(input.playedMs) || input.playedMs < 0 || input.playedMs > MAX_SESSION_MS ||
      input.playedMs > input.ms + CLOCK_TOLERANCE_MS ||
      !Number.isSafeInteger(input.score) || input.score < 0 ||
      (input.endReason !== "hearts" && input.endReason !== "cashout") ||
      !Array.isArray(input.events) || input.events.length > MAX_SOUNDCASTER_EVENTS) return null;

  const state = createGameState({
    seed, trackId: input.trackId, heroId: input.heroId,
    songBpm: input.songId === null ? 0 : SONG_META[input.songId].bpm,
    audioOffsetMs: input.offsetMs,
  });
  let lastMs = 0;
  for (const event of input.events) {
    if (!Array.isArray(event) || event.length !== 3) return null;
    const [atMs, type, value] = event;
    if (!Number.isSafeInteger(atMs) || atMs < lastMs || atMs > input.playedMs) return null;
    advanceSoundcaster(state, atMs / 1000);
    const result = applySoundcasterCommand(state, type, value, atMs);
    if (!result || (result !== true && !result.hit)) return null;
    lastMs = atMs;
    state.pendingEvents.length = 0;
  }
  if (advanceSoundcaster(state, input.playedMs / 1000) !== input.playedMs) return null;
  if (input.endReason === "cashout") endRunVoluntarily(state);
  if (state.phase !== "ended" || state.endReason !== input.endReason || state.score !== input.score) return null;
  const correct = getWordsCleared(state);
  return { score: state.score, correct, encountered: getWavesEncountered(state), recordEligible: correct > 0 };
}


/* === renderer.mjs === */
/**
 * 60 FPS Canvas 2D "English Quest Comic-Ink & Arcane Powers" Renderer V4 for Soundcaster.
 *
 * Zero Beat Saber clone tropes (no lightsabers, no laser bar, no synth cubes):
 *   - Paints the chosen Soundcaster room behind the rhythm lanes.
 *   - Renders official Season 2 Magical Wings & Auras behind your Hero (flapping/rotating at 60 FPS!)
 *   - Astral Ink Bridge & Runic Invocation Circle ("Le Cercle d'Incantation")
 *   - Comic-Ink Runic Medallions / Grimoire Seals shattered by Superhero Ink-Power Bolts!
 */
const INK = "#0b1020";
const SHARED_IMAGES = new Map();
const MAX_SURFACE_PIXELS = 16_000_000;
const MAX_SURFACE_EDGE = 8192;

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawStarCrest(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function computeOpaqueBounds(img) {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d", { willReadFrequently: true });
    octx.drawImage(img, 0, 0, w, h);
    const data = octx.getImageData(0, 0, w, h).data;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    let found = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }
    if (!found) return null;
    return {
      sx: minX,
      sy: minY,
      sw: maxX - minX + 1,
      sh: maxY - minY + 1,
    };
  } catch {
    return null;
  }
}function createBeatRenderer(canvas, scenery, artMap) {
  const ctx = canvas.getContext("2d");
  const sceneryCtx = scenery.getContext("2d", { alpha: false });
  const reduceMotion = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  let smoothHeroOffset = 0;
  let cssWidth = 0, cssHeight = 0;
  let logicalW = 0, logicalH = 0;
  let screenDensity = 0;
  let paintedStage = null, paintedTheme = null, paintedImage = null;

  function resize(width, height) {
    const density = window.devicePixelRatio || 1;
    if (width <= 0 || height <= 0 || (width === cssWidth && height === cssHeight && density === screenDensity)) return;
    cssWidth = width;
    cssHeight = height;
    screenDensity = density;
    // Keep the framing and touch lanes in game coordinates. Rasterize that drawing
    // at the actual display resolution, including fractional desktop scaling.
    const layoutScale = Math.max(360 / width, 295 / height, Math.min(1, 1100 / width));
    logicalW = Math.round(width * layoutScale);
    logicalH = Math.round(height * layoutScale);
    const pixelScale = Math.min(density, Math.sqrt(MAX_SURFACE_PIXELS / (width * height)), MAX_SURFACE_EDGE / Math.max(width, height));
    const pixelWidth = Math.max(1, Math.round(width * pixelScale));
    const pixelHeight = Math.max(1, Math.round(height * pixelScale));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(pixelWidth / logicalW, 0, 0, pixelHeight / logicalH, 0, 0);
    ctx.imageSmoothingQuality = "high";
    paintedStage = null;
  }

  const rect = canvas.getBoundingClientRect();
  resize(rect.width, rect.height);

  function getImg(key) {
    if (!key) return null;
    if (SHARED_IMAGES.has(key)) return SHARED_IMAGES.get(key);
    const src = artMap?.[key];
    if (!src) {
      SHARED_IMAGES.set(key, null);
      return null;
    }
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    const entry = {
      img,
      ready: false,
      failed: false,
      crop: null,
      loaded: img.decode().then(
        () => {
          entry.ready = true;
          if (key.startsWith("sil-")) {
            entry.crop = computeOpaqueBounds(img);
          }
        },
        () => { entry.failed = true; }
      ),
    };
    SHARED_IMAGES.set(key, entry);
    return entry;
  }

  function preload({ heroId, equippedOrnamentId, trackId }) {
    const orn = equippedOrnamentId ? SHOP_ORNAMENTS_BY_ID[equippedOrnamentId] : null;
    return Promise.all([
      getImg(ROOMS[trackId].art)?.loaded,
      orn ? getImg(orn.artKey)?.loaded : null,
      getImg(`sil-${heroId}`)?.loaded,
    ]);
  }

  function getMetrics(w, h) {
    const compact = w < 520;
    const vx = w * 0.5;
    const vy = compact ? h * 0.28 : h * 0.25;
    const circleY = compact ? h * 0.74 : h * 0.76;
    const floorBottomY = compact ? h * 0.89 : h * 0.92;
    const farHalfW = compact ? w * 0.14 : w * 0.11;
    const nearHalfW = compact ? w * 0.46 : w * 0.43;
    return { w, h, compact, vx, vy, circleY, floorBottomY, farHalfW, nearHalfW };
  }

  function project(m, laneIdx, lanes, z) {
    const clampedZ = Math.max(-0.22, Math.min(1.06, z));
    const minScale = 1 / 3.5;
    const rawScale = 1 / (1 + clampedZ * 2.5);
    const t = (rawScale - minScale) / (1 - minScale);
    const y = m.vy + (m.circleY - m.vy) * t;
    const halfW = m.farHalfW + (m.nearHalfW - m.farHalfW) * t;
    const scale = 0.28 + 0.72 * t;
    const laneNorm = laneIdx - (lanes - 1) / 2;
    const span = (halfW * 1.84) / Math.max(1.8, lanes);
    const x = m.vx + laneNorm * span;
    return { x, y, halfW, scale, t, span };
  }

  function paintScenery(m, stage, theme, trackId) {
    const entry = getImg(ROOMS[trackId].art);
    const img = entry?.ready ? entry.img : null;
    if (!img && paintedImage && entry && !entry.failed) return;
    if (paintedStage === stage && paintedTheme === theme && paintedImage === img) return;
    paintedStage = stage;
    paintedTheme = theme;
    paintedImage = img;

    // Scenery contains a single raster illustration. Keep its full detail once
    // and reserve the native-resolution animated surface for text, heroes and seals.
    const imageScale = img ? Math.max(m.w / img.naturalWidth, (m.vy + 135) / img.naturalHeight) : 1;
    const density = Math.min(canvas.width / m.w, canvas.height / m.h, 1 / imageScale);
    const w = Math.max(1, Math.round(m.w * density));
    const h = Math.max(1, Math.round(m.h * density));
    if (scenery.width !== w) scenery.width = w;
    if (scenery.height !== h) scenery.height = h;
    sceneryCtx.setTransform(w / m.w, 0, 0, h / m.h, 0, 0);
    sceneryCtx.imageSmoothingQuality = "high";
    const dark = theme === "dark";
    const bgGrad = sceneryCtx.createLinearGradient(0, 0, 0, m.h);
    bgGrad.addColorStop(0, dark ? "#070c1c" : "#16223d");
    bgGrad.addColorStop(0.45, stage.bgTint);
    bgGrad.addColorStop(1, "#070b18");
    sceneryCtx.fillStyle = bgGrad;
    sceneryCtx.fillRect(0, 0, m.w, m.h);
    if (!img) return;

    const dw = img.naturalWidth * imageScale, dh = img.naturalHeight * imageScale;
    sceneryCtx.save();
    sceneryCtx.globalAlpha = dark ? 0.70 : 0.80;
    sceneryCtx.drawImage(img, (m.w - dw) / 2, -12, dw, dh);
    sceneryCtx.restore();

    // On a tall phone the illustration ends above the hero. Carry the last
    // gradient colour down to the floor so no horizontal image edge is visible.
    const imageBottom = Math.min(m.h, dh - 12);
    const skyVeil = sceneryCtx.createLinearGradient(0, 0, 0, imageBottom);
    skyVeil.addColorStop(0, "rgba(7, 12, 28, 0.12)");
    skyVeil.addColorStop(0.65, "rgba(10, 16, 34, 0.26)");
    skyVeil.addColorStop(1, imageBottom < m.h ? "#0b1120" : "rgba(8, 13, 28, 0.64)");
    sceneryCtx.fillStyle = skyVeil;
    sceneryCtx.fillRect(0, 0, m.w, m.h);
  }

  function drawBridge(m, state, stage, beatFrac, kickPulse, eqBands) {
    const primary = state.overdrive ? "#fbbf24" : stage.primary;
    const secondary = state.overdrive ? "#38bdf8" : stage.secondary;
    const activeWave = getActiveWave(state);
    const lanes = activeWave ? activeWave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);

    // Arcane Astrolabe Halo at the Horizon Portal
    const portalR = (m.compact ? 88 : 132) * (1 + kickPulse * 0.12 + (state.overdrive ? 0.10 : 0));
    const portalGrad = ctx.createRadialGradient(m.vx, m.vy, 4, m.vx, m.vy, portalR);
    portalGrad.addColorStop(0, primary + "cc");
    portalGrad.addColorStop(0.42, secondary + "44");
    portalGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.save();
    ctx.fillStyle = portalGrad;
    ctx.fillRect(0, 0, m.w, m.vy + portalR);

    // Rotating Astrolabe Ring at Horizon
    ctx.translate(m.vx, m.vy);
    if (!reduceMotion) ctx.rotate(state.songTimeSec * 0.35);
    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.36 + kickPulse * 0.2;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, m.compact ? 38 : 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Floating Golden Stardust & Ink Embers rising along the sides
    if (!reduceMotion) {
      const moteCount = state.overdrive ? 16 : 10;
      ctx.save();
      for (let i = 0; i < moteCount; i++) {
        const phase = (state.songTimeSec * 0.28 + i * 0.17) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const mx = m.vx + side * (m.w * (0.16 + ((i * 29) % 30) * 0.01));
        const my = m.h * (0.85 - phase * 0.72);
        const mr = 2.0 + (i % 3) * 1.1;
        ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.65;
        ctx.fillStyle = i % 3 === 0 ? "#fbbf24" : primary;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Astral Stone & Ink Bridge Trapezoid
    const farLeft = m.vx - m.farHalfW;
    const farRight = m.vx + m.farHalfW;
    const botT = (m.floorBottomY - m.vy) / (m.circleY - m.vy);
    const botHalfW = m.farHalfW + (m.nearHalfW - m.farHalfW) * botT;
    const nearLeft = m.vx - botHalfW;
    const nearRight = m.vx + botHalfW;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(farLeft, m.vy);
    ctx.lineTo(farRight, m.vy);
    ctx.lineTo(nearRight, m.floorBottomY);
    ctx.lineTo(nearLeft, m.floorBottomY);
    ctx.closePath();

    const bridgeGrad = ctx.createLinearGradient(0, m.vy, 0, m.floorBottomY);
    bridgeGrad.addColorStop(0, "#101935");
    bridgeGrad.addColorStop(0.55, "#162347");
    bridgeGrad.addColorStop(1, "#0b1228");
    ctx.fillStyle = bridgeGrad;
    ctx.fill();
    ctx.clip();

    // Subtle Runic Ley-Line Streams per lane
    const laneColors = activeWave
      ? activeWave.options.map((o) => o.color)
      : ["#38bdf8", "#ec4899", "#f59e0b", "#a855f7"];
    const laneWFar = (m.farHalfW * 1.84) / Math.max(1.8, lanes);
    const laneWNear = (botHalfW * 1.84) / Math.max(1.8, lanes);

    for (let i = 0; i < lanes; i++) {
      const norm = i - (lanes - 1) / 2;
      const fx = m.vx + norm * laneWFar;
      const nx = m.vx + norm * laneWNear;
      const isCast = state.heroSwingTimer > 0 && state.heroLane === i;
      ctx.fillStyle = laneColors[i % laneColors.length];
      ctx.globalAlpha = isCast ? 0.30 : 0.08;
      ctx.beginPath();
      ctx.moveTo(fx - laneWFar * 0.44, m.vy);
      ctx.lineTo(fx + laneWFar * 0.44, m.vy);
      ctx.lineTo(nx + laneWNear * 0.44, m.floorBottomY);
      ctx.lineTo(nx - laneWNear * 0.44, m.floorBottomY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Scrolling Golden/Cyan Ink Tempo Lines on Bridge
    const rungCount = 7;
    for (let g = 0; g < rungCount; g++) {
      const gz = ((g + (1 - beatFrac)) % rungCount) / rungCount;
      const p = project(m, 0, 1, gz);
      ctx.strokeStyle = g === 0 ? primary + "88" : "rgba(226, 232, 240, 0.14)";
      ctx.lineWidth = g === 0 ? 2.0 : 1.1;
      ctx.beginPath();
      ctx.moveTo(m.vx - p.halfW, p.y);
      ctx.lineTo(m.vx + p.halfW, p.y);
      ctx.stroke();
    }

    // Comic-Ink Lane Engravings
    for (let i = 0; i <= lanes; i++) {
      const norm = i - lanes / 2;
      const farX = m.vx + norm * laneWFar;
      const nearX = m.vx + norm * laneWNear;
      ctx.strokeStyle = i === 0 || i === lanes ? "#fbbf24" : "rgba(255, 255, 255, 0.20)";
      ctx.lineWidth = i === 0 || i === lanes ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(farX, m.vy);
      ctx.lineTo(nearX, m.floorBottomY);
      ctx.stroke();
    }
    ctx.restore();

    // Comic-ink outer bridge border + golden trim
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(farLeft, m.vy);
    ctx.lineTo(nearLeft, m.floorBottomY);
    ctx.moveTo(farRight, m.vy);
    ctx.lineTo(nearRight, m.floorBottomY);
    ctx.stroke();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Resonant Crystal Pillars along Bridge edges (reacting to studio guitars & drums!)
    const pillarPalette = ["#38bdf8", "#fbbf24", "#c084fc", "#34d399"];
    const pillarCount = 8;
    for (let b = 0; b < pillarCount; b++) {
      const bz = 0.10 + (b / pillarCount) * 0.82;
      const p = project(m, 0, 1, bz);
      const band = eqBands[b % eqBands.length] || 0.25;
      const pilH = (10 + band * (m.compact ? 36 : 54)) * p.scale;
      const pilW = Math.max(4, (m.compact ? 7 : 10) * p.scale);
      const col = pillarPalette[b % pillarPalette.length];

      ctx.save();
      ctx.globalAlpha = 0.58 + band * 0.34;
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      const lx = m.vx - p.halfW - pilW - 6 * p.scale;
      const rx = m.vx + p.halfW + 6 * p.scale;
      roundRect(ctx, lx, p.y - pilH, pilW, pilH, 4);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, rx, p.y - pilH, pilW, pilH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // THE RUNIC INVOCATION CIRCLE ("Le Cercle d'Incantation" at z = 0 — replaces laser bar!)
    const ringP = project(m, 0, lanes, 0);
    ctx.save();
    // Subtle golden/cyan ley-arc connecting the invocation seals
    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.42 + kickPulse * 0.35;
    ctx.lineWidth = 4 + kickPulse * 2;
    ctx.beginPath();
    ctx.moveTo(m.vx - ringP.halfW * 0.96, m.circleY);
    ctx.quadraticCurveTo(m.vx, m.circleY + 8, m.vx + ringP.halfW * 0.96, m.circleY);
    ctx.stroke();

    ctx.globalAlpha = 1;
    // Individual Runic Target Circles on each lane
    for (let i = 0; i < lanes; i++) {
      const lp = project(m, i, lanes, 0);
      const rx = Math.min(lp.span * 0.39, m.compact ? 38 : 58);
      const ry = m.compact ? 11 : 14;
      const col = laneColors[i % laneColors.length];

      ctx.fillStyle = "rgba(11, 16, 32, 0.92)";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(lp.x, m.circleY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(lp.x, m.circleY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner runic ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(lp.x, m.circleY, rx * 0.68, ry * 0.64, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRunicSeals(m, state, wave, isFront = true) {
    if (!wave || wave.z > 1.03 || wave.z < -0.22) return;
    const judgeDt = (state.songTimeSec - (state.audioOffsetMs || 0) / 1000) - wave.targetTimeSec;
    const inPerfect = Math.abs(judgeDt) <= PERFECT_WINDOW_SEC;
    const inGood = Math.abs(judgeDt) <= 0.23;
    const isGold = wave.variant === "gold";
    const isPrism = wave.variant === "prism";

    for (let i = 0; i < wave.lanes; i++) {
      const opt = wave.options[i];
      const crestColor = isGold ? "#fbbf24" : isPrism ? "#34d399" : opt.color;
      const p = project(m, i, wave.lanes, wave.z);
      const maxBoxW = p.span * 0.86;
      const boxW = Math.min(maxBoxW, (m.compact ? 114 : 162) * p.scale);
      const boxH = (m.compact ? 54 : 68) * p.scale;
      const cx = p.x;
      const cy = p.y - boxH * 0.48;
      const x = cx - boxW / 2;
      const y = cy - boxH / 2;

      ctx.save();
      const baseAlpha = wave.z > 0.9 ? Math.max(0.25, (1.03 - wave.z) / 0.13) : 1;
      ctx.globalAlpha = baseAlpha;

      // Arcane shadow / aura on bridge below the floating seal
      ctx.fillStyle = crestColor;
      ctx.globalAlpha = baseAlpha * 0.26;
      ctx.beginPath();
      ctx.ellipse(cx, p.y + 3 * p.scale, boxW * 0.42, 7.5 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = baseAlpha;

      // Golden Invocation Resonance Ring when entering strike window
      if (inGood) {
        ctx.strokeStyle = inPerfect ? "#fbbf24" : "#ffffff";
        ctx.lineWidth = inPerfect ? 3.8 : 2.2;
        roundRect(ctx, x - 5, y - 5, boxW + 10, boxH + 10, 16 * p.scale);
        ctx.stroke();
      }

      // Comic-Ink Medallion / Grimoire Tablet body (thick ink outline + illuminated crest!)
      const rad = Math.max(9, 15 * p.scale);
      ctx.fillStyle = INK;
      roundRect(ctx, x - 2, y + 2.5 * p.scale, boxW + 4, boxH + 2, rad);
      ctx.fill();

      ctx.fillStyle = crestColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2, 3 * p.scale);
      roundRect(ctx, x, y, boxW, boxH, rad);
      ctx.fill();
      ctx.stroke();

      // Deep midnight grimoire inner face
      const pad = Math.max(3.5, 5.2 * p.scale);
      const innerGrad = ctx.createLinearGradient(x, y + pad, x, y + boxH - pad);
      innerGrad.addColorStop(0, "#192648");
      innerGrad.addColorStop(1, "#0d152b");
      ctx.fillStyle = innerGrad;
      roundRect(ctx, x + pad, y + pad, boxW - pad * 2, boxH - pad * 2, Math.max(6, 10 * p.scale));
      ctx.fill();

      // Top Arcane Star Crest (8-point comic star / diamond)
      ctx.fillStyle = isGold ? "#fef08a" : crestColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      drawStarCrest(ctx, cx, y + pad + 4.5 * p.scale, 5.8 * p.scale);
      ctx.fill();
      ctx.stroke();

      // Crisp option text
      const label = opt.label;
      let fontPx = (wave.lanes >= 4 ? 22 : wave.lanes === 3 ? 25 : 28) * p.scale;
      if (label.length >= 6) fontPx *= 0.84;
      fontPx = Math.max(10, Math.round(fontPx));
      ctx.font = `900 ${fontPx}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, cx, cy + 5 * p.scale, boxW - 14 * p.scale);

      ctx.restore();
    }

    if (!isFront) return;

    // Top Comic-Ink Grimoire Banner (Word Prompt + Live Voice Wave + Special Seal Badge)
    const showSilentClue = state.silentMode || isMuted();
    const shortBoard = cssHeight < 250;
    const promptScale = shortBoard ? Math.max(1, m.w / cssWidth) : 1;
    const bannerW = Math.min(m.w / promptScale - 20, shortBoard ? 435 : m.compact ? 368 : 508);
    const bannerH = shortBoard ? 43 : wave.trackId === "minimal-pairs" && showSilentClue ? 76 : 66;
    const bx = m.vx - bannerW / 2;
    const by = shortBoard ? 5 : 8;
    const borderCol =
      wave.variant === "gold"
        ? "#fbbf24"
        : wave.variant === "prism"
        ? "#34d399"
        : wave.variant === "rush"
        ? "#c084fc"
        : inPerfect
        ? "#fbbf24"
        : TRACKS_BY_ID[wave.trackId]?.accent || "#38bdf8";

    ctx.save();
    ctx.translate(m.vx, 0);
    ctx.scale(promptScale, promptScale);
    ctx.translate(-m.vx, 0);
    // Comic drop-shadow
    ctx.fillStyle = INK;
    roundRect(ctx, bx, by + 3, bannerW, bannerH, 14);
    ctx.fill();

    ctx.fillStyle = "rgba(13, 21, 42, 0.95)";
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.8;
    roundRect(ctx, bx, by, bannerW, bannerH, 14);
    ctx.fill();
    ctx.stroke();

    // Animated voice echo bars when word is spoken
    if (!isMuted() && wave.z > 0.35) {
      for (let k = 0; k < 4; k++) {
        const barH = 6 + Math.abs(Math.sin(state.songTimeSec * 14 + k * 1.1)) * 14;
        ctx.fillStyle = borderCol;
        roundRect(ctx, bx + 14 + k * 5, by + (shortBoard ? 15 : 25) - barH / 2, 3, barH, 1.5);
        ctx.fill();
      }
    }

    if (wave.variantBadge) {
      ctx.fillStyle = borderCol;
      const tagW = m.compact ? 98 : 118;
      roundRect(ctx, bx + bannerW - tagW - 8, by + 7, tagW, 19, 9);
      ctx.fill();
      ctx.font = `900 ${m.compact ? 8.5 : 9.5}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      ctx.fillText(wave.variantBadge, bx + bannerW - tagW / 2 - 8, by + 16.5);
    }

    const headTxt =
      wave.trackId === "minimal-pairs"
        ? showSilentClue
          ? wave.silentClueFr
          : "Écoute le mot"
        : wave.headline;
    const headFont = shortBoard ? 17 : wave.trackId === "minimal-pairs" && !showSilentClue ? 19 : m.compact ? 21 : 25;
    ctx.font = `900 ${headFont}px "QuestDisplay", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(headTxt, m.vx, by + (shortBoard ? 15 : 24), bannerW - (wave.variantBadge ? 156 : 48));

    const subTxt =
      wave.trackId === "minimal-pairs" && showSilentClue
        ? `${wave.options[0].label} (${wave.options[0].sub})  vs  ${wave.options[1].label} (${wave.options[1].sub})`
        : wave.subPromptFr;
    ctx.font = `700 ${m.compact ? 11.5 : 13}px "QuestText", system-ui, sans-serif`;
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(subTxt, m.vx, by + bannerH - (shortBoard ? 10 : 16), bannerW - 24);
    ctx.restore();
  }

  function drawInkPowerVfx(m, state, heroX, heroHandY) {
    // 1. Superhero Ink-Power Bolts shooting from Hero's hands to the target Seal!
    for (const bolt of state.powerBolts || []) {
      const lp = project(m, bolt.laneIdx, bolt.lanes, 0);
      const t = Math.max(0, bolt.life / bolt.maxLife);
      const prog = 1 - t;
      ctx.save();
      ctx.lineCap = "round";

      const drawBeam = (sx, sy, col) => {
        const midX = (sx + lp.x) * 0.5 + (sx < lp.x ? -18 : 18) * Math.sin(prog * Math.PI);
        const midY = (sy + m.circleY) * 0.5 - 24;
        ctx.globalAlpha = t * 0.45;
        ctx.strokeStyle = col;
        ctx.lineWidth = 16 * t;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(midX, midY, lp.x, m.circleY - 12);
        ctx.stroke();

        ctx.globalAlpha = t;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4.5 * t;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(midX, midY, lp.x, m.circleY - 12);
        ctx.stroke();
      };

      if (bolt.twin) {
        drawBeam(heroX - 34, heroHandY, "#fbbf24");
        drawBeam(heroX + 34, heroHandY, bolt.color);
      } else {
        const side = bolt.laneIdx < bolt.lanes / 2 ? -1 : 1;
        drawBeam(heroX + side * 30, heroHandY, bolt.color);
      }
      ctx.restore();
    }

    // 2. Expanding Runic Shockwave Rings
    for (const sw of state.shockwaves) {
      const p = project(m, sw.laneIdx, sw.lanes, sw.z);
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4.2 * alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 22, sw.radius * p.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Shattered Runic Tablet Halves flying apart
    for (const frag of state.splitFragments) {
      const p = project(m, frag.laneIdx, frag.lanes, frag.z);
      const halfW = (m.compact ? 50 : 72) * p.scale;
      const boxH = (m.compact ? 50 : 62) * p.scale;
      const cx = p.x + frag.offsetX;
      const cy = p.y - boxH * 0.45 + frag.offsetY;
      const alpha = Math.max(0, Math.min(1, frag.life / frag.maxLife));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(frag.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#131e38";
      ctx.strokeStyle = frag.color;
      ctx.lineWidth = 3;
      if (frag.side < 0) {
        roundRect(ctx, -halfW, -boxH / 2, halfW * 0.92, boxH, 10);
      } else {
        roundRect(ctx, halfW * 0.08, -boxH / 2, halfW * 0.92, boxH, 10);
      }
      ctx.fill();
      ctx.stroke();

      // Glowing golden/white fracture seam
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const cutX = frag.side < 0 ? -halfW * 0.08 : halfW * 0.08;
      ctx.moveTo(cutX, -boxH / 2 + 3);
      ctx.lineTo(cutX, boxH / 2 - 3);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Arcane Sparks & Stardust Motes
    for (const pt of state.particles) {
      const p = project(m, pt.laneIdx, pt.lanes, pt.z);
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      drawStarCrest(ctx, p.x + pt.x, p.y - 24 + pt.y, pt.radius * 1.35 * p.scale);
      ctx.fill();
      ctx.restore();
    }

    // 5. Arcane Crescent Bursts at Impact
    for (const arc of state.slashArcs) {
      const lp = project(m, arc.laneIdx, arc.lanes, 0);
      const t = arc.life / arc.maxLife;
      ctx.save();
      ctx.globalAlpha = t * 0.9;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 8 * t;
      ctx.lineCap = "round";
      ctx.beginPath();
      const r = m.compact ? 36 : 50;
      ctx.arc(lp.x, m.circleY - 18, r * (1.25 - t * 0.25), Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Judgment Popups
    for (const pop of state.popups) {
      const p = project(m, pop.laneIdx, pop.lanes, pop.z);
      const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${m.compact ? 18 : 22}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.strokeText(pop.text, p.x, p.y - 48 + pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, p.x, p.y - 48 + pop.y);
      ctx.restore();
    }
  }

  function drawHeroAndPowers(m, state, dt) {
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const stage = getStageForPalier(state.palier || 1);
    const activeWave = getActiveWave(state);
    const lanes = activeWave ? activeWave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);

    const targetP = project(m, Math.min(lanes - 1, state.heroLane), lanes, 0);
    const targetOffset = state.heroSwingTimer > 0 ? (targetP.x - m.vx) * 0.42 : 0;
    smoothHeroOffset += (targetOffset - smoothHeroOffset) * Math.min(1, dt * 18);

    const hx = m.vx + smoothHeroOffset;
    const sil = getImg(`sil-${hero.id}`);
    const crop = sil?.ready ? (sil.crop || { sx: 0, sy: 0, sw: sil.img.naturalWidth, sh: sil.img.naturalHeight }) : null;
    const bodyRatio = crop ? crop.sw / crop.sh : 1;
    const heroH = Math.min(m.h * (m.compact ? 0.26 : 0.285), m.w * 0.45 / bodyRatio);
    const heroW = heroH * bodyRatio;
    const baseFootY = m.h - Math.max(14, Math.min(24, m.h * 0.045));
    const bob = reduceMotion ? 0 : -Math.abs(Math.sin(state.beatPhase * Math.PI)) * 3.2;
    const handY = baseFootY - heroH * 0.52 + bob;

    // Glowing Comic-Ink Power Circle beneath Hero's feet
    ctx.save();
    ctx.fillStyle = state.overdrive ? "rgba(251, 191, 36, 0.36)" : "rgba(56, 189, 248, 0.24)";
    ctx.strokeStyle = state.overdrive ? "#fbbf24" : hero.saberLeft;
    ctx.lineWidth = state.overdrive ? 2.8 : 2;
    ctx.beginPath();
    ctx.ellipse(hx, baseFootY - 4, heroH * 0.62, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (state.overdrive) {
      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(hx, baseFootY - 4, heroH * 0.78, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // STRICT COLLECTION RULE: Wings / Ornaments ONLY appear if the player owns AND equipped one!
    const equippedOrn = state.equippedOrnamentId ? SHOP_ORNAMENTS_BY_ID[state.equippedOrnamentId] : null;
    if (equippedOrn) {
      const ornEntry = getImg(equippedOrn.artKey);
      if (ornEntry?.ready) {
        const anchor = CHARACTER_ORNAMENT_ANCHORS[state.heroId] || CHARACTER_ORNAMENT_ANCHORS.maya;
        const isAura = equippedOrn.kind === "aura";
        const silLeft = hx - heroW / 2;
        const silTop = baseFootY - heroH + bob;
        const cx = silLeft + heroW * ((isAura ? anchor.auraX : anchor.wingX) / 100);
        const cy = silTop + heroH * ((isAura ? anchor.auraY : anchor.wingY) / 100);
        const ornSize = heroH * ((isAura ? anchor.auraSize : anchor.wingSize) / 100);

        ctx.save();
        ctx.translate(cx, cy);
        if (!reduceMotion) {
          if (isAura) {
            ctx.rotate(state.songTimeSec * 0.65);
          } else {
            const flapX = 1 + Math.sin(state.beatPhase * Math.PI) * (state.overdrive ? 0.075 : 0.045);
            ctx.scale(flapX, 1);
          }
        }
        ctx.globalAlpha = 0.94;
        ctx.drawImage(ornEntry.img, -ornSize / 2, -ornSize / 2, ornSize, ornSize);
        ctx.restore();
      }
    }

    // Floating Arcane Ink Orbs around Hero's hands (replaces Beat Saber sticks!)
    for (const side of [-1, 1]) {
      const orbColor = side < 0 ? hero.saberLeft : hero.saberRight;
      const isCast = state.heroSwingTimer > 0 && (state.heroCrossSlash || state.heroSwingSide === side);
      const ox = hx + side * (heroH * 0.42);
      const oy = handY + (reduceMotion ? 0 : Math.cos(state.songTimeSec * 4.5 + side) * 4) - (isCast ? 10 : 0);
      const orbR = (isCast ? 11 : 7.5) * (m.compact ? 0.85 : 1);

      ctx.save();
      ctx.fillStyle = orbColor;
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      ctx.arc(ox, oy, orbR * 1.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = orbColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (crop) {
      ctx.drawImage(
        sil.img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        hx - heroW / 2,
        baseFootY - heroH + bob,
        heroW,
        heroH
      );
    }

    return { hx, handY };
  }

  function drawHudOverlays(m, state) {
    const beat = state.songTimeSec / (60 / (state.songBpm || state.baseBpm));
    if (beat < 3.6) {
      const label = beat < 1 ? "3" : beat < 2 ? "2" : beat < 3 ? "1" : "INVOQUE !";
      ctx.save();
      ctx.fillStyle = "rgba(11, 16, 32, 0.92)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.8;
      const bw = beat >= 3 ? 176 : 74;
      roundRect(ctx, m.vx - bw / 2, m.vy + 22, bw, 46, 14);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${beat >= 3 ? 22 : 28}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(label, m.vx, m.vy + 45);
      ctx.restore();
    } else if (state.stageBannerTimer > 0) {
      const stage = getStageForPalier(state.palier || 1);
      const alpha = Math.min(1, state.stageBannerTimer / 0.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(11, 16, 32, 0.94)";
      ctx.strokeStyle = stage.primary;
      ctx.lineWidth = 3;
      const bw = Math.min(m.w - 26, m.compact ? 290 : 380);
      roundRect(ctx, m.vx - bw / 2, m.vy + 18, bw, 42, 13);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${m.compact ? 14.5 : 17.5}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = stage.primary;
      ctx.fillText(state.stageBannerText, m.vx, m.vy + 39, bw - 20);
      ctx.restore();
    }

    const stage = getStageForPalier(state.palier || 1);
    if (!m.compact) {
      ctx.save();
      ctx.fillStyle = "rgba(11, 16, 32, 0.9)";
      ctx.strokeStyle = stage.primary;
      ctx.lineWidth = 2;
      roundRect(ctx, 10, 10, 162, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 11px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = stage.primary;
      ctx.fillText(ROOMS[state.trackId].name, 91, 23, 148);
      ctx.restore();
    }

    if (state.overdrive) {
      const ox = m.compact ? m.w - 122 : m.w - 152;
      const oy = m.compact ? 78 : 10;
      const ow = m.compact ? 112 : 142;
      ctx.save();
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      roundRect(ctx, ox, oy, ow, 24, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${m.compact ? 9.5 : 11}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      ctx.fillText("SURPUISSANCE x2", ox + ow / 2, oy + 12);
      ctx.restore();
    }

    if (state.flashTimer > 0 && !reduceMotion) {
      ctx.save();
      ctx.globalAlpha = (state.flashTimer / 0.22) * 0.20;
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, m.w, m.h);
      ctx.restore();
    }
  }

  function render(state, theme, dt = 0.016) {
    if (!cssWidth || !cssHeight) return;
    if (screenDensity !== (window.devicePixelRatio || 1)) resize(cssWidth, cssHeight);
    const m = getMetrics(logicalW, logicalH);
    const stage = getStageForPalier(state.palier || 1);
    paintScenery(m, stage, theme, state.trackId);

    ctx.clearRect(0, 0, logicalW, logicalH);
    ctx.save();

    if (state.shakeTimer > 0 && !reduceMotion) {
      const mag = state.shakeMag * (state.shakeTimer / 0.22);
      ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag);
    }

    const beatFrac = state.beatPhase % 1;
    const kickPulse = Math.pow(Math.max(0, 1 - beatFrac * 2.4), 2);
    const eqBands = getEqBands(state.songTimeSec, state.bpm, state.combo, state.overdrive);

    drawBridge(m, state, stage, beatFrac, kickPulse, eqBands);

    const frontWave = getActiveWave(state);
    const active = state.waves.filter((w) => !w.resolved).sort((a, b) => b.z - a.z);
    for (const wave of active) {
      drawRunicSeals(m, state, wave, wave === frontWave);
    }

    const { hx, handY } = drawHeroAndPowers(m, state, dt);
    drawInkPowerVfx(m, state, hx, handY);
    drawHudOverlays(m, state);

    ctx.restore();
  }

  function laneFromCanvasPoint(state, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || !logicalW || !logicalH) return 0;
    const lx = ((clientX - rect.left) / rect.width) * logicalW;
    const ly = clientY !== undefined ? ((clientY - rect.top) / rect.height) * logicalH : logicalH * 0.72;
    const m = getMetrics(logicalW, logicalH);
    const activeWave = getActiveWave(state);
    const lanes = activeWave ? activeWave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);
    const refZ = activeWave && activeWave.z <= 1.0 && ly < m.circleY - 24 ? Math.max(0, Math.min(0.85, activeWave.z)) : 0;

    let bestLane = 0;
    let bestDist = Infinity;
    for (let i = 0; i < lanes; i++) {
      const p = project(m, i, lanes, refZ);
      const d = Math.abs(lx - p.x);
      if (d < bestDist) {
        bestDist = d;
        bestLane = i;
      }
    }
    return bestLane;
  }

  return { preload, resize, render, laneFromCanvasPoint };
}


/* === main.mjs === */
/**
 * UI, inputs and animation loop for Soundcaster and its four listening rooms.
 * - 4 Complete Multi-Genre Studio Songs (Pop-Rock, Techno/Electro, Rap/Trap, Pop-Funk — ZERO choirs!) + 700 Breeze HD Voices
 * - Relentless Monotonic Survival (never slows down on error; builds to Palier 5+ Citadel Tempest!)
 * - Zero emojis, Light & Dark themes, responsive from 320px to 1280px+
 */
const PROFILE_KEY = "eq-soundcaster-profile-v7";
const BRIDGE_CHANNEL = "englishquest-soundcaster-v1";
const frameParams = new URLSearchParams(location.search);
const embedded = window.parent !== window && frameParams.get("embed") === "1";
const hasPageCover = embedded && frameParams.get("cover") === "page";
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
      heroId: Object.hasOwn(HEROES_BY_ID, parsed.heroId) ? parsed.heroId : fallback.heroId,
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
  if (hero && Object.hasOwn(HEROES_BY_ID, hero)) out.heroId = hero;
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
    if (newScope && Object.hasOwn(HEROES_BY_ID, cfg.equippedHero) && !urlCfg.heroId &&
        !profile.customHero && !profile.runsPlayed) profile.heroId = cfg.equippedHero;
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
        renderer.preload(state);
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
    const sample = ROOMS[track.id];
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
        Afficher la prononciation et le sens dans la Galerie des échos</label>`);
    return (screen === "lobby" ? rules : "") + options;
  }

  function renderCrewDialog(hero) {
    const ornaments = collection.ownedOrnaments.map((id) => SHOP_ORNAMENTS_BY_ID[id]).filter(Boolean);
    return dialog("crew", "Choisis ton personnage", `
      <p><strong>${esc(hero.name)} · ${esc(hero.perkName)}</strong><br>${esc(hero.perkDescFr)}</p>
      <div class="bs-hero-grid">${HEROES.map((h) => `
        <button type="button" class="launch-choice bs-hero-chip" data-hero="${h.id}"
          aria-pressed="${h.id === hero.id}" title="${esc(h.perkDescFr)}">
          <img loading="lazy" decoding="async" width="72" height="72" src="${esc(artUrl(`face-${h.id}`))}" alt=""><strong>${esc(h.name)}</strong>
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
        ${hasPageCover ? "" : `<header class="eq-game-head">
          <div class="launch-cover">
            <div class="launch-cover-copy">
              <h1 class="eq-game-title">Soundcaster</h1>
              <p class="eq-game-sub"><b>Prononciation</b> <span>· Les salles de l’écho</span></p>
            </div>
            <div class="eq-game-head-vignette" aria-hidden="true">
              <img class="bs-cover-world" src="${esc(artUrl("cover-studio"))}" alt="">
            </div>
          </div>
        </header>`}
        <section class="launch-panel launch-layout" aria-label="Préparer la partie de Soundcaster">
          <div class="launch-brief">
            <div class="launch-intro"><h2>But du jeu</h2>
              <p>Écoute le mot anglais. Touche la bonne réponse quand son sceau atteint le cercle.</p>
            </div>
            <fieldset class="launch-field"><legend>Choisis ta salle</legend>
              <div class="bs-track-grid">${TRACKS.map((t) => {
                const info = ROOMS[t.id];
                return `<button type="button" class="launch-choice bs-track-card" data-track="${t.id}" aria-pressed="${track.id === t.id}">
                  <img class="launch-choice-image" src="${esc(artUrl(`thumb-${info.art}`))}" alt="">
                  <span class="launch-choice-copy"><strong>${esc(t.nameFr)}</strong><small>${esc(info.task)}</small></span>
                </button>`;
              }).join("")}</div>
            </fieldset>
            <div class="launch-tools"><button type="button" class="launch-action" id="btn-rules" aria-haspopup="dialog">Règles du jeu</button></div>
          </div>
          <section class="launch-ready" aria-label="Ta partie">
            <h2>Ta partie</h2>
            <div class="bs-ready-row">
              ${ornament ? `<span class="bs-ready-hero" aria-hidden="true">
                <img class="bs-showcase-wings" src="${esc(artUrl(ornament.artKey))}" alt="">
                <img class="bs-ready-figure" src="${esc(artUrl(`sil-${hero.id}`))}" alt="">
              </span>` : `<img class="bs-ready-face" src="${esc(artUrl(`face-${hero.id}`))}" alt="">`}
              <div><small>Personnage</small><strong>${esc(hero.name)}</strong></div>
              <button type="button" id="btn-crew" aria-haspopup="dialog" aria-label="Changer de personnage">Changer</button>
            </div>
            <p class="launch-note bs-perk"><strong>${esc(hero.perkName)}</strong> · ${esc(hero.perkDescFr)}</p>
            <div class="bs-ready-row bs-song-row">
              <span class="bs-song-icon" aria-hidden="true">${svgIcon("music")}</span>
              <div><small>Musique</small><strong id="bs-song-title">${esc(song?.title || "Voix seule")}</strong><span id="bs-song-caption">${esc(songCaption())}</span></div>
              <button type="button" id="btn-options" aria-haspopup="dialog" aria-label="Changer la musique et régler le son">Changer</button>
            </div>
            ${best ? `<p class="launch-note bs-track-rec">Record dans cette salle · ${best} points</p>` : ""}
            <button type="button" class="launch-play" id="btn-start">Jouer</button>
          </section>
        </section>
      </main>${renderModals()}${renderCrewDialog(hero)}`;

    bindCommonEvents();
    rootEl.querySelectorAll("[data-track]").forEach((button) => {
      button.addEventListener("click", (event) => {
        profile.trackId = button.dataset.track;
        playSfx("click");
        persistProfile();
        renderLobby();
        if (event.detail === 0) rootEl.querySelector(`[data-track="${profile.trackId}"]`).focus({ preventScroll: true });
      });
    });
    rootEl.querySelectorAll("[data-hero], [data-ornament]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.hero) {
          profile.heroId = button.dataset.hero;
          profile.customHero = true;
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
          <canvas id="game-canvas" class="bs-canvas" aria-label="${esc(track.nameFr)}"></canvas>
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
            receipt.state === "saved" ? `<strong>${rewardLabel(receipt.rewards)} crédités</strong> · Record dans cette salle · ${Number(receipt.personalBest)} points` :
            receipt.state === "error" ? `${esc(receipt.error)} ${receipt.retryable ? '<button id="bs-retry" type="button" class="bs-chip-btn">Réessayer</button>' : ""}` :
            receipt.state === "classroom" ? "Les réponses ont été transmises à la classe." :
            "Avec un compte, tes prochaines parties pourront te rapporter de l’XP et de l’or."}</p>` :
            `<p class="bs-summary-sub" id="bs-rewards"><strong>Gains indicatifs · ${rewardLabel(full)}</strong>
            ${full.xpEarned ? `<br>À partir de la ${FULL_REWARD_PLAYS_PER_DAY + 1}ᵉ partie de Soundcaster du jour, ce résultat vaut ${rewardLabel(reduced)}.` : ""}
          </p>`}
          <div class="bs-summary-actions">
            <button type="button" class="bs-btn-primary" id="btn-replay">${svgIcon("play")}<span>Rejouer</span></button>
            <button type="button" class="bs-chip-btn" id="btn-back-lobby">Retour au menu</button>
            ${embedded && collection.mode !== "classroom" ? `<a class="bs-chip-btn" id="bs-ranking" href="/leaderboard?game=soundcaster&amp;mode=${esc(state.trackId)}" target="_top">Classement de cette salle</a>` : ""}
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
    renderer.preload(state);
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
      readyForSite = true;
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


})();
