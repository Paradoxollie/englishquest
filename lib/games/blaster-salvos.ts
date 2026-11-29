import { blasterPacks, type BlasterPack, type BlasterWord, type SalvoLevel } from "./blaster-cards";
import { IMPACT_MS, RECALLS_PER_SECTOR, SHOTS_PER_SECTOR, WORDS_PER_SECTOR, type SalvoCounts } from "./blaster-salvo-rules";
import { preferFresh } from "./recent-items";
import { translationAnswers } from "./translation-recall";

interface Target { word: BlasterWord; pack: BlasterPack }
export interface SalvoRound { target: Target; choices: BlasterWord[]; kind: "picture" | "french" | "english" }
export interface SalvoMemory { word: BlasterWord; missed: boolean; hit: boolean; recalled: boolean }
interface Impact { slot: number; correct: boolean; time: number }
export interface SalvoFlight {
  level: SalvoLevel; sector: number; packKey: string;
  rounds: SalvoRound[]; step: number; wrongSlots: number[]; impact: Impact | null;
  message: string; recallList: Target[]; recallResult: boolean | null; pending: Target[];
  counts: SalvoCounts; combo: number; maxCombo: number; memory: Record<string, SalvoMemory>;
}
function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const keyOf = ({ word, pack }: Target) => pack.id + "/" + word.en;
const pair = (w: BlasterWord) => w.en + " · " + w.fr;
function makeRound(target: Target, reverse: boolean): SalvoRound {
  const { word, pack } = target;
  const others = shuffled(pack.words.filter(w => w.en !== word.en && w.fr !== word.fr));
  const distractors: BlasterWord[] = [];
  for (const other of others) {
    if (distractors.every(w => w.fr !== other.fr && w.en !== other.en)) distractors.push(other);
    if (distractors.length === 2) break;
  }
  return { target, choices: shuffled([word, ...distractors]),
    kind: reverse ? "english" : word.art ? "picture" : "french" };
}
export function launchSalvo(level: SalvoLevel, recent: readonly string[], previous?: SalvoFlight): SalvoFlight {
  const pool = blasterPacks.filter(p => p.level === level);
  const [pack] = shuffled(preferFresh(pool, recent, p => "salvo/" + p.id));
  const pending = previous?.pending ?? [];
  const revisit = pending[0];
  const targets: Target[] = revisit ? [revisit] : [];
  for (const word of shuffled(pack.words)) {
    if (targets.every(t => t.word.en !== word.en && t.word.fr !== word.fr)) targets.push({word, pack});
    if (targets.length === WORDS_PER_SECTOR) break;
  }
  return {
    level, sector: (previous?.sector ?? 0) + 1, packKey: "salvo/" + pack.id,
    rounds: [...targets.map(t => makeRound(t, false)), ...targets.map(t => makeRound(t, true))],
    step: 0, wrongSlots: [], impact: null, message: "", recallList: [], recallResult: null,
    pending: pending.slice(revisit ? 1 : 0), memory: previous?.memory ?? {},
    counts: previous?.counts ?? { hits: 0, cleanHits: 0, recalls: 0, recalled: 0 },
    combo: previous?.combo ?? 0, maxCombo: previous?.maxCombo ?? 0,
  };
}

function remember(s: SalvoFlight, target: Target, update: Partial<Omit<SalvoMemory, "word">>) {
  const k = keyOf(target);
  const previous = s.memory[k] ?? { word: target.word, missed: false, hit: false, recalled: false };
  return { ...s.memory, [k]: { ...previous, ...update } };
}
function queueReview(s: SalvoFlight, target: Target) {
  return s.pending.some(t => keyOf(t) === keyOf(target)) ? s.pending : [...s.pending, target];
}

export function fireSalvo(s: SalvoFlight, slot: number, now: number): SalvoFlight {
  const round = s.rounds[s.step];
  const chosen = round?.choices[slot];
  if (!chosen || s.impact?.correct || s.wrongSlots.includes(slot)) return s;
  const correct = chosen.en === round.target.word.en;
  const impact = { slot, correct, time: now };
  if (!correct) {
    return { ...s, impact, wrongSlots: [...s.wrongSlots, slot], combo: 0,
      message: pair(chosen) + ". À viser : " + pair(round.target.word) + ".",
      pending: queueReview(s, round.target), memory: remember(s, round.target, { missed: true, recalled: false }) };
  }
  const clean = s.wrongSlots.length === 0;
  const combo = clean ? s.combo + 1 : 0;
  return { ...s, impact, combo, maxCombo: Math.max(s.maxCombo, combo),
    counts: { ...s.counts, hits: s.counts.hits + 1, cleanHits: s.counts.cleanHits + Number(clean) },
    message: pair(chosen), memory: remember(s, round.target, { hit: true }) };
}
export function advanceSalvo(s: SalvoFlight, now: number): SalvoFlight {
  if (!s.impact?.correct || now - s.impact.time < IMPACT_MS) return s;
  const step = s.step + 1;
  let recallList = s.recallList;
  if (step === SHOTS_PER_SECTOR) {
    const studied = s.rounds.slice(0, WORDS_PER_SECTOR).map(r => r.target);
    const pending = new Set(s.pending.map(keyOf));
    recallList = [...studied.filter(t => pending.has(keyOf(t))), ...studied.filter(t => !pending.has(keyOf(t)))].slice(0, RECALLS_PER_SECTOR);
  }
  return { ...s, step, wrongSlots: [], impact: null, recallList };
}
export function currentRecall(s: SalvoFlight) { return s.recallList[s.step - SHOTS_PER_SECTOR]; }
function cleanEnglish(text: string, inSentence: boolean) {
  const normalized = text.normalize("NFKC").trim().toLowerCase().replace(/[’‘]/g, "'")
    .replace(/[.!?]+$/g, "").replace(/[-\s]+/g, " ").trim();
  return inSentence ? normalized : normalized.replace(/^(?:the|an?)\s+/, "");
}
export function answerRecall(s: SalvoFlight, input: string | null): SalvoFlight {
  const target = currentRecall(s);
  if (!target || s.recallResult !== null || input?.trim() === "") return s;
  const w = target.word;
  const accepted = [...translationAnswers(w.en, w.fr), ...(w.alternatives ?? [])];
  const inSentence = Boolean(w.gap);
  const correct = input !== null && accepted.some(a => cleanEnglish(a, inSentence) === cleanEnglish(input, inSentence));
  return { ...s, recallResult: correct, message: pair(w),
    counts: { ...s.counts, recalls: s.counts.recalls + 1, recalled: s.counts.recalled + Number(correct) },
    pending: correct ? s.pending.filter(t => keyOf(t) !== keyOf(target)) : queueReview(s, target),
    memory: remember(s, target, correct ? { recalled: true } : { missed: true, recalled: false }) };
}
export function nextRecall(s: SalvoFlight): SalvoFlight {
  return currentRecall(s) && s.recallResult !== null ? { ...s, step: s.step + 1, recallResult: null, message: "" } : s;
}
