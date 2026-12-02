/******/ (() => { // webpackBootstrap
/******/ 	"use strict";

;// ../brewmaster/characters.mjs
/**
 * Playable heroes and customer cast for Brewmaster: The Quest Café & Lab.
 * All portraits and silhouettes map directly to English Quest's real WebP assets.
 */

const HERO_STRIDE = { columns: 8, rows: 4, side: 128, ground: 236 / 256 };
const BREWMASTER_STARTERS = Object.freeze(["maya", "sam"]);

const HEROES = [
  {
    id: "maya",
    name: "Maya",
    roleFr: "Héroïne des Mots",
    roleEn: "Word Heroine",
    accent: "#e11d48",
    ring: "#f6c332",
    featured: true,
    quipsOk: ["Sorted!", "Spot on!", "Coming right up!"],
    quipsSlip: ["Whoa, slippery!", "Watch the spill!"],
  },
  {
    id: "sam",
    name: "Sam",
    roleFr: "Éclaireur du Savoir",
    roleEn: "Knowledge Scout",
    accent: "#1e4ed8",
    ring: "#3ec6e8",
    featured: true,
    quipsOk: ["Express delivery!", "Right on time!"],
    quipsSlip: ["Yikes!", "Careful on the tiles!"],
  },
  {
    id: "juno",
    name: "Juno",
    roleFr: "Rebelle du Rythme",
    roleEn: "Rhythm Rebel",
    accent: "#9333ea",
    ring: "#f472b6",
    featured: true,
    quipsOk: ["Right on beat!", "Boom, served!"],
    quipsSlip: ["Whoa, off-beat!", "Hold steady!"],
  },
  {
    id: "k7",
    name: "K7",
    roleFr: "Automate Arcade",
    roleEn: "Arcade Bot",
    accent: "#ea580c",
    ring: "#2dd4bf",
    featured: true,
    quipsOk: ["BEEP-BOOP: SERVED!", "100% ACCURATE!"],
    quipsSlip: ["TRACTION ERROR!", "WHEEL SLIP!"],
  },
  {
    id: "basile",
    name: "Basile",
    roleFr: "Limier de Londres",
    roleEn: "London Sleuth",
    accent: "#b45309",
    ring: "#facc15",
    featured: true,
    quipsOk: ["Case solved!", "Elementary brew!"],
    quipsSlip: ["Blimey!", "A tricky puddle!"],
  },
  {
    id: "alma",
    name: "Alma",
    roleFr: "Exploratrice d'Atlas",
    roleEn: "Atlas Explorer",
    accent: "#0f766e",
    ring: "#fb7185",
    featured: true,
    quipsOk: ["Mapped & delivered!", "First-class service!"],
    quipsSlip: ["Careful on deck!", "Stormy floor!"],
  },
  {
    id: "ollie",
    name: "Ollie",
    roleFr: "Mascotte du Port",
    roleEn: "Harbour Mascot",
    accent: "#2563eb",
    ring: "#f6c332",
    featured: true,
    isQuadruped: true,
    quipsOk: ["Woof! Best cup ever!", "Tail-wagging brew!"],
    quipsSlip: ["Woof-whoa!", "Paws slipping!"],
  },
  {
    id: "brune",
    name: "Brune",
    roleFr: "Gardienne des Clés",
    roleEn: "Key Keeper",
    accent: "#991b1b",
    ring: "#f59e0b",
    featured: false,
    quipsOk: ["Locked & served!", "Golden timing!"],
    quipsSlip: ["Mind the keys!", "Slippery deck!"],
  },
  {
    id: "atlas",
    name: "Atlas",
    roleFr: "Gardien Polaire",
    roleEn: "Polar Guardian",
    accent: "#0284c7",
    ring: "#7dd3fc",
    featured: false,
    quipsOk: ["Cool as ice!", "Peak service!"],
    quipsSlip: ["Not even ice stops me!", "Whoa!"],
  },
  {
    id: "zenith",
    name: "Zénith",
    roleFr: "Tisseuse d'Étoiles",
    roleEn: "Star Weaver",
    accent: "#7e22ce",
    ring: "#34d399",
    featured: false,
    quipsOk: ["Pure starlight!", "Magic in a cup!"],
    quipsSlip: ["Gravity check!", "Oops!"],
  },
  {
    id: "rowan",
    name: "Rowan",
    roleFr: "Courrier du Ciel",
    roleEn: "Sky Courier",
    accent: "#9a3412",
    ring: "#fbbf24",
    featured: false,
    quipsOk: ["Express airmail!", "Touchdown!"],
    quipsSlip: ["Turbulence!", "Crosswind!"],
  },
  {
    id: "iona",
    name: "Iona",
    roleFr: "Coureuse des Brumes",
    roleEn: "Mist Runner",
    accent: "#0d9488",
    ring: "#a7f3d0",
    featured: false,
    quipsOk: ["Swift as mist!", "Crystal clear!"],
    quipsSlip: ["Misty floor!", "Steady!"],
  },
  {
    id: "silex",
    name: "Silex",
    roleFr: "Dragon d'Ambre",
    roleEn: "Amber Dragon",
    accent: "#c2410c",
    ring: "#fde047",
    featured: false,
    quipsOk: ["Piping hot!", "Fiery speed!"],
    quipsSlip: ["Watch the claws!", "Whoa!"],
  },
  {
    id: "leo",
    name: "Léo",
    roleFr: "Skateur des Quais",
    roleEn: "Quays Skater",
    accent: "#1d4ed8",
    ring: "#facc15",
    featured: true,
    quipsOk: ["Kickflip delivery!", "Rolling hot!"],
    quipsSlip: ["Whoa, wheel wobble!", "Watch the ramp!"],
  },
  {
    id: "toby",
    name: "Toby",
    roleFr: "Renard Messager",
    roleEn: "Fox Courier",
    accent: "#c2410c",
    ring: "#fbbf24",
    featured: true,
    isQuadruped: true,
    quipsOk: ["Special delivery!", "Swift as a fox!"],
    quipsSlip: ["Tail spin!", "Mind the papers!"],
  },
  {
    id: "ollie-chef",
    name: "Ollie Maître-Chef",
    roleFr: "Chef Étoilé",
    roleEn: "Head Chef",
    accent: "#b91c1c",
    ring: "#fde047",
    featured: true,
    isQuadruped: true,
    quipsOk: ["Five-star woof!", "Chef's special!"],
    quipsSlip: ["Hold my toque!", "Slippery sauce!"],
  },
  {
    id: "nora",
    name: "Nora",
    roleFr: "Apothicaire",
    roleEn: "Greenhouse Alchemist",
    accent: "#15803d",
    ring: "#86efac",
    featured: false,
    quipsOk: ["Freshly brewed!", "Botanical perfection!"],
    quipsSlip: ["Careful with the herbs!", "Puddle alert!"],
  },
  {
    id: "milo",
    name: "Milo",
    roleFr: "Gardien des Lettres",
    roleEn: "Golden Quill",
    accent: "#b45309",
    ring: "#fde047",
    featured: false,
    quipsOk: ["Written to perfection!", "Top marks!"],
    quipsSlip: ["Mind the ink!", "Steady nib!"],
  },
  {
    id: "yuki",
    name: "Yuki",
    roleFr: "Chouette des Archives",
    roleEn: "Archive Owl",
    accent: "#475569",
    ring: "#fbbf24",
    featured: false,
    quipsOk: ["Hoo-ray! Served!", "Wise choice!"],
    quipsSlip: ["Ruffled feathers!", "Hold the lantern!"],
  },
  {
    id: "sora",
    name: "Sora",
    roleFr: "Aviatrice des Toits",
    roleEn: "Rooftop Aviator",
    accent: "#dc2626",
    ring: "#e2e8f0",
    featured: false,
    quipsOk: ["Cleared for service!", "Sky-high speed!"],
    quipsSlip: ["Rough landing!", "Crosswind!"],
  },
  {
    id: "vega",
    name: "Vega",
    roleFr: "Capitaine Céleste",
    roleEn: "Star Captain",
    accent: "#1e3a8a",
    ring: "#fcd34d",
    featured: false,
    quipsOk: ["Stars aligned!", "Smooth sailing!"],
    quipsSlip: ["Charting a detour!", "Hold the helm!"],
  },
  {
    id: "griff",
    name: "Griff",
    roleFr: "Griffon Royal",
    roleEn: "Royal Griffin",
    accent: "#a16207",
    ring: "#fde68a",
    featured: false,
    isQuadruped: true,
    quipsOk: ["Royal banquet ready!", "Noble speed!"],
    quipsSlip: ["Steady talons!", "Whoa there!"],
  },
];

const HEROES_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]));

const CUSTOMER_GREETINGS = (/* unused pure expression or super */ null && ([
  "Hello!",
  "Quick please!",
  "Excuse me!",
  "Hi there!",
  "Ready to order!",
]));

const CUSTOMER_HAPPY_LINES = (/* unused pure expression or super */ null && ([
  "Cheers! Delicious!",
  "Spot on! Thank you!",
  "Brilliant! Just what I needed!",
  "Five stars! Thanks!",
  "You're a lifesaver!",
]));

const CUSTOMER_VIP_LINES = (/* unused pure expression or super */ null && ([
  "VIP speed! Double tip for you!",
  "Extraordinary brew! Merci & cheers!",
  "Golden service! Worth every coin!",
]));

;// ../beat-and-speak/characters.mjs
/**
 * The English Quest cast plays Soundcaster with its own rhythm bonuses.
 *
 * IMPORTANT COLLECTION RULE (matching English Quest /recompenses & Brewmaster):
 * - Heroes NEVER wear wings or shop auras by default!
 * - Wings & Auras (`SHOP_ORNAMENTS`) are strictly displayed ONLY when the player owns them
 *   in their English Quest collection AND has chosen to equip one (`equippedOrnamentId`).
 */



const SHOP_ORNAMENTS = [
  {
    id: "ailes-plume-encre",
    artKey: "power-plume",
    nameFr: "Ailes Plume et Encre",
    kind: "wings",
  },
  {
    id: "ailes-cuivre-steampunk",
    artKey: "power-copper",
    nameFr: "Ailes de Cuivre",
    kind: "wings",
  },
  {
    id: "aura-electrique-studio",
    artKey: "power-electric",
    nameFr: "Aura Électrique",
    kind: "aura",
  },
  {
    id: "ailes-phenix-solaire",
    artKey: "power-phoenix",
    nameFr: "Ailes Phénix Solaire",
    kind: "wings",
  },
  {
    id: "ailes-aurore-boreale",
    artKey: "power-aurora",
    nameFr: "Ailes Aurore Boréale",
    kind: "wings",
  },
  {
    id: "ailes-halo-astral",
    artKey: "power-astral",
    nameFr: "Ailes et Halo Astral",
    kind: "wings-halo",
  },
];

const SHOP_ORNAMENTS_BY_ID = Object.fromEntries(SHOP_ORNAMENTS.map((o) => [o.id, o]));

const ORIGINAL_HEROES = [
  {
    id: "maya",
    name: "Maya",
    season: 1,
    roleFr: "Héroïne des Mots",
    perkId: "scholar-precision",
    perkName: "Plume Précise",
    perkDescFr: "+15 % de score sur chaque incantation Parfaite en rythme.",
    saberLeft: "#38bdf8",
    saberRight: "#f59e0b",
    aura: "#f59e0b",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.15,
  },
  {
    id: "sam",
    name: "Sam",
    season: 1,
    roleFr: "Éclaireur du Savoir",
    perkId: "twin-edge",
    perkName: "Second Souffle",
    perkDescFr: "Sauve ton combo 1 fois par partie si une erreur coupe une série ≥ 5.",
    saberLeft: "#f97316",
    saberRight: "#facc15",
    aura: "#ea580c",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    graceCombo: true,
    scoreMult: 1.0,
  },
  {
    id: "juno",
    name: "Juno",
    season: 1,
    roleFr: "Rebelle du Studio",
    perkId: "groove-overdrive",
    perkName: "Résonance Vive",
    perkDescFr: "Éveille la Surpuissance x2 dès 8 sceaux consécutifs au lieu de 10.",
    saberLeft: "#38bdf8",
    saberRight: "#c084fc",
    aura: "#a855f7",
    extraHearts: 0,
    overdriveReq: 8,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "ollie",
    name: "Ollie",
    season: 1,
    roleFr: "Éclaireuse des Quais",
    perkId: "sonic-ear",
    perkName: "Flair Fidèle",
    perkDescFr: "Restaure +1 Cœur après 14 réussites d'affilée (avant la Tempête finale).",
    saberLeft: "#38bdf8",
    saberRight: "#fbbf24",
    aura: "#f59e0b",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 10,
    healEvery: 14,
    scoreMult: 1.0,
  },
  {
    id: "k7",
    name: "K7",
    season: 1,
    roleFr: "Automate Acoustique",
    perkId: "arcade-sync",
    perkName: "Ressort d'Horloger",
    perkDescFr: "Élargit la fenêtre Parfait de +20 ms sur le Cercle d'Incantation.",
    saberLeft: "#2dd4bf",
    saberRight: "#fb923c",
    aura: "#d97706",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 20,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "atlas",
    name: "Atlas",
    season: 1,
    roleFr: "Gardien Polaire",
    perkId: "polar-bass",
    perkName: "Bastion Polaire",
    perkDescFr: "Démarre l'ascension avec 6 Cœurs de Vitalité au lieu de 5.",
    saberLeft: "#34d399",
    saberRight: "#38bdf8",
    aura: "#0284c7",
    extraHearts: 1,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "zenith",
    name: "Zénith",
    season: 1,
    roleFr: "Tisseuse d'Étoiles",
    perkId: "astral-echo",
    perkName: "Écho Céleste",
    perkDescFr: "+10 % de score et +15 ms de précision d'incantation.",
    saberLeft: "#fbbf24",
    saberRight: "#c084fc",
    aura: "#7e22ce",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 15,
    healEvery: 0,
    scoreMult: 1.1,
  },
  {
    id: "nora",
    name: "Nora",
    season: 2,
    roleFr: "Alchimiste des Serres",
    perkId: "vital-chord",
    perkName: "Élixir d'Aube",
    perkDescFr: "Restaure +1 Cœur après 12 réussites d'affilée (avant la Tempête finale).",
    saberLeft: "#4ade80",
    saberRight: "#facc15",
    aura: "#16a34a",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 12,
    scoreMult: 1.0,
  },
  {
    id: "sora",
    name: "Sora",
    season: 2,
    roleFr: "Lame du Vent",
    perkId: "wind-slash",
    perkName: "Élan Vif",
    perkDescFr: "Surpuissance x2 dès 9 combos + +10 % de score.",
    saberLeft: "#fb7185",
    saberRight: "#fbbf24",
    aura: "#e11d48",
    extraHearts: 0,
    overdriveReq: 9,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.1,
  },
  {
    id: "vega",
    name: "Vega",
    season: 2,
    roleFr: "Capitaine Céleste",
    perkId: "star-beat",
    perkName: "Nova Stellaire",
    perkDescFr: "Bonus fixe de +30 pts sur chaque sceau brisé en Surpuissance x2.",
    saberLeft: "#38bdf8",
    saberRight: "#fde047",
    aura: "#2563eb",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    overdriveFlatBonus: 30,
    scoreMult: 1.0,
  },
  {
    id: "yuki",
    name: "Yuki",
    season: 2,
    roleFr: "Chouette des Neiges",
    perkId: "calm-tempo",
    perkName: "Plume Silencieuse",
    perkDescFr: "Fenêtre d'incantation élargie (+25 ms Parfait & Bien) pour viser sereinement.",
    saberLeft: "#7dd3fc",
    saberRight: "#a7f3d0",
    aura: "#0ea5e9",
    extraHearts: 0,
    overdriveReq: 10,
    windowBonusMs: 25,
    healEvery: 0,
    scoreMult: 1.0,
  },
  {
    id: "griff",
    name: "Griff",
    season: 2,
    roleFr: "Griffon Royal",
    perkId: "royal-shield",
    perkName: "Égide Royale",
    perkDescFr: "6 Cœurs de départ + un Bouclier d'Or qui absorbe la 1re erreur.",
    saberLeft: "#f59e0b",
    saberRight: "#38bdf8",
    aura: "#d97706",
    extraHearts: 1,
    firstShield: true,
    overdriveReq: 10,
    windowBonusMs: 0,
    healEvery: 0,
    scoreMult: 1.0,
  },
];

// Share the established bonuses so every character can enter the same rankings.
const originals = Object.fromEntries(ORIGINAL_HEROES.map(hero => [hero.id, hero]));
const sharedBonus = {
  basile: "k7", alma: "sam", brune: "griff", rowan: "sora", iona: "yuki",
  silex: "vega", leo: "juno", toby: "sam", "ollie-chef": "ollie", milo: "atlas",
};
const characters_HEROES = HEROES.map(({ id, name, roleFr, accent, ring }) => {
  if (Object.hasOwn(originals, id)) return originals[id];
  const bonus = originals[sharedBonus[id] ?? "k7"];
  return { ...bonus, id, name, roleFr, saberLeft: accent, saberRight: ring, aura: accent };
});
const characters_HEROES_BY_ID = Object.fromEntries(characters_HEROES.map(hero => [hero.id, hero]));
const DEFAULT_HERO_ID = "maya";

;// ./characters.mjs



const SIGNALS = {
  brake:{name:"Frein de lecture",description:"Ralentit tous les trains pendant 4 secondes.",active:"Trains au ralenti"},
  scout:{name:"Éclaireur",description:"Affiche le quai prévu de chaque train pendant 5 secondes.",active:"Itinéraires visibles"},
  hold:{name:"Espace-trains",description:"Retarde le prochain départ de 5 secondes.",active:"Départ retenu"},
};
const scouts = new Set(["sam","basile","alma","atlas","iona","sora","vega","griff"]);
const dispatchers = new Set(["juno","k7","zenith","rowan","silex","milo","ollie-chef"]);
const CAST = HEROES.map(({id,name,roleFr,accent,ring}) => ({
  id,name,role:roleFr,accent,ring, signal:scouts.has(id)?"scout":dispatchers.has(id)?"hold":"brake",
}));
const heroById = Object.fromEntries(CAST.map(h=>[h.id,h]));
const ORNAMENTS = Object.fromEntries(SHOP_ORNAMENTS.map(({id,artKey}) => [id,artKey]));
function wardrobe(config) {
  const account = config?.mode === "account";
  const heroIds = CAST.map(hero => hero.id);
  const equipped = config?.equippedOrnamentId;
  const ornament = account && typeof equipped === "string" && Object.hasOwn(ORNAMENTS,equipped)
    && Array.isArray(config.ownedOrnaments) && config.ownedOrnaments.includes(equipped) ? ORNAMENTS[equipped] : null;
  return {heroIds,ornament};
}

;// ./art-manifest.mjs


