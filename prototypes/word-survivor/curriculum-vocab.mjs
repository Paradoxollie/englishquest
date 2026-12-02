/**
 * 80 Ultra-Precise School & Real-Life Vocabulary Themes (A1 -> B2).
 * 16 themes per CEFR tier, curated to 12-20 100% level-authentic words (zero off-level filler).
 * Short, instant-read titles + 8 color-coded Theme Families + strictly disjoint decoy categories.
 */

export const VOCAB_FAMILIES = {
  humain: {
    id: "humain",
    labelFr: "HUMAIN & MÉTIERS",
    color: "#e11d48",
    bgLight: "#ffe4e6",
    bgDark: "rgba(225, 29, 72, 0.24)",
  },
  repas: {
    id: "repas",
    labelFr: "ALIMENTS & CUISINE",
    color: "#d97706",
    bgLight: "#fef3c7",
    bgDark: "rgba(217, 119, 6, 0.25)",
  },
  quotidien: {
    id: "quotidien",
    labelFr: "MAISON & QUOTIDIEN",
    color: "#ea580c",
    bgLight: "#ffedd5",
    bgDark: "rgba(234, 88, 12, 0.24)",
  },
  ecole: {
    id: "ecole",
    labelFr: "ÉCOLE & CARRIÈRE",
    color: "#2563eb",
    bgLight: "#dbeafe",
    bgDark: "rgba(37, 99, 235, 0.26)",
  },
  nature: {
    id: "nature",
    labelFr: "ANIMAUX & NATURE",
    color: "#059669",
    bgLight: "#d1fae5",
    bgDark: "rgba(5, 150, 105, 0.25)",
  },
  voyages: {
    id: "voyages",
    labelFr: "VILLE, VOYAGES & TEMPS",
    color: "#0284c7",
    bgLight: "#e0f2fe",
    bgDark: "rgba(2, 132, 199, 0.25)",
  },
  culture: {
    id: "culture",
    labelFr: "SPORTS, ARTS & TECH",
    color: "#7c3aed",
    bgLight: "#ede9fe",
    bgDark: "rgba(124, 58, 237, 0.26)",
  },
  outils: {
    id: "outils",
    labelFr: "VERBES & MOTS-CLÉS",
    color: "#4f46e5",
    bgLight: "#e0e7ff",
    bgDark: "rgba(79, 70, 229, 0.26)",
  },
};

export const SAFE_CATEGORY_DECOYS = {
  people_jobs: ["food_cooking", "animals", "time_numbers", "weather_nature", "connectors"],
  body_health: ["time_numbers", "connectors", "home_objects", "school_work"],
  food_cooking: ["clothes", "time_numbers", "media_tech", "connectors", "school_work"],
  clothes: ["food_cooking", "animals", "time_numbers", "media_tech", "connectors"],
  home_objects: ["animals", "time_numbers", "body_health", "connectors"],
  school_work: ["food_cooking", "animals", "clothes", "body_health", "colors_adj"],
  animals: ["clothes", "school_work", "time_numbers", "connectors", "home_objects", "town_travel", "sports_arts"],
  weather_nature: ["people_jobs", "time_numbers", "media_tech", "connectors"],
  time_numbers: ["animals", "clothes", "food_cooking", "body_health", "home_objects", "colors_adj"],
  colors_adj: ["animals", "time_numbers", "school_work"],
  town_travel: ["animals", "food_cooking", "clothes", "connectors", "time_numbers"],
  sports_arts: ["animals", "time_numbers", "food_cooking", "clothes", "connectors"],
  media_tech: ["food_cooking", "clothes", "time_numbers", "weather_nature"],
  crime_society: ["animals", "food_cooking", "clothes", "time_numbers", "home_objects"],
  verbs_actions: ["animals", "time_numbers", "clothes"],
  connectors: ["animals", "clothes", "food_cooking", "body_health", "home_objects"],
};

