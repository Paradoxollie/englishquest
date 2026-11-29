const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../..");
const engineCache = new Map();
function loadEngine(relativePath, stubBackend = false) {
  const filename = path.join(root, relativePath);
  if (!stubBackend && engineCache.has(filename)) return engineCache.get(filename).exports;
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  if (!stubBackend) engineCache.set(filename, loaded);
  loaded.require = request => {
    if (stubBackend && request.startsWith("@/")) return new Proxy({}, { get: () => () => { throw new Error("Invalid score reached the backend"); } });
    // Pure sibling modules (./levels...) are TypeScript too.
    if (request.startsWith("./") && fs.existsSync(path.join(path.dirname(filename), `${request}.ts`))) {
      return loadEngine(path.relative(root, path.join(path.dirname(filename), `${request}.ts`)));
    }
    return Module.prototype.require.call(loaded, request);
  };
  loaded._compile(output, filename);
  return loaded.exports;
}

const wordfall = loadEngine("lib/games/wordfall.ts");
const enigma = loadEngine("lib/games/enigma-scroll.ts");
const enigmaWords = loadEngine("lib/games/enigma-scroll-words.ts");
const space = loadEngine("lib/games/spaceLexShooter.ts");
let checks = 0;
function check(name, test) {
  test();
  checks += 1;
  console.log(`PASS ${name}`);
}

check("Wordfall retains used words beyond five catches", () => {
  const words = ["APPLE", "ANGLE", "ALERT", "ABOUT", "ABOVE", "ACTOR"];
  wordfall.initializeEnglishWords(words);
  let state = wordfall.startGame(wordfall.createGameState({ mode: "free" }));
  const falling = { id: "a", text: "A", displayText: "A", x: 50, lane: 1, y: 20, speed: 5 };
  for (const word of words) {
    state = { ...state, activeWords: [falling], activeWord: falling };
    const result = wordfall.processWordInput(state, word);
    assert.equal(result.success, true);
    state = result.newState;
  }
  assert.equal(state.usedWords.length, words.length);
  assert.equal(wordfall.validateFreeWord("APPLE", "A", state.usedWords).valid, false);
});

check("Wordfall recalls English from the French cue, including expressions and curly apostrophes", () => {
  assert.equal(wordfall.validateExactWord("  DUE   TO ", "DUE TO", "à cause de").valid, true);
  assert.equal(wordfall.validateExactWord("l’été", "SUMMER", "été").valid, false);
  assert.equal(wordfall.validateExactWord("I’m", "I'M", "je suis").valid, true);
});

check("Wordfall only spawns letters with an unused valid answer", () => {
  wordfall.initializeEnglishWords(["APPLE", "ANGLE", "XENON"]);
  const state = { ...wordfall.startGame(wordfall.createGameState({ mode: "free" })), usedWords: ["XENON"] };
  for (const rng of [() => 0, () => 0.999]) {
    assert.equal(wordfall.spawnFallingWord(state, { mode: "free" }, rng).displayText, "A");
  }
  const reserved = { id: "last-a", text: "A", displayText: "A", x: 18, lane: 0, y: 50, speed: 5 };
  assert.equal(wordfall.spawnFallingWord({ ...state, usedWords: ["XENON", "APPLE"], activeWord: reserved, activeWords: [reserved] }, { mode: "free" }, () => 0), null);
});

// Enigma : mots cibles relus (avec traduction et niveau) et propositions servies par public/data.
const enigmaTargets = loadEngine("lib/games/enigma-scroll-targets.ts");
const publicGuesses = Object.fromEntries([4, 5, 6].map(length => [
  length,
  JSON.parse(fs.readFileSync(path.join(root, `public/data/enigma-guesses-${length}.json`), "utf8")),
]));
const targetLists = Object.fromEntries([4, 5, 6].map(length => [length, enigmaTargets.ENIGMA_TARGETS[length].map(target => target.word)]));
const lists = enigmaWords.loadAndFilterWordLists(targetLists, publicGuesses);
enigma.initializeWordLists(lists);
check("Every Enigma target is a playable guess at all three lengths", () => {
  assert.equal(enigmaWords.validateWordLists(lists).valid, true);
  for (const length of [4, 5, 6]) {
    const served = new Set(publicGuesses[length]);
    for (const target of lists.targetWords[length]) {
      assert.equal(enigma.validateWord(target, length), true, `${length}: ${target}`);
      assert.ok(served.has(target), `${target} must be in public/data/enigma-guesses-${length}.json`);
    }
  }
});

check("Enigma targets: 450+ words per length, each translated and levelled", () => {
  const seen = new Set();
  for (const length of [4, 5, 6]) {
    const targets = enigmaTargets.ENIGMA_TARGETS[length];
    assert.ok(targets.length >= 450, `${length} letters: ${targets.length}`);
    for (const target of targets) {
      assert.equal(target.word.length, length, target.word);
      assert.match(target.word, /^[A-Z]+$/);
      assert.ok(!seen.has(target.word), `duplicate ${target.word}`);
      seen.add(target.word);
      assert.ok(target.french && target.french.trim() === target.french, `${target.word} needs a translation`);
      assert.ok([1, 2, 3, 4, 5].includes(target.level), `${target.word} level`);
      assert.equal(enigmaWords.filterInappropriateWords([target.word]).length, 1, `${target.word} is filtered`);
      assert.equal(enigmaTargets.getEnigmaTranslation(target.word), target.french);
    }
    for (const level of [1, 2, 3, 4, 5]) {
      const pool = enigmaTargets.enigmaTargetsForLevel(length, level);
      assert.ok(pool.length >= 40, `${length} letters, level ${level}: ${pool.length}`);
      assert.ok(pool.every(target => target.level <= level), "never above the player's level");
    }
    assert.ok(enigmaTargets.enigmaTargetsForLevel(length, 1).every(target => target.level === 1));
    const guessFile = fs.statSync(path.join(root, `public/data/enigma-guesses-${length}.json`)).size;
    assert.ok(guessFile < 400_000, `guess file ${length} stays small (${guessFile} bytes)`);
  }
  assert.ok(!fs.existsSync(path.join(root, "lib/games/words/enigma-scroll-words.json")), "the 61 000 guesses are no longer bundled");
});

check("Enigma offers contextual reuse for every beginner and advanced target", () => {
  const { getEnigmaExample } = loadEngine("lib/games/enigma-examples.ts");
  const counts = [0, 0, 0, 0, 0, 0];
  for (const target of Object.values(enigmaTargets.ENIGMA_TARGETS).flat()) {
    const sentence = getEnigmaExample(target.word.toLowerCase());
    if (!sentence) {
      assert.ok(target.level > 1 && target.level < 5, target.word);
      continue;
    }
    assert.match(sentence, new RegExp("\\b" + target.word + "\\b", "i"), target.word);
    counts[target.level]++;
  }
  assert.ok(counts.slice(1).every(count => count >= 30), counts.join(", "));
  assert.equal(getEnigmaExample("NOT-A-TARGET"), undefined);
});