const ART = {
  cover:"art/passage/rail-fork.webp",
  london:"art/collection/decor-quais.webp",
  "mode-grammar":"art/passage/rail-insert.webp",
  "mode-vocab":"art/passage/refuge-cargo.webp",
  "mode-audio":"art/passage/quai-radio.webp",
  studio:"essais/word-run/art/worlds/studio.webp",
  observatory:"art/collection/decor-observatoire.webp",
  ...Object.fromEntries(CAST.flatMap(({id}) => [
    ["face-" + id,"art/personnages/" + id + "-visage.webp"],
    ["sil-" + id,"art/personnages/" + id + "-silhouette.webp"],
  ])),
  ...Object.fromEntries(Object.entries(ORNAMENTS).map(([id,key]) => [key,"art/ornements/" + id + ".webp"])),
};
const DISTRICTS = [
  {name:"Londres · Les quais",art:"london",code:"LDN"},
  {name:"Studio Minuit",art:"studio",code:"STM"},
  {name:"Observatoire Boréal",art:"observatory",code:"OBS"},
];

;// ./teaching-lines.mjs
// One set is one family of plausible alternatives. All four explanations belong
// to different meanings. The short label is for the platform, the sentence for the cab.
const meaningSets = {
  1: [
    ["En famille", [
      ["mother","mère","This is my mother."], ["father","père","This is my father."],
      ["baby","bébé","The baby is asleep."], ["child","enfant","The child is at school."]]],
    ["Dans mon sac", [
      ["book","livre","I read my book."], ["pen","stylo","I write with my pen."],
      ["bag","sac","My bag is on the bus."], ["map","carte","London is on my map."]]],
    ["Au petit déjeuner", [
      ["milk","lait","I drink milk."], ["bread","pain","I eat bread."],
      ["butter","beurre","I put butter on my bread."], ["water","eau","I drink water."]]],
    ["Se déplacer", [
      ["train","train","Our train is at the station."], ["boat","bateau","The boat is on the lake."],
      ["plane","avion","The plane is in the sky."], ["bike","vélo","I ride my bike to school."]]],
  ],
  2: [
    ["À la gare", [["ticket","billet","I buy a ticket."],["suitcase","valise","My clothes are in my suitcase."],["platform","quai","Our train leaves from platform two."],["passenger","passager","Each passenger has a seat."]]],
    ["Se repérer", [["turn left","tourner à gauche","At the bank, turn left."],["go straight ahead","aller tout droit","Go straight ahead to the school."],["get off","descendre","Get off the bus here."],["cross","traverser","Cross the street at the lights."]]],
  ],
  3: [
    ["Un trajet", [["arrival","arrivée","Arrival in York is at noon."],["departure","départ","Departure from Leeds is at ten."],["fare","prix du trajet","The student fare is five pounds."],["delay","retard","Our train has a ten-minute delay."]]],
    ["Attitude", [["ashamed","honteux","I feel ashamed because I lied."],["grateful","reconnaissant","I am grateful for your help."],["curious","curieux","I am curious about the new machine."],["homesick","nostalgique de chez soi","After a week away I started to feel homesick."]]],
  ],
  4: [
    ["Au travail", [["wage","salaire","Her hourly wage has gone up."],["shift","service de travail","My night shift ends at six."],["vacancy","poste vacant","There is a vacancy for a cook."],["commute","trajet domicile-travail","My daily commute takes an hour."]]],
    ["Organiser une sortie", [["refund","remboursement","My cancelled ticket qualifies for a refund."],["deadline","date limite","Friday is the deadline for booking."],["discount","réduction","Pupils get a discount on the usual fare."],["reservation","réservation","We have a reservation for six people."]]],
  ],
  5: [
    ["Lire les médias", [["headline","titre d’article","The headline appears above the story."],["byline","signature du journaliste","The byline gives the reporter’s name."],["correction","rectificatif","The paper printed a correction after the error."],["editorial","éditorial","The editorial sets out the paper’s position."]]],
    ["Une décision", [["assumption","supposition","That assumption has yet to be tested."],["compromise","compromis","Both groups gave up something to reach a compromise."],["amendment","modification proposée","The committee voted on an amendment to the text."],["consensus","accord collectif","After the discussion, the group reached a consensus."]]],
  ],
  6: [
    ["Reliability of a report", [["corroborate","back up with evidence","Two independent logs corroborate her account."],["retract","take back a claim","The paper had to retract its earlier claim."],["dispute","challenge a claim","Local operators dispute the reported figures."],["attribute","name the source","The authors attribute the estimate to a survey."]]],
    ["Changing a service", [["phase out","end gradually","They will phase out paper tickets over five years."],["reinstate","bring back","They will reinstate the service cancelled last year."],["defer","put off until later","They will defer the decision until June."],["waive","drop a requirement","They agreed to waive the usual booking fee."]]],
    ["Working agreements", [["binding","must be followed","The signed agreement is legally binding."],["provisional","may still change","The station has released a provisional timetable."],["optional","a matter of choice","The tour is optional for each participant."],["overdue","past its deadline","The final payment is a week overdue."]]],
    ["Money and funding", [["subsidy","support payment","A public subsidy keeps rural services affordable."],["surcharge","an extra fee","There is a surcharge for a large bicycle."],["deposit","an advance payment","We paid a deposit to reserve the room."],["rebate","money returned","Residents can claim a rebate after paying the full price."]]],
    ["Looking at data", [["sample","group studied","Our sample consisted of ninety commuters."],["outcome","end result","Faster boarding was one outcome of the trial."],["drawback","disadvantage","One drawback is the longer walk to the platform."],["trend","pattern over time","Figures for five years show an upward trend."]]],
    ["Choosing a route", [["viable","able to work","The cheaper route is viable even in winter."],["accessible","easy to reach or use","The lift makes the upper platform accessible."],["scarce","in short supply","Spare parts are scarce after the closure."],["compulsory","required by the rules","A ticket inspection is compulsory on this route."]]],
    ["A place in a report", [["remote","far from towns","The village is so remote that deliveries take two days."],["congested","crowded with traffic","At rush hour the narrow approach is congested."],["derelict","abandoned and decaying","The derelict station has no roof and has stood empty for years."],["scenic","offering fine views","The hilltop is famous for its scenic walking route."]]],
    ["Running a project", [["seek consent","ask for permission","We must seek consent before recording the visitors."],["meet a deadline","finish on time","The volunteers worked late to meet a deadline."],["draw up a plan","prepare a proposal","They will draw up a plan before choosing the equipment."],["raise awareness","help people notice","The campaign aims to raise awareness of hidden disabilities."]]],
    ["Working life", [["recruit","find new staff","The company hopes to recruit three drivers."],["train","teach practical skills","Experienced drivers train the new staff on the simulator."],["promote","give a higher position","The board decided to promote its deputy to director."],["dismiss","remove from a job","The company may dismiss an employee for serious misconduct."]]],
    ["Service updates", [["diverted","sent another way","The bus was diverted along the river to avoid the closed bridge."],["suspended","stopped for now","Services are suspended until the ice is cleared."],["resumed","started again","Normal services resumed after the engineer gave permission."],["shortened","made less long","The walk was shortened from eight miles to five."]]],
    ["A public meeting", [["abstain","choose not to vote","Three members decided to abstain when the vote was called."],["consult","ask for advice","The planners will consult residents before drawing the route."],["object to","argue against","Shopkeepers object to the proposal because deliveries would stop."],["favour","prefer or support","Most pupils favour the later departure because they can walk to school."]]],
    ["Interpreting choices", [["curb demand","reduce the amount wanted","Higher parking fees may curb demand for spaces."],["rule out","exclude a possibility","The engineers could not rule out a fault in the signal."],["rely on","depend on","Travellers rely on the evening service to get home."],["account for","explain the reason for","Roadworks alone cannot account for the rise in delays."]]],
  ],
  7: [
    ["Strength of a claim", [["imply","suggest indirectly","The figures imply a link, without proving one."],["substantiate","provide solid support","Receipts substantiate the claim for expenses."],["refute","prove a claim wrong","The dated footage refutes the claim that the gate was shut."],["qualify","limit a statement","The authors qualify their conclusion by excluding weekends."]]],
    ["A negotiated decision", [["concede","acknowledge a point","Even the critics concede that access improved."],["stipulate","set a condition","The contract must stipulate who pays for repairs."],["endorse","formally support","The union voted to endorse the revised plan."],["withhold","hold something back","They will withhold approval until the figures arrive."]]],
    ["Consequences", [["offset","counterbalance","Lower fares offset some of the extra expense."],["outweigh","matter more than","The long-term benefits outweigh the initial cost."],["compound","make a problem worse","Further delays will compound the existing disruption."],["foresee","see in advance","Few passengers could foresee the knock-on effects."]]],
    ["Reporting uncertainty", [["allegedly","as claimed, unproven","Tickets were allegedly resold, though no proof was offered."],["ostensibly","in outward appearance","The change was ostensibly about safety, but money was the real motive."],["inadvertently","by accident","The clerk inadvertently sent the draft to passengers."],["unanimously","with everyone agreeing","The panel voted unanimously, with no one opposing the motion."]]],
    ["Reading a survey", [["outlier","an atypical result","One journey of six hours was an outlier in the data."],["bias","a systematic slant","Asking only car owners introduced bias into the survey."],["scope","extent covered","Rural stations fall outside the scope of the study."],["margin of error","range of uncertainty","The poll gives a three-point margin of error."]]],
    ["Changing a proposal", [["reconcile","make compatible","The planners must reconcile access with conservation."],["override","overrule a decision","Only the board can override the committee’s decision."],["streamline","remove needless steps","One online form would streamline the booking process."],["safeguard","protect from harm","The guarantee will safeguard passengers’ rights."]]],
    ["Testing an argument", [["premise","starting assumption","Her argument rests on the premise that everyone can travel at night."],["inference","reasoned conclusion","The author draws an inference from the two independent records."],["caveat","limiting warning","One caveat is that the survey excluded holiday travel."],["counterexample","case against a rule","A village with a night bus is a counterexample to the claim about all villages."]]],
    ["Rules and exceptions", [["enforce","make a rule apply","Inspectors enforce the existing noise limits."],["exempt","free from a rule","The committee may exempt night staff from the parking charge."],["repeal","end an existing law","Only parliament can repeal the outdated law."],["enact","turn a bill into law","Parliament voted to enact the revised bill."]]],
    ["Influencing behaviour", [["deter","discourage an action","A steep deposit could deter families from booking."],["enable","make an action possible","A ramp would enable wheelchair users to board."],["compel","leave no choice","The court can compel the operator to publish the figures."],["urge","strongly encourage","The pupils urge the council to act before winter."]]],
    ["Following an argument", [["conversely","from the opposite angle","Higher fares discourage travel. Conversely, lower fares can attract passengers."],["nonetheless","in spite of this","The evidence was patchy. Nonetheless, the committee agreed to a trial."],["moreover","adds another point","The route is shorter. Moreover, it passes the school."],["namely","gives the exact detail","One group was missing, namely commuters who work nights."]]],
    ["Reading a stance", [["sceptical","doubts a claim","She remains sceptical because none of the figures can be checked."],["ambivalent","has mixed feelings","He is ambivalent, welcoming the jobs but worrying about the noise."],["indifferent","has no real interest","They seem indifferent and would accept either outcome without concern."],["adamant","refuses to change stance","The engineer is adamant that the gate must stay closed."]]],
    ["Responsibility", [["accountability","duty to answer for acts","The review seeks accountability for decisions that affected passengers."],["transparency","openness about decisions","Publishing every vote would improve transparency."],["oversight","independent supervision","The project now needs oversight from an independent board."],["discretion","freedom to use judgement","The rules give drivers discretion to wait for a late connection."]]],
  ],
};

// Two options only. Each sentence contains the clue which resolves the contrast.
const firstContrasts = [
  ["À table",[
    ["hungry","qui a faim","I am hungry. I want a sandwich.","Hungry exprime la faim. Le sandwich est l’indice."],
    ["thirsty","qui a soif","I am thirsty. I want some water.","Thirsty exprime la soif. L’eau est l’indice."],
  ]],
  ["Deux jours proches",[
    ["Tuesday","mardi","Tuesday is the day after Monday.","Tuesday est le jour qui suit lundi."],
    ["Thursday","jeudi","Thursday is the day before Friday.","Thursday est le jour qui précède vendredi."],
  ]],
  ["Lire l’heure",[
    ["clock","horloge","The clock is on the wall.","On lit l’heure sur une clock fixée au mur."],
    ["watch","montre","I wear my watch on my wrist.","Ici, watch désigne la montre portée au poignet."],
  ]],
];

// Each line focuses on a construction that does useful work in the linked advanced lesson.
// The cue in parentheses also resolves options that could express a different intention.
const teaching_lines_advancedGrammar = (/* unused pure expression or super */ null && ([
  [51,"Comparaison","than|as|fewer|less","The rural route is longer [than] the direct one.|Both trains are equally fast. This one is as fast [as] that one.|There are [fewer] seats than before.|The new engine uses [less] fuel than the old one."],
  [52,"Source et déduction","according to|suggests|confirmed|appears","[According to] the log, the doors opened at six.|The pattern [suggests] a link but cannot prove it.|The operator has [confirmed] the time in writing.|The record [appears] to be incomplete."],
  [53,"Construire un argument","because|despite|therefore|whereas","The trial ended early [because] the grant ran out.|[Despite] the delay, attendance rose.|The only exit was shut. The team [therefore] stayed inside.|Contraste : the first line serves homes, [whereas] the second serves offices."],
  [54,"Concession","although|despite|even if|nevertheless","Concession avérée : [although] it was raining, everyone came.|[Despite] the rain, everyone came.|Condition hypothétique : we will come [even if] the next train is late.|The delay was serious. We arrived on time [nevertheless]."],
  [55,"Politesse","mind|minding|to confirm|confirming","Would you [mind] changing our seats?|Thank you for [minding] the luggage while we checked in.|Would it be possible [to confirm] our booking?|Would you mind [confirming] the revised price?"],
  [56,"Échéance et durée","until|for|by|during","Jusqu’à la fermeture : the desk will remain open [until] six.|Durée totale : the desk stayed open [for] six hours.|Date limite : the form must reach us [by] Friday at the latest.|[During] the meeting, we received two more offers."],
  [57,"Chronologie du récit","had|were|while|before","By the time the doors opened, everyone [had] left.|Two passengers [were] waiting when the bell rang.|Simultanéité : [while] we were waiting, the lights went out.|Antériorité : check the date [before] you sign."],
  [58,"Reformuler une consigne","must|may|unless|including","Obligation : visitors [must] show a valid pass.|Permission : you [may] leave early if you wish.|Do not enter [unless] a guide is present.|All bags, [including] small ones, must be checked."],
  [59,"Question indirecte","whether|where|why|who","Choix oui/non : could you tell me [whether] the lift is working?|Lieu : could you explain [where] we should meet?|Raison : do you know [why] the line was closed?|Personne : can you tell me [who] approved the plan?"],
  [60,"Poser des conditions","provided|unless|despite|therefore","Accord sous condition : we can go [provided] that the fare stays low.|We cannot proceed [unless] the grant is renewed.|[Despite] the cost, the board voted in favour.|No funding remains. The plan is [therefore] on hold."],
  [61,"Limiter la portée","only if|only after|except for|within","Condition nécessaire : the result holds [only if] the sample is representative.|Ordre chronologique : [only after] the third survey did the trend emerge.|The service runs every day [except for] bank holidays.|The conclusion holds [within] the limits of this sample."],
  [62,"Mettre deux récits en regard","whereas|both|neither|according to","Contraste : the witness describes a crowd, [whereas] the log lists six people.|Les deux : [both] witnesses confirm the time.|Aucun des deux : [neither] witness recalls the colour.|[According to] the second witness, the doors were shut."],
  [63,"Changer de registre","were|would|to|being","[Were] you to need assistance, we would be glad to help.|We [would] appreciate a written reply at your convenience.|We regret [to] inform you that your train is cancelled.|We appreciate [being] informed of changes in advance."],
  [64,"Condition mixte","had|would|were|have","If the panel [had] invested last year, the line would be open today.|If the panel had invested, the line [would] be open today.|If the line [were] open now, we could travel today.|The board would [have] saved money last year if it had invested sooner."],
  [65,"Rapporter avec réserve","reportedly|said|to|been","Statut non vérifié : the gate was [reportedly] left open.|The gate is [said] to have been left open.|The gate is thought [to] have closed early.|The notice is believed to have [been] removed overnight."],
  [66,"Nuancer un désaccord","might|must|can't|needn't","Possibilité prudente : you [might] have overlooked one entry.|Déduction certaine : with every exit sealed, the group [must] still be inside.|Impossibilité : that [can't] be yesterday’s photo because the sign was installed today.|Absence d’obligation : you [needn't] agree with the entire proposal."],
  [67,"Négocier sous condition","subject to|in return for|unless|provided","The extension is [subject to] written approval.|Échange : we offer a later deadline [in return for] a smaller fee.|We cannot guarantee seats [unless] everyone books today.|We can guarantee seats [provided] that everyone books today."],
  [68,"Relier des sources","whereas|despite|owing to|therefore","Contraste : one survey counts trips, [whereas] the other counts travellers.|Concession : [despite] their different methods, both studies found a rise.|Cause : the sample was smaller [owing to] the loss of two records.|The units differ. The totals are [therefore] not directly comparable."],
  [69,"Réviser un argument","however|although|consequently|despite","Opposition entre deux phrases : the figure rose. It is, [however], still low.|[Although] the figure rose, it is still low.|Conséquence : the grant ended. Staff numbers [consequently] fell.|[Despite] the increase, the sample remains small."],
  [70,"Rédiger un compromis","provided|subject|unless|despite","We accept the extension [provided] that access remains free.|The extension is [subject] to an annual review.|The offer lapses [unless] both parties sign by noon.|[Despite] the remaining doubts, both parties signed the agreement."],
]));

