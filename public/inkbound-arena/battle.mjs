import { isWord, WORDS } from "./lexicon.mjs";
import { VOCAB, TEACHING_WORDS } from "./vocab.mjs";

// The same opponent can appear in any difficulty. Every boss attacks on its
// turn ("chacun son tour") and periodically telegraphs a Surge blow.
export const BOSS_ROSTER = [
  { id:"moth", name:"Moth of the Rafters", arena:"The Rafters", rhythm:"flutter", attack:"Battement d’ailes", surgeAttack:"Tempête de poussière" },
  { id:"crab", name:"Ticket Crab", arena:"Box Office", rhythm:"steady", attack:"Coup de pince", surgeAttack:"Cisaille de guichet" },
  { id:"dragon", name:"Inkwyrm", arena:"Ink Vault", rhythm:"charge", attack:"Souffle d’encre", surgeAttack:"Brasier d’encre noire" },
  { id:"fox", name:"Newsprint Fox", arena:"The Newsroom", rhythm:"flutter", attack:"Bond du renard", surgeAttack:"Embuscade des rotatives" },
  { id:"frog", name:"Playbill Frog", arena:"Playbill Pond", rhythm:"steady", attack:"Coup de langue", surgeAttack:"Fouet d’affiche" },
  { id:"hedgehog", name:"Quillback Hedgehog", arena:"Writing Desk", rhythm:"steady", attack:"Pluie de piquants", surgeAttack:"Salve de plumes d’acier" },
  { id:"hare", name:"Ticket Hare", arena:"Ticket Booth", rhythm:"flutter", attack:"Ruade du lièvre", surgeAttack:"Double ruade éclair" },
  { id:"bat", name:"Fanwing Bat", arena:"Fly Loft", rhythm:"flutter", attack:"Cri des cintres", surgeAttack:"Onde des cintres" },
  { id:"turtle", name:"Letterpress Turtle", arena:"Press Room", rhythm:"charge", attack:"Coup de carapace", surgeAttack:"Presse de plomb" },
  { id:"owl", name:"Masked Owl", arena:"Mask Room", rhythm:"steady", attack:"Serres du hibou", surgeAttack:"Piqué silencieux" },
  { id:"octopus", name:"Inkwell Octopus", arena:"Ink Cellar", rhythm:"steady", attack:"Coup de tentacule", surgeAttack:"Tourbillon d’encrier" },
  { id:"stag", name:"Marquee Stag", arena:"The Marquee", rhythm:"charge", attack:"Charge du cerf", surgeAttack:"Impact du fronton" },
  { id:"serpent", name:"Ribbon Serpent", arena:"Ribbon Gallery", rhythm:"flutter", attack:"Fouet de ruban", surgeAttack:"Étreinte de ruban" },
  { id:"griffin", name:"Bookbinder Griffin", arena:"The Bindery", rhythm:"charge", attack:"Griffe du relieur", surgeAttack:"Piqué du relieur" },
  { id:"whale", name:"Lantern Whale", arena:"Lantern Loft", rhythm:"charge", attack:"Vague de la lanterne", surgeAttack:"Raz-de-marée lumineux" },
];

const rhythms = {
  flutter: { strength: 0, surgeBonus: 1, surgePeriod: 3 },
  steady:  { strength: 0, surgeBonus: 2, surgePeriod: 3 },
  charge:  { strength: 1, surgeBonus: 2, surgePeriod: 2 },
};

const rackSize = 8;
export const DESK_SLOTS = Object.freeze([null, null, null, "dl", null, "dw", null, "bingo"]);

export const BONUS_TYPES = Object.freeze({
  dl:   { id:"dl",   badge:"L×2",   label:"Lettre ×2",   desc:"Double les points de cette lettre" },
  fire: { id:"fire", badge:"🔥+6",  label:"Braise",      desc:"+6 dégâts explosifs (dès 3 lettres)" },
  heal: { id:"heal", badge:"♥+3",   label:"Soin",        desc:"+3 PV pour la troupe (dès 3 lettres)" },
  zap:  { id:"zap",  badge:"⚡",    label:"Éclair",      desc:"Étourdit le boss ce tour-ci (dès 3 lettres)" },
  dw:   { id:"dw",   badge:"MOT×2", label:"Encre d’Or",  desc:"Multiplie l’attaque par 2 (dès 3 lettres)" },
});

const BONUS_PRIORITY = { dw: 5, zap: 4, fire: 3, heal: 2, dl: 1 };

function act(finishLength, goalLength, hp, hit, weakness = "none") {
  return { finishLength, goalLength, hp, hit, interval: 1, weakness };
}

const difficulties = {
  beginner: { health: 20, heal: 4, turnMs: 26_000, acts: [
    act(2, 3, 42, 2),
    act(3, 3, 58, 3),
    act(3, 4, 78, 3),
    act(4, 4, 100, 4, "letter"),
    act(4, 5, 126, 4, "letter"),
  ] },
  intermediate: { health: 18, heal: 4, turnMs: 22_000, acts: [
    act(3, 4, 56, 3),
    act(4, 4, 76, 3, "letter"),
    act(4, 4, 98, 4, "letter"),
    act(4, 5, 122, 4, "letter"),
    act(5, 5, 148, 5, "letter"),
    act(5, 5, 176, 5, "letter"),
  ] },
  advanced: { health: 16, heal: 3, turnMs: 18_000, acts: [
    act(4, 4, 72, 3),
    act(5, 5, 96, 4, "translation"),
    act(5, 5, 122, 4, "translation"),
    act(5, 5, 150, 5, "translation"),
    act(6, 6, 188, 5, "translation"),
    act(6, 6, 224, 6, "translation"),
    act(6, 6, 265, 6, "translation"),
  ] },
};