export const CURRICULUM_VOCAB = [
  // =========================================================================
  // PALIER 1 — A1 · Débutant (6e / Cycle 3 · 16 thèmes fondamentaux 100 % A1)
  // =========================================================================
  {
    id: 1, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "humain", category: "people_jobs",
    titleFr: "La famille", titleEn: "Family",
    entries: [
      ["mum", "maman"], ["dad", "papa"], ["mother", "mère"], ["father", "père"],
      ["sister", "sœur"], ["brother", "frère"], ["parents", "parents"], ["baby", "bébé"],
      ["grandma", "mamie"], ["grandpa", "papi"], ["son", "fils"], ["daughter", "fille"],
      ["aunt", "tante"], ["uncle", "oncle"], ["cousin", "cousin(e)"],
    ],
  },
  {
    id: 2, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "outils", category: "colors_adj",
    titleFr: "Les couleurs", titleEn: "Colours",
    entries: [
      ["red", "rouge"], ["blue", "bleu"], ["green", "vert"], ["yellow", "jaune"],
      ["black", "noir"], ["white", "blanc"], ["pink", "rose"], ["purple", "violet"],
      ["brown", "marron"], ["grey", "gris"], ["gold", "doré"], ["silver", "argenté"],
    ],
  },
  {
    id: 3, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "voyages", category: "time_numbers",
    titleFr: "Les nombres", titleEn: "Numbers",
    entries: [
      ["one", "un"], ["two", "deux"], ["three", "trois"], ["four", "quatre"],
      ["five", "cinq"], ["six", "six"], ["seven", "sept"], ["eight", "huit"],
      ["nine", "neuf"], ["ten", "dix"], ["eleven", "onze"], ["twelve", "douze"],
      ["fifteen", "quinze"], ["twenty", "vingt"], ["thirty", "trente"], ["fifty", "cinquante"],
      ["hundred", "cent"],
    ],
  },
  {
    id: 4, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "voyages", category: "time_numbers",
    titleFr: "Jours, mois & saisons", titleEn: "Days & Seasons",
    entries: [
      ["Monday", "lundi"], ["Tuesday", "mardi"], ["Wednesday", "mercredi"], ["Thursday", "jeudi"],
      ["Friday", "vendredi"], ["Saturday", "samedi"], ["Sunday", "dimanche"], ["January", "janvier"],
      ["May", "mai"], ["June", "juin"], ["July", "juillet"], ["December", "décembre"],
      ["spring", "printemps"], ["summer", "été"], ["autumn", "automne"], ["winter", "hiver"],
    ],
  },
  {
    id: 5, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "nature", category: "weather_nature",
    titleFr: "La météo", titleEn: "Weather",
    entries: [
      ["sun", "soleil"], ["sunny", "ensoleillé"], ["rain", "pluie"], ["rainy", "pluvieux"],
      ["cloud", "nuage"], ["cloudy", "nuageux"], ["wind", "vent"], ["windy", "venteux"],
      ["snow", "neige"], ["snowy", "enneigé"], ["hot", "très chaud"], ["warm", "doux / chaud"],
      ["cold", "froid"], ["rainbow", "arc-en-ciel"],
    ],
  },
  {
    id: 6, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "nature", category: "animals",
    titleFr: "Animaux de la ferme & maison", titleEn: "Pets & Farm",
    entries: [
      ["dog", "chien"], ["cat", "chat"], ["rabbit", "lapin"], ["hamster", "hamster"],
      ["horse", "cheval"], ["cow", "vache"], ["pig", "cochon"], ["sheep", "mouton"],
      ["chicken", "poule"], ["duck", "canard"], ["bird", "oiseau"], ["mouse", "souris"],
      ["frog", "grenouille"], ["turtle", "tortue"], ["pet", "animal de compagnie"],
    ],
  },
  {
    id: 7, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "nature", category: "animals",
    titleFr: "Animaux sauvages", titleEn: "Wild Animals",
    entries: [
      ["lion", "lion"], ["tiger", "tigre"], ["elephant", "éléphant"], ["monkey", "singe"],
      ["bear", "ours"], ["wolf", "loup"], ["fox", "renard"], ["giraffe", "girafe"],
      ["zebra", "zèbre"], ["snake", "serpent"], ["crocodile", "crocodile"], ["shark", "requin"],
      ["whale", "baleine"], ["dolphin", "dauphin"], ["spider", "araignée"], ["bee", "abeille"],
    ],
  },
  {
    id: 8, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "repas", category: "food_cooking",
    titleFr: "Les fruits", titleEn: "Fruit",
    entries: [
      ["apple", "pomme"], ["banana", "banane"], ["strawberry", "fraise"], ["orange", "orange"],
      ["lemon", "citron"], ["pear", "poire"], ["peach", "pêche"], ["cherry", "cerise"],
      ["grape", "raisin"], ["pineapple", "ananas"], ["melon", "melon"], ["kiwi", "kiwi"],
    ],
  },
  {
    id: 9, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "repas", category: "food_cooking",
    titleFr: "Les légumes", titleEn: "Vegetables",
    entries: [
      ["carrot", "carotte"], ["potato", "pomme de terre"], ["tomato", "tomate"], ["onion", "oignon"],
      ["cucumber", "concombre"], ["lettuce", "salade"], ["peas", "petits pois"], ["beans", "haricots"],
      ["broccoli", "brocoli"], ["mushroom", "champignon"], ["corn", "maïs"], ["pumpkin", "citrouille"],
    ],
  },
  {
    id: 10, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "repas", category: "food_cooking",
    titleFr: "Aliments & boissons", titleEn: "Food & Drinks",
    entries: [
      ["bread", "pain"], ["butter", "beurre"], ["cheese", "fromage"], ["egg", "œuf"],
      ["milk", "lait"], ["water", "eau"], ["juice", "jus de fruits"], ["tea", "thé"],
      ["coffee", "café"], ["meat", "viande"], ["fish", "poisson"], ["rice", "riz"],
      ["pasta", "pâtes"], ["soup", "soupe"], ["cake", "gâteau"], ["biscuit", "biscuit"],
      ["chocolate", "chocolat"], ["ice cream", "glace"],
    ],
  },
  {
    id: 11, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "ecole", category: "school_work",
    titleFr: "Dans le cartable (fournitures)", titleEn: "School Bag",
    entries: [
      ["pen", "stylo"], ["pencil", "crayon"], ["rubber", "gomme"], ["ruler", "règle"],
      ["scissors", "ciseaux"], ["glue", "colle"], ["pencil case", "trousse"], ["notebook", "cahier"],
      ["book", "livre"], ["schoolbag", "cartable"], ["sheet", "feuille"], ["dictionary", "dictionnaire"],
      ["calculator", "calculatrice"], ["felt pen", "feutre"],
    ],
  },
  {
    id: 12, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "ecole", category: "school_work",
    titleFr: "Matières & lieux du collège", titleEn: "School & Subjects",
    entries: [
      ["English", "anglais"], ["Maths", "maths"], ["History", "histoire"], ["Geography", "géographie"],
      ["Science", "sciences"], ["Art", "arts plastiques"], ["Music", "musique"], ["PE", "EPS (sport)"],
      ["classroom", "salle de classe"], ["library", "bibliothèque"], ["canteen", "cantine"], ["playground", "cour"],
      ["gym", "gymnase"], ["desk", "bureau"], ["chair", "chaise"], ["pupil", "élève"],
    ],
  },
  {
    id: 13, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "humain", category: "body_health",
    titleFr: "Le corps & le visage", titleEn: "Body & Face",
    entries: [
      ["head", "tête"], ["face", "visage"], ["hair", "cheveux"], ["eye", "œil"],
      ["ear", "oreille"], ["nose", "nez"], ["mouth", "bouche"], ["tooth", "dent"],
      ["neck", "cou"], ["arm", "bras"], ["hand", "main"], ["finger", "doigt"],
      ["back", "dos"], ["leg", "jambe"], ["knee", "genou"], ["foot", "pied"],
    ],
  },
  {
    id: 14, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "quotidien", category: "clothes",
    titleFr: "Les vêtements", titleEn: "Clothes",
    entries: [
      ["T-shirt", "t-shirt"], ["shirt", "chemise"], ["jumper", "pull"], ["jacket", "veste"],
      ["coat", "manteau"], ["jeans", "jean"], ["trousers", "pantalon"], ["shorts", "short"],
      ["skirt", "jupe"], ["dress", "robe"], ["pyjamas", "pyjama"], ["socks", "chaussettes"],
      ["shoes", "chaussures"], ["trainers", "baskets"], ["boots", "bottes"], ["hat", "chapeau"],
      ["cap", "casquette"], ["scarf", "écharpe"], ["gloves", "gants"],
    ],
  },
  {
    id: 15, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "quotidien", category: "home_objects",
    titleFr: "Pièces & meubles de la maison", titleEn: "House & Rooms",
    entries: [
      ["house", "maison"], ["flat", "appartement"], ["kitchen", "cuisine"], ["bedroom", "chambre"],
      ["bathroom", "salle de bain"], ["living room", "salon"], ["garden", "jardin"], ["garage", "garage"],
      ["stairs", "escaliers"], ["door", "porte"], ["window", "fenêtre"], ["roof", "toit"],
      ["wall", "mur"], ["floor", "sol"], ["bed", "lit"], ["table", "table"],
      ["sofa", "canapé"], ["fridge", "frigo"], ["lamp", "lampe"],
    ],
  },
  {
    id: 16, level: 1, cefr: "A1", gradeFr: "Débutant · 6e", family: "quotidien", category: "verbs_actions",
    titleFr: "La routine quotidienne", titleEn: "Daily Routine",
    entries: [
      ["wake up", "se réveiller"], ["get up", "se lever"], ["wash", "se laver"], ["shower", "se doucher"],
      ["brush teeth", "se brosser les dents"], ["get dressed", "s'habiller"], ["have breakfast", "prendre le petit-déjeuner"],
      ["go to school", "aller à l'école"], ["have lunch", "déjeuner"], ["go home", "rentrer à la maison"],
      ["do homework", "faire ses devoirs"], ["have dinner", "dîner"], ["watch TV", "regarder la télé"],
      ["go to bed", "se coucher"], ["sleep", "dormir"],
    ],
  },

  // =========================================================================
  // PALIER 2 — A2 · Élémentaire (5e · 16 thèmes courants 100 % A2)
  // =========================================================================
  {
    id: 17, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "humain", category: "people_jobs",
    titleFr: "Les métiers", titleEn: "Jobs",
    entries: [
      ["teacher", "professeur"], ["doctor", "médecin"], ["nurse", "infirmier(ère)"], ["firefighter", "pompier"],
      ["police officer", "policier"], ["baker", "boulanger"], ["butcher", "boucher"], ["chef", "cuisinier"],
      ["waiter", "serveur"], ["farmer", "agriculteur"], ["mechanic", "mécanicien"], ["vet", "vétérinaire"],
      ["pilot", "pilote"], ["driver", "chauffeur"], ["actor", "acteur"], ["singer", "chanteur"],
    ],
  },
  {
    id: 18, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "humain", category: "body_health",
    titleFr: "Visage, cheveux & taille", titleEn: "Appearance",
    entries: [
      ["tall", "grand"], ["short", "petit / court"], ["slim", "mince"], ["curly", "bouclé"],
      ["straight", "raide (cheveux)"], ["wavy", "ondulé"], ["blonde", "blond"], ["ginger", "roux"],
      ["bald", "chauve"], ["beard", "barbe"], ["moustache", "moustache"], ["freckles", "taches de rousseur"],
      ["glasses", "lunettes"], ["young", "jeune"], ["old", "âgé"], ["strong", "fort"],
      ["pretty", "joli(e)"], ["cute", "mignon"],
    ],
  },
  {
    id: 19, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "humain", category: "colors_adj",
    titleFr: "Qualités & défauts (caractère)", titleEn: "Personality",
    entries: [
      ["kind", "gentil"], ["funny", "drôle"], ["clever", "intelligent"], ["brave", "courageux"],
      ["shy", "timide"], ["quiet", "calme / discret"], ["talkative", "bavard"], ["lazy", "paresseux"],
      ["hard-working", "travailleur"], ["polite", "poli"], ["rude", "impoli"], ["generous", "généreux"],
      ["selfish", "égoïste"], ["honest", "honnête"], ["friendly", "sympathique"], ["serious", "sérieux"],
    ],
  },
  {
    id: 20, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "voyages", category: "town_travel",
    titleFr: "Lieux de la ville & magasins", titleEn: "In Town",
    entries: [
      ["street", "rue"], ["square", "place"], ["bridge", "pont"], ["park", "parc"],
      ["station", "gare"], ["airport", "aéroport"], ["hospital", "hôpital"], ["bank", "banque"],
      ["post office", "poste"], ["supermarket", "supermarché"], ["bakery", "boulangerie"], ["bookshop", "librairie"],
      ["pharmacy", "pharmacie"], ["cinema", "cinéma"], ["museum", "musée"], ["theatre", "théâtre"],
      ["stadium", "stade"], ["castle", "château"],
    ],
  },
  {
    id: 21, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "voyages", category: "town_travel",
    titleFr: "Moyens de transport & route", titleEn: "Transport",
    entries: [
      ["bus", "bus"], ["train", "train"], ["underground", "métro"], ["tram", "tramway"],
      ["plane", "avion"], ["boat", "bateau"], ["ferry", "ferry"], ["bike", "vélo"],
      ["motorbike", "moto"], ["lorry", "camion"], ["taxi", "taxi"], ["ticket", "billet"],
      ["platform", "quai"], ["crossroads", "carrefour"], ["roundabout", "rond-point"],
      ["traffic lights", "feu tricolore"], ["straight on", "tout droit"], ["turn left", "tourner à gauche"], ["turn right", "tourner à droite"],
    ],
  },
  {
    id: 22, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "quotidien", category: "home_objects",
    titleFr: "Ménage & corvées à la maison", titleEn: "Chores",
    entries: [
      ["tidy up", "ranger"], ["clean", "nettoyer"], ["sweep", "balayer"], ["vacuum", "passer l'aspirateur"],
      ["wash up", "faire la vaisselle"], ["iron", "repasser"], ["make the bed", "faire son lit"],
      ["set the table", "mettre la table"], ["rubbish", "poubelle / déchets"], ["laundry", "lessive / linge"],
      ["broom", "balai"], ["sponge", "éponge"], ["dishwasher", "lave-vaisselle"], ["washing machine", "lave-linge"],
      ["sink", "évier"],
    ],
  },
  {
    id: 23, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "repas", category: "food_cooking",
    titleFr: "Au restaurant & couverts", titleEn: "Restaurant",
    entries: [
      ["menu", "carte / menu"], ["starter", "entrée"], ["main course", "plat principal"], ["dessert", "dessert"],
      ["bill", "addition"], ["fork", "fourchette"], ["knife", "couteau"], ["spoon", "cuillère"],
      ["plate", "assiette"], ["glass", "verre"], ["bottle", "bouteille"], ["bowl", "bol"],
      ["cup", "tasse"], ["napkin", "serviette de table"], ["steak", "steak"], ["chips", "frites"],
    ],
  },
  {
    id: 24, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "culture", category: "sports_arts",
    titleFr: "Les sports", titleEn: "Sports",
    entries: [
      ["football", "football"], ["rugby", "rugby"], ["basketball", "basket"], ["tennis", "tennis"],
      ["volleyball", "volley-ball"], ["swimming", "natation"], ["running", "course à pied"], ["cycling", "cyclisme"],
      ["skiing", "ski"], ["skating", "patinage"], ["climbing", "escalade"], ["surfing", "surf"],
      ["team", "équipe"], ["player", "joueur"], ["coach", "entraîneur"], ["match", "match"],
      ["race", "course"], ["goal", "but"], ["winner", "vainqueur"], ["medal", "médaille"],
    ],
  },
  {
    id: 25, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "culture", category: "sports_arts",
    titleFr: "Instruments de musique & concerts", titleEn: "Music",
    entries: [
      ["guitar", "guitare"], ["piano", "piano"], ["drums", "batterie"], ["violin", "violon"],
      ["flute", "flûte"], ["trumpet", "trompette"], ["saxophone", "saxophone"], ["harp", "harpe"],
      ["microphone", "microphone"], ["choir", "chorale"], ["song", "chanson"], ["melody", "mélodie"],
      ["rhythm", "rythme"], ["band", "groupe"], ["concert", "concert"], ["stage", "scène"],
    ],
  },
  {
    id: 26, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "voyages", category: "town_travel",
    titleFr: "Vacances, plage & camping", titleEn: "Holidays",
    entries: [
      ["holiday", "vacances"], ["suitcase", "valise"], ["backpack", "sac à dos"], ["passport", "passeport"],
      ["luggage", "bagages"], ["hotel", "hôtel"], ["campsite", "terrain de camping"], ["tent", "tente"],
      ["beach", "plage"], ["seaside", "bord de mer"], ["island", "île"], ["mountain", "montagne"],
      ["souvenir", "souvenir"], ["postcard", "carte postale"], ["camera", "appareil photo"], ["map", "carte / plan"],
      ["flight", "vol"], ["sunglasses", "lunettes de soleil"],
    ],
  },
  {
    id: 27, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "humain", category: "body_health",
    titleFr: "Maladies, blessures & soins", titleEn: "Health",
    entries: [
      ["headache", "mal de tête"], ["toothache", "mal de dents"], ["stomachache", "mal de ventre"], ["fever", "fièvre"],
      ["cough", "toux"], ["flu", "grippe"], ["sore throat", "mal de gorge"], ["pain", "douleur"],
      ["hurt", "faire mal / blesser"], ["broken", "cassé"], ["cut", "coupure"], ["burn", "brûlure"],
      ["medicine", "médicament"], ["bandage", "pansement"], ["ambulance", "ambulance"], ["dentist", "dentiste"],
      ["healthy", "en bonne santé"],
    ],
  },
  {
    id: 28, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "culture", category: "sports_arts",
    titleFr: "Fêtes, Noël & anniversaires", titleEn: "Celebrations",
    entries: [
      ["birthday", "anniversaire"], ["party", "fête"], ["present", "cadeau"], ["candle", "bougie"],
      ["balloon", "ballon"], ["fireworks", "feu d'artifice"], ["parade", "défilé"], ["costume", "déguisement"],
      ["mask", "masque"], ["ghost", "fantôme"], ["witch", "sorcière"], ["Christmas", "Noël"],
      ["Santa", "Père Noël"], ["Easter", "Pâques"], ["wedding", "mariage"], ["guest", "invité"],
      ["invite", "inviter"], ["celebrate", "fêter"],
    ],
  },
  {
    id: 29, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "quotidien", category: "clothes",
    titleFr: "Bijoux, sacs & accessoires", titleEn: "Accessories",
    entries: [
      ["belt", "ceinture"], ["tie", "cravate"], ["necklace", "collier"], ["bracelet", "bracelet"],
      ["ring", "bague"], ["earrings", "boucles d'oreilles"], ["wristwatch", "montre-bracelet"], ["handbag", "sac à main"],
      ["wallet", "portefeuille"], ["umbrella", "parapluie"], ["pocket", "poche"], ["zip", "fermeture éclair"],
      ["button", "bouton"], ["hood", "capuche"], ["cotton", "coton"], ["wool", "laine"],
    ],
  },
  {
    id: 30, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "nature", category: "weather_nature",
    titleFr: "Forêt, arbres & rivières", titleEn: "Nature",
    entries: [
      ["tree", "arbre"], ["flower", "fleur"], ["grass", "herbe"], ["leaf", "feuille d'arbre"],
      ["branch", "branche"], ["forest", "forêt"], ["wood", "bois"], ["field", "champ"],
      ["hill", "colline"], ["river", "rivière"], ["lake", "lac"], ["pond", "étang"],
      ["sea", "mer"], ["rock", "rocher"], ["sand", "sable"], ["path", "sentier"],
    ],
  },
  {
    id: 31, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "quotidien", category: "home_objects",
    titleFr: "Chambre & salle de bain", titleEn: "Bedroom & Bathroom",
    entries: [
      ["key", "clé"], ["clock", "horloge"], ["mirror", "miroir"], ["comb", "peigne"],
      ["toothbrush", "brosse à dents"], ["toothpaste", "dentifrice"], ["towel", "serviette"], ["soap", "savon"],
      ["shampoo", "shampoing"], ["blanket", "couverture"], ["pillow", "oreiller"], ["cushion", "coussin"],
      ["curtain", "rideau"], ["carpet", "tapis"], ["drawer", "tiroir"], ["shelf", "étagère"],
    ],
  },
  {
    id: 32, level: 2, cefr: "A2", gradeFr: "Élémentaire · 5e", family: "quotidien", category: "home_objects",
    titleFr: "Faire les courses & prix", titleEn: "Shopping",
    entries: [
      ["buy", "acheter"], ["sell", "vendre"], ["pay", "payer"], ["spend", "dépenser"],
      ["save", "économiser"], ["price", "prix"], ["cost", "coûter"], ["cheap", "pas cher"],
      ["expensive", "cher"], ["shopkeeper", "commerçant"], ["queue", "file d'attente"], ["trolley", "chariot"],
      ["basket", "panier"], ["try on", "essayer (habit)"], ["change", "monnaie"], ["cash", "espèces"],
      ["coin", "pièce"],
    ],
  },

  // =========================================================================
  // PALIER 3 — A2+ · Pré-intermédiaire (4e · 16 thèmes consolidés 100 % A2+)
  // =========================================================================
  {
    id: 33, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "humain", category: "colors_adj",
    titleFr: "Émotions & sentiments", titleEn: "Feelings",
    entries: [
      ["excited", "enthousiaste"], ["delighted", "ravi"], ["relieved", "soulagé"], ["surprised", "surpris"],
      ["worried", "inquiet"], ["anxious", "angoissé"], ["scared", "effrayé"], ["terrified", "terrifié"],
      ["angry", "en colère"], ["furious", "furieux"], ["upset", "contrarié"], ["sad", "triste"],
      ["lonely", "seul / isolé"], ["jealous", "jaloux"], ["ashamed", "honteux"], ["embarrassed", "gêné"],
      ["bored", "qui s'ennuie"], ["disappointed", "déçu"], ["confident", "confiant"], ["grateful", "reconnaissant"],
    ],
  },
  {
    id: 34, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "culture", category: "crime_society",
    titleFr: "Crime & enquête policière", titleEn: "Detective Story",
    entries: [
      ["detective", "enquêteur"], ["suspect", "suspect"], ["witness", "témoin"], ["victim", "victime"],
      ["thief", "voleur"], ["burglar", "cambrioleur"], ["murder", "meurtre"], ["crime", "crime / délit"],
      ["clue", "indice"], ["fingerprint", "empreinte digitale"], ["footprint", "trace de pas"], ["weapon", "arme"],
      ["alibi", "alibi"], ["motive", "mobile"], ["proof", "preuve"], ["arrest", "arrêter"],
      ["prison", "prison"], ["guilty", "coupable"], ["innocent", "innocent"], ["mystery", "mystère"],
    ],
  },
  {
    id: 35, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "culture", category: "sports_arts",
    titleFr: "Cinéma & tournage", titleEn: "Cinema",
    entries: [
      ["movie", "film"], ["plot", "intrigue"], ["scene", "scène de film"], ["character", "personnage"],
      ["hero", "héros"], ["villain", "méchant"], ["director", "réalisateur"], ["stunt", "cascade"],
      ["soundtrack", "bande-son"], ["subtitles", "sous-titres"], ["trailer", "bande-annonce"], ["comedy", "comédie"],
      ["thriller", "thriller"], ["horror", "film d'horreur"], ["cartoon", "dessin animé"], ["documentary", "documentaire"],
      ["screen", "écran"], ["audience", "public"], ["review", "critique"], ["award", "récompense"],
    ],
  },
  {
    id: 36, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "culture", category: "sports_arts",
    titleFr: "Livres & littérature", titleEn: "Books & Stories",
    entries: [
      ["novel", "roman"], ["short story", "nouvelle"], ["fairy tale", "conte de fées"], ["poem", "poème"],
      ["comic book", "bande dessinée"], ["author", "auteur"], ["writer", "écrivain"], ["narrator", "narrateur"],
      ["chapter", "chapitre"], ["page", "page"], ["book cover", "couverture de livre"], ["title", "titre"],
      ["adventure", "aventure"], ["legend", "légende"], ["myth", "mythe"], ["diary", "journal intime"],
      ["biography", "biographie"], ["ending", "dénouement"], ["bestseller", "succès de librairie"], ["publish", "publier"],
    ],
  },
  {
    id: 37, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "culture", category: "media_tech",
    titleFr: "Ordinateur, web & mobile", titleEn: "Digital World",
    entries: [
      ["smartphone", "smartphone"], ["laptop", "ordinateur portable"], ["tablet", "tablette"], ["keyboard", "clavier"],
      ["touchscreen", "écran tactile"], ["headphones", "casque audio"], ["website", "site web"], ["password", "mot de passe"],
      ["username", "identifiant"], ["download", "télécharger"], ["upload", "mettre en ligne"], ["click", "cliquer"],
      ["share", "partager"], ["text", "texto / SMS"], ["link", "lien"], ["file", "fichier"],
      ["wireless", "sans fil"], ["app", "application"], ["online", "en ligne"], ["browse", "naviguer"],
    ],
  },
  {
    id: 38, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "nature", category: "weather_nature",
    titleFr: "Océans, montagnes & reliefs", titleEn: "Landscapes",
    entries: [
      ["cliff", "falaise"], ["coast", "côte"], ["shore", "rivage"], ["bay", "baie"],
      ["valley", "vallée"], ["canyon", "canyon"], ["desert", "désert"], ["jungle", "jungle"],
      ["rainforest", "forêt tropicale"], ["volcano", "volcan"], ["waterfall", "cascade"], ["glacier", "glacier"],
      ["cave", "grotte"], ["ocean", "océan"], ["wave", "vague"], ["peak", "sommet"],
      ["plain", "plaine"], ["swamp", "marécage"], ["reef", "récif"], ["horizon", "horizon"],
    ],
  },
  {
    id: 39, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "nature", category: "weather_nature",
    titleFr: "Catastrophes naturelles", titleEn: "Natural Disasters",
    entries: [
      ["storm", "tempête"], ["thunder", "tonnerre"], ["lightning", "éclair"], ["hurricane", "ouragan"],
      ["tornado", "tornade"], ["flood", "inondation"], ["drought", "sécheresse"], ["earthquake", "séisme"],
      ["wildfire", "feu de forêt"], ["avalanche", "avalanche"], ["tsunami", "tsunami"], ["heatwave", "canicule"],
      ["blizzard", "blizzard"], ["frost", "gel"], ["hail", "grêle"], ["rescue", "secours"],
      ["survivor", "survivant"], ["damage", "dégâts"], ["danger", "danger"], ["shelter", "abri"],
    ],
  },
  {
    id: 40, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "repas", category: "food_cooking",
    titleFr: "Ingrédients & gestes de cuisine", titleEn: "Cooking",
    entries: [
      ["recipe", "recette"], ["ingredient", "ingrédient"], ["flour", "farine"], ["sugar", "sucre"],
      ["salt", "sel"], ["oil", "huile"], ["vinegar", "vinaigre"], ["sauce", "sauce"],
      ["slice", "trancher"], ["chop", "hacher"], ["peel", "éplucher"], ["mix", "mélanger"],
      ["stir", "remuer"], ["boil", "bouillir"], ["fry", "frire"], ["bake", "cuire au four"],
      ["sweet", "sucré"], ["salty", "salé"], ["spicy", "épicé"], ["sour", "acide"],
    ],
  },
  {
    id: 41, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "ecole", category: "people_jobs",
    titleFr: "Jobs d'été & entretien (CV)", titleEn: "Summer Jobs",
    entries: [
      ["babysitter", "baby-sitter"], ["lifeguard", "maître-nageur"], ["cashier", "caissier"], ["shop assistant", "vendeur"],
      ["boss", "patron"], ["colleague", "collègue"], ["customer", "client"], ["interview", "entretien"],
      ["CV", "CV"], ["skills", "compétences"], ["schedule", "emploi du temps"], ["part-time", "temps partiel"],
      ["earn", "gagner (argent)"], ["pocket money", "argent de poche"], ["tips", "pourboires"], ["experience", "expérience"],
      ["patient", "patient"], ["punctual", "ponctuel"], ["helpful", "serviable"], ["task", "tâche"],
    ],
  },
  {
    id: 42, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "ecole", category: "school_work",
    titleFr: "Vie scolaire, règlement & examens", titleEn: "School Rules",
    entries: [
      ["rules", "règlement"], ["uniform", "uniforme"], ["detention", "heure de colle"], ["exam", "examen"],
      ["mark", "note"], ["pass", "réussir (examen)"], ["fail", "échouer"], ["bullying", "harcèlement"],
      ["respect", "respect"], ["fair", "juste"], ["locker", "casier"], ["corridor", "couloir"],
      ["headteacher", "principal / proviseur"], ["assembly", "assemblée"], ["prefect", "délégué"], ["cheating", "triche"],
      ["teamwork", "travail d'équipe"], ["speech", "discours"], ["charity", "association"], ["volunteer", "bénévole"],
    ],
  },
  {
    id: 43, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "voyages", category: "town_travel",
    titleFr: "Royaume-Uni & monde anglophone", titleEn: "English World",
    entries: [
      ["London", "Londres"], ["Scotland", "Écosse"], ["Wales", "Pays de Galles"], ["Ireland", "Irlande"],
      ["Australia", "Australie"], ["Canada", "Canada"], ["New York", "New York"], ["monarchy", "monarchie"],
      ["palace", "palais"], ["pound", "livre sterling"], ["dollar", "dollar"], ["flag", "drapeau"],
      ["anthem", "hymne"], ["accent", "accent"], ["kilt", "kilt"], ["skyscraper", "gratte-ciel"],
      ["cab", "taxi londonien"], ["double-decker", "bus à impériale"], ["pub", "pub"], ["Thanksgiving", "Thanksgiving"],
    ],
  },
  {
    id: 44, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "culture", category: "sports_arts",
    titleFr: "Moyen Âge, rois & chevaliers", titleEn: "Knights & Castles",
    entries: [
      ["knight", "chevalier"], ["sword", "épée"], ["shield", "bouclier"], ["armour", "armure"],
      ["crown", "couronne royale"], ["throne", "trône"], ["king", "roi"], ["queen", "reine"],
      ["kingdom", "royaume"], ["dragon", "dragon"], ["wizard", "magicien"], ["tower", "tour"],
      ["dungeon", "cachot"], ["arrow", "flèche"], ["bow", "arc"], ["fortress", "forteresse"],
      ["helmet", "casque"], ["treasure", "trésor"],
    ],
  },
  {
    id: 45, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "voyages", category: "town_travel",
    titleFr: "Avion & aéroport", titleEn: "At the Airport",
    entries: [
      ["boarding pass", "carte d'embarquement"], ["runway", "piste de décollage"], ["cockpit", "poste de pilotage"], ["cabin crew", "équipage"],
      ["take-off", "décollage"], ["landing", "atterrissage"], ["passport control", "contrôle des passeports"], ["hand luggage", "bagage cabine"],
      ["security check", "contrôle de sécurité"], ["terminal", "terminal"], ["delay", "retard"], ["departure", "départ"],
      ["arrival", "arrivée"], ["jet lag", "décalage horaire"], ["aisle", "couloir d'avion"], ["window seat", "siège hublot"],
      ["turbulence", "turbulences"], ["helicopter", "hélicoptère"],
    ],
  },
  {
    id: 46, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "voyages", category: "time_numbers",
    titleFr: "Repères de temps & fréquence", titleEn: "Time Markers",
    entries: [
      ["always", "toujours"], ["usually", "d'habitude"], ["often", "souvent"], ["sometimes", "parfois"],
      ["rarely", "rarement"], ["never", "jamais"], ["already", "déjà"], ["yet", "encore / déjà"],
      ["still", "encore / toujours"], ["soon", "bientôt"], ["yesterday", "hier"], ["tomorrow", "demain"],
      ["tonight", "ce soir"], ["ago", "il y a (temps)"], ["during", "pendant"], ["while", "pendant que"],
      ["until", "jusqu'à"], ["since", "depuis"], ["suddenly", "soudain"], ["immediately", "immédiatement"],
    ],
  },
  {
    id: 47, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "culture", category: "sports_arts",
    titleFr: "Super-héros & pouvoirs", titleEn: "Superheroes",
    entries: [
      ["superpower", "super-pouvoir"], ["cape", "cape"], ["disguise", "incognito"], ["sidekick", "acolyte"],
      ["supervillain", "super-vilain"], ["laser", "rayon laser"], ["telepathy", "télépathie"], ["invisible", "invisible"],
      ["invincible", "invincible"], ["superhuman", "surhumain"], ["force field", "champ de force"], ["origin story", "récit des origines"],
      ["lair", "repaire secret"], ["gadget", "gadget"], ["mutant", "mutant"], ["teleport", "se téléporter"],
      ["nemesis", "ennemi juré"], ["heroic", "héroïque"],
    ],
  },
  {
    id: 48, level: 3, cefr: "A2+", gradeFr: "Pré-interm. · 4e", family: "outils", category: "connectors",
    titleFr: "Mots de liaison (connecteurs)", titleEn: "Linking Words",
    entries: [
      ["firstly", "premièrement"], ["then", "ensuite"], ["next", "puis"], ["finally", "enfin"],
      ["because", "parce que"], ["so", "donc"], ["but", "mais"], ["although", "bien que"],
      ["however", "cependant"], ["whereas", "tandis que"], ["also", "aussi"], ["besides", "de plus"],
      ["instead", "au lieu de"], ["without", "sans"], ["before", "avant"], ["after", "après"],
      ["when", "quand"], ["as soon as", "dès que"], ["for example", "par exemple"], ["in fact", "en fait"],
    ],
  },
  // =========================================================================
  // PALIER 4 — B1 · Intermédiaire (3e–2nde · 16 thèmes authentiques B1)
  // =========================================================================
  {
    id: 49, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "nature", category: "weather_nature",
    titleFr: "Climat & pollution", titleEn: "Climate Crisis",
    entries: [
      ["climate", "climat"], ["warming", "réchauffement"], ["greenhouse", "effet de serre"], ["carbon", "carbone"],
      ["emissions", "rejets / gaz"], ["fossil fuels", "énergies fossiles"], ["coal", "charbon"], ["smoke", "fumée"],
      ["waste", "déchets"], ["plastic", "plastique"], ["litter", "détritus"], ["toxic", "toxique"],
      ["melting", "fonte"], ["ozone", "ozone"], ["fumes", "gaz d'échappement"], ["wildlife", "faune sauvage"],
      ["endangered", "menacé"], ["extinct", "éteint (espèce)"], ["threat", "menace"], ["pollute", "polluer"],
    ],
  },
  {
    id: 50, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "nature", category: "weather_nature",
    titleFr: "Écologie & solutions", titleEn: "Green Solutions",
    entries: [
      ["recycle", "recycler"], ["reuse", "réutiliser"], ["reduce", "réduire"], ["solar", "solaire"],
      ["wind power", "éolien"], ["renewable", "renouvelable"], ["organic", "biologique"], ["electric", "électrique"],
      ["carpool", "covoiturage"], ["bike lane", "piste cyclable"], ["plant", "planter"], ["ban", "interdire"],
      ["eco-friendly", "écologique"], ["sustainable", "durable"], ["solar panel", "panneau solaire"], ["compost", "compost"],
      ["rainwater", "eau de pluie"], ["wildlife park", "réserve"], ["awareness", "prise de conscience"],
    ],
  },
  {
    id: 51, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "culture", category: "media_tech",
    titleFr: "Médias & actualité", titleEn: "Media & News",
    entries: [
      ["newspaper", "journal"], ["headline", "gros titre"], ["journalist", "journaliste"], ["reporter", "grand reporter"],
      ["broadcast", "diffuser"], ["channel", "chaîne"], ["fake news", "infox"], ["rumour", "rumeur"],
      ["source", "source"], ["bias", "parti pris"], ["censorship", "censure"], ["press", "presse"],
      ["advert", "publicité"], ["viral", "viral"], ["viewer", "téléspectateur"], ["article", "article"],
      ["survey", "sondage"], ["live", "en direct"], ["issue", "numéro / sujet"], ["reliable", "fiable"],
    ],
  },
  {
    id: 52, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "culture", category: "media_tech",
    titleFr: "Réseaux sociaux", titleEn: "Social Media",
    entries: [
      ["profile", "profil"], ["follower", "abonné"], ["influencer", "influenceur"], ["trend", "tendance"],
      ["post", "publication"], ["comment", "commentaire"], ["privacy", "vie privée"], ["data", "données"],
      ["addiction", "dépendance"], ["filter", "filtre"], ["stream", "diffusion"], ["account", "compte"],
      ["block", "bloquer"], ["report", "signaler"], ["scroll", "faire défiler"], ["content", "contenu"],
      ["network", "réseau"], ["fame", "célébrité"], ["feedback", "retour / avis"], ["harass", "harceler"],
    ],
  },
  {
    id: 53, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "ecole", category: "school_work",
    titleFr: "Monde du travail", titleEn: "Work & Career",
    entries: [
      ["career", "carrière"], ["salary", "salaire"], ["wage", "paie"], ["company", "entreprise"],
      ["factory", "usine"], ["office", "bureau"], ["manager", "responsable"], ["employee", "employé"],
      ["engineer", "ingénieur"], ["lawyer", "avocat"], ["union", "syndicat"], ["strike", "grève"],
      ["contract", "contrat"], ["full-time", "temps plein"], ["overtime", "heures sup"], ["unemployed", "au chômage"],
      ["apply", "postuler"], ["hire", "embaucher"], ["resign", "démissionner"], ["retire", "prendre sa retraite"],
    ],
  },
  {
    id: 54, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "ecole", category: "school_work",
    titleFr: "Études à l'étranger", titleEn: "Study Abroad",
    entries: [
      ["exchange", "échange"], ["gap year", "année de césure"], ["host family", "famille d'accueil"], ["campus", "campus"],
      ["scholarship", "bourse"], ["degree", "diplôme"], ["student", "étudiant"], ["lecture", "cours magistral"],
      ["dormitory", "résidence"], ["roommate", "colocataire"], ["homesick", "mal du pays"], ["fluent", "courant (langue)"],
      ["bilingual", "bilingue"], ["independence", "autonomie"], ["adapt", "s'adapter"], ["overseas", "outre-mer"],
      ["custom", "coutume"], ["journey", "périple"],
    ],
  },
  {
    id: 55, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "culture", category: "sports_arts",
    titleFr: "Théâtre & arts de la scène", titleEn: "Theatre & Stage",
    entries: [
      ["playwright", "dramaturge"], ["spotlight", "projecteur"], ["rehearsal", "répétition"], ["script", "scénario / texte"],
      ["monologue", "monologue"], ["tragedy", "tragédie"], ["applause", "applaudissements"], ["backstage", "coulisses"],
      ["balcony", "balcon"], ["audition", "audition"], ["cast", "distribution"], ["performance", "représentation"],
      ["puppet", "marionnette"], ["opera", "opéra"], ["ballet", "ballet"], ["circus", "cirque"],
      ["juggler", "jongleur"], ["acrobat", "acrobate"],
    ],
  },
  {
    id: 56, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "humain", category: "crime_society",
    titleFr: "Manifestations & droits civiques", titleEn: "Equal Rights",
    entries: [
      ["equality", "égalité"], ["rights", "droits"], ["justice", "justice"], ["law", "loi"],
      ["protest", "manifestation"], ["rally", "rassemblement"], ["boycott", "boycott"], ["slogan", "slogan"],
      ["activist", "militant"], ["racism", "racisme"], ["unfair", "injuste"], ["gender", "genre"],
      ["equal pay", "égalité salariale"], ["peace", "paix"], ["struggle", "lutte"], ["courage", "courage"],
      ["leader", "figure de proue"], ["freedom", "liberté"], ["defend", "défendre"], ["fairness", "équité"],
    ],
  },
  {
    id: 57, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "culture", category: "media_tech",
    titleFr: "Espace, planètes & astronomie", titleEn: "Space & Astronomy",
    entries: [
      ["planet", "planète"], ["galaxy", "galaxie"], ["rocket", "fusée"], ["astronaut", "astronaute"],
      ["satellite", "satellite"], ["gravity", "gravité"], ["orbit", "orbite"], ["moon", "lune"],
      ["telescope", "télescope"], ["spaceship", "vaisseau spatial"], ["asteroid", "astéroïde"], ["comet", "comète"],
      ["eclipse", "éclipse"], ["crater", "cratère"], ["launch", "lancement"], ["space station", "station spatiale"],
      ["Milky Way", "Voie lactée"], ["rover", "astromobile"],
    ],
  },
  {
    id: 58, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "culture", category: "sports_arts",
    titleFr: "Peinture, sculpture & musées", titleEn: "Visual Arts",
    entries: [
      ["sculpture", "sculpture"], ["portrait", "portrait"], ["landscape", "paysage"], ["mural", "fresque"],
      ["graffiti", "graffiti"], ["street art", "art urbain"], ["frame", "cadre"], ["canvas", "toile"],
      ["paintbrush", "pinceau"], ["shade", "nuance / ombre"], ["background", "arrière-plan"], ["foreground", "premier plan"],
      ["exhibition", "exposition"], ["gallery", "galerie"], ["masterpiece", "chef-d'œuvre"], ["artist", "artiste"],
      ["sketch", "croquis"], ["colorful", "coloré"], ["abstract", "abstrait"], ["symbol", "symbole"],
    ],
  },
  {
    id: 59, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "humain", category: "body_health",
    titleFr: "Bien-être & forme", titleEn: "Wellbeing",
    entries: [
      ["diet", "alimentation"], ["balanced", "équilibré"], ["vitamin", "vitamine"], ["junk food", "malbouffe"],
      ["overweight", "en surpoids"], ["fitness", "forme physique"], ["workout", "entraînement"], ["strength", "force"],
      ["stamina", "endurance"], ["stress", "stress"], ["rest", "repos"], ["relax", "se détendre"],
      ["habit", "habitude"], ["smoking", "tabagisme"], ["injury", "blessure"], ["recover", "guérir"],
      ["lifestyle", "mode de vie"], ["breathe", "respirer"], ["prevent", "prévenir"],
    ],
  },
  {
    id: 60, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "voyages", category: "town_travel",
    titleFr: "Ville & habitat", titleEn: "Urban Life",
    entries: [
      ["suburb", "banlieue"], ["downtown", "centre-ville"], ["district", "quartier"], ["housing", "logement"],
      ["rent", "loyer"], ["landlord", "propriétaire"], ["tenant", "locataire"], ["traffic", "circulation"],
      ["congestion", "embouteillage"], ["commuter", "navetteur"], ["pedestrian", "piéton"], ["green space", "espace vert"],
      ["noisy", "bruyant"], ["safe", "sûr"], ["lively", "animé"], ["bench", "banc"],
      ["fountain", "fontaine"], ["renovate", "rénover"], ["resident", "habitant"],
    ],
  },
  {
    id: 61, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "quotidien", category: "home_objects",
    titleFr: "Budget & consommation", titleEn: "Money & Budget",
    entries: [
      ["budget", "budget"], ["savings", "épargne"], ["credit card", "carte bancaire"], ["bank account", "compte bancaire"],
      ["note", "billet de banque"], ["loan", "prêt"], ["debt", "dette"], ["tax", "impôt / taxe"],
      ["bargain", "bonne affaire"], ["discount", "réduction"], ["brand", "marque"], ["luxury", "luxe"],
      ["second-hand", "d'occasion"], ["refund", "remboursement"], ["receipt", "ticket de caisse"], ["afford", "avoir les moyens"],
      ["wealthy", "aisé / riche"], ["purse", "porte-monnaie"], ["checkout", "caisse"],
    ],
  },
  {
    id: 62, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "voyages", category: "town_travel",
    titleFr: "Tourisme & patrimoine", titleEn: "Tourism",
    entries: [
      ["landmark", "monument phare"], ["monument", "monument"], ["cathedral", "cathédrale"], ["ruins", "ruines"],
      ["heritage", "patrimoine"], ["temple", "temple"], ["statue", "statue"], ["harbour", "port"],
      ["resort", "station balnéaire"], ["cruise", "croisière"], ["backpacker", "routard"], ["local", "habitant local"],
      ["festival", "festival"], ["overcrowded", "surpeuplé"], ["tour", "visite guidée"], ["breathtaking", "à couper le souffle"],
      ["historic", "historique"], ["scenery", "paysage"], ["booking", "réservation"], ["hostel", "auberge"],
    ],
  },
  {
    id: 63, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "outils", category: "verbs_actions",
    titleFr: "Débattre & argumenter", titleEn: "Debating",
    entries: [
      ["opinion", "opinion"], ["view", "point de vue"], ["argument", "argument"], ["reason", "raison"],
      ["agree", "être d'accord"], ["disagree", "être en désaccord"], ["claim", "affirmer"], ["suggest", "suggérer"],
      ["convince", "convaincre"], ["doubt", "douter"], ["pros", "avantages"], ["cons", "inconvénients"],
      ["advantage", "atout"], ["drawback", "inconvénient"], ["solve", "résoudre"], ["conclude", "conclure"],
      ["admit", "admettre"], ["deny", "nier"], ["support", "soutenir"], ["oppose", "s'opposer"],
    ],
  },
  {
    id: 64, level: 4, cefr: "B1", gradeFr: "Intermédiaire · 3e–2nde", family: "outils", category: "verbs_actions",
    titleFr: "Verbes à particule B1 (phrasal verbs)", titleEn: "B1 Phrasal Verbs",
    entries: [
      ["give up", "abandonner"], ["look for", "chercher"], ["look after", "s'occuper de"], ["find out", "découvrir"],
      ["turn on", "allumer"], ["turn off", "éteindre"], ["pick up", "ramasser / chercher"], ["put on", "mettre (habit)"],
      ["take off", "enlever / décoller"], ["grow up", "grandir"], ["get on", "bien s'entendre"], ["carry on", "continuer"],
      ["run out", "manquer de"], ["set up", "créer / installer"], ["break down", "tomber en panne"], ["come back", "revenir"],
      ["work out", "s'entraîner / résoudre"], ["hang out", "traîner (amis)"], ["slow down", "ralentir"], ["hurry up", "se dépêcher"],
    ],
  },

  // =========================================================================
  // PALIER 5 — B2 · Avancé (1re–Terminale · 16 thèmes axes du Bac 100 % B2)
  // =========================================================================
  {
    id: 65, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "culture", category: "media_tech",
    titleFr: "IA, robots & algorithmes", titleEn: "AI & Tech",
    entries: [
      ["algorithm", "algorithme"], ["robotics", "robotique"], ["automation", "automatisation"], ["device", "appareil"],
      ["virtual", "virtuel"], ["augmented", "augmenté"], ["sensor", "capteur"], ["drone", "drone"],
      ["hacker", "pirate"], ["breach", "faille"], ["surveillance", "surveillance"], ["biometric", "biométrique"],
      ["smart", "intelligent"], ["microchip", "puce électronique"], ["breakthrough", "avancée majeure"], ["ethics", "éthique"],
      ["software", "logiciel"], ["database", "base de données"], ["neural", "neuronal"], ["cyborg", "cyborg"],
    ],
  },
  {
    id: 66, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "humain", category: "body_health",
    titleFr: "Médecine, ADN & biologie", titleEn: "Medicine & Biology",
    entries: [
      ["vaccine", "vaccin"], ["antibiotic", "antibiotique"], ["surgery", "chirurgie"], ["surgeon", "chirurgien"],
      ["organ", "organe"], ["transplant", "greffe"], ["DNA", "ADN"], ["gene", "gène"],
      ["cell", "cellule"], ["virus", "virus"], ["bacteria", "bactérie"], ["immune system", "système immunitaire"],
      ["diagnosis", "diagnostic"], ["symptom", "symptôme"], ["therapy", "thérapie"], ["clinical trial", "essai clinique"],
      ["microscope", "microscope"], ["stem cell", "cellule souche"], ["contagious", "contagieux"], ["prescription", "ordonnance"],
    ],
  },
  {
    id: 67, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "culture", category: "crime_society",
    titleFr: "Dictature, censure & propagande", titleEn: "Censorship & Power",
    entries: [
      ["propaganda", "propagande"], ["satire", "satire"], ["caricature", "caricature"], ["dictatorship", "dictature"],
      ["tyrant", "tyran"], ["regime", "régime"], ["brainwash", "endoctriner"], ["curfew", "couvre-feu"],
      ["spy", "espion"], ["treason", "trahison"], ["clandestine", "clandestin"], ["dissent", "dissidence"],
      ["rebel", "rebelle"], ["uprising", "soulèvement"], ["coup", "coup d'État"], ["martial law", "loi martiale"],
      ["indoctrinate", "embrigader"], ["banned", "interdit"], ["informant", "informateur"], ["oppression", "oppression"],
    ],
  },
  {
    id: 68, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "voyages", category: "crime_society",
    titleFr: "Guerre, paix & histoire", titleEn: "War & History",
    entries: [
      ["treaty", "traité"], ["ceasefire", "cessez-le-feu"], ["soldier", "soldat"], ["trench", "tranchée"],
      ["battlefield", "champ de bataille"], ["troop", "troupe"], ["artillery", "artillerie"], ["alliance", "alliance"],
      ["invasion", "invasion"], ["occupation", "occupation"], ["surrender", "capituler"], ["veteran", "vétéran"],
      ["memorial", "mémorial"], ["armistice", "armistice"], ["civilian", "civil"], ["bombing", "bombardement"],
      ["partisan", "résistant"], ["peacekeeper", "casque bleu"], ["siege", "siège militaire"], ["commemoration", "commémoration"],
    ],
  },
  {
    id: 69, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "humain", category: "crime_society",
    titleFr: "Diversité, égalité & inclusion", titleEn: "Inclusion",
    entries: [
      ["diversity", "diversité"], ["inclusion", "inclusion"], ["minority", "minorité"], ["integration", "intégration"],
      ["melting pot", "creuset culturel"], ["prejudice", "préjugé"], ["stereotype", "stéréotype"], ["inequality", "inégalité"],
      ["quota", "quota"], ["barrier", "barrière"], ["tolerance", "tolérance"], ["acceptance", "acceptation"],
      ["pride", "fierté"], ["empower", "émanciper"], ["gap", "écart"], ["outcast", "exclu"],
      ["equitable", "équitable"], ["unjust", "injuste"], ["overcome", "surmonter"], ["visibility", "visibilité"],
    ],
  },
  {
    id: 70, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "voyages", category: "town_travel",
    titleFr: "Immigration, visa & frontières", titleEn: "Migration",
    entries: [
      ["migrant", "migrant"], ["refugee", "réfugié"], ["asylum", "asile"], ["exile", "exil"],
      ["border", "frontière"], ["flee", "fuir"], ["homeland", "terre natale"], ["smuggler", "passeur"],
      ["opportunity", "opportunité"], ["hardship", "épreuve"], ["poverty", "pauvreté"], ["citizenship", "citoyenneté"],
      ["deport", "expulser"], ["settle", "s'installer"], ["belonging", "appartenance"], ["uprooted", "déraciné"],
      ["customs", "douane"], ["visa", "visa"], ["diaspora", "diaspora"],
    ],
  },
  {
    id: 71, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "ecole", category: "crime_society",
    titleFr: "Bourse, commerce & économie", titleEn: "Global Economy",
    entries: [
      ["trade", "commerce"], ["global", "mondial"], ["market", "marché"], ["outsourcing", "délocalisation"],
      ["supply chain", "chaîne logistique"], ["profit", "profit"], ["growth", "croissance"], ["crisis", "crise"],
      ["inflation", "inflation"], ["wealth", "richesse"], ["sweatshop", "atelier clandestin"], ["fair trade", "commerce équitable"],
      ["tariff", "droit de douane"], ["export", "exporter"], ["import", "importer"], ["consumerism", "consumérisme"],
      ["shortage", "pénurie"], ["invest", "investir"], ["shareholder", "actionnaire"], ["collapse", "effondrement"],
    ],
  },
  {
    id: 72, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "ecole", category: "crime_society",
    titleFr: "Tribunal, lois & démocratie", titleEn: "Law & Democracy",
    entries: [
      ["democracy", "démocratie"], ["constitution", "constitution"], ["parliament", "parlement"], ["citizen", "citoyen"],
      ["ballot", "scrutin / bulletin"], ["court", "tribunal"], ["judge", "juge"], ["jury", "jury"],
      ["trial", "procès"], ["verdict", "verdict"], ["sentence", "peine"], ["amendment", "amendement"],
      ["corruption", "corruption"], ["reform", "réforme"], ["campaign", "campagne"], ["policy", "politique publique"],
      ["prohibition", "prohibition"], ["debate", "débat"], ["accountable", "responsable"], ["rule of law", "État de droit"],
    ],
  },
  {
    id: 73, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "ecole", category: "school_work",
    titleFr: "Université, diplômes & recherche", titleEn: "Higher Education",
    entries: [
      ["university", "université"], ["tuition fees", "frais de scolarité"], ["student loan", "prêt étudiant"], ["bachelor", "licence"],
      ["master", "master"], ["seminar", "séminaire"], ["professor", "professeur d'université"], ["thesis", "thèse"],
      ["graduate", "diplômé"], ["undergraduate", "étudiant en licence"], ["deadline", "date limite"], ["knowledge", "savoir"],
      ["elite", "élite"], ["ivy league", "grandes universités"], ["grant", "subvention / bourse"], ["enroll", "s'inscrire"],
      ["curriculum", "cursus"], ["faculty", "faculté"], ["mentor", "tuteur"], ["prestigious", "prestigieux"],
    ],
  },
  {
    id: 74, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "ecole", category: "school_work",
    titleFr: "Vie de bureau & télétravail", titleEn: "Corporate World",
    entries: [
      ["remote work", "télétravail"], ["coworker", "collaborateur"], ["headquarters", "siège social"], ["boardroom", "salle du conseil"],
      ["executive", "cadre dirigeant"], ["CEO", "PDG"], ["freelancer", "indépendant"], ["entrepreneur", "entrepreneur"],
      ["startup", "jeune pousse"], ["merger", "fusion"], ["layoff", "licenciement"], ["burnout", "épuisement"],
      ["maternity leave", "congé maternité"], ["bonus", "prime"], ["promotion", "promotion"], ["productivity", "productivité"],
      ["commute", "trajet domicile-travail"], ["conference call", "audioconférence"], ["trade union", "syndicat professionnel"], ["internship", "stage"],
    ],
  },
  {
    id: 75, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "culture", category: "sports_arts",
    titleFr: "Mythes, magie & fantastique", titleEn: "Myth & Fantasy",
    entries: [
      ["vampire", "vampire"], ["werewolf", "loup-garou"], ["curse", "malédiction"], ["spell", "sortilège"],
      ["prophecy", "prophétie"], ["sorcerer", "sorcier"], ["phantom", "fantôme / spectre"], ["haunted", "hanté"],
      ["nightmare", "cauchemar"], ["supernatural", "surnaturel"], ["labyrinth", "labyrinthe"], ["underworld", "monde souterrain"],
      ["immortal", "immortel"], ["shapeshifter", "métamorphe"], ["cauldron", "chaudron"], ["potion", "potion"],
      ["amulet", "amulette"], ["enchantment", "enchantement"], ["omen", "présage"], ["gargoyle", "gargouille"],
    ],
  },
  {
    id: 76, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "nature", category: "weather_nature",
    titleFr: "Biodiversité, forêts & climat", titleEn: "Biodiversity",
    entries: [
      ["biodiversity", "biodiversité"], ["ecosystem", "écosystème"], ["deforestation", "déforestation"], ["habitat", "habitat"],
      ["species", "espèce"], ["conservation", "préservation"], ["nuclear", "nucléaire"], ["wind farm", "parc éolien"],
      ["hydropower", "hydroélectricité"], ["grid", "réseau électrique"], ["emission", "émission"], ["neutrality", "neutralité"],
      ["pledge", "engagement"], ["summit", "sommet"], ["subsidy", "subvention agricole"], ["greenwashing", "écoblanchiment"],
      ["scarce", "rare"], ["resource", "ressource"], ["preserve", "préserver"], ["deplete", "épuiser"],
    ],
  },
  {
    id: 77, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "culture", category: "media_tech",
    titleFr: "Journalisme d'enquête & infox", titleEn: "Press & Truth",
    entries: [
      ["whistleblower", "lanceur d'alerte"], ["leak", "fuite"], ["tabloid", "presse à scandale"], ["broadsheet", "journal de référence"],
      ["editorial", "éditorial"], ["spin", "manipulation"], ["misinformation", "désinformation"], ["echo chamber", "bulle de filtres"],
      ["fact-check", "vérifier les faits"], ["trustworthy", "fiable / crédible"], ["scandal", "scandale"], ["outrage", "indignation"],
      ["watchdog", "contre-pouvoir"], ["uncover", "révéler"], ["accurate", "exact"], ["mislead", "induire en erreur"],
      ["clickbait", "piège à clics"], ["hoax", "canular"], ["anonymous", "anonyme"], ["press freedom", "liberté de la presse"],
    ],
  },
  {
    id: 78, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "humain", category: "colors_adj",
    titleFr: "Émotions nuancées (B2)", titleEn: "B2 Feelings",
    entries: [
      ["overwhelmed", "submergé"], ["thrilled", "enchanté"], ["bewildered", "perplexe"], ["skeptical", "sceptique"],
      ["reluctant", "réticent"], ["eager", "impatient / désireux"], ["resentful", "amer / rancunier"], ["nostalgic", "nostalgique"],
      ["torn", "déchiré / partagé"], ["empathetic", "empathique"], ["indifferent", "indifférent"], ["outraged", "indigné"],
      ["appalled", "consterné"], ["hopeful", "plein d'espoir"], ["bitter", "amer"], ["stunned", "stupéfait"],
      ["determined", "déterminé"], ["fulfilled", "épanoui"], ["helpless", "impuissant"], ["elated", "euphorique"],
    ],
  },
  {
    id: 79, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "outils", category: "verbs_actions",
    titleFr: "Verbes à particule B2 (phrasal verbs)", titleEn: "B2 Phrasal Verbs",
    entries: [
      ["bring about", "provoquer"], ["carry out", "mener à bien"], ["come up with", "trouver (idée)"], ["deal with", "gérer / traiter"],
      ["figure out", "comprendre"], ["get rid of", "se débarrasser"], ["keep up with", "suivre le rythme"], ["make up for", "compenser"],
      ["point out", "souligner"], ["put up with", "tolérer"], ["rely on", "compter sur"], ["stand up for", "défendre"],
      ["turn out", "s'avérer"], ["back up", "soutenir / sauvegarder"], ["account for", "expliquer / représenter"], ["step down", "démissionner"],
      ["speak out", "dénoncer"], ["phase out", "supprimer peu à peu"], ["look into", "enquêter sur"], ["stem from", "découler de"],
    ],
  },
  {
    id: 80, level: 5, cefr: "B2", gradeFr: "Avancé · 1re–Term", family: "outils", category: "connectors",
    titleFr: "Connecteurs logiques avancés (Bac)", titleEn: "B2 Connectors",
    entries: [
      ["furthermore", "de plus"], ["moreover", "en outre"], ["nonetheless", "néanmoins"], ["nevertheless", "toutefois"],
      ["despite", "malgré"], ["therefore", "par conséquent"], ["consequently", "en conséquence"], ["thus", "ainsi"],
      ["hence", "d'où"], ["otherwise", "autrement"], ["indeed", "en effet"], ["for instance", "par exemple"],
      ["namely", "à savoir"], ["overall", "dans l'ensemble"], ["to sum up", "pour résumer"], ["meanwhile", "pendant ce temps"],
      ["provided that", "à condition que"], ["unlike", "contrairement à"], ["even so", "malgré tout"], ["broadly", "globalement"],
    ],
  },
];