const teaching_lines_advancedNotes = (/* unused pure expression or super */ null && ([
  ["Than introduit le deuxième terme après un comparatif.","L’égalité prend la forme as + adjectif + as.","Fewer précède un pluriel que l’on peut compter.","Less précède une quantité que l’on ne dénombre pas."],
  ["According to attribue une information à sa source.","Le sujet singulier commande suggests.","Après has, on attend le participe passé confirmed.","Le sujet singulier commande appears, suivi ici de to be."],
  ["Because introduit une proposition de cause.","Despite précède un groupe nominal.","Therefore relie la décision à sa cause.","Whereas met deux propositions en contraste."],
  ["Although introduit une concession portant sur un fait avéré.","Despite est suivi d’un groupe nominal.","Even if introduit une hypothèse qui ne change pas la décision.","Nevertheless marque la concession et peut terminer la phrase."],
  ["Après would you, mind reste à la base.","La préposition for est suivie de la forme en -ing.","Après possible, on emploie to + base verbale.","Après mind, le deuxième verbe prend -ing."],
  ["Until fixe la fin d’une période continue.","For indique combien de temps une situation a duré.","By fixe la date limite pour avoir terminé.","During situe un événement à l’intérieur d’une période."],
  ["Had + participe passé situe une action avant le repère passé.","Were + -ing présente l’action en cours au pluriel.","While relie deux événements qui se déroulent en même temps.","Before indique laquelle des deux actions passe en premier."],
  ["Must exprime une obligation.","May accorde une permission.","Unless introduit la condition qui lève la restriction.","Including précise qui ou quoi est également concerné."],
  ["Whether introduit une question indirecte à réponse oui/non.","Where demande un lieu.","Why demande une raison.","Who demande l’identité de la personne."],
  ["Provided that introduit la condition de l’accord.","Unless signifie « à moins que ».","Despite est suivi d’un groupe nominal.","Therefore annonce une conséquence."],
  ["Only if rend la condition indispensable.","Only after place l’événement après un repère. En tête de phrase, il entraîne ici l’inversion avec did.","Except for signale l’exception.","Within borne la portée de la conclusion."],
  ["Whereas oppose les informations provenant des deux sources.","Both est suivi d’un nom au pluriel.","Neither + nom singulier exclut les deux possibilités.","According to attribue l’information à une source."],
  ["Were you to est une condition formelle avec inversion.","Would atténue la demande ou l’invitation.","Regret to introduit formellement une mauvaise nouvelle.","Being + participe passé est le passif en -ing après appreciate."],
  ["Had + participe passé présente la condition passée de ce résultat présent.","Would marque la conséquence imaginaire actuelle.","Were marque ici une hypothèse contraire à la situation présente.","Would have + participe passé situe le résultat imaginaire dans le passé."],
  ["Reportedly précise que l’information vient de tiers.","Is said to est une construction passive de discours rapporté.","Après is thought ou is understood, l’infinitif est introduit par to.","Have been + participe passé est un infinitif passé à la voix passive."],
  ["Might exprime une possibilité avec prudence.","Must exprime ici une déduction jugée certaine.","Can’t exprime une impossibilité logique.","Needn’t indique que l’action n’est pas obligatoire."],
  ["Subject to subordonne la décision à une approbation.","In return for indique ce qui est offert en échange.","Unless introduit l’exception à la formulation négative.","Provided that précise la condition de l’accord."],
  ["Whereas oppose le contenu des deux propositions.","Despite introduit la concession devant un groupe nominal.","Owing to donne la cause devant un groupe nominal.","Therefore annonce la conclusion logique."],
  ["However marque ici une réserve entre deux phrases.","Although introduit une subordonnée de concession.","Consequently exprime le résultat de la situation précédente.","Despite introduit la concession devant un nom."],
  ["Provided that introduit la condition acceptée.","Subject to introduit une réserve formelle.","Unless présente la condition nécessaire pour éviter l’expiration.","Despite est suivi d’un groupe nominal."],
]));

const teaching_lines_advancedPractice = (/* unused pure expression or super */ null && ([
  "The return journey is cheaper [than] the single fare.|The old bus is just as reliable [as] the new one.|This train makes [fewer] stops than the express.|The change causes [less] disruption than a full closure.",
  "[According to] the guard, every exit was open.|A fresh footprint [suggests] that someone recently passed.|The supervisor has [confirmed] the new arrangements.|The proposed shortcut [appears] to be unsafe.",
  "The station closed [because] the roof was leaking.|[Despite] the repairs, the roof still leaks.|The room was full. They [therefore] booked another.|Opposition : the train has a ramp, [whereas] the coach has steps.",
  "Concession avérée : [although] the report was late, we read it.|[Despite] strong objections, the vote went ahead.|Hypothèse : the shelter will stay open [even if] nobody comes.|It looked impossible. They finished the work [nevertheless].",
  "Would you [mind] speaking a little more slowly?|Thank you for [minding] the desk during my break.|Would it be possible [to confirm] the new platform number?|Would you mind [confirming] the name on the ticket?",
  "Jusqu’au dernier jour : the pass remains valid [until] Sunday.|Durée : she managed the station [for] ten years.|Dernier délai : submit the application [by] noon tomorrow.|[During] our conversation, the line manager called twice.",
  "By the time help arrived, the crowd [had] dispersed.|The guides [were] leading the group when it began to snow.|Pendant que : [while] the guard spoke, I checked the map.|D’abord lire, ensuite répondre : read the note [before] you answer.",
  "Exigence : every driver [must] carry a valid licence.|Autorisation : pupils [may] use the lift if they wish.|The gate stays locked [unless] a member of staff opens it.|Everyone, [including] the team leader, needs a badge.",
  "Oui ou non : did she say [whether] we needed a ticket?|Lieu : please tell us [where] we can store our bikes.|Raison : could you explain [why] the fare has risen?|Personne : do you know [who] signed the agreement?",
  "We will lend the hall [provided] that it is cleaned afterwards.|The club cannot travel [unless] more families volunteer.|[Despite] the long journey, everyone arrived smiling.|Both rooms are in use. We will [therefore] meet outside.",
  "Condition indispensable : we can generalise [only if] rural users are represented.|Chronologie : [only after] comparing the two logs did she find the error.|The survey covered every group [except for] first-time travellers.|The claim is valid [within] the narrow limits of the trial.",
  "Contraste : the log mentions rain, [whereas] the guide recalls snow.|Les deux : [both] reports name the same guard.|Aucun : [neither] report contains the original photograph.|[According to] the diary, the queue stretched across the yard.",
  "[Were] you to prefer another date, we could arrange one.|We [would] welcome the opportunity to discuss your proposal.|We regret [to] announce that the museum must close.|Passengers appreciate [being] consulted before a permanent change.",
  "If they [had] repaired the lift, the platform would be accessible now.|If we had kept the old signs, visitors [would] still be getting lost.|If the spare lift [were] working now, we could open the gallery.|They would [have] lost the grant last year without the extension.",
  "Information attribuée aux médias : prices will [reportedly] rise in June.|The guide is [said] to have warned the team.|The timetable is understood [to] be provisional.|Several tickets are thought to have [been] printed twice.",
  "Possibilité ouverte : the sample [might] exclude some commuters.|Déduction certaine : all other platforms are shut, so this [must] be the right one.|Impossibilité : it [can't] be the original because that was destroyed.|Absence de nécessité : you [needn't] repeat the figures already in the report.",
  "The rate remains [subject to] approval by the chair.|Contrepartie : the group offers help [in return for] a later train.|We cannot book the coach [unless] the deposit is paid.|The coach can be booked [provided] that the deposit is paid.",
  "Opposition : the log records sales, [whereas] the poll records intentions.|Concession : [despite] their disagreement, both witnesses signed the account.|Cause : attendance fell [owing to] a transport strike.|The groups overlap. Their totals must [therefore] be treated with care.",
  "Réserve : the route is quicker. It is, [however], more expensive.|[Although] the trial was short, the records are complete.|Conséquence : two pages were missing. The reviewer [consequently] requested a new copy.|[Despite] its limitations, the survey was worth reading.",
  "We will share the hall [provided] that both groups can book it.|The reduced fare is [subject] to proof of age.|The booking expires [unless] the office receives written confirmation.|[Despite] one final objection, the committee accepted the compromise.",
]));

;// ./curriculum-bank.mjs


const LEVELS = ["A1", "A2", "A2+", "B1", "B1+", "B2", "B2+"];
const MODES = { grammar: "Grammaire", vocab: "Vocabulaire", audio: "Écoute" };

const lessons = (/* unused pure expression or super */ null && ([
  ["am|is|are", "Le sujet commande la forme de be."],
  ["am|is|are", "Le présent continu se construit avec be accordé au sujet, puis le verbe en -ing."],
  ["get|gets|getting|got", "Au présent simple, he et she prennent -s. Après does, le verbe reprend sa base.", "She is [getting] ready now.|We [got] home last night."],
  ["wears|wear|is wearing|are wearing", "Une habitude appelle le présent simple. Une scène en cours appelle be + -ing.", "Right now the twins [are wearing] red hats."],
  ["do|does|is|are", "Avec un verbe lexical, la question commence par do ou does. Avec be, on inverse be et le sujet."],
  ["don't|doesn't|isn't|aren't", "Devant un verbe à la base, emploie don’t ou doesn’t. Devant un attribut, accorde be."],
  ["my|mine|me|I", "My précède un nom, mine le remplace, me est complément et I sujet."],
  ["is|are", "Dans there is / there are, accorde be avec le groupe qui suit."],
  ["some|any|a|an", "Dans ces phrases, any accompagne la négation. Some introduit une quantité indéfinie."],
  ["a|an|the|no article", "À la première mention au singulier, choisis a ou an selon le premier son. The désigne un élément identifié."],
  ["bought|buy|buys|buying", "Bought est le prétérit de buy. Après did ou didn’t, emploie buy.", "Look! Sam is [buying] a ticket.|Every Friday Jo [buys] a paper."],
  ["was|were|rang|ring", "Was ou were précède un verbe en -ing. Did est suivi de la base ring."],
  ["used to|use to|use|used", "Une habitude passée s’écrit used to. Après did ou didn’t, on écrit use to.", "Every day I [use] this key.|Yesterday I [used] this map once."],
  ["am|is|are|to", "Be s’accorde avec le sujet. Going to est suivi de la base verbale."],
  ["can|could|able|to", "Can exprime la capacité présente, could la capacité passée. Be able est suivi de to."],
  ["mustn't|don't have to|doesn't have to|has to", "Mustn’t interdit. Don’t ou doesn’t have to laisse le choix. Has to indique une obligation."],
  ["should|ought|to|rest", "Should précède la base verbale. Ought s’emploie avec to."],
  ["than|as|better|best", "Le comparatif se construit avec than, l’égalité avec as…as. Best est un superlatif."],
  ["much|many|less|fewer", "Much et less vont avec un indénombrable, many et fewer avec un pluriel dénombrable."],
  ["because|so|but|or", "Because donne la cause, so le résultat, but l’opposition et or le choix."],
  ["has|have|written|gone", "Le present perfect associe has ou have au participe passé."],
  ["ever|never|yet|already", "Ever interroge l’expérience, never la nie, yet évoque l’attente et already un fait déjà accompli."],
  ["for|since|ago|until", "For introduit une durée, since un début, ago date un fait passé et until indique une limite.", "Aide : il y a. We left two days [ago].|Aide : jusqu’à. Stay here [until] noon."],
  ["has|have|been|waiting", "Une activité qui se prolonge se construit avec has ou have + been + verbe en -ing."],
  ["how long|how many|how much|how far", "How long vise une durée, how far une distance, how many un nombre et how much un montant."],
  ["saw|have seen|did|has", "Un repère passé terminé appelle le prétérit. So far marque un bilan jusqu’à maintenant."],
  ["I'll|I'm|I've|I'd", "I’ll annonce une décision ou une offre. I’m précède -ing, I’ve un participe passé et I’d peut précéder rather.", "Look! [I'm] checking the board.|[I've] just found the missing ticket.|[I'd] rather wait here."],
  ["going|will|are|is", "Be going to contient une forme de be. Will précède directement la base verbale."],
  ["maybe|might|be|not", "Maybe introduit une proposition. Might est suivi de la base verbale. Place not juste après le modal.", "Négation : The train might [not] stop here."],
  ["too|enough|much|many", "Too précède l’adjectif et enough le suit. Too much et too many distinguent quantité et nombre."],
  ["rains|rain|misses|miss", "Après if, emploie le présent simple. Will est suivi de la base verbale."],
  ["would|had|were|could", "La situation imaginée se construit avec if + prétérit. Would ou could introduit sa conséquence.", "Capacité imaginaire. If I had wings, I [could] fly."],
  ["is|are|was|were", "Dans la voix passive, le sujet et le repère temporel déterminent la forme de be."],
  ["being|been|has|have", "Une action passive en cours prend being. Un bilan passif prend has ou have been."],
  ["told|said|was|were", "Tell prend un destinataire direct, say introduit les propos. Au passé, be s’accorde avec le sujet."],
  ["was|were|if|we wanted", "Une question indirecte garde l’ordre sujet-verbe. If introduit une interrogation oui/non."],
  ["who|which|where|when", "Who reprend une personne, which une chose, where un lieu et when un moment."],
  ["subject|object|place|time", "Le relatif sujet fait l’action, le relatif objet la subit. Where et when repèrent le lieu et le temps.", "Rôle de where : the café where we met. [place]|Rôle de when : the day when we met. [time]"],
  ["reading|to read|read|reads", "Enjoy et finish exigent -ing. Après want, emploie to + base. Après can, emploie la base.", "I want [to read] the timetable.|I can [read] this tiny print.|Every day she [reads] the news."],
  ["to help|helping|help|helped", "Offer et promise prennent to + base, enjoy prend -ing, et can prend la base.", "I enjoy [helping] new passengers.|Can you [help] with this case?|Yesterday she [helped] us twice."],
  ["had|would|seen|taken", "Une condition passée utilise if + had + participe passé. Sa conséquence prend would have."],
  ["had|were|could|listened", "Après wish, le prétérit marque un souhait irréel actuel. Had + participe passé exprime le regret passé."],
  ["be|have|built|building", "Will be + -ing décrit une action en cours. Will have + participe passé décrit son achèvement."],
  ["had|did|have|was", "Had + participe passé situe un fait avant un autre fait passé.", "What [did] she buy yesterday?|I [have] just found my railcard.|At six yesterday I [was] still waiting."],
  ["must have|can't have|might have|should have", "Must have déduit, can’t have exclut, might have envisage et should have formule ici un reproche."],
  ["fixed|fix|fixing|to fix", "Avec have + objet + participe passé, quelqu’un d’autre effectue le travail.", "The mechanic can [fix] my brakes.|Look! Jo is [fixing] the tap.|We hired Jo [to fix] our brakes."],
  ["although|despite|because of|however", "Although introduit une proposition. Despite et because of introduisent un groupe nominal. However relie deux idées."],
  ["waiting|wait|to wait|waited", "Après une préposition, le verbe prend -ing. Après can, emploie la base, après decide, to + base.", "We decided [to wait] by the gate.|You can [wait] here.|Yesterday I [waited] for an hour."],
  ["up|down|off|in", "La particule change le sens du verbe. Vérifie le sens demandé dans l’indice."],
  ["out|up|down|off", "La particule fait partie du verbe : run out of, give up, break down et put off."],
]));

const extras = (/* unused pure expression or super */ null && ([
  [1, "have|has", "Have got s’accorde avec le sujet."],
  [5, "do|does", "Dans ces questions au présent simple, accorde l’auxiliaire avec le sujet."],
  [6, "don't|doesn't", "L’auxiliaire porte la négation. Le verbe principal reste à la base."],
  [8, "there is|there are", "There is annonce un singulier et there are un pluriel.", "[There is] one seat left.|[There are] two trains outside.|[There is] a clock above us.|[There are] six platforms."],
  [9, "some|any", "Distingue la quantité indéfinie et l’absence totale dans ces contextes."],
  [10, "a|an", "Pour une première mention au singulier, écoute le premier son du mot suivant."],
  [19, "much|many", "How much introduit une quantité et how many un nombre d’éléments."],
  [23, "for|since", "For introduit une durée et since le moment où elle commence."],
  [30, "too|enough", "Too marque un excès. Enough indique que le degré ou la quantité suffit."],
  [37, "who|which|where", "Who reprend une personne, which une chose, where un lieu."],
  [47, "although|despite|because of", "Although introduit une proposition, despite une concession et because of une cause."],
  [48, "in|on|at", "Apprends chaque groupe avec sa préposition : interested in, insist on, good at.", "She is interested [in] driving.|He insists [on] paying.|She is good [at] reading maps.|We succeeded [in] finding the station."],
  [44, "past simple|present perfect|past perfect", "Repère la forme verbale : prétérit, have/has + participe passé ou had + participe passé.", "Nom du temps : « We missed the train. » [past simple]|Nom du temps : « We have missed it. » [present perfect]|Nom du temps : « We had missed it. » [past perfect]|Nom du temps : « The train left at six. » [past simple]"],
]));

const fold = value => String(value).normalize("NFKC").replace(/[’‘]/g, "'").trim().toLowerCase();
function parseCourse(value) {
  return /^(?:[1-9]|[1-6]\d|70)$/.test(String(value)) ? Number(value) : null;
}

function parseCard(line, rule, labels, allowed) {
  const match = line.match(/\[([^\]]+)\]/);
  if (!match || line.match(/\[/g).length !== 1 || !allowed(line)) return null;
  const target = labels.find(option => fold(option) === fold(match[1]));
  if (!target) return null;
  const classify = /\s\[[^\]]+\][.!]?$/.test(line) && /^(?:Rôle de|Nom du temps|Quel rôle)/.test(line);
  const prompt = classify ? line.slice(0, match.index).replace(/[ —]+$/, "").trim() : line.replace(match[0], "___");
  const solution = classify ? target : line.replace(match[0], target === "no article" ? "" : match[1]).replace(/ {2,}/g, " ");
  return { prompt, target, solution, why: rule };
}

// Where combining two source drills adds a legitimate reading, the visible cue specifies
// the intended meaning. The cue travels with the train and is also retained in its review.
function withContext(id, card) {
  let cue = "";
  const key = fold(card.target);
  if (id === 3 && ["get","gets"].includes(key)) cue = "Habitude actuelle.";
  if (id === 9 && key === "any") cue = "Quantité nulle.";
  if (id === 9 && key === "some") cue = "Une certaine quantité.";
  if (id === 19 && ["less","fewer"].includes(key)) cue = "Quantité en baisse.";
  if (id === 30 && key === "enough") cue = "Quantité ou degré suffisant.";
  if (id === 31) cue = key.startsWith("rain") ? "Verbe : rain." : "Verbe : miss.";
  if (id === 32 && key === "would") cue = "Conséquence annoncée comme certaine.";
  if (id === 39 && key === "reads") cue = "Habitude actuelle.";
  if (id === 41 && key === "seen") cue = "Verbe : see.";
  if (id === 41 && key === "taken") cue = "Verbe : take.";
  if (id === 44 && key === "have") cue = "Bilan à cet instant.";
  if (id === 44 && key === "had") cue = "Fait déjà accompli à ce moment passé.";
  const why=explanations[id]?.[key] || card.why;
  return {...card,why,prompt:cue ? cue + " " + card.prompt : card.prompt};
}

