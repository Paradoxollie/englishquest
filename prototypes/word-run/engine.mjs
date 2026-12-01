import { WORD_RUN_BANK } from "./bank-data.mjs";
import { WORLD_WORDS } from "./world-words.mjs";

export const WORLD_H = 540;
export const GROUND_Y = 450;
export const MID_Y = 354;
export const HIGH_Y = 256;
export const PLAYER_W = 36;
export const PLAYER_H_STAND = 60;
export const PLAYER_H_SLIDE = 34;
export const COIN_GAUGE_MAX = 15;
export const RUN_POINTS = {
  coin: 10, fullGauge: 150, world: 150, boost: 35,
  letter: combo => 30 + Math.min(30, combo * 3),
  spelling: combo => 120 + Math.min(80, combo * 10),
  gate: (kind, combo) => (kind === "riddle" ? 180 : 110) + Math.min(75, combo * 10),
  stomp: (character, star) => star ? 100 : character === "atlas" ? 75 : 50,
};

export const CEFR_LABELS = ["", "A1", "A2", "A2+", "B1", "B1+", "B2", "B2+"];

const guidedSpelling = { lettersPerRow: 2, previewWords: true, modelSeconds: 3.4 };
const independentSpelling = { lettersPerRow: 3, previewWords: false, modelSeconds: 2.8 };

export function languageSupport(tier) {
  return tier <= 2 ? guidedSpelling : independentSpelling;
}

export const CHARACTERS = [
  {
    id: "maya",
    name: "Maya",
    role: "Héroïne des Mots",
    perk: "Gagne 15 % de points en plus sur les défis.",
    accent: "#ff6b6b",
    face: "/art/personnages/maya-visage.webp",
    comboMul: 1.15,
    doubleJumpMul: 1.0,
    magnetRadius: 56,
    startShield: false,
    extraAirJump: false,
  },
  {
    id: "sam",
    name: "Sam",
    role: "Éclaireur du Savoir",
    perk: "Saute plus haut au deuxième saut.",
    accent: "#3ec6e8",
    face: "/art/personnages/sam-visage.webp",
    comboMul: 1.0,
    doubleJumpMul: 1.08,
    magnetRadius: 56,
    startShield: false,
    extraAirJump: false,
  },
  {
    id: "k7",
    name: "K7",
    role: "Robot Boombox",
    perk: "Commence la course avec un bouclier.",
    accent: "#f2b53a",
    face: "/art/personnages/k7-visage.webp",
    comboMul: 1.0,
    doubleJumpMul: 1.0,
    magnetRadius: 56,
    startShield: true,
    extraAirJump: false,
  },
  {
    id: "rowan",
    name: "Rowan",
    role: "Aviateur Planeur",
    perk: "Peut enchaîner trois sauts.",
    accent: "#5bd39a",
    face: "/art/personnages/rowan-visage.webp",
    comboMul: 1.0,
    doubleJumpMul: 1.0,
    magnetRadius: 56,
    startShield: false,
    extraAirJump: true,
  },
  {
    id: "silex",
    name: "Silex",
    role: "Dragon des Cristaux",
    perk: "Attire les pièces de plus loin.",
    accent: "#f2b53a",
    face: "/art/personnages/silex-visage.webp",
    comboMul: 1.0,
    doubleJumpMul: 1.0,
    magnetRadius: 126,
    startShield: false,
    extraAirJump: false,
  },
  {
    id: "atlas",
    name: "Atlas",
    role: "Ours des Sommets",
    perk: "Bouclier au départ et bonus de points sur les rebonds.",
    accent: "#3ec6e8",
    face: "/art/personnages/atlas-visage.webp",
    comboMul: 1.1,
    doubleJumpMul: 1.0,
    magnetRadius: 56,
    startShield: true,
    extraAirJump: false,
  },
  {
    id: "ollie", name: "Ollie", role: "Éclaireuse des quais",
    perk: "Attire les pièces de plus loin.", accent: "#dba635",
    face: "/art/personnages/ollie-visage.webp",
    magnetRadius: 78,
  },
  {
    id: "alma", name: "Alma", role: "Messagère des quais",
    perk: "Gagne 10 % de points en plus sur les défis.", accent: "#25645d",
    face: "/art/personnages/alma-visage.webp",
    comboMul: 1.1,
  },
  {
    id: "basile", name: "Basile", role: "Limier des archives",
    perk: "Attire les pièces de plus loin.", accent: "#b76a27",
    face: "/art/personnages/basile-visage.webp",
    magnetRadius: 100,
  },
  {
    id: "brune", name: "Brune", role: "Gardienne des archives",
    perk: "Commence la course avec un bouclier.", accent: "#903d42",
    face: "/art/personnages/brune-visage.webp",
    startShield: true,
  },
  {
    id: "juno", name: "Juno", role: "Batteuse de Studio Minuit",
    perk: "Saute plus haut au deuxième saut.", accent: "#975b96",
    face: "/art/personnages/juno-visage.webp",
    doubleJumpMul: 1.08,
  },
  {
    id: "iona", name: "Iona", role: "Tisseuse d’aurores",
    perk: "Peut enchaîner trois sauts.", accent: "#398e8b",
    face: "/art/personnages/iona-visage.webp",
    extraAirJump: true,
  },
  {
    id: "zenith", name: "Zénith", role: "Chimère astrale",
    perk: "Peut enchaîner trois sauts.", accent: "#76548b",
    face: "/art/personnages/zenith-visage.webp",
    extraAirJump: true,
  },
  {
    id: "leo", name: "Léo", role: "Skateur des quais",
    perk: "Saute plus haut au deuxième saut.", accent: "#2b6cb0",
    face: "/art/personnages/leo-visage.webp",
    doubleJumpMul: 1.08,
  },
  {
    id: "toby", name: "Toby", role: "Renard messager",
    perk: "Attire les pièces de plus loin.", accent: "#dd6b20",
    face: "/art/personnages/toby-visage.webp",
    magnetRadius: 96,
  },
  {
    id: "ollie-chef", name: "Ollie Maître-Chef", role: "Chef étoilé des quais",
    perk: "Gagne 12 % de points en plus sur les défis.", accent: "#c53030",
    face: "/art/personnages/ollie-chef-visage.webp",
    comboMul: 1.12,
  },
  {
    id: "nora", name: "Nora", role: "Apothicaire de la serre",
    perk: "Commence la course avec un bouclier.", accent: "#2f855a",
    face: "/art/personnages/nora-visage.webp",
    startShield: true,
  },
  {
    id: "milo", name: "Milo", role: "Gardien des lettres",
    perk: "Gagne 15 % de points en plus sur les défis.", accent: "#d69e2e",
    face: "/art/personnages/milo-visage.webp",
    comboMul: 1.15,
  },
  {
    id: "yuki", name: "Yuki", role: "Chouette des archives",
    perk: "Peut enchaîner trois sauts.", accent: "#64748b",
    face: "/art/personnages/yuki-visage.webp",
    extraAirJump: true,
  },
  {
    id: "sora", name: "Sora", role: "Aviatrice des toits",
    perk: "Peut enchaîner trois sauts.", accent: "#e53e3e",
    face: "/art/personnages/sora-visage.webp",
    extraAirJump: true,
  },
  {
    id: "vega", name: "Vega", role: "Capitaine céleste",
    perk: "Attire les pièces de plus loin et gagne 10 % de bonus.", accent: "#3182ce",
    face: "/art/personnages/vega-visage.webp",
    comboMul: 1.1,
    magnetRadius: 105,
  },
  {
    id: "griff", name: "Griff", role: "Griffon royal",
    perk: "Bouclier au départ et triple saut royal.", accent: "#d49b3d",
    face: "/art/personnages/griff-visage.webp",
    startShield: true,
    extraAirJump: true,
  },
];

export const SHOP_BOOSTS = [
  { id: "shield", name: "Bouclier", icon: "shield", cost: 15, desc: "Absorbe 1 erreur ou ennemi" },
  { id: "magnet", name: "Aimant or", icon: "magnet", cost: 20, desc: "Attire les pièces de plus loin" },
  { id: "zen", name: "Lecture Zen", icon: "zen", cost: 20, desc: "Ralenti lecture extra-calme" },
];

export const SHOP_COSMETICS = [
  { id: "crown", name: "Couronne 3D", icon: "crown", cost: 40, desc: "Couronne royale sur ton héros" },
  { id: "wings", name: "Ailes d’étoile", icon: "wings", cost: 60, desc: "Ailes dorées animées" },
  { id: "rainbow", name: "Sillage stellaire", icon: "spark", cost: 80, desc: "Traînée d’étincelles arc-en-ciel" },
];

export const BIOMES = [
  {
    id: "quais", name: "Les Quais de Londres", en: "London Quays",
    backdrop: "art/worlds/quays.webp",
    skyZenith: "#1c4a75", skyMid: "#6cb8d4", skyHorizon: "#ffe4a1", fog: "#d9c6a3",
    grass: "#e6c786", dirt: "#8c3c27", brick: "#b85435", water: "#1d7ea8",
  },
  {
    id: "archives", name: "Les Archives Royales", en: "Royal Archives",
    backdrop: "art/worlds/archives.webp",
    skyZenith: "#1a2840", skyMid: "#395270", skyHorizon: "#d9a959", fog: "#2a3548",
    grass: "#d49b3d", dirt: "#54321c", brick: "#78492a", water: "#1e3a5f",
  },
  {
    id: "studio", name: "Le Studio de Londres", en: "London Broadcast",
    backdrop: "art/worlds/studio.webp",
    skyZenith: "#12213d", skyMid: "#294e7a", skyHorizon: "#d94f3d", fog: "#242c44",
    grass: "#f2b53a", dirt: "#7a2323", brick: "#a8332f", water: "#18365c",
  },
  {
    id: "observatoire", name: "L’Observatoire Boréal", en: "Aurora Observatory",
    backdrop: "art/worlds/observatory.webp",
    skyZenith: "#0c1836", skyMid: "#1b4a6e", skyHorizon: "#5bd39a", fog: "#162d47",
    grass: "#79e3c6", dirt: "#2d3c59", brick: "#455b82", water: "#1e567a",
  },
];

export const MYSTERY_REWARDS = [
  "star",
  "coinrain",
  "magnet",
  "double",
  "triple",
  "shield",
  "heart",
  "purse",
];