check("Enigma client bundle imports no guess list", () => {
  const client = fs.readFileSync(path.join(root, "app/play/enigma-scroll/enigma-scroll-game.tsx"), "utf8");
  assert.ok(!/words\/enigma-scroll-words\.json/.test(client));
  assert.match(client, /\/data\/enigma-guesses-\$\{length\}\.json/);
});

check("Enigma streak counts actual wins and preserves cumulative score", () => {
  let state = enigma.createRandomGameState(5);
  assert.equal(state.bestStreak, 0);
  assert.equal(state.currentStreak, 0);
  let firstScore;
  for (let wins = 1; wins <= 3; wins += 1) {
    const result = enigma.submitGuess(state, state.targetWord, 90);
    state = result.state;
    assert.equal(state.currentStreak, wins);
    assert.equal(state.bestStreak, wins);
    assert.equal(state.wordsFound, wins);
    if (wins === 1) firstScore = state.totalScore;
    else assert.ok(state.totalScore > firstScore);
    state = enigma.resetForNewRandomWord(state, new Set([state.targetWord]));
  }
});

check("Enigma duplicate-letter feedback consumes each target occurrence once", () => {
  enigma.initializeWordLists({ targetWords: { 5: ["APPLE"] }, validGuesses: { 5: ["APPLE", "ALLEY"] } });
  const result = enigma.submitGuess(enigma.createInitialGameState("APPLE"), "ALLEY", 90);
  assert.deepEqual(result.state.rows[0].cells.map(cell => cell.status), ["correct", "present", "absent", "present", "absent"]);
});

check("Wordfall exact mode drops words of the player's level (70 %) and the level below", () => {
  const original = JSON.parse(fs.readFileSync(path.join(root, "lib/games/words/wordfall-words.json"), "utf8")).manualWords;
  const data = loadEngine("lib/games/wordfall-catalog.ts").expandWordfallVocabulary(original);
  const levels = data.levels;
  for (const word of Object.keys(data.translations)) assert.ok([1, 2, 3, 4, 5].includes(levels[word]), `${word} has a level`);
  const counts = [1, 2, 3, 4, 5].map(level => Object.values(levels).filter(value => value === level).length);
  assert.ok(counts.every(count => count >= 300), `plenty of words at every level: ${counts}`);
  wordfall.initializeWordLists({ translations: data.translations, wordsByLength: data.wordsByLength, expressions: data.expressions, levels });
  for (const level of [1, 3, 5]) {
    let state = wordfall.startGame(wordfall.createGameState({ mode: "exact", vocabLevel: level }));
    const picked = [];
    for (let i = 0; i < 200; i += 1) {
      const word = wordfall.spawnFallingWord({ ...state, activeWords: [], activeWord: null }, { mode: "exact" });
      assert.ok(word, "a word falls");
      picked.push(levels[word.text]);
      state = { ...state, usedWords: [...state.usedWords, word.text] };
    }
    assert.ok(picked.every(value => value === level || value === level - 1), `level ${level}: ${[...new Set(picked)]}`);
    if (level > 1) {
      const main = picked.filter(value => value === level).length;
      assert.ok(main > 110 && main < 170, `level ${level}: ${main} of 200 at the player's level`);
    }
  }
});

check("Wordfall caught words are not dropped again while others remain", () => {
  const data = JSON.parse(fs.readFileSync(path.join(root, "lib/games/words/wordfall-words.json"), "utf8")).manualWords;
  wordfall.initializeWordLists({ translations: data.translations, wordsByLength: data.wordsByLength, expressions: data.expressions, levels: data.levels });
  let state = wordfall.startGame(wordfall.createGameState({ mode: "exact", vocabLevel: 2 }));
  const word = wordfall.spawnFallingWord(state, { mode: "exact" });
  state = { ...state, activeWords: [word], activeWord: word };
  assert.equal(word.displayText, word.translation);
  const result = wordfall.processWordInput(state, word.text);
  assert.equal(result.success, true);
  assert.ok(result.newState.usedWords.includes(word.text));
  assert.equal(wordfall.startGame({ ...result.newState, gameOver: true }).vocabLevel, 2, "replay keeps the level");
});

check("Wordfall accepts other English answers with the same French cue", () => {
  wordfall.initializeDictionary({ HOME: "maison", HOUSE: "maison", HORSE: "cheval", SURE: "sûr", ON: "sur" });
  assert.equal(wordfall.validateExactWord("house", "HOME", "maison").valid, true);
  assert.equal(wordfall.validateExactWord("horse", "HOME", "maison").valid, false);
  assert.equal(wordfall.validateExactWord("neighbor", "NEIGHBOUR", "voisin").valid, true);
  assert.equal(wordfall.validateExactWord("on", "SURE", "sûr").valid, false);
  for (const [answer, canonical, french] of [
    ["bicycle", "BIKE", "vélo"], ["telephone", "PHONE", "téléphone"],
    ["flashlight", "TORCH", "lampe de poche"], ["to caramelize", "CARAMELISE", "caraméliser"],
    ["take the elevator", "TAKE THE LIFT", "prends l’ascenseur"],
    ["inexpensive", "CHEAP", "bon marché"], ["present", "GIFT", "cadeau"],
    ["to purchase", "BUY", "acheter"], ["to drink", "DRINK", "boire"], ["mum", "MOTHER", "mère"],
  ]) {
    assert.equal(wordfall.validateExactWord(answer, canonical, french).valid, true, french);
  }
  assert.equal(wordfall.validateExactWord("present", "CURRENT", "actuel").valid, false);
  assert.equal(wordfall.validateExactWord("to hand", "HAND", "main").valid, false);
  assert.equal(wordfall.validateExactWord("to can", "CAN", "pouvoir").valid, false);
});

function playingState() {
  return { ...space.createGameState(), isRunning: true, waveStatus: "playing", waveTarget: 10 };
}
function enemy(id, isTarget = true, y = 0.5) {
  return { ...space.spawnEnemy(playingState(), null), id, text: isTarget ? "HAPPY" : "TABLE", isTarget, x: 0.5, baseX: 0.5, y };
}
function bullet(id, y = 0.5) {
  return { id, x: 0.5, y, speed: 0.12 };
}

check("Space Lex two bullets can score one enemy only once", () => {
  const initial = { ...playingState(), enemies: [enemy("target")], bullets: [bullet("one"), bullet("two")] };
  const result = space.checkCollisions(initial, null);
  assert.equal(result.score, 10);
  assert.equal(result.waveProgress, 1);
  assert.equal(result.comboCount, 1);
  assert.equal(result.enemies.length, 0);
  assert.equal(result.bullets.length, 1);
  assert.equal(initial.score, 0);
});

check("Space Lex fires at the selected label even past the ship or behind another word", () => {
  for (const y of [0.21, 0.97]) for (const correct of [true, false]) {
    const chosen = enemy("chosen", correct, y);
    const other = enemy("other", !correct, 0.7);
    const state = { ...playingState(), enemies: [other, chosen], queuedWordId: chosen.id };
    const fired = space.fireBullet(state, 240);
    const hit = space.checkCollisions(space.updateBullets(fired, 72), null);
    assert.deepEqual(hit.enemies.map(word => word.id), [other.id]);
    assert.deepEqual(hit.feedbackMessages.map(message => message.text), [chosen.text]);
    assert.equal(hit.waveProgress, correct ? 1 : 0);
    assert.equal(hit.lives, correct ? 3 : 2);
    assert.equal(hit.score, correct ? 10 : 0);
    assert.equal(hit.bullets.length, 0);
  }
});

check("Space Lex holds a tap through the normal cooldown and never redirects a stale choice", () => {
  const chosen = enemy("chosen");
  const state = { ...playingState(), enemies: [chosen], queuedWordId: chosen.id, lastBulletTime: Date.now() };
  assert.equal(space.fireBullet(state, 240), state);
  const fired = space.fireBullet({ ...state, lastBulletTime: Date.now() - 241 }, 240);
  assert.equal(fired.queuedWordId, null);
  assert.equal(fired.bullets[0].targetId, chosen.id);
  const other = enemy("other", false);
  const expired = space.fireBullet({ ...state, enemies: [other], lastBulletTime: 0 }, 240);
  assert.equal(expired.queuedWordId, null);
  assert.equal(expired.bullets.length, 0);
  const spent = space.checkCollisions({ ...fired, enemies: [other] }, null);
  assert.deepEqual(spent.enemies, [other]);
  assert.equal(spent.lives, 3);
  assert.equal(spent.bullets.length, 0);
  for (const reset of [space.resumeGame(state), space.startNextWave(state), space.resetGame(state)]) {
    assert.equal(reset.queuedWordId, null);
  }
});

check("Space Lex keyboard aim stays aligned as soon as the arrow is released", () => {
  let state = playingState();
  for (let frame = 0; frame < 8; frame++) state = space.updateShipPosition(space.moveShip(state, "right"), 16);
  assert.ok(state.shipX > 0.5);
  const releasedX = state.shipX;
  for (let frame = 0; frame < 20; frame++) state = space.updateShipPosition(space.moveShip(state, "stop"), 16);
  assert.equal(state.shipX, releasedX);
  assert.equal(space.fireBullet(state, 240).bullets[0].x, releasedX);
});

check("Space Lex two bullets on one distractor remove a single life", () => {
  const result = space.checkCollisions({ ...playingState(), enemies: [enemy("wrong", false)], bullets: [bullet("one"), bullet("two")] }, null);
  assert.equal(result.lives, 2);
});

check("Space Lex bullets hit words crossed between animation frames", () => {
  const initial = { ...playingState(), enemies: [enemy("target")], bullets: [bullet("fast", 0.65)] };
  const moved = space.updateBullets(initial, 33.34);
  assert.ok(moved.bullets[0].y < 0.5);
  assert.equal(space.checkCollisions(moved, null).score, 10);
});

check("Space Lex wave completion grants the clear bonus once", () => {
  const result = space.checkCollisions({ ...playingState(), waveTarget: 1, enemies: [enemy("first"), enemy("second")], bullets: [bullet("one"), bullet("two")] }, null);
  assert.equal(result.score, 110);
  assert.equal(result.waveProgress, 1);
  assert.equal(result.waveStatus, "cleared");
  assert.equal(space.checkCollisions(result, null), result);
});

check("Space Lex keeps long labels inside the board and uses their visible width for a shot", () => {
  const long = { ...enemy("long-word"), text: "BOARDING PASS", x: 0.08, baseX: 0.08 };
  const widths = new Map([[long.id, 0.46]]);
  const state = space.updateEnemies({ ...playingState(), enemies: [long] }, 16, widths);
  assert.equal(state.enemies[0].x, 0.23);
  const atEdge = { ...bullet("edge", state.enemies[0].y), x: 0.43 };
  assert.equal(space.checkCollisions({ ...state, bullets: [atEdge] }, null, widths).score, 10);
  const outside = { ...atEdge, x: 0.51 };
  assert.equal(space.checkCollisions({ ...state, bullets: [outside] }, null, widths).score, 0);
});

check("Space Lex death prevents later bullets from earning more points", () => {
  const result = space.checkCollisions({ ...playingState(), lives: 1, enemies: [enemy("wrong", false), enemy("right")], bullets: [bullet("one"), bullet("two")] }, null);
  assert.equal(result.gameOver, true);
  assert.equal(result.score, 0);
});

check("Space Lex boss hit leaves the previous React state immutable", () => {
  const mission = space.generateMission(5);
  const initial = { ...playingState(), mission, boss: { id: "boss", name: "Boss", hp: 15, maxHp: 15, x: 0.5, y: 0.2, phase: 1 }, enemies: [enemy("target")], bullets: [bullet("one")] };
  const result = space.checkCollisions(initial, mission);
  assert.equal(initial.boss.hp, 15);
  assert.equal(result.boss.hp, 14);
  const moved = space.updateEnemies(initial, 16);
  assert.equal(initial.boss.x, 0.5);
  assert.notEqual(moved.boss, initial.boss);
});

check("Space Lex boss has a stable visible synonym mission", () => {
  const mission = space.generateMission(5);
  assert.ok(mission.label.includes(mission.synonymKey));
  for (let i = 0; i < 300; i += 1) {
    const spawned = space.spawnEnemy(playingState(), mission);
    assert.equal(spawned.isTarget, space.isTargetWord(spawned.text, mission));
    assert.notEqual(spawned.text, "EMPTY");
  }
});

check("Space Lex neutral distractors cannot overlap a valid target", () => {
  const missions = [
    ...Object.keys(space.WORD_FAMILIES).map(theme => ({ type: "WORD_FAMILY", theme })),
    ...Object.keys(space.CONNECTORS).map(connectorCategory => ({ type: "CONNECTORS", connectorCategory })),
    ...Object.keys(space.SYNONYMS).map(synonymKey => ({ type: "SYNONYMS", synonymKey })),
  ];
  for (const mission of missions) {
    for (let i = 0; i < 100; i += 1) {
      const spawned = space.spawnEnemy(playingState(), mission);
      assert.equal(spawned.isTarget, space.isTargetWord(spawned.text, mission), `${mission.type}: ${spawned.text}`);
    }
  }
});

check("Space Lex beginners get French missions, easy words and no connectors", () => {
  for (const level of [1, 2]) {
    for (let i = 0; i < 300; i += 1) {
      const mission = space.generateMission(1 + (i % 6), level);
      assert.notEqual(mission.type, "CONNECTORS");
      assert.equal(mission.lang, "fr");
      assert.match(mission.label, /^(Tire sur|Boss : tire sur)/);
      if (mission.type === "WORD_FAMILY") assert.ok(space.EASY_WORD_FAMILIES[mission.theme], mission.theme);
      else assert.ok(space.EASY_SYNONYMS[mission.synonymKey], mission.synonymKey);
      const enemyWord = space.spawnEnemy(playingState(), mission);
      const word = enemyWord.text.toLowerCase();
      assert.equal(enemyWord.isTarget, space.isTargetWord(word, mission));
      const full = mission.type === "WORD_FAMILY" ? space.WORD_FAMILIES[mission.theme] : space.SYNONYMS[mission.synonymKey];
      if (!enemyWord.isTarget) assert.ok(!full.includes(word), `${word} is right for ${mission.label}`);
    }
  }
  const advanced = space.generateMission(1, 4);
  assert.equal(advanced.lang, "en");
  assert.match(advanced.label, /^Shoot/);
});

check("Space Lex dialogues: simple English with French subtitles for beginners", () => {
  for (const wave of [1, 5]) {
    const beginner = space.getDialogueForWave(wave, 1);
    assert.ok(beginner.lines.every(line => line.subtitle && line.text.length < 70), `wave ${wave}`);
    assert.ok(space.getDialogueForWave(wave, 4).lines.every(line => !line.subtitle));
  }
  const started = space.startGame(space.createGameState(2));
  assert.equal(started.mission.lang, "fr");
  assert.ok(started.currentDialogue.lines[0].subtitle);
  assert.equal(space.resetGame(started).vocabLevel, 2);
  assert.ok(!JSON.stringify(space.getDialogueForWave(1, 3)).includes("the Sector 7"));
});

check("Space Lex word data: no misspelt or duplicated entries, distractors never fit the mission", () => {
  for (const [name, bank] of Object.entries({ ...space.WORD_FAMILIES, ...space.CONNECTORS, ...space.SYNONYMS })) {
    assert.equal(new Set(bank).size, bank.length, `duplicates in ${name}`);
    for (const word of bank) assert.match(word, /^[a-z][a-z' -]*[a-z]$/, `${name}: ${word}`);
  }
  for (const [key, easy] of Object.entries(space.EASY_SYNONYMS)) for (const word of easy) assert.ok(space.SYNONYMS[key].includes(word), `${key}: ${word}`);
  for (const [theme, easy] of Object.entries(space.EASY_WORD_FAMILIES)) for (const word of easy) assert.ok(space.WORD_FAMILIES[theme].includes(word), `${theme}: ${word}`);
  // Mission FOOD : ni poisson ni poulet comme mauvais mots ; mission TRAVEL : pas de bus.
  for (const [theme, forbidden] of [["FOOD", ["fish", "chicken"]], ["TRAVEL", ["bus", "beach"]], ["FUTURE_JOBS", ["doctor", "lawyer", "astronaut"]]]) {
    const mission = { type: "WORD_FAMILY", theme, targetCount: 10 };
    for (let i = 0; i < 400; i += 1) {
      const enemyWord = space.spawnEnemy(playingState(), mission);
      assert.ok(enemyWord.isTarget || !forbidden.includes(enemyWord.text.toLowerCase()), `${theme}: ${enemyWord.text}`);
    }
  }
});

// Walk through both sides of the preview timer, forcing either a target or a decoy.
function nextLexWord(state, target = true) {
  const initialRandom = Math.random;
  try {
    Math.random = () => target ? 0 : 0.9;
    const preview = space.spawnEnemiesIfNeeded({ ...state, enemies: [], lastEnemySpawnTime: Date.now() - 2500 }, state.mission);
    assert.ok(preview.upcomingEnemy);
    const held = space.spawnEnemiesIfNeeded(preview, state.mission);
    assert.equal(held.vocabulary, preview.vocabulary);
    const shown = space.spawnEnemiesIfNeeded({ ...held, upcomingEnemySpawnTime: Date.now() - 1 }, state.mission);
    assert.equal(shown.enemies[0].text, preview.upcomingEnemy.text);
    assert.equal(shown.vocabulary, preview.vocabulary);
    assert.equal(shown.enemies[0].isTarget, target);
    return shown;
  } finally {
    Math.random = initialRandom;
  }
}

check("Space Lex guided openings sample a broad family before repeating", () => {
  const themes = Object.keys(space.EASY_WORD_FAMILIES);
  const recent = [];
  for (let i = 0; i < themes.length; i++) {
    const theme = space.startGame(space.createGameState(1), recent).mission.theme;
    assert.ok(!recent.includes(theme));
    recent.push(theme);
  }
  assert.equal(space.startGame(space.createGameState(1), recent).mission.theme, recent[0]);
  assert.ok(themes.length >= 18 && Object.keys(space.WORD_FAMILIES).length >= 31);
  for (const level of [1, 2]) assert.equal(space.startGame(space.createGameState(level)).mission.type, "WORD_FAMILY");
  for (const [theme, words] of Object.entries(space.EASY_WORD_FAMILIES)) {
    assert.ok(words.length >= 24, theme);
    const mission = { type: "WORD_FAMILY", theme, easy: true };
    let state = { ...playingState(), mission };
    const drawn = [];
    for (let i = 0; i < words.length; i++) {
      state = nextLexWord(state);
      drawn.push(state.enemies[0].text.toLowerCase());
    }
    assert.deepEqual([...drawn].sort(), [...words].sort(), theme);
    const firstOfNextCycle = nextLexWord(state).enemies[0].text.toLowerCase();
    assert.ok(!drawn.slice(-3).includes(firstOfNextCycle), theme);
  }
  assert.ok(Object.values(space.WORD_FAMILIES).every(words => words.length >= 36));
});

check("Space Lex gives escaped targets a second chance after three other targets", () => {
  const mission = { type: "WORD_FAMILY", theme: "TRAVEL", easy: true };
  let state = nextLexWord({ ...playingState(), mission });
  const first = state.enemies[0];
  const beforeMiss = state.vocabulary;
  state = space.checkEnemiesReachedBottom({ ...state, enemies: [{ ...first, y: 1 }] }, mission);
  assert.equal(beforeMiss.reviews.length, 0);
  assert.equal(state.vocabulary.reviews.length, 1);

  const intervening = new Set();
  for (let i = 0; i < 3; i++) {
    const beforeDecoy = state.vocabulary;
    state = nextLexWord(state, false);
    assert.equal(state.vocabulary, beforeDecoy);
    const wrong = state.enemies[0];
    const shot = space.checkCollisions({ ...state, enemies: [{ ...wrong, x: 0.5, y: 0.5 }], bullets: [bullet("wrong")] }, mission);
    assert.equal(shot.vocabulary, beforeDecoy, "shooting a decoy must never schedule it as a target");
    state = nextLexWord(state);
    assert.notEqual(state.enemies[0].text, first.text);
    intervening.add(state.enemies[0].text);
  }
  assert.equal(intervening.size, 3);
  state = nextLexWord(state);
  assert.equal(state.enemies[0].text, first.text);
  assert.equal(state.vocabulary.reviews.length, 0);
  assert.equal(nextLexWord(state).enemies[0].text === first.text, false);
  for (const reset of [space.startNextWave(state), space.startGame(state), space.resetGame(state)]) {
    assert.equal(reset.vocabulary.targetsShown, 0);
    assert.deepEqual(reset.vocabulary.reviews, []);
  }
});

check("Space Lex synonyms give a genuine example and never spawn their own cue", () => {
  for (const easy of [true, false]) {
    for (const synonymKey of Object.keys(easy ? space.EASY_SYNONYMS : space.SYNONYMS)) {
      for (const type of ["SYNONYMS", "BOSS"]) {
        const mission = { type, easy, synonymKey };
        assert.equal(space.isTargetWord(synonymKey, mission), false);
        assert.ok(space.isTargetWord(space.getMissionExample(mission), mission));
        let state = { ...playingState(), mission };
        const drawn = new Set();
        for (let i = 0; i < 4; i++) {
          state = nextLexWord(state);
          assert.notEqual(state.enemies[0].text, synonymKey);
          drawn.add(state.enemies[0].text);
        }
        assert.equal(drawn.size, 4);
        assert.notEqual(nextLexWord(state, false).enemies[0].text, synonymKey);
      }
    }
  }
});

check("Space Lex clears preview data when moving to a new wave", () => {
  const next = space.startNextWave({ ...playingState(), upcomingEnemy: enemy("old"), upcomingEnemySpawnTime: 123 });
  assert.equal(next.upcomingEnemy, null);
  assert.equal(next.upcomingEnemySpawnTime, 0);
});

check("Space Lex pause preserves preview, transition and power-up time", () => {
  const initial = { ...playingState(), shipVelocity: 0.005, waveTransitionTime: 1_000, lastEnemySpawnTime: 1_100, upcomingEnemySpawnTime: 2_000, activePowerUps: [{ type: "slowmo", endTime: 5_000 }] };
  const result = space.resumeGame(initial, 10_000);
  assert.equal(result.waveTransitionTime, 11_000);
  assert.equal(result.upcomingEnemySpawnTime, 12_000);
  assert.equal(result.activePowerUps[0].endTime, 15_000);
  assert.equal(result.lastBulletTime, 0);
  assert.equal(result.shipVelocity, 0);
  assert.equal(initial.activePowerUps[0].endTime, 5_000);
});

check("Space Lex touch reaches finger position and respects board edges", () => {
  assert.equal(space.setShipTarget(playingState(), 0.85).shipX, 0.85);
  assert.equal(space.setShipTarget(playingState(), 2).shipX, 0.98);
  assert.equal(space.setShipTarget(playingState(), -1).shipX, 0.02);
});

check("Wordfall normalizes hyphens and apostrophes and scales active word cap", () => {
  wordfall.initializeWordLists({
    translations: { "ICE-CREAM": "crème glacée", "TODAY": "aujourd'hui", "APPLE": "pomme" },
    wordsByLength: { 5: ["TODAY", "APPLE"] },
    levels: { "ICE-CREAM": 1, "TODAY": 1, "APPLE": 1 },
  });
  const start = wordfall.startGame(wordfall.createGameState({ mode: "exact" }));
  const card = { id: "ice", text: "ICE-CREAM", displayText: "crème glacée", translation: "crème glacée", x: 50, lane: 1, y: 20, speed: 8.5 };
  const hit = wordfall.processWordInput({ ...start, activeWords: [card], activeWord: card }, "ice cream");
  assert.equal(hit.success, true);
  assert.equal(hit.matchedWord.id, "ice");
  const apostropheCard = { id: "today", text: "TODAY", displayText: "aujourd'hui", translation: "aujourd'hui", x: 50, lane: 1, y: 20, speed: 8.5 };
  const hit2 = wordfall.processWordInput({ ...start, activeWords: [apostropheCard], activeWord: apostropheCard }, "today");
  assert.equal(hit2.success, true);
  assert.equal(wordfall.getWordfallMaxActiveWords({ ...start, level: 1 }), 1);
  // At beginner levels only one cue falls at a time.
  assert.equal(wordfall.getWordfallMaxActiveWords({ ...start, level: 3 }), 1);
  assert.equal(wordfall.getWordfallMaxActiveWords({ ...start, level: 4 }), 2);
  assert.equal(wordfall.getWordfallMaxActiveWords({ ...start, level: 7 }), 3);
});

check("Enigma multiplier reaches up to 2.5x across winning streak", () => {
  enigma.initializeWordLists({ targetWords: { 5: ["APPLE", "BRAVE", "CHAIR", "DREAM", "EAGLE", "FLAME", "GRAPE", "HOUSE", "IMAGE", "JUICE", "KNIFE", "LIGHT"] }, validGuesses: { 5: ["APPLE", "BRAVE", "CHAIR", "DREAM", "EAGLE", "FLAME", "GRAPE", "HOUSE", "IMAGE", "JUICE", "KNIFE", "LIGHT"] } });
  let st = enigma.createInitialGameState("APPLE");
  let firstPoints = 0;
  let laterPoints = 0;
  const seq = ["APPLE", "BRAVE", "CHAIR", "DREAM", "EAGLE", "FLAME", "GRAPE", "HOUSE", "IMAGE", "JUICE", "KNIFE", "LIGHT"];
  for (let i = 0; i < seq.length; i += 1) {
    if (i > 0) st = enigma.resetForNewWord(st, seq[i]);
    const res = enigma.submitGuess(st, seq[i], 90);
    st = res.state;
    if (i === 0) firstPoints = res.result.pointsEarned;
    if (i === seq.length - 1) laterPoints = res.result.pointsEarned;
  }
  assert.ok(laterPoints > firstPoints * 2, `${laterPoints} should surpass 2x of ${firstPoints}`);
});

const salvos = loadEngine("lib/games/blaster-salvos.ts");
const salvoCards = loadEngine("lib/games/blaster-cards.ts");
const salvoRules = loadEngine("lib/games/blaster-salvo-rules.ts");
const patrol = loadEngine("lib/games/blaster-patrol.ts");

check("Patrol deliveries reward interceptions and each pickup has a separate physical effect", () => {
  const w=patrol.createPatrol(1,1,()=>.5), input=patrol.neutralPatrolInput();
  w.rockIn=1000;
  function hit(slot) {
    patrol.startPatrolWave(w,1,false);w.age=2;patrol.placePatrolMarks(w);
    const m=w.marks[slot];w.bolts.push({x:m.x,y:m.y+.03,wave:w.serial});
    assert.ok(patrol.tickPatrol(w,input,.02).some(e=>e.kind==="hit" && e.slot===slot));
  }
  function collect(kind) {
    assert.equal(w.capsule.kind,kind);w.shipX=w.capsule.x;w.shipY=w.capsule.y;
    assert.deepEqual(patrol.tickPatrol(w,input,.02),[]);assert.equal(w.capsule,null);
  }
  hit(0);assert.equal(w.hitsToDrop,2);
  hit(1);assert.equal(w.capsule,null);hit(1);
  patrol.startPatrolWave(w,2,false);collect("slow");assert.equal(w.slow,8);
  const normal=patrol.createPatrol(1,1,()=>.5);patrol.startPatrolWave(normal,2,false);
  Object.assign(normal,{shipX:w.shipX,shipY:w.shipY,age:w.age,rockIn:1000});
  const start=w.age;input.dx=1;
  for(let i=0;i<6;i++){patrol.tickPatrol(w,input,.05);patrol.tickPatrol(normal,input,.05);}
  assert.ok(Math.abs((w.age-start)*2-(normal.age-start))<1e-8);assert.equal(w.shipX,normal.shipX);
  input.dx=0;for(let i=0;i<3;i++)hit(1);collect("triple");assert.equal(w.triple,8);
  for(let i=0;i<3;i++)hit(1);collect("shield");assert.ok(w.shield);
  patrol.startPatrolWave(w,2,false);
  w.rocks.push({x:w.shipX,y:w.shipY,dx:0,dy:0,size:32,angle:0,spin:0,variant:0});
  assert.deepEqual(patrol.tickPatrol(w,input,.02),[]);assert.equal(w.shield,false);assert.ok(w.immunity>0);
});

check("Cannon energy recovers after a long burst; wing bolts clear meteors without marking words", () => {
  const w=patrol.createPatrol(1,1,()=>.3);patrol.startPatrolWave(w,1,false);w.rockIn=999;
  const input={...patrol.neutralPatrolInput(),firing:true};
  w.triple=8;patrol.tickPatrol(w,input,.02);assert.equal(w.bolts.filter(b=>b.drift).length,2);
  assert.equal(w.energy,85);input.firing=false;w.bolts=[];
  w.age=2;patrol.placePatrolMarks(w);const m=w.marks[0];
  w.bolts.push({x:m.x,y:m.y+.04,wave:w.serial,drift:1});
  assert.ok(!patrol.tickPatrol(w,input,.05).some(e=>e.kind==="hit"));assert.equal(m.gone,false);
  w.bolts=[];w.rocks.push({x:.7,y:.7,dx:0,dy:0,size:32,angle:0,spin:0,variant:0});
  w.bolts.push({x:.7,y:.72,wave:w.serial,drift:1});
  assert.deepEqual(patrol.tickPatrol(w,input,.05),[]);assert.equal(w.rocks.length,0);
  input.firing=true;
  for(let i=0;i<120&&!w.recharging;i++)patrol.tickPatrol(w,input,.05);
  assert.ok(w.recharging && w.energy<15);assert.ok(!patrol.tickPatrol(w,input,.05).some(e=>e.kind==="shot"));
  input.firing=false;for(let i=0;i<85;i++)patrol.tickPatrol(w,input,.05);
  assert.equal(w.energy,100);assert.equal(w.recharging,false);
});

check("Successive patrol sorties rotate actual vocabulary and the twelve A1 opening objects", () => {
  assert.ok(salvoCards.vocabularySize>2400);
  const storage=new Map(), oldWindow=global.window;
  global.window={localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
  try {
    const images=new Set();
    for(let i=0;i<12;i++){
      const first=salvos.launchSalvo(1,salvos.patrolHistory()).rounds[0].target;
      assert.ok(!images.has(first.word.en));images.add(first.word.en);salvos.rememberPatrolTarget(first);
    }
    for(const {value:level} of salvoCards.SALVO_LEVELS) {
      storage.clear();const seen=new Set();
      for(let i=0;i<5;i++) {
        const state=salvos.launchSalvo(level,salvos.patrolHistory());
        const unique=[...new Map(state.rounds.map(r=>[r.target.word.en,r.target])).values()];
        assert.equal(unique.length,5);assert.ok(new Set(unique.map(t=>t.pack.theme??t.pack.id)).size>=4);
        for(const target of unique) {
          assert.ok(!seen.has(target.word.en),target.word.en);seen.add(target.word.en);salvos.rememberPatrolTarget(target);
        }
      }
    }
  } finally {if(oldWindow===undefined)delete global.window;else global.window=oldWindow;}
});

check("A missed word returns across sorties until two clean English retrievals", () => {
  const storage=new Map(), oldWindow=global.window;
  global.window={localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
  try {
    const original=salvos.launchSalvo(1,[]).rounds[0];
    salvos.recordPatrolRecall(original,"miss");
    assert.equal(salvos.duePatrolWord(2),undefined);
    const retry=salvos.launchSalvo(1,[],undefined,salvos.duePatrolWord(1)).rounds[2];
    assert.equal(retry.kind,"english");assert.equal(retry.target.word,original.target.word);
    salvos.recordPatrolRecall(original,"clean");
    salvos.recordPatrolRecall(retry,"clean");
    assert.equal(salvos.duePatrolWord(1).word,original.target.word);
    salvos.recordPatrolRecall(retry,"clean");
    assert.equal(salvos.duePatrolWord(1),undefined);
  } finally {if(oldWindow===undefined)delete global.window;else global.window=oldWindow;}
});

check("Descent allows reading in every sector and speeds up progressively on both layouts", () => {
  for(const [width,height,stacked] of [[320,420,true],[990,520,false],[667,205,true]]) {
    for(const level of [1,4,7]) {
      const times=[1,2,3].map(sector=>{
        const w=patrol.createPatrol(level,sector,()=>.5);
        w.width=width;w.height=height;patrol.startPatrolWave(w,0,stacked);w.rockIn=1000;
        const input=patrol.neutralPatrolInput();
        for(let count=1;count<=700;count++)if(patrol.tickPatrol(w,input,.05).some(e=>e.kind==="escape"))return count*.05;
        throw Error("No intercept deadline");
      });
      assert.ok(times[0]>17 && times[2]>14 && times[0]>times[1] && times[1]>times[2],JSON.stringify(times));
    }
  }
});

check("Patrol flight moves in two axes and a physical bolt hits only its own lane after travelling",() => {
  const w=patrol.createPatrol(1,1,()=>.4);
  patrol.startPatrolWave(w,0,false);w.rockIn=1000;
  const input=patrol.neutralPatrolInput(), startY=w.marks[0].y;
  input.dx=-1;input.dy=-1;
  for(let i=0;i<12;i++)patrol.tickPatrol(w,input,1/60);
  assert.ok(w.shipX<.45 && w.shipY<.8 && w.marks[0].y>=startY);
  for(let i=0;i<65;i++)patrol.tickPatrol(w,patrol.neutralPatrolInput(),1/60);
  input.dx=0;input.dy=0;w.shipX=w.marks[0].x;input.firing=true;
  const first=patrol.tickPatrol(w,input,1/60);assert.ok(first.some(e=>e.kind==="shot"));
  assert.equal(w.bolts.length,1);assert.ok(w.marks.every(m=>!m.gone));
  input.firing=false;let event;
  for(let i=0;i<70 && !event;i++)event=patrol.tickPatrol(w,input,1/60).find(e=>e.kind==="hit");
  assert.equal(event.slot,0);assert.ok(w.marks[0].gone);assert.ok(!w.marks[1].gone && !w.marks[2].gone);
});
check("Patrol checks meteor contact, dodge, damage immunity and language answers separately",() => {
  function run(dx){
    const w=patrol.createPatrol(1,1,()=>.4);patrol.startPatrolWave(w,1,false);w.rockIn=1000;
    w.rocks.push({x:w.shipX,y:w.shipY-.2,dx:0,dy:.22,size:32,angle:0,spin:1,variant:0});
    const input=patrol.neutralPatrolInput();input.dx=dx;const events=[];
    for(let i=0;i<75;i++)events.push(...patrol.tickPatrol(w,input,1/60));
    if(dx===0){assert.ok(w.immunity>0);w.rocks.push({x:w.shipX,y:w.shipY,dx:0,dy:0,size:32,angle:0,spin:1,variant:0});
      assert.ok(!patrol.tickPatrol(w,input,.02).some(e=>e.kind==="damage"));}
    return events;
  }
  assert.equal(run(0).filter(e=>e.kind==="damage").length,1);
  assert.equal(run(1).filter(e=>e.kind==="damage").length,0);
  const initial=salvos.launchSalvo(1,[]), damaged=salvos.hitByMeteor(initial);
  assert.equal(damaged.lives,2);assert.deepEqual(initial.counts,damaged.counts);
  const lost=salvos.escapeSalvo(damaged,80);assert.equal(lost.lives,1);assert.equal(lost.counts.escaped,1);
  assert.equal(salvos.escapeSalvo(lost,82),lost);assert.equal(salvos.fireSalvo(lost,0,95),lost);
  const next=salvos.advanceSalvo(lost,80+salvoRules.IMPACT_MS);assert.equal(next.step,1);assert.ok(next.pending.length);
  const end=salvos.escapeSalvo(next,1400);assert.equal(end.lives,0);assert.equal(salvos.advanceSalvo(end,3000),end);
  assert.ok(salvoRules.validSalvoScore(end.counts,0,1,0,0,2,18000));
});
check("A missed cargo leaves the bottom once and never awards a correct interception",() => {
  const w=patrol.createPatrol(7,1,()=>.5);patrol.startPatrolWave(w,1,true);w.rockIn=1000;
  const input=patrol.neutralPatrolInput();const events=[];
  for(let i=0;i<700;i++)events.push(...patrol.tickPatrol(w,input,.05));
  assert.equal(events.filter(e=>e.kind==="escape").length,1);assert.equal(events.filter(e=>e.kind==="hit").length,0);
  const s=salvos.launchSalvo(1,[]);let state=s;
  for(let i=0;i<6;i++){
    const round=state.rounds[i],t=1000*i;
    state=i===1?salvos.escapeSalvo(state,t):salvos.fireSalvo(state,round.choices.indexOf(round.target.word),t);
    state=salvos.advanceSalvo(state,t+salvoRules.IMPACT_MS);
  }
  assert.equal(state.rounds[state.step].kind,"association");assert.equal(state.counts.hits,5);
  assert.ok(salvoRules.validSalvoScore(state.counts,150,1,state.maxCombo,3,1,18000));
});

check("Blaster offers seven levels, real picture assets and distinct English and French choices", () => {
  for (const pack of salvoCards.blasterPacks) {
    assert.ok(new Set(pack.words.map(w => w.fr)).size >= 3, pack.id);
    for (const word of pack.words) {
      assert.ok(word.en && word.fr, pack.id);
      if (word.art) assert.ok(fs.existsSync(path.join(root, "public", word.art)), word.en);
      if (pack.level >= 6 || word.art) assert.ok(word.clue && !word.clue.includes("___") && word.clue !== word.en,word.en);
    }
  }
  for (const tier of salvoCards.SALVO_LEVELS) {
    const s = salvos.launchSalvo(tier.value, []);
    assert.equal(s.rounds.length, 6);
    assert.equal(new Set(s.rounds.map(r => r.target.word.en)).size, 5);
    s.rounds.forEach((r,i) => {
      assert.equal(r.choices.length, 3);
      assert.equal(new Set(r.choices.map(w => w.en)).size, 3);
      assert.equal(new Set(r.choices.map(w => w.fr)).size, 3);
      assert.equal(r.choices.filter(w => w.en === r.target.word.en).length, 1);
      assert.equal(r.kind, [1,3,4].includes(i) ? "english" : i===0 && tier.value===1 ? "picture" : "french");
      if (i === 4) assert.equal(r.target.word, s.rounds[0].target.word);
    });
  }
});

check("Patrol reuses missed words in flight, keeps first attempts and changes sector without a menu", () => {
  let state = salvos.launchSalvo(1, []);
  const first = state.rounds[0].target.word;
  let time = 0;
  for (let step = 0; step < 8; step++) {
    const round = state.rounds[state.step];
    const slot = round.choices.indexOf(round.target.word);
    if (step === 0 || step === 6) {
      const wrong = (slot + 1) % 3;
      state = salvos.fireSalvo(state, wrong, time);
      assert.ok(state.message.includes(round.choices[wrong].en + " = " + round.choices[wrong].fr));
      assert.equal(salvos.fireSalvo(state, wrong, time), state);
    }
    if (step === 6) {
      assert.equal(round.kind, "association");
      assert.equal(round.target.word, first);
      assert.equal(salvos.patrolOrder(round).text,first.clue);
    }
    state = salvos.fireSalvo(state, slot, time);
    assert.equal(salvos.fireSalvo(state, slot, time), state);
    assert.equal(salvos.advanceSalvo(state, time + 100), state);
    time += salvoRules.IMPACT_MS;
    state = salvos.advanceSalvo(state, time);
  }
  assert.equal(state.sector, 2);
  assert.equal(state.step, 0);
  assert.equal(state.rounds[2].target.word, first);
  assert.ok(!state.rounds[0].target.word.art && !state.rounds[1].target.word.art);
  assert.deepEqual(state.counts, {format:"patrol",hits:8,cleanHits:6,escaped:0,associations:2,cleanAssociations:1});
  assert.equal(salvoRules.salvoPoints(state.counts), 220);
  assert.ok(salvoRules.validSalvoScore(state.counts,220,2,state.maxCombo,3,1,time));
  assert.ok(!salvoRules.validSalvoScore({...state.counts, associations:1},220,2,state.maxCombo,3,1,time));
});

check("Blaster releases a hit at the exact fractional browser-clock deadline", () => {
  const initial = salvos.launchSalvo(1, []);
  const round = initial.rounds[0];
  const slot = round.choices.findIndex(w => w === round.target.word);
  const hitAt = 504.004;
  const hit = salvos.fireSalvo(initial, slot, hitAt);
  const due = hitAt + salvoRules.IMPACT_MS;
  assert.equal(salvos.advanceSalvo(hit, due - 0.01), hit);
  assert.equal(salvos.advanceSalvo(hit, due).step, 1);
});

check("Every theme has unambiguous bilingual distractors and the third sector ends in flight", () => {
  const { themeDistractors, WORD_FAMILIES, THEME_LABELS } = loadEngine("lib/games/space-lex-families.ts");
  const { knownFrench } = loadEngine("lib/games/blaster-glosses.ts");
  const beginnerWords = new Set(salvoCards.blasterPacks.filter(p => p.level===1).flatMap(p => p.words.map(w => w.en)));
  for (const pack of salvoCards.blasterPacks.filter(p => p.theme)) {
    assert.ok(THEME_LABELS[pack.theme], pack.id);
    const valid = themeDistractors(pack.theme,pack.level<=2).filter(en => !WORD_FAMILIES[pack.theme].includes(en) && knownFrench(en));
    assert.ok(new Set(valid.map(en => knownFrench(en))).size >= 3, pack.id);
    if (pack.level===1) assert.ok(valid.every(en=>beginnerWords.has(en)), pack.id);
  }
  for (const tier of salvoCards.SALVO_LEVELS) {
    let state = salvos.launchSalvo(tier.value, []);
    for (let n = 0; n < 24; n++) {
      const round = state.rounds[state.step];
      assert.ok(round && round.choices.length === 3);
      const cue = salvos.patrolOrder(round);
      if (round.kind === "family") {
        const pack = round.target.pack;
        const family = new Set([...WORD_FAMILIES[pack.theme], ...pack.words.map(w=>w.en.toLowerCase())]);
        assert.equal(round.choices.filter(w => family.has(w.en.toLowerCase())).length, 1);
      } else if (round.kind === "association") assert.equal(cue.text,round.target.word.clue);
      assert.ok(cue.text && !cue.text.includes("___"));
      const time = (n + 1) * 1100;
      state = salvos.fireSalvo(state, round.choices.indexOf(round.target.word), time);
      state = salvos.advanceSalvo(state, time + salvoRules.IMPACT_MS);
      const memory = Object.values(state.memory);
      assert.ok(salvoRules.validSalvoScore(state.counts, salvoRules.salvoPoints(state.counts), state.sector, state.maxCombo,
        memory.filter(w => w.hit).length, memory.filter(w => w.missed).length, time), tier.cefr);
    }
    assert.equal(state.sector, 3);
    assert.equal(state.rounds[state.step], undefined);
    assert.equal(salvoRules.salvoPoints(state.counts), 840);
  }
  const historical = {hits:6,cleanHits:5,recalls:2,recalled:1};
  assert.ok(salvoRules.validSalvoScore(historical,210,1,3,3,1,10000));
  assert.ok(!salvoRules.validSalvoScore({...historical,recalls:0},210,1,3,3,1,10000));
});

async function validateScoreGuards() {
  const actions = [
    { name: "Wordfall", submit: loadEngine("app/play/wordfall/actions.ts", true).submitWordfallScore, valid: { mode: "free", score: 10, wordsCompleted: 1, durationMs: 1_000 }, invalid: [{ mode: "invalid" }, { score: NaN }, { score: -1 }, { wordsCompleted: -1 }, { durationMs: 9_000_000 }] },
    { name: "Enigma", submit: loadEngine("app/play/enigma-scroll/actions.ts", true).submitEnigmaScrollScore, valid: { wordLength: 5, totalScore: 10, wordsFound: 1, durationMs: 1_000 }, invalid: [{ wordLength: 7 }, { totalScore: Infinity }, { wordsFound: -1 }, { totalScore: 1.5 }, { durationMs: 9_000_000 }] },
    { name: "Space Lex", submit: loadEngine("app/play/space-lex/actions.ts", true).submitLexiconBlasterScore, valid: { score: 10, wave: 1, maxCombo: 1, wordsMastered: 1, wordsMissed: 0, durationMs: 1_000 }, invalid: [{ score: NaN }, { wave: 0 }, { maxCombo: -1 }, { wordsMastered: 1.5 }, { durationMs: 9_000_000 }] },
  ];
  for (const action of actions) {
    for (const invalid of action.invalid) {
      const result = await action.submit({ ...action.valid, ...invalid });
      assert.equal(result.success, false);
      assert.match(result.error, /invalide|limites/);
    }
    checks += 1;
    console.log(`PASS ${action.name} rejects invalid scores before any backend access`);
  }
  console.log(`${checks} falling-game regression scenarios passed.`);
}
check("Each Blaster formation has explicit bilingual members and outsiders at all seven levels", () => {
  const {familyCatalog} = loadEngine("lib/games/blaster-family-catalog.ts");
  const {launchFamilyFlight, advanceFamilyFormation, markFamilyEncounter} = loadEngine("lib/games/blaster-family-flight.ts");
  const {validSalvoScore, salvoPoints} = loadEngine("lib/games/blaster-salvo-rules.ts");
  const expectScore = f => {
    const words = Object.values(f.memory);
    assert.ok(validSalvoScore(f.counts, salvoPoints(f.counts), f.sector, f.maxCombo,
      words.filter(x=>x.hit).length, words.filter(x=>x.missed).length, 120000));
  };
  for (const group of familyCatalog) {
    assert.ok(group.members.length>=4 && group.outsiders.length>=2);
    const english=new Set(group.members.map(w=>w.en));
    assert.ok(group.outsiders.every(w=>!english.has(w.en)));
    assert.ok([...group.members,...group.outsiders].every(w=>w.fr.trim() && w.en.trim()));
    let f=launchFamilyFlight(group.level, "mix", group.id);
    assert.equal(f.rounds.length,12); assert.equal(f.rounds[0].group.id,group.id);
    assert.equal(new Set(f.rounds.map(r=>r.group.kind)).size,3);
    for (let i=0;i<12;i++) {
      const r=f.rounds[i], [first,second]=r.correctSlots;
      assert.equal(new Set(r.choices.map(w=>w.en)).size,3);
      if(i%4) assert.equal(r.group,f.rounds[i-1].group);
      f=markFamilyEncounter(f,first);assert.equal(f.resolved,second===undefined);
      assert.equal(markFamilyEncounter(f,first),f);expectScore(f);
      if(second!==undefined)f=markFamilyEncounter(f,second);
      expectScore(f); f=advanceFamilyFormation(f);
    }
    assert.equal(salvoPoints(f.counts),705);
    assert.equal(validSalvoScore({...f.counts,cleanFormations:13},720,3,21,10,0,120000),false);
  }
  const f=launchFamilyFlight(1,"theme"), r=f.rounds[0];
  const outsider=[0,1,2].find(n=>!r.correctSlots.includes(n));
  let wrong=markFamilyEncounter(f,outsider);
  for (const n of r.correctSlots)wrong=markFamilyEncounter(wrong,n,true);
  assert.equal(wrong.lives,2);assert.equal(wrong.counts.escaped,2);
  assert.equal(wrong.counts.cleanFormations,0);assert.equal(wrong.counts.intruders,1);expectScore(wrong);
});
validateScoreGuards().catch(error => { console.error(error); process.exitCode = 1; });