const agreement={am:"Avec I, la forme de be au présent est am.",is:"Le sujet est à la troisième personne du singulier : be devient is.",are:"Avec you ou un sujet pluriel, be devient are."};
const pastBe={was:"Avec un sujet singulier autre que you, le prétérit de be est was.",were:"Avec you ou un sujet pluriel, le prétérit de be est were."};
const perfect={has:"Le sujet est à la troisième personne du singulier : l’auxiliaire du present perfect est has.",have:"Avec I, you ou un sujet pluriel, l’auxiliaire du present perfect est have."};
const markers={for:"Le groupe qui suit mesure une durée. For répond à « pendant combien de temps ? ».",since:"Le groupe qui suit indique le point de départ. Since signifie « depuis ce moment-là ».",ago:"Ago se place après la durée pour dater un événement passé.",until:"Until indique le moment où l’attente se termine."};
const explanations={
  1:{...agreement,have:"Avec I, you ou un sujet pluriel, la possession se construit avec have got.",has:"À la troisième personne du singulier, la possession se construit avec has got."},
  2:agreement,3:{gets:"Au présent simple, le sujet singulier de troisième personne impose gets.",get:"Avec I ou un sujet pluriel, le présent simple garde la base get.",getting:"Après is, l’action en cours s’exprime par getting.",got:"Last night date une action passée et terminée. Le prétérit de get est got."},
  4:{wear:"L’habitude d’un sujet pluriel s’exprime ici avec wear.",wears:"Pour une habitude, un sujet singulier de troisième personne prend wears.","is wearing":"L’action du sujet singulier est en cours : is wearing.","are wearing":"The twins est pluriel. Right now situe l’action en cours : are wearing."},
  5:{...agreement,do:"Le sujet est you, we ou un pluriel : commence la question au présent par do.",does:"Avec un sujet singulier de troisième personne, la question commence par does."},
  6:{"don't":"Pour nier un verbe lexical avec I ou un sujet pluriel, utilise don’t + base.","doesn't":"Pour nier un verbe lexical à la troisième personne du singulier, utilise doesn’t + base.","isn't":"Le sujet singulier a besoin de is not, contracté en isn’t.","aren't":"Un sujet pluriel appelle are not, contracté en aren’t."},
  7:{my:"Devant le nom de l’objet possédé, emploie my.",mine:"Mine remplace tout le groupe nominal qui désigne ce qui m’appartient.",me:"Ici le pronom est complément du verbe : me.",i:"Le pronom fait l’action du verbe : I."},
  8:{is:"Le groupe qui désigne ce qui existe est singulier ou indénombrable : there is.",are:"Plusieurs objets ou lieux sont annoncés : there are."},
  9:{some:"La phrase affirmative indique une quantité indéfinie : some.",any:"La négation indique une quantité nulle : not … any."},
  10:{a:"Le nom singulier est présenté pour la première fois et commence par un son consonne : a.",an:"La première syllabe prononcée commence par un son voyelle : an.",the:"Le contexte permet d’identifier précisément l’élément : the.","no article":"Dans cette généralisation, le nom s’emploie sans article."},
  11:{bought:"L’achat est situé dans un passé terminé. Le prétérit de buy est bought.",buy:"Did ou didn’t porte déjà la marque du passé. Le verbe reste à la base buy.",buys:"Every Friday exprime une habitude. Avec Jo au singulier, buy prend -s.",buying:"Après is, l’action en cours prend la forme en -ing : buying."},
  12:{...pastBe,rang:"Le coup de cloche est terminé. Le prétérit de ring est rang.",ring:"Après did, le verbe reprend sa base ring."},
  13:{"used to":"Dans une affirmation, used to + base décrit l’ancienne habitude.","use to":"Après did ou didn’t, on écrit use to sans -d.",use:"L’habitude actuelle avec I appelle la base use.",used:"Yesterday et once situent un emploi unique dans le passé : used."},
  14:{...agreement,to:"Entre going et la base du verbe, il faut to."},
  15:{can:"Le contexte demande une capacité au présent : can.",could:"La capacité est située dans l’enfance : could.",able:"Après be et avant to, l’expression de capacité comporte able.",to:"Après able, introduis l’infinitif avec to."},
  16:{"mustn't":"La consigne interdit cette action : mustn’t.","don't have to":"Le choix est libre. Avec you ou we, emploie don’t have to.","doesn't have to":"Pour elle, l’action est facultative : she doesn’t have to.","has to":"Il s’agit d’une obligation et le sujet est singulier : has to."},
  17:{should:"Le conseil se formule ici avec should + base verbale.",ought:"To est déjà écrit. Le conseil prend la forme ought to.",to:"Après ought, il faut to avant le verbe principal.",rest:"Après should, le verbe reste à la base rest."},
  18:{than:"Un comparatif met ici deux éléments en relation avec than.",as:"L’égalité se construit avec as + adjectif + as.",better:"La comparaison est entre deux éléments : good devient better.",best:"On distingue un élément de tout le groupe : the best."},
  19:{much:"Le nom est indénombrable : pour interroger la quantité, utilise how much.",many:"Le nom est au pluriel et ses éléments se comptent : how many.",less:"La quantité indénombrable diminue : less.",fewer:"Le nombre d’éléments dénombrables diminue : fewer."},
  20:{because:"La deuxième proposition explique la cause : because.",so:"La deuxième proposition donne la conséquence : so.",but:"Les deux idées s’opposent : but.",or:"Il y a un choix entre deux possibilités : or."},
  21:{...perfect,written:"Après have ou has, le participe passé de write est written.",gone:"Après have ou has, le participe passé de go est gone."},
  22:{ever:"La question porte sur une expérience au moins une fois dans la vie : ever.",never:"L’expérience n’a eu lieu à aucun moment : never.",yet:"Yet, en fin de phrase, marque ce qui est encore attendu.",already:"L’action a déjà été réalisée : already."},
  23:markers,24:{...perfect,been:"Entre have/has et le verbe en -ing, il faut been.",waiting:"Après have been, l’activité qui se prolonge est en -ing : waiting."},
  25:{"how long":"La réponse donne une durée ou son point de départ : how long.","how far":"La réponse donne une distance : how far.","how many":"La réponse compte plusieurs objets : how many.","how much":"La réponse donne un prix : how much."},
  26:{saw:"Le repère situe la scène dans le passé terminé. Le prétérit de see est saw.","have seen":"So far indique un bilan jusqu’au présent : have seen.",did:"La question date un événement révolu : did + base verbale.",has:"Le bilan concerne le sujet singulier your class : has + participe passé."},
  27:{"i'll":"La décision ou la promesse prend I will, contracté en I’ll.","i'm":"Checking décrit l’action en cours : I am devient I’m.","i've":"Just found est précédé de have : I’ve just found.","i'd":"La préférence se construit avec would rather : I’d rather."},
  28:{is:agreement.is,are:agreement.are,going:"Entre be et to, il manque going pour exprimer le projet ou la prévision.",will:"Cette prévision est suivie d’une base verbale : will."},
  29:{maybe:"Maybe est un adverbe qui porte ici sur toute la proposition.",might:"Il faut un modal entre le sujet et la base verbale : might.",be:"Après may ou might, be garde sa forme de base.",not:"Pour nier la possibilité, place not entre might et le verbe."},
  30:{too:"Le degré est excessif : too précède l’adjectif.",enough:"Le degré ou la quantité suffit. Enough suit l’adjectif ou précède le nom.",much:"Le nom indénombrable demande too much.",many:"Le nom pluriel dénombrable demande too many."},
  32:{would:"La conséquence annoncée de l’hypothèse s’exprime avec would + base.",could:"La capacité imaginée s’exprime ici avec could + base.",had:"Dans la condition irréelle, have se met au prétérit had.",were:"La situation irréelle avec be se construit ici avec were."},
  33:{...pastBe,...agreement},34:{...perfect,being:"Le travail est en cours : be + being + participe passé.",been:"Le bilan passif se forme avec have ou has + been + participe passé."},
  35:{...pastBe,told:"Le destinataire suit directement le verbe : told us ou told me.",said:"Les paroles suivent le verbe sans destinataire direct : said that."},
  36:{...pastBe,if:"La question d’origine attend oui ou non. Dans la question rapportée, emploie if.","we wanted":"Dans la partie rapportée, le sujet précède le verbe : we wanted."},
  37:{who:"L’antécédent est une personne qui fait l’action : who.",which:"L’antécédent est une chose qui fait l’action : which.",where:"La relative précise le lieu où l’action se déroule : where.",when:"La relative précise le moment où l’action se déroule : when."},
  38:{subject:"Le relatif fait l’action de la proposition relative : il en est le sujet.",object:"La relative a déjà un sujet. Le relatif est complément du verbe.",place:"Where situe l’action dans un lieu.",time:"When situe l’action dans le temps."},
  39:{reading:"Après enjoy ou finish, le verbe prend -ing : reading.","to read":"Want se construit avec to + base : to read.",read:"Après can, il faut la base read.",reads:"Le sujet she impose -s au présent simple : reads."},
  40:{"to help":"Après le verbe qui introduit l’offre ou l’intention, emploie to help.",helping:"Enjoy est suivi d’un verbe en -ing : helping.",help:"Après can, help reste à la base.",helped:"Yesterday date l’action terminée : helped."},
  41:{had:"La condition passée prend had + participe passé.",would:"La conséquence irréelle passée prend would have + participe passé.",seen:"Après had, le participe passé de see est seen.",taken:"Après had, le participe passé de take est taken."},
  43:{be:"Le verbe en -ing décrit ce qui sera en cours : will be.",have:"Le participe passé décrit ce qui sera achevé : will have.",built:"Après will have, le participe passé de build est built.",building:"Après will be, l’activité en cours se dit building."},
  44:{had:"L’action était déjà terminée au moment passé de référence : had + participe passé.",did:"La question vise hier et buy est à la base : did.",have:"Le bilan s’arrête au présent et le sujet est I : have.",was:"À six heures hier, l’action était en cours : I was waiting."},
  45:{"must have":"Les indices imposent cette déduction sur le passé : must have.","can't have":"Le contexte rend l’action passée impossible : can’t have.","might have":"L’hypothèse passée reste seulement possible : might have.","should have":"On reproche une action passée qui aurait été préférable : should have."},
  46:{fixed:"L’objet reçoit l’action d’un tiers. Après have + objet, utilise le participe passé fixed.",fix:"Après can, le mécanicien effectue lui-même l’action : fix.",fixing:"Jo effectue l’action en ce moment : is fixing.","to fix":"To fix exprime le but pour lequel Jo a été engagé."},
  47:{although:"La concession introduit une proposition avec sujet et verbe : although.",despite:"La concession est suivie d’un groupe nominal : despite.","because of":"La cause est donnée par un groupe nominal : because of.",however:"However est ici un adverbe reliant deux idées opposées."},
  48:{waiting:"La préposition est suivie d’une forme en -ing : waiting.",wait:"Après can, le verbe reste à la base wait.","to wait":"Decide est suivi de to + base : to wait.",waited:"Yesterday indique un événement terminé : waited.",in:"On dit interested in et succeed in.",on:"Insist se construit avec on.",at:"Pour dire qu’on est doué pour une activité, emploie good at + -ing."},
};

function compileGrammar(drills, courses, allowed) {
  const definitions = lessons.map((line, i) => [i + 1, ...line]).concat(extras);
  const foundation = definitions.map(([courseId, labels, rule, added = ""]) => {
    const targets = labels.split("|").filter(allowed);
    const candidates = drills.filter(([id]) => id === courseId).flatMap(([, , sentences]) => sentences);
    const seen = new Map();
    for (const raw of [...candidates, ...added.split("|")]) {
      const card = parseCard(raw, rule, targets, allowed);
      if (!card) continue;
      // Preserve source cues. Exclude specific contexts where an additional station also fits.
      if (ambiguousLines.some(part => raw.includes(part))) continue;
      const key = fold(card.prompt);
      if (seen.has(key) && seen.get(key).target !== card.target) throw Error("Conflicting prompt: " + card.prompt);
      seen.set(key, withContext(courseId,card));
    }
    const cards = [...seen.values()];
    return { courseId, title: courses[courseId - 1].title, labels: targets.filter(t => cards.some(c => c.target === t)), cards };
  });
  const advanced = advancedGrammar.filter(([id]) => courses.some(course => course.id === id)).map(([courseId, skill, choices, lines]) => {
    const labels = choices.split("|");
    const cards = [...lines.split("|"),...advancedPractice[courseId-51].split("|")].map(line => {
      const card = parseCard(line, "", labels, allowed);
      if (!card) throw Error("Invalid advanced line in course " + courseId);
      return {...card, why:advancedNotes[courseId-51][labels.indexOf(card.target)]};
    });
    return {courseId, title:courses.find(c => c.id === courseId).title, skill, labels, cards};
  });
  return [...foundation, ...advanced];
}

// In a larger station set, these source sentences permit a second ordinary reading.
const ambiguousLines = (/* unused pure expression or super */ null && ([
  "The museum [isn't] open", "The front door [doesn't] open",
  "Look out of the window! Two foxes", "class going to build", "Did you see what I [saw]",
  "Your hands are full", "complète l’expression", "This path [use to]", "you packed too",
  "Do we have [enough] blankets", "There are [some] clean bowls", "Who [has] got my ruler",
  "I'm not tall [enough]", "Both teams [have] finished", "We [make] soup",
]));

// Each timetable is a reviewed set of contrasting lexical domains. A word with another sense
// on an active line is filtered against its English AND French indexes before dispatch.
const timetables = [
  ["FOOD","TRAVEL","CLOTHES","MUSIC"], ["ANIMALS","FAMILY","TIME","CLOTHES"],
  ["NATURE","MUSIC","EDUCATION","BODY PARTS"], ["WEATHER","SPORTS","HOUSE & HOME","FAMILY"],
  ["GARDEN","TIME","MUSIC","FEELINGS"], ["COLOURS","SPORTS","FAMILY","TIME"],
  ["CAMPING","MUSIC","FEELINGS","TIME"], ["SEASIDE","EDUCATION","FAMILY","MUSIC"],
  ["WORKSHOP","WEATHER","FAMILY","TIME"], ["CITY_LIFE","FEELINGS","BODY PARTS","MUSIC"],
  ["TECHNOLOGY","HEALTH & MEDICINE","COOKING","NATURE"], ["SOCIAL_MEDIA","COOKING","SPACE_MISSION","FEELINGS"],
  ["DIPLOMACY","MUSIC","HEALTH & MEDICINE","GARDEN"], ["CRIME & JUSTICE","COOKING","SPACE_MISSION","MUSIC"],
  ["BUSINESS & ECONOMY","WEATHER","MUSIC","HEALTH & MEDICINE"], ["ENVIRONMENT_ISSUES","MUSIC","HEALTH & MEDICINE","WORKSHOP"],
  ["FUTURE_JOBS","WEATHER","SPACE_MISSION","FEELINGS"], ["ART & CULTURE","COOKING","HEALTH & MEDICINE","TIME"],
  ["TRAVEL","HEALTH & MEDICINE","WORKSHOP","FEELINGS"], ["SEASIDE","EDUCATION","COOKING","MUSIC"],
  ["CITY_LIFE","MUSIC","HEALTH & MEDICINE","COOKING"], ["SPORTS","COOKING","CRIME & JUSTICE","SPACE_MISSION"],
];
const themeNames = {
  TRAVEL:"Transports", FOOD:"Aliments", SPORTS:"Sport", NATURE:"Nature", EDUCATION:"École",
  CLOTHES:"Vêtements", "HOUSE & HOME":"Maison", FAMILY:"Famille", "BODY PARTS":"Corps",
  ANIMALS:"Animaux", WEATHER:"Météo", COLOURS:"Couleurs", MUSIC:"Musique", GARDEN:"Jardin",
  SEASIDE:"Littoral", CAMPING:"Camping", TIME:"Temps", WORKSHOP:"Atelier", CITY_LIFE:"Ville",
  FEELINGS:"Émotions", TECHNOLOGY:"Numérique", SOCIAL_MEDIA:"Médias", FUTURE_JOBS:"Travail",
  ENVIRONMENT_ISSUES:"Écologie", SPACE_MISSION:"Espace", "HEALTH & MEDICINE":"Santé",
  "ART & CULTURE":"Arts", COOKING:"Cuisine", DIPLOMACY:"Diplomatie",
  "BUSINESS & ECONOMY":"Économie", "CRIME & JUSTICE":"Justice",
};
const otherSenses = {
  orange:["FOOD"], kiwi:["ANIMALS"], bat:["ANIMALS"], mouse:["TECHNOLOGY"], keyboard:["TECHNOLOGY"],
  conductor:["TRAVEL"], coach:["SPORTS"], bell:["EDUCATION"], "work boots":["CLOTHES"], "work gloves":["CLOTHES"],
  heel:["BODY PARTS"], palm:["NATURE"], "school trip":["TRAVEL"], timetable:["TRAVEL"], order:["COOKING"],
  spring:["TIME"], "springtime":["NATURE"], band:["FAMILY","CLOTHES"], hearing:["HEALTH & MEDICINE"],
  lifeline:["HEALTH & MEDICINE"], cast:["ART & CULTURE"], patient:["FEELINGS"], source:["NATURE","SOCIAL_MEDIA"],
  shortcut:["TRAVEL"], storage:["HOUSE & HOME"], tablet:["HEALTH & MEDICINE"], restoration:["ART & CULTURE"],
  march:["MUSIC"], scale:["MUSIC"], "taxi driver":["FUTURE_JOBS","TRAVEL"], "music lesson":["EDUCATION"],
  "music teacher":["EDUCATION","FUTURE_JOBS"], "music room":["EDUCATION"], file:["TECHNOLOGY"],
  "lead":["MUSIC"], "mask":["HEALTH & MEDICINE"], "eye":["WEATHER"], "tide":["NATURE"], "soil":["NATURE"],
  "suitcase":["CLOTHES"], "uniform":["CLOTHES"], "spring clamp":["TIME"], "pitch":["SPORTS"],
  "crew":["SPACE_MISSION","TRAVEL","FUTURE_JOBS"], "terminal":["TECHNOLOGY","TRAVEL"], "crop":["GARDEN"],
  "pilot":["TRAVEL","SPACE_MISSION"], "jet lag":["HEALTH & MEDICINE"], "health":["HEALTH & MEDICINE"],
  "screening":["HEALTH & MEDICINE"], "dose":["COOKING"], "stitch":["CLOTHES"], "admission":["HEALTH & MEDICINE","EDUCATION"],
  "trade":["FUTURE_JOBS"], "trial":["HEALTH & MEDICINE","SPORTS"], "costume":["CLOTHES"], "perspective":["EDUCATION"],
  "plant":["NATURE"], "glue":["WORKSHOP"], "kidney":["FOOD"], "guilty":["CRIME & JUSTICE"],
  "forecast":["WEATHER"], "shortage":["ENVIRONMENT_ISSUES"], "stamina":["HEALTH & MEDICINE"],
  "microphone":["MUSIC"], "headphones":["MUSIC"], "conductor's baton":["MUSIC"], "singer":["FUTURE_JOBS"],
};

function compileVocabulary(topics, allowed) {
  const everyday = new Set("hungry|thirsty|tired|sunny|windy|cloudy|january|february|march|april|may|june|july|august|september|october|november|december|big brother|little sister|basketball".split("|"));
  const later = new Map([
    [2, "bat|racket|whistle|glue|folder|chalk|paintbrush|thumb|deer|teacup|jug|teapot|tray|lid|drawer|lightning|raindrop|snowflake|band|stage|flute|worm|soil|bathing suit|spade|rope|torch|sleeping mat|bootlace|apricot|lettuce|corn|heel|wood glue|paint pot|paint roller|safety glasses|work gloves|metal|wooden board|work boots"],
    [3, "ancestor|eyelash|knuckle|spine|shin|nostril|skull|newt|magpie|badger|moth|hare|earmuffs|waistcoat|cymbal|tambourine|greenhouse|hedge|thorn|seed packet|garden fork|rock pool|seashore|tent peg|mess tin|pliers|drill bit|wire|wood shavings|tool belt|masking tape"],
    [4, "hook screw|ear defenders|paint thinner|groundsheet|mulch|sapling|seedling|kelp|chisel|washer|clamp"],
  ].flatMap(([level, words]) => words.split("|").map(word => [word, level])));
  const entries = topics.flatMap(([theme, originalLevel, rows], sourceGroup) => rows.filter(pair => pair.every(allowed))
    .map(([word, fr]) => ({theme,level:everyday.has(fold(word)) ? 1 : Math.max(originalLevel,later.get(fold(word)) || 0),word,fr,sourceGroup})));
  const membership = new Map();
  for (const {theme,word,fr} of entries) {
    for (const key of ["en:" + fold(word), "fr:" + fold(fr)]) {
      if (!membership.has(key)) membership.set(key, new Set());
      membership.get(key).add(theme);
    }
  }
  return entries.map(row => ({...row, senses:[...new Set([...membership.get("en:" + fold(row.word)),
    ...membership.get("fr:" + fold(row.fr)), ...(otherSenses[fold(row.word)] || [])])]}));
}