const GRAVITY = 1720;
const JUMP_VY = -635;
const DOUBLE_JUMP_VY = -615;
const SPRING_VY = -855;
const BOUNCY_PAD_VY = -770;
const STOMP_VY = -515;
const FAST_FALL_VY = 685;
const COYOTE_TIME = 0.12;
const JUMP_BUFFER = 0.13;

function shuffle(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function createLaneBag() {
  return { remaining: [], last: -1, streak: 0 };
}

// Two of each height per draw of six. Learners can encounter a height twice
// without being able to infer the third answer from the first two positions.
function nextLane(bag, rng) {
  if (!bag.remaining.length) {
    const lanes = shuffle([0, 1, 2, 0, 1, 2], rng);
    if (lanes[0] === bag.last && (bag.streak === 2 || lanes[1] === bag.last)) {
      const other = lanes.findIndex(lane => lane !== bag.last);
      [lanes[0], lanes[other]] = [lanes[other], lanes[0]];
    }
    bag.remaining = lanes;
  }
  const lane = bag.remaining.shift();
  bag.streak = lane === bag.last ? bag.streak + 1 : 1;
  bag.last = lane;
  return lane;
}

function placeAnswers(state, choices) {
  const arranged = shuffle(choices.filter(choice => !choice.correct), state.rng);
  const correct = choices.find(choice => choice.correct);
  arranged.splice(nextLane(state.quizLanes, state.rng), 0, correct);
  return arranged;
}

export function getCharacterSpec(id) {
  const character = CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
  return { comboMul: 1, doubleJumpMul: 1, magnetRadius: 56, startShield: false, extraAirJump: false, ...character };
}

// The slope of log(speed) increases with active play time, so each minute
// adds a larger percentage. At top speed, longer and closer obstacle chains
// continue the progression. Study, corrections and pauses stop this clock.
export function speedForTime(seconds) {
  const minutes = Math.min(8, Math.max(0, seconds) / 60);
  return 250 * Math.min(6.4, Math.exp(minutes * (0.22 + 0.022 * minutes)));
}

// A portrait display shows at least 430 track units ahead of the hero. At
// this pace a visible letter leaves time to recognise it and change two lanes.
const MAX_LETTER_SPEED = 510;

// Authored introductory routes can contain two obstacles. As active playing
// time increases, extend each route to this minimum number of obstacles.
export function trailLengthForTime(seconds) {
  if (seconds < 165) return 1;
  if (seconds < 285) return 2;
  return Math.min(7, 3 + Math.floor((seconds - 285) / 60));
}

// The runner lengthens its stride as the landscape speeds up. This also lets
// the deliberate reading slowdown carry through to the feet.
export function strideCyclesPerSecond(speed) {
  return Math.min(2.72, speed / (64 + speed * 0.28));
}

export function computeWordRunRewards(state) {
  const solved = state.wordsCompleted + state.gatesSolved + state.riddlesSolved;
  const perf = Math.min(1.5, solved / 6 + (state.world - 1) * 0.12);
  if (solved <= 0 && state.coins < 5) return { xp: 0, gold: 0 };
  const xp = Math.max(2, Math.min(40, Math.round(25 * perf * 1.15)));
  const gold = Math.min(3, Math.floor(xp / 12));
  return { xp, gold };
}

// ---------- Rich Pedagogical French Mistake Explainer (English Quest Coach!) ----------
export function buildGrammarExplanation(prompt, answer, chosen) {
  const a = (answer || "").toLowerCase().trim();
  const c = (chosen || "").toLowerCase().trim();
  const p = prompt || "";

  if (a === "a" || a === "an" || a === "the") {
    if (a === "an") return "On utilise « an » (au lieu de « a ») devant un son voyelle (a, e, i, o, u ou h muet) pour la première mention.";
    if (a === "a") return "On utilise « a » pour parler d’un élément non encore identifié (première mention) devant un son consonne.";
    return "On utilise « the » quand on parle d’un élément précis, déjà connu ou unique dans la situation.";
  }
  if (a === "is" || a === "are" || a === "am") {
    return a === "am" ? "Avec « I », le verbe « be » au présent est toujours « am »."
      : a === "is" ? "Avec un sujet singulier (he, she, it, un nom singulier), on utilise « is »."
      : "On utilise « are » avec you (tu ou vous), we, they ou un nom pluriel.";
  }
  if (a === "was" || a === "were") {
    return a === "was" ? "Au prétérit de « be », on utilise « was » avec I / he / she / it (singulier)."
      : "Au prétérit de « be », on utilise « were » avec you (tu ou vous), we, they ou un nom pluriel.";
  }
  if (a === "do" || a === "does" || a === "did" || a === "don't" || a === "doesn't" || a === "didn't") {
    if (a.startsWith("did")) return "Pour une question ou négation au passé (prétérit), on utilise l’auxiliaire « did / didn’t » + base verbale.";
    if (a.startsWith("does")) return "À la 3e personne du singulier (he / she / it) au présent simple, on utilise « does / doesn’t ».";
    return "Au présent simple (I / you / we / they), on utilise l’auxiliaire « do / don’t ».";
  }
  if (a === "have" || a === "has" || a === "had") {
    if (a === "has") return "À la 3e personne du singulier (he / she / it), on utilise « has » (et non « have »).";
    if (a === "had") return "Pour une action antérieure au passé (past perfect / prétérit), on utilise « had ».";
    return "Avec I / you / we / they (ou après un modal), on utilise « have ».";
  }
  if (a === "some" || a === "any") {
    return a === "some"
      ? "On utilise « some » dans les phrases affirmatives (et les offres polies) pour une quantité indéfinie."
      : "On utilise « any » dans les phrases négatives et les questions ouvertes.";
  }
  if (a === "much" || a === "many") {
    return a === "many"
      ? "On utilise « many » devant un nom dénombrable au pluriel (qu’on peut compter : books, apples…)."
      : "On utilise « much » devant un nom indénombrable (qu’on ne compte pas : water, time, money…).";
  }
  if (a === "since" || a === "for") {
    return a === "since"
      ? "On utilise « since » devant un point de départ précis dans le temps (since Monday, since 2020)."
      : "On utilise « for » devant une durée (for two hours, for three years).";
  }
  if (a === "in" || a === "on" || a === "at") {
    return a === "at" ? "« at » indique un point précis (une heure : at 8:00, un lieu ponctuel : at school)."
      : a === "on" ? "« on » s’emploie pour une surface ou un jour précis (on Monday, on the table)."
      : "« in » s’emploie pour un espace fermé, une ville, un mois ou une année (in Paris, in July).";
  }
  if (/^(must|should|can|could|may|might|would|will)$/.test(a)) {
    const tips = {
      must: "« must » exprime une obligation forte ou une certitude.",
      should: "« should » sert à donner un conseil ou une recommandation (« devrait »).",
      can: "« can » exprime la capacité ou la permission au présent.",
      could: "« could » exprime une capacité passée ou une demande polie.",
      might: "« might » exprime une possibilité incertaine (« il se peut que »).",
      may: "« may » exprime la permission formelle ou une possibilité.",
      would: "« would » s’utilise pour le conditionnel ou une demande polie.",
      will: "« will » exprime le futur ou une décision prise sur le moment.",
    };
    return tips[a];
  }
  if (c && p.includes("___")) {
    return `Dans cette phrase, « ${c} » ne convient pas au contexte grammatical : la forme attendue est « ${answer} ».`;
  }
  return `La forme correcte attendue ici est « ${answer} ». Observe bien le sujet et le temps de la phrase !`;
}

export function buildCoachCardForCrest(ch, choice) {
  const answer = ch.answer.toLowerCase() === "no article" ? "∅" : ch.answer;
  const filledSentence = ch.prompt.includes("___") ? ch.prompt.replace("___", `[${answer}]`) : "";
  let why;
  if (ch.subKind === "grammar") {
    why = ch.hintFr || buildGrammarExplanation(ch.prompt, ch.answer, choice?.en);
  } else if (ch.subKind === "context") {
    why = ch.translation || ch.hintFr;
  } else if (ch.kind === "riddle") {
    why = `${ch.hintFr} La réponse est « ${ch.answer} » (${ch.answerFr}).`;
  } else {
    why = `« ${ch.answerFr} » se dit « ${ch.answer} » en anglais.`;
    if (choice?.fr) why += ` « ${choice.en} » signifie « ${choice.fr} ».`;
  }
  return {
    kind: ch.kind === "riddle" ? "Énigme" : ch.subKind === "grammar" ? "Grammaire" : "Vocabulaire",
    prompt: ch.prompt, filledSentence, chosenEn: choice?.en ?? "Entre les passages",
    chosenFr: choice?.fr ?? "Aucune pancarte traversée", answerEn: ch.answer, answerFr: ch.answerFr,
    why, course: ch.course, retryTip: ch.example ? `Autre exemple · ${ch.example}` : "",
  };
}

export function buildCoachCardForSpell(ch, wrongChar) {
  const expected = ch.word[ch.progress];
  const pattern = ch.word.split("").map((l, idx) => (idx < ch.progress ? l : idx === ch.progress ? `[${l}]` : "·")).join(" ");
  return {
    kind: "Épellation",
    prompt: `Épeler « ${ch.fr} » en anglais`,
    filledSentence: `${pattern}  (${ch.word.toLowerCase()})`,
    chosenEn: wrongChar || "Aucune lettre",
    chosenFr: wrongChar ? "lettre touchée" : "rangée manquée",
    answerEn: expected,
    answerFr: `lettre n°${ch.progress + 1} de « ${ch.word.toLowerCase()} »`,
    why: wrongChar
      ? `Tu as touché « ${wrongChar} ». Le mot « ${ch.word.toLowerCase()} » prend un « ${expected} » à cette place.`
      : `Tu es passé entre les lettres. Pour épeler « ${ch.word.toLowerCase()} », traverse le « ${expected} » de la prochaine rangée.`,
    retryTip: "Reprends la course et attrape cette lettre sur le parcours.",
    isLastHeart: false,
  };
}

// Drawing a new card also records it when a player restarts before the result
// screen. Reviews are deliberate repeats. New cards exhaust their own pool.
function makeDeck(state, group, rows, identity, needsReview) {
  const cards = new Map(rows.map(row => [identity(row), row]));
  const bucket = state.tier + "/" + group;
  const reviewed = new Set();
  let seen = new Set();
  return () => {
    const saved = state.drawHistory?.read(bucket);
    if (Array.isArray(saved)) seen = new Set(saved.filter(key => cards.has(key)));
    const keys = [...cards.keys()];
    const reviews = keys.filter(key => !reviewed.has(key) && needsReview(cards.get(key)));
    let candidates = reviews.length ? reviews : keys.filter(key => !seen.has(key));
    if (!candidates.length) {
      const last = [...seen].at(-1);
      candidates = keys.length > 1 ? keys.filter(key => key !== last) : keys;
      seen.clear();
    }
    const key = candidates[Math.floor(state.rng() * candidates.length)];
    if (reviews.length) reviewed.add(key);
    seen.delete(key);
    seen.add(key);
    state.drawHistory?.write(bucket, [...seen]);
    return cards.get(key);
  };
}

function isGrammarReview(review, row) {
  return review.has("grammar:" + row[1]) ||
    (row[6]?.original && review.has("grammar:" + row[6].original)) || review.has("gate:" + row[3]);
}

function getDecks(state) {
  if (state.decks) return state.decks;
  const tier = state.tier;
  const { spell, gates, riddles } = state.bank;
  const review = state.reviewKeys;
  const gateDecks = {};
  for (const kind of ["grammar", "vocab", "family"]) {
    const pool = gates[tier].filter(row => row[0] === kind &&
      (kind !== "vocab" || row[3].toLowerCase() !== row[4].toLowerCase()));
    if (pool.length) gateDecks[kind] = makeDeck(state, kind, pool, row => row[1],
      row => kind === "grammar" ? isGrammarReview(review, row) : review.has("gate:" + row[3]));
  }
  state.decks = {
    spell: makeDeck(state, "spell", spell[tier], row => row[0], row => review.has("spell:" + row[0])),
    gates: gateDecks,
    riddles: makeDeck(state, "riddle", riddles[tier], row => row[0], row => review.has("riddle:" + row[2])),
    byPlace: {},
  };
  return state.decks;
}

function nextGateKind(state, decks) {
  if (!state.gateKinds.length) {
    const kinds = shuffle(Object.keys(decks), state.rng);
    const hasGrammarReview = !state.lastGateKind && state.reviewKeys.size && state.bank.gates[state.tier]
      .some(row => row[0] === "grammar" && isGrammarReview(state.reviewKeys, row));
    const first = state.lastGateKind ? kinds.find(kind => kind !== state.lastGateKind)
      : state.mode === "words" || hasGrammarReview ? "grammar" : "vocab";
    const at = kinds.indexOf(first);
    if (at > 0) [kinds[0], kinds[at]] = [kinds[at], kinds[0]];
    state.gateKinds = kinds;
  }
  state.lastGateKind = state.gateKinds.shift();
  return state.lastGateKind;
}

function nextChallengeKind(mode, stageInWorld) {
  if (mode === "letters") return "spell";
  if (mode === "words") return "gate";
  if (mode === "riddles") return "riddle";
  return stageInWorld === 0 ? "spell" : stageInWorld === 1 ? "gate" : "riddle";
}

function pickChallenge(state) {
  const tier = state.tier;
  const kind = nextChallengeKind(state.mode, state.stageInWorld);

  const recallDue = kind === "riddle" && state.recallWord;
  const dueIdx = recallDue ? -1 : state.retryQueue.findIndex(r => r.due <= state.challengeCount && r.kind === kind);
  if (dueIdx >= 0) {
    const { challenge } = state.retryQueue.splice(dueIdx, 1)[0];
    if (challenge.choices) challenge.choices = placeAnswers(state, challenge.choices);
    return challenge;
  }

  const decks = getDecks(state);
  if (kind === "spell") {
    let siteWord = null;
    if (state.mode === "adventure" && Math.floor((state.world - 1) / BIOMES.length) % 2 === 0) {
      const place = BIOMES[state.biomeIndex].id;
      decks.byPlace[place] ??= makeDeck(state, place, WORLD_WORDS[place][tier - 1], row => row.word,
        row => state.reviewKeys.has("usage:" + row.word) || state.reviewKeys.has("spell:" + row.word.toUpperCase()));
      siteWord = decks.byPlace[place]();
    }
    const [word, fr, tag] = siteWord
      ? [siteWord.word.toUpperCase(), siteWord.fr, BIOMES[state.biomeIndex].name]
      : decks.spell();
    return {
      id: ++state.serial,
      kind: "spell",
      key: "spell:" + word,
      tier,
      word,
      fr,
      tag,
      siteWord,
      showModel: Boolean(siteWord) || languageSupport(tier).previewWords,
      progress: 0,
      missedCurrentCount: 0,
      hintOpen: false,
      done: false,
    };
  }
  if (kind === "gate") {
    const focus = nextGateKind(state, decks.gates);
    const [subKind, prompt, hintFr, answer, answerFr, decoys, support] = decks.gates[focus]();
    const choices = placeAnswers(state, [{ en: answer, fr: answerFr, correct: true, eliminated: false },
      ...decoys.map(([en, fr]) => ({ en, fr, correct: false, eliminated: false }))]);
    return {
      id: ++state.serial,
      kind: "gate",
      subKind,
      key: subKind === "grammar" ? "grammar:" + prompt : "gate:" + answer,
      tier,
      prompt,
      cue: support?.cue,
      originalPrompt: support?.original,
      course: support?.course,
      example: support?.example,
      translation: support?.translation,
      showModel: subKind === "vocab" && languageSupport(tier).previewWords,
      hintFr,
      answer,
      answerFr,
      choices,
      hintOpen: false,
      usedHint: false,
      arenaSpawned: false,
      focusAnnounced: false,
      arenaStartX: 0,
      arenaEndX: 0,
      crestX: 0,
      resolved: false,
      done: false,
    };
  }
  const recall = state.mode === "adventure" && state.recallWord;
  const [en, fr, answer, answerFr, decoys, support] = recall
    ? [recall.prompt, recall.translation, recall.word, recall.fr, recall.decoys]
    : decks.riddles();
  const choices = placeAnswers(state, [{ en: answer, fr: answerFr, correct: true, eliminated: false },
    ...decoys.map(([dEn, dFr]) => ({ en: dEn, fr: dFr, correct: false, eliminated: false }))]);
  return {
    id: ++state.serial,
    kind: "riddle",
    subKind: recall ? "context" : undefined,
    key: (recall ? "usage:" : "riddle:") + answer,
    tier,
    prompt: en,
    cue: support?.cue,
    translation: recall ? recall.translation : undefined,
    hintFr: fr,
    answer,
    answerFr,
    choices,
    hintOpen: false,
    arenaSpawned: false,
    focusAnnounced: false,
    arenaStartX: 0,
    arenaEndX: 0,
    crestX: 0,
    resolved: false,
    done: false,
  };
}

function addPopup(state, x, y, text, color = "#f2b53a", big = false) {
  state.popups.push({ id: ++state.serial, x, y, text, color, big, age: 0, life: big ? 1.2 : 0.85 });
}

function addBurst(state, x, y, color, count = 12, speed = 220) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + state.rng() * 0.4;
    const sp = speed * (0.45 + state.rng() * 0.75);
    state.particles.push({
      x, y,
      z: (state.rng() - 0.5) * 40,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 70,
      vz: (state.rng() - 0.5) * 90,
      size: 4 + state.rng() * 5,
      color,
      age: 0,
      life: 0.35 + state.rng() * 0.38,
      shape: i % 3 === 0 ? "star" : "dot",
    });
  }
  if (state.particles.length > 140) state.particles.splice(0, state.particles.length - 140);
}