export function campaignStages(difficulty) {
  return (Object.hasOwn(difficulties, difficulty) ? difficulties[difficulty] : difficulties.beginner).acts;
}

export const RACK_MEMORY_LIMIT = 4096;
export const BOSS_MEMORY_LIMIT = 30;

function makeBosses(difficulty, rng, recentBossIds) {
  const seen = recentBossIds.slice(-BOSS_MEMORY_LIMIT);
  const remaining = [...BOSS_ROSTER];
  return campaignStages(difficulty).map(stage => {
    const unseen = remaining.filter(boss => !seen.includes(boss.id));
    const pool = unseen.length ? unseen : [...remaining].sort((a, b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id)).slice(0, 4);
    const boss = pick(pool, rng);
    remaining.splice(remaining.indexOf(boss), 1);
    const pattern = rhythms[boss.rhythm];
    const baseHit = Math.max(2, stage.hit + pattern.strength);
    return {
      ...boss,
      ...stage,
      art: boss.id,
      rackSize,
      hit: baseHit,
      surgeHit: baseHit + pattern.surgeBonus,
      surgePeriod: pattern.surgePeriod,
      interval: 1,
      intervals: [1],
    };
  });
}

const points = {};
for (const [value, letters] of [
  [1, "AEILNORSTU"], [2, "DG"], [3, "BCMP"], [4, "FHVWY"], [5, "K"], [8, "JX"], [10, "QZ"],
]) for (const letter of letters) points[letter] = value;

export function tileValue(letter) {
  return points[String(letter).toUpperCase()] ?? 0;
}

const normalise = raw => {
  const text = typeof raw === "string" ? raw.trim() : "";
  return /^[A-Za-z]+$/.test(text) ? text.toUpperCase() : text;
};
const pick = (values, rng) => values[Math.floor(rng() * values.length)];
const wordKey = word => [...word].sort().join("");

function shuffle(items, rng) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const teaching = new Set(TEACHING_WORDS);
const lookup = new Map();
const anchors = [];
for (const [word, fr] of Object.entries(VOCAB)) {
  if (!/^[A-Z]{2,8}$/.test(word) || !fr || !isWord(word)) continue;
  const key = wordKey(word);
  const families = lookup.get(key) ?? [];
  families.push(word);
  lookup.set(key, families);
  if (teaching.has(word) && word.length >= 4) anchors.push(word);
}

// Lazy full-lexicon index so end-of-combat review never misses any valid word.
let fullLexiconLookup = null;
function getFullLookup() {
  if (fullLexiconLookup) return fullLexiconLookup;
  fullLexiconLookup = new Map();
  for (const word of WORDS) {
    const key = wordKey(word);
    const list = fullLexiconLookup.get(key);
    if (list) list.push(word);
    else fullLexiconLookup.set(key, [word]);
  }
  return fullLexiconLookup;
}

export function glossForWord(word) {
  if (VOCAB[word]) return VOCAB[word];
  if (word.length >= 4 && word.endsWith("S")) {
    if (word.endsWith("IES") && VOCAB[word.slice(0, -3) + "Y"]) return VOCAB[word.slice(0, -3) + "Y"] + " (pluriel / 3e pers.)";
    if (word.endsWith("ES") && VOCAB[word.slice(0, -2)]) return VOCAB[word.slice(0, -2)] + " (pluriel / 3e pers.)";
    if (VOCAB[word.slice(0, -1)]) return VOCAB[word.slice(0, -1)] + " (pluriel / 3e pers.)";
  }
  if (word.length >= 5 && word.endsWith("ED")) {
    if (word.endsWith("IED") && VOCAB[word.slice(0, -3) + "Y"]) return VOCAB[word.slice(0, -3) + "Y"] + " (passé)";
    if (VOCAB[word.slice(0, -2)]) return VOCAB[word.slice(0, -2)] + " (passé)";
    if (VOCAB[word.slice(0, -1)]) return VOCAB[word.slice(0, -1)] + " (passé)";
  }
  if (word.length >= 6 && word.endsWith("ING")) {
    if (VOCAB[word.slice(0, -3)]) return VOCAB[word.slice(0, -3)] + " (forme en -ing)";
    if (VOCAB[word.slice(0, -3) + "E"]) return VOCAB[word.slice(0, -3) + "E"] + " (forme en -ing)";
  }
  if (word.length >= 5 && word.endsWith("ER")) {
    if (VOCAB[word.slice(0, -2)]) return VOCAB[word.slice(0, -2)] + " (plus… / nom)";
    if (VOCAB[word.slice(0, -1)]) return VOCAB[word.slice(0, -1)] + " (plus… / nom)";
  }
  if (word.length >= 5 && word.endsWith("LY") && VOCAB[word.slice(0, -2)]) {
    return VOCAB[word.slice(0, -2)] + " (adverbe)";
  }
  return "";
}

