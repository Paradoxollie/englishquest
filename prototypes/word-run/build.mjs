import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { collectCourseGrammar } from "./course-grammar.mjs";

// When the French translation has the same spelling, describe the meaning
// so the learner still has to retrieve the English word.
const sceneMeanings = {
  taxi: "voiture avec chauffeur et compteur",
  melon: "gros fruit rond, cousin de la pastèque",
  kiwi: "petit fruit à peau brune et velue",
  flute: "instrument à vent que l’on tient de côté",
  rose: "fleur dont la tige porte des épines",
  niece: "fille de ton frère ou de ta sœur",
  ferry: "bateau qui transporte aussi des voitures",
  beige: "brun très clair",
  dune: "colline de sable",
  local: "de la région",
  pollen: "poudre produite par les fleurs",
  index: "liste alphabétique à la fin d’un livre",
  photo: "image prise avec un appareil",
  cable: "fil qui relie deux appareils",
  solo: "passage joué par un seul musicien",
  poncho: "cape de pluie sans manches",
  mental: "qui concerne l’esprit",
  module: "élément d’une station spatiale",
  stock: "réserve de marchandises",
  jury: "groupe qui rend un verdict",
  alibi: "preuve qu’on était ailleurs",
  detour: "chemin qui contourne un obstacle",
  rivet: "pièce qui fixe deux plaques de métal",
  nuance: "différence de sens très fine",
};

// These words do not all occur in a vocabulary topic. Group them by the
// contrast a learner can make (e.g. place, time, quantity, or possession).
const sceneGroups = [
  "niece aunt sister woman", "chin cheek knee nose", "place city bridge road",
  "need leave love have start join", "here there near under over past",
  "this that these those", "them their they your", "where when what",
  "then only also very", "right wrong same different", "must can should",
  "hello goodbye thanks", "ruler pencil rubber", "trowel spade rake fork",
  "borrow bring hope guess hate shout", "never soon later almost",
  "loudly really quite maybe", "local main mental kind", "best worst less more",
  "anyone nobody everyone", "affect forbid allow", "media issue source news",
  "partly mostly entirely barely", "accuse ensure worsen refer suffer",
  "nuance detail reason", "reform spark prompt embody imply relate",
  "biased fair neutral", "hence however instead",
].map(group => group.split(" "));

