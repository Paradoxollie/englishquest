/**
 * Mode A: La Cuisine des Héros (Single continuous A1 -> B2+ Overcooked progression)
 * - ~136 distinct, concrete, 100%-illustrable English words:
 *     * 32 Cooking Action Verbs (all 30 COOKING words from vocabulary-topics.ts + HEAT & TOAST)
 *     * 89 Foods, Drinks, Fruits, Vegetables, Proteins, Spices & Kitchen Containers (FOOD 1-2 + HOUSE & HOME 1-2)
 *     * 15 Taste, Temperature & State Adjectives (FOOD 3 + core states: HOT, ICED, SWEET, SPICY, SOUR, SALTY, BITTER, RAW...)
 * - Ultra-short scannable 100%-English commands (3-7 words) + clickable French glossary
 * - Built for progressive label fade-out (Discovery Image+Word -> Memory Image-Only -> Concept Clues!)
 */

export const PREP_VERBS = {
  // A1 (Paliers 1-4)
  heat: { id: "heat", label: "HEAT", past: "Hot", fr: "chauffer", color: "#ef4444", kind: "kettle" },
  pour: { id: "pour", label: "POUR", past: "Poured", fr: "verser", color: "#0284c7", kind: "jug" },
  toast: { id: "toast", label: "TOAST", past: "Toasted", fr: "griller (grille-pain)", color: "#d97706", kind: "toaster" },
  spread: { id: "spread", label: "SPREAD", past: "Spread", fr: "étaler / tartiner", color: "#eab308", kind: "knife" },
  peel: { id: "peel", label: "PEEL", past: "Peeled", fr: "éplucher", color: "#16a34a", kind: "peeler" },
  slice: { id: "slice", label: "SLICE", past: "Sliced", fr: "couper en tranches", color: "#0ea5e9", kind: "board" },
  stir: { id: "stir", label: "STIR", past: "Stirred", fr: "remuer", color: "#2563eb", kind: "pot" },
  sprinkle: { id: "sprinkle", label: "SPRINKLE", past: "Sprinkled", fr: "saupoudrer", color: "#a855f7", kind: "shaker" },
  // A2 (Paliers 5-8)
  boil: { id: "boil", label: "BOIL", past: "Boiled", fr: "faire bouillir", color: "#2563eb", kind: "pot" },
  fry: { id: "fry", label: "FRY", past: "Fried", fr: "faire frire", color: "#ea580c", kind: "pan" },
  bake: { id: "bake", label: "BAKE", past: "Baked", fr: "cuire au four", color: "#b45309", kind: "oven" },
  knead: { id: "knead", label: "KNEAD", past: "Kneaded", fr: "pétrir la pâte", color: "#ca8a04", kind: "roller" },
  whisk: { id: "whisk", label: "WHISK", past: "Whisked", fr: "fouetter", color: "#9333ea", kind: "whisk" },
  grate: { id: "grate", label: "GRATE", past: "Grated", fr: "râper", color: "#64748b", kind: "grater" },
  chop: { id: "chop", label: "CHOP", past: "Chopped", fr: "hacher", color: "#0f766e", kind: "board" },
  roast: { id: "roast", label: "ROAST", past: "Roasted", fr: "rôtir au four", color: "#c2410c", kind: "oven" },
  // B1 (Paliers 9-12)
  steam: { id: "steam", label: "STEAM", past: "Steamed", fr: "cuire à la vapeur", color: "#06b6d4", kind: "steamer" },
  blend: { id: "blend", label: "BLEND", past: "Blended", fr: "mixer", color: "#7c3aed", kind: "blender" },
  drain: { id: "drain", label: "DRAIN", past: "Drained", fr: "égoutter", color: "#0284c7", kind: "colander" },
  crush: { id: "crush", label: "CRUSH", past: "Crushed", fr: "écraser / piler", color: "#78716c", kind: "mortar" },
  sift: { id: "sift", label: "SIFT", past: "Sifted", fr: "tamiser", color: "#d97706", kind: "sieve" },
  caramelise: { id: "caramelise", label: "CARAMELISE", past: "Caramelised", fr: "caraméliser", color: "#b45309", kind: "pan" },
  season: { id: "season", label: "SEASON", past: "Seasoned", fr: "assaisonner", color: "#15803d", kind: "shaker" },
  garnish: { id: "garnish", label: "GARNISH", past: "Garnished", fr: "garnir / dresser", color: "#16a34a", kind: "plate" },
  // B2 (Paliers 13-16)
  simmer: { id: "simmer", label: "SIMMER", past: "Simmered", fr: "faire mijoter", color: "#be123c", kind: "pot" },
  sear: { id: "sear", label: "SEAR", past: "Seared", fr: "saisir à feu vif", color: "#dc2626", kind: "pan" },
  fillet: { id: "fillet", label: "FILLET", past: "Filleted", fr: "lever les filets", color: "#0369a1", kind: "knife" },
  poach: { id: "poach", label: "POACH", past: "Poached", fr: "pocher doucement", color: "#0891b2", kind: "pot" },
  marinate: { id: "marinate", label: "MARINATE", past: "Marinated", fr: "faire mariner", color: "#15803d", kind: "bowl" },
  glaze: { id: "glaze", label: "GLAZE", past: "Glazed", fr: "napper d'un glaçage", color: "#d946ef", kind: "brush" },
  reduce: { id: "reduce", label: "REDUCE", past: "Reduced", fr: "faire réduire", color: "#991b1b", kind: "pot" },
  ferment: { id: "ferment", label: "FERMENT", past: "Fermented", fr: "faire fermenter", color: "#65a30d", kind: "jar" },
};