function addGround(state, x, w) {
  state.platforms.push({ id: ++state.serial, x, y: GROUND_Y, w, h: 120, kind: "ground" });
}

function addLedge(state, x, y, w, kind = "ledge", extra = {}) {
  state.platforms.push({
    id: ++state.serial, x, y, baseX: x, baseY: y, w, h: 24, kind,
    phase: state.rng() * Math.PI * 2,
    amp: extra.amp || 0,
    freq: extra.freq || 2.0,
    crumbleAge: 0,
    crumbling: false,
    fallen: false,
    ...extra,
  });
}

function addSpring(state, x, y) {
  state.props.push({ id: ++state.serial, type: "spring", x, y, w: 38, h: 26, bounceAge: 1 });
}

function addBoostPad(state, x, y) {
  state.props.push({ id: ++state.serial, type: "boostpad", x, y, w: 72, h: 12, used: false });
}

function addQBlock(state, x, y) {
  state.props.push({ id: ++state.serial, type: "qblock", x, y, w: 42, h: 42, used: false, bumpAge: 1 });
}

function addArch(state, x, y) {
  state.props.push({ id: ++state.serial, type: "arch", x, y: y - 76, w: 54, h: 36, hit: false });
}

function addEnemy(state, kind, x, y, minX, maxX) {
  const speed = kind === "roller" ? -104 : kind === "flyer" ? -72 : kind === "imp" ? -68 : -58;
  state.enemies.push({
    id: ++state.serial,
    kind,
    x, y,
    baseY: y,
    w: 38,
    h: kind === "flyer" || kind === "imp" ? 34 : 32,
    vx: speed,
    vy: 0,
    minX,
    maxX,
    phase: state.rng() * Math.PI * 2,
    hopTimer: 0.4 + state.rng() * 0.9,
    spiky: kind === "spiker",
    alive: true,
    squashAge: 0,
  });
}

function addCoin(state, x, y) {
  state.items.push({ id: ++state.serial, type: "coin", sourceRound: state.challengeCount, x, y, r: 14, taken: false, vx: 0, vy: 0, bouncy: false });
}

function pickGroundEnemyKind(state) {
  if (state.world >= 4 && state.rng() < 0.5) return "spiker";
  return state.rng() < 0.5 ? "crab" : "roller";
}

function pickAirEnemyKind(state) {
  return state.rng() < 0.58 ? "flyer" : "imp";
}

function addModelApproach(state, ch) {
  if (!ch.showModel || ch.modelUntilX != null) return;
  const modelSpeed = ch.kind === "spell" ? Math.min(state.baseSpeed, MAX_LETTER_SPEED) : state.baseSpeed;
  const length = Math.ceil(modelSpeed * languageSupport(ch.tier).modelSeconds);
  addGround(state, state.frontierX, length);
  state.frontierX += length;
  ch.modelUntilX = state.frontierX;
}