function wordFilter(file) {
  const normalize = value => fold(value).replace(/[^\p{L}\p{N}']+/gu, " ").trim();
  const terms = file.split(/\r?\n/).map(s => normalize(s.replace(/#.*/, ""))).filter(Boolean);
  return text => {
    const words = " " + normalize(text) + " ";
    return !terms.some(term => words.includes(" " + term + " "));
  };
}

function randomFrom(seed) {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}
function shuffled(items, random) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const cache = new WeakMap();
function indexVocabulary(bank, level) {
  if (!cache.has(bank)) cache.set(bank, new Map());
  const levels = cache.get(bank);
  if (!levels.has(level)) {
    const groups = new Map();
    for (const entry of bank.vocabulary) {
      if (entry.level !== level) continue;
      if (!groups.has(entry.theme)) groups.set(entry.theme, []);
      groups.get(entry.theme).push(entry);
    }
    levels.set(level, groups);
  }
  return levels.get(level);
}

function listeningHistory(openings = []) {
  return {openings:Array.isArray(openings) ? openings.filter(x=>typeof x==="string").slice(-50) : [],
    played:[], groups:[], targets:new Map(), heard:new Map(), serial:0};
}

function chooseTheme(themes, used, random) {
  let choices=themes.filter(theme=>!used.includes(theme));
  if (!choices.length) {
    const last=used.at(-1);
    used.length=0;
    choices=themes.filter(theme=>theme!==last);
  }
  const theme=shuffled(choices.length ? choices : themes,random)[0];
  used.push(theme);
  return theme;
}

function remember(order, value) {
  const i=order.indexOf(value);
  if (i>=0) order.splice(i,1);
  order.push(value);
}

function listeningWave(bank,level,width,random,waveIndex,history) {
  const eligible=bank.audio.groups.filter(g=>level>=g.min && level<=g.max);
  const themes=[...new Set(eligible.map(g=>g.theme))];
  const topic=chooseTheme(themes,waveIndex===0 ? history.openings : history.played,random);
  if (waveIndex===0) history.played.push(topic);
  const groups=shuffled(eligible.filter(g=>g.theme===topic),random);
  groups.sort((a,b)=>history.groups.indexOf(a.id)-history.groups.indexOf(b.id));
  const group=groups[0];
  remember(history.groups,group.id);
  const used=history.targets.get(group.id) || [];
  const options=shuffled(group.targets,random).sort((a,b)=>used.indexOf(a)-used.indexOf(b));
  if (group.id==="platform-numbers") {
    // Keep an occasional teen/tens contrast while rotating the actual numbers.
    const value=Number(options[0]);
    const pair=String(value<20 ? (value-10)*10 : value/10+10);
    options.splice(options.indexOf(pair),1);
    options.splice(1,0,pair);
  }
  const keys=options.slice(0,width);
  for (const key of keys) remember(used,key);
  history.targets.set(group.id,used);
  const stations=shuffled(keys,random).map(key=>({key,label:key}));
  const cards=bank.audio.clips.filter(c=>c.group===group.id && keys.includes(c.target))
    .map(c=>({prompt:c.transcript, transcript:c.transcript, target:c.target, clip:c.id, spoken:c.text,
      ipa:c.ipa, duration:c.duration, solution:c.text, why:c.why}));
  return {stations,cards,instruction:group.title,lesson:null,task:"audio",topic,groupId:group.id};
}

function listeningDeck(round, history, random, limit=round.cards.length) {
  const bags=round.stations.map(station=>shuffled(round.cards.filter(c=>c.target===station.key),random)
    .sort((a,b)=>(history.heard.get(b.clip)||0)-(history.heard.get(a.clip)||0)));
  const deck=[];
  while (deck.length<limit && bags.some(bag=>bag.length)) {
    for (const bag of shuffled(bags,random)) if (bag.length && deck.length<limit) deck.push(bag.pop());
  }
  // Balance the destinations over the wave without giving away the next train's answer.
  return shuffled(deck,random);
}

function makeWave(bank, mode, level, courseId, width, random, waveIndex = 0, previous = null, history = null) {
  if (mode==="audio") return listeningWave(bank,level,width,random,waveIndex,history || listeningHistory());
  const pick = rows => rows[Math.floor(random() * rows.length)];
  let stations, cards, instruction, lesson = null, topic = "", task = mode;
  if (mode === "grammar") {
    const pool = bank.grammar.filter(g => courseId ? g.courseId === courseId :
      bank.courses[g.courseId-1].chapter === level);
    const wide = pool.filter(g => g.labels.length >= width);
    const available = wide.length ? wide : pool;
    const fresh = !courseId && previous?.lesson ? available.filter(g=>g.courseId!==previous.lesson.id) : available;
    const group = !courseId && level === 1 && waveIndex === 0 ? pool[0] : pick(fresh.length ? fresh : available);
    stations = shuffled(group.labels, random).slice(0,width).map(key => ({key,label:key === "no article" ? "Sans article" : key}));
    cards = group.cards.filter(c => stations.some(s => s.key === c.target));
    lesson = bank.courses[group.courseId-1];
    instruction = group.courseId === 38 || group.labels.includes("past perfect") ? "Identifie la forme ou le rôle." : "Quelle forme complète la phrase ?";
    topic = group.skill || lesson.title;
  } else if (mode === "vocab") {
    const gentlePair=level===1 && waveIndex===1;
    if (gentlePair || level >= 6 || waveIndex % 4 === 0) {
      task = "meaning";
      const sets = gentlePair ? firstContrasts : meaningSets[level];
      const [name, rows] = pick(sets.filter(([name])=>name!==previous?.topic));
      topic = name;
      const chosen = shuffled(rows,random).slice(0,width);
      stations = chosen.map(([key,label]) => ({key,label}));
      cards = chosen.map(([word, gloss, context, correction]) => ({
        prompt:word, context, target:word, hint:name, solution:word+" · "+gloss,
        why:correction || "Dans « "+context+" », "+word+" signifie « "+gloss+" ».", senses:[word],
      }));
      instruction = level>=6 ? "Quelle paraphrase a le même sens ?" : "Que veut dire le mot en gras ?";
    } else if (waveIndex % 4 === 2) {
      task = "sort";
      const groups = indexVocabulary(bank, level);
      const routes = timetables.map(row => row.filter(t => groups.has(t))).filter(row => row.length >= width);
      const themes = shuffled(pick(routes),random).slice(0,width);
      stations = themes.map(key => ({key,label:themeNames[key]}));
      cards = themes.flatMap(key => groups.get(key).filter(c => c.senses.filter(s => themes.includes(s)).length === 1)
        .map(c => ({prompt:c.word, target:key, hint:c.fr, solution:c.word + " · " + c.fr,
          why:"« " + c.fr + " » appartient ici au thème " + themeNames[key] + ".", senses:c.senses})));
      instruction = "À quelle famille appartient ce mot ?";
    } else {
      task = "translate";
      const groups = indexVocabulary(bank,level);
      const families = [...groups.values()].flatMap(rows => {
        const bySource = new Map();
        for (const row of rows) {
          if (!bySource.has(row.sourceGroup)) bySource.set(row.sourceGroup,[]);
          const family=bySource.get(row.sourceGroup);
          if (!family.some(r=>fold(r.fr)===fold(row.fr) || fold(r.word)===fold(row.word))) family.push(row);
        }
        return [...bySource.values()].filter(f => f.length >= width);
      });
      const terms = shuffled(pick(families),random).slice(0,width);
      topic = themeNames[terms[0].theme];
      stations = terms.map(({word,fr}) => ({key:word,label:fr}));
      cards = terms.map(({word,fr}) => ({prompt:word,target:word,solution:word+" · "+fr,
        hint:topic,why:"Dans le thème « "+topic+" », "+word+" signifie « "+fr+" ».",senses:[word]}));
      instruction = "Quelle est la traduction de ce mot ?";
    }
  }
  return {stations,cards,instruction,lesson,task,topic};
}

;// ./tracks.mjs
// A train commits to a branch as its front wheels pass the switch. Later changes
// affect only following trains. The topology is independent of viewport and motion.
function network(count) {
  if (count === 2) return [["p0","p1"]];
  if (count === 3) return [["p0","s1"],["p1","p2"]];
  if (count === 4) return [["s1","s2"],["p0","p1"],["p2","p3"]];
  throw RangeError("A network needs two to four platforms");
}

function drawPlan(width, height, count, vertical = width < 650 || width < height * 1.15) {
  const branches = network(count);
  const cross = (i) => (i + 0.5) / count;
  const platformSpace = Math.min(224,Math.max(145,width*.17));
  const point = (lane, depth) => vertical
    ? {x: 6 + lane * (width - 12), y: 25 + depth * (height - 53)}
    : {x: 43 + depth * (width - platformSpace - 46), y: 5 + lane * (height - 10)};
  const nodes = { entry: point(0.5, 0), s0: point(0.5, count === 2 ? 0.45 : 0.34) };
  if (count === 3) nodes.s1 = point((cross(1) + cross(2)) / 2, 0.66);
  if (count === 4) { nodes.s1 = point(0.25, 0.66); nodes.s2 = point(0.75, 0.66); }
  for (let i=0;i<count;i++) nodes["p"+i] = point(cross(i), 0.96);
  const edges = [["entry","s0"]];
  branches.forEach((targets,i) => targets.forEach(to => edges.push(["s"+i,to])));
  const curves = new Map(edges.map(([from,to]) => {
    const a=nodes[from], d=nodes[to];
    const b=vertical ? {x:a.x,y:a.y+(d.y-a.y)*0.46} : {x:a.x+(d.x-a.x)*0.46,y:a.y};
    const c=vertical ? {x:d.x,y:a.y+(d.y-a.y)*0.57} : {x:a.x+(d.x-a.x)*0.57,y:d.y};
    return [from+"-"+to,[a,b,c,d]];
  }));
  return {width,height,count,vertical,nodes,edges,curves};
}

function onTrack(plan, from, to, t) {
  const [a,b,c,d] = plan.curves.get(from+"-"+to);
  const u = 1-t;
  return {
    x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,
    y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y,
    angle:Math.atan2(u*u*(b.y-a.y)+2*u*t*(c.y-b.y)+t*t*(d.y-c.y),u*u*(b.x-a.x)+2*u*t*(c.x-b.x)+t*t*(d.x-c.x)),
  };
}

;// ./engine.mjs




const STEP = 1 / 60;
const widths = [2,2,3,3,3,4,4];
const trafficThresholds = [[4,15,32],[3,13,28],[3,11,25],[2,10,22],[2,9,20],[2,8,18],[2,7,16]];
const MAX_ERRORS=3;

function trafficFor(level,arrivals) {
  const pressure=arrivals/(arrivals+22);
  const capacity=1+trafficThresholds[level-1].filter(n=>arrivals>=n).length;
  return {capacity,pace:1+(level-1)*0.024+0.8*pressure,
    gap:Math.max(1.48,6.35-(level-1)*0.19-5.48*pressure)};
}

function newRun(bank, options, seed) {
  const {mode} = options;
  const level = Number(options.level);
  if (!["grammar","vocab","audio"].includes(mode) || !LEVELS[level-1]) throw RangeError("Invalid service");
  const s = {bank,mode,level,course:mode === "grammar" ? parseCourse(options.course) : null,
    random:randomFrom(seed), elapsed:0,ticks:0,lives:MAX_ERRORS,score:0,streak:0,bestStreak:0,correct:0,total:0,wave:0,serial:0,
    feverUntil:0,errors:[],trains:[],events:[],ended:false,points:[],lastArrival:null,
    traffic:trafficFor(level,0),listening:mode==="audio"?listeningHistory(options.openings):null,
    signal:(heroById[options.hero] || heroById.maya).signal,signalUntil:0,signalReadyAt:0,signalUses:0};
  nextWave(s);
  return s;
}

function nextWave(s) {
  s.wave++;
  const growth = Number(s.total>=trafficThresholds[s.level-1][1]) + Number(s.total>=trafficThresholds[s.level-1][2]);
  const width = Math.min(s.level===1 ? 3 : 4,widths[s.level-1]+growth);
  s.round = makeWave(s.bank,s.mode,s.level,s.course,width,s.random,s.wave-1,s.round,s.listening);
  s.routes = network(s.round.stations.length);
  s.points = s.routes.map(() => s.random()<0.5 ? 0 : 1);
  s.switchedAt = s.routes.map(() => -100);
  s.deck = [];
  s.cardHistory = new Map();
  s.spawned = 0;
  s.waveSize = s.level===1 && s.wave===1 ? 4 : Math.min(12,6 + s.wave-1);
  if (s.listening) {
    const limit=s.wave===1 && s.level<=2 ? 3 : 2*s.round.stations.length;
    s.deck=listeningDeck(s.round,s.listening,s.random,limit);
    s.waveSize=s.deck.length;
  }
  s.nextTrain = 0.35;
  s.events.push({type:"wave"});
}

function nextCard(s) {
  if (s.listening) {
    const card=s.deck.shift();
    s.listening.heard.set(card.clip,++s.listening.serial);
    return card;
  }
  // Balanced small decks allow successive trains with the same destination.
  if (!s.deck.length) s.deck = shuffled([...s.round.stations,...s.round.stations],s.random);
  const station = s.deck.pop();
  let bag = s.cardHistory.get(station.key) || [];
  if (!bag.length) bag = shuffled(s.round.cards.filter(c => c.target === station.key),s.random);
  const card = bag.pop();
  s.cardHistory.set(station.key,bag);
  return card;
}

function spawnTrain(s) {
  const card = nextCard(s);
  const entrySeconds=Math.max(5.75/s.traffic.pace,(card.duration || 0)+(s.level<=2 ? 2 : 1.65));
  const train = {id:++s.serial,card,from:"entry",to:"s0",progress:0,born:s.elapsed,boosted:false,
    entrySeconds,swift:true,royal:s.serial % 6 === 0, target:s.round.stations.findIndex(st => st.key === card.target)};
  s.trains.push(train);
  s.spawned++;
  s.nextTrain = Math.max(s.traffic.gap,(card.duration || 0)+0.75);
  s.events.push({type:"spawn",train});
}

function togglePoint(s, index) {
  if (s.ended || !Number.isInteger(index) || index < 0 || index >= s.points.length) return false;
  s.points[index] = 1-s.points[index];
  s.switchedAt[index] = s.elapsed;
  return true;
}

function canBoost(train) {
  return train && !train.boosted && train.to === "p"+train.target;
}
function predictedPlatform(s, train) {
  let node=train.to;
  while (node.startsWith("s")) {
    const point=Number(node.slice(1));
    node=s.routes[point][s.points[point]];
  }
  return Number(node.slice(1));
}
function signalReady(s) {
  return !s.ended && s.trains.length>0 && s.elapsed>=s.signalUntil && s.correct>=s.signalReadyAt &&
    (s.signal!=="hold" || s.spawned<s.waveSize);
}
function useSignal(s) {
  if (!signalReady(s)) return false;
  s.signalUntil=s.elapsed+(s.signal==="brake"?4:5);
  s.signalReadyAt=s.correct+3;
  s.signalUses++;
  return true;
}
function boostTrain(s, id) {
  const t = s.trains.find(train => train.id === id);
  if (s.ended || !canBoost(t)) return false;
  t.boosted = true;
  return true;
}
function multiplier(streak) { return Math.min(4,1+Math.floor(streak/3)); }

function arrival(s,t) {
  const station = Number(t.to.slice(1));
  const ok = station === t.target;
  s.total++;
  s.traffic=trafficFor(s.level,s.total);
  let gain=0;
  if (ok) {
    s.correct++;
    s.streak++;
    s.bestStreak = Math.max(s.bestStreak,s.streak);
    if (s.streak%5 === 0) s.feverUntil = s.elapsed+11;
    gain = (100 + (t.swift ? 20 : 0) + (t.boosted ? 45 : 0)) * multiplier(s.streak)
      * (t.royal ? 2 : 1) * (s.feverUntil > s.elapsed ? 2 : 1);
    s.score += gain;
  } else {
    s.streak=0; s.feverUntil=0;
    s.lives--;
    s.errors.push({id:t.id,prompt:t.card.spoken || t.card.prompt,solution:t.card.solution,why:t.card.why,
      wrong:s.round.stations[station].label,right:s.round.stations[t.target].label,course:s.round.lesson?.id || null});
  }
  s.lastArrival = {type:"arrival",id:t.id,at:s.elapsed,station,ok,gain,royal:t.royal,boosted:t.boosted,
    right:s.round.stations[t.target].label,expectedStation:t.target,why:t.card.why,solution:t.card.solution,lesson:s.round.lesson};
  s.events.push(s.lastArrival);
  if (s.lives===0) endRun(s,"errors");
}

function endRun(s,reason="manual") {
  if (s.ended) return;
  s.ended=true;s.endReason=reason;
  s.events.push({type:"finish"});
}
function stepRun(s) {
  if (s.ended) return;
  s.elapsed=++s.ticks*STEP;
  if (!s.trains.length && s.spawned===s.waveSize) nextWave(s);
  const activeSignal=s.signalUntil>s.elapsed ? s.signal : null;
  if (activeSignal!=="hold") s.nextTrain-=STEP;
  if (activeSignal!=="hold" && s.nextTrain<=0 && s.spawned<s.waveSize && s.trains.length<s.traffic.capacity) spawnTrain(s);
  // Walk the dispatch order so simultaneous arrivals retain their actual train numbers.
  for (const t of s.trains) {
    const duration = t.from==="entry" ? t.entrySeconds : (t.to.startsWith("s") ? 3.35 : 4.2)/s.traffic.pace;
    const movement=activeSignal==="brake" ? 0.42 : 1;
    t.progress += STEP*(t.boosted ? 3.9 : 1)*movement/duration;
    if (t.progress<1) continue;
    if (t.to.startsWith("s")) {
      const n = Number(t.to.slice(1));
      t.swift = t.swift && s.elapsed-s.switchedAt[n] >= 0.65;
      t.from=t.to; t.to=s.routes[n][s.points[n]]; t.progress=0;
    } else {
      t.arrived=true;
      arrival(s,t);
      if (s.ended) break;
    }
  }
  if (s.trains.some(t=>t.arrived)) s.trains=s.trains.filter(t=>!t.arrived);
}

;// ./renderer.mjs



const inks = {
  light:{border:"#4a5363",bed:"#776655",steel:"#354857",glint:"#faf4df",active:"#ffcf53",sleeper:"#554237"},
  dark:{border:"#9baabd",bed:"#525363",steel:"#1a2e47",glint:"#e0dccc",active:"#ffd35f",sleeper:"#202738"},
};
function curve(ctx, points) {
  const [a,b,c,d]=points;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(b.x,b.y,c.x,c.y,d.x,d.y);
}
function track(ctx,points,color,width) {
  curve(ctx,points);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function polygon(ctx,points,fill,stroke) {
  ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();
  ctx.fillStyle=fill;ctx.fill();if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
}
function arrow(ctx,position,hot) {
  ctx.save();ctx.translate(position.x,position.y);ctx.rotate(position.angle);ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(-4,-3.6);ctx.lineTo(1.5,0);ctx.lineTo(-4,3.6);
  ctx.strokeStyle=hot?"#704923":"#263751";ctx.lineWidth=2.1;ctx.stroke();ctx.restore();
}
function sleepers(ctx,plan,from,to,p) {
  const a=plan.nodes[from],d=plan.nodes[to],n=Math.max(2,Math.ceil(Math.hypot(a.x-d.x,a.y-d.y)/10));
  ctx.strokeStyle=p.sleeper;ctx.lineWidth=2.2;
  for(let k=1;k<n;k++){
    const {x,y,angle}=onTrack(plan,from,to,k/n),dx=-Math.sin(angle)*7.5,dy=Math.cos(angle)*7.5;
    ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+dx,y+dy);ctx.stroke();
  }
}
function tunnel(ctx,plan,p) {
  const {x,y}=plan.nodes.entry;ctx.save();ctx.translate(x,y);
  if (!plan.vertical) ctx.rotate(-Math.PI/2);
  ctx.fillStyle=p.sleeper;ctx.strokeStyle=p.border;ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-22,5);ctx.lineTo(-22,-7);ctx.quadraticCurveTo(0,-29,22,-7);ctx.lineTo(22,5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#14252a";ctx.beginPath();ctx.arc(0,3,14,Math.PI,0);ctx.lineTo(14,6);ctx.lineTo(-14,6);ctx.fill();
  for(const a of [-1,1]){ctx.fillStyle="#ffd88a";ctx.fillRect(a*18-1,-5,3,5);}
  ctx.restore();
}

function stationBuilding(ctx,plan,i,p) {
  const {x,y}=plan.nodes["p"+i];const mobile=plan.vertical;
  const w=Math.min(mobile ? (plan.width/plan.count)*.71 : 58,62), h=mobile?13:18;
  ctx.save();ctx.translate(x+(mobile?0:32),y-(mobile?0:17));
  const wall="#dac9ab",trim="#655e4c",top=["#42716b","#755e54","#596b77","#817147"][i];
  polygon(ctx,[[-w*.53,0],[w*.45,-3],[w*.56,1],[-w*.43,5]],p.bed,trim);
  polygon(ctx,[[-w*.44,0],[-w*.44,-h],[w*.39,-h-2],[w*.39,-2]],wall,trim);
  for(let k=0;k<4;k++){
    const wx=-w*.35+k*w*.18;
    ctx.fillStyle="#394b4b";ctx.fillRect(wx,-h+3,w*.095,h-4);
    ctx.fillStyle="#f8d68e";ctx.fillRect(wx+1,-h+4,2,4);
  }
  polygon(ctx,[[-w*.52,-h+1],[-w*.34,-h-9],[w*.30,-h-11],[w*.47,-h-2]],top,"#394a45");
  ctx.strokeStyle="#dcc692";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-w*.5,-h+1);ctx.lineTo(w*.47,-h-2);ctx.stroke();
  ctx.fillStyle="#e9ddbd";ctx.strokeStyle="#514b3d";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(0,-h-9,4,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-h-12);ctx.lineTo(0,-h-9);ctx.lineTo(2,-h-8);ctx.stroke();ctx.restore();
}

function locomotive(ctx,pos,t,scale,now,prefs) {
  ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.angle);ctx.scale(scale,scale);
  const gold=t.royal;
  if(!prefs.reduced){
    for(let i=0;i<3;i++){
      const age=((now*.85+i/3)%1);
      ctx.fillStyle="rgba(251,241,211,"+(.48*(1-age))+")";
      ctx.beginPath();ctx.ellipse(10-age*32,-3-age*10,2+age*3.2,2+age*2.7,0,0,7);ctx.fill();
    }
  }
  ctx.lineWidth=1.6;ctx.strokeStyle="#152c30";ctx.lineJoin="round";
  ctx.fillStyle="rgba(21,32,31,.32)";ctx.beginPath();ctx.ellipse(-6,4,33,9,0,0,2*Math.PI);ctx.fill();
  ctx.fillStyle="#294042";ctx.fillRect(-28,-1,12,3);
  ctx.fillStyle=gold?"#c38f38":"#84493f";ctx.beginPath();ctx.roundRect(-41,-6,19,12,2);ctx.fill();ctx.stroke();
  ctx.fillStyle="#e1c995";ctx.fillRect(-39,-5,15,2);
  for(let j=0;j<3;j++){ctx.fillStyle="#21383b";ctx.fillRect(-38+j*5,-1,3,5);ctx.fillStyle="#a4c4ae";ctx.fillRect(-38+j*5,0,2,2);}
  for(const x of [-13,-3,10]){
    for(const y of [-7,6]){ctx.fillStyle="#27383b";ctx.beginPath();ctx.ellipse(x,y,4.2,2.7,0,0,7);ctx.fill();ctx.fillStyle="#d0aa60";ctx.fillRect(x-1,y-1,2,2);}
  }
  ctx.fillStyle=gold?"#e1ac3b":prefs.livery;
  ctx.beginPath();ctx.roundRect(-20,-7.5,38,15,4);ctx.fill();ctx.stroke();
  ctx.fillStyle=gold?"#fbe08d":prefs.trim;ctx.fillRect(-18,-6,32,3);
  ctx.fillStyle="#1b363a";ctx.fillRect(-17,-5,10,10);
  ctx.fillStyle="#b4d7c8";ctx.fillRect(-15,-4,4,3);
  ctx.fillStyle="#b99b62";ctx.fillRect(-6,-7,2,14);ctx.fillRect(6,-6,2,12);
  ctx.fillStyle="#986d38";ctx.beginPath();ctx.ellipse(1,0,3.8,3,0,0,7);ctx.fill();
  ctx.fillStyle="#ded199";ctx.fillRect(0,-2,2,1.5);
  ctx.fillStyle="#1d3639";ctx.beginPath();ctx.ellipse(11,0,4,4.5,0,0,7);ctx.fill();
  ctx.strokeStyle="#b39766";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="#fff0ae";ctx.fillRect(17,-2,3,4);
  if (t.boosted) {ctx.strokeStyle="#f1c45f";ctx.lineWidth=1.8;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-22,-5+5*i);ctx.lineTo(-29-i*3,-5+5*i);ctx.stroke();}}
  ctx.restore();
}

class DispatchMap {
  constructor(stage, actions) {
    this.stage=stage;this.actions=actions;this.canvas=stage.querySelector("canvas");
    this.context=this.canvas.getContext("2d");this.overlay=stage.querySelector(".map-items");
    this.trainNodes=new Map();this.stationNodes=[];this.pointNodes=[];this.lastKey="";
    this.positions=[];
    this.pressTrain=e=>{
      const bounds=this.canvas.getBoundingClientRect();
      const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
      const nearby=this.positions.map(item=>({...item,distance:Math.hypot(x-item.x,y-item.y)}))
        .filter(item=>item.distance<=27).sort((a,b)=>a.distance-b.distance)[0];
      if(nearby)this.actions.body(nearby.train);
    };
    this.canvas.addEventListener("pointerdown",this.pressTrain);
    this.resize=new ResizeObserver(()=>{this.lastKey="";});this.resize.observe(stage);
  }
  destroy() {this.resize.disconnect();this.canvas.removeEventListener("pointerdown",this.pressTrain);}
  makeBoard(s) {
    const {clientWidth:w,clientHeight:h}=this.stage;
    if (!w || !h) return;
    const dark=document.documentElement.dataset.theme==="dark";
    const dpr=Math.min(3,window.devicePixelRatio || 1);
    const vertical=matchMedia("(max-width:500px),(orientation:portrait)").matches;
    const key=[w,h,s.wave,s.round.stations.length,dark,dpr,vertical].join("-");
    if (key===this.lastKey) return;
    this.lastKey=key;this.plan=drawPlan(w,h,s.round.stations.length,vertical);
    this.stage.style.setProperty("--dock-width",Math.min(212,Math.max(131,w*.17-10))+"px");
    const plan=this.plan,p=inks[dark?"dark":"light"];
    this.palette=p;this.scale=dpr;
    this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
    this.base=document.createElement("canvas");this.base.width=this.canvas.width;this.base.height=this.canvas.height;
    const base=this.base.getContext("2d");base.scale(dpr,dpr);base.lineCap="round";
    for(const [from,to] of plan.edges){
      const shape=plan.curves.get(from+"-"+to);
      track(base,shape,"rgba(16,28,39,.32)",24);
      track(base,shape,dark?"#3e4c59":"#eadcbd",20);
      sleepers(base,plan,from,to,p);
      track(base,shape,p.steel,11);track(base,shape,p.glint,8);track(base,shape,p.bed,5.3);
    }
    for(let i=0;i<plan.count;i++)stationBuilding(base,plan,i,p);
    tunnel(base,plan,p);
    this.overlay.replaceChildren();this.trainNodes.clear();
    this.stage.dataset.vertical=String(plan.vertical);
    this.pointNodes=s.routes.map((_,i)=>{
      const b=document.createElement("button");b.type="button";b.className="point";b.dataset.point=i;
      const node=plan.nodes["s"+i];b.style.left=node.x+"px";b.style.top=node.y+"px";
      b.innerHTML='<span class="lever"><i></i><b>'+(i+1)+'</b></span>';b.onclick=()=>this.actions.toggle(i);
      this.overlay.append(b);return b;
    });
    const legend=this.stage.parentElement.querySelector(".destinations");
    // Reserve fixed space in CSS for the narrow layout. Resizing the map must not
    // change the condition which decides whether that space is visible.
    legend.replaceChildren();
    this.stationNodes=s.round.stations.map((station,i)=>{
      const letter=String.fromCharCode(65+i);
      const el=document.createElement("div");el.className="platform";el.dataset.platform=i;el.dataset.key=station.key;
      const node=plan.nodes["p"+i];el.style.left=node.x+"px";el.style.top=node.y+"px";
      const code=document.createElement("span");code.className="port-code";code.textContent=letter;
      code.setAttribute("aria-label","Quai "+letter);
      const label=document.createElement("strong");label.textContent=station.label;el.append(code,label);
      const tile=document.createElement("div");tile.className="destination";tile.dataset.dock=i;
      tile.append(code.cloneNode(true),label.cloneNode(true));legend.append(tile);
      this.overlay.append(el);return el;
    });
  }
  paint(s,prefs) {
    this.makeBoard(s);const plan=this.plan;if (!plan) return;
    const ctx=this.context;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(this.base,0,0);
    ctx.setTransform(this.scale,0,0,this.scale,0,0);
    const hot=s.feverUntil>s.elapsed;
    for (let i=0;i<s.points.length;i++){
      const side=s.points[i],next=s.routes[i][side],curvePoints=plan.curves.get("s"+i+"-"+next);
      track(ctx,curvePoints,"#493c32",8);
      track(ctx,curvePoints,hot?"#fff0a0":this.palette.active,5.4);
      for(const at of [.3,.64])arrow(ctx,onTrack(plan,"s"+i,next,at),hot);
      const b=this.pointNodes[i];if (b.dataset.side!==String(side)){
        b.dataset.side=side;b.setAttribute("aria-pressed",String(Boolean(side)));
        b.setAttribute("aria-label","Aiguillage "+(i+1)+" vers "+(next.startsWith("p")?"le quai "+String.fromCharCode(65+Number(next.slice(1))):"l’aiguillage "+(Number(next.slice(1))+1))+". Basculer.");
      }
    }
    const arrived=s.lastArrival;
    this.stationNodes.forEach((platform,i)=>{
      const lit=arrived && s.elapsed-arrived.at<1.45 && arrived.station===i;
      const reaction=lit?(arrived.ok?"ok":"wrong"):"";
      if ((platform.dataset.reaction || "")!==reaction) {
        platform.dataset.reaction=reaction;platform.querySelector("img")?.remove();
        if (reaction){const img=document.createElement("img");img.src=prefs.face;img.alt="";platform.append(img);}
      }
      if (lit && !arrived.ok && !prefs.reduced) {
        const pos=plan.nodes["p"+i],age=s.elapsed-arrived.at;ctx.fillStyle="rgba(247,237,208,"+Math.max(0,.64-age*.45)+")";
        for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(pos.x+(k-1.5)*(5+age*7),pos.y-7-age*(13+k*5),4+age*5,0,7);ctx.fill();}
      }
    });
    for(const [id,b] of this.trainNodes){if (!s.trains.some(t=>t.id===id)){b.remove();this.trainNodes.delete(id);}}
    this.positions.length=0;
    for(const t of s.trains) {
      const pos=onTrack(plan,t.from,t.to,Math.min(1,t.progress));
      this.positions.push({x:pos.x,y:pos.y,train:t});
      const selected=t.id===prefs.focus;
      if(selected){
        ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.angle);
        ctx.strokeStyle="#fff5c8";ctx.lineWidth=2;
        ctx.beginPath();ctx.roundRect(plan.vertical?-38:-54,plan.vertical?-12:-17,plan.vertical?65:90,plan.vertical?24:34,12);ctx.stroke();ctx.restore();
      }
      locomotive(ctx,pos,t,plan.vertical?1.13:1.55,s.elapsed,prefs);
      let b=this.trainNodes.get(t.id);
      if(!b){
        b=document.createElement("button");b.type="button";b.className="train-flag";b.dataset.train=t.id;
        b.dataset.royal=String(t.royal);b.dataset.audio=String(Boolean(t.card.clip));b.setAttribute("aria-label",t.card.clip?"Réécouter ou lire le train "+t.id:"Train "+t.id+" · "+t.card.prompt);
        b.onclick=()=>this.actions.train(t.id);this.overlay.append(b);this.trainNodes.set(t.id,b);
      }
      const forecast=s.signal==="scout" && s.signalUntil>s.elapsed ? " → "+String.fromCharCode(65+predictedPlatform(s,t)):"";
      const label=(t.royal?"R":"T")+t.id+forecast;
      if(b.textContent!==label)b.textContent=label;
      const title=t.card.clip && !prefs.transcript && !prefs.missing.has(t.id) ? "Réécouter l’annonce" : t.card.prompt;
      if(b.title!==title)b.title=title;
      b.dataset.focus=String(selected);b.dataset.boost=String(canBoost(t));
      const cap=forecast?39:19;
      const flagX=Math.max(cap+3,Math.min(plan.width-cap-3,pos.x+(plan.vertical?25:0)));
      const flagY=Math.max(2,Math.min(plan.height-25,pos.y-(plan.vertical?1:34)));
      b.style.transform="translate("+Math.round(flagX)+"px,"+Math.round(flagY)+"px) translateX(-50%)";
    }
  }
}