export const KITCHEN_ITEMS = {
  // Drinks (8)
  tea: { id: "tea", label: "Tea", short: "TEA", fr: "thé", color: "#22a06b", icon: "tea" },
  coffee: { id: "coffee", label: "Coffee", short: "COFFEE", fr: "café", color: "#7c3f1d", icon: "coffee" },
  cocoa: { id: "cocoa", label: "Cocoa", short: "COCOA", fr: "chocolat chaud", color: "#9a4b23", icon: "cocoa" },
  lemonade: { id: "lemonade", label: "Lemonade", short: "LEMONADE", fr: "citronnade", color: "#eab308", icon: "lemonade" },
  juice: { id: "juice", label: "Juice", short: "JUICE", fr: "jus de fruit", color: "#f97316", icon: "juice" },
  water: { id: "water", label: "Water", short: "WATER", fr: "eau", color: "#38bdf8", icon: "water" },
  smoothie: { id: "smoothie", label: "Smoothie", short: "SMOOTHIE", fr: "smoothie", color: "#ec4899", icon: "smoothie" },
  broth: { id: "broth", label: "Broth", short: "BROTH", fr: "bouillon", color: "#d97706", icon: "soup" },

  // Bakery & Breakfast (13)
  bread: { id: "bread", label: "Bread", short: "BREAD", fr: "pain", color: "#d97706", icon: "bread" },
  toast: { id: "toast", label: "Toast", short: "TOAST", fr: "pain grillé", color: "#b45309", icon: "toast" },
  croissant: { id: "croissant", label: "Croissant", short: "CROISSANT", fr: "croissant", color: "#eab308", icon: "croissant" },
  muffin: { id: "muffin", label: "Muffin", short: "MUFFIN", fr: "muffin", color: "#d97706", icon: "muffin" },
  brownie: { id: "brownie", label: "Brownie", short: "BROWNIE", fr: "brownie", color: "#5c260d", icon: "brownie" },
  pancake: { id: "pancake", label: "Pancake", short: "PANCAKE", fr: "crêpe épaisse", color: "#c2410c", icon: "pancake" },
  waffle: { id: "waffle", label: "Waffle", short: "WAFFLE", fr: "gaufre", color: "#eab308", icon: "waffle" },
  porridge: { id: "porridge", label: "Porridge", short: "PORRIDGE", fr: "bouillie d'avoine", color: "#ca8a04", icon: "porridge" },
  dough: { id: "dough", label: "Dough", short: "DOUGH", fr: "pâte à pain", color: "#fef3c7", icon: "dough" },
  cake: { id: "cake", label: "Cake", short: "CAKE", fr: "gâteau", color: "#f472b6", icon: "cake" },
  pie: { id: "pie", label: "Pie", short: "PIE", fr: "tarte", color: "#d97706", icon: "pie" },
  cookie: { id: "cookie", label: "Cookie", short: "COOKIE", fr: "biscuit", color: "#b45309", icon: "cookie" },
  sandwich: { id: "sandwich", label: "Sandwich", short: "SANDWICH", fr: "sandwich", color: "#d97706", icon: "sandwich" },

  // Mains, Proteins & Dishes (15)
  egg: { id: "egg", label: "Egg", short: "EGG", fr: "œuf", color: "#fef08a", icon: "egg" },
  omelette: { id: "omelette", label: "Omelette", short: "OMELETTE", fr: "omelette", color: "#facc15", icon: "omelette" },
  cheese: { id: "cheese", label: "Cheese", short: "CHEESE", fr: "fromage", color: "#fbbf24", icon: "cheese" },
  sausage: { id: "sausage", label: "Sausage", short: "SAUSAGE", fr: "saucisse", color: "#991b1b", icon: "sausage" },
  chicken: { id: "chicken", label: "Chicken", short: "CHICKEN", fr: "poulet", color: "#c2410c", icon: "chicken" },
  steak: { id: "steak", label: "Steak", short: "STEAK", fr: "steak", color: "#7f1d1d", icon: "steak" },
  fish: { id: "fish", label: "Fish", short: "FISH", fr: "poisson", color: "#0ea5e9", icon: "fish" },
  salmon: { id: "salmon", label: "Salmon", short: "SALMON", fr: "saumon", color: "#fb7185", icon: "salmon" },
  shrimp: { id: "shrimp", label: "Shrimp", short: "SHRIMP", fr: "crevette", color: "#fb923c", icon: "shrimp" },
  soup: { id: "soup", label: "Soup", short: "SOUP", fr: "soupe", color: "#ea580c", icon: "soup" },
  pasta: { id: "pasta", label: "Pasta", short: "PASTA", fr: "pâtes", color: "#eab308", icon: "pasta" },
  rice: { id: "rice", label: "Rice", short: "RICE", fr: "riz", color: "#e2e8f0", icon: "rice" },
  salad: { id: "salad", label: "Salad", short: "SALAD", fr: "salade", color: "#16a34a", icon: "salad" },
  pizza: { id: "pizza", label: "Pizza", short: "PIZZA", fr: "pizza", color: "#dc2626", icon: "pizza" },
  sauce: { id: "sauce", label: "Sauce", short: "SAUCE", fr: "sauce", color: "#b91c1c", icon: "sauce" },

  // Vegetables (16)
  carrot: { id: "carrot", label: "Carrot", short: "CARROT", fr: "carotte", color: "#f97316", icon: "carrot" },
  potato: { id: "potato", label: "Potato", short: "POTATO", fr: "pomme de terre", color: "#b45309", icon: "potato" },
  tomato: { id: "tomato", label: "Tomato", short: "TOMATO", fr: "tomate", color: "#ef4444", icon: "tomato" },
  onion: { id: "onion", label: "Onion", short: "ONION", fr: "oignon", color: "#a855f7", icon: "onion" },
  mushroom: { id: "mushroom", label: "Mushroom", short: "MUSHROOM", fr: "champignon", color: "#92400e", icon: "mushroom" },
  cucumber: { id: "cucumber", label: "Cucumber", short: "CUCUMBER", fr: "concombre", color: "#16a34a", icon: "cucumber" },
  lettuce: { id: "lettuce", label: "Lettuce", short: "LETTUCE", fr: "laitue", color: "#22c55e", icon: "lettuce" },
  corn: { id: "corn", label: "Corn", short: "CORN", fr: "maïs", color: "#facc15", icon: "corn" },
  pea: { id: "pea", label: "Peas", short: "PEAS", fr: "petits pois", color: "#22c55e", icon: "pea" },
  bean: { id: "bean", label: "Beans", short: "BEANS", fr: "haricots", color: "#78350f", icon: "bean" },
  spinach: { id: "spinach", label: "Spinach", short: "SPINACH", fr: "épinards", color: "#15803d", icon: "spinach" },
  leek: { id: "leek", label: "Leek", short: "LEEK", fr: "poireau", color: "#65a30d", icon: "leek" },
  beetroot: { id: "beetroot", label: "Beetroot", short: "BEETROOT", fr: "betterave", color: "#9f1239", icon: "beetroot" },
  radish: { id: "radish", label: "Radish", short: "RADISH", fr: "radis", color: "#e11d48", icon: "radish" },
  cabbage: { id: "cabbage", label: "Cabbage", short: "CABBAGE", fr: "chou", color: "#4ade80", icon: "cabbage" },
  avocado: { id: "avocado", label: "Avocado", short: "AVOCADO", fr: "avocat", color: "#15803d", icon: "avocado" },

  // Fruits (12)
  apple: { id: "apple", label: "Apple", short: "APPLE", fr: "pomme", color: "#dc2626", icon: "apple" },
  banana: { id: "banana", label: "Banana", short: "BANANA", fr: "banane", color: "#facc15", icon: "banana" },
  pear: { id: "pear", label: "Pear", short: "PEAR", fr: "poire", color: "#84cc16", icon: "pear" },
  lemon: { id: "lemon", label: "Lemon", short: "LEMON", fr: "citron", color: "#fde047", icon: "lemon" },
  peach: { id: "peach", label: "Peach", short: "PEACH", fr: "pêche", color: "#fb923c", icon: "peach" },
  melon: { id: "melon", label: "Melon", short: "MELON", fr: "melon", color: "#f59e0b", icon: "melon" },
  plum: { id: "plum", label: "Plum", short: "PLUM", fr: "prune", color: "#7e22ce", icon: "plum" },
  cherry: { id: "cherry", label: "Cherry", short: "CHERRY", fr: "cerise", color: "#be123c", icon: "cherry" },
  kiwi: { id: "kiwi", label: "Kiwi", short: "KIWI", fr: "kiwi", color: "#65a30d", icon: "kiwi" },
  grape: { id: "grape", label: "Grapes", short: "GRAPES", fr: "raisin", color: "#9333ea", icon: "grape" },
  apricot: { id: "apricot", label: "Apricot", short: "APRICOT", fr: "abricot", color: "#fb923c", icon: "apricot" },
  strawberry: { id: "strawberry", label: "Strawberry", short: "STRAWBERRY", fr: "fraise", color: "#e11d48", icon: "strawberry" },

  // Modifiers, Seasonings, Herbs & Spices (19)
  milk: { id: "milk", label: "Milk", short: "MILK", fr: "lait", color: "#3ec6e8", icon: "milk" },
  cream: { id: "cream", label: "Cream", short: "CREAM", fr: "crème", color: "#fef3c7", icon: "cream" },
  honey: { id: "honey", label: "Honey", short: "HONEY", fr: "miel", color: "#f59e0b", icon: "honey" },
  sugar: { id: "sugar", label: "Sugar", short: "SUGAR", fr: "sucre", color: "#f8fafc", icon: "sugar" },
  ice: { id: "ice", label: "Ice", short: "ICE", fr: "glaçons", color: "#38bdf8", icon: "ice" },
  butter: { id: "butter", label: "Butter", short: "BUTTER", fr: "beurre", color: "#fde047", icon: "butter" },
  jam: { id: "jam", label: "Jam", short: "JAM", fr: "confiture", color: "#e11d48", icon: "jam" },
  salt: { id: "salt", label: "Salt", short: "SALT", fr: "sel", color: "#cbd5e1", icon: "salt" },
  pepper: { id: "pepper", label: "Pepper", short: "PEPPER", fr: "poivre", color: "#334155", icon: "pepper" },
  garlic: { id: "garlic", label: "Garlic", short: "GARLIC", fr: "ail", color: "#f1f5f9", icon: "garlic" },
  oil: { id: "oil", label: "Oil", short: "OIL", fr: "huile", color: "#eab308", icon: "oil" },
  olive: { id: "olive", label: "Olive", short: "OLIVE", fr: "olive", color: "#4d7c0f", icon: "olive" },
  flour: { id: "flour", label: "Flour", short: "FLOUR", fr: "farine", color: "#fef3c7", icon: "flour" },
  chili: { id: "chili", label: "Chili", short: "CHILI", fr: "piment", color: "#dc2626", icon: "chili" },
  ginger: { id: "ginger", label: "Ginger", short: "GINGER", fr: "gingembre", color: "#ca8a04", icon: "ginger" },
  mint: { id: "mint", label: "Mint", short: "MINT", fr: "menthe", color: "#10b981", icon: "mint" },
  basil: { id: "basil", label: "Basil", short: "BASIL", fr: "basilic", color: "#16a34a", icon: "basil" },
  cinnamon: { id: "cinnamon", label: "Cinnamon", short: "CINNAMON", fr: "cannelle", color: "#92400e", icon: "cinnamon" },
  vinegar: { id: "vinegar", label: "Vinegar", short: "VINEGAR", fr: "vinaigre", color: "#7f1d1d", icon: "vinegar" },
  mustard: { id: "mustard", label: "Mustard", short: "MUSTARD", fr: "moutarde", color: "#ca8a04", icon: "mustard" },
  nut: { id: "nut", label: "Nuts", short: "NUTS", fr: "noix", color: "#92400e", icon: "nut" },

  // Serving Containers (HOUSE & HOME 1-2 — 6 containers)
  teacup: { id: "teacup", label: "Teacup", short: "TEACUP", fr: "tasse à thé", color: "#0ea5e9", icon: "teacup", container: true, prepPhrase: "in a teacup" },
  glass: { id: "glass", label: "Glass", short: "GLASS", fr: "verre", color: "#38bdf8", icon: "glass", container: true, prepPhrase: "in a glass" },
  bowl: { id: "bowl", label: "Bowl", short: "BOWL", fr: "bol", color: "#f97316", icon: "bowl_item", container: true, prepPhrase: "in a bowl" },
  plate: { id: "plate", label: "Plate", short: "PLATE", fr: "assiette", color: "#94a3b8", icon: "plate_item", container: true, prepPhrase: "on a plate" },
  jug: { id: "jug", label: "Jug", short: "JUG", fr: "carafe", color: "#2563eb", icon: "jug_item", container: true, prepPhrase: "in a jug" },
  bottle: { id: "bottle", label: "Bottle", short: "BOTTLE", fr: "bouteille", color: "#10b981", icon: "bottle", container: true, prepPhrase: "in a bottle" },
};

/**
 * 15 Taste, Temperature & State concepts (FOOD 3 + core culinary adjectives)
 * STRICTLY logical: e.g. CREAMY = cream ONLY (never butter!), HOT = heat/boil/simmer on hot dishes,
 * ICED/COLD = ice on drinks only, SPICY = chili/pepper/ginger on savoury dishes only!
 */