function sceneDecoys(candidates, answer, fr, prompt) {
  const visible = new Set(prompt.toLowerCase().split(/[^a-z]+/));
  const usedWords = new Set([answer]);
  const usedMeanings = new Set([fr]);
  const offset = answer.charCodeAt(0) * 17 + answer.charCodeAt(1) * 31;
  const choices = [];
  for (let i = 0; i < candidates.length && choices.length < 2; i++) {
    const [word, meaning] = candidates[(offset + i) % candidates.length];
    const en = word.toLowerCase();
    if (en.length > 20 || visible.has(en) || usedWords.has(en) || usedMeanings.has(meaning)) continue;
    usedWords.add(en);
    usedMeanings.add(meaning);
    choices.push([word, meaning]);
  }
  return choices;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const require = createRequire(import.meta.url);
const ts = require(path.join(root, "node_modules/typescript"));

const tsCache = new Map();
function loadTs(rel) {
  const full = path.resolve(root, rel);
  if (tsCache.has(full)) return tsCache.get(full);
  const src = fs.readFileSync(full, "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  tsCache.set(full, mod.exports);
  const req = (id) => {
    if (id.startsWith(".")) {
      let target = path.resolve(path.dirname(full), id);
      if (!fs.existsSync(target) && fs.existsSync(target + ".ts")) target += ".ts";
      return loadTs(path.relative(root, target));
    }
    if (id.startsWith("@/")) {
      let target = path.resolve(root, id.slice(2));
      if (!fs.existsSync(target) && fs.existsSync(target + ".ts")) target += ".ts";
      return loadTs(path.relative(root, target));
    }
    return require(id);
  };
  new Function("require", "module", "exports", out)(req, mod, mod.exports);
  tsCache.set(full, mod.exports);
  return mod.exports;
}

function scanStudioMp3Words() {
  const dir = path.join(root, "public/audio/spell-strike");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith(".mp3") && !f.endsWith("-sentence.mp3"))
    .map(f => f.slice(0, -4).toLowerCase())
    .sort();
}

async function generateBank() {
  const { ENIGMA_TARGETS } = loadTs("lib/games/enigma-scroll-targets.ts");
  const { extraEnigmaScenes } = loadTs("lib/games/words/enigma-scenes.ts");
  const { vocabularyTopics: siteTopics } = loadTs("lib/games/words/vocabulary-topics.ts");
  const { classroomVocabulary, fitsRunnerVocabulary, retrievalGloss, runnerScene } = await import("./classroom-vocabulary.mjs");
  const classroomRows = classroomVocabulary();
  const vocabularyTopics = siteTopics.map(([topic, level, entries]) =>
    [topic, level, entries.filter(([en, fr]) => fitsRunnerVocabulary(level, en, fr))]);
  const { expressionSets } = loadTs("lib/games/words/blaster-expressions.ts");
  const { familyCatalog } = loadTs("lib/games/blaster-family-catalog.ts");
  const { grammarDrills } = loadTs("lib/games/words/grammar-drills.ts");
  const { curatedRiddles } = await import("./riddles.mjs");

  const spellByLevel = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
  const seenSpell = new Set();
  const pushSpell = (level, en, fr, tag) => {
    const clean = en.trim();
    if (!/^[a-zA-Z]{3,8}$/.test(clean) || !fitsRunnerVocabulary(level, clean, fr)) return;
    const key = level + ":" + clean.toLowerCase();
    if (seenSpell.has(key)) return;
    const meaning = retrievalGloss(clean, fr.trim(), sceneMeanings[clean.toLowerCase()]);
    if (!meaning) return;
    seenSpell.add(key);
    spellByLevel[level].push([clean.toUpperCase(), meaning, tag]);
  };

  for (const len of [4, 5, 6]) {
    for (const item of ENIGMA_TARGETS[len]) {
      pushSpell(item.level, item.word, item.french, "Vocabulaire");
    }
  }
  for (const [theme, level, entries] of vocabularyTopics) {
    for (const [en, fr] of entries) {
      pushSpell(level, en, fr, theme.toLowerCase());
    }
  }
  for (const g of familyCatalog) {
    for (const w of g.members) {
      const bare = w.en.replace(/^(?:a|an|the)\s+/i, "");
      pushSpell(g.level, bare, w.fr, g.titleFr);
    }
  }
  for (const [name, level, rows] of expressionSets) {
    for (const row of rows.split("\n")) {
      const [en, fr] = row.split("|");
      const bare = en.replace(/^(?:a|an|the)\s+/i, "");
      pushSpell(level, bare, fr, name);
    }
  }

  const extraAdvancedSpell = [
    [6, "REFUND", "remboursement", "Budget"], [6, "BARGAIN", "bonne affaire", "Budget"],
    [6, "RECEIPT", "ticket de caisse", "Budget"], [6, "DETOUR", "détour", "Déplacements"],
    [6, "VACANCY", "poste vacant", "Au travail"], [6, "PAYSLIP", "fiche de paie", "Au travail"],
    [6, "SETBACK", "revers", "Défis"], [6, "JINGLE", "indicatif musical", "Radio"],
    [6, "AIRTIME", "temps d’antenne", "Radio"], [6, "SUSPECT", "suspect", "Enquête"],
    [6, "MOTIVE", "mobile", "Enquête"], [6, "OUTLET", "média", "Presse"],
    [6, "BYLINE", "signature d’article", "Presse"], [6, "CLAIM", "affirmation", "Enquête"],
    [6, "ASSESS", "évaluer", "Famille ASSESS"], [6, "PERSUADE", "persuader", "Famille PERSUADE"],
    [6, "EQUAL", "égal", "Famille EQUAL"], [6, "PLEDGE", "promesse", "Citoyenneté"],
    [6, "OUTCOME", "résultat", "Projet"], [6, "INSIGHT", "éclairage", "Analyse"],
    [6, "WELFARE", "bien-être social", "Société"], [6, "SUBSIDY", "subvention", "Économie"],
    [6, "VERDICT", "verdict", "Justice"], [6, "WITNESS", "témoin", "Justice"],
    [6, "ARCHIVE", "archives", "Histoire"], [6, "REMNANT", "vestige", "Histoire"],
    [6, "DROUGHT", "sécheresse", "Climat"], [6, "EROSION", "érosion", "Climat"],
    [6, "HABITAT", "habitat naturel", "Écologie"], [6, "HARVEST", "récolte", "Nature"],
    [6, "SHORTAGE", "pénurie", "Société"], [6, "SURPLUS", "excédent", "Économie"],
    [6, "STAMINA", "endurance", "Sport"], [6, "MENTOR", "mentor", "Éducation"],
    [6, "TUITION", "frais de scolarité", "Éducation"], [6, "DIPLOMA", "diplôme", "Éducation"],
    [6, "STANCE", "prise de position", "Débat"], [6, "UPHOLD", "défendre un principe", "Justice"],
    [6, "REFORM", "réformer", "Société"], [6, "THRIVE", "prospérer", "Évolution"],
    [6, "FOSTER", "favoriser", "Société"], [6, "TACKLE", "s’attaquer à", "Action"],
    [6, "ENDURE", "endurer", "Défis"], [6, "YIELD", "produire / céder", "Économie"],
    [6, "TRIGGER", "déclencher", "Cause"], [6, "ENHANCE", "améliorer", "Progrès"],
    [6, "DEPRIVE", "priver", "Société"], [6, "CURTAIL", "restreindre", "Politique"],
    [7, "PREMISE", "prémisse", "Débattre"], [7, "CAVEAT", "réserve", "Débattre"],
    [7, "FALLACY", "erreur de raisonnement", "Débattre"], [7, "PLUMMET", "chuter brutalement", "Tendances"],
    [7, "REBOUND", "repartir à la hausse", "Tendances"], [7, "RETRACT", "retirer une affirmation", "Faits"],
    [7, "DISTORT", "déformer les faits", "Faits"], [7, "REFUTE", "réfuter", "Faits"],
    [7, "SUBPLOT", "intrigue secondaire", "Récit"], [7, "FORGERY", "faux", "Patrimoine"],
    [7, "CURATOR", "commissaire d’exposition", "Patrimoine"], [7, "PAYWALL", "accès payant", "Numérique"],
    [7, "SUSTAIN", "maintenir durablement", "Famille SUSTAIN"], [7, "COMPLY", "se conformer", "Famille COMPLY"],
    [7, "QUALIFY", "nuancer un propos", "Faits"], [7, "HALVE", "diminuer de moitié", "Tendances"],
    [7, "PEAK", "atteindre un maximum", "Tendances"], [7, "ARGUE", "argumenter", "Famille ARGUE"],
    [7, "CANDID", "franc et direct", "Nuance"], [7, "COVERT", "clandestin", "Enquête"],
    [7, "DAUNTING", "intimidant", "Défis"], [7, "DISCERN", "discerner", "Esprit critique"],
    [7, "ELUSIVE", "insaisissable", "Nuance"], [7, "EMPATHY", "empathie", "Relations"],
    [7, "EPITOME", "modèle parfait", "Style"], [7, "ERRATIC", "imprévisible", "Tendances"],
    [7, "EXCERPT", "extrait", "Littérature"], [7, "FEASIBLE", "réalisable", "Projet"],
    [7, "HINDER", "entraver", "Obstacles"], [7, "IMPETUS", "élan décisif", "Action"],
    [7, "INHERENT", "inhérent", "Analyse"], [7, "LENIENT", "indulgent", "Justice"],
    [7, "LUCID", "limpide", "Expression"], [7, "MUNDANE", "banal", "Nuance"],
    [7, "NUANCE", "nuance", "Débattre"], [7, "OBSOLETE", "obsolète", "Numérique"],
    [7, "OMINOUS", "inquiétant", "Récit"], [7, "PARADOX", "paradoxe", "Esprit critique"],
    [7, "PERVADE", "imprégner", "Société"], [7, "PUNDIT", "commentateur expert", "Presse"],
    [7, "REBUT", "réfuter un argument", "Débattre"], [7, "CONCISE", "concis", "Expression"],
    [7, "SCRUTINY", "examen minutieux", "Enquête"], [7, "SKEPTIC", "sceptique", "Esprit critique"],
    [7, "STARK", "frappant / brutal", "Nuance"], [7, "SUBTLE", "subtil", "Nuance"],
    [7, "TENUOUS", "ténu / fragile", "Débattre"], [7, "UPHEAVAL", "bouleversement", "Histoire"],
    [7, "COGENT", "convaincant", "Débattre"], [7, "WARY", "méfiant", "Attitude"],
  ];
  for (const [lvl, en, fr, tag] of extraAdvancedSpell) pushSpell(lvl, en, fr, tag);
  for (const { level, en, fr, topic } of classroomRows) pushSpell(level, en, fr, topic);

  // Word-Platform Challenges (crisp, scannable prompts!)
  const gatesByLevel = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
  const topicsByWord = new Map();

  for (const [theme, level, entries] of vocabularyTopics) {
    for (const [en] of entries) topicsByWord.set(level + ":" + en.toLowerCase(), entries);
    if (entries.length < 3) continue;
    for (let i = 0; i < entries.length; i++) {
      const [en, fr] = entries[i];
      if (en.length > 20) continue;
      const meaning = retrievalGloss(en, fr, sceneMeanings[en.toLowerCase()]);
      const decoys = sceneDecoys(entries, en.toLowerCase(), fr, "");
      if (!meaning || decoys.length !== 2) continue;
      gatesByLevel[level].push(["vocab", "« " + meaning + " »", "Thème : " + theme.toLowerCase(), en, meaning, decoys]);
    }
  }
  for (const [name, level, rows] of expressionSets) {
    const items = rows.split("\n").map(r => r.split("|"));
    for (let i = 0; i < items.length; i++) {
      const [en, fr, clue] = items[i];
      if (en.length > 22) continue;
      const d1 = items[(i + 2) % items.length];
      const d2 = items[(i + 5) % items.length];
      gatesByLevel[level].push(["vocab", "« " + fr + " »", clue || name, en, fr, [[d1[0], d1[1]], [d2[0], d2[1]]]]);
    }
  }

  const readExercises = course => JSON.parse(fs.readFileSync(path.join(root, "lib/courses/exercises", "course" + course + ".json"), "utf8")).items;
  for (const [level, exercise] of collectCourseGrammar(grammarDrills, readExercises)) {
    gatesByLevel[level].push(exercise);
  }

  for (const g of familyCatalog) {
    if (g.kind === "theme") continue;
    for (let i = 0; i < g.members.length; i++) {
      const target = g.members[i];
      if (target.en.length > 22) continue;
      const otherMember = g.members[(i + 1) % g.members.length];
      const outsider = g.outsiders[i % g.outsiders.length];
      const meaning = retrievalGloss(target.en, target.fr);
      if (!meaning || !otherMember || !outsider) continue;
      gatesByLevel[g.level].push([
        "family",
        "« " + meaning + " »",
        g.titleFr + (g.tip ? " · " + g.tip : ""),
        target.en,
        target.fr,
        [[otherMember.en, otherMember.fr], [outsider.en, outsider.fr]],
      ]);
    }
  }

  const riddlesByLevel = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
  const translations = new Map(Object.values(spellByLevel).flat().map(([en, fr]) => [en.toLowerCase(), fr]));
  for (const [, , entries] of vocabularyTopics) {
    for (const [en, fr] of entries) translations.set(en.toLowerCase(), fr);
  }
  for (const [, , targets] of extraEnigmaScenes) {
    for (const [en, fr] of targets) translations.set(en.toLowerCase(), fr);
  }
  // Short function words and a few secondary senses are absent from the
  // spelling deck, which only accepts words with at least four letters.
  for (const [en, fr] of [
    ["can", "pouvoir"], ["should", "devoir (conseil)"], ["goodbye", "au revoir"], ["thanks", "merci"],
    ["nobody", "personne"], ["everyone", "tout le monde"], ["source", "source d’information"],
    ["news", "actualités"], ["entirely", "entièrement"], ["barely", "à peine"], ["fair", "équitable"], ["neutral", "neutre"],
    ["however", "cependant"], ["instead", "à la place"],
  ]) translations.set(en, fr);
  for (const [level, en, fr, ans, ansFr, d1, d1Fr, d2, d2Fr] of curatedRiddles) {
    if (![[ans, ansFr], [d1, d1Fr], [d2, d2Fr]].every(([word, meaning]) => fitsRunnerVocabulary(level, word, meaning))) continue;
    riddlesByLevel[level].push([en, fr, ans, ansFr, [[d1, d1Fr], [d2, d2Fr]]]);
  }
  for (const [level, sentence, targets] of extraEnigmaScenes) {
    const adapted = runnerScene(level, sentence);
    if (!adapted || adapted.length > 66) continue;
    for (const [wordUpper, fr] of targets) {
      const re = new RegExp("\\b" + wordUpper + "\\b", "i");
      if (!re.test(adapted) || !fitsRunnerVocabulary(level, wordUpper, fr)) continue;
      const clueEn = adapted.replace(re, "___");
      const ans = wordUpper.toLowerCase();
      const topic = topicsByWord.get(level + ":" + ans);
      const neighbours = sceneGroups.find(group => group.includes(ans)) || [];
      const candidates = topic || neighbours.filter(en => translations.has(en)).map(en => [en, translations.get(en)]);
      const decoys = sceneDecoys(candidates, ans, fr, clueEn);
      if (decoys.length < 2) continue;
      const meaning = retrievalGloss(ans, fr, sceneMeanings[ans]);
      if (!meaning) continue;
      const cue = "Sens recherché · " + meaning;
      riddlesByLevel[level].push([clueEn, "", ans, fr, decoys, { cue }]);
    }
  }
  for (const [name, level, rows] of expressionSets) {
    const items = rows.split("\n").map(r => r.split("|"));
    for (let i = 0; i < items.length; i++) {
      const [en, fr, clue] = items[i];
      if (!clue || clue.length > 60 || en.length > 22) continue;
      const d1 = items[(i + 3) % items.length];
      const d2 = items[(i + 6) % items.length];
      riddlesByLevel[level].push([`Which expression means “${clue}”?`, name, en, fr, [[d1[0], d1[1]], [d2[0], d2[1]]]]);
    }
  }

  for (const { level, en, fr, topic, prompt, decoys } of classroomRows) {
    gatesByLevel[level].push(["vocab", "« " + fr + " »", topic, en, fr, decoys]);
    riddlesByLevel[level].push([prompt, "", en, fr, decoys, { cue: "Sens recherché · " + fr }]);
  }
  // A French prompt can occur in both a site list and a classroom unit.
  // Keep one card with the classroom unit's hand-picked alternatives.
  for (const level of Object.keys(gatesByLevel)) {
    const unique = [];
    const translationIndex = new Map();
    for (const card of gatesByLevel[level]) {
      if (card[0] === "vocab") {
        const prompt = card[1].normalize("NFC").toLowerCase();
        if (translationIndex.has(prompt)) {
          unique[translationIndex.get(prompt)] = card;
          continue;
        }
        translationIndex.set(prompt, unique.length);
      }
      unique.push(card);
    }
    gatesByLevel[level] = unique;
  }
  const courses = loadTs("lib/courses/data.ts").paliers.flatMap(palier => palier.courses);
  const courseTitles = Object.fromEntries(courses.map(course => [course.id, course.publicTitle || course.title]));
  const bank = { spell: spellByLevel, gates: gatesByLevel, riddles: riddlesByLevel, courseTitles };
  const stats = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(l => [l, {
    spell: spellByLevel[l].length,
    gates: gatesByLevel[l].length,
    riddles: riddlesByLevel[l].length,
  }]));
  return { bank, stats };
}