;// ./audio.mjs
// One speaker at a time. First announcements take priority over optional replays.
class StationAudio {
  constructor(files, availability, speaking) {
    this.files=files; this.availability=availability; this.speaking=speaking; this.queue=[]; this.enabled=true; this.serial=0; this.paused=false;
    this.context=null; this.player=null; this.current=null; this.timer=null;
  }
  unlock() {
    if (!this.enabled) return;
    try {
      const Context=window.AudioContext || window.webkitAudioContext;
      if (Context && !this.context) this.context=new Context();
      if (this.context?.state==="suspended") this.context.resume().catch(()=>{});
      this.player ??= new Audio();
    } catch { /* Transcripts also work on devices without audio output. */ }
  }
  tone(kind) {
    if (!this.enabled || !this.context || this.context.state!=="running") return;
    const ctx=this.context, start=ctx.currentTime;
    const notes={point:[470,210],whistle:[740,980],arrival:[523,784],steam:[170,92],finish:[392,494,587,784],boost:[510,760]};
    (notes[kind] || []).forEach((hz,i)=>{
      const osc=ctx.createOscillator(), gain=ctx.createGain(), t=start+i*(kind==="point" ? 0.024 : 0.077);
      osc.type=kind==="point" ? "triangle" : kind==="steam" ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(hz,t); osc.frequency.exponentialRampToValueAtTime(hz*(kind==="steam"?0.45:0.98),t+0.12);
      gain.gain.setValueAtTime(0.0001,t); gain.gain.exponentialRampToValueAtTime(kind==="point"?0.085:0.048,t+0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001,t+0.14);
      osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+0.15);
    });
  }
  interrupt() {
    this.serial++; clearTimeout(this.timer); this.current=null;
    if (this.player) {
      this.player.onended=this.player.onerror=this.player.onplaying=this.player.onloadedmetadata=null;
      this.player.pause();
    }
  }
  stop() { this.queue=[]; this.paused=false; this.interrupt(); }
  suspend() {
    this.paused=true;
    if (this.current) {
      const offset=this.player?.currentTime || 0;
      this.queue.unshift({...this.current,offset});
      this.interrupt();
    }
  }
  resume() { this.paused=false; this.next(); }
  setEnabled(on) { this.enabled=on; if (!on) this.stop(); else this.unlock(); }
  announce(train,replay=false) {
    if (!this.enabled || !train.card.clip) return;
    if ((!replay && (this.current?.replay || this.current?.late)) ||
        (replay && this.current?.late && this.current.train.id===train.id)) this.interrupt();
    if (this.queue.some(item=>item.train.id===train.id)) {this.next();return;}
    if (!replay && this.current?.train.id===train.id) return;
    const item={train,replay,offset:0};
    const firstReplay=this.queue.findIndex(entry=>entry.replay);
    if (!replay && firstReplay>=0) this.queue.splice(firstReplay,0,item);
    else this.queue.push(item);
    this.next();
  }
  next() {
    if (this.current || this.paused || !this.enabled || !this.queue.length) return;
    const item=this.queue.shift(), {train,offset}=item, token=++this.serial;
    this.current=item;
    this.speaking?.(train.id);
    const finish=()=>{
      if (token!==this.serial) return;
      this.interrupt();
      this.next();
    };
    const unavailable=()=>{
      if (token!==this.serial) return;
      this.availability(train.id,false);
      finish();
    };
    const src=this.files[train.card.clip];
    if (!src) {unavailable();return;}
    try {this.player ??= new Audio();} catch {unavailable();return;}
    this.player.onloadedmetadata=()=>{
      if (offset>0 && token===this.serial && offset<this.player.duration) this.player.currentTime=offset;
    };
    this.player.onended=finish;
    this.player.onerror=unavailable;
    this.player.onplaying=()=>{
      if (token!==this.serial) return;
      clearTimeout(this.timer);
      item.late=false;
      this.availability(train.id,true);
      this.timer=setTimeout(unavailable,12000);
    };
    this.player.src=src;
    // Keep the original file loading while the pupil reads. A new train can then take the speaker.
    this.timer=setTimeout(()=>{
      if (token!==this.serial) return;
      item.late=true;
      this.availability(train.id,false);
      if (this.queue.some(entry=>!entry.replay)) {finish();return;}
      const remaining=Math.max(0,1000*(train.entrySeconds || 5.75)-1200);
      this.timer=setTimeout(finish,remaining);
    },1200);
    try {this.player.play()?.catch(unavailable);} catch {unavailable();}
  }
  remove(id) {
    this.queue=this.queue.filter(item=>item.train.id!==id);
    if (this.current?.train.id===id) { this.interrupt(); this.next(); }
  }
}

