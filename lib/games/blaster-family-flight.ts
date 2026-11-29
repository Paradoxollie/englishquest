import { familyCatalog, type FamilyGroup, type FamilyKind, type FamilyLevel, type FamilyWord } from "./blaster-family-catalog";
import { FORMATIONS_PER_GROUP, SECTORS_PER_FLIGHT, type FamilyCounts } from "./blaster-salvo-rules";

export type SortieFocus = "mix" | FamilyKind;
export const focusLabels: Record<SortieFocus, string> = {
  mix: "Parcours varié", theme: "Champs lexicaux", family: "Familles de mots", connector: "Liens logiques",
};
export interface FamilyRound { group: FamilyGroup; choices: FamilyWord[]; correctSlots: number[] }
export interface FamilyMemoryWord { word: FamilyWord; group: string; belongs: boolean; missed: boolean; hit: boolean; associated: boolean }
interface RadioEntry { word: FamilyWord; result: "hit" | "escaped" | "intruder" }
export interface FamilyFlight {
  level: FamilyLevel; sector: number; index: number; rounds: FamilyRound[];
  lives: number; combo: number; maxCombo: number; handled: number[]; lostInWave: boolean;
  resolved: boolean; counts: FamilyCounts; memory: Record<string, FamilyMemoryWord>; radio: RadioEntry[];
}
const key = "eq-lexicon-families-v1";
interface History { groups: string[]; review: Record<string, string[]> }
function history(): History {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (Array.isArray(data?.groups) && data.review && typeof data.review === "object") return data;
  } catch {}
  return {groups: [], review: {}};
}
function save(h: History) { try { localStorage.setItem(key, JSON.stringify(h)); } catch {} }
function shuffle<T>(items: T[], rng: () => number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
export function groupsAt(level: FamilyLevel, focus: SortieFocus = "mix") {
  return familyCatalog.filter(g => g.level === level && (focus === "mix" || g.kind === focus));
}
export function launchFamilyFlight(level: FamilyLevel, focus: SortieFocus, firstId = "", rng = Math.random): FamilyFlight {
  const h = history(), groups = groupsAt(level), course: FamilyGroup[] = [];
  const first = groups.find(g => g.id === firstId && (focus === "mix" || g.kind === focus));
  const rotated: FamilyKind[] = ["theme", "family", "connector"];
  if (first && focus === "mix") rotated.splice(0, rotated.length, first.kind, ...rotated.filter(k => k !== first.kind));
  for (let i = 0; i < SECTORS_PER_FLIGHT; i++) {
    const kind = focus === "mix" ? rotated[i] : focus;
    const candidates = shuffle(groups.filter(g => g.kind === kind), rng);
    const recent = [...h.groups, ...course.map(g => g.id)];
    candidates.sort((a,b) => recent.lastIndexOf(a.id) - recent.lastIndexOf(b.id));
    course.push(i === 0 && first ? first : candidates[0]);
  }
  const rounds = course.flatMap(group => {
    const makeDeck = (pool: FamilyWord[], review: string[] = []) => {
      let deck = shuffle(pool, rng).sort((a,b) => Number(review.includes(b.en)) - Number(review.includes(a.en)));
      return (n: number) => {
        const draw: FamilyWord[] = [];
        while (draw.length < n) {
          if (!deck.length) deck = shuffle(pool, rng);
          const at = deck.findIndex(w => !draw.some(prev => prev.en === w.en));
          if (at < 0) { deck = shuffle(pool, rng); continue; }
          draw.push(deck.splice(at, 1)[0]);
        }
        return draw;
      };
    };
    const drawMembers = makeDeck(group.members, h.review[group.id]);
    const drawOthers = makeDeck(group.outsiders);
    return Array.from({length: FORMATIONS_PER_GROUP}, (_, i) => {
      const wanted = drawMembers(i === 2 ? 1 : 2);
      const choices = shuffle([...wanted, ...drawOthers(3 - wanted.length)], rng);
      return {group, choices, correctSlots: choices.flatMap((w, slot) => wanted.includes(w) ? [slot] : [])};
    });
  });
  return {level, sector: 1, index: 0, rounds, lives: 3, combo: 0, maxCombo: 0, handled: [], lostInWave: false,
    resolved: false, counts: {format: "families", hits: 0, escaped: 0, intruders: 0, formations: 0, cleanFormations: 0}, memory: {}, radio: []};
}
export function markFamilyEncounter(f: FamilyFlight, slot: number, escaped = false): FamilyFlight {
  if (f.resolved || f.handled.includes(slot)) return f;
  const round = f.rounds[f.index], word = round.choices[slot], good = round.correctSlots.includes(slot);
  if (!word || (escaped && !good)) return f;
  const outcome = escaped ? "escaped" : good ? "hit" : "intruder";
  const handled = [...f.handled, slot], resolved = round.correctSlots.every(i => handled.includes(i));
  const memoryKey = round.group.id + "/" + word.en;
  const previous = f.memory[memoryKey], correct = outcome === "hit", combo = correct ? f.combo + 1 : 0;
  return {...f, handled, resolved, combo, maxCombo: Math.max(f.maxCombo, combo),
    lives: Math.max(0, f.lives - Number(escaped && !f.lostInWave)), lostInWave: f.lostInWave || escaped,
    radio: [...f.radio, {word, result: outcome} as RadioEntry].slice(-2),
    counts: {...f.counts, hits: f.counts.hits + Number(correct), intruders: f.counts.intruders + Number(outcome === "intruder"),
      escaped: f.counts.escaped + Number(escaped), formations: f.counts.formations + Number(resolved),
      cleanFormations: f.counts.cleanFormations + Number(resolved && !escaped && !f.lostInWave && handled.length === round.correctSlots.length)},
    memory: {...f.memory, [memoryKey]: {word, group: round.group.titleFr, belongs: good, missed: !!previous?.missed || !correct,
      hit: !!previous?.hit || correct, associated: correct && !!previous?.missed}},
  };
}
export function advanceFamilyFormation(f: FamilyFlight): FamilyFlight {
  if (!f.resolved || f.index + 1 >= f.rounds.length) return f;
  const index = f.index + 1;
  const sector = Math.floor(index / FORMATIONS_PER_GROUP) + 1;
  return {...f, index, sector, handled: [], resolved: false, lostInWave: false, radio: sector === f.sector ? f.radio : []};
}
export function rememberGroup(group: FamilyGroup) {
  const h = history();
  h.groups = [...h.groups.filter(id => id !== group.id), group.id].slice(-70);
  save(h);
}
export function rememberAnswer(group: FamilyGroup, word: FamilyWord, correct: boolean) {
  if (!group.members.some(member => member.en === word.en)) return;
  const h = history(), prev = Array.isArray(h.review[group.id]) ? h.review[group.id] : [];
  h.review[group.id] = correct ? prev.filter(w => w !== word.en) : [...new Set([...prev, word.en])].slice(-12);
  save(h);
}
