import { blasterPacks, type BlasterPack, type BlasterWord, type SalvoLevel } from "./blaster-cards";
import { ASSOCIATIONS_PER_SECTOR, IMPACT_MS, SECTORS_PER_FLIGHT, SHOTS_PER_SECTOR, WAVES_PER_SECTOR, WORDS_PER_SECTOR, type PatrolCounts } from "./blaster-salvo-rules";
import { knownFrench } from "./blaster-glosses";
import { preferFresh } from "./recent-items";
import { THEME_LABELS, themeDistractors, WORD_FAMILIES } from "./space-lex-families";

interface Target { word: BlasterWord; pack: BlasterPack }
interface PatrolFeedback { word: BlasterWord; kind: "correct" | "other" | "escaped" }
export interface SalvoRound {
  target: Target;
  choices: BlasterWord[];
  kind: "picture" | "french" | "english" | "family" | "association";
}
export interface SalvoMemory { word: BlasterWord; missed: boolean; hit: boolean; associated: boolean }
interface Impact { slot: number; correct: boolean; time: number; escaped?: boolean }
export interface SalvoFlight {
  level: SalvoLevel; sector: number; lives: number;
  rounds: SalvoRound[]; step: number; wrongSlots: number[]; impact: Impact | null;
  message: string; feedback: PatrolFeedback | null; pending: Target[]; counts: PatrolCounts; combo: number; maxCombo: number;
  memory: Record<string, SalvoMemory>;
}

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const keyOf = ({ word }: Target) => word.en + "/" + word.fr;
const pair = (word: BlasterWord) => word.en + " = " + word.fr;
const wordId = (word: BlasterWord) => "mot/" + word.en.toLowerCase();
const topicId = (pack: BlasterPack) => "theme/" + (pack.theme ?? pack.id);
const historyKey = "eq-patrouille-lexique-v1";
const reviewKey = "eq-patrouille-rappels-v1";
type ReviewEntry = [pack: string, en: string, cleanRecalls: number];

function savedReviews(): ReviewEntry[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(reviewKey) ?? "[]");
    return Array.isArray(data) ? data.filter((v): v is ReviewEntry => Array.isArray(v) &&
      typeof v[0] === "string" && typeof v[1] === "string" && (v[2] === 0 || v[2] === 1)).slice(-36) : [];
  } catch { return []; }
}

export function duePatrolWord(level: SalvoLevel): Target | undefined {
  for (const [id,en] of savedReviews()) {
    const pack = blasterPacks.find(p => p.level === level && p.id === id);
    const word = pack?.words.find(w => w.en === en);
    if (pack && word) return {pack, word};
  }
}

export function recordPatrolRecall(round: SalvoRound, outcome: "miss" | "clean") {
  const {id} = round.target.pack, {en} = round.target.word;
  const entries = savedReviews();
  const index = entries.findIndex(e => e[0] === id && e[1] === en);
  if (outcome === "clean" && (index < 0 || !englishCargos(round))) return;
  const recalls = outcome === "clean" ? entries[index][2] + 1 : 0;
  if (index >= 0) entries.splice(index,1);
  if (recalls < 2) entries.push([id,en,recalls]);
  try { window.localStorage.setItem(reviewKey, JSON.stringify(entries.slice(-36))); }
  catch { /* Les rappels dans la sortie courante restent disponibles. */ }
}

export function patrolHistory(): string[] {
  try {
    const entries: unknown = JSON.parse(window.localStorage.getItem(historyKey) ?? "[]");
    return Array.isArray(entries) ? entries.filter((entry): entry is string => typeof entry === "string").slice(-256) : [];
  } catch { return []; }
}

export function rememberPatrolTarget({ word, pack }: Target) {
  const keys = [topicId(pack), wordId(word)];
  try {
    const next = [...patrolHistory().filter(item => !keys.includes(item)), ...keys].slice(-256);
    window.localStorage.setItem(historyKey, JSON.stringify(next));
  } catch { /* Le vol reste jouable hors stockage. */ }
}

export function englishCargos(round: SalvoRound) {
  return round.kind === "english" || round.kind === "association" || round.kind === "family";
}

export function patrolOrder({ kind, target: {word, pack} }: SalvoRound) {
  const domain = pack.level >= 6 ? pack.id : "";
  switch (kind) {
    case "picture":
      return { instruction: "Vise l’image qui correspond à", text: word.en, lang: "en", detail: "", detailLang: "fr" };
    case "french":
      return { instruction: "Vise la traduction française de", text: word.en, lang: "en", detail: domain, detailLang: "fr" };
    case "english":
      return { instruction: "Vise le mot anglais pour", text: word.fr, lang: "fr", detail: domain, detailLang: "fr" };
    case "association":
      return { instruction: word.art ? "Quel objet va avec cet indice ?" : "Quel mot ou quelle expression a ce sens ?", text: word.clue!, lang: "en", detail: "", detailLang: "fr" };
    case "family": {
      const family = THEME_LABELS[pack.theme!];
      return { instruction: "Vise un mot anglais de cette famille", text: family.en.toLowerCase(), lang: "en", detail: family.fr, detailLang: "fr" };
    }
  }
}