;// ./main.mjs







const {bank,art,audio:recordings,offline}=window.TRACK_PACK;
const root=document.getElementById("signal-box"), html=document.documentElement;
const $=id=>document.getElementById(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const params=new URLSearchParams(location.search);
const embedded=window.parent!==window && params.get("embed")==="1" && location.protocol!=="file:";
const channel="englishquest-mind-the-track-v1";
const modeInfo={
  grammar:["Compléter une phrase","La phrase donne la consigne. Les quais proposent les formes possibles."],
  vocab:["Comprendre un mot","Repère le sens d’un mot anglais. Chaque quai propose une réponse."],
  audio:["Reconnaître un message","Écoute l’annonce du train et retrouve ce que tu as entendu."],
};
const levelNotes=["Mots du quotidien et phrases très courtes","Situations familières et repères simples","Précisions dans un échange courant","Sens en contexte et récit d’événements","Point de vue et liens entre les idées","Paraphrases et arguments nuancés","Implicite, réserves et précision du sens"];
const letters="ABCD";
const trainCode=t=>(t.royal?"R":"T")+t.id;
const icon=name=>{
  const paths={sound:'<path d="M3 9h4l5-4v14l-5-4H3z M15 8q5 4 0 8 M18 5q8 7 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6"/>',
    theme:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 1 1 0 16z" fill="currentColor"/>',
    go:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    back:'<path d="M20 12H5m7-7-7 7 7 7"/>',bolt:'<path d="m14 2-9 12h6l-1 8 9-13h-6z"/>'};
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
};
const deepCourse=parseCourse(params.get("cours"));
const prefs={theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",sound:true,transcript:false,hint:false};
const requestedMode=params.get("mode");
const selection={mode:!deepCourse && Object.hasOwn(MODES,requestedMode)?requestedMode:"grammar",level:deepCourse?bank.courses[deepCourse-1].chapter:1,course:deepCourse,
  hero:"maya"};
let site=embedded?null:{mode:"practice"}, kit=wardrobe(site), scope=embedded?null:"guest";
let screen="lobby", state=null, map=null, runId=null, pending=null, receipt=null, paused=false;
let raf=0,last=0,carry=0,detailId=null,missing=new Set(),records={},eventLog=[],overflow=false,feedback=null;
let hudSignature="",dispatchSignature="",lastLayout="",startError="";
let optionsOpen=false,rankingUrl=null;
html.dataset.embedded=String(embedded);
let openingsByLevel={},runOpenings=[];
const previews=new Map();
const freshSeed=()=>globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] ?? Math.floor(Math.random()*4294967296);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const audio=new StationAudio(recordings,(id,available)=>{
  if(available)missing.delete(id);else missing.add(id);
  refreshDispatch();
},id=>{
  if(screen==="play"){detailId=id;refreshDispatch();}
});
function storage(action,key,value) { try {return action==="read"?JSON.parse(localStorage.getItem(key) || "null"):localStorage.setItem(key,JSON.stringify(value));}catch{return null;} }
function loadProfile() {
  records={};openingsByLevel={};previews.clear();if (!scope) return;
  const data=storage("read","eq:mind-the-track:1:"+scope) || {};
  records=data.records || {};
  if(data.openings && typeof data.openings==="object")openingsByLevel=data.openings;
  if (typeof data.sound==="boolean") prefs.sound=data.sound;
  if (["light","dark"].includes(data.theme)) prefs.theme=data.theme;
  if (typeof data.transcript==="boolean") prefs.transcript=data.transcript;
  if (typeof data.hint==="boolean") prefs.hint=data.hint;
  if (kit.heroIds.includes(data.hero)) selection.hero=data.hero;
}
function save() {if (scope) storage("write","eq:mind-the-track:1:"+scope,{...prefs,hero:selection.hero,records,openings:openingsByLevel});}
function post(type,fields={}) {if (embedded) window.parent.postMessage({channel,type,...fields},location.origin);}
function reportLayout() {
  const height=Math.ceil(root.getBoundingClientRect().height);
  const sig=screen+":"+height;
  if (lastLayout!==sig) {lastLayout=sig;post("layout",{screen,height});}
}
function setScreen(next) {screen=next;html.dataset.screen=next;hudSignature=dispatchSignature="";requestAnimationFrame(reportLayout);}
function applyPreferences() {
  if (!embedded) html.dataset.theme=prefs.theme;
  audio.enabled=prefs.sound;
  if (params.get("theme")==="dark" || params.get("theme")==="light") {
    if (!embedded && !html.dataset.changedTheme) html.dataset.theme=params.get("theme");
  }
}
function toolbar() {
  const playing=screen==="play";
  const gauges=playing?`<div class="gauges" aria-label="Tableau de bord"><div class="eq-game-stat"><small>Score</small><b id="score">0</b></div><div class="eq-game-stat streak-stat"><small>Série</small><b id="streak">0</b></div><div class="eq-game-stat"><small>Vies</small><span class="hearts" role="img" id="lives"></span></div></div>`:"";
  return `<header class="mast"><div class="brand"><span class="brand-mark" aria-hidden="true">EQ</span><span>${playing?"Mind the Track!":"English Quest"}</span></div>${gauges}
    <div class="tools">${embedded?"":'<button type="button" class="icon" data-tool="theme" aria-label="Changer le thème" title="Changer le thème">'+icon("theme")+'</button>'}
    <button type="button" class="icon" data-tool="sound" aria-label="Son" aria-pressed="${prefs.sound}" title="Son activé ou coupé">${icon(prefs.sound?"sound":"mute")}</button>
    ${playing?'<button type="button" class="small pause" data-action="pause" aria-label="Pause">'+icon("pause")+'<span>Pause</span></button>':'<button type="button" class="small" data-dialog="rules">Règles</button>'}</div></header>`;
}
function portrait(id,ornament=false) {
  const key=ornament && kit.ornament, anchor=bank.anchors[id];
  const wing=key && key!=="power-electric";
  let layer="";
  if (key && anchor) {
    const x=wing?anchor.wingX:anchor.auraX, y=wing?anchor.wingY:anchor.auraY, size=wing?anchor.wingSize:anchor.auraSize;
    layer=`<img class="ornament" alt="" src="${art[key]}" style="left:${x}%;top:${y}%;height:${size}%">`;
  }
  return `<span class="chief" style="--ratio:${anchor?.ratio || .8}">${layer}<img class="chief-art" alt="${esc(CAST.find(h=>h.id===id)?.name)}" src="${art["sil-"+id]}"></span>`;
}
function rules() {
  return `<dialog id="rules" class="launch-dialog" aria-labelledby="track-rules-title"><header class="launch-dialog-head"><h2 id="track-rules-title">Règles du jeu</h2><form method="dialog"><button class="launch-action" autofocus>Fermer</button></form></header><div class="launch-dialog-body">
  <ol><li>Lis la question ou écoute l’annonce. Repère la lettre du quai qui porte ta réponse.</li><li>Touche l’aiguillage rond avant que le train ne le franchisse. Les flèches sur la voie indiquent la direction ouverte.</li><li>Appuie sur le portrait de ton personnage pour utiliser son pouvoir. Il revient après trois bonnes arrivées. Une fois la bonne voie engagée, <strong>Boost Express</strong> accélère le train.</li></ol>
  <p>Au clavier, 1, 2 et 3 basculent les aiguillages. Les flèches choisissent le levier, Espace le bascule. H déclenche le pouvoir, B le boost et P la pause.</p>
  <p>Le premier train arrive seul. Au fil des arrivées, les départs se rapprochent et les trains accélèrent. Chaque erreur coûte une vie. La troisième termine le service.</p>
  <p>Toutes les cinq bonnes arrivées de suite, les points doublent pendant onze secondes. Chaque sixième train est royal et rapporte le double.</p>
  </div></dialog>`;
}
function example() {
  if(selection.mode==="audio"){
    if(!previews.has(selection.level)){
      const random=randomFrom(freshSeed());
      const wave=makeWave(bank,"audio",selection.level,null,2,random,0,null,listeningHistory(openingsByLevel[selection.level]));
      const card=wave.cards[Math.floor(random()*wave.cards.length)];
      previews.set(selection.level,[card.spoken,card.target,wave.instruction]);
    }
    return previews.get(selection.level);
  }
  if(selection.mode==="vocab"){
    const words=[["mother","mère"],["suitcase","valise"],["fare","prix du trajet"],["refund","remboursement"],["byline","signature du journaliste"],["waive a fee","drop a requirement"],["qualify a conclusion","limit a statement"]];
    return words[selection.level-1];
  }
  const course=selection.course || bank.courses.find(c=>c.chapter===selection.level).id;
  const card=bank.grammar.find(g=>g.courseId===course).cards[0];
  return [card.prompt,card.target==="no article"?"Sans article":card.target];
}
function markGap(text) {
  return esc(text).replace(/___/g,'<mark class="word-gap" aria-label="mot manquant">…</mark>');
}
function highlightWord(sentence,word) {
  const index=sentence.toLowerCase().indexOf(word.toLowerCase());
  if(index<0)return esc(sentence);
  return esc(sentence.slice(0,index))+"<b>"+esc(sentence.slice(index,index+word.length))+"</b>"+esc(sentence.slice(index+word.length));
}
function crewDialog() {
  const rows=CAST.filter(h=>kit.heroIds.includes(h.id));
  return `<div class="dialog-body"><div class="dialog-heading"><h2>Choisis ton personnage</h2><button class="small" data-close>Fermer</button></div>
    <p>Chaque pouvoir se recharge après trois bonnes arrivées.</p>
    <div class="roster">${rows.map(h=>`<button data-hero="${h.id}" aria-pressed="${selection.hero===h.id}"><span class="crew-art" style="--crew:${h.accent}">${portrait(h.id,true)}</span><strong>${esc(h.name)}</strong><small>${SIGNALS[h.signal].name}</small><span class="crew-desc">${SIGNALS[h.signal].description}</span></button>`).join("")}</div></div>`;
}
function lobby() {
  cancelAnimationFrame(raf);map?.destroy();map=null;audio.stop();setScreen("lobby");paused=false;
  const chosen=kit.heroIds.includes(selection.hero)?heroById[selection.hero]:null;
  const [clue,answer,question]=example();
  const courses=bank.courses.filter(c=>c.chapter===selection.level);
  const courseSelect='<option value="">Tous les cours du niveau</option>'+courses.map(c=>'<option value="'+c.id+'" '+(selection.course===c.id?"selected":"")+'>'+String(c.id).padStart(2,"0")+' · '+esc(c.title)+'</option>').join("");
  root.innerHTML=`<div class="wrap eq-game" data-game="mind-the-track">${embedded?"":toolbar()}
    <header class="eq-game-head"><div class="launch-cover">
      <div class="launch-cover-copy"><h1 class="eq-game-title">Mind the Track!</h1><p class="eq-game-sub"><b>Aiguillage Express</b><span>Lis ou écoute. Envoie le train au bon quai.</span></p></div>
      <div class="eq-game-head-vignette"><img class="cover-world" src="${art.cover}" alt=""><div class="cover-crew">${chosen?portrait(chosen.id,true):""}</div></div>
    </div></header>
    <section class="setup launch-panel launch-layout" aria-label="Préparer la partie"><div class="launch-brief service">
      ${embedded?'<div class="launch-intro"><h2>But du jeu</h2><p>Lis la question ou écoute l’annonce. Repère ta réponse sur un quai, puis actionne l’aiguillage avant le passage du train.</p></div>':""}
      <fieldset class="launch-field"><legend class="launch-label">Que veux-tu travailler ?</legend><div class="mode-list">
      ${Object.entries(modeInfo).map(([m,[task]])=>`<button type="button" class="mode launch-choice" data-mode="${m}" aria-pressed="${m===selection.mode}">
        <img class="launch-choice-image" src="${art["mode-"+m]}" alt=""><span class="launch-choice-copy"><strong>${MODES[m]}</strong><small>${task}</small></span></button>`).join("")}</div></fieldset>
      <div class="example"><div><b>Exemple${question?" · "+esc(question):""}</b><span lang="en">${markGap(clue)}</span></div><span class="example-answer"><span class="example-arrow" aria-hidden="true">→</span>${esc(answer)}</span></div>
      ${embedded?'<div class="launch-tools"><button type="button" class="launch-action" data-dialog="rules" aria-haspopup="dialog" aria-controls="rules">Règles du jeu</button></div>':""}
      </div><section class="ticket launch-ready" aria-label="Ta partie"><h2>Ta partie</h2>
        <button class="setting-row" data-dialog="levels-dialog" aria-haspopup="dialog"><span><small>Niveau d’anglais</small><strong>${LEVELS[selection.level-1]}</strong></span><b>Changer</b></button>
        ${chosen?`<button class="hero-pick setting-row" data-dialog="heroes" aria-label="Changer de personnage, ${esc(chosen.name)}" aria-haspopup="dialog"><img src="${art["face-"+chosen.id]}" alt=""><span><small>Personnage</small><strong>${esc(chosen.name)} <i>· ${SIGNALS[chosen.signal].name}</i></strong></span><b>Changer</b></button><p class="perk-note">${SIGNALS[chosen.signal].description}</p>`:""}
        <button class="primary launch-play" data-action="start" ${!chosen || pending || !site?"disabled":""}>${pending?"Ouverture…":"Jouer"}${icon("go")}</button>
        <p class="perk-note">Tu as 3 vies. À chaque erreur, tu en perds une.</p>
        ${selection.mode!=="vocab" || selection.level<=2 ? `<details class="options" ${optionsOpen?"open":""}><summary>${selection.mode==="grammar"?"Cours ciblé":selection.mode==="audio"?"Transcription":"Indice de vocabulaire"}${selection.mode==="grammar"?'<span>'+ (selection.course?"Cours "+selection.course:"Tous les cours")+'</span>':""}</summary>
        <div class="more-options">
        ${selection.mode==="grammar"?'<label>Cours ciblé · '+LEVELS[selection.level-1]+'<select id="course">'+courseSelect+'</select></label>':""}
        ${selection.mode==="audio"?'<label class="check"><input id="transcript" type="checkbox" '+(prefs.transcript?"checked":"")+'> Afficher la transcription</label>':""}
        ${selection.mode==="vocab" && selection.level<=2?'<label class="check"><input id="hint" type="checkbox" '+(prefs.hint?"checked":"")+'> Afficher un indice en français</label>':""}
        </div></details>`:""}<p class="status" role="status">${esc(startError || (!chosen && site?.mode==="account"?"La collection de personnages est indisponible.":""))}</p>
      </section></section></div>${rules()}
    <dialog id="levels-dialog" class="launch-dialog"><div class="dialog-body"><div class="dialog-heading"><h2>Niveau d’anglais</h2><button class="small" data-close>Fermer</button></div><div class="levels">${LEVELS.map((l,i)=>`<button data-level="${i+1}" aria-pressed="${selection.level===i+1}"><b>${l}</b><span>${levelNotes[i]}</span></button>`).join("")}</div></div></dialog>
    <dialog id="heroes" class="launch-dialog"></dialog>`;
  root.querySelector(".options")?.addEventListener("toggle",e=>{if(e.target.isConnected)optionsOpen=e.target.open;});
}
function recordKey(){return [state.mode,state.level,"survival",state.course || "mix"].join("/");}
function courseLink(lesson) {
  const prefix=offline || location.protocol==="file:" ? "https://englishquest-omega.vercel.app":"";
  return `<a href="${prefix}/cours/${lesson.id}" target="_blank" rel="noopener">Cours ${lesson.id} · ${esc(lesson.title)}</a>`;
}
function start() {
  if (pending || !site || !kit.heroIds.includes(selection.hero)) return;
  audio.unlock();startError="";receipt=null;
  runOpenings=selection.mode==="audio" && site.mode!=="classroom" ? listeningHistory(openingsByLevel[selection.level]).openings : [];
  if (!embedded) {openRun(freshSeed());return;}
  runId="track-"+(globalThis.crypto?.randomUUID?.() || Date.now()+"-"+Math.random().toString(36).slice(2));
  pending=setTimeout(()=>{post("abandon",{runId});runId=null;pending=null;startError="Le départ a expiré. Tu peux relancer le service.";lobby();},14000);
  const button=root.querySelector("[data-action=start]");if(button){button.disabled=true;button.textContent="Ouverture…";}
  post("begin",{runId,mode:selection.mode,cefr:LEVELS[selection.level-1],course:selection.mode==="grammar"?selection.course:null,format:"survival",heroId:selection.hero,openings:runOpenings});
}
function openRun(seed) {
  state=newRun(bank,{...selection,openings:runOpenings},seed);eventLog=[];overflow=false;missing=new Set();feedback=null;paused=false;detailId=null;
  if(state.listening && site.mode!=="classroom"){
    openingsByLevel[selection.level]=state.listening.openings;previews.delete(selection.level);save();
  }
  setScreen("play");const area=DISTRICTS[Math.min(2,Math.floor((state.level-1)/2.5))];
  const hero=heroById[selection.hero];
  root.innerHTML=`<div class="play-wrap" data-mode="${state.mode}">${toolbar()}
    <section class="board"><div class="board-head"><b class="skill-tag">${MODES[state.mode]}</b><strong id="line-name"></strong><small id="wave-title"></small></div>
      <div id="dispatch" class="dispatch" aria-live="polite"></div></section>
    <div id="stage" class="stage" style="--district:url('${art[area.art]}')"><span class="map-caption">${esc(area.name)}</span><canvas aria-label="Réseau ferroviaire et trains en mouvement"></canvas><div class="map-items"></div></div>
    <div class="destinations" aria-label="Réponses des quais"></div>
    <section class="desk"><button class="hero-action" data-action="signal" title="${SIGNALS[hero.signal].description} (H)" aria-describedby="power-state" aria-label="${esc(hero.name)} · ${SIGNALS[hero.signal].name}">
      <span class="hero-bust">${portrait(hero.id,true)}</span><span class="power-copy"><small>${esc(hero.name)}</small><b>${SIGNALS[hero.signal].name}</b><span id="power-state"></span></span></button>
      <div class="feedback" id="feedback" role="status"></div><div class="desk-actions">${state.mode==="audio"?'<button class="small" data-action="text" aria-pressed="'+(prefs.transcript || !prefs.sound)+'">Transcription</button>':""}<button class="boost" data-action="boost" disabled>${icon("bolt")}Boost Express</button></div></section></div>
    <dialog id="pause-dialog" class="launch-dialog"><div class="dialog-body"><h2>Service en pause</h2><button class="primary" data-action="resume">Reprendre</button>
    ${document.fullscreenEnabled?'<button class="small" data-action="fullscreen">Plein écran</button>':""}
    <button class="small" data-action="finish">Terminer et voir le bilan</button>${site.mode==="classroom"?"":'<button class="small" data-action="leave">Retour au menu</button>'}</div></dialog>
    <dialog id="explanation" class="launch-dialog" aria-label="Correction du train"></dialog>`;
  map=new DispatchMap($("stage"),{toggle:changePoint,train:touchTrain,
    body:t=>canBoost(t)?boost(t.id):touchTrain(t.id)});last=performance.now();carry=0;
  refreshHud();map.paint(state,viewPrefs());raf=requestAnimationFrame(animate);
}
function selectedTrain() {
  return state.trains.find(t=>t.id===detailId) || state.trains.find(t=>t.to.startsWith("s")) || state.trains[0];
}
function viewPrefs(){
  const hero=heroById[selection.hero];
  return {face:art["face-"+hero.id],livery:hero.accent,trim:hero.ring,focus:selectedTrain()?.id,
    transcript:prefs.transcript || !prefs.sound,missing,reduced:reduced.matches};
}
function activateSignal() {
  if(screen!=="play" || paused || !useSignal(state))return;
  log("signal",0);audio.tone("point");hudSignature=dispatchSignature="";refreshHud();map.paint(state,viewPrefs());
}
function log(action,index) {
  if (!embedded) return;
  if (eventLog.length<30000) eventLog.push([state.ticks,action,index]);else overflow=true;
}
function changePoint(i) {
  if(screen!=="play" || paused || !togglePoint(state,i))return;
  log("point",i);audio.tone("point");map.paint(state,viewPrefs());
}
function boost(id) {
  if (screen!=="play" || paused) return;
  const train=id?state.trains.find(t=>t.id===id):state.trains.find(canBoost);
  if(train && boostTrain(state,train.id)){log("boost",train.id);audio.tone("boost");dispatchSignature="";refreshHud();}
}
function touchTrain(id) {
  const t=state.trains.find(train=>train.id===id);if(!t || paused)return;
  detailId=id;
  if(t.card.clip && prefs.sound) audio.announce(t,true);
  else if(canBoost(t))boost(id);
  dispatchSignature="";refreshDispatch();
}
function handleEvents() {
  for (const e of state.events.splice(0)){
    if(e.type==="wave"){if(feedback?.ok)feedback=null;detailId=null;dispatchSignature="";}
    if(e.type==="spawn"){
      if(e.train.card.clip) audio.announce(e.train);
      else if(e.train.royal) audio.tone("whistle");
    }
    if(e.type==="arrival"){feedback=e;audio.tone(e.ok?"arrival":"steam");audio.remove(e.id);missing.delete(e.id);
      if(embedded)post("answer",{runId,correct:e.ok,trainId:e.id});}
    if(e.type==="finish"){finish();return;}
  }
}
function animate(now) {
  if(screen!=="play" || paused)return;
  carry+=Math.min(.2,Math.max(0,(now-last)/1000));last=now;
  while(carry>=STEP && !state.ended){stepRun(state);carry-=STEP;}
  handleEvents();if(screen!=="play")return;
  map.paint(state,viewPrefs());refreshHud();raf=requestAnimationFrame(animate);
}
function refreshDispatch() {
  if(screen!=="play" || !state)return;
  const list=state.trains,chosen=selectedTrain();
  const scout=state.signal==="scout" && state.signalUntil>state.elapsed;
  const sig=[state.wave,...list.map(t=>t.id),chosen?.id,prefs.sound,prefs.transcript,prefs.hint,...missing,scout?state.points.join(""):""].join(":");
  if(dispatchSignature===sig)return;dispatchSignature=sig;
  $("line-name").textContent=state.round.instruction;
  $("wave-title").textContent=LEVELS[state.level-1]+" · Vague "+state.wave;
  if(!chosen){$("dispatch").innerHTML='<div class="empty-board">Prochain train en approche…</div>';return;}
  const c=chosen.card;
  const audible=c.clip && prefs.sound && !prefs.transcript && !missing.has(chosen.id);
  const cue=state.mode==="grammar"?c.prompt.match(/^([^.!?_:]{2,44})\s*:\s+(.+)$/):null;
  const prompt=audible?state.round.topic:cue?cue[2]:c.prompt;
  const hint=state.mode==="vocab" && prefs.hint && state.level<=2 ? c.hint:"";
  const contextLine=c.context ? highlightWord(c.context,c.prompt)+(hint?" · "+esc(hint):"") :
    esc(c.clip && prefs.sound && missing.has(chosen.id)?"Transcription de l’annonce":cue?cue[1]:hint || (state.round.task==="translate"?state.round.topic:""));
  const forecast=scout?'<span class="forecast">Voie ouverte vers '+letters[predictedPlatform(state,chosen)]+'</span>':"";
  const tabs=list.length>1 ? list.map(t=>'<button aria-label="Voir le train '+t.id+'" data-select="'+t.id+'" aria-pressed="'+(t===chosen)+'">'+trainCode(t)+'</button>').join(""):"";
  $("dispatch").innerHTML=`<div class="train-text"><strong class="train-no">${trainCode(chosen)}</strong><div><span class="prompt" lang="${audible?"fr":"en"}">${markGap(prompt)}</span>
    ${contextLine?'<small class="context">'+contextLine+'</small>':""}</div></div><div class="train-tabs">${forecast}${tabs}${c.clip && prefs.sound?'<button class="listen" aria-label="Réécouter le train '+chosen.id+'" data-listen="'+chosen.id+'">'+icon("sound")+'<span>Réécouter</span></button>':""}</div>`;
}
function refreshHud() {
  if(screen!=="play")return;
  refreshDispatch();
  const heat=state.feverUntil>state.elapsed;
  const candidate=state.trains.find(t=>t.id===detailId && canBoost(t)) || state.trains.find(canBoost);
  const ready=signalReady(state), active=Math.max(0,Math.ceil(state.signalUntil-state.elapsed));
  const charge=Math.max(0,state.signalReadyAt-state.correct);
  const sig=[state.score,state.streak,state.lives,heat,candidate?.id,feedback?.id,state.wave,ready,active,charge].join("|");
  if(hudSignature===sig)return;hudSignature=sig;
  $("score").textContent=state.score.toLocaleString("fr-FR");
  $("streak").textContent=state.streak+" · ×"+multiplier(state.streak);
  const lives=$("lives");
  lives.setAttribute("aria-label",state.lives+" vies sur 3");
  lives.innerHTML=[1,2,3].map(n=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="'+(n<=state.lives?"full":"empty")+'"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.3 5c2.1 0 3.6 1.15 4.7 2.5C12.1 6.15 13.6 5 15.7 5c3.9 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/></svg>').join("");
  const button=root.querySelector("[data-action=boost]");button.disabled=!candidate;button.dataset.target=candidate?.id || "";
  const shell=root.querySelector(".play-wrap");
  shell.classList.toggle("fever",heat);
  const signal=shell.querySelector("[data-action=signal]");
  signal.disabled=!ready;signal.dataset.active=String(active>0);
  $("power-state").textContent=active?SIGNALS[state.signal].active+" · "+active+" s":charge?"Recharge · "+(3-charge)+"/3":ready?"Pouvoir prêt":"En attente";
  if(!feedback)$("feedback").innerHTML='<b>À toi d’aiguiller.</b> Suis les flèches sur la voie ouverte.';
  else if(feedback.ok)$("feedback").innerHTML='<b>'+ (heat?"Heure de pointe ×2":feedback.boosted?"Éclair !":feedback.royal?"Train royal":"Bonne gare")+
    '</b> T'+feedback.id+' · +'+feedback.gain+' pts';
  else $("feedback").innerHTML='<b>T'+feedback.id+' · Quai attendu '+letters[feedback.expectedStation]+'</b> '+esc(feedback.right)+' <button class="why" data-action="why">Pourquoi ?</button>';
}
function showExplanation() {
  if(!feedback || feedback.ok || paused)return;
  $("explanation").innerHTML='<div class="dialog-body"><h2>Pourquoi le quai '+letters[feedback.expectedStation]+' ?</h2><p><strong>'+
    esc(feedback.solution)+'</strong></p><p>'+esc(feedback.why)+'</p>'+(feedback.lesson?courseLink(feedback.lesson):"")+
    '<button class="primary" data-action="resume">Reprendre la partie</button></div>';
  pause("explanation");
}
function pause(dialog="pause-dialog") {
  if(screen!=="play" || paused)return;paused=true;cancelAnimationFrame(raf);audio.suspend();
  const fullscreen=$("pause-dialog").querySelector("[data-action=fullscreen]");
  if(fullscreen)fullscreen.textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";
  $(dialog).showModal();$(dialog).querySelector("button").focus();
}
function resume() {
  if(!paused || screen!=="play")return;paused=false;root.querySelector("dialog[open]")?.close();last=performance.now();carry=0;audio.unlock();
  audio.resume();
  raf=requestAnimationFrame(animate);
}
function exitFullScreen() {if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}
function leave() {
  exitFullScreen();
  if(embedded && (pending || screen==="play"))post("abandon",{runId});
  clearTimeout(pending);pending=null;runId=null;state=null;startError="";lobby();
}
function finish() {
  if(screen!=="play")return;
  cancelAnimationFrame(raf);map?.destroy();map=null;audio.stop();audio.tone("finish");paused=false;
  exitFullScreen();
  const key=recordKey();records[key]=Math.max(Number(records[key])||0,state.score);save();
  summary();
  post("finish",{runId,score:state.score,ticks:state.ticks,ms:Math.round(state.elapsed*1000),
    events:eventLog,overflow,correct:state.correct,total:state.total});
}
function summary() {
  setScreen("summary");
  const record=receipt?.state==="saved" && Number.isFinite(receipt.personalBest)?receipt.personalBest:records[recordKey()] || 0;
  let receiptText="";
  if(site?.mode==="account") receiptText=receipt?.state==="saved" ? "+"+(Number(receipt.rewards?.xpEarned)||0)+" XP · +"+(Number(receipt.rewards?.goldEarned)||0)+" or":
    receipt?.state==="error"?String(receipt.error || "Enregistrement interrompu."):"Enregistrement du service…";
  const accuracy=state.total?Math.round(100*state.correct/state.total)+" %":"—";
  root.innerHTML=`<div class="wrap">${toolbar()}<section class="result"><div class="result-art" style="--district:url('${art.london}')">${portrait(selection.hero,true)}</div><div class="result-copy">
    <div class="route-title"><i></i>${state.endReason==="errors"?"Troisième erreur · Fin du service":"Service terminé"}</div><h1>Bilan de ligne</h1><p>${esc(MODES[state.mode])} · ${LEVELS[state.level-1]} · Vague ${state.wave}</p>
    <div class="result-score">${state.score.toLocaleString("fr-FR")} <small>points</small></div><p>Record personnel · <b>${esc(record)}</b></p></div></section>
    <div class="result-stats"><div><small>Précision</small><b>${accuracy}</b></div><div><small>Bonnes gares</small><b>${state.correct} / ${state.total}</b></div><div><small>Meilleure série</small><b>${state.bestStreak}</b></div></div>
    ${receiptText?'<p role="status" class="receipt">'+esc(receiptText)+(receipt?.retryable?' <button class="small" data-action="retry">Renvoyer le score</button>':"")+'</p>':""}
    <section class="review"><h2>${state.errors.length?"Les trains à revoir":"Journal des arrivées"}</h2>${state.errors.length?'<ol>'+state.errors.map(e=>`<li><strong>T${e.id} · ${esc(e.prompt)}</strong><p>Quai choisi : ${esc(e.wrong)}. Quai attendu : <b>${esc(e.right)}</b>.</p><p>${esc(e.solution)} · ${esc(e.why)}</p>${e.course?courseLink(bank.courses[e.course-1]):""}</li>`).join("")+'</ol>':'<p>'+(state.total?"Tous tes trains sont arrivés au bon quai.":"Aucun train n’est encore entré en gare.")+'</p>'}</section>
    ${site.mode==="classroom"?"":'<div class="end-actions"><button class="primary" data-action="again">Rejouer'+icon("go")+'</button><button class="small" data-action="leave">Retour au menu</button>'+(rankingUrl?'<a class="small" target="_top" href="'+esc(rankingUrl)+'">Classement</a>':'')+'</div>'}
    </div>${rules()}`;
}
root.addEventListener("change",e=>{
  if(pending)return;
  if (e.target.id==="course"){selection.course=parseCourse(e.target.value);optionsOpen=true;lobby();$("course").focus();}
  if (e.target.id==="hint")prefs.hint=e.target.checked;
  if (e.target.id==="transcript")prefs.transcript=e.target.checked;
  save();
});
root.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b || b.disabled)return;
  const d=b.dataset;
  if(pending && (d.mode || d.level || d.hero || d.action==="again"))return;
  if(d.dialog){if(d.dialog==="heroes")$("heroes").innerHTML=crewDialog();$(d.dialog)?.showModal();return;}
  if(Object.hasOwn(d,"close")){b.closest("dialog").close();return;}
  if(d.mode || d.level || d.hero){
    if(d.mode)selection.mode=d.mode;
    if(d.level){selection.level=Number(d.level);if(selection.course && bank.courses[selection.course-1].chapter!==selection.level)selection.course=null;}
    if(d.hero && kit.heroIds.includes(d.hero))selection.hero=d.hero;
    startError="";save();lobby();
    root.querySelector(d.mode?'[data-mode="'+d.mode+'"]':d.level?'[data-dialog="levels-dialog"]':'[data-dialog="heroes"]')?.focus();return;
  }
  if(d.tool==="theme"){prefs.theme=html.dataset.theme==="dark"?"light":"dark";html.dataset.changedTheme="true";applyPreferences();save();return;}
  if(d.tool==="sound"){
    prefs.sound=!prefs.sound;audio.setEnabled(prefs.sound);save();b.innerHTML=icon(prefs.sound?"sound":"mute");b.setAttribute("aria-pressed",String(prefs.sound));
    if(screen==="play"){root.querySelector("[data-action=text]")?.setAttribute("aria-pressed",String(prefs.transcript || !prefs.sound));
      if(prefs.sound && state.mode==="audio" && !paused)state.trains.filter(t=>t.to.startsWith("s")).forEach(t=>audio.announce(t));refreshDispatch();}return;
  }
  if(d.select){detailId=Number(d.select);refreshDispatch();return;}
  if(d.listen){const t=state.trains.find(t=>t.id===Number(d.listen));if(t)audio.announce(t,true);return;}
  switch(d.action){
    case "start":case "again":start();break;
    case "pause":pause();break;
    case "fullscreen":
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
        .then(()=>{b.textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";})
        .catch(()=>{b.textContent="Plein écran indisponible";});
      break;
    case "resume":resume();break;
    case "finish":endRun(state);handleEvents();break;
    case "leave":leave();break;
    case "boost":boost(Number(b.dataset.target));break;
    case "signal":activateSignal();break;
    case "why":showExplanation();break;
    case "text":prefs.transcript=!prefs.transcript;b.setAttribute("aria-pressed",String(prefs.transcript || !prefs.sound));save();refreshDispatch();break;
    case "retry":post("retry",{runId});break;
  }
});
root.addEventListener("cancel",e=>{if(["pause-dialog","explanation"].includes(e.target.id)){e.preventDefault();resume();}},true);
let keyboardPoint=0;
window.addEventListener("keydown",e=>{
  if(screen!=="play" || e.altKey || e.ctrlKey || e.metaKey || e.repeat)return;
  if(e.code==="KeyP" || e.code==="Escape" && !paused){e.preventDefault();paused?resume():pause();return;}
  if(paused)return;
  if (/^[123]$/.test(e.key)){e.preventDefault();keyboardPoint=Number(e.key)-1;changePoint(keyboardPoint);return;}
  if(["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"].includes(e.key)){
    e.preventDefault();keyboardPoint=(keyboardPoint+(["ArrowUp","ArrowLeft"].includes(e.key)?-1:1)+state.points.length)%state.points.length;
    root.querySelector('[data-point="'+keyboardPoint+'"]')?.focus();return;
  }
  if(e.code==="Space" && (!e.target.closest("button,a") || e.target.closest(".point"))){e.preventDefault();changePoint(Number(e.target.closest(".point")?.dataset.point??Math.min(keyboardPoint,state.points.length-1)));}
  if(e.code==="KeyB"){e.preventDefault();boost();}
  if(e.code==="KeyH"){e.preventDefault();activateSignal();}
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
if(embedded) {
  new ResizeObserver(reportLayout).observe(root);
  window.addEventListener("message",e=>{
    const m=e.data;if(e.origin!==location.origin || e.source!==window.parent || m?.channel!==channel)return;
    if(m.type==="configure" && ["guest","account","classroom"].includes(m.mode)){
      const nextScope=m.mode!=="classroom" && /^[a-z0-9-]{1,70}$/i.test(m.storageScope || "")?m.storageScope:null;
      const first=!site,changed=site && (site.mode!==m.mode || scope!==nextScope);
      const old=kit;site={mode:m.mode};kit=wardrobe(m);
      if(changed || (screen==="play" && !kit.heroIds.includes(selection.hero)))leave();
      if(first || changed){scope=nextScope;selection.hero=kit.heroIds.includes(m.equippedHero)?m.equippedHero:"maya";loadProfile();applyPreferences();}
      if(!kit.heroIds.includes(selection.hero))selection.hero=kit.heroIds[0] || "";
      if(old.ornament!==kit.ornament && (screen==="play" || screen==="summary")){
        const chief=root.querySelector(".chief");if(chief)chief.outerHTML=portrait(selection.hero,true);
      }
      if(screen==="lobby" && (first || changed || old.heroIds.join()!==kit.heroIds.join() || old.ornament!==kit.ornament))lobby();
      post("configured");reportLayout();
      return;
    }
    if(m.type==="return-to-setup" && site?.mode!=="classroom"){leave();return;}
    if(!runId || m.runId!==runId)return;
    if(pending && ["started","start-failed"].includes(m.type)){
      clearTimeout(pending);pending=null;
      if(m.type==="started" && Number.isSafeInteger(m.seed)){
        const key=LEVELS[selection.level-1].toLowerCase().replace("+","plus");
        rankingUrl=site.mode==="classroom"?null:"/leaderboard?"+new URLSearchParams({game:"mind-the-track",difficulty:key,mode:selection.mode});
        openRun(m.seed);
      }
      else{runId=null;startError=String(m.error || "Le service n’a pas pu démarrer.");lobby();}
    }else if(m.type==="receipt" && screen==="summary"){receipt=m;summary();}
  });
}
loadProfile();applyPreferences();lobby();post("ready");

/******/ })()
;