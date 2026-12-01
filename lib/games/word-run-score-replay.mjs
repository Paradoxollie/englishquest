import {
  BIOMES, CHARACTERS, COIN_GAUGE_MAX, MYSTERY_REWARDS, RUN_POINTS,
  baseTrailFor, getCharacterSpec, trailLengthForTime,
} from "../../prototypes/word-run/engine.mjs";
import { WORD_RUN_BANK } from "../../prototypes/word-run/bank-data.mjs";
import { WORLD_WORDS } from "../../prototypes/word-run/world-words.mjs";

const modes = ["adventure", "letters", "words", "riddles"];
const lessons = new Map();
const coinsOnFeature = { rise: 5, gap: 5, patrol: 5, duck: 3, shelves: 3, spring: 3, flyover: 3, boost: 3 };

function answersFor(level) {
  if (lessons.has(level)) return lessons.get(level);
  const gates = new Map();
  const riddles = new Map();
  const contexts = new Map();
  const words = new Set(WORD_RUN_BANK.spell[level].map(row => row[0]));
  for (const [kind, prompt, , answer, fr, wrong] of WORD_RUN_BANK.gates[level]) {
    if (kind === "vocab" && answer.toLowerCase() === fr.toLowerCase()) continue;
    gates.set(kind + "/" + prompt, [answer, ...wrong.map(choice => choice[0])]);
  }
  for (const [prompt, , answer, , wrong] of WORD_RUN_BANK.riddles[level])
    riddles.set(prompt, [answer, ...wrong.map(choice => choice[0])]);
  for (const place of BIOMES) for (const word of WORLD_WORDS[place.id][level - 1])
    contexts.set(word.prompt, [word.word, ...word.decoys.map(choice => choice[0])]);
  const tier = { gates, riddles, contexts, words };
  lessons.set(level, tier);
  return tier;
}

function loadRound(state, level, mode, place, at, kind, question, path) {
  if (typeof kind !== "string" || typeof path !== "string" || path.length > 70 || typeof question !== "string" || question.length > 240) return null;
  const index = state.rounds;
  const stage = index % 3;
  const world = 1 + Math.floor(index / 3);
  const biome = (place + world - 1) % BIOMES.length;
  const base = baseTrailFor(world, biome, stage).slice(1);
  const features = path.split(",");
  // Times in the trace are rounded to the nearest millisecond. A route can
  // have been generated on either side of a new chain-length threshold.
  const lengths = [at - 1, at + 1].map(time => Math.max(base.length, trailLengthForTime(time / 1000)));
  if (!lengths.includes(features.length) || !base.every((feature, i) => feature === features[i])) return null;
  for (let i = base.length; i < features.length; i++) {
    if (!["gap","duck","patrol"].includes(features[i]) || features[i] === features[i - 1]) return null;
  }
  const type = {spell: "letters", vocab: "words", family: "words", grammar: "words", riddle: "riddles", context: "riddles"}[kind];
  const format = mode === "adventure" ? ["letters","words","riddles"][stage] : mode;
  const review = mode === "adventure" && stage === 1 && kind === "context" && state.missedContexts.has(question);
  if (!type || (format !== type && !review)) return null;
  const bank = answersFor(level);
  let choices = null;
  if (kind === "spell") {
    const teachingPlaceWord = mode === "adventure" && Math.floor((world - 1) / BIOMES.length) % 2 === 0;
    const local = teachingPlaceWord && WORLD_WORDS[BIOMES[biome].id][level - 1].find(row => row.word.toUpperCase() === question);
    const possibleReview = state.drawnWords.has(question);
    if (teachingPlaceWord ? !local && !possibleReview : !bank.words.has(question)) return null;
    state.contextPrompt = local ? local.prompt : null;
    state.contextDue = Boolean(local && !possibleReview);
    if (!teachingPlaceWord) state.drawnWords.add(question);
  } else {
    if (kind === "context") {
      choices = bank.contexts.get(question);
      if (mode !== "adventure" || !choices || (!review && question !== state.contextPrompt)) return null;
    } else {
      if (mode === "adventure" && stage === 2 && state.contextDue) return null;
      choices = kind === "riddle" ? bank.riddles.get(question) : bank.gates.get(kind + "/" + question);
      if (!choices) return null;
    }
  }
  return {
    stage, kind, question, choices, at, extraTravelMs: (features.length - 1) * 450,
    lastLetter: null, pos: 0, done: false,
    rings: features.reduce((count, feature) => count + coinsOnFeature[feature], 0),
    boxes: features.filter(feature => feature === "shelves").length,
    pads: features.filter(feature => feature === "boost").length,
    enemies: features.filter(feature => feature === "patrol" || feature === "flyover").length,
  };
}

// Replay only discrete score-bearing contacts. The work is linear in contacts,
// independent of animation frame rate. No submitted score, reward, combo or
// correct flag is used to determine the result.
export function replayWordRun(input) {
  if (!input || !Number.isSafeInteger(input.level) || input.level < 1 || input.level > 7 ||
      !modes.includes(input.mode) || !CHARACTERS.some(hero => hero.id === input.character) ||
      !Number.isSafeInteger(input.ms) || input.ms < 0 || input.ms > 7_200_000 ||
      !Number.isSafeInteger(input.score) || input.score < 0 ||
      !Array.isArray(input.events) || input.events.length < 2 ||
      input.events.length > Math.min(50_000, 16 + Math.ceil(input.ms / 1000) * 14)) return null;
  const place = BIOMES.findIndex(biome => biome.id === input.startPlace);
  if (place < 0) return null;
  const hero = getCharacterSpec(input.character);
  const start = input.events[0];
  if (!Array.isArray(start) || start.length !== 3 || start[0] !== 0 || start[1] !== "start" ||
      typeof start[2] !== "boolean" || (hero.startShield && !start[2])) return null;
  const state = {
    score: 0, solved: 0, correctLetters: 0, combo: 0, gauge: 0, hearts: 3, shield: start[2],
    doubled: false, doubleUntil: -1, starUntil: -1, invulnerableUntil: -1, lastPrize: "", lastAt: 0,
    rounds: 0, contextPrompt: null, contextDue: false, drawnWords: new Set(), missedContexts: new Set(), round: null, rings: [],
  };
  function points(raw) {
    state.score += Math.round(raw * hero.comboMul * (state.doubled ? 2 : 1));
  }
  function coins(count) {
    state.score += RUN_POINTS.coin * count * (state.doubled ? 2 : 1);
    state.gauge += count;
    if (state.gauge < COIN_GAUGE_MAX) return;
    state.gauge -= COIN_GAUGE_MAX;
    if (state.hearts < 3) state.hearts++;
    else if (!state.shield) state.shield = true;
    else state.score += RUN_POINTS.fullGauge;
  }
  function hit() {
    state.combo = 0;
    state.invulnerableUntil = state.lastAt + (state.shield ? 1650 : 1750);
    if (state.shield) state.shield = false;
    else state.hearts--;
  }
  function solved(round) {
    round.done = true;
    state.solved++;
    if (round.stage !== 2) return;
    points(RUN_POINTS.world);
    state.hearts = Math.min(3, state.hearts + 1);
  }
  for (let i = 1; i < input.events.length; i++) {
    const event = input.events[i];
    if (!Array.isArray(event) || event.length < 2 || event.length > 5 || state.hearts <= 0) return null;
    const [at, kind, value] = event;
    if (!Number.isSafeInteger(at) || at < state.lastAt || at > input.ms + 20) return null;
    state.lastAt = at;
    if (kind === "double-off") {
      if (event.length !== 2 || !state.doubled || at < state.doubleUntil - 1) return null;
      state.doubled = false;
      continue;
    }
    if (state.doubled && at > state.doubleUntil + 1) return null;
    if (kind === "round") {
      if (event.length !== 5 || (state.round ? !state.round.done : at !== 0)) return null;
      state.round = loadRound(state, input.level, input.mode, place, at, value, event[3], event[4]);
      if (!state.round) return null;
      state.rings.push(state.round.rings);
      state.rounds++;
      continue;
    }
    const round = state.round;
    if (!round || (at < round.at + 120 && !(kind === "ring" && value < state.rounds - 1))) return null;
    switch (kind) {
      case "letter": {
        if (event.length !== 3 || round.kind !== "spell" || round.done ||
            at - round.at < 1380 + round.extraTravelMs || (round.lastLetter !== null && at - round.lastLetter < 550)) return null;
        round.lastLetter = at;
        if (value !== round.question[round.pos]) {
          if (value !== null && (typeof value !== "string" || !/^[AEIOURSTLNMDCPBGHFWYKV]$/.test(value))) return null;
          hit();
          break;
        }
        state.correctLetters++;
        round.pos++;
        points(RUN_POINTS.letter(++state.combo));
        if (round.pos === round.question.length) {
          points(RUN_POINTS.spelling(state.combo));
          coins(3);
          solved(round);
        }
        break;
      }
      case "choice": {
        if (event.length !== 3 || !round.choices || round.done || at - round.at < 2800 + round.extraTravelMs ||
            (value !== null && !round.choices.includes(value))) return null;
        round.done = true;
        if (value !== round.choices[0]) {
          if (round.kind === "context") state.missedContexts.add(round.question);
          hit();
          break;
        }
        const riddle = round.kind === "riddle" || round.kind === "context";
        points(RUN_POINTS.gate(riddle ? "riddle" : "gate", ++state.combo));
        coins(riddle ? 4 : 2);
        solved(round);
        break;
      }
      case "ring":
        // A magnet can trail an earlier ring until the player slows to read.
        if (event.length !== 3 || !Number.isSafeInteger(value) || value < 0 || value >= state.rings.length || --state.rings[value] < 0) return null;
        coins(1);
        break;
      case "boost":
        if (event.length !== 2 || --round.pads < 0) return null;
        points(RUN_POINTS.boost);
        break;
      case "stomp":
        if (event.length !== 3 || --round.enemies < 0 || typeof value !== "boolean" ||
            (value ? at > state.starUntil + 1 : at < state.starUntil - 1)) return null;
        state.combo++;
        points(RUN_POINTS.stomp(input.character, value));
        coins(1);
        break;
      case "prize":
        if (event.length !== 3 || --round.boxes < 0 || !MYSTERY_REWARDS.includes(value) || state.lastPrize === value ||
            (value === "shield" && state.shield) || (value === "heart" && state.hearts >= 3)) return null;
        state.lastPrize = value;
        if (value === "double") { state.doubled = true; state.doubleUntil = at + 12000; }
        else if (value === "star") state.starUntil = at + 6500;
        else if (value === "shield") state.shield = true;
        else if (value === "heart") state.hearts++;
        else if (value === "purse") coins(5);
        else if (value === "coinrain") state.rings[state.rounds - 1] += 8;
        break;
      case "hit":
        if (event.length !== 2 || at < state.invulnerableUntil - 1) return null;
        hit();
        break;
      default: return null;
    }
  }
  if (!state.round || state.score !== input.score) return null;
  // Learning, including progress on a last unfinished word, earns the shared
  // daily reward. Collecting coins alone cannot credit XP or gold.
  const partial = state.round.kind === "spell" && !state.round.done ? state.round.pos / state.round.question.length : 0;
  const performance = Math.min(1.5, (state.solved + partial * 0.5) / 4.5 + Math.floor(state.solved / 3) * 0.12);
  return { score: state.score, solved: state.solved, performance, recordEligible: state.solved > 0 || state.correctLetters > 0 };
}
