import { GAME_LEVELS, type GameLevel } from "./levels";
import { vocabularyTopics } from "./words/vocabulary-topics";
import { ENIGMA_TARGETS } from "./enigma-scroll-targets";
import { expressionSets } from "./words/blaster-expressions";
import { flightClues } from "./words/blaster-clues";
import { knownFrench } from "./blaster-glosses";

export type SalvoLevel = GameLevel | 6 | 7;
export const SALVO_LEVELS = [...GAME_LEVELS,
  { value: 6, label: "Avancé", cefr: "B2" },
  { value: 7, label: "Extrême", cefr: "B2+" },
] as const;

export interface BlasterWord { en: string; fr: string; art?: string; clue?: string }
export interface BlasterPack {
  id: string;
  level: SalvoLevel;
  theme?: string;
  words: BlasterWord[];
}

function illustrated(id: string, theme: string, entries: [string, string, string?][]): BlasterPack {
  return { id, theme, level: 1, words: entries.map(([en, clue, translation]) => {
    const fr = translation ?? knownFrench(en);
    if (!fr) throw new Error("Traduction manquante pour " + en);
    return { en, fr, art: "/art/blaster/" + en + ".webp", clue };
  }) };
}

const pictures = [
  illustrated("Vestiaire", "SPORTS", [
    ["whistle", "the referee’s sound"], ["racket", "play tennis", "raquette"],
    ["helmet", "protect your head", "casque de protection"], ["medal", "a prize to wear"],
  ]),
  illustrated("Bagages", "TRAVEL", [
    ["ticket", "pay for a ride", "billet de transport"], ["map", "streets on paper", "carte géographique"],
    ["suitcase", "pack your clothes"], ["compass", "find north", "boussole"],
  ]),
  illustrated("Atelier", "EDUCATION", [
    ["paintbrush", "paint a picture", "pinceau"], ["ruler", "measure a line", "règle graduée"],
    ["scissors", "cut paper", "ciseaux"], ["pencil", "write and erase", "crayon à papier"],
  ]),
];
const topics = vocabularyTopics.map(([theme, level, entries], index): BlasterPack => ({
  id: level + "-" + theme + "-" + index, level, theme, words: entries.map(([en, fr]) => ({ en, fr, clue:flightClues[theme]?.[en] })),
}));

// The short bilingual lexicon is shared with Enigma. Its much larger spell-check list is never loaded.
const thematicEnglish = new Set(topics.flatMap(pack => pack.words.map(w => w.en.toLowerCase())));
const shortWords: BlasterPack[] = GAME_LEVELS.map(({value:level}) => ({id: "lexique-" + level, level, words: []}));
const properCase: Record<string,string> = {april:"April", june:"June", july:"July", august:"August", monday:"Monday",
  friday:"Friday", sunday:"Sunday", french:"French", london:"London", easter:"Easter", march:"March", europe:"Europe"};
for (const {word, french, level} of Object.values(ENIGMA_TARGETS).flat()) {
  const key = word.toLowerCase();
  if (!thematicEnglish.has(key)) {
    const en = key === "march" && !/mars/i.test(french) ? key : properCase[key] ?? key;
    shortWords[level - 1].words.push({en, fr:french});
  }
}
const expressions = expressionSets.map(([id, level, rows]): BlasterPack => ({
  id, level, words: rows.split("\n").map(row => {
    const [en, fr, clue] = row.split("|");
    return {en, fr, clue};
  }),
}));

export const blasterPacks: BlasterPack[] = [...pictures, ...topics, ...shortWords, ...expressions];
export const vocabularySize = new Set(blasterPacks.flatMap(p => p.words.map(w => w.en.toLowerCase()))).size;
export const wordsPerLevel = Object.fromEntries(SALVO_LEVELS.map(({value}) => [value,
  new Set(blasterPacks.filter(pack => pack.level === value).flatMap(pack => pack.words.map(w => w.en.toLowerCase()))).size,
]));