function bundleModules(files, bank, mp3Words) {
  const parts = [
    `const WORD_RUN_BANK = ${JSON.stringify(bank)};`,
    `const WORD_RUN_AUDIO_MP3S = new Set(${JSON.stringify(mp3Words)});`,
  ];
  for (const file of files) {
    let code = fs.readFileSync(path.join(here, file), "utf8").replaceAll("\r\n", "\n");
    code = code
      .replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
      .replace(/^\s*export\s+(?=(?:function|const|let|var|class|async)\b)/gm, "");
    parts.push("// --- " + file + " ---\n" + code);
  }
  return parts.join("\n");
}

async function main() {
  const { bank, stats } = await generateBank();
  const mp3Words = scanStudioMp3Words();
  fs.writeFileSync(
    path.join(here, "bank-data.mjs"),
    `export const WORD_RUN_BANK = ${JSON.stringify(bank)};\nexport const WORD_RUN_AUDIO_MP3S = new Set(${JSON.stringify(mp3Words)});\n`
  );
  console.log("Generated Word Run linguistic bank (" + mp3Words.length + " studio MP3 words):", stats);

  const outDir = path.join(root, "public/essais/word-run");
  fs.mkdirSync(path.join(outDir, "art"), { recursive: true });

  const moduleOrder = ["audio.mjs", "world-words.mjs", "engine.mjs", "paper-hero.mjs", "scenery.mjs", "sign-text.mjs", "renderer.mjs", "renderer3d.mjs", "graphics.mjs", "site-bridge.mjs", "main.mjs"];
  const bundle = bundleModules(moduleOrder, bank, mp3Words);
  fs.writeFileSync(path.join(outDir, "word-run.js"), bundle);
  console.log("Built Word Run (" + Math.round(Buffer.byteLength(bundle) / 1024) + " KB)");

  if (process.argv[2] === "--standalone") {
    if (!process.argv[3]) throw Error("Indiquer le fichier HTML à créer après --standalone.");
    const { exportStandalone } = await import("./standalone.mjs");
    await exportStandalone(outDir, process.argv[3]);
  }
}

main().catch(err => { console.error(err); process.exitCode = 1; });