const starters = new Set(`AIR ANT ARM ART ASK BAD BAG BALL BAND BANK BAT BATH BEAN BEAR BED BEE BELL BELT BEST BIG BIKE BIRD BLUE BOAT BODY BONE BOOK BOOT BOWL BOX BOY BUS BUSY BUY
CAKE CALL CALM CAMP CAN CAP CAR CARD CARE CAT CAVE CHAT CHEF CITY CLAP CLUB CLUE COAT COIN COLD COME COOK COOL COPY CORN COW CRAB CRY CUP CUT
DAD DARK DATE DAY DEEP DEER DESK DIG DIRT DISH DIVE DOG DOLL DOOR DOT DOWN DRAW DROP DRUM DRY DUCK DUST EAR EAST EASY EAT EGG END EXAM EXIT EYE
FACE FAIR FALL FAN FAR FARM FAST FAT FEED FEEL FEET FILM FIND FINE FIRE FISH FIT FIVE FLAG FLAT FLY FOG FOOD FOOT FORK FOUR FOX FREE FROG FULL FUN FUR
GAME GAP GAS GATE GET GIFT GIRL GIVE GLAD GLUE GOAL GOAT GOLD GOLF GOOD GROW GUM GYM HAIR HALF HALL HAM HAND HANG HARD HAT HEAD HEAR HEAT HELP HEN HIDE HIGH HILL HINT HIT HOLD HOLE HOME HOOK HOP HOPE HORN HOT HOUR HUGE HUG HUNT HURT HUT
ICE ICY IDEA INK IRON ITEM JAM JAR JAW JAZZ JET JOB JOG JOIN JOKE JOY JUG JUMP KEEP KEY KICK KID KIND KING KISS KIT KITE KNEE KNOW
LAKE LAMB LAMP LAND LAP LAST LATE LAY LAZY LEAD LEAF LEFT LEG LEND LET LID LIE LIFE LIFT LIKE LINE LINK LION LIP LIST LIVE LOCK LOG LONG LOOK LOSE LOST LOT LOUD LOVE LOW LUCK
MAD MADE MAIL MAIN MAKE MAN MANY MAP MARK MASK MAT MATE MATH MAY MAZE MEAL MEAN MEAT MEET MELT MENU MICE MILE MILK MIND MINE MINT MISS MIX MOM MOON MOP MORE MOSS MOTH MOVE MUCH MUD MUG MUM MUST
NAIL NAME NAP NEAR NEAT NECK NEED NEST NET NEWS NEW NEXT NICE NINE NOD NOON NOSE NOTE NOW NUT OAK OAT ODD OFF OIL OLD ONCE ONE ONLY OPEN OUT OVAL OVEN OVER OWL OWN
PACK PAD PAGE PAIN PAIR PALE PALM PAN PARK PART PASS PAST PAT PATH PAW PAY PEA PEAR PEEL PEN PET PICK PIE PIG PILE PILL PIN PINE PINK PIPE PIT PLAN PLAY PLUM PLUS POD POEM POET POLE POND PONY POOL POOR POP PORK PORT POST POT POUR PULL PUMP PUP PURE PUSH PUT QUIZ QUIT
RACE RAFT RAG RAIL RAIN RAN RARE RAT RATE RAW RAY READ REAL RED RENT REST RIB RICE RICH RIDE RING RIP RIPE RISE RISK ROAD ROAR ROCK ROD ROLE ROLL ROOF ROOM ROOT ROPE ROSE ROW RUB RUG RULE RUN RUSH
SACK SAD SAFE SAIL SALE SALT SAME SAND SAT SAVE SAW SAY SEA SEAL SEAT SEE SEED SELL SEND SENT SET SEW SHIP SHOE SHOP SHOW SHUT SHY SICK SIDE SIGN SILK SING SINK SIP SIT SIX SIZE SKIN SKIP SKI SKY SLIP SLOW SNOW SOAP SOCK SODA SOFA SOFT SOIL SONG SON SOON SOUP SOUR SPIN SPOT SPY STAR STAY STEP STOP SUIT SUM SUN SURE SWAN SWAP SWIM
TAIL TAKE TALE TALK TALL TANK TAPE TAP TASK TAX TAXI TEA TEAM TEAR TEEN TELL TENT TEN TEST TEXT THIN TIDY TIE TILE TIME TINY TIN TIP TOAD TOE TOLD TONE TOOK TOOL TOP TOUR TOWN TOY TRAM TRAP TRAY TREE TRIP TRUE TUBE TUB TUG TUNA TUNE TURN TWIN TWO TYPE
UGLY UNIT USE VASE VERY VEST VET VIEW VOTE WAIT WAKE WALK WALL WANT WARM WARN WAR WASH WAVE WAX WAY WEAK WEAR WEB WEEK WELL WENT WEST WET WIDE WIFE WIG WILD WILL WIND WING WIN WIPE WIRE WISE WISH WOLF WON WOOD WOOL WORD WORK WORM WRAP YEAR YELL YES YET YOGA ZERO ZIP ZONE ZOOM ZOO`.split(/\s+/));

