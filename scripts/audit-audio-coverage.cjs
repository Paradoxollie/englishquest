// Inventaire des textes lus par les jeux et contrôle des enregistrements distribués.
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const loaded = new Map();

function loadTs(relPath) {
  const filename = path.join(root, relPath);
  if (loaded.has(filename)) return loaded.get(filename).exports;
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = new Module(filename, module);
  loaded.set(filename, mod);
  mod.paths = Module._nodeModulePaths(path.dirname(filename));
  const origReq = mod.require.bind(mod);
  const resolveLocal = (base) => {
    for (const ext of [".ts", ".tsx", "/index.ts", ""]) {
      const target = base + ext;
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) continue;
      if (target.endsWith(".json")) return JSON.parse(fs.readFileSync(target, "utf8"));
      if (/\.(c|m)?js$/.test(target)) return origReq(target);
      return loadTs(path.relative(root, target));
    }
    return null;
  };
  mod.require = (req) => {
    if (req === "server-only") return {};
    if (req.startsWith("@/")) return resolveLocal(path.join(root, req.slice(2))) ?? origReq(req);
    if (req.startsWith("./") || req.startsWith("../")) {
      return resolveLocal(path.join(path.dirname(filename), req)) ?? origReq(req);
    }
    return origReq(req);
  };
  mod._compile(code, filename);
  return mod.exports;
}

const spell = loadTs("lib/games/spellStrike.ts");
const echo = loadTs("lib/games/echoSignal.ts");

const spellStrike = spell.SPELL_STRIKE_WORDS.map((word) => ({
  id: word.id, level: word.level, text: word.word, contextSentence: word.sentenceSpoken,
  file: `public/audio/spell-strike/${word.id}.mp3`,
  sentenceFile: `public/audio/spell-strike/${word.id}-sentence.mp3`,
}));
const echoSignal = echo.ECHO_SIGNAL_SCENARIOS.map((scenario) => ({
  id: scenario.id, level: scenario.level, title: scenario.title, lines: scenario.lines,
  file: `public/audio/echo-signal/${scenario.id}.mp3`,
}));
const scripts = [
  ...spellStrike.map(word => [word.id, word.text, word.contextSentence]),
  ...echoSignal.map(scenario => [scenario.id, ...scenario.lines.map(line => [line.speaker, line.voiceProfile, line.text])]),
];
const hashJson = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const sourceDigest = hashJson(scripts);

// Les références de plusieurs jeux peuvent partager la même prise.
const { wordAudioSlug, wordAudioSpeech } = loadTs("lib/games/word-audio.ts");
const verbs = Object.values(loadTs("lib/games/speed-verb-challenge.ts").VERB_POOLS).flat();
const libraryGames = {
  "Flash Translation": loadTs("lib/games/flashTranslation.ts").VOCABULARY.map(word => word.english),
  "Flashback": loadTs("lib/games/echoLex.ts").FLASHBACK_WORDS.map(word => word.english),
  "Speed Verb": verbs.flatMap(verb => [verb.base, `${verb.base}, ${verb.pastSimple[0]}, ${verb.pastParticiple[0]}`]),
  "Enigma Scroll": Object.values(loadTs("lib/games/enigma-scroll-targets.ts").ENIGMA_TARGETS).flat()
    .map(target => typeof target === "string" ? target : target.word),
  "Space Lex": [
    ...Object.values(loadTs("lib/games/space-lex-families.ts").WORD_FAMILIES).flat(),
    ...loadTs("lib/games/spaceLexShooter.ts").DISTRACTOR_WORDS,
    ...loadTs("lib/games/blaster-family-catalog.ts").familyCatalog.flatMap(group =>
      [...group.members, ...group.outsiders].map(word => word.en)),
  ],
  "Wordfall": Object.keys(loadTs("lib/games/wordfall-catalog.ts")
    .expandWordfallVocabulary(require(path.join(root, "lib/games/words/wordfall-words.json"))).translations),
};
// Les boutons « Prononcer » (mot à prononcer pendant la partie) jouent une version lente et articulée.
const slowTexts = new Set([
  ...libraryGames["Flash Translation"], ...libraryGames["Flashback"], ...libraryGames["Enigma Scroll"],
  ...verbs.map(verb => verb.base),
].filter(text => typeof text === "string").map(wordAudioSlug));
const librarySlugs = new Map();
for (const [game, texts] of Object.entries(libraryGames)) {
  for (const raw of texts) {
    if (typeof raw !== "string" || !raw.trim()) continue;
    const slug = wordAudioSlug(raw);
    if (!slug) continue;
    const text = wordAudioSpeech(raw);
    const entry = librarySlugs.get(slug) ?? { slug, text, games: [], slow: slowTexts.has(slug) };
    // Les majuscules et la ponctuation finale varient d'un jeu à l'autre (« Monday », « MONDAY »).
    if (entry.text.toLowerCase().replace(/[.!?]+$/, "") !== text.toLowerCase().replace(/[.!?]+$/, "")) {
      throw new Error(`Deux textes concurrents pour le fichier ${slug}.mp3 : ${entry.text} / ${text}`);
    }
    if (!entry.games.includes(game)) entry.games.push(game);
    librarySlugs.set(slug, entry);
  }
}
const wordLibrary = [...librarySlugs.values()].sort((a, b) => a.slug.localeCompare(b.slug, "en"));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ sourceDigest, spellStrike, echoSignal, wordLibrary }, null, 2));
  process.exit(0);
}

