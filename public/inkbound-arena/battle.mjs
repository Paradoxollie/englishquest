import { isWord } from "./lexicon.mjs";
import { VOCAB, TEACHING_WORDS } from "./vocab.mjs";

// The same opponent can appear in any difficulty. Its timing is relative to
// the act, so a beginner can meet every character while learning short words.
export const BOSS_ROSTER = [
  { id:"moth", name:"Moth of the Rafters", arena:"The Rafters", rhythm:"flutter", attack:"Battement d’ailes", advancedDelays:[-1,0] },
  { id:"crab", name:"Ticket Crab", arena:"Box Office", rhythm:"steady", attack:"Coup de pince", advancedDelays:[0] },
  { id:"dragon", name:"Inkwyrm", arena:"Ink Vault", rhythm:"charge", attack:"Souffle d’encre", advancedDelays:[1] },
  { id:"fox", name:"Newsprint Fox", arena:"The Newsroom", rhythm:"flutter", attack:"Bond du renard", advancedDelays:[0,-1] },
  { id:"frog", name:"Playbill Frog", arena:"Playbill Pond", rhythm:"steady", attack:"Coup de langue", advancedDelays:[1,0] },
  { id:"hedgehog", name:"Quillback Hedgehog", arena:"Writing Desk", rhythm:"steady", attack:"Pluie de piquants", advancedDelays:[0,0,1] },
  { id:"hare", name:"Ticket Hare", arena:"Ticket Booth", rhythm:"flutter", attack:"Ruade du lièvre", advancedDelays:[0,-1,-1] },
  { id:"bat", name:"Fanwing Bat", arena:"Fly Loft", rhythm:"flutter", attack:"Cri des cintres", advancedDelays:[-1,0,0] },
  { id:"turtle", name:"Letterpress Turtle", arena:"Press Room", rhythm:"charge", attack:"Coup de carapace", advancedDelays:[2,0] },
  { id:"owl", name:"Masked Owl", arena:"Mask Room", rhythm:"steady", attack:"Serres du hibou", advancedDelays:[1,0,0] },
  { id:"octopus", name:"Inkwell Octopus", arena:"Ink Cellar", rhythm:"steady", attack:"Coup de tentacule", advancedDelays:[0,1,1] },
  { id:"stag", name:"Marquee Stag", arena:"The Marquee", rhythm:"charge", attack:"Charge du cerf", advancedDelays:[1,0,1] },
  { id:"serpent", name:"Ribbon Serpent", arena:"Ribbon Gallery", rhythm:"flutter", attack:"Fouet de ruban", advancedDelays:[0,0,-1] },
  { id:"griffin", name:"Bookbinder Griffin", arena:"The Bindery", rhythm:"charge", attack:"Griffe du relieur", advancedDelays:[0,2] },
  { id:"whale", name:"Lantern Whale", arena:"Lantern Loft", rhythm:"charge", attack:"Vague de la lanterne", advancedDelays:[2,1,0] },
];
const rhythms = {
  steady:  { strength:0,  delays:[0] },
  flutter: { strength:-1, delays:[-1,0] },
  charge:  { strength:1,  delays:[1] },
};

const rackSize = 8;
function act(finishLength,goalLength,hp,hit,interval,weakness = "none") {
  return { finishLength,goalLength,hp,hit,interval,weakness };
}
const difficulties = {
  beginner: { health:12, heal:2, acts:[
    act(2,3,32,1,4), act(3,3,43,1,3), act(3,4,54,2,3),
    act(4,4,66,2,2,"letter"), act(4,5,80,3,2,"letter"),
  ] },
  intermediate: { health:11, heal:2, acts:[
    act(3,4,36,1,3), act(4,4,44,2,3,"letter"), act(4,4,54,2,2,"letter"),
    act(4,5,64,2,2,"letter"), act(5,5,74,3,2,"letter"), act(5,5,84,3,2,"letter"),
  ] },
  advanced: { health:10, heal:1, acts:[
    act(4,4,38,1,3), act(5,5,45,2,3,"translation"), act(5,5,54,2,3,"translation"),
    act(5,5,63,2,2,"translation"), act(6,6,72,3,2,"translation"),
    act(6,6,81,3,2,"translation"), act(6,6,92,3,2,"translation"),
  ] },
};
export function campaignStages(difficulty) {
  return (Object.hasOwn(difficulties,difficulty) ? difficulties[difficulty] : difficulties.beginner).acts;
}
export const RACK_MEMORY_LIMIT = 4096;
export const BOSS_MEMORY_LIMIT = 30;