export const TASTE_CONCEPTS = {
  hot: { id: "hot", label: "HOT", fr: "chaud (fais chauffer !)", kind: "prep", preps: ["heat", "boil", "simmer"], mains: ["tea", "coffee", "cocoa", "soup", "broth", "pasta", "porridge", "rice", "sauce"] },
  toasted: { id: "toasted", label: "TOASTED", fr: "grillé (grille-pain !)", kind: "prep", preps: ["toast"], mains: ["bread", "croissant", "sandwich", "waffle"] },
  raw: { id: "raw", label: "RAW", fr: "cru (ne le cuis pas !)", kind: "no-prep", mains: ["carrot", "tomato", "cucumber", "mushroom", "salmon", "avocado", "cabbage", "radish", "apple", "pear", "spinach", "beetroot"] },
  iced: { id: "iced", label: "ICED", fr: "glacé (ajoute des glaçons)", kind: "mod", mods: ["ice"], mains: ["tea", "coffee", "lemonade", "water", "smoothie", "juice"] },
  cold: { id: "cold", label: "COLD", fr: "froid (ajoute des glaçons)", kind: "mod", mods: ["ice"], mains: ["tea", "lemonade", "water", "smoothie", "juice"] },
  sweet: { id: "sweet", label: "SWEET", fr: "sucré (miel, sucre ou confiture)", kind: "mod", mods: ["honey", "sugar", "jam"], mains: ["tea", "coffee", "cocoa", "lemonade", "porridge", "bread", "croissant", "waffle", "pancake", "banana", "pear", "peach", "melon", "cake", "pie", "smoothie", "apple", "apricot", "plum"] },
  salty: { id: "salty", label: "SALTY", fr: "salé (ajoute du sel)", kind: "mod", mods: ["salt"], mains: ["soup", "broth", "pasta", "rice", "egg", "omelette", "sausage", "chicken", "steak", "fish", "salmon", "shrimp", "potato", "carrot", "mushroom", "corn", "beetroot", "cabbage", "radish", "salad", "sauce", "avocado", "cheese", "leek", "spinach"] },
  sour: { id: "sour", label: "SOUR", fr: "acide (citron ou vinaigre)", kind: "mod", mods: ["lemon", "vinegar"], mains: ["lemonade", "salad", "sauce", "cabbage", "radish"] },
  spicy: { id: "spicy", label: "SPICY", fr: "épicé (piment, poivre ou gingembre)", kind: "mod", mods: ["chili", "pepper", "ginger"], mains: ["soup", "broth", "pasta", "egg", "omelette", "sausage", "chicken", "steak", "fish", "salmon", "shrimp", "potato", "mushroom", "corn", "beetroot", "cabbage", "radish", "salad", "sauce"] },
  creamy: { id: "creamy", label: "CREAMY", fr: "crémeux (ajoute de la crème !)", kind: "mod", mods: ["cream"], mains: ["pancake", "omelette", "cake", "apple", "pear", "banana", "broth", "mushroom", "soup", "pasta"] },
  fresh: { id: "fresh", label: "FRESH", fr: "frais (menthe ou basilic)", kind: "mod", mods: ["mint", "basil"], mains: ["melon", "peach", "pear", "soup", "pasta", "rice", "salad", "steak", "shrimp", "avocado", "potato"] },
  crunchy: { id: "crunchy", label: "CRUNCHY", fr: "croquant (ajoute des noix)", kind: "mod", mods: ["nut"], mains: ["porridge", "salad", "cake", "pie", "apple", "pear", "waffle", "pancake"] },
  bitter: { id: "bitter", label: "BITTER", fr: "amer (sans sucre ni miel !)", kind: "forbid", mods: ["honey", "sugar", "milk", "cream"], mains: ["coffee", "cocoa", "tea"] },
  juicy: { id: "juicy", label: "JUICY", fr: "juteux (bien frais)", kind: "flavor", mains: ["peach", "pear", "melon", "steak", "chicken", "apple", "plum", "apricot"] },
  ripe: { id: "ripe", label: "RIPE", fr: "mûr (à point)", kind: "flavor", mains: ["banana", "pear", "peach", "melon", "avocado", "apricot", "plum"] },
};

/**
 * 16 Continuous Kitchen Stages (4 per CEFR band: A1 P1-P4 -> A2 P5-P8 -> B1 P9-P12 -> B2+ P13-P16)
 * Every single one of the 32 Cooking Action Verbs gets its own central station!
 */