function spawnLetterChunk(state, ch) {
  addModelApproach(state, ch);
  const step = ch.progress;
  const target = ch.word[step];
  // A word needs at least one physical section per remaining letter. Lay out
  // that route now; the player's last crossing determines the next letter.
  ch.rowStarts ??= [];
  if (!ch.rowStarts.length) ch.rowWidth = Math.ceil(Math.max(445, Math.min(state.baseSpeed, MAX_LETTER_SPEED) * 1.12));
  const width = ch.rowWidth;
  while (ch.rowStarts.length < ch.word.length - step) {
    const x = state.frontierX;
    const firstRow = step === 0 && !ch.rowStarts.length;
    const midInset = firstRow ? 20 : 0, highInset = firstRow ? 65 : 0;
    addGround(state, x, width);
    // Two consecutive letters can be on the same lane. Keep a continuous
    // foothold between rows when the player has already chosen that height.
    addLedge(state, x + midInset, MID_Y, width - midInset, "ledge");
    addLedge(state, x + highInset, HIGH_Y, width - highInset, "ledge");
    ch.rowStarts.push(x);
    state.frontierX += width;
  }
  const letterX = ch.rowStarts.shift() + width * (0.54 + state.rng() * 0.14);
  const targetTier = nextLane(state.letterLanes, state.rng);
  const tiers = [GROUND_Y, MID_Y, HIGH_Y];
  const otherTiers = shuffle([0, 1, 2].filter(i => i !== targetTier), state.rng);
  const decoys = shuffle([..."AEIOURSTLNMDCPBGHFWYKV"].filter(c => c !== target), state.rng);
  ch.rowX = letterX;
  const lanes = [targetTier, ...otherTiers.slice(0, languageSupport(state.tier).lettersPerRow - 1)];
  for (const [i, lane] of lanes.entries()) {
    state.items.push({
      id: ++state.serial, type: "letter", challengeId: ch.id, stepIndex: step,
      char: i === 0 ? target : decoys[i - 1], correct: i === 0,
      x: letterX, y: tiers[lane] - 32, r: 24, taken: false,
    });
  }
}

// Each biome teaches one movement in isolation before asking for a sequence.
// The same three passages can be played at any language level.
const TRAILS = [
  [
    ["La passerelle du quai", "rise"],
    ["Sous la grue", "duck"],
    ["Les deux pontons", "gap"],
  ],
  [
    ["La galerie des livres", "shelves"],
    ["Le chariot des archives", "patrol"],
    ["Le passage des relieurs", "duck", "gap"],
  ],
  [
    ["Le plateau à ressort", "spring"],
    ["La régie suspendue", "flyover", "duck"],
    ["Les pistes du studio", "boost", "gap"],
  ],
  [
    ["Le pont des constellations", "gap", "duck"],
    ["La ronde du télescope", "patrol", "gap"],
    ["Les deux failles boréales", "gap", "gap"],
  ],
];

const RETURN_TRAILS = [
  [
    ["Le ponton de la navette", "gap", "rise"],
    ["Le hangar aux canots", "duck", "patrol"],
    ["La passerelle levante", "rise", "gap"],
  ], [
    ["La réserve des atlas", "shelves", "duck"],
    ["Le convoyeur de livres", "boost", "patrol"],
    ["La galerie en travaux", "gap", "shelves"],
  ], [
    ["Les deux plateaux", "spring", "gap"],
    ["Le passage des projecteurs", "duck", "boost"],
    ["Derrière les micros", "patrol", "flyover"],
  ], [
    ["La coupole ouverte", "gap", "rise"],
    ["Le chemin des lentilles", "duck", "gap"],
    ["Le retour à la station", "patrol", "duck"],
  ],
];

const TRAIL_ACTIONS = {
  rise: "Saute vers les pièces.",
  duck: "Garde la glissade sous la poutre.",
  gap: "Saute juste avant le bord.",
  shelves: "Grimpe sur les étagères.",
  patrol: "Saute par-dessus le gardien.",
  spring: "Rebondis sur le ressort.",
  flyover: "Passe sous le gardien volant.",
  boost: "Accélère sur la flèche.",
};

function coinArc(state, x, span, lift) {
  for (let i = 0; i < 5; i++) {
    const fraction = i / 4;
    addCoin(state, x + span * (fraction - 0.5), GROUND_Y - 42 - Math.sin(Math.PI * fraction) * lift);
  }
}

function addTrailFeature(state, type, x) {
  switch (type) {
    case "rise":
      addLedge(state, x - 44, GROUND_Y - 68, 100);
      coinArc(state, x, 150, 76);
      break;
    case "duck":
      addArch(state, x, GROUND_Y);
      for (const dx of [-51, 0, 51]) addCoin(state, x + dx, GROUND_Y - 17);
      break;
    case "gap":
      coinArc(state, x, 160, 80);
      break;
    case "shelves":
      addLedge(state, x - 128, GROUND_Y - 62, 105);
      addLedge(state, x - 8, MID_Y, 145, "crumble");
      addQBlock(state, x + 53, MID_Y - 113);
      for (const dx of [18, 57, 96]) addCoin(state, x + dx, MID_Y - 41);
      break;
    case "patrol":
      addEnemy(state, pickGroundEnemyKind(state), x, GROUND_Y, x - 17, x + 17);
      coinArc(state, x, 144, 85);
      break;
    case "spring":
      addSpring(state, x - 40, GROUND_Y);
      addLedge(state, x + 75, MID_Y, 93, "bouncy");
      addLedge(state, x + 178, MID_Y - 22, 100, "moving-h", { amp: 14, freq: 1.7 });
      for (const dx of [28, 72, 116]) addCoin(state, x + dx, HIGH_Y + 9);
      break;
    case "flyover":
      addLedge(state, x - 28, HIGH_Y - 10, 100, "moving-v", { amp: 16, freq: 1.8 });
      if (state.world > BIOMES.length && state.rng() < 0.5) {
        addEnemy(state, "hopper", x, HIGH_Y - 10, x - 18, x + 18);
      } else {
        addEnemy(state, pickAirEnemyKind(state), x, MID_Y - 27, x - 45, x + 45);
      }
      for (const dx of [-45, 0, 45]) addCoin(state, x + dx, GROUND_Y - 35);
      break;
    case "boost":
      addBoostPad(state, x, GROUND_Y);
      for (const dx of [44, 84, 124]) addCoin(state, x + dx, GROUND_Y - 37);
      break;
  }
}

export function baseTrailFor(world, biomeIndex, stageInWorld) {
  const circuit = Math.floor((world - 1) / BIOMES.length);
  const routes = circuit % 2 === 0 ? TRAILS : RETURN_TRAILS;
  return routes[biomeIndex][stageInWorld];
}

function spawnTrail(state, challengeId) {
  const x0 = state.frontierX;
  const [title, ...features] = baseTrailFor(state.world, state.biomeIndex, state.stageInWorld);
  const chainLength = trailLengthForTime(state.t);
  while (features.length < chainLength) {
    const next = ["gap", "duck", "patrol"].filter(type => type !== features.at(-1));
    features.push(next[Math.floor(state.rng() * next.length)]);
  }
  // Early passages are generous. At sprint pace there is still time to land
  // and jump again, including the longer flight from a spring.
  const fastSpeed = speedForTime(state.t + 4) * 1.28;
  const lead = Math.ceil(Math.max(280, fastSpeed * 0.82));
  const secondsBetween = 0.95 + 0.10 * Math.exp(-state.t / 180);
  const spacing = Math.ceil(Math.max(455, fastSpeed * secondsBetween));
  // Account for both edges of the runner's feet. Even at boost speed simply
  // running leaves the landing surface; an ordinary jump clears the gap.
  const gapWidth = Math.ceil(PLAYER_W * 0.84 + fastSpeed * 0.17 + 3);
  const cues = [];
  let groundStart = x0;
  for (let index = 0; index < features.length; index++) {
    const type = features[index];
    const previous = cues.at(-1);
    const x = previous ? previous.x + (previous.type === "spring" ? Math.max(spacing, fastSpeed * 1.46) : spacing) : x0 + lead;
    if (type === "gap") {
      const gap = { start: x - gapWidth / 2, end: x + gapWidth / 2 };
      state.trackGaps.push(gap);
      addGround(state, groundStart, gap.start - groundStart);
      groundStart = gap.end;
    }
    addTrailFeature(state, type, x);
    cues.push({ title, action: TRAIL_ACTIONS[type], type, x, clearedX: x + Math.max(72, gapWidth / 2 + 30) });
  }
  const last = cues[cues.length - 1];
  const endX = last.x + Math.ceil(fastSpeed * (last.type === "spring" ? 2 : 1.05));
  addGround(state, groundStart, endX - groundStart);
  state.frontierX = endX;
  state.trail = { challengeId, startX: x0, endX, cues };
  const ch = state.challenge;
  recordRunEvent(state, "round", ch.subKind || ch.kind, ch.word || ch.prompt, features.join(","));
}

function addRestSection(state) {
  addGround(state, state.frontierX, 180);
  state.frontierX += 180;
}

function spawnWordArena(state, ch) {
  addModelApproach(state, ch);
  const x0 = state.frontierX;
  // Give every level a full reading approach and flat landings on all three routes.
  const textLength = ch.prompt.length + (ch.cue?.length || 0) +
    ch.choices.reduce((n, choice) => n + choice.en.length, 0);
  const extraReading = Math.min(0.75, Math.max(0, textLength - 70) / 100);
  const approachSeconds = 2.94 - 0.24 * Math.min(1, state.t / 240) + extraReading;
  const approach = Math.ceil(speedForTime(state.t + 8) * approachSeconds);
  const crestX = x0 + approach;
  const width = approach + 180;
  addGround(state, x0, width);
  addLedge(state, x0 + 24, MID_Y, width - 54, "choice-mid");
  addLedge(state, x0 + 82, HIGH_Y, width - 112, "choice-high");
  const tierYs = [HIGH_Y - 32, MID_Y - 32, GROUND_Y - 32];
  ch.choices.forEach((choice, idx) => {
    state.items.push({
      id: ++state.serial,
      type: "crest",
      challengeId: ch.id,
      choiceIndex: idx,
      label: choice.en,
      fr: choice.fr,
      correct: choice.correct,
      eliminated: Boolean(choice.eliminated),
      isRiddle: ch.kind === "riddle",
      x: crestX,
      y: tierYs[idx],
      w: 174,
      h: 48,
      taken: false,
    });
  });

  if (ch.kind === "riddle") {
    state.props.push({
      id: ++state.serial,
      type: "gate",
      challengeId: ch.id,
      x: crestX + 128,
      y: 90,
      w: 36,
      h: GROUND_Y - 90,
      shattered: false,
    });
  }

  ch.arenaSpawned = true;
  ch.arenaStartX = x0 + 28;
  ch.crestX = crestX;
  ch.arenaEndX = crestX + 95;
  state.frontierX = x0 + width;
}