function makeBosses(difficulty, rng, recentBossIds) {
  const seen = recentBossIds.slice(-BOSS_MEMORY_LIMIT);
  const remaining = [...BOSS_ROSTER];
  return campaignStages(difficulty).map(stage => {
    // Discover the entire cast first. Then draw among its four least recently
    // seen members, so the theatre doesn't endlessly replay the first cycle.
    const unseen = remaining.filter(boss => !seen.includes(boss.id));
    const pool = unseen.length ? unseen : [...remaining].sort((a,b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id)).slice(0,4);
    const boss = pick(pool,rng);
    remaining.splice(remaining.indexOf(boss),1);
    const pattern = rhythms[boss.rhythm];
    const delays = difficulty === "advanced" ? boss.advancedDelays : pattern.delays;
    const intervals = delays.map(delay => Math.max(1, stage.interval + delay));
    return { ...boss, ...stage, art:boss.id, rackSize,
      hit:Math.max(1,stage.hit+pattern.strength), interval:intervals[0], intervals };
  });
}

const points = {};
for (const [value, letters] of [
  [1,"AEILNORSTU"], [2,"DG"], [3,"BCMP"], [4,"FHVWY"], [5,"K"], [8,"JX"], [10,"QZ"],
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
// Familiar concrete words, school verbs and descriptors give each rack at least
// one recognisable entry point. Legal submissions still use the full dictionary.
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
  for (const {goalLength:goal} of config.acts) {
    anchorsByGoal.set(goal, anchors.filter(w => w.length >= goal && w.length < rackSize));
  }
}

// A rack of eight tiles has at most 256 submultisets. Indexing bilingual words
// by sorted letters avoids scanning the whole dictionary on every draw.
function translatedOptions(rack) {
  const counts = new Map();
  for (const letter of rack) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  let keys = [""];
  for (const [letter, count] of [...counts].sort(([a], [b]) => alphabetical(a,b))) {
    keys = keys.flatMap(prefix => Array.from({ length:count + 1 }, (_, n) => prefix + letter.repeat(n)));
  }
  return keys.flatMap(key => lookup.get(key) ?? []);
}

// Identical ordering in every browser locale and during server-side replay.
function alphabetical(a,b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

const vowels = "AAAAEEEEEEIIOOOU";
const consonants = "TTTTNNNNSSSSRRRLLLDDDGGBBPPMMCCFFHHVVWWYYKJXQZ";
function candidate(game) {
  let word = game.rng() < .72 ? pick(game.anchors,game.rng) : "";
  while (word.length < game.boss.rackSize) {
    const vowelCount = [...word].filter(ch => vowels.includes(ch)).length;
    const needsVowel = vowelCount < 2 || (vowelCount < game.boss.rackSize / 2 && game.rng() < .36);
    word += pick(needsVowel ? vowels : consonants, game.rng);
  }
  return word;
}

// A mark must have two short translated plays. At least one can actually
// finish below the normal length on this act.
function weakLetters(words, finishLength) {
  const candidates = words.filter(w => w.length >= 3 && w.length <= 4);
  const shorter = candidates.filter(w => w.length < finishLength);
  return [...new Set(shorter.join(""))].filter(ch => candidates.filter(w => w.includes(ch)).length >= 2);
}

// These short words have a clear classroom gloss that doesn't spell out the answer.
const recallWords = new Set(`ANT BAG BALL BEAN BEAR BED BEE BELL BELT BIKE BIRD BOAT BODY BOOK BOOT BOWL BOY
CAKE CAP CAR CAT CAVE COAT COIN COW CRAB CUP DEER DESK DOG DOLL DOOR DRUM DUST EAR EGG EYE FACE FARM
FISH FOG FOOT FORK FOX FROG FUR GIFT GIRL GOAT HAIR HAND HAT HEAD HEN HILL HIVE HOLE HOOK HOUR HUT
ICE INK IRON JAM JAR JAW KEY KITE KNEE LAKE LAMP LEAF LEG LID LIP MAP MASK MEAL MEAT MICE MILK MINT MOTH MUG
NAIL NECK NEST NET NOSE OAK OAR OWL PAW PEA PEAR PEN PET PIG PINE PIPE PLUM POLE POND POOL PUP
RAIN RAKE RING ROAD ROOF ROOM ROPE RUG SALT SAND SEA SEAT SEED SHOE SHOP SKIN SKY SLED SNOW SOAP SOCK SOIL
SOUP STAR STEM SUN SWAN TAIL TAPE TASK TEA TENT TIE TOAD TOE TOOL TOWN TOY TRAY TREE TUNA VET WALL WAND
WASP WAX WEED WING WOLF WOOD WOOL WORM ZIP`.split(/\s+/));

function drawRack(game) {
  let selected = null;
  game.anchors = anchorsByGoal.get(game.boss.goalLength);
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
    if (game.boss.weakness !== "none" && game.untilCounter === 1) {
      marks = weakLetters(useful,game.boss.finishLength);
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
  // Even a constant RNG or an extended classroom session can exhaust the random
  // attempts. Explore short extensions lazily. Apply exactly the same guarantees.
  if (!selected) {
    function extend(stem, start = 0) {
      if (stem.length === game.boss.rackSize) return tryRack(stem);
      for (let i = start; i < rescueLetters.length; i++) {
        if (extend(stem + rescueLetters[i],i)) return true;
      }
      return false;
    }
    const rescueLetters = "ESATINORLUDCMPHBGFYKWVJXZQ";
    const byLength = [...game.anchors].sort((a,b) => b.length - a.length);
    byLength.some(stem => extend(stem));
  }
  if (!selected) throw new Error("Aucun nouveau tirage dans le lexique.");
  game.rackKeys.add(wordKey(selected.rack));
  const letters = shuffle([...selected.rack], game.rng);
  game.tiles = letters.map((letter, id) => ({ id, letter, value:tileValue(letter) }));
  game.rack = letters.join("");
  const seen = selected.clues.filter(w => game.seenSuggestions.has(w));
  game.clueWord = selected.clues.length ? pick(seen.length ? seen : selected.clues,game.rng) : "";
  game.weakLetter = game.clueWord ? game.clueWord[0] : selected.marks.length ? pick(selected.marks,game.rng) : "";
  game.rackWords = selected.words;
  game.found = [];
  game.turnWords = 0;
  game.triedMisses = new Set();
  const length = game.boss.goalLength;
  game.objective = { id:"length", minLength:length, label:length + " lettres ou plus", description:"+2 points pour un mot d’au moins " + length + " lettres." };
}

export function createRun({ rng = Math.random, difficulty = "beginner", recentRackKeys = [], recentSuggestions = [], recentBossIds = [] } = {}) {
  if (!Object.hasOwn(difficulties,difficulty)) difficulty = "beginner";
  const config = difficulties[difficulty];
  const bosses = makeBosses(difficulty,rng,recentBossIds);
  const game = {
    rng, difficulty, bosses, bossIndex:0, boss:bosses[0], bossHp:bosses[0].hp,
    maxPlayerHp:config.health, playerHp:config.health, healBetween:config.heal, counterBeat:0, untilCounter:bosses[0].interval,
    recentKeys:new Set(recentRackKeys.slice(-RACK_MEMORY_LIMIT)),
    turn:1, turnWords:0, score:0, scorePenalties:0, usedWords:new Set(), rackKeys:new Set(),
    status:"playing", bossesCleared:0, history:[], seenSuggestions:new Set(recentSuggestions.slice(-96)),
  };
  drawRack(game);
  return game;
}

function canForm(rack, word) {
  let letters = rack;
  for (const ch of word) {
    if (!letters.includes(ch)) return false;
    letters = letters.replace(ch, "");
  }
  return true;
}

export function availableHints(game) {
  return game.rackWords.filter(word => !game.usedWords.has(word)).sort((a, b) =>
    Number(teaching.has(b)) - Number(teaching.has(a)) || a.length - b.length || alphabetical(a,b));
}

const functionWords = new Set(("A AN AM ARE AS AT BE BEEN BEING BY DID DO DOES HAD HAS HAVE HE HER HERS HIM HIS I IF IN INTO IS IT ITS ME MY OF ON OR OUR OURS SHE SO THAT THE THEIR THEM THEN THERE THESE THEY THIS THOSE TO US WAS WE WERE WHO WHY WITH YOU YOUR YOURS " +
  "AH AHA AHEM AW EH ER EW HA HEY HI HM HMM HO HUH OH OK OKAY OOH OOPS OW UH UM YEAH YEP YO YUP").split(" "));
function reviewPriority(word) {
  if (word.length < 3 || functionWords.has(word)) return 0;
  return teaching.has(word) ? 3 : 2;
}
function glossLength(word) {
  return VOCAB[word].trim().split(/\s+/).length;
}

function reviewRack(game, finisherBlocked = false) {
  const possible = availableHints(game);
  const examples = new Set();
  // Among words taught at the same level, a short French gloss is easier to read on the result card.
  const ranked = [...possible].sort((a,b) =>
    reviewPriority(b) - reviewPriority(a) || glossLength(a) - glossLength(b) || a.length - b.length || alphabetical(a,b));
  function select(pool, chooseLengths) {
    const options = ranked.filter(w => pool(w) && !examples.has(w));
    if (chooseLengths) {
      const bands = [w => w.length === 3, w => w.length === 4 || w.length === 5, w => w.length >= Math.max(5,game.boss.goalLength)];
      for (const band of bands) {
        if (examples.size === 3) return;
        const word = options.find(w => !examples.has(w) && band(w));
        if (word) examples.add(word);
      }
    }
    const missingLongExample = chooseLengths && examples.size < 3;
    if (missingLongExample) {
      const next = options.find(w => !examples.has(w) && w.length >= 4);
      if (next) examples.add(next);
    }
    for (const word of options) {
      if (examples.size === 3) break;
      examples.add(word);
    }
  }
  if (game.clueWord && !game.found.some(w => hitsWeakPoint(w,game))) examples.add(game.clueWord);
  if (finisherBlocked && !examples.size) {
    const finishers = ranked.filter(w => w.length >= game.boss.finishLength || hitsWeakPoint(w,game));
    const example = finishers.find(w => teaching.has(w) && !game.seenSuggestions.has(w)) ?? finishers[0];
    if (example) examples.add(example);
  }
  // Two-letter plays and interjections score normally. Keep classroom examples
  // for less obvious, translatable vocabulary whenever the rack permits it.
  const fresh = word => !game.seenSuggestions.has(word);
  select(w => fresh(w) && reviewPriority(w) >= 2,true);
  if (examples.size < 3) select(w => reviewPriority(w) >= 2,false);
  if (examples.size < 3) select(fresh,false);
  if (examples.size < 3) select(() => true,false);
  for (const word of examples) game.seenSuggestions.add(word);
  return { rack:game.rack, found:[...game.found], suggestions:[...examples].map(word => ({ word, fr:VOCAB[word] })) };
}

function endRack(game, result) {
  result.review = reviewRack(game,result.finisherBlocked);
  if (result.countered) {
    result.shield = result.kind === "hit" && (result.word.length >= game.boss.goalLength || result.weakHit);
    const strength = game.boss.hit - (result.shield ? Math.min(2,game.boss.hit) : 0);
    result.counterDamage = Math.min(game.playerHp,strength);
    game.playerHp -= result.counterDamage;
    game.counterBeat = (game.counterBeat + 1) % game.boss.intervals.length;
    game.untilCounter = game.boss.intervals[game.counterBeat];
  }
  if (game.playerHp === 0) {
    game.status = "lost";
  } else {
    game.turn++;
    drawRack(game);
    result.newRack = true;
  }
}

export function hitsWeakPoint(word,{ weakLetter, clueWord }) {
  if (clueWord) return word.length === clueWord.length && word[0] === weakLetter && VOCAB[word] === VOCAB[clueWord];
  return Boolean(weakLetter) && word.length >= 3 && word.includes(weakLetter);
}

export function submitWord(game, raw) {
  const word = normalise(raw);
  const result = { kind:"invalid", word, points:0, damage:0, basePoints:0, rareBonus:0,
    lengthBonus:0, objectiveBonus:0, comboBonus:0, power:0, counterDamage:0, countered:false,
    shield:false, newRack:false, bossDefeated:false, finisherBlocked:false, weakHit:false, weakLetter:game.weakLetter, clueWord:game.clueWord, review:null, unknownWord:false, repeatedMiss:false, mistakeDamage:0, scorePenalty:0 };
  if (game.status !== "playing") return { ...result, kind:"closed" };
  if (!/^[A-Z]{2,8}$/.test(word)) return result;
  if (game.usedWords.has(word)) return { ...result, kind:"duplicate" };
  if (!canForm(game.rack, word)) return { ...result, kind:"unavailable" };
  if (!isWord(word)) {
    result.unknownWord = true;
    result.repeatedMiss = game.triedMisses.has(word);
    if (!result.repeatedMiss) {
      game.triedMisses.add(word);
      result.mistakeDamage = 1;
      game.playerHp -= result.mistakeDamage;
      result.scorePenalty = Math.min(game.score,2);
      game.score -= result.scorePenalty;
      game.scorePenalties += result.scorePenalty;
      if (game.playerHp === 0) {
        game.status = "lost";
        result.review = reviewRack(game);
      }
    }
    return result;
  }

  result.kind = "hit";
  result.basePoints = 2 + word.length;
  result.rareBonus = [...word].reduce((sum, ch) => sum + tileValue(ch) - 1, 0);
  result.lengthBonus = Math.max(0, word.length - 4) * 2;
  result.objectiveBonus = word.length >= game.objective.minLength ? 2 : 0;
  result.power = result.basePoints + result.rareBonus + result.lengthBonus + result.objectiveBonus;
  result.weakHit = hitsWeakPoint(word,game);
  result.finisherBlocked = result.power >= game.bossHp && word.length < game.boss.finishLength && !result.weakHit;
  const availableHp = game.bossHp - (result.finisherBlocked ? 1 : 0);
  result.damage = Math.min(availableHp, result.power);
  result.points = result.damage > 0 ? result.power : 0;
  game.score += result.points;
  game.bossHp -= result.damage;
  game.turnWords++;
  game.usedWords.add(word);
  game.found.push(word);
  game.history.push({ bossId:game.boss.id, turn:game.turn, word, fr:VOCAB[word] ?? "", points:result.points });
  if (game.bossHp === 0) {
    result.bossDefeated = true;
    result.review = reviewRack(game);
    game.bossesCleared++;
    game.status = game.bossIndex === game.bosses.length - 1 ? "won" : "boss-cleared";
  } else {
    game.untilCounter--;
    result.countered = game.untilCounter === 0;
    endRack(game,result);
  }
  return result;
}

export function redraw(game) {
  const result = { kind:"redraw", counterDamage:0, countered:true, shield:false, newRack:false, weakHit:false, weakLetter:game.weakLetter, clueWord:game.clueWord, review:null };
  if (game.status !== "playing") return { ...result, kind:"closed" };
  endRack(game, result);
  return result;
}

export function nextBoss(game) {
  if (game.status !== "boss-cleared") return false;
  game.boss = game.bosses[++game.bossIndex];
  game.bossHp = game.boss.hp;
  game.playerHp = Math.min(game.maxPlayerHp, game.playerHp + game.healBetween);
  game.counterBeat = 0;
  game.untilCounter = game.boss.interval;
  game.turn = 1;
  game.status = "playing";
  drawRack(game);
  return true;
}