const dirOption = process.argv.indexOf("--audio-dir");
if (dirOption !== -1 && (!process.argv[dirOption + 1] || process.argv[dirOption + 1].startsWith("--"))) {
  throw new Error("--audio-dir attend le dossier contenant recordings.json.");
}
const audioDir = dirOption === -1 ? path.join(root, "public/audio") : path.resolve(process.argv[dirOption + 1]);
const check = process.argv.includes("--check");
const printReceipts = process.argv.includes("--checksums");
const spellIds = spellStrike.map(word => word.id);
const sentenceIds = spellIds.map(id => id + "-sentence");
const messageIds = echoSignal.map(scenario => scenario.id);
const normal = wordLibrary.map(entry => entry.slug);
const slow = wordLibrary.filter(entry => entry.slow).map(entry => entry.slug);
const groups = [
  ["Mots dictés", "spell-strike", spellIds],
  ["Phrases d’exemple", "spell-strike", sentenceIds],
  ["Messages", "echo-signal", messageIds],
  ["Bibliothèque de mots", "mots", normal],
  ["Versions lentes", "mots/lent", slow],
];
let healthy = true;
function fail(message) {
  console.error(message);
  healthy = false;
}

function checkNames(label, actual, expected) {
  if (!Array.isArray(actual)) return fail(label + " : liste absente.");
  const found = new Set(actual);
  const required = new Set(expected);
  const missing = expected.filter(id => !found.has(id));
  const extra = actual.filter(id => !required.has(id));
  if (found.size !== actual.length || required.size !== expected.length) fail(label + " : identifiants en double.");
  if (missing.length) fail(`${label} : ${missing.length} absent(s), dont ${missing.slice(0, 5).join(", ")}.`);
  if (extra.length) fail(`${label} : ${extra.length} inattendu(s), dont ${extra.slice(0, 5).join(", ")}.`);
}

function audioPath(folder, id) {
  return path.join(audioDir, folder, id + ".mp3");
}

const sizes = new Map();
for (const [label, folder, ids] of groups) {
  let present = 0;
  for (const id of ids) {
    const file = audioPath(folder, id);
    const stat = fs.statSync(file, { throwIfNoEntry: false });
    if (stat?.isFile() && stat.size > 0) {
      present++;
      sizes.set(file, stat.size);
    }
  }
  if (!printReceipts) console.log(`${label}: ${present}/${ids.length}`);
  if (present !== ids.length && (check || printReceipts)) fail(label + " : fichiers vides ou absents.");
}