function ensureWorldAhead(state) {
  if (state.challenge && state.trail?.challengeId !== state.challenge.id) {
    spawnTrail(state, state.challenge.id);
  }
  state.trailCue = state.trail?.cues.find(cue => state.player.x < cue.clearedX) ?? null;
  const lookAhead = state.player.x + 980;
  const current = state.challenge;
  if (current?.kind === "spell" && !current.done) {
    const nextStart = current.rowStarts?.[0] ?? state.frontierX;
    if (current.rowX == null && nextStart < lookAhead) spawnLetterChunk(state, current);
    return;
  }
  while (state.frontierX < lookAhead) {
    const ch = state.challenge;
    if (!ch || ch.done) {
      addRestSection(state);
      continue;
    }
    if (!ch.arenaSpawned) {
      spawnWordArena(state, ch);
    } else {
      addRestSection(state);
    }
  }
}

function recordEntry(state, entry) {
  if (entry.kind === "Grammaire") state.reviewKeys.delete("gate:" + entry.en);
  state.journal.push(entry);
  if (state.journal.length > 80) state.journal.shift();
  if (entry.ok) state.reviewKeys.delete(entry.key);
  else state.reviewKeys.add(entry.key);
}

function recordSpelling(state, ch, finished) {
  // Keep an unfinished word available in the notebook if the player leaves after an error.
  const previous = state.journal.findIndex(entry => entry.spellAttempt === ch.id);
  if (previous >= 0) state.journal.splice(previous, 1);
  const assisted = Boolean(ch.usedHint || ch.mistakes);
  recordEntry(state, { key: ch.key, spellAttempt: ch.id, en: ch.word.toLowerCase(), fr: ch.fr,
    kind: "Épellation", ok: finished && !assisted, assisted: finished && assisted });
}

function emitEvent(state, kind, payload = {}) {
  state.events.push({ kind, ...payload });
}

function scoreGain(state, raw) {
  const mul = state.charSpec.comboMul * (state.doubleTimer > 0 ? 2 : 1);
  return Math.round(raw * mul);
}

// Store score-bearing contacts and actual answers. Date is the active physics
// clock, so opening the notebook, pausing or reading a correction earns nothing.
function recordRunEvent(state, kind, ...detail) {
  const at = Math.round(state.t * 1000);
  if (state.scoreDoubled && state.doubleTimer <= 0) {
    state.scoreEvents.push([at, "double-off"]);
    state.scoreDoubled = false;
  }
  state.scoreEvents.push([at, kind, ...detail]);
}

function collectCoin(state, count = 1, x = state.player.x, y = state.player.y - 34) {
  state.coins += count;
  state.score += count * RUN_POINTS.coin * (state.doubleTimer > 0 ? 2 : 1);
  state.coinGauge += count;
  while (state.coinGauge >= COIN_GAUGE_MAX) {
    state.coinGauge -= COIN_GAUGE_MAX;
    emitEvent(state, "gauge");
    addBurst(state, state.player.x, state.player.y - 38, "#f2b53a", 22, 270);
    if (state.hearts < 3) {
      state.hearts++;
      addPopup(state, x, y - 24, "15 PIÈCES -> +1 CŒUR !", "#ff6b6b", true);
      state.toast = { text: "15 pièces ! +1 cœur restauré !", kind: "good", until: state.t + 2.4 };
      emitEvent(state, "heart");
    } else if (!state.shield) {
      state.shield = true;
      addPopup(state, x, y - 24, "15 PIÈCES -> BOUCLIER !", "#3ec6e8", true);
      state.toast = { text: "15 pièces ! Bouclier d’énergie activé !", kind: "good", until: state.t + 2.4 };
    } else {
      state.score += RUN_POINTS.fullGauge;
      addPopup(state, x, y - 24, "15 PIÈCES -> +150 !", "#f2b53a", true);
      state.toast = { text: "15 pièces ! Super bonus +150 points !", kind: "good", until: state.t + 2.2 };
    }
  }
}

function triggerMysteryReward(state, bx, by) {
  const candidates = MYSTERY_REWARDS.filter(r => {
    if (r === state.lastMysteryReward) return false;
    if (r === "heart" && state.hearts >= 3) return false;
    if (r === "shield" && state.shield) return false;
    return true;
  });
  const reward = candidates[Math.floor(state.rng() * candidates.length)] || "coinrain";
  state.lastMysteryReward = reward;
  recordRunEvent(state, "prize", reward);

  switch (reward) {
    case "star":
      state.starTimer = 6.5;
      addBurst(state, bx, by, "#f2b53a", 24, 300);
      addPopup(state, bx, by - 22, "ÉTOILE INVINCIBLE !", "#f2b53a", true);
      state.toast = { text: "Étoile invincible (6,5 s) ! Éjecte tous les ennemis !", kind: "good", until: state.t + 2.6 };
      emitEvent(state, "gauge");
      break;
    case "coinrain":
      for (let i = 0; i < 8; i++) {
        state.items.push({
          id: ++state.serial, type: "coin", sourceRound: state.challengeCount,
          x: bx + 20 + i * 26, y: by - 12, r: 14, taken: false,
          vx: 110 + i * 18, vy: -320 - (i % 3) * 75, bouncy: true,
        });
      }
      addPopup(state, bx, by - 22, "PLUIE DE PIÈCES !", "#f2b53a", true);
      state.toast = { text: "Jackpot ! Fontaine de 8 anneaux dorés !", kind: "good", until: state.t + 2.2 };
      emitEvent(state, "block");
      break;
    case "magnet":
      state.tempMagnetTimer = 10.0;
      addBurst(state, bx, by, "#3ec6e8", 18, 250);
      addPopup(state, bx, by - 22, "SUPER AIMANT !", "#3ec6e8", true);
      state.toast = { text: "Super Aimant (10 s) ! Les pièces viennent à toi !", kind: "good", until: state.t + 2.4 };
      emitEvent(state, "block");
      break;
    case "double":
      state.doubleTimer = 12.0;
      state.scoreDoubled = true;
      addBurst(state, bx, by, "#f2b53a", 18, 250);
      addPopup(state, bx, by - 22, "SCORE x2 !", "#f2b53a", true);
      state.toast = { text: "Multiplicateur x2 activé pendant 12 s !", kind: "good", until: state.t + 2.4 };
      emitEvent(state, "block");
      break;
    case "triple":
      state.tripleJumpTimer = 12.0;
      state.player.jumpsLeft = Math.max(state.player.jumpsLeft, 2);
      addBurst(state, bx, by, "#5bd39a", 18, 250);
      addPopup(state, bx, by - 22, "TRIPLE SAUT !", "#5bd39a", true);
      state.toast = { text: "Plume Triple-Saut (12 s) ! Jusqu’à 3 sauts aériens !", kind: "good", until: state.t + 2.4 };
      emitEvent(state, "block");
      break;
    case "shield":
      state.shield = true;
      addPopup(state, bx, by - 22, "BOUCLIER !", "#3ec6e8", true);
      state.toast = { text: "Bouclier d’énergie activé !", kind: "good", until: state.t + 2.2 };
      emitEvent(state, "block");
      break;
    case "heart":
      state.hearts = Math.min(3, state.hearts + 1);
      addPopup(state, bx, by - 22, "+1 CŒUR !", "#ff6b6b", true);
      state.toast = { text: "+1 cœur restauré !", kind: "good", until: state.t + 2.2 };
      emitEvent(state, "heart");
      break;
    default: {
      collectCoin(state, 5, bx, by - 16);
      addPopup(state, bx, by - 22, "+5 PIÈCES !", "#f2b53a", true);
      state.toast = { text: "Bourse trouvée · 5 pièces", kind: "good", until: state.t + 2.0 };
      emitEvent(state, "block");
      break;
    }
  }
}

function completeChallenge(state, solved) {
  const ch = state.challenge;
  ch.done = true;
  state.challengeCount++;
  state.inFocus = false;
  state.input.dashHeld = false;

  if (ch.kind === "spell") state.recallWord = ch.siteWord;
  if ((!solved || ch.mistakes > 0 || ch.usedHint) && !ch.siteWord) {
    const clone = ch.kind === "spell"
      ? { ...ch, id: ++state.serial, progress: 0, rowX: null, rowStarts: [], modelUntilX: null, missedCurrentCount: 0, usedHint: false, hintOpen: false, mistakes: 0, done: false }
      : {
          ...ch,
          id: ++state.serial,
          arenaSpawned: false,
          focusAnnounced: false,
          hintOpen: false,
          usedHint: false,
          mistakes: 0,
          resolved: false,
          done: false,
          modelUntilX: null,
          choices: ch.choices.map(c => ({ ...c, eliminated: false })),
        };
    // Revisit an earlier context at the middle gate, keeping the last gate
    // available for the word discovered in the current world.
    state.retryQueue.push({ due: state.challengeCount + 2, kind: ch.subKind === "context" ? "gate" : ch.kind, challenge: clone });
  }
  if (solved) {
    state.turboTimer = 0.72;
  }

  state.stageInWorld++;
  if (state.stageInWorld >= 3) {
    state.stageInWorld = 0;
    state.world++;
    state.biomeIndex = (state.biomeIndex + 1) % BIOMES.length;
    state.recallWord = null;
    state.worldBanner = { text: "MONDE " + state.world + " · " + BIOMES[state.biomeIndex].name, until: state.t + 2.6 };
    emitEvent(state, "world", { world: state.world });
    if (solved) {
      state.stars++;
      state.score += scoreGain(state, RUN_POINTS.world);
      if (state.hearts < 3) {
        state.hearts++;
        addPopup(state, state.player.x, state.player.y - 82, "+1 CŒUR", "#ff6b6b", true);
        state.worldBanner.text += " · +1 cœur";
        emitEvent(state, "heart");
      }
    }
  }

  state.challenge = pickChallenge(state);
}