// Exclude alternative translations already present anywhere in the site's bilingual lists.
const normal = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s*\([^)]*\)/g, "").replace(/^(?:un |une |le |la |les |des |du |l'|a |an |the )/,"").trim();
const frenchByEnglish = new Map<string,Set<string>>();
for (const pack of blasterPacks) for (const word of pack.words) {
  const en = normal(word.en);
  if (!frenchByEnglish.has(en)) frenchByEnglish.set(en, new Set());
  frenchByEnglish.get(en)!.add(normal(word.fr));
}
function separateMeanings(a: BlasterWord, b: BlasterWord) {
  const en = normal(a.en), other = normal(b.en);
  if (en === other || normal(a.fr) === normal(b.fr)) return false;
  const senses = frenchByEnglish.get(en), neighbours = frenchByEnglish.get(other);
  return !senses || !neighbours || ![...senses].some(sense => neighbours.has(sense));
}

function makeRound(target: Target, kind: SalvoRound["kind"]): SalvoRound {
  const { word, pack } = target;
  let candidates = pack.words;
  if (kind === "family" && pack.theme) {
    const members = new Set([...WORD_FAMILIES[pack.theme], ...pack.words.map(w => w.en.toLowerCase())]);
    candidates = themeDistractors(pack.theme, pack.level <= 2).flatMap(en => {
      const fr = knownFrench(en);
      return fr && !members.has(en) ? [{ en, fr }] : [];
    });
  }
  const choices = [word];
  for (const other of shuffled(candidates)) {
    if (choices.every(w => separateMeanings(w, other))) choices.push(other);
    if (choices.length === 3) break;
  }
  return { target, kind, choices: shuffled(choices) };
}

function dealTargets(level: SalvoLevel, sector: number, recent: readonly string[], previous?: SalvoFlight, review?: Target): Target[] {
  const pool = blasterPacks.filter(p => p.level === level);
  const alreadyFlown = new Set(Object.values(previous?.memory ?? {}).map(item => wordId(item.word)));
  const targets: Target[] = [];
  const chosenTopics = new Set<string>();
  const shortSlot = sector % 2 ? 1 : 3;
  for (let i = 0; i < WORDS_PER_SECTOR; i++) {
    let target: Target;
    if (i === 2 && review) {
      target = review;
    } else {
      const picture = level === 1 && (sector === 1 ? i === 0 : i === 4);
      const short = level <= 5 && i === shortSlot;
      const packs = pool.filter(p => Boolean(p.words[0].art) === picture && p.id.startsWith("lexique-") === short);
      const candidates = packs.flatMap(pack => pack.words.filter(w =>
        (i !== 0 || level < 2 || level > 5 || Boolean(w.clue)) &&
        !alreadyFlown.has(wordId(w)) && (!review || separateMeanings(review.word,w)) &&
        targets.every(t => separateMeanings(t.word,w))
      ).map(word => ({pack, word})));
      const fresh = preferFresh(candidates, recent, t => wordId(t.word));
      const differentTopics = fresh.filter(t => !chosenTopics.has(topicId(t.pack)));
      const available = differentTopics.length ? differentTopics : fresh;
      const decks = [...new Set(available.map(t => t.pack))];
      const [deck] = shuffled(preferFresh(decks, recent.filter(item => item.startsWith("theme/")).slice(-6), topicId));
      [target] = shuffled(available.filter(t => t.pack === deck));
    }
    targets.push(target);
    chosenTopics.add(topicId(target.pack));
  }
  return targets;
}

export function launchSalvo(level: SalvoLevel, recent: readonly string[], previous?: SalvoFlight, deviceReview?: Target): SalvoFlight {
  const sector = (previous?.sector ?? 0) + 1;
  const review = previous?.pending[0] ?? deviceReview;
  const [a,b,c,d,e] = dealTargets(level, sector, recent, previous, review);
  const forward = (t: Target) => makeRound(t,t.word.art ? "picture" : "french");
  return {
    level, sector, lives: previous?.lives ?? 3,
    rounds: [forward(a),makeRound(b,"english"),review ? makeRound(c,"english") : forward(c),makeRound(d,"english"),makeRound(a,"english"),forward(e)],
    step: 0, wrongSlots: [], impact: null, message: previous?.message ?? "", feedback: previous?.feedback ?? null,
    pending: previous?.pending.slice(1) ?? [], memory: previous?.memory ?? {},
    counts: previous?.counts ?? { format: "patrol", hits: 0, cleanHits: 0, escaped: 0, associations: 0, cleanAssociations: 0 },
    combo: previous?.combo ?? 0, maxCombo: previous?.maxCombo ?? 0,
  };
}

function remember(s: SalvoFlight, target: Target, update: Partial<Omit<SalvoMemory, "word">>) {
  const key = keyOf(target);
  const previous = s.memory[key] ?? { word: target.word, missed: false, hit: false, associated: false };
  return { ...s.memory, [key]: { ...previous, ...update } };
}

function queueReview(s: SalvoFlight, target: Target) {
  return s.pending.some(t => keyOf(t) === keyOf(target)) ? s.pending : [...s.pending, target];
}

export function fireSalvo(s: SalvoFlight, slot: number, now: number): SalvoFlight {
  const round = s.rounds[s.step];
  const chosen = round?.choices[slot];
  if (!chosen || !s.lives || s.impact?.escaped || s.impact?.correct || s.wrongSlots.includes(slot)) return s;
  const correct = chosen === round.target.word;
  const impact = { slot, correct, time: now };
  if (!correct) {
    return { ...s, impact, wrongSlots: [...s.wrongSlots, slot], combo: 0,
      message: "Autre cible · " + pair(chosen), feedback: { word: chosen, kind: "other" },
      pending: queueReview(s, round.target), memory: remember(s, round.target, { missed: true, associated: false }) };
  }
  const clean = s.wrongSlots.length === 0;
  const association = s.step >= SHOTS_PER_SECTOR;
  const confirmed = association && clean;
  const combo = clean ? s.combo + 1 : 0;
  return {
    ...s, impact, combo, maxCombo: Math.max(s.maxCombo, combo),
    counts: { ...s.counts, hits: s.counts.hits + 1, cleanHits: s.counts.cleanHits + Number(clean),
      associations: s.counts.associations + Number(association), cleanAssociations: s.counts.cleanAssociations + Number(confirmed) },
    message: pair(chosen), feedback: { word: chosen, kind: "correct" }, memory: remember(s, round.target, confirmed ? { hit: true, associated: true } : { hit: true }),
    pending: confirmed ? s.pending.filter(t => keyOf(t) !== keyOf(round.target)) : s.pending,
  };
}

export function escapeSalvo(s: SalvoFlight, now: number): SalvoFlight {
  const round = s.rounds[s.step];
  if (!round || !s.lives || s.impact?.correct || s.impact?.escaped) return s;
  return { ...s, lives: s.lives - 1, combo: 0,
    impact: { slot: round.choices.indexOf(round.target.word), correct: false, escaped: true, time: now },
    counts: { ...s.counts, escaped: s.counts.escaped + 1, associations: s.counts.associations + Number(s.step >= SHOTS_PER_SECTOR) },
    message: "Cible échappée · " + pair(round.target.word), feedback: { word: round.target.word, kind: "escaped" },
    pending: queueReview(s, round.target), memory: remember(s, round.target, { missed: true, associated: false }) };
}

export function hitByMeteor(s: SalvoFlight): SalvoFlight {
  return !s.rounds[s.step] || s.lives <= 0 ? s : { ...s, lives: s.lives - 1, combo: 0, message: "Météore ! Une vie perdue." };
}

export function advanceSalvo(s: SalvoFlight, now: number, recent: readonly string[] = []): SalvoFlight {
  if (!s.lives || !s.impact || (!s.impact.correct && !s.impact.escaped) || now < s.impact.time + IMPACT_MS) return s;
  const step = s.step + 1;
  if (step === WAVES_PER_SECTOR && s.sector < SECTORS_PER_FLIGHT) {
    return launchSalvo(s.level, recent, s);
  }
  let rounds = s.rounds;
  if (step === SHOTS_PER_SECTOR) {
    const seen = new Map(s.rounds.map(r => [keyOf(r.target), r.target]));
    const eligible = shuffled([...seen.values()].filter(t => t.word.clue || t.pack.theme));
    const pending = new Set(s.pending.map(keyOf));
    const selected: SalvoRound[] = [];
    for (let i = 0; i < ASSOCIATIONS_PER_SECTOR; i++) {
      const priority = eligible.filter(t => pending.has(keyOf(t)));
      const pool = priority.length ? priority : eligible;
      const target = pool.find(t => i === 0 ? Boolean(t.word.clue) : Boolean(t.pack.theme)) ?? pool[0];
      const kind = target.word.clue && (i === 0 || !target.pack.theme) ? "association" : "family";
      selected.push(makeRound(target,kind));
      eligible.splice(eligible.indexOf(target),1);
    }
    rounds = [...rounds, ...selected];
  }
  return { ...s, rounds, step, wrongSlots: [], impact: null };
}