if (check || printReceipts) {
  const readJson = file => JSON.parse(fs.readFileSync(path.join(audioDir, file), "utf8"));
  const pack = readJson("recordings.json");
  const index = readJson("mots/index.json");
  checkNames("recordings.words", pack.words, spellIds);
  checkNames("recordings.sentences", pack.sentences, spellIds);
  checkNames("recordings.dialogues", Object.keys(pack.dialogues ?? {}), messageIds);
  checkNames("index.normal", index.normal, normal);
  checkNames("index.lent", index.lent, slow);

  const expectedFiles = new Map();
  for (const [, folder, ids] of groups) {
    const files = expectedFiles.get(folder) ?? [];
    files.push(...ids);
    expectedFiles.set(folder, files);
  }
  for (const [folder, ids] of expectedFiles) {
    const entries = fs.readdirSync(path.join(audioDir, folder), { withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith(".mp3"))
      .map(entry => entry.name.slice(0, -4));
    checkNames(folder, entries, ids);
  }
  if (pack.sourceDigest !== sourceDigest) fail("Les textes ou les interlocuteurs du jeu ont changé.");
  for (const scenario of echoSignal) {
    const cast = new Map();
    for (const line of scenario.lines) {
      if (cast.has(line.speaker) && cast.get(line.speaker) !== line.voiceProfile) {
        fail(`Plusieurs voix pour ${line.speaker} dans ${scenario.id}.`);
      }
      cast.set(line.speaker, line.voiceProfile);
    }
    if (new Set(cast.values()).size !== cast.size || [...cast.values()].some(voice => !voice)) {
      fail("Distribution vocale incorrecte dans " + scenario.id);
    }
    const starts = pack.dialogues?.[scenario.id];
    if (!Array.isArray(starts) || starts.length !== scenario.lines.length || starts[0] !== 0 ||
        starts.some((value, i) => !Number.isFinite(value) || (i > 0 && value <= starts[i - 1]))) {
      fail("Repères des voix incorrects dans " + scenario.id);
    }
  }

  if (healthy) {
    const gameHash = createHash("sha256");
    for (const id of spellIds) {
      gameHash.update(fs.readFileSync(audioPath("spell-strike", id)));
      gameHash.update(fs.readFileSync(audioPath("spell-strike", id + "-sentence")));
    }
    for (const id of messageIds) gameHash.update(fs.readFileSync(audioPath("echo-signal", id)));
    const gameDigest = gameHash.digest("hex");
    if (gameDigest.slice(0, 12) !== pack.revision) fail("Révision incorrecte dans recordings.json.");

    // Le lot d'origine ne signait que les tailles. Les nouvelles révisions
    // invalident aussi le cache lorsqu'une reprise a la même longueur.
    const wordHash = createHash("sha256");
    for (const [prefix, ids] of [["", normal], ["lent/", slow]]) {
      for (const id of ids) {
        const file = audioPath("mots/" + prefix, id);
        const key = `${prefix}${id}:${sizes.get(file)};`;
        wordHash.update(key).update(fs.readFileSync(file));
      }
    }
    const wordDigest = wordHash.digest("hex");
    const originalPack = index.revision === "a974ddba76a0" &&
      wordDigest === "142ffe9fca426e22ccd70e4e0ab8317d3ca751d3ac878de498cecbc02128b64b";
    if (index.revision !== wordDigest.slice(0, 12) && !originalPack) {
      fail("Révision incorrecte dans mots/index.json.");
    }
    const fingerprints = {
      gameFilesSha256: gameDigest,
      wordFilesSha256: wordDigest,
      wordScriptsSha256: hashJson(wordLibrary.map(({ slug, text, slow }) => [slug, text, slow])),
      echoLineStartsSha256: hashJson(messageIds.map(id => [id, pack.dialogues[id]])),
    };
    if (printReceipts && healthy) console.log(JSON.stringify(fingerprints, null, 2));
    if (check) {
      const expected = require("./audio-fingerprints.json");
      for (const [key, actual] of Object.entries(fingerprints)) {
        if (expected[key] !== actual) fail("Différence avec le pack de référence : " + key);
      }
    }
  }
}
if (!healthy) process.exitCode = 1;