function hurtPlayer(state, message, cause, { learning = false } = {}) {
  if (!learning && state.player.invuln > 0) return false;
  if (!learning) recordRunEvent(state, "hit");
  state.combo = 0;
  if (state.shield) {
    state.shield = false;
    state.player.invuln = 1.65;
    state.shake = 0.22;
    addBurst(state, state.player.x, state.player.y - 30, "#3ec6e8", 16, 260);
    addPopup(state, state.player.x, state.player.y - 70, "BOUCLIER !", "#3ec6e8", true);
    state.toast = { text: "Bouclier absorbé ! Tu continues.", kind: "warn", until: state.t + 2.0 };
    emitEvent(state, "hurt");
    return false;
  }
  state.hearts--;
  state.player.invuln = 1.75;
  state.shake = 0.28;
  addBurst(state, state.player.x, state.player.y - 30, "#ff6b6b", 18, 260);
  emitEvent(state, "hurt");
  if (message) state.toast = { text: message, kind: "bad", until: state.t + 2.8 };
  if (state.hearts <= 0) {
    state.endReason = cause || "Plus de cœurs disponibles.";
    if (!learning || !state.coachOnError) state.phase = "over";
    return true;
  }
  return false;
}

function learningMistake(state, card) {
  const hadShield = state.shield;
  const pendingEnd = hurtPlayer(state, "Un cœur perdu.", "Dernier cœur perdu sur un défi d’anglais.", { learning: true });
  emitEvent(state, "wrong");
  card.hearts = state.hearts;
  card.shieldUsed = hadShield;
  card.isLastHeart = pendingEnd;
  if (pendingEnd && state.challenge.kind === "spell") card.retryTip = "Tu retrouveras ce mot dans ton carnet de fin de course.";
  if (!state.coachOnError) return;
  state.phase = "coach";
  state.coachCard = card;
  state.coachPendingEnd = pendingEnd;
  state.input.jumpBuffer = 0;
  state.input.jumpHeld = false;
  state.input.diveHeld = false;
  state.input.dashHeld = false;
  emitEvent(state, "coach", { card });
}

export function dismissCoach(state) {
  if (state.phase !== "coach") return;
  state.coachCard = null;
  if (state.coachPendingEnd || state.hearts <= 0) {
    state.phase = "over";
    return;
  }
  state.phase = "run";
  if (state.challenge.resolved) completeChallenge(state, false);
  // Generous post-coach grace invulnerability so hero never gets hit immediately on resume!
  state.player.invuln = Math.max(state.player.invuln, 1.8);
}

export function createRun({
  level = 1,
  mode = "adventure",
  character = "maya",
  startPlace = BIOMES[0].id,
  boosts = [],
  cosmetics = [],
  reviewKeys = [],
  drawHistory = null,
  coachOnError = true,
  rng = Math.random,
  bank = WORD_RUN_BANK,
} = {}) {
  const startLevel = Math.max(1, Math.min(7, Math.trunc(Number(level)) || 1));
  const biomeIndex = Math.max(0, BIOMES.findIndex(place => place.id === startPlace));
  const charSpec = getCharacterSpec(character);
  const boostSet = new Set(boosts || []);
  const cosmeticSet = new Set(cosmetics || []);

  const state = {
    bank,
    rng,
    coachOnError,
    scoreEvents: [],
    scoreDoubled: false,
    coachCard: null,
    coachPendingEnd: false,
    startLevel,
    tier: startLevel,
    mode,
    character: charSpec.id,
    charSpec,
    boosts: boostSet,
    cosmetics: cosmeticSet,
    phase: "run",
    t: 0,
    world: 1,
    biomeIndex,
    recallWord: null,
    stageInWorld: 0,
    challengeCount: 0,
    gateKinds: [],
    lastGateKind: null,
    letterLanes: createLaneBag(),
    quizLanes: createLaneBag(),
    baseSpeed: speedForTime(0),
    speed: speedForTime(0),
    inFocus: false,
    hoverChoiceIndex: -1,
    turboTimer: 0,
    starTimer: 0,
    tempMagnetTimer: 0,
    doubleTimer: 0,
    tripleJumpTimer: 0,
    lastMysteryReward: "",
    score: 0,
    coins: 0,
    coinGauge: 0,
    stars: 0,
    hearts: 3,
    shield: charSpec.startShield || boostSet.has("shield"),
    baseMagnetRadius: Math.max(charSpec.magnetRadius, boostSet.has("magnet") ? 168 : 0),
    magnetRadius: Math.max(charSpec.magnetRadius, boostSet.has("magnet") ? 168 : 0),
    zenReading: boostSet.has("zen"),
    combo: 0,
    maxCombo: 0,
    wordsCompleted: 0,
    gatesSolved: 0,
    riddlesSolved: 0,
    stomps: 0,
    hitstop: 0,
    shake: 0,
    serial: 0,
    frontierX: 0,
    trackGaps: [],
    trail: null,
    trailCue: null,
    decks: null,
    drawHistory,
    retryQueue: [],
    reviewKeys: new Set(reviewKeys),
    journal: [],
    platforms: [],
    props: [],
    enemies: [],
    items: [],
    particles: [],
    popups: [],
    events: [],
    toast: null,
    worldBanner: { text: "MONDE 1 · " + BIOMES[biomeIndex].name, until: 2.2 },
    endReason: "",
    challenge: null,
    input: { jumpHeld: false, diveHeld: false, dashHeld: false, jumpBuffer: 0 },
    player: {
      x: 130,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      strideCycle: 0,
      coyote: COYOTE_TIME,
      jumpsLeft: 2,
      slideTimer: 0,
      dropTimer: 0,
      invuln: 0,
      spinAngle: 0,
      cheerTimer: 0,
      scarf: Array.from({ length: 5 }, (_, i) => ({ x: 130 - i * 6.5, y: GROUND_Y - 40 })),
    },
  };

  addGround(state, -120, 540);
  recordRunEvent(state, "start", state.shield);
  state.frontierX = 420;
  state.challenge = pickChallenge(state);
  ensureWorldAhead(state);
  return state;
}

export function pressJump(state) {
  if (state.phase !== "run") return;
  state.input.jumpHeld = true;
  state.input.jumpBuffer = JUMP_BUFFER;
}

export function releaseJump(state) {
  if (!state.input.jumpHeld || state.phase !== "run") return;
  state.input.jumpHeld = false;
  if (state.player.vy < -230) {
    state.player.vy *= 0.56;
  }
}

export function pressDive(state) {
  if (state.phase !== "run") return;
  state.input.diveHeld = true;
  const p = state.player;
  if (p.onGround) {
    if (p.y < GROUND_Y - 12) {
      // From the high lane, the middle platform is reached in about 0.22 s.
      // A single press should pass through the current platform only.
      const choosingLane = state.inFocus || (state.challenge?.kind === "spell" && !state.trailCue);
      p.dropTimer = choosingLane ? 0.14 : 0.24;
      p.onGround = false;
      p.y += 6;
      p.vy = 240;
    } else {
      p.slideTimer = 0.52;
    }
  } else {
    p.vy = Math.max(p.vy, FAST_FALL_VY);
    p.dropTimer = 0.16;
  }
}

export function releaseDive(state) {
  state.input.diveHeld = false;
}

export function setDash(state, active) {
  if (state.phase !== "run") return;
  if (active && !state.input.dashHeld && state.inFocus) {
    emitEvent(state, "dash");
  }
  state.input.dashHeld = Boolean(active);
}

export function isModelOnApproach(state) {
  const ch = state.challenge;
  return Boolean(ch?.showModel && !ch.resolved && (ch.kind !== "spell" || ch.progress === 0) &&
    (ch.modelUntilX == null || state.player.x < ch.modelUntilX));
}

export function toggleChallengeHint(state) {
  const ch = state.challenge;
  if (!ch || state.trailCue || !["run", "study"].includes(state.phase)) return;
  if (ch.kind === "spell" || isModelOnApproach(state)) {
    const studying = state.phase !== "study";
    state.phase = studying ? "study" : "run";
    ch.hintOpen = studying;
    if (studying) {
      // Studying the pair while it is being introduced is part of the lesson.
      if (!isModelOnApproach(state)) ch.usedHint = true;
      state.input.jumpBuffer = 0;
      state.input.jumpHeld = state.input.diveHeld = state.input.dashHeld = false;
    }
    return;
  }
}

function maxAirJumps(state) {
  return (state.tripleJumpTimer > 0 || state.charSpec.extraAirJump) ? 2 : 1;
}

function executeJump(state) {
  const p = state.player;
  if (p.onGround || p.coyote > 0) {
    p.vy = JUMP_VY;
    p.onGround = false;
    p.coyote = 0;
    p.jumpsLeft = maxAirJumps(state);
    p.slideTimer = 0;
    addBurst(state, p.x, p.y, "#eef2f8", 6, 110);
    emitEvent(state, "jump", { double: false });
    return true;
  }
  if (p.jumpsLeft > 0) {
    p.vy = DOUBLE_JUMP_VY * state.charSpec.doubleJumpMul;
    p.jumpsLeft--;
    p.slideTimer = 0;
    p.spinAngle = Math.PI * 2;
    const burstColor = state.tripleJumpTimer > 0 ? "#5bd39a" : state.charSpec.accent || "#f2b53a";
    addBurst(state, p.x, p.y - 10, burstColor, 10, 160);
    emitEvent(state, "jump", { double: true });
    return true;
  }
  return false;
}

export function filledChallengePrompt(ch) {
  const word = ch.answer.toLowerCase() === "no article" ? "" : ch.answer;
  return ch.prompt.replace("___", word).replace(/ {2,}/g, " ").trim();
}

function crossWordGate(state, ch, chosenItem) {
  ch.resolved = true;
  state.hoverChoiceIndex = -1;
  const choice = chosenItem ? ch.choices[chosenItem.choiceIndex] : null;
  recordRunEvent(state, "choice", choice?.en ?? null);
  const entry = {
    key: ch.key, en: ch.answer, fr: ch.translation || ch.answerFr, prompt: ch.prompt, cue: ch.cue,
    kind: ch.subKind === "context" ? "Mot en contexte" : ch.kind === "riddle" ? "Énigme" : ch.subKind === "grammar" ? "Grammaire" : "Vocabulaire",
    sentence: ch.prompt.includes("___") ? filledChallengePrompt(ch) : "",
    ok: Boolean(choice?.correct),
    assisted: false,
  };
  if (ch.originalPrompt) state.reviewKeys.delete("grammar:" + ch.originalPrompt);
  recordEntry(state, entry);
  if (!choice?.correct) {
    state.combo = 0;
    ch.mistakes = 1;
    learningMistake(state, buildCoachCardForCrest(ch, choice));
    if (state.phase === "run") completeChallenge(state, false);
    return;
  }

  chosenItem.taken = true;
  state.combo++;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  const pts = scoreGain(state, RUN_POINTS.gate(ch.kind, state.combo));
  state.score += pts;
  collectCoin(state, ch.kind === "riddle" ? 4 : 2, chosenItem.x, chosenItem.y - 20);
  state.player.cheerTimer = 0.9;
  if (ch.kind === "riddle") {
    state.riddlesSolved++;
    for (const pr of state.props) {
      if (pr.type === "gate" && pr.challengeId === ch.id) {
        pr.shattered = true;
        addBurst(state, pr.x, GROUND_Y - 120, "#f2b53a", 28, 340);
      }
    }
  } else {
    state.gatesSolved++;
  }
  addBurst(state, chosenItem.x, chosenItem.y, "#5bd39a", 22, 270);
  addPopup(state, chosenItem.x, chosenItem.y - 28, "✓ +" + pts + " !", "#5bd39a", true);
  state.toast = { text: ch.prompt.includes("___") ? filledChallengePrompt(ch) : ch.answer + " · " + ch.answerFr, kind: "good", until: state.t + 2.4 };
  emitEvent(state, "word", { word: ch.answer });
  completeChallenge(state, true);
}

function tickOne(state, dt) {
  state.events = [];
  if (state.phase !== "run") return;

  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    return;
  }

  state.t += dt;
  state.baseSpeed = speedForTime(state.t);
  state.shake = Math.max(0, state.shake - dt);
  state.turboTimer = Math.max(0, state.turboTimer - dt);
  state.starTimer = Math.max(0, state.starTimer - dt);
  state.tempMagnetTimer = Math.max(0, state.tempMagnetTimer - dt);
  state.doubleTimer = Math.max(0, state.doubleTimer - dt);
  state.tripleJumpTimer = Math.max(0, state.tripleJumpTimer - dt);
  state.magnetRadius = state.tempMagnetTimer > 0 ? Math.max(210, state.baseMagnetRadius) : state.baseMagnetRadius;

  if (state.toast && state.t >= state.toast.until) state.toast = null;
  if (state.worldBanner && state.t >= state.worldBanner.until) state.worldBanner = null;

  for (const pl of state.platforms) {
    if (pl.kind === "moving-v") {
      pl.y = pl.baseY + Math.sin(state.t * pl.freq + pl.phase) * pl.amp;
    } else if (pl.kind === "moving-h") {
      pl.x = pl.baseX + Math.sin(state.t * pl.freq + pl.phase) * pl.amp;
    } else if (pl.kind === "crumble" && pl.crumbling && !pl.fallen) {
      pl.crumbleAge += dt;
      if (pl.crumbleAge >= 0.58) {
        pl.fallen = true;
        addBurst(state, pl.x + pl.w / 2, pl.y, "#c9864c", 10, 160);
      }
    }
  }

  const p = state.player;
  const ch = state.challenge;
  const inDecision = Boolean(
    ch && (ch.kind === "gate" || ch.kind === "riddle") && ch.arenaSpawned && !ch.resolved &&
    p.x >= ch.arenaStartX && p.x <= ch.arenaEndX
  );
  state.inFocus = inDecision;

  if (inDecision && !ch.focusAnnounced) {
    ch.focusAnnounced = true;
    emitEvent(state, "focus_enter", { kind: ch.kind, subKind: ch.subKind, prompt: ch.prompt });
  }

  let speedFactor = 1.0;
  if (inDecision) {
    if (state.input.dashHeld) speedFactor = 1.28;
    else if (state.zenReading) speedFactor = 0.27;
    else if (ch.kind === "riddle") speedFactor = 0.34;
    else if (ch.subKind === "grammar") speedFactor = 0.36;
    else speedFactor = 0.43;
  } else if (state.starTimer > 0) {
    speedFactor = 1.22;
  } else if (state.turboTimer > 0) {
    speedFactor = 1.26;
  }
  const trackSpeed = state.baseSpeed * speedFactor;
  const targetSpeed = ch?.kind === "spell" && !state.trailCue ? Math.min(trackSpeed, MAX_LETTER_SPEED) : trackSpeed;
  const wasRunning = p.onGround && p.slideTimer <= 0;
  state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 8);

  p.invuln = Math.max(0, p.invuln - dt);
  p.slideTimer = Math.max(0, p.slideTimer - dt);
  p.dropTimer = Math.max(0, p.dropTimer - dt);
  p.cheerTimer = Math.max(0, p.cheerTimer - dt);
  p.coyote = p.onGround ? COYOTE_TIME : Math.max(0, p.coyote - dt);
  p.spinAngle = Math.max(0, p.spinAngle - dt * 13);

  if (state.input.jumpBuffer > 0) {
    state.input.jumpBuffer = Math.max(0, state.input.jumpBuffer - dt);
    if (executeJump(state)) state.input.jumpBuffer = 0;
  }

  const prevY = p.y;
  p.x += state.speed * dt;
  p.vy += GRAVITY * dt;
  p.y += p.vy * dt;

  if ((state.starTimer > 0 || state.cosmetics.has("rainbow")) && Math.floor(state.t * 30) !== Math.floor((state.t - dt) * 30)) {
    const colors = ["#ff6b6b", "#f2b53a", "#5bd39a", "#3ec6e8", "#eef2f8"];
    state.particles.push({
      x: p.x - 14,
      y: p.y - 26 + (state.rng() - 0.5) * 18,
      z: (state.rng() - 0.5) * 18,
      vx: -45, vy: (state.rng() - 0.5) * 30, vz: 0,
      size: 5.5, color: colors[Math.floor(state.t * 18) % colors.length],
      age: 0, life: 0.34, shape: "star",
    });
  }

  let landed = false;
  if (p.vy >= 0) {
    for (const plat of state.platforms) {
      if (plat.fallen) continue;
      if (p.x + PLAYER_W * 0.42 < plat.x || p.x - PLAYER_W * 0.42 > plat.x + plat.w) continue;
      if (plat.kind !== "ground" && p.dropTimer > 0) continue;
      if (prevY <= plat.y + 12 && p.y >= plat.y) {
        if (plat.kind === "bouncy") {
          p.y = plat.y;
          p.vy = BOUNCY_PAD_VY;
          p.onGround = false;
          p.jumpsLeft = maxAirJumps(state);
          addBurst(state, p.x, plat.y, "#ff6b6b", 10, 170);
          emitEvent(state, "spring");
          break;
        }
        if (plat.kind === "crumble") plat.crumbling = true;
        if (!p.onGround && p.vy > 220) {
          addBurst(state, p.x, plat.y, "#eef2f8", 5, 90);
        }
        p.y = plat.y;
        p.vy = 0;
        p.onGround = true;
        p.jumpsLeft = 1 + maxAirJumps(state);
        landed = true;
        break;
      }
    }
  }
  if (!landed) p.onGround = false;

  if (p.y > WORLD_H + 45) {
    hurtPlayer(state, "Oups ! Un trou sur la route (-1 cœur).", "Chute dans un précipice.");
    if (state.phase === "run") {
      const safePlat = state.platforms.find(pl => pl.kind === "ground" && pl.x + pl.w > p.x + 40);
      if (safePlat) p.x = Math.max(p.x, safePlat.x + 30);
      else addGround(state, p.x - 40, 260);
      p.y = GROUND_Y - 120;
      p.vy = -260;
      p.jumpsLeft = 1;
    }
  }

  if (state.input.diveHeld && p.onGround && p.y >= GROUND_Y - 1) {
    p.slideTimer = Math.max(p.slideTimer, dt);
  }
  if (p.onGround && p.slideTimer <= 0) {
    if (wasRunning) {
      p.strideCycle = (p.strideCycle + strideCyclesPerSecond(state.speed) * dt) % 1;
    } else {
      // Land on the other supporting foot, never on a suspended running pose.
      p.strideCycle = p.strideCycle < 0.5 ? 0.5 : 0;
    }
  }
  const curH = p.slideTimer > 0 ? PLAYER_H_SLIDE : PLAYER_H_STAND;
  const pLeft = p.x - PLAYER_W * 0.45;
  const pRight = p.x + PLAYER_W * 0.45;
  const pTop = p.y - curH;
  const pBot = p.y;

  // Props
  for (const prop of state.props) {
    if (prop.bounceAge < 1) prop.bounceAge = Math.min(1, prop.bounceAge + dt * 4);
    if (prop.bumpAge < 1) prop.bumpAge = Math.min(1, prop.bumpAge + dt * 5);

    if (prop.type === "spring") {
      const sLeft = prop.x - prop.w / 2, sRight = prop.x + prop.w / 2;
      const sTop = prop.y - prop.h;
      if (pRight > sLeft && pLeft < sRight && pBot >= sTop - 4 && pBot <= prop.y + 10 && p.vy >= -40) {
        p.y = sTop;
        p.vy = SPRING_VY;
        p.onGround = false;
        p.jumpsLeft = maxAirJumps(state);
        p.slideTimer = 0;
        prop.bounceAge = 0;
        addBurst(state, prop.x, sTop, "#f2b53a", 10, 180);
        emitEvent(state, "spring");
      }
    } else if (prop.type === "boostpad" && !prop.used) {
      if (pRight > prop.x - 32 && pLeft < prop.x + 32 && Math.abs(pBot - prop.y) < 16) {
        prop.used = true;
        state.turboTimer = Math.max(state.turboTimer, 1.35);
        recordRunEvent(state, "boost");
        state.score += scoreGain(state, RUN_POINTS.boost);
        addBurst(state, prop.x, prop.y - 10, "#3ec6e8", 12, 220);
        addPopup(state, prop.x, prop.y - 42, "TURBO !", "#3ec6e8", false);
        emitEvent(state, "dash");
      }
    } else if (prop.type === "qblock") {
      const bLeft = prop.x - prop.w / 2, bRight = prop.x + prop.w / 2;
      const bTop = prop.y - prop.h / 2, bBot = prop.y + prop.h / 2;
      if (!prop.used && pRight > bLeft && pLeft < bRight && pTop <= bBot + 4 && pTop >= bTop && p.vy < 0) {
        prop.used = true;
        prop.bumpAge = 0;
        p.vy = 110;
        addBurst(state, prop.x, bTop, "#f2b53a", 14, 210);
        triggerMysteryReward(state, prop.x, bTop);
      }
      if (p.vy >= 0 && pRight > bLeft + 3 && pLeft < bRight - 3 && prevY <= bTop + 10 && p.y >= bTop) {
        p.y = bTop;
        p.vy = 0;
        p.onGround = true;
        p.jumpsLeft = 1 + maxAirJumps(state);
      }
    } else if (prop.type === "arch" && !prop.hit) {
      const aLeft = prop.x - prop.w / 2, aRight = prop.x + prop.w / 2;
      const aTop = prop.y, aBot = prop.y + prop.h;
      if (pRight > aLeft + 6 && pLeft < aRight - 6 && pTop < aBot - 4 && pBot > aTop + 4) {
        prop.hit = true;
        if (state.starTimer > 0) {
          addBurst(state, prop.x, prop.y + 18, "#f2b53a", 14, 240);
          emitEvent(state, "stomp");
        } else {
          hurtPlayer(state, "Poutre basse ! Glisse dessous (↓) ou saute par-dessus.", "Collision avec une poutre basse.");
        }
      }
    }
  }

  // Enemies
  for (const en of state.enemies) {
    if (!en.alive) {
      en.squashAge += dt;
      continue;
    }
    en.x += en.vx * dt;
    if (en.x < en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); }
    if (en.x > en.maxX) { en.x = en.maxX; en.vx = -Math.abs(en.vx); }

    if (en.kind === "hopper") {
      en.hopTimer -= dt;
      if (en.y >= en.baseY && en.hopTimer <= 0) { en.vy = -340; en.hopTimer = 1.25; }
      en.vy += 1100 * dt;
      en.y += en.vy * dt;
      if (en.y > en.baseY) { en.y = en.baseY; en.vy = 0; }
    } else if (en.kind === "flyer") {
      en.y = en.baseY + Math.sin(state.t * 3.8 + en.phase) * 26;
    } else if (en.kind === "imp") {
      en.y = en.baseY + Math.sin(state.t * 2.6 + en.phase) * 32;
    }

    const eLeft = en.x - en.w / 2, eRight = en.x + en.w / 2;
    const eTop = en.y - en.h, eBot = en.y;
    if (pRight > eLeft + 4 && pLeft < eRight - 4 && pBot > eTop + 2 && pTop < eBot - 2) {
      const starSmash = state.starTimer > 0;
      const stomping = starSmash || (!en.spiky && ((p.vy > -40 && prevY <= eTop + 22) || p.slideTimer > 0));
      if (stomping) {
        en.alive = false;
        recordRunEvent(state, "stomp", starSmash);
        state.stomps++;
        state.combo++;
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        const baseStomp = RUN_POINTS.stomp(state.character, starSmash);
        const pts = scoreGain(state, baseStomp);
        state.score += pts;
        collectCoin(state, 1, en.x, eTop - 8);
        if (!starSmash && p.slideTimer <= 0) {
          p.vy = STOMP_VY;
          p.jumpsLeft = maxAirJumps(state);
          p.onGround = false;
        }
        state.hitstop = 0.032;
        state.shake = 0.12;
        addBurst(state, en.x, eTop + 8, "#f2b53a", 14, 220);
        addPopup(state, en.x, eTop - 10, (starSmash ? "STAR +" : "BOUM +") + pts, "#f2b53a", false);
        emitEvent(state, "stomp");
      } else {
        hurtPlayer(
          state,
          en.spiky ? "Carapace à pics ! Saute par-dessus !" : "Saute SUR les ennemis pour rebondir !",
          "Un ennemi a stoppé la course."
        );
      }
    }
  }

  if (state.phase === "over") return;
  const centerY = p.y - curH * 0.5;
  if (ch?.choices && ch.arenaSpawned && !ch.resolved && p.x >= ch.crestX) {
    const crossed = state.items.find(item => item.type === "crest" && item.challengeId === ch.id && Math.abs(item.y - centerY) <= 31);
    crossWordGate(state, ch, crossed);
    if (state.phase !== "run") return;
  }

  let hitTargetLetter = null;
  let hitDecoyLetter = null;

  for (const item of state.items) {
    if (item.taken) continue;

    if (item.type === "coin") {
      if (item.bouncy) {
        item.x += item.vx * dt;
        item.vy += 1200 * dt;
        item.y += item.vy * dt;
        if (item.y > GROUND_Y - 18) {
          item.y = GROUND_Y - 18;
          item.vy = -Math.abs(item.vy) * 0.48;
          item.vx *= 0.82;
          if (Math.abs(item.vy) < 60) { item.bouncy = false; item.vx = 0; item.vy = 0; }
        }
      }
      const dx = p.x - item.x, dy = centerY - item.y;
      const d2 = dx * dx + dy * dy;
      if (state.magnetRadius > 0 && d2 < state.magnetRadius * state.magnetRadius && d2 > 1) {
        // At sprint speed the ring must also close the distance covered by
        // the runner this frame, or it can trail the hero for entire worlds.
        const pull = Math.min(1, dt * (12 + state.speed / Math.sqrt(d2)));
        item.x += dx * pull;
        item.y += dy * pull;
        item.bouncy = false;
      }
      if (d2 < (item.r + 26) * (item.r + 26)) {
        item.taken = true;
        recordRunEvent(state, "ring", item.sourceRound);
        collectCoin(state, 1, item.x, item.y);
        addBurst(state, item.x, item.y, "#f2b53a", 6, 120);
        emitEvent(state, "coin");
      }
    } else if (item.type === "letter" && ch?.kind === "spell" && item.challengeId === ch.id && item.x === ch.rowX &&
               p.x >= ch.rowX && Math.abs(centerY - item.y) <= 31) {
      if (item.correct) hitTargetLetter = item;
      else hitDecoyLetter = item;
    }
  }

  if (ch?.kind === "spell" && ch.rowX != null && p.x >= ch.rowX) {
    recordRunEvent(state, "letter", hitTargetLetter?.char ?? hitDecoyLetter?.char ?? null);
    ch.rowX = null;
    if (!hitTargetLetter && !hitDecoyLetter) {
      ch.missedCurrentCount++;
      ch.mistakes = (ch.mistakes || 0) + 1;
      recordSpelling(state, ch, false);
      state.combo = 0;
      learningMistake(state, buildCoachCardForSpell(ch, null));
      if (state.phase !== "run") return;
    }
  }

  if (hitTargetLetter && ch && ch.kind === "spell") {
    hitTargetLetter.taken = true;
    const stepNum = ch.progress;
    ch.progress++;
    ch.missedCurrentCount = 0;
    state.combo++;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.score += scoreGain(state, RUN_POINTS.letter(state.combo));
    addBurst(state, hitTargetLetter.x, hitTargetLetter.y, "#f2b53a", 14, 210);
    addPopup(state, hitTargetLetter.x, hitTargetLetter.y - 20, hitTargetLetter.char + " !", "#f2b53a", true);
    emitEvent(state, "letter", { step: stepNum });

    if (ch.progress >= ch.word.length) {
      state.wordsCompleted++;
      const bonus = scoreGain(state, RUN_POINTS.spelling(state.combo));
      state.score += bonus;
      collectCoin(state, 3, p.x, p.y - 50);
      p.cheerTimer = 0.9;
      state.hitstop = 0.04;
      addBurst(state, p.x, p.y - 40, "#5bd39a", 24, 300);
      addPopup(state, p.x, p.y - 78, ch.word + " +" + bonus + " !", "#5bd39a", true);
      state.toast = { text: "✓ " + ch.word.toLowerCase() + " = " + ch.fr + " (+3 pièces)", kind: "good", until: state.t + 2.8 };
      recordSpelling(state, ch, true);
      emitEvent(state, "word", { word: ch.word.toLowerCase() });
      completeChallenge(state, true);
    }
  } else if (hitDecoyLetter && ch && ch.kind === "spell") {
    hitDecoyLetter.taken = true;
    state.combo = 0;
    ch.missedCurrentCount++;
    ch.mistakes = (ch.mistakes || 0) + 1;
    recordSpelling(state, ch, false);
    state.shake = 0.1;
    addBurst(state, hitDecoyLetter.x, hitDecoyLetter.y, "#ff6b6b", 10, 170);
    addPopup(state, hitDecoyLetter.x, hitDecoyLetter.y - 18, "Pas " + hitDecoyLetter.char + " !", "#ff6b6b", false);
    learningMistake(state, buildCoachCardForSpell(ch, hitDecoyLetter.char));
    if (state.phase !== "run") return;
  }

  const anchorX = p.x - 7;
  const anchorY = p.y - curH + 17;
  p.scarf[0].x = anchorX;
  p.scarf[0].y = anchorY;
  for (let i = 1; i < p.scarf.length; i++) {
    const prev = p.scarf[i - 1], seg = p.scarf[i];
    seg.x = prev.x - 6.8;
    const targetY = prev.y + Math.sin(state.t * 15 - i * 0.85) * 2.2 - p.vy * 0.0055;
    seg.y += (targetY - seg.y) * Math.min(1, dt * 24);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.z = (pt.z || 0) + (pt.vz || 0) * dt;
    pt.vy += 680 * dt;
    if (pt.age >= pt.life) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const po = state.popups[i];
    po.age += dt;
    po.y -= 42 * dt;
    if (po.age >= po.life) state.popups.splice(i, 1);
  }

  const cullX = p.x - 420;
  state.platforms = state.platforms.filter(pl => !pl.fallen && pl.x + pl.w > cullX);
  state.props = state.props.filter(pr => pr.x + pr.w > cullX);
  state.enemies = state.enemies.filter(en => en.x + 80 > cullX && en.squashAge < 0.6);
  state.items = state.items.filter(it => !it.taken && it.x + 140 > cullX);
  ensureWorldAhead(state);
}

export function stepRun(state, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0 || state.phase !== "run") return [];
  const allEvents = [];
  let rem = Math.min(seconds, 0.08);
  while (rem > 0.0001 && state.phase === "run") {
    const slice = Math.min(1 / 120, rem);
    tickOne(state, slice);
    if (state.events.length) allEvents.push(...state.events);
    rem -= slice;
  }
  return allEvents;
}