export const KITCHEN_STAGES = [
  // --- A1 (Paliers 1-4: LIGHTER, CLEANER TABLES: 8 to 10 stations max!) ---
  {
    id: "stage-1", index: 1, cefr: "A1",
    titleFr: "Palier 1 (A1) · Café du QG", titleEn: "Hero HQ Café",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 48, enableRoamer: false,
    mains: ["tea", "coffee", "lemonade"],
    preps: ["heat"],
    mods: ["milk", "honey"],
    sides: ["muffin", "croissant"],
    prepRate: 0.45, maxMods: 1, negationRate: 0.0, sideRate: 0.35, twistRate: 0.0, conceptRate: 0.25,
  },
  {
    id: "stage-2", index: 2, cefr: "A1",
    titleFr: "Palier 2 (A1) · Petit-Déjeuner", titleEn: "Morning Bakery",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 46, enableRoamer: false,
    mains: ["bread", "waffle", "sandwich"],
    preps: ["toast", "spread"],
    mods: ["butter", "jam", "plate"],
    sides: ["apple", "cookie"],
    prepRate: 0.65, maxMods: 1, negationRate: 0.15, sideRate: 0.4, twistRate: 0.0, conceptRate: 0.3,
  },
  {
    id: "stage-3", index: 3, cefr: "A1",
    titleFr: "Palier 3 (A1+) · Verger & Fruits", titleEn: "Hero Orchard",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 44, enableRoamer: false,
    mains: ["banana", "pear", "peach"],
    preps: ["peel", "slice"],
    mods: ["sugar", "honey", "bowl"],
    sides: ["cherry", "strawberry"],
    prepRate: 0.7, maxMods: 1, negationRate: 0.2, sideRate: 0.4, twistRate: 0.0, conceptRate: 0.35,
  },
  {
    id: "stage-4", index: 4, cefr: "A1",
    titleFr: "Palier 4 (A1+) · Potager & Bols", titleEn: "Garden Kitchen",
    ordersNeeded: 4, maxCustomers: 2, patienceSec: 43, enableRoamer: false,
    mains: ["porridge", "soup", "salad"],
    preps: ["stir", "sprinkle"],
    mods: ["salt", "oil", "nut"],
    sides: ["carrot", "tomato"],
    prepRate: 0.75, maxMods: 1, negationRate: 0.25, sideRate: 0.45, twistRate: 0.0, conceptRate: 0.4,
  },

  // --- A2 (Paliers 5-8: Full variety, still crisp & punchy!) ---
  {
    id: "stage-5", index: 5, cefr: "A2",
    titleFr: "Palier 5 (A2) · Bistro de Londres", titleEn: "London Bistro",
    ordersNeeded: 5, maxCustomers: 2, patienceSec: 42, enableRoamer: true,
    mains: ["soup", "pasta", "egg", "sausage"],
    preps: ["boil", "fry"],
    mods: ["salt", "pepper", "garlic", "oil"],
    sides: ["tomato", "onion", "bread"],
    prepRate: 0.8, maxMods: 2, negationRate: 0.3, sideRate: 0.45, twistRate: 0.0, conceptRate: 0.45,
  },
  {
    id: "stage-6", index: 6, cefr: "A2",
    titleFr: "Palier 6 (A2) · Four & Boulangerie", titleEn: "Hero Bakery",
    ordersNeeded: 5, maxCustomers: 2, patienceSec: 41, enableRoamer: true,
    mains: ["pizza", "dough", "pie", "cake"],
    preps: ["bake", "knead"],
    mods: ["flour", "butter", "sugar", "plate"],
    sides: ["plum", "grape", "cookie"],
    prepRate: 0.8, maxMods: 2, negationRate: 0.3, sideRate: 0.45, twistRate: 0.12, conceptRate: 0.45,
  },
  {
    id: "stage-7", index: 7, cefr: "A2",
    titleFr: "Palier 7 (A2+) · Brunch & Fromage", titleEn: "Brunch Counter",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 40, enableRoamer: true,
    mains: ["pancake", "omelette", "cheese", "carrot"],
    preps: ["whisk", "grate"],
    mods: ["milk", "cream", "butter", "salt"],
    sides: ["avocado", "strawberry", "toast"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.15, conceptRate: 0.5,
  },
  {
    id: "stage-8", index: 8, cefr: "A2",
    titleFr: "Palier 8 (A2+) · Rôtisserie du Port", titleEn: "Harbour Roast",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 39, enableRoamer: true,
    mains: ["chicken", "potato", "mushroom", "corn"],
    preps: ["chop", "roast"],
    mods: ["garlic", "pepper", "oil", "salt"],
    sides: ["lettuce", "pea", "bean"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.5, twistRate: 0.16, conceptRate: 0.5,
  },

  // --- B1 (Paliers 9-12: Simple, natural, polite English sentences — playable!) ---
  {
    id: "stage-9", index: 9, cefr: "B1",
    titleFr: "Palier 9 (B1) · Vapeur & Smoothies", titleEn: "Steam & Blend Bar",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 40, enableRoamer: true,
    mains: ["leek", "spinach", "smoothie", "apricot"],
    preps: ["steam", "blend"],
    mods: ["salt", "honey", "ice", "glass"],
    sides: ["grape", "peach", "water"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.18, conceptRate: 0.55,
  },
  {
    id: "stage-10", index: 10, cefr: "B1",
    titleFr: "Palier 10 (B1) · Pâtes & Mortier", titleEn: "Pasta & Spice Lab",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 39, enableRoamer: true,
    mains: ["pasta", "rice", "avocado", "potato"],
    preps: ["drain", "crush"],
    mods: ["garlic", "olive", "basil", "bowl"],
    sides: ["tomato", "onion", "bean"],
    prepRate: 0.85, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.18, conceptRate: 0.55,
  },
  {
    id: "stage-11", index: 11, cefr: "B1",
    titleFr: "Palier 11 (B1+) · Pâtisserie Fine", titleEn: "Sweet Studio",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 39, enableRoamer: true,
    mains: ["cake", "apple", "pear", "banana"],
    preps: ["sift", "caramelise"],
    mods: ["flour", "sugar", "cinnamon", "cream"],
    sides: ["plum", "cherry", "nut"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.35, sideRate: 0.45, twistRate: 0.2, conceptRate: 0.55,
  },
  {
    id: "stage-12", index: 12, cefr: "B1",
    titleFr: "Palier 12 (B1+) · Table Épicée", titleEn: "Spice Bistro",
    ordersNeeded: 5, maxCustomers: 3, patienceSec: 38, enableRoamer: true,
    mains: ["steak", "salad", "shrimp", "soup"],
    preps: ["season", "garnish"],
    mods: ["chili", "ginger", "basil", "mustard"],
    sides: ["radish", "cucumber", "lemon"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.4, sideRate: 0.5, twistRate: 0.2, conceptRate: 0.6,
  },

  // --- B2+ (Paliers 13-16: Natural Chef-Table sentences, max 3-4 playable steps!) ---
  {
    id: "stage-13", index: 13, cefr: "B2",
    titleFr: "Palier 13 (B2) · Haute Cuisine", titleEn: "London Chef Table",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 38, enableRoamer: true,
    mains: ["broth", "steak", "mushroom", "beetroot"],
    preps: ["simmer", "sear"],
    mods: ["garlic", "pepper", "cream", "salt"],
    sides: ["leek", "spinach", "radish"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.4, sideRate: 0.5, twistRate: 0.22, conceptRate: 0.6,
  },
  {
    id: "stage-14", index: 14, cefr: "B2",
    titleFr: "Palier 14 (B2) · Poissons & Pochage", titleEn: "Thames Seafood",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 38, enableRoamer: true,
    mains: ["fish", "salmon", "egg", "chicken"],
    preps: ["fillet", "poach"],
    mods: ["lemon", "butter", "vinegar", "plate"],
    sides: ["pea", "leek", "spinach"],
    prepRate: 0.9, maxMods: 2, negationRate: 0.4, sideRate: 0.5, twistRate: 0.22, conceptRate: 0.6,
  },
  {
    id: "stage-15", index: 15, cefr: "B2",
    titleFr: "Palier 15 (B2+) · Saveurs du Monde", titleEn: "Flavour Studio",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 37, enableRoamer: true,
    mains: ["chicken", "shrimp", "apricot", "plum"],
    preps: ["marinate", "glaze"],
    mods: ["honey", "chili", "ginger", "oil"],
    sides: ["avocado", "beetroot", "cabbage"],
    prepRate: 0.95, maxMods: 2, negationRate: 0.45, sideRate: 0.5, twistRate: 0.24, conceptRate: 0.65,
  },
  {
    id: "stage-16", index: 16, cefr: "B2",
    titleFr: "Palier 16 (B2+) · Maître Étoilé", titleEn: "Master Kitchen",
    ordersNeeded: 6, maxCustomers: 3, patienceSec: 36, enableRoamer: true,
    mains: ["sauce", "broth", "cabbage", "radish"],
    preps: ["reduce", "ferment"],
    mods: ["vinegar", "salt", "chili", "bottle"],
    sides: ["beetroot", "olive", "garlic"],
    prepRate: 0.95, maxMods: 2, negationRate: 0.45, sideRate: 0.5, twistRate: 0.24, conceptRate: 0.65,
  },
];

// Idiomatic English culinary verb pairings so EVERY order reads like 100% authentic English!
const NATURAL_PREPS = {
  tea: ["heat", "pour"],
  coffee: ["heat", "pour"],
  cocoa: ["heat", "pour"],
  lemonade: ["pour"],
  water: ["pour", "stir"],
  smoothie: ["blend", "pour"],
  broth: ["simmer", "reduce", "boil", "stir"],
  bread: ["toast", "spread", "slice"],
  toast: ["spread", "toast"],
  croissant: ["heat"],
  sandwich: ["toast", "spread"],
  waffle: ["toast", "bake"],
  banana: ["peel", "slice", "blend", "caramelise"],
  pear: ["peel", "slice", "poach", "caramelise"],
  peach: ["peel", "slice", "blend", "poach"],
  melon: ["peel", "slice"],
  porridge: ["stir", "sprinkle", "boil"],
  soup: ["stir", "sprinkle", "boil", "season", "garnish", "simmer"],
  salad: ["sprinkle", "season", "garnish", "marinate"],
  pasta: ["boil", "drain"],
  egg: ["boil", "fry", "poach", "whisk"],
  sausage: ["fry", "boil", "roast"],
  pizza: ["bake"],
  dough: ["knead", "bake"],
  pie: ["bake"],
  cake: ["bake", "sift", "glaze"],
  pancake: ["whisk", "fry"],
  omelette: ["whisk", "fry"],
  cheese: ["grate"],
  carrot: ["grate", "peel", "slice", "chop", "roast"],
  chicken: ["roast", "poach", "marinate", "glaze", "sear"],
  potato: ["chop", "roast", "crush", "peel", "boil"],
  mushroom: ["chop", "roast", "sear"],
  corn: ["roast", "boil"],
  leek: ["steam", "chop", "simmer"],
  spinach: ["steam", "blend"],
  apricot: ["blend", "glaze", "poach"],
  rice: ["drain", "steam", "boil", "simmer", "stir", "sprinkle"],
  avocado: ["crush", "slice"],
  apple: ["caramelise", "peel", "slice", "bake"],
  onion: ["caramelise", "chop", "fry"],
  steak: ["season", "garnish", "sear"],
  shrimp: ["season", "garnish", "marinate", "sear"],
  beetroot: ["simmer", "sear", "roast"],
  fish: ["fillet", "poach", "sear"],
  salmon: ["fillet", "poach", "glaze", "marinate"],
  plum: ["glaze", "marinate", "poach"],
  sauce: ["reduce", "simmer", "stir"],
  cabbage: ["ferment", "chop", "steam"],
  radish: ["ferment", "slice"],
};

// Strict culinary modifier compatibility: ZERO weird pairings (never "lemonade + milk", "pizza + sugar", "leek + ice", etc.)
const ALLOWED_MODS_BY_MAIN = {
  tea: ["milk", "honey", "ice", "sugar", "lemon", "mint", "teacup", "glass"],
  coffee: ["milk", "honey", "ice", "sugar", "cream", "teacup"],
  cocoa: ["milk", "honey", "sugar", "cream", "cinnamon", "teacup"],
  lemonade: ["honey", "ice", "sugar", "mint", "glass"],
  smoothie: ["honey", "ice", "mint", "glass", "jug"],
  bread: ["butter", "jam", "honey", "plate"],
  croissant: ["butter", "jam", "honey", "plate"],
  sandwich: ["butter", "mustard", "plate"],
  waffle: ["butter", "jam", "honey", "sugar", "cream", "plate"],
  banana: ["sugar", "honey", "cinnamon", "cream", "bowl"],
  pear: ["sugar", "honey", "mint", "cinnamon", "cream", "butter", "bowl", "plate"],
  peach: ["sugar", "honey", "mint", "bowl"],
  melon: ["sugar", "honey", "mint", "bowl"],
  porridge: ["honey", "sugar", "milk", "cream", "butter", "cinnamon", "nut", "bowl"],
  soup: ["salt", "pepper", "garlic", "oil", "chili", "ginger", "basil", "cream", "bowl"],
  salad: ["salt", "oil", "nut", "vinegar", "lemon", "basil", "mustard", "bowl", "plate"],
  rice: ["salt", "oil", "garlic", "olive", "basil", "bowl"],
  pasta: ["salt", "pepper", "garlic", "oil", "olive", "basil", "cream", "bowl"],
  egg: ["salt", "pepper", "oil", "butter", "vinegar", "plate"],
  sausage: ["salt", "pepper", "garlic", "oil", "mustard", "plate"],
  pizza: ["flour", "oil", "basil", "plate"],
  dough: ["flour", "butter", "salt", "oil"],
  pie: ["flour", "butter", "sugar", "cinnamon", "cream", "plate"],
  cake: ["flour", "butter", "sugar", "cinnamon", "cream", "plate"],
  pancake: ["milk", "cream", "butter", "honey", "sugar", "jam", "plate"],
  omelette: ["cream", "butter", "salt", "pepper", "garlic", "plate"],
  cheese: ["butter", "salt", "pepper", "plate"],
  carrot: ["salt", "oil", "butter", "pepper", "garlic"],
  chicken: ["garlic", "pepper", "oil", "salt", "honey", "chili", "ginger", "lemon", "butter", "plate"],
  potato: ["garlic", "pepper", "oil", "salt", "olive", "basil", "butter", "bowl"],
  mushroom: ["garlic", "pepper", "oil", "salt", "cream", "butter"],
  corn: ["salt", "pepper", "oil", "butter"],
  leek: ["salt", "oil", "butter", "cream"],
  spinach: ["salt", "oil", "garlic", "cream"],
  apricot: ["honey", "ice", "sugar", "ginger", "glass"],
  avocado: ["garlic", "olive", "basil", "salt", "lemon", "bowl"],
  apple: ["flour", "sugar", "cinnamon", "cream", "butter"],
  steak: ["chili", "ginger", "basil", "mustard", "garlic", "pepper", "salt", "cream", "plate"],
  shrimp: ["chili", "ginger", "basil", "garlic", "oil", "honey", "lemon"],
  broth: ["garlic", "pepper", "cream", "salt", "chili", "vinegar", "bottle"],
  beetroot: ["garlic", "pepper", "salt", "oil", "vinegar"],
  fish: ["lemon", "butter", "salt", "pepper", "plate"],
  salmon: ["lemon", "butter", "salt", "pepper", "plate"],
  plum: ["honey", "ginger", "sugar", "cinnamon"],
  sauce: ["vinegar", "salt", "chili", "garlic", "pepper", "bottle"],
  cabbage: ["vinegar", "salt", "chili"],
  radish: ["vinegar", "salt", "chili"],
};

// Full instant French gloss dictionary for clickable words in English tickets!
// Keeps dotted glosses on meaningful vocabulary (foods, verbs, tastes, containers, negations) — not noise like "a"/"in"
export const CLICKABLE_GLOSSARY = (() => {
  const dict = {
    no: "sans",
    not: "pas (ne mets pas !)",
    without: "sans",
    actually: "en fait (changement !)",
    first: "d'abord (étape 1)",
    then: "ensuite / puis (étape 2)",
    before: "avant (à faire en premier !)",
    after: "après (à faire en second !)",
  };
  for (const pv of Object.values(PREP_VERBS)) {
    dict[pv.id] = pv.fr;
    dict[pv.label.toLowerCase()] = pv.fr;
    dict[pv.past.toLowerCase()] = pv.fr;
  }
  for (const it of Object.values(KITCHEN_ITEMS)) {
    dict[it.id] = it.fr;
    dict[it.label.toLowerCase()] = it.fr;
    dict[it.short.toLowerCase()] = it.fr;
  }
  for (const tc of Object.values(TASTE_CONCEPTS)) {
    dict[tc.id] = tc.fr;
    dict[tc.label.toLowerCase()] = tc.fr;
  }
  return dict;
})();

export function getLexiconCount() {
  return (
    Object.keys(PREP_VERBS).length +
    Object.keys(KITCHEN_ITEMS).length +
    Object.keys(TASTE_CONCEPTS).length
  );
}

/**
 * Generates an ULTRA-SHORT, 100%-English scannable Overcooked order (3-7 words!)
 * Optionally replaces an explicit verb or modifier with a TASTE/STATE CONCEPT
 * (e.g. "HOT coffee", "ICED tea", "SWEET porridge", "SPICY soup", "RAW carrot", "BITTER coffee")
 * so students actively COMPREHEND English rather than matching letters!
 */
// Verbs whose grammatical English object is a topping/ingredient ("SPREAD butter on bread", "SPRINKLE salt on soup", "SIFT flour for cake")
const PREP_TOPPING_RULES = {
  spread: { mods: ["butter", "jam", "honey"], prepWord: "on" },
  sprinkle: { mods: ["salt", "nut", "sugar", "cinnamon"], prepWord: "on" },
  sift: { mods: ["flour", "sugar"], prepWord: "for" },
};

const SWEET_ITEMS = new Set([
  "banana", "pear", "peach", "melon", "porridge", "pie", "cake", "pancake", "waffle",
  "smoothie", "apricot", "apple", "plum", "cherry", "strawberry", "grape", "kiwi",
  "muffin", "croissant", "brownie", "cookie",
]);
const SAVOURY_ITEMS = new Set([
  "soup", "pasta", "egg", "sausage", "pizza", "dough", "omelette", "cheese", "carrot",
  "chicken", "potato", "mushroom", "corn", "leek", "spinach", "rice", "avocado", "steak",
  "salad", "shrimp", "broth", "beetroot", "fish", "salmon", "sauce", "cabbage", "radish",
  "sandwich", "tomato", "onion", "cucumber", "lettuce", "pea", "bean", "olive", "garlic",
]);

function isSideCompatible(mainId, sideId) {
  if (SAVOURY_ITEMS.has(mainId) && SWEET_ITEMS.has(sideId)) return false;
  if (SWEET_ITEMS.has(mainId) && SAVOURY_ITEMS.has(sideId)) return false;
  return true;
}

function buildSingleKitchenOrder(stage, rng, existingIds = new Set()) {
  const mains = stage.mains;
  const mods = stage.mods;
  const sides = stage.sides;
  const preps = stage.preps;

  const freshMains = mains.filter((m) => !existingIds.has(m));
  const mainPool = freshMains.length ? freshMains : mains;
  const mainId = mainPool[Math.floor(rng() * mainPool.length)];
  const mainMeta = KITCHEN_ITEMS[mainId];

  // Filter stage mods to ONLY those that are 100% culinarily logical for this main!
  const allowedList = ALLOWED_MODS_BY_MAIN[mainId];
  const compatMods = allowedList ? mods.filter((m) => allowedList.includes(m)) : [...mods];

  // Pick idiomatic cooking/prep verb — STRICTLY NO incompatible fallback (e.g. NEVER "HEAT lemonade"!)
  // Also ensure topping-verbs (SPREAD / SPRINKLE / SIFT) only trigger when a matching topping exists on this stage!
  let requiredPrep = null;
  const allowedPreps = preps.filter((p) => {
    if (NATURAL_PREPS[mainId] && !NATURAL_PREPS[mainId].includes(p)) return false;
    const rule = PREP_TOPPING_RULES[p];
    if (rule && !compatMods.some((m) => rule.mods.includes(m))) return false;
    return true;
  });
  if (rng() < stage.prepRate && allowedPreps.length) {
    requiredPrep = allowedPreps[Math.floor(rng() * allowedPreps.length)];
  }

  // Decide concept mode using STRICT per-concept culinary whitelist (`tc.mains`)!
  const useConcept = rng() < (stage.conceptRate || 0);
  let prepConcept = null; // "hot" | "toasted" | "raw"
  let modConcept = null;  // { id, label, fr, acceptedMods }
  let bitterConcept = false;
  let flavorConcept = null; // "juicy" | "ripe"

  if (useConcept) {
    if (requiredPrep && TASTE_CONCEPTS.hot.preps.includes(requiredPrep) && TASTE_CONCEPTS.hot.mains.includes(mainId) && rng() < 0.45) {
      prepConcept = "hot";
    } else if (requiredPrep === "toast" && TASTE_CONCEPTS.toasted.mains.includes(mainId) && rng() < 0.5) {
      prepConcept = "toasted";
    } else if (!requiredPrep && TASTE_CONCEPTS.raw.mains.includes(mainId) && rng() < 0.45) {
      prepConcept = "raw";
    }
  }

  const requiredMods = [];
  const requiredConceptGroups = [];
  const usedModIds = new Set();

  // If the chosen verb is a topping-object verb (SPREAD / SPRINKLE / SIFT), pick its exact grammatical topping first!
  let verbObjectMod = null;
  const toppingRule = requiredPrep ? PREP_TOPPING_RULES[requiredPrep] : null;
  if (toppingRule) {
    const validToppings = compatMods.filter((m) => toppingRule.mods.includes(m));
    verbObjectMod = validToppings[Math.floor(rng() * validToppings.length)];
    requiredMods.push(verbObjectMod);
    usedModIds.add(verbObjectMod);
  }

  // Check ONLY taste/temperature concepts valid for BOTH this main AND this stage's remaining compatible mods!
  const candidateModConcepts = [];
  if (useConcept && !toppingRule) {
    for (const tc of Object.values(TASTE_CONCEPTS)) {
      if (tc.kind !== "mod") continue;
      if (tc.mains && !tc.mains.includes(mainId)) continue;
      if (prepConcept === "hot" && (tc.id === "iced" || tc.id === "cold")) continue;
      const matching = compatMods.filter((m) => tc.mods.includes(m) && !usedModIds.has(m));
      if (matching.length > 0) {
        candidateModConcepts.push({ ...tc, acceptedMods: matching });
      }
    }
  }

  if (candidateModConcepts.length && rng() < 0.68) {
    const picked = candidateModConcepts[Math.floor(rng() * candidateModConcepts.length)];
    modConcept = picked;
    requiredConceptGroups.push({
      conceptId: picked.id,
      label: picked.label,
      fr: picked.fr,
      acceptedMods: picked.acceptedMods,
    });
    for (const m of picked.acceptedMods) usedModIds.add(m);
  } else if (
    useConcept &&
    !toppingRule &&
    TASTE_CONCEPTS.bitter.mains.includes(mainId) &&
    compatMods.some((m) => ["honey", "sugar"].includes(m)) &&
    rng() < 0.35
  ) {
    bitterConcept = true;
  }

  // Optionally add an authentic appetizing flavor word (JUICY / RIPE) when no conflicting concept is active
  if (!prepConcept && !modConcept && !bitterConcept && !toppingRule && rng() < 0.28) {
    const flavorCands = ["juicy", "ripe"].filter((fid) => TASTE_CONCEPTS[fid].mains.includes(mainId));
    if (flavorCands.length) {
      flavorConcept = flavorCands[Math.floor(rng() * flavorCands.length)];
    }
  }

  // Pick optional side strictly compatible (sweet with sweet, savoury with savoury — never "pizza + plum" or "leek + grape"!)
  const compatSides = sides.filter((s) => isSideCompatible(mainId, s));
  const wantsSide = compatSides.length > 0 && rng() < stage.sideRate;
  const sideId = wantsSide ? compatSides[Math.floor(rng() * compatSides.length)] : null;
  const sideMeta = sideId ? KITCHEN_ITEMS[sideId] : null;

  // Keep every order achievable & snappy: if both prep + side are active, max 1 modifier!
  const allowTwoMods = stage.maxMods >= 2 && !(requiredPrep && sideId);
  const targetModCount = allowTwoMods && rng() < 0.42 ? 2 : 1;
  const remainingPool = compatMods.filter((m) => {
    if (usedModIds.has(m)) return false;
    if (bitterConcept && ["honey", "sugar", "milk", "cream"].includes(m)) return false;
    if (prepConcept === "hot" && m === "ice") return false;
    if (requiredPrep === "heat" && m === "ice") return false;
    return true;
  }).sort(() => rng() - 0.5);

  while (requiredMods.length + requiredConceptGroups.length < targetModCount && remainingPool.length > 0) {
    const m = remainingPool.shift();
    requiredMods.push(m);
    usedModIds.add(m);
  }

  // Forbidden modifiers = any stage mod not required & not part of an accepted concept group
  const allowedSet = new Set(requiredMods);
  for (const g of requiredConceptGroups) {
    for (const m of g.acceptedMods) allowedSet.add(m);
  }
  const forbiddenMods = mods.filter((m) => !allowedSet.has(m));

  // Optional explicit "NO X" trap — ONLY pick a plausible compatible mod (never "CARAMELISE without sugar"!)
  const explicitNoCandidates = forbiddenMods.filter(
    (m) => compatMods.includes(m) && !KITCHEN_ITEMS[m]?.container && !(requiredPrep === "caramelise" && m === "sugar")
  );
  const explicitNoMod = !bitterConcept && explicitNoCandidates.length && rng() < stage.negationRate
    ? explicitNoCandidates[0]
    : null;

  // Format prompt according to CEFR progression:
  //  - A1 / A2: ultra-short direct commands ("HOT coffee + milk!", "SPREAD butter on bread!", "BOIL pasta + garlic, NO pepper!")
  //  - B1 / B2: simple, natural, polite English sentences ("Can you SIFT flour for the cake?", "Could you SEAR the steak with pepper?")
  const prepMeta = requiredPrep ? PREP_VERBS[requiredPrep] : null;
  const adjPrefix = [];
  if (prepConcept) adjPrefix.push(TASTE_CONCEPTS[prepConcept].label);
  if (modConcept) adjPrefix.push(modConcept.label);
  if (bitterConcept) adjPrefix.push("BITTER");
  if (flavorConcept) adjPrefix.push(TASTE_CONCEPTS[flavorConcept].label);

  const otherSeasonings = requiredMods.filter((m) => m !== verbObjectMod && !KITCHEN_ITEMS[m]?.container);
  const explicitContainers = requiredMods.filter((m) => KITCHEN_ITEMS[m]?.container);
  const isSentenceTier = stage.cefr === "B1" || stage.cefr === "B2";

  let prompt = "";
  if (isSentenceTier) {
    const adjStr = adjPrefix.length ? `${adjPrefix.join(" ")} ` : "";
    const dishPhrase = `${adjStr}${mainMeta.label.toLowerCase()}`;
    const extras = otherSeasonings.map((mId) => KITCHEN_ITEMS[mId].label.toLowerCase());
    if (sideMeta) extras.push(sideMeta.label.toLowerCase());
    const withPart = extras.length ? ` with ${extras.join(" and ")}` : "";
    const containerPart = explicitContainers.length ? ` ${KITCHEN_ITEMS[explicitContainers[0]].prepPhrase}` : "";
    const noPart = explicitNoMod
      ? (rng() < 0.5 ? `, without ${KITCHEN_ITEMS[explicitNoMod].label.toLowerCase()}` : `, no ${KITCHEN_ITEMS[explicitNoMod].label.toLowerCase()}`)
      : "";

    if (prepMeta && toppingRule && verbObjectMod) {
      // Idiomatic topping-object sentence: "Can you SIFT flour for the cake?"
      const topName = KITCHEN_ITEMS[verbObjectMod].label.toLowerCase();
      const openers = [
        `Can you ${prepMeta.label} ${topName} ${toppingRule.prepWord} the ${dishPhrase}`,
        `Could you ${prepMeta.label} ${topName} ${toppingRule.prepWord} the ${dishPhrase}`,
        `Please ${prepMeta.label} ${topName} ${toppingRule.prepWord} the ${dishPhrase}`,
      ];
      const opener = openers[Math.floor(rng() * openers.length)];
      const endPunct = opener.startsWith("Please") ? "!" : "?";
      prompt = `${opener}${withPart}${containerPart}${noPart}${endPunct}`;
    } else if (prepMeta && !prepConcept) {
      const openers = stage.cefr === "B2"
        ? [
            `Could you ${prepMeta.label} the ${dishPhrase}`,
            `Please ${prepMeta.label} the ${dishPhrase}`,
            `Can you ${prepMeta.label} the ${dishPhrase}`,
          ]
        : [
            `Can you ${prepMeta.label} the ${dishPhrase}`,
            `Please ${prepMeta.label} the ${dishPhrase}`,
            `Could you ${prepMeta.label} the ${dishPhrase}`,
          ];
      const opener = openers[Math.floor(rng() * openers.length)];
      const endPunct = opener.startsWith("Please") ? "!" : "?";
      prompt = `${opener}${withPart}${containerPart}${noPart}${endPunct}`;
    } else {
      const openers = stage.cefr === "B2"
        ? [`I'll have ${dishPhrase}`, `Could I get ${dishPhrase}`, `I'd love ${dishPhrase}`]
        : [`I'd like ${dishPhrase}`, `Can I have ${dishPhrase}`, `I'll have ${dishPhrase}`];
      const opener = openers[Math.floor(rng() * openers.length)];
      const endPunct = opener.startsWith("I") ? ", please!" : ", please?";
      prompt = `${opener}${withPart}${containerPart}${noPart}${endPunct}`;
    }
  } else {
    const chunks = [];
    if (prepMeta && toppingRule && verbObjectMod) {
      // Idiomatic A1/A2 topping-object command: "SPREAD butter on bread!", "SPRINKLE nuts on porridge!"
      const topName = KITCHEN_ITEMS[verbObjectMod].label.toLowerCase();
      chunks.push(`${prepMeta.label} ${topName} ${toppingRule.prepWord} ${mainMeta.label.toLowerCase()}`);
    } else if (prepMeta && !prepConcept) {
      const prefixStr = adjPrefix.length ? `${adjPrefix.join(" ")} ` : "";
      chunks.push(`${prepMeta.label} ${prefixStr}${mainMeta.label.toLowerCase()}`);
    } else if (adjPrefix.length) {
      chunks.push(`${adjPrefix.join(" ")} ${mainMeta.label.toLowerCase()}`);
    } else {
      chunks.push(mainMeta.label);
    }
    for (const mId of otherSeasonings) {
      chunks.push(`+ ${KITCHEN_ITEMS[mId].label.toLowerCase()}`);
    }
    if (sideMeta) {
      chunks.push(`+ ${sideMeta.label.toLowerCase()}`);
    }
    for (const cId of explicitContainers) {
      const cm = KITCHEN_ITEMS[cId];
      chunks.push(cm.prepPhrase || `+ ${cm.label.toLowerCase()}`);
    }
    prompt = chunks.join(" ");
    if (explicitNoMod) {
      prompt += `, NO ${KITCHEN_ITEMS[explicitNoMod].label.toLowerCase()}`;
    }
    prompt += "!";
  }

  // Optional ULTRA-SHORT live twist on A2+/B1/B2 — only if order isn't already packed!
  let twistPrompt = null;
  let twistRequiredMods = null;
  let twistForbiddenMods = null;
  if (rng() < stage.twistRate && requiredMods.length <= 1) {
    const twistMod = forbiddenMods.find(
      (m) =>
        compatMods.includes(m) &&
        m !== explicitNoMod &&
        !(bitterConcept && ["honey", "sugar", "milk", "cream"].includes(m)) &&
        !((prepConcept === "hot" || requiredPrep === "heat") && m === "ice")
    );
    if (twistMod) {
      twistRequiredMods = [...requiredMods, twistMod];
      twistForbiddenMods = forbiddenMods.filter((m) => m !== twistMod);
      const tMeta = KITCHEN_ITEMS[twistMod];
      const addStr = tMeta.container ? tMeta.prepPhrase : (isSentenceTier ? `add ${tMeta.label.toLowerCase()}` : `+ ${tMeta.label.toLowerCase()}`);
      twistPrompt = `${prompt.slice(0, -1)} — actually, ${addStr}!`;
    }
  }

  const targetWords = [mainMeta.label];
  const practicedStationKeys = [mainId];
  if (prepMeta) {
    targetWords.push(prepMeta.label.toLowerCase());
    practicedStationKeys.push(prepMeta.id);
  }
  if (prepConcept) targetWords.push(prepConcept);
  if (modConcept) {
    targetWords.push(modConcept.id);
    for (const m of modConcept.acceptedMods) practicedStationKeys.push(m);
  }
  if (bitterConcept) targetWords.push("bitter");
  if (flavorConcept) targetWords.push(flavorConcept);
  for (const mId of requiredMods) {
    targetWords.push(KITCHEN_ITEMS[mId].label);
    practicedStationKeys.push(mId);
  }
  if (sideMeta) {
    targetWords.push(sideMeta.label);
    practicedStationKeys.push(sideId);
  }

  return {
    id: mainId,
    stageId: stage.id,
    level: stage.cefr,
    prompt,
    activePrompt: prompt,
    twistPrompt,
    twistDelay: 4.5,
    hasTwisted: false,
    requiredMain: mainId,
    requiredPrep,
    prepConcept,
    bitterConcept,
    flavorConcept,
    requiredConceptGroups,
    activeRequiredMods: requiredMods,
    activeForbiddenMods: forbiddenMods,
    requiredSide: sideId,
    targetWords,
    practicedStationKeys,
    twistRequiredMods,
    twistForbiddenMods,
  };
}

// Authentic 2-step Overcooked cooking sequences on stages whose 2 central islands form a real recipe!
const ORDERED_PREP_SEQUENCES = {
  "stage-3": { mains: ["banana", "pear", "peach"], seq: ["peel", "slice"] },
  "stage-6": { mains: ["dough"], seq: ["knead", "bake"] },
  "stage-8": { mains: ["potato", "mushroom"], seq: ["chop", "roast"] },
  "stage-12": { mains: ["steak", "salad", "shrimp", "soup"], seq: ["season", "garnish"] },
  "stage-14": { mains: ["fish", "salmon"], seq: ["fillet", "poach"] },
  "stage-15": { mains: ["chicken", "shrimp"], seq: ["marinate", "glaze"] },
};

// Realistic BEFORE/AFTER seasoning recipes on all other stages (A2 -> B2+)
const BEFORE_ONLY_MODS = new Set(["flour", "milk", "sugar", "cinnamon"]); // naturally mixed BEFORE cooking
const AFTER_ONLY_MODS = new Set(["ice", "cream", "oil", "basil", "vinegar", "mustard"]); // naturally added AFTER cooking

function buildOrderedRecipeOrder(stage, rng, existingIds = new Set()) {
  if (stage.index < 3) return null;
  const mods = stage.mods;
  const seqSpec = ORDERED_PREP_SEQUENCES[stage.id];

  // Mode 1: Two-Prep Sequential Recipe (e.g. PEEL -> SLICE, KNEAD -> BAKE, CHOP -> ROAST, FILLET -> POACH, MARINATE -> GLAZE)
  if (seqSpec) {
    const fresh = seqSpec.mains.filter((m) => !existingIds.has(m));
    const pool = fresh.length ? fresh : seqSpec.mains;
    const mainId = pool[Math.floor(rng() * pool.length)];
    const mainMeta = KITCHEN_ITEMS[mainId];
    const [p1, p2] = seqSpec.seq;
    const pv1 = PREP_VERBS[p1];
    const pv2 = PREP_VERBS[p2];

    const allowedList = ALLOWED_MODS_BY_MAIN[mainId];
    const compatMods = (allowedList ? mods.filter((m) => allowedList.includes(m)) : [...mods])
      .filter((m) => !KITCHEN_ITEMS[m]?.container);
    const optMod = compatMods.length && rng() < 0.55 ? compatMods[Math.floor(rng() * compatMods.length)] : null;
    const requiredMods = optMod ? [optMod] : [];
    const forbiddenMods = mods.filter((m) => !requiredMods.includes(m));
    const modMeta = optMod ? KITCHEN_ITEMS[optMod] : null;
    const modSuffix = modMeta
      ? (modMeta.container ? ` ${modMeta.prepPhrase}` : ` with ${modMeta.label.toLowerCase()}`)
      : "";

    let prompt;
    if (stage.cefr === "B2" && rng() < 0.65) {
      // B2 inverted chronological challenge ("POACH the salmon AFTER you FILLET it!")
      prompt = rng() < 0.5
        ? `${pv2.label} the ${mainMeta.label.toLowerCase()}${modSuffix} AFTER you ${pv1.label} it!`
        : `${pv1.label} the ${mainMeta.label.toLowerCase()} BEFORE you ${pv2.label} it${modSuffix}!`;
    } else if (stage.cefr === "B1" && rng() < 0.45) {
      prompt = `${pv1.label} the ${mainMeta.label.toLowerCase()} BEFORE you ${pv2.label} it${modSuffix}!`;
    } else {
      prompt = `First ${pv1.label} the ${mainMeta.label.toLowerCase()}, then ${pv2.label} it${modSuffix}!`;
    }

    const targetWords = [mainMeta.label, pv1.label.toLowerCase(), pv2.label.toLowerCase(), "first", "then"];
    if (prompt.includes("BEFORE")) targetWords.push("before");
    if (prompt.includes("AFTER")) targetWords.push("after");
    if (modMeta) targetWords.push(modMeta.label);

    return {
      id: mainId,
      stageId: stage.id,
      level: stage.cefr,
      prompt,
      activePrompt: prompt,
      isOrderedRecipe: true,
      recipeBadge: "ÉTAPE 1→2",
      twistPrompt: null,
      twistDelay: 99,
      hasTwisted: false,
      requiredMain: mainId,
      requiredPrep: p2,
      prepSequence: [p1, p2],
      modOrderRule: null,
      prepConcept: null,
      bitterConcept: false,
      flavorConcept: null,
      requiredConceptGroups: [],
      activeRequiredMods: requiredMods,
      activeForbiddenMods: forbiddenMods,
      requiredSide: null,
      targetWords,
      practicedStationKeys: [mainId, p1, p2, ...requiredMods],
      twistRequiredMods: null,
      twistForbiddenMods: null,
    };
  }

  // Mode 2: Season BEFORE vs AFTER Cooking (Stages 5, 7, 9, 10, 11, 13, 16)
  if (stage.index < 5) return null;
  const candidates = [];
  for (const mainId of stage.mains) {
    const allowedList = ALLOWED_MODS_BY_MAIN[mainId];
    const compatMods = (allowedList ? mods.filter((m) => allowedList.includes(m)) : [...mods])
      .filter((m) => !KITCHEN_ITEMS[m]?.container);
    const allowedPreps = stage.preps.filter((p) => {
      if (NATURAL_PREPS[mainId] && !NATURAL_PREPS[mainId].includes(p)) return false;
      if (PREP_TOPPING_RULES[p]) return false; // keep BEFORE/AFTER crisp on direct-object cooking verbs
      return true;
    });
    for (const pId of allowedPreps) {
      for (const mId of compatMods) {
        if (pId === "heat" && mId === "ice") continue;
        const timings = [];
        if (pId === "ferment") {
          timings.push("before"); // You always add salt/vinegar/chili BEFORE fermenting!
        } else if (pId === "drain" || pId === "grate") {
          timings.push("after"); // You always season AFTER draining pasta or grating cheese/carrot!
        } else {
          if (!AFTER_ONLY_MODS.has(mId)) timings.push("before");
          if (!BEFORE_ONLY_MODS.has(mId)) timings.push("after");
        }
        for (const when of timings) {
          candidates.push({ mainId, prepId: pId, modId: mId, when });
        }
      }
    }
  }
  if (!candidates.length) return null;

  const fresh = candidates.filter((c) => !existingIds.has(c.mainId));
  const pool = fresh.length ? fresh : candidates;
  const pick = pool[Math.floor(rng() * pool.length)];
  const mainMeta = KITCHEN_ITEMS[pick.mainId];
  const pv = PREP_VERBS[pick.prepId];
  const modMeta = KITCHEN_ITEMS[pick.modId];
  const forbiddenMods = mods.filter((m) => m !== pick.modId);

  let prompt;
  if (pick.when === "before") {
    prompt = rng() < 0.65
      ? `Add ${modMeta.label.toLowerCase()} BEFORE you ${pv.label} the ${mainMeta.label.toLowerCase()}!`
      : `First add ${modMeta.label.toLowerCase()}, then ${pv.label} the ${mainMeta.label.toLowerCase()}!`;
  } else {
    prompt = rng() < 0.65
      ? `${pv.label} the ${mainMeta.label.toLowerCase()}, then add ${modMeta.label.toLowerCase()} AFTER!`
      : `First ${pv.label} the ${mainMeta.label.toLowerCase()}, then add ${modMeta.label.toLowerCase()}!`;
  }

  return {
    id: pick.mainId,
    stageId: stage.id,
    level: stage.cefr,
    prompt,
    activePrompt: prompt,
    isOrderedRecipe: true,
    recipeBadge: "ÉTAPE 1→2",
    twistPrompt: null,
    twistDelay: 99,
    hasTwisted: false,
    requiredMain: pick.mainId,
    requiredPrep: pick.prepId,
    prepSequence: null,
    modOrderRule: { modId: pick.modId, when: pick.when },
    prepConcept: null,
    bitterConcept: false,
    flavorConcept: null,
    requiredConceptGroups: [],
    activeRequiredMods: [pick.modId],
    activeForbiddenMods: forbiddenMods,
    requiredSide: null,
    targetWords: [mainMeta.label, pv.label.toLowerCase(), modMeta.label, pick.when],
    practicedStationKeys: [pick.mainId, pick.prepId, pick.modId],
    twistRequiredMods: null,
    twistForbiddenMods: null,
  };
}

export function generateKitchenOrder(stage, rng, existingIds = new Set(), recentPrompts = [], isVip = false) {
  const recentSet = new Set(recentPrompts || []);
  const orderedChance = stage.index < 3
    ? 0
    : isVip
      ? 0.9
      : stage.cefr === "A1"
        ? 0.25
        : stage.cefr === "A2"
          ? 0.28
          : 0.36;
  const wantOrdered = rng() < orderedChance;

  let candidate = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    candidate = (wantOrdered && buildOrderedRecipeOrder(stage, rng, existingIds))
      || buildSingleKitchenOrder(stage, rng, existingIds);
    if (!recentSet.has(candidate.prompt)) return candidate;
  }
  return candidate;
}

export function applyCafeTwist(order) {
  if (!order.twistPrompt || order.hasTwisted) return false;
  order.hasTwisted = true;
  order.activePrompt = order.twistPrompt;
  if (order.twistRequiredMods) order.activeRequiredMods = [...order.twistRequiredMods];
  if (order.twistForbiddenMods) order.activeForbiddenMods = [...order.twistForbiddenMods];
  return true;
}

/**
 * Evaluates the hero's tray against the active Hero Kitchen order.
 * Returns { ok: true } OR { ok: false, needsTrash, lineEn, lineFr, revealWords: [...] }
 * `revealWords` temporarily reveals hidden labels on the exact stations involved!
 */
export function evaluateKitchenTray(tray, order) {
  if (!tray.drink && !tray.snack) {
    return {
      ok: false,
      needsTrash: false,
      lineEn: "Empty tray!",
      lineFr: "Plateau vide : attrape d'abord l'ingrédient principal à gauche.",
      revealWords: [order.requiredMain],
    };
  }

  const wantedMain = KITCHEN_ITEMS[order.requiredMain];
  if (!tray.drink) {
    return {
      ok: false,
      needsTrash: false,
      lineEn: `Missing ${wantedMain.label}!`,
      lineFr: `Il manque « ${wantedMain.label} » (${wantedMain.fr}).`,
      revealWords: [order.requiredMain],
    };
  }

  if (tray.drink !== order.requiredMain) {
    const got = KITCHEN_ITEMS[tray.drink];
    return {
      ok: false,
      needsTrash: true,
      lineEn: `Wanted ${wantedMain.label}, not ${got.label}!`,
      lineFr: `Erreur : « ${wantedMain.label} » = ${wantedMain.fr} (tu as pris « ${got.label} » = ${got.fr}). Vide à la poubelle !`,
      revealWords: [order.requiredMain, tray.drink],
    };
  }

  // Check cooking / prep steps (including 2-step ORDERED RECIPES: First P1, then P2!)
  const donePreps = Array.isArray(tray.preps) && tray.preps.length
    ? tray.preps
    : (tray.prep ? [tray.prep] : []);

  if (order.prepSequence && order.prepSequence.length === 2) {
    const [p1, p2] = order.prepSequence;
    const pv1 = PREP_VERBS[p1];
    const pv2 = PREP_VERBS[p2];
    if (donePreps.length === 0) {
      return {
        ok: false,
        needsTrash: false,
        lineEn: `First ${pv1.label}, then ${pv2.label}!`,
        lineFr: `Étape 1/2 : passe d'abord par « ${pv1.label} » (${pv1.fr}), puis « ${pv2.label} » (${pv2.fr}) !`,
        revealWords: [p1],
      };
    }
    if (donePreps[0] !== p1) {
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Wrong order! First ${pv1.label}!`,
        lineFr: `Ordre inversé ! Il fallait d'abord « ${pv1.label} » (${pv1.fr}), puis « ${pv2.label} » (${pv2.fr}). Vide à la poubelle !`,
        revealWords: [p1, p2],
      };
    }
    if (donePreps.length === 1) {
      return {
        ok: false,
        needsTrash: false,
        lineEn: `Step 2: now ${pv2.label}!`,
        lineFr: `Étape 1 réussie ! Passe maintenant par « ${pv2.label} » (${pv2.fr}) !`,
        revealWords: [p2],
      };
    }
    if (donePreps[1] !== p2) {
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Step 2 must be ${pv2.label}!`,
        lineFr: `Mauvaise étape 2 : après « ${pv1.label} », il fallait « ${pv2.label} » (${pv2.fr}). Vide à la poubelle !`,
        revealWords: [p2],
      };
    }
  } else {
    if (
      order.modOrderRule &&
      order.modOrderRule.when === "after" &&
      donePreps.length === 0 &&
      tray.mods?.[order.modOrderRule.modId] &&
      tray.modTiming?.[order.modOrderRule.modId] === "before"
    ) {
      const mMeta = KITCHEN_ITEMS[order.modOrderRule.modId];
      const pv = PREP_VERBS[order.requiredPrep];
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Add ${mMeta.label.toLowerCase()} AFTER ${pv.label}!`,
        lineFr: `Ordre inversé ! « AFTER » = après → passe d'abord par « ${pv.label} », puis ajoute « ${mMeta.label} » (${mMeta.fr}) APRÈS ! Vide à la poubelle.`,
        revealWords: [order.requiredPrep, order.modOrderRule.modId],
      };
    }
    if (order.requiredPrep && donePreps.length === 0) {
      const pv = PREP_VERBS[order.requiredPrep];
      const conceptTip = order.prepConcept === "hot"
        ? `« HOT » = chaud → passe par « ${pv.label} » (${pv.fr}) !`
        : order.prepConcept === "toasted"
          ? `« TOASTED » = grillé → passe par « ${pv.label} » (${pv.fr}) !`
          : `Presque ! Passe par le poste central « ${pv.label} » (${pv.fr}) !`;
      return {
        ok: false,
        needsTrash: false,
        lineEn: order.prepConcept ? `Make it ${order.prepConcept.toUpperCase()}!` : `Use ${pv.label} first!`,
        lineFr: conceptTip,
        revealWords: [order.requiredPrep],
      };
    }
    if (order.requiredPrep && (donePreps.length > 1 || donePreps[0] !== order.requiredPrep)) {
      const wantPv = PREP_VERBS[order.requiredPrep];
      const gotPv = PREP_VERBS[donePreps[donePreps.length - 1] || tray.prep];
      return {
        ok: false,
        needsTrash: true,
        lineEn: `Asked for ${wantPv.label}, not ${gotPv.label}!`,
        lineFr: `Mauvaise action : « ${wantPv.label} » = ${wantPv.fr} (et non « ${gotPv.label} » = ${gotPv.fr}).`,
        revealWords: [order.requiredPrep, gotPv.id],
      };
    }
    if (!order.requiredPrep && donePreps.length > 0) {
      const gotPv = PREP_VERBS[donePreps[0]];
      return {
        ok: false,
        needsTrash: true,
        lineEn: order.prepConcept === "raw" ? "Wanted it RAW!" : `No ${gotPv.label} needed!`,
        lineFr: order.prepConcept === "raw"
          ? `« RAW » = cru ! Ne le cuis pas (pas de « ${gotPv.label} »).`
          : `Le client le voulait nature, sans passer par « ${gotPv.label} » (${gotPv.fr}).`,
        revealWords: [donePreps[0]],
      };
    }
  }

  // Check forbidden modifiers (including BITTER = no sugar/honey/milk!)
  for (const modId of order.activeForbiddenMods || []) {
    const mMeta = KITCHEN_ITEMS[modId];
    if (!mMeta) continue;
    if (tray.mods?.[modId]) {
      return {
        ok: false,
        needsTrash: true,
        lineEn: order.bitterConcept ? "Wanted it BITTER!" : `NO ${mMeta.label.toLowerCase()}!`,
        lineFr: order.bitterConcept
          ? `« BITTER » = amer ! Sans « ${mMeta.label} » (${mMeta.fr}). Vide à la poubelle !`
          : `Piège : pas de « ${mMeta.label} » (${mMeta.fr}) sur cette commande. Vide à la poubelle !`,
        revealWords: [modId],
      };
    }
  }

  // Wrong side check
  if (!order.requiredSide && tray.snack) {
    const gotSide = KITCHEN_ITEMS[tray.snack];
    return {
      ok: false,
      needsTrash: true,
      lineEn: `No ${gotSide.label.toLowerCase()} asked!`,
      lineFr: `Pas de « ${gotSide.label} » (${gotSide.fr}) sur cette commande.`,
      revealWords: [tray.snack],
    };
  }
  if (order.requiredSide && tray.snack && tray.snack !== order.requiredSide) {
    const wantSide = KITCHEN_ITEMS[order.requiredSide];
    const gotSide = KITCHEN_ITEMS[tray.snack];
    return {
      ok: false,
      needsTrash: true,
      lineEn: `Wanted ${wantSide.label}, not ${gotSide.label}!`,
      lineFr: `Il fallait « ${wantSide.label} » (${wantSide.fr}), pas « ${gotSide.label} » (${gotSide.fr}).`,
      revealWords: [order.requiredSide, tray.snack],
    };
  }

  // Check required concept modifier groups (e.g. SWEET -> honey OR sugar; SPICY -> chili OR pepper)
  for (const grp of order.requiredConceptGroups || []) {
    const hasAny = grp.acceptedMods.some((mId) => tray.mods?.[mId]);
    if (!hasAny) {
      const names = grp.acceptedMods.map((mId) => `« ${KITCHEN_ITEMS[mId].label} » (${KITCHEN_ITEMS[mId].fr})`).join(" ou ");
      return {
        ok: false,
        needsTrash: false,
        lineEn: `Make it ${grp.label}!`,
        lineFr: `Presque ! « ${grp.label} » = ${grp.fr} → ajoute ${names} !`,
        revealWords: [...grp.acceptedMods],
      };
    }
  }

  // Missing explicit required modifiers (forgiven without trashing — UNLESS a BEFORE-cooking mod was missed after cooking!)
  for (const modId of order.activeRequiredMods || []) {
    const mMeta = KITCHEN_ITEMS[modId];
    if (mMeta && !tray.mods?.[modId]) {
      if (
        order.modOrderRule &&
        order.modOrderRule.modId === modId &&
        order.modOrderRule.when === "before" &&
        donePreps.length > 0
      ) {
        const pv = PREP_VERBS[order.requiredPrep];
        return {
          ok: false,
          needsTrash: true,
          lineEn: `Add ${mMeta.label.toLowerCase()} BEFORE ${pv.label}!`,
          lineFr: `Ordre inversé ! « BEFORE » = avant → il fallait ajouter « ${mMeta.label} » (${mMeta.fr}) AVANT « ${pv.label} » ! Vide à la poubelle.`,
          revealWords: [modId, order.requiredPrep],
        };
      }
      return {
        ok: false,
        needsTrash: false,
        lineEn: mMeta.container ? `Use ${mMeta.label}!` : `Add ${mMeta.label}!`,
        lineFr: mMeta.container
          ? `Presque ! Sers-le avec « ${mMeta.label} » (${mMeta.fr}) en bas.`
          : `Presque ! Ajoute « ${mMeta.label} » (${mMeta.fr}).`,
        revealWords: [modId],
      };
    }
  }

  // Check BEFORE / AFTER seasoning order rule!
  if (order.modOrderRule) {
    const { modId, when } = order.modOrderRule;
    const actualWhen = tray.modTiming?.[modId];
    if (actualWhen && actualWhen !== when) {
      const mMeta = KITCHEN_ITEMS[modId];
      const pv = PREP_VERBS[order.requiredPrep];
      return {
        ok: false,
        needsTrash: true,
        lineEn: when === "before"
          ? `Add ${mMeta.label.toLowerCase()} BEFORE ${pv.label}!`
          : `Add ${mMeta.label.toLowerCase()} AFTER ${pv.label}!`,
        lineFr: when === "before"
          ? `Ordre inversé ! « BEFORE » = avant → ajoute « ${mMeta.label} » (${mMeta.fr}) AVANT de passer à « ${pv.label} » ! Vide à la poubelle.`
          : `Ordre inversé ! « AFTER » = après → passe d'abord par « ${pv.label} », puis ajoute « ${mMeta.label} » (${mMeta.fr}) APRÈS ! Vide à la poubelle.`,
        revealWords: [modId, order.requiredPrep],
      };
    }
  }

  // Missing side (forgiven without trashing!)
  if (order.requiredSide && !tray.snack) {
    const wantSide = KITCHEN_ITEMS[order.requiredSide];
    return {
      ok: false,
      needsTrash: false,
      lineEn: `Add ${wantSide.label}!`,
      lineFr: `Presque ! Il manque « ${wantSide.label} » (${wantSide.fr}) à droite.`,
      revealWords: [order.requiredSide],
    };
  }

  return { ok: true };
}