const anchorsByGoal = new Map();
for (const config of Object.values(difficulties)) {
  for (const { goalLength: goal } of config.acts) {
    anchorsByGoal.set(goal, anchors.filter(w => w.length >= goal && w.length < rackSize));
  }
}

function multisetKeys(rack) {
  const counts = new Map();
  for (const letter of rack) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  let keys = [""];
  for (const [letter, count] of [...counts].sort(([a], [b]) => alphabetical(a, b))) {
    keys = keys.flatMap(prefix => Array.from({ length: count + 1 }, (_, n) => prefix + letter.repeat(n)));
  }
  return keys;
}

function translatedOptions(rack) {
  return multisetKeys(rack).flatMap(key => lookup.get(key) ?? []);
}

function allLexiconOptions(rack) {
  const full = getFullLookup();
  return multisetKeys(rack).flatMap(key => full.get(key) ?? []);
}

function alphabetical(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

const vowels = "AAAAEEEEEEIIOOOU";
const consonants = "TTTTNNNNSSSSRRRLLLDDDGGBBPPMMCCFFHHVVWWYYKJXQZ";
function candidate(game) {
  let word = game.rng() < .72 ? pick(game.anchors, game.rng) : "";
  while (word.length < game.boss.rackSize) {
    const vowelCount = [...word].filter(ch => vowels.includes(ch)).length;
    const needsVowel = vowelCount < 2 || (vowelCount < game.boss.rackSize / 2 && game.rng() < .36);
    word += pick(needsVowel ? vowels : consonants, game.rng);
  }
  return word;
}

function weakLetters(words, finishLength) {
  const candidates = words.filter(w => w.length >= 3 && w.length <= 4);
  const shorter = candidates.filter(w => w.length < finishLength);
  return [...new Set(shorter.join(""))].filter(ch => candidates.filter(w => w.includes(ch)).length >= 2);
}

const recallWords = new Set(`ANT BAG BALL BEAN BEAR BED BEE BELL BELT BIKE BIRD BOAT BODY BOOK BOOT BOWL BOY
CAKE CAP CAR CAT CAVE COAT COIN COW CRAB CUP DEER DESK DOG DOLL DOOR DRUM DUST EAR EGG EYE FACE FARM
FISH FOG FOOT FORK FOX FROG FUR GIFT GIRL GOAT HAIR HAND HAT HEAD HEN HILL HIVE HOLE HOOK HOUR HUT
ICE INK IRON JAM JAR JAW KEY KITE KNEE LAKE LAMP LEAF LEG LID LIP MAP MASK MEAL MEAT MICE MILK MINT MOTH MUG
NAIL NECK NEST NET NOSE OAK OAR OWL PAW PEA PEAR PEN PET PIG PINE PIPE PLUM POLE POND POOL PUP
RAIN RAKE RING ROAD ROOF ROOM ROPE RUG SALT SAND SEA SEAT SEED SHOE SHOP SKIN SKY SLED SNOW SOAP SOCK SOIL
SOUP STAR STEM SUN SWAN TAIL TAPE TASK TEA TENT TIE TOAD TOE TOOL TOWN TOY TRAY TREE TUNA VET WALL WAND
WASP WAX WEED WING WOLF WOOD WOOL WORM ZIP`.split(/\s+/));

export function isBossSurge(game) {
  return game.turn > 0 && game.turn % game.boss.surgePeriod === 0;
}

export function currentBossThreat(game) {
  const surge = isBossSurge(game);
  return {
    surge,
    attackName: surge ? game.boss.surgeAttack : game.boss.attack,
    damage: surge ? game.boss.surgeHit : game.boss.hit,
  };
}

function assignArcadeBonuses(tiles, game) {
  const indices = tiles.map((_, i) => i);
  shuffle(indices, game.rng);
  const needHeal = game.playerHp <= Math.max(6, Math.floor(game.maxPlayerHp * 0.65));
  const basePool = needHeal
    ? ["dl", "heal", "heal", "fire", "zap"]
    : ["dl", "dl", "fire", "fire", "zap", "heal"];

  let cursor = 0;
  // Reward earned from a 5+ or 6+ letter word on the previous turn.
  if (game.pendingBonus && cursor < indices.length) {
    tiles[indices[cursor++]].bonus = game.pendingBonus;
    game.pendingBonus = null;
  }

  // Every rack has at least 1 arcade tile, with a 42% chance for a 2nd arcade tile.
  const count = 1 + (game.rng() < 0.42 ? 1 : 0);
  for (let n = 0; n < count && cursor < indices.length; n++) {
    const roll = game.rng();
    const kind = roll < 0.09 ? "dw" : pick(basePool, game.rng);
    tiles[indices[cursor++]].bonus = kind;
  }
}

function drawRack(game) {
  let selected = null;
  game.anchors = anchorsByGoal.get(game.boss.goalLength);
  const surgeTurn = isBossSurge(game);
  function tryRack(rack) {
    const key = wordKey(rack);
    if (game.rackKeys.has(key) || game.recentKeys.has(key)) return false;
    const words = translatedOptions(rack);
    const fresh = words.filter(w => !game.usedWords.has(w));
    const useful = fresh.filter(w => reviewPriority(w) === 3);
    if (fresh.length < 8 || useful.length < 5) return false;
    const familiar = useful.filter(w => starters.has(w));
    if (familiar.length < (game.difficulty === "beginner" ? 4 : 2)) return false;
    if (game.difficulty === "beginner" && familiar.filter(w => w.length === 3).length < 2) return false;
    if (useful.filter(w => w.length <= 4).length < 2) return false;
    if (useful.filter(w => w.length >= game.boss.goalLength).length < 2) return false;
    let marks = [], clues = [];
    if (game.boss.weakness !== "none" && surgeTurn) {
      marks = weakLetters(useful, game.boss.finishLength);
      if (!marks.length) return false;
      if (game.boss.weakness === "translation") {
        clues = useful.filter(w => recallWords.has(w) && marks.includes(w[0]));
        if (!clues.length) return false;
      }
    }
    selected = { rack, words, marks, clues };
    return true;
  }
  let qualified = false;
  for (let n = 0; n < 96 && !qualified; n++) qualified = tryRack(candidate(game));
  if (!selected) {
    function extend(stem, start = 0) {
      if (stem.length === game.boss.rackSize) return tryRack(stem);
      for (let i = start; i < rescueLetters.length; i++) {
        if (extend(stem + rescueLetters[i], i)) return true;
      }
      return false;
    }
    const rescueLetters = "ESATINORLUDCMPHBGFYKWVJXZQ";
    const byLength = [...game.anchors].sort((a, b) => b.length - a.length);
    byLength.some(stem => extend(stem));
  }
  if (!selected) throw new Error("Aucun nouveau tirage dans le lexique.");
  game.rackKeys.add(wordKey(selected.rack));
  const letters = shuffle([...selected.rack], game.rng);
  game.tiles = letters.map((letter, id) => ({ id, letter, value: tileValue(letter), bonus: null }));
  assignArcadeBonuses(game.tiles, game);
  game.rack = letters.join("");
  const seen = selected.clues.filter(w => game.seenSuggestions.has(w));
  game.clueWord = selected.clues.length ? pick(seen.length ? seen : selected.clues, game.rng) : "";
  game.weakLetter = game.clueWord ? game.clueWord[0] : selected.marks.length ? pick(selected.marks, game.rng) : "";
  game.rackWords = selected.words;
  game.found = [];
  game.turnWords = 0;
  game.triedMisses = new Set();
  const length = game.boss.goalLength;
  game.objective = {
    id: "length",
    minLength: length,
    label: length + " lettres ou plus",
    description: "+2 en attaque et bouclier d’Ollie dès " + length + " lettres.",
  };
  game.actRacks.push({
    turn: game.turn,
    rack: game.rack,
    tiles: game.tiles.map(t => ({ ...t })),
    words: [...selected.words],
    weakLetter: game.weakLetter,
    clueWord: game.clueWord,
    playedWord: null,
    points: 0,
    damage: 0,
  });
}

export function createRun({ rng = Math.random, difficulty = "beginner", recentRackKeys = [], recentSuggestions = [], recentBossIds = [] } = {}) {
  if (!Object.hasOwn(difficulties, difficulty)) difficulty = "beginner";
  const config = difficulties[difficulty];
  const bosses = makeBosses(difficulty, rng, recentBossIds);
  const game = {
    rng,
    difficulty,
    bosses,
    bossIndex: 0,
    boss: bosses[0],
    bossHp: bosses[0].hp,
    maxPlayerHp: config.health,
    playerHp: config.health,
    healBetween: config.heal,
    turnDurationMs: config.turnMs,
    counterBeat: 0,
    untilCounter: 1,
    combo: 0,
    maxCombo: 0,
    pendingBonus: null,
    recentKeys: new Set(recentRackKeys.slice(-RACK_MEMORY_LIMIT)),
    turn: 1,
    turnWords: 0,
    score: 0,
    scorePenalties: 0,
    usedWords: new Set(),
    rackKeys: new Set(),
    actRacks: [],
    status: "playing",
    bossesCleared: 0,
    history: [],
    seenSuggestions: new Set(recentSuggestions.slice(-96)),
  };
  drawRack(game);
  return game;
}

export function resolveTilesForWord(tiles, word) {
  const pool = [...tiles].sort((a, b) => (BONUS_PRIORITY[b.bonus] ?? 0) - (BONUS_PRIORITY[a.bonus] ?? 0) || a.id - b.id);
  const used = new Set();
  const chosen = [];
  for (const ch of word) {
    const match = pool.find(t => t.letter === ch && !used.has(t.id));
    if (!match) return null;
    used.add(match.id);
    chosen.push(match);
  }
  return chosen;
}

export function availableHints(game) {
  return game.rackWords.filter(word => !game.usedWords.has(word)).sort((a, b) =>
    Number(teaching.has(b)) - Number(teaching.has(a)) || a.length - b.length || alphabetical(a, b));
}

const functionWords = new Set(("A AN AM ARE AS AT BE BEEN BEING BY DID DO DOES HAD HAS HAVE HE HER HERS HIM HIS I IF IN INTO IS IT ITS ME MY OF ON OR OUR OURS SHE SO THAT THE THEIR THEM THEN THERE THESE THEY THIS THOSE TO US WAS WE WERE WHO WHY WITH YOU YOUR YOURS " +
  "AH AHA AHEM AW EH ER EW HA HEY HI HM HMM HO HUH OH OK OKAY OOH OOPS OW UH UM YEAH YEP YO YUP").split(" "));

function reviewPriority(word) {
  if (word.length < 3 || functionWords.has(word)) return 0;
  return teaching.has(word) ? 3 : 2;
}

function estimateBaseWordScore(word) {
  const base = 2 + word.length;
  const rare = [...word].reduce((sum, ch) => sum + tileValue(ch) - 1, 0);
  const slot4 = word.length >= 4 ? tileValue(word[3]) + 2 : 0;
  const len = Math.max(0, word.length - 4) * 2;
  const mult = word.length >= 6 ? 2 : 1;
  return (base + rare + slot4 + len) * mult;
}

// End-of-combat full review: highlights the best words AND lists every single
// valid word across all racks seen during the boss fight so nothing is missed.
function buildCombatReview(game, finisherBlocked = false) {
  const racks = game.actRacks.map((r, idx) => ({
    index: idx,
    turn: r.turn,
    rack: r.rack,
    tiles: r.tiles,
    weakLetter: r.weakLetter,
    clueWord: r.clueWord,
    playedWord: r.playedWord,
    points: r.points,
    damage: r.damage,
  }));

  const playedList = game.actRacks
    .filter(r => r.playedWord)
    .map(r => ({
      word: r.playedWord,
      fr: glossForWord(r.playedWord),
      points: r.points,
      damage: r.damage,
      rackIndex: game.actRacks.indexOf(r),
    }));
  const playedSet = new Set(playedList.map(p => p.word));

  const vocabMap = new Map();
  const otherMap = new Map();

  game.actRacks.forEach((r, rackIndex) => {
    const allWordsOnRack = allLexiconOptions(r.rack);
    for (const word of allWordsOnRack) {
      const fr = glossForWord(word);
      const score = estimateBaseWordScore(word);
      const played = playedSet.has(word);
      if (fr) {
        const prev = vocabMap.get(word);
        if (!prev || (!prev.clueMatch && r.clueWord === word)) {
          vocabMap.set(word, {
            word,
            fr,
            score,
            played,
            rackIndex,
            priority: VOCAB[word] ? reviewPriority(word) : 1,
            clueMatch: r.clueWord === word,
          });
        }
      } else if (!otherMap.has(word)) {
        otherMap.set(word, { word, fr: "", score, played, rackIndex });
      }
    }
  });

  const allVocab = [...vocabMap.values()].sort((a, b) =>
    b.word.length - a.word.length ||
    b.score - a.score ||
    b.priority - a.priority ||
    alphabetical(a.word, b.word)
  );

  const otherValidWords = [...otherMap.values()].sort((a, b) =>
    b.word.length - a.word.length ||
    b.score - a.score ||
    alphabetical(a.word, b.word)
  );

  // Pick up to 6 best unplayed vocabulary gems to spotlight at the top.
  const missedVocab = allVocab.filter(entry => !entry.played);
  const topCandidates = [...missedVocab].sort((a, b) =>
    Number(b.clueMatch) - Number(a.clueMatch) ||
    (b.priority >= 2 ? 1 : 0) - (a.priority >= 2 ? 1 : 0) ||
    b.word.length - a.word.length ||
    b.score - a.score ||
    alphabetical(a.word, b.word)
  );

  const suggestions = [];
  const picked = new Set();
  // Ensure clueWord or finisher examples appear first if missed.
  for (const entry of topCandidates) {
    if (entry.clueMatch && suggestions.length < 6) {
      suggestions.push(entry);
      picked.add(entry.word);
    }
  }
  if (finisherBlocked) {
    const finisher = topCandidates.find(e => !picked.has(e.word) && e.word.length >= game.boss.finishLength);
    if (finisher) {
      suggestions.push(finisher);
      picked.add(finisher.word);
    }
  }
  for (const entry of topCandidates) {
    if (suggestions.length >= 6) break;
    if (!picked.has(entry.word) && entry.word.length >= 3) {
      suggestions.push(entry);
      picked.add(entry.word);
    }
  }
  for (const entry of topCandidates) {
    if (suggestions.length >= 6) break;
    if (!picked.has(entry.word)) {
      suggestions.push(entry);
      picked.add(entry.word);
    }
  }

  for (const s of suggestions) game.seenSuggestions.add(s.word);

  const lastRackIdx = Math.max(0, racks.length - 1);
  return {
    rack: game.rack,
    defaultRackIndex: lastRackIdx,
    racks,
    found: playedList.map(p => p.word),
    played: playedList,
    suggestions,
    allVocab,
    otherValidWords,
    totalPossibleCount: allVocab.length + otherValidWords.length,
  };
}

export function hitsWeakPoint(word, { weakLetter, clueWord }) {
  if (clueWord) return word.length === clueWord.length && word[0] === weakLetter && VOCAB[word] === VOCAB[clueWord];
  return Boolean(weakLetter) && word.length >= 3 && word.includes(weakLetter);
}

export function computeWordBreakdown(game, word, chosenTiles, nextCombo) {
  const L = word.length;
  const basePoints = 2 + L;
  const rareBonus = chosenTiles.reduce((sum, t) => sum + t.value - 1, 0);
  const activeBonuses = [];
  let tileBonusPoints = 0;
  let healAmount = 0;
  let stunned = false;
  let hasDwTile = false;
  let hasFire = false;

  for (const tile of chosenTiles) {
    if (tile.bonus === "dl") {
      tileBonusPoints += Math.max(2, tile.value);
      activeBonuses.push("L×2 (" + tile.letter + ")");
    } else if (tile.bonus === "fire" && L >= 3) {
      tileBonusPoints += 6;
      hasFire = true;
      activeBonuses.push("🔥 +6");
    } else if (tile.bonus === "heal" && L >= 3) {
      tileBonusPoints += 2;
      healAmount += 3;
      activeBonuses.push("♥ +3 PV");
    } else if (tile.bonus === "zap" && L >= 3) {
      tileBonusPoints += 3;
      stunned = true;
      activeBonuses.push("⚡ Boss étourdi");
    } else if (tile.bonus === "dw" && L >= 3) {
      hasDwTile = true;
      activeBonuses.push("Encre d’Or ×2");
    }
  }

  let slotBonusPoints = 0;
  let slotDw = false;
  let bingoBonus = 0;
  if (L >= 4) {
    slotBonusPoints += chosenTiles[3].value + 2;
    activeBonuses.push("Case 4 L×2");
  }
  if (L >= 6) {
    slotDw = true;
    activeBonuses.push("Case 6 MOT×2");
  }
  if (L >= 8) {
    bingoBonus = 15;
    healAmount += 2;
    activeBonuses.push("SCRABBLE ! +15");
  }

  const lengthBonus = Math.max(0, L - 4) * 2;
  const objectiveBonus = L >= game.objective.minLength ? 2 : 0;
  const wordMultiplier = slotDw && hasDwTile ? 2.5 : (slotDw || hasDwTile) ? 2 : 1;
  const comboMultiplier = nextCombo <= 1 ? 1 : Math.min(1.5, Number((1 + (nextCombo - 1) * 0.12).toFixed(2)));
  const rawPower = basePoints + rareBonus + tileBonusPoints + slotBonusPoints + lengthBonus + objectiveBonus + bingoBonus;
  const power = Math.max(1, Math.round(rawPower * wordMultiplier * comboMultiplier));
  const weakHit = hitsWeakPoint(word, game);
  const shieldReady = L >= game.boss.goalLength || weakHit;

  return {
    basePoints,
    rareBonus,
    tileBonusPoints,
    slotBonusPoints,
    lengthBonus,
    objectiveBonus,
    bingoBonus,
    wordMultiplier,
    comboMultiplier,
    combo: nextCombo,
    power,
    healAmount,
    stunned,
    hasFire,
    weakHit,
    shieldReady,
    activeBonuses,
  };
}

export function previewPower(game, tileIds) {
  if (!game || !Array.isArray(tileIds) || tileIds.length < 2) return null;
  const chosenTiles = tileIds.map(id => game.tiles[id]).filter(Boolean);
  if (chosenTiles.length < 2) return null;
  const word = chosenTiles.map(t => t.letter).join("");
  const nextCombo = word.length >= 3 ? game.combo + 1 : 0;
  return computeWordBreakdown(game, word, chosenTiles, nextCombo);
}

function resolveBossTurn(game, result) {
  const threat = currentBossThreat(game);
  result.countered = true;
  result.bossAttackName = threat.attackName;
  result.bossSurge = threat.surge;

  if (result.stunned) {
    result.counterDamage = 0;
    result.shield = false;
  } else {
    result.shield = result.kind === "hit" && (result.word.length >= game.boss.goalLength || result.weakHit);
    let blocked = 0;
    if (result.shield) {
      // Weak-point hit blocks the entire Surge; normal Ollie shield blocks standard hit (leaving 1 chip dmg on heavy Surge).
      blocked = result.weakHit ? threat.damage : game.boss.hit;
    }
    const strength = Math.max(0, threat.damage - blocked);
    result.blockedDamage = threat.damage - strength;
    result.counterDamage = Math.min(game.playerHp, strength);
    game.playerHp -= result.counterDamage;
  }

  game.counterBeat = (game.counterBeat + 1) % game.boss.intervals.length;
  game.untilCounter = 1;

  if (game.playerHp === 0) {
    game.status = "lost";
    result.review = buildCombatReview(game, result.finisherBlocked);
  } else {
    game.turn++;
    drawRack(game);
    result.newRack = true;
  }
}

export function submitWord(game, raw) {
  const word = normalise(raw);
  const result = {
    kind: "invalid", word, points: 0, damage: 0, basePoints: 0, rareBonus: 0,
    tileBonusPoints: 0, slotBonusPoints: 0, lengthBonus: 0, objectiveBonus: 0,
    wordMultiplier: 1, comboMultiplier: 1, combo: game?.combo ?? 0, power: 0,
    healAmount: 0, healed: 0, stunned: false, hasFire: false, activeBonuses: [],
    counterDamage: 0, blockedDamage: 0, countered: false, bossAttackName: "", bossSurge: false,
    shield: false, newRack: false, bossDefeated: false, finisherBlocked: false,
    weakHit: false, weakLetter: game?.weakLetter ?? "", clueWord: game?.clueWord ?? "",
    review: null, unknownWord: false, repeatedMiss: false, mistakeDamage: 0, scorePenalty: 0,
  };
  if (game.status !== "playing") return { ...result, kind: "closed" };
  if (!/^[A-Z]{2,8}$/.test(word)) return result;
  if (game.usedWords.has(word)) return { ...result, kind: "duplicate" };
  const chosenTiles = resolveTilesForWord(game.tiles, word);
  if (!chosenTiles) return { ...result, kind: "unavailable" };

  if (!isWord(word)) {
    result.unknownWord = true;
    result.repeatedMiss = game.triedMisses.has(word);
    if (!result.repeatedMiss) {
      game.triedMisses.add(word);
      game.combo = 0;
      result.combo = 0;
      result.mistakeDamage = 1;
      game.playerHp -= result.mistakeDamage;
      result.scorePenalty = Math.min(game.score, 2);
      game.score -= result.scorePenalty;
      game.scorePenalties += result.scorePenalty;
      if (game.playerHp === 0) {
        game.status = "lost";
        result.review = buildCombatReview(game);
      }
    }
    return result;
  }

  result.kind = "hit";
  const nextCombo = word.length >= 3 ? game.combo + 1 : 0;
  game.combo = nextCombo;
  if (game.combo > game.maxCombo) game.maxCombo = game.combo;

  const breakdown = computeWordBreakdown(game, word, chosenTiles, nextCombo);
  Object.assign(result, breakdown);

  if (result.healAmount > 0 && game.playerHp < game.maxPlayerHp) {
    result.healed = Math.min(result.healAmount, game.maxPlayerHp - game.playerHp);
    game.playerHp += result.healed;
  }

  if (word.length >= 6) game.pendingBonus = "dw";
  else if (word.length === 5) game.pendingBonus = pick(["fire", "zap", "heal"], game.rng);

  result.finisherBlocked = result.power >= game.bossHp && word.length < game.boss.finishLength && !result.weakHit;
  const availableHp = game.bossHp - (result.finisherBlocked ? 1 : 0);
  result.damage = Math.min(availableHp, result.power);
  result.points = result.damage > 0 ? result.power : 0;
  game.score += result.points;
  game.bossHp -= result.damage;
  game.turnWords++;
  game.usedWords.add(word);
  game.found.push(word);

  const currentActRack = game.actRacks.at(-1);
  if (currentActRack) {
    currentActRack.playedWord = word;
    currentActRack.points = result.points;
    currentActRack.damage = result.damage;
  }

  const fr = glossForWord(word);
  game.history.push({ bossId: game.boss.id, turn: game.turn, word, fr, points: result.points, damage: result.damage });

  if (game.bossHp === 0) {
    result.bossDefeated = true;
    game.bossesCleared++;
    game.status = game.bossIndex === game.bosses.length - 1 ? "won" : "boss-cleared";
    result.review = buildCombatReview(game, false);
  } else {
    resolveBossTurn(game, result);
  }
  return result;
}

export function redraw(game) {
  const result = {
    kind: "redraw", counterDamage: 0, blockedDamage: 0, countered: true, shield: false,
    stunned: false, bossAttackName: "", bossSurge: false, newRack: false,
    weakHit: false, weakLetter: game?.weakLetter ?? "", clueWord: game?.clueWord ?? "", review: null,
  };
  if (game.status !== "playing") return { ...result, kind: "closed" };
  game.combo = 0;
  resolveBossTurn(game, result);
  return result;
}

export function idleAttack(game) {
  const result = {
    kind: "timeout", counterDamage: 0, blockedDamage: 0, countered: true, shield: false,
    stunned: false, bossAttackName: "", bossSurge: false, newRack: false,
    weakHit: false, weakLetter: game?.weakLetter ?? "", clueWord: game?.clueWord ?? "", review: null,
  };
  if (game.status !== "playing") return { ...result, kind: "closed" };
  game.combo = 0;
  const threat = currentBossThreat(game);
  result.bossAttackName = threat.attackName;
  result.bossSurge = threat.surge;
  result.counterDamage = Math.min(game.playerHp, threat.damage);
  game.playerHp -= result.counterDamage;
  if (game.playerHp === 0) {
    game.status = "lost";
    result.review = buildCombatReview(game);
  }
  return result;
}

export function nextBoss(game) {
  if (game.status !== "boss-cleared") return false;
  game.boss = game.bosses[++game.bossIndex];
  game.bossHp = game.boss.hp;
  game.playerHp = Math.min(game.maxPlayerHp, game.playerHp + game.healBetween);
  game.counterBeat = 0;
  game.untilCounter = 1;
  game.turn = 1;
  game.actRacks = [];
  game.status = "playing";
  drawRack(game);
  return true;
}
