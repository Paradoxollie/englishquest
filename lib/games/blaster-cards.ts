import { GAME_LEVELS, type GameLevel } from "./levels";
import { vocabularyTopics } from "./words/vocabulary-topics";
import { knownFrench } from "./blaster-glosses";

export type SalvoLevel = GameLevel | 6 | 7;
export const SALVO_LEVELS = [...GAME_LEVELS,
  { value: 6, label: "Avancé", cefr: "B2" },
  { value: 7, label: "Extrême", cefr: "B2+" },
] as const;

export interface BlasterWord {
  en: string;
  fr: string;
  art?: string;
  example?: string;
  gap?: string;
  alternatives?: string[];
}
export interface BlasterPack {
  id: string;
  level: SalvoLevel;
  words: BlasterWord[];
}

function illustrated(id: string, entries: readonly (readonly [string, string?, string[]?])[]): BlasterPack {
  return { id, level: 1, words: entries.map(([en, gloss, alternatives]) => {
    const fr = gloss ?? knownFrench(en);
    if (!fr) throw new Error("Traduction manquante pour " + en);
    return { en, fr, art: "/art/blaster/" + en + ".webp", alternatives };
  }) };
}

type Entry = [en: string, fr: string, example: string, gap: string, alternatives?: string[]];
function dossier(id: string, level: SalvoLevel, entries: Entry[]): BlasterPack {
  return { id, level, words: entries.map(([en, fr, example, gap, alternatives]) => ({ en, fr, example, gap, alternatives })) };
}

const beginner = [
  illustrated("Vestiaire", [["whistle"], ["racket", "raquette de tennis", ["racquet", "tennis racket", "tennis racquet"]], ["helmet", "casque de vélo", ["bike helmet", "bicycle helmet", "cycling helmet"]], ["medal"]]),
  illustrated("Bagages", [["ticket", "billet de transport"], ["map", "carte géographique"], ["suitcase"], ["compass", "boussole"]]),
  illustrated("Atelier", [["paintbrush", "pinceau", ["paint brush"]], ["ruler", "règle graduée"], ["scissors", "ciseaux", ["a pair of scissors"]], ["pencil", "crayon à papier"]]),
];

const topics = vocabularyTopics.flatMap(([theme, level, entries], index): BlasterPack[] =>
  level > 1 ? [{ id: level + "-" + theme + "-" + index, level, words: entries.map(([en, fr]) => ({ en, fr })) }] : []);

const advanced = [
  dossier("La presse", 6, [
    ["the latest issue", "le dernier numéro", "Read her column in [the latest issue] of our magazine.", "I read the interview in ___ of the magazine.", ["the latest edition", "the most recent issue"]],
    ["an issue", "un problème", "We've fixed [an issue] with the printing press.", "There was ___ with the printer, so the paper came out late.", ["a problem"]],
    ["a source", "une source d’information", "The journalist checked the name with [a source] at the station.", "The reporter spoke to ___ who had seen the original letter."],
    ["the headline", "le titre de l’article", "[The headline] made the story sound more dramatic than it was.", "Before reading the article, I glanced at ___.", ["the title"]],
  ]),
  dossier("Enquête", 6, [
    ["an account", "un récit des faits", "The witness gave [an account] of what she saw.", "We asked the witness for ___ of the accident.", ["a description"]],
    ["a statement", "une déclaration", "The mayor released [a statement] about the closure.", "The council issued ___ explaining its decision."],
    ["evidence", "des éléments de preuve", "There is no [evidence] that the door was forced.", "The fingerprints provided ___ linking him to the scene.", ["proof"]],
    ["a claim", "une affirmation à vérifier", "She challenged [a claim] about the number of witnesses.", "The editor asked for evidence to support ___ in the report."],
  ]),
  dossier("Au travail", 6, [
    ["a shift", "une période de travail", "Maya worked [a shift] at the studio on Sunday.", "Sam covered ___ for a colleague who was ill."],
    ["a deadline", "une date limite", "We missed [a deadline] for sending in our photos.", "The editor set ___ for handing in the article."],
    ["a vacancy", "un poste vacant", "The editor advertised [a vacancy] for a photographer.", "She applied for ___ at the local paper.", ["an opening"]],
    ["a fee", "des honoraires", "The artist charged [a fee] for the cover drawing.", "The designer charged ___ for the new logo."],
  ]),
  dossier("Degré de certitude", 7, [
    ["allegedly", "selon des accusations non vérifiées", "The manager [allegedly] altered the figures. The allegation is being investigated.", "The official ___ accepted a bribe. No finding has been made."],
    ["arguably", "on peut soutenir que", "This is [arguably] the most inventive cover in the series.", "This is ___ her strongest column yet, although readers may disagree.", ["debatably"]],
    ["admittedly", "il faut le reconnaître", "[Admittedly], our first estimate was too optimistic.", "___, we should have checked the date, but our conclusion still stands.", ["granted"]],
    ["presumably", "selon toute vraisemblance", "The lights are out, [presumably] because the studio has closed.", "His coat is gone. He has ___ left for the day.", ["probably", "most likely"]],
  ]),
  dossier("Lire entre les lignes", 7, [
    ["fall short of", "ne pas être à la hauteur de", "The changes [fall short of] what the residents demanded.", "These proposals still ___ our expectations."],
    ["take issue with", "contester un point précis", "I [take issue with] the suggestion that the witnesses lied.", "We ___ the report's use of the word ‘proven’.", ["disagree with", "object to"]],
    ["shed light on", "éclairer une question", "The new records [shed light on] a previously unexplained delay.", "The accounts may ___ how the error went unnoticed.", ["cast light on", "throw light on"]],
    ["call into question", "remettre en cause", "These figures [call into question] the reliability of the survey.", "The contradictions ___ the witness's version of events.", ["cast doubt on"]],
  ]),
  dossier("Vérifier les faits", 7, [
    ["corroborate", "confirmer par une source indépendante", "The photographs [corroborate] the witness's account.", "Two independent records ___ the dates in her diary.", ["confirm", "back up"]],
    ["retract", "retirer publiquement une affirmation", "The editor agreed to [retract] the inaccurate claim.", "The newspaper decided to ___ its assertion after seeing the evidence.", ["withdraw"]],
    ["qualify", "nuancer un propos", "I should [qualify] that remark. It applies only to staff.", "Let me ___ my statement by pointing out one exception.", ["further qualify"]],
    ["withhold", "choisir de ne pas communiquer", "We decided to [withhold] the name to protect the witness.", "The newsroom will ___ the victim's identity for now.", ["not disclose"]],
  ]),
];

export const blasterPacks: BlasterPack[] = [...beginner, ...topics, ...advanced];
