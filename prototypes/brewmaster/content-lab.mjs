/**
 * Mode B: L'Alambic des Potions (True A1 -> B2+ Progression!)
 * 8 full Alchemy Tables (100 curated recipes total!) with Pedagogical Booms:
 *  1. daily-actions (A1)  : 8 everyday 6e verb+object pairs (RIDE A BIKE, PLAY FOOTBALL, WATCH TV...)
 *  2. compounds     (A1+) : 8 magic compound words (SUN+GLASSES, RAIN+BOW, TOOTH+BRUSH, SNOW+MAN...)
 *  3. be-have-do    (A2)  : 13 BE / HAVE / DO & THERE IS/ARE agreements (anti-French-trap!)
 *  4. questions     (A2+) : 10 WH- / HOW question pairs (HOW OLD, HOW MANY vs HOW MUCH, WHAT TIME...)
 *  5. collocations  (B1)  : 12 anti-French-trap collocations (MAKE, DO, HAVE, TAKE, GIVE, PAY)
 *  6. phrasals-1    (B1)  : 22 essential phrasal verbs (TURN, LOOK, RUN, PUT, GIVE, GET, TAKE, PICK)
 *  7. phrasals-2    (B1+) : 16 advanced phrasal verbs (BREAK, BRING, CARRY, COME, FIND, KEEP, SET, WORK)
 *  8. word-alchemy  (B2)  : 11 prefix & suffix morphology brews (UN-, DIS-, IM-, IN-, RE-, -LESS, -FUL, MIS-)
 */

export const ALCHEMY_TABLES = {
  "daily-actions": {
    id: "daily-actions",
    titleFr: "Actions du Quotidien (A1)",
    subtitleFr: "8 paires verbe + objet de 6e (table allégée A1 !)",
    leftLabel: "Verbe",
    rightLabel: "Objet",
    leftItems: ["PLAY", "RIDE", "WATCH", "LISTEN TO", "READ", "DRINK"],
    rightItems: ["A BIKE", "FOOTBALL", "TV", "MUSIC", "A BOOK", "WATER"],
    leftColor: "#16a34a",
    rightColor: "#0284c7",
    recipes: [
      {
        id: "act-ride-bike", verb: "RIDE", particle: "A BIKE", level: "A1", potionName: "Two-Wheel Dash", color: "#22c55e",
        meaningEn: "cycle on a bicycle", meaningFr: "faire du vélo",
        exampleEn: "I ride a bike to school every morning.",
        prompts: { A1: "Go to the park on two wheels: [ ___ ___ ]!", A2: "Cycle to school on two wheels: [ ___ ___ ]!" },
        contrasts: {
          "PLAY+A BIKE": "Piège ! En anglais on ne joue pas au vélo : c'est toujours « RIDE a bike » !",
          "DRINK+A BIKE": "On boit de l'eau (DRINK), mais on monte à vélo : « RIDE a bike » !",
        },
      },
      {
        id: "act-play-football", verb: "PLAY", particle: "FOOTBALL", level: "A1", potionName: "Golden Goal Brew", color: "#10b981",
        meaningEn: "play soccer", meaningFr: "jouer au football",
        exampleEn: "Sam and Juno play football on Saturday.",
        prompts: { A1: "Kick the ball and score a goal: [ ___ ___ ]!", A2: "Run on the pitch and score: [ ___ ___ ]!" },
        contrasts: {
          "WATCH+FOOTBALL": "« WATCH football » = regarder un match ; pour jouer sur le terrain, c'est « PLAY football » !",
        },
      },
      {
        id: "act-watch-tv", verb: "WATCH", particle: "TV", level: "A1", potionName: "Screen-Glow Tonic", color: "#3b82f6",
        meaningEn: "watch television", meaningFr: "regarder la télévision",
        exampleEn: "We watch TV after dinner.",
        prompts: { A1: "My favourite cartoon is on screen: [ ___ ___ ]!", A2: "Sit on the sofa and see the show: [ ___ ___ ]!" },
        contrasts: {
          "READ+TV": "On lit un livre (READ a book), mais on regarde un écran : « WATCH TV » !",
          "LISTEN TO+TV": "Pour la télévision on regarde l'écran : « WATCH TV » !",
        },
      },
      {
        id: "act-listen-music", verb: "LISTEN TO", particle: "MUSIC", level: "A1", potionName: "Headphone Melody", color: "#a855f7",
        meaningEn: "enjoy songs with your ears", meaningFr: "écouter de la musique",
        exampleEn: "Juno loves to listen to music on the bus.",
        prompts: { A1: "Put on your headphones and [ ___ ___ ]!", A2: "Enjoy your favourite songs: [ ___ ___ ]!" },
        contrasts: {
          "WATCH+MUSIC": "On ne regarde pas la musique ! Avec les oreilles, c'est « LISTEN TO music » !",
          "PLAY+MUSIC": "« PLAY music » = jouer d'un instrument ; avec un casque, c'est « LISTEN TO music » !",
        },
      },
      {
        id: "act-play-music", verb: "PLAY", particle: "MUSIC", level: "A1", potionName: "Band Spark Elixir", color: "#ec4899",
        meaningEn: "perform songs on an instrument", meaningFr: "jouer de la musique",
        exampleEn: "Let's grab our guitars and play music!",
        prompts: { A1: "Grab your guitar on stage and [ ___ ___ ]!", A2: "Perform live with your band: [ ___ ___ ]!" },
        contrasts: {
          "LISTEN TO+MUSIC": "« LISTEN TO music » = écouter ; ici tu tiens une guitare : « PLAY music » !",
        },
      },
      {
        id: "act-read-book", verb: "READ", particle: "A BOOK", level: "A1", potionName: "Story-Page Elixir", color: "#f59e0b",
        meaningEn: "read a novel or comic", meaningFr: "lire un livre",
        exampleEn: "Maya reads a book every evening.",
        prompts: { A1: "Enjoy a great story in the library: [ ___ ___ ]!", A2: "Discover every chapter of this novel: [ ___ ___ ]!" },
        contrasts: {
          "WATCH+A BOOK": "On ne regarde pas un livre comme la télé : on le lit (« READ a book ») !",
        },
      },
      {
        id: "act-drink-water", verb: "DRINK", particle: "WATER", level: "A1", potionName: "Fresh-Splash Potion", color: "#06b6d4",
        meaningEn: "have a glass of water", meaningFr: "boire de l'eau",
        exampleEn: "Drink water after running!",
        prompts: { A1: "I'm really thirsty after sport: [ ___ ___ ]!", A2: "Stay hydrated in summer: [ ___ ___ ]!" },
        contrasts: {
          "PLAY+WATER": "Quand on a soif, on boit de l'eau : « DRINK water » !",
        },
      },
      {
        id: "act-watch-football", verb: "WATCH", particle: "FOOTBALL", level: "A1", potionName: "Stadium-Cheer Brew", color: "#14b8a6",
        meaningEn: "see a match as a spectator", meaningFr: "regarder un match de foot",
        exampleEn: "We watch football together at the stadium.",
        prompts: { A1: "Sit in the stadium stands and [ ___ ___ ]!", A2: "Cheer from your seat and [ ___ ___ ]!" },
        contrasts: {
          "PLAY+FOOTBALL": "« PLAY football » = jouer sur le terrain ; depuis les tribunes, on dit « WATCH football » !",
        },
      },
    ],
  },

  compounds: {
    id: "compounds",
    titleFr: "Mots Composés Magiques (A1+)",
    subtitleFr: "8 mots fusionnés dans le chaudron (table allégée A1+ !)",
    leftLabel: "Mot 1",
    rightLabel: "Mot 2",
    leftItems: ["SUN", "RAIN", "TOOTH", "BED", "CLASS", "SNOW"],
    rightItems: ["GLASSES", "BOW", "BRUSH", "ROOM", "MAN", "BALL"],
    leftColor: "#eab308",
    rightColor: "#0ea5e9",
    recipes: [
      {
        id: "cmp-sunglasses", verb: "SUN", particle: "GLASSES", level: "A1", potionName: "SUNGLASSES", color: "#f59e0b",
        meaningEn: "dark glasses for sunny days", meaningFr: "lunettes de soleil (SUNGLASSES)",
        exampleEn: "Put on your sunglasses — it's super bright!",
        prompts: { A1: "Bright summer sky! Protect your eyes: [ ___ + ___ ]!", A2: "Dark shades for a sunny beach: [ ___ + ___ ]!" },
        contrasts: { "RAIN+GLASSES": "On les met quand il y a du soleil (SUN) : « SUN + GLASSES = SUNGLASSES » !" },
      },
      {
        id: "cmp-rainbow", verb: "RAIN", particle: "BOW", level: "A1", potionName: "RAINBOW", color: "#ec4899",
        meaningEn: "colourful arch in the sky", meaningFr: "arc-en-ciel (RAINBOW)",
        exampleEn: "Look at that giant rainbow over Tower Bridge!",
        prompts: { A1: "Seven colours in the sky after rain: [ ___ + ___ ]!", A2: "A colourful arch after a shower: [ ___ + ___ ]!" },
        contrasts: { "SUN+BOW": "En anglais, l'arc-en-ciel est un « arc de pluie » : « RAIN + BOW = RAINBOW » !" },
      },
      {
        id: "cmp-toothbrush", verb: "TOOTH", particle: "BRUSH", level: "A1", potionName: "TOOTHBRUSH", color: "#06b6d4",
        meaningEn: "brush for cleaning teeth", meaningFr: "brosse à dents (TOOTHBRUSH)",
        exampleEn: "Don't forget your toothbrush for the school trip!",
        prompts: { A1: "Clean your teeth every night with a [ ___ + ___ ]!", A2: "Minty paste goes on your [ ___ + ___ ]!" },
        contrasts: { "SUN+BRUSH": "Pour les dents (TOOTH), on fusionne « TOOTH + BRUSH = TOOTHBRUSH » !" },
      },
      {
        id: "cmp-bedroom", verb: "BED", particle: "ROOM", level: "A1", potionName: "BEDROOM", color: "#6366f1",
        meaningEn: "room where you sleep", meaningFr: "chambre à coucher (BEDROOM)",
        exampleEn: "My bedroom has posters of London on the wall.",
        prompts: { A1: "The room where you sleep at home: [ ___ + ___ ]!", A2: "Pillow, duvet and desk at home: [ ___ + ___ ]!" },
        contrasts: { "CLASS+ROOM": "« CLASSROOM » = salle de classe ! La chambre avec ton lit (BED), c'est « BED + ROOM » !" },
      },
      {
        id: "cmp-classroom", verb: "CLASS", particle: "ROOM", level: "A1", potionName: "CLASSROOM", color: "#2563eb",
        meaningEn: "room at school for lessons", meaningFr: "salle de classe (CLASSROOM)",
        exampleEn: "Our English classroom is on the second floor.",
        prompts: { A1: "Desks, a board and a teacher at school: [ ___ + ___ ]!", A2: "Where your English lesson takes place: [ ___ + ___ ]!" },
        contrasts: { "BED+ROOM": "« BEDROOM » = ta chambre ! À l'école, c'est « CLASS + ROOM = CLASSROOM » !" },
      },
      {
        id: "cmp-snowman", verb: "SNOW", particle: "MAN", level: "A1", potionName: "SNOWMAN", color: "#38bdf8",
        meaningEn: "winter figure made of snow", meaningFr: "bonhomme de neige (SNOWMAN)",
        exampleEn: "We built a giant snowman with a carrot nose!",
        prompts: { A1: "A carrot nose in winter! Build a [ ___ + ___ ]!", A2: "Scarf, hat and white snow in the garden: [ ___ + ___ ]!" },
        contrasts: { "SNOW+BALL": "« SNOWBALL » = boule de neige ! Le bonhomme avec une carotte, c'est « SNOW + MAN » !" },
      },
      {
        id: "cmp-snowball", verb: "SNOW", particle: "BALL", level: "A1", potionName: "SNOWBALL", color: "#0ea5e9",
        meaningEn: "round ball of packed snow", meaningFr: "boule de neige (SNOWBALL)",
        exampleEn: "Watch out! Sam just threw a snowball!",
        prompts: { A1: "Winter fight! Roll white snow into a [ ___ + ___ ]!", A2: "Throw a round icy sphere in winter: [ ___ + ___ ]!" },
        contrasts: { "SNOW+MAN": "« SNOWMAN » = bonhomme de neige ! La boule à lancer, c'est « SNOW + BALL » !" },
      },
      {
        id: "cmp-sunroom", verb: "SUN", particle: "ROOM", level: "A1", potionName: "SUNROOM", color: "#eab308",
        meaningEn: "bright glass room full of sunshine", meaningFr: "véranda ensoleillée (SUNROOM)",
        exampleEn: "Ollie loves napping in the warm sunroom.",
        prompts: { A1: "A bright warm glass room full of sunshine: [ ___ + ___ ]!", A2: "A sunny veranda full of light: [ ___ + ___ ]!" },
        contrasts: { "BED+ROOM": "« BEDROOM » = chambre ! La pièce pleine de soleil (SUN), c'est « SUN + ROOM » !" },
      },
    ],
  },

  "be-have-do": {
    id: "be-have-do",
    titleFr: "Accords BE / HAVE / DO (A2)",
    subtitleFr: "13 accords indispensables (SHE HAS, THEY ARE, THERE ARE…)",
    leftLabel: "Sujet",
    rightLabel: "Auxiliaire",
    leftItems: ["I", "YOU", "HE", "SHE", "WE", "THEY", "THERE"],
    rightItems: ["AM", "IS", "ARE", "HAVE", "HAS", "DO", "DOES"],
    leftColor: "#0ea5e9",
    rightColor: "#e11d48",
    recipes: [
      {
        id: "agr-i-am", verb: "I", particle: "AM", level: "A2", potionName: "I AM Elixir", color: "#22c55e",
        meaningEn: "1st person singular of BE", meaningFr: "je suis (I AM)",
        exampleEn: "I am ready for English Quest!",
        prompts: { A1: "Me? [ ___ ___ ] ready for the mission!", A2: "Me? [ ___ ___ ] super happy today!" },
        contrasts: {
          "I+IS": "Piège ! Avec « I », le verbe BE est toujours « I AM » (jamais I IS) !",
          "I+ARE": "Avec « I », on dit toujours « I AM » !",
        },
      },
      {
        id: "agr-she-is", verb: "SHE", particle: "IS", level: "A2", potionName: "SHE IS Tonic", color: "#ec4899",
        meaningEn: "3rd person singular feminine of BE", meaningFr: "elle est (SHE IS)",
        exampleEn: "She is our fastest runner!",
        prompts: { A1: "Maya? [ ___ ___ ] my best friend!", A2: "Alma? [ ___ ___ ] from London!" },
        contrasts: {
          "SHE+ARE": "« SHE » est singulier → toujours « SHE IS » !",
          "SHE+AM": "« AM » ne s'utilise qu'avec « I » ! Avec SHE, c'est « SHE IS » !",
        },
      },
      {
        id: "agr-he-is", verb: "HE", particle: "IS", level: "A2", potionName: "HE IS Tonic", color: "#3b82f6",
        meaningEn: "3rd person singular masculine of BE", meaningFr: "il est (HE IS)",
        exampleEn: "He is very tall and kind.",
        prompts: { A1: "Sam? [ ___ ___ ] a brave hero!", A2: "Sam? [ ___ ___ ] twelve years old!" },
        contrasts: {
          "HE+HAS": "Piège français ! Pour l'âge en anglais on utilise BE (« HE IS twelve »), jamais HAVE !",
          "HE+ARE": "« HE » est singulier → toujours « HE IS » !",
        },
      },
      {
        id: "agr-they-are", verb: "THEY", particle: "ARE", level: "A2", potionName: "THEY ARE Brew", color: "#f59e0b",
        meaningEn: "3rd person plural of BE", meaningFr: "ils / elles sont (THEY ARE)",
        exampleEn: "They are waiting at Tower Bridge.",
        prompts: { A1: "Maya & Sam? [ ___ ___ ] at the café!", A2: "My friends? [ ___ ___ ] all ready to play!" },
        contrasts: {
          "THEY+IS": "« THEY » est pluriel ! En anglais, toujours « THEY ARE » (jamais THEY IS) !",
        },
      },
      {
        id: "agr-we-are", verb: "WE", particle: "ARE", level: "A2", potionName: "WE ARE Shield", color: "#14b8a6",
        meaningEn: "1st person plural of BE", meaningFr: "nous sommes (WE ARE)",
        exampleEn: "We are the English Quest team!",
        prompts: { A1: "You and I? [ ___ ___ ] a great team!", A2: "My sister and I? [ ___ ___ ] in the same class!" },
        contrasts: { "WE+IS": "« WE » est pluriel → toujours « WE ARE » !" },
      },
      {
        id: "agr-you-are", verb: "YOU", particle: "ARE", level: "A2", potionName: "YOU ARE Spark", color: "#8b5cf6",
        meaningEn: "2nd person of BE", meaningFr: "tu es / vous êtes (YOU ARE)",
        exampleEn: "You are amazing at this game!",
        prompts: { A1: "Hey friend, [ ___ ___ ] super fast!", A2: "Hey chef, [ ___ ___ ] amazing today!" },
        contrasts: { "YOU+IS": "Avec « YOU », on dit toujours « YOU ARE » (même pour une seule personne) !" },
      },
      {
        id: "agr-she-has", verb: "SHE", particle: "HAS", level: "A2", potionName: "SHE HAS Gem", color: "#e11d48",
        meaningEn: "3rd person singular of HAVE", meaningFr: "elle a (SHE HAS)",
        exampleEn: "She has got a red cape!",
        prompts: { A1: "Maya? [ ___ ___ ] got a red cape!", A2: "Juno? [ ___ ___ ] got purple hair!" },
        contrasts: {
          "SHE+HAVE": "Classique piège ! À la 3e personne (HE / SHE / IT), HAVE devient toujours « HAS » !",
        },
      },
      {
        id: "agr-he-has", verb: "HE", particle: "HAS", level: "A2", potionName: "HE HAS Gem", color: "#dc2626",
        meaningEn: "3rd person singular of HAVE", meaningFr: "il a (HE HAS)",
        exampleEn: "He has got a cute puppy.",
        prompts: { A1: "Sam? [ ___ ___ ] got a cute puppy!", A2: "Basile? [ ___ ___ ] got long ears!" },
        contrasts: {
          "HE+HAVE": "À la 3e personne (HE / SHE / IT), on dit toujours « HE HAS » (jamais HE HAVE) !",
        },
      },
      {
        id: "agr-they-have", verb: "THEY", particle: "HAVE", level: "A2", potionName: "THEY HAVE Chest", color: "#d97706",
        meaningEn: "3rd person plural of HAVE", meaningFr: "ils / elles ont (THEY HAVE)",
        exampleEn: "They have got three London tickets.",
        prompts: { A1: "Maya & Sam? [ ___ ___ ] got three tickets!", A2: "My neighbours? [ ___ ___ ] got a big dog!" },
        contrasts: {
          "THEY+HAS": "« HAS » est réservé au singulier (HE/SHE/IT) ! Au pluriel : « THEY HAVE » !",
        },
      },
      {
        id: "agr-he-does", verb: "HE", particle: "DOES", level: "A2", potionName: "HE DOES Bolt", color: "#7c3aed",
        meaningEn: "3rd person singular of DO", meaningFr: "auxiliaire 3e pers. (HE DOES)",
        exampleEn: "Does he like pizza? — Yes, he does!",
        prompts: { A1: "Does Sam like tea? — Yes, [ ___ ___ ]!", A2: "Sam? [ ___ ___ ] his homework every evening!" },
        contrasts: {
          "HE+DO": "Piège ! À la 3e personne (HE / SHE / IT), DO prend -ES : « HE DOES » !",
        },
      },
      {
        id: "agr-you-do", verb: "YOU", particle: "DO", level: "A2", potionName: "YOU DO Spark", color: "#0284c7",
        meaningEn: "2nd person of DO", meaningFr: "auxiliaire tu/vous (YOU DO)",
        exampleEn: "You do great work in class!",
        prompts: { A1: "Great job! [ ___ ___ ] your homework every day!", A2: "Well done! [ ___ ___ ] your best in class!" },
        contrasts: {
          "YOU+DOES": "« DOES » ne s'utilise qu'avec HE / SHE / IT ! Avec YOU : « YOU DO » !",
        },
      },
      {
        id: "agr-there-is", verb: "THERE", particle: "IS", level: "A2", potionName: "THERE IS Lantern", color: "#10b981",
        meaningEn: "there exists (singular)", meaningFr: "il y a — singulier (THERE IS)",
        exampleEn: "There is one golden key on the desk.",
        prompts: { A1: "Look! [ ___ ___ ] ONE cat on the bridge!", A2: "Look! [ ___ ___ ] a secret door here!" },
        contrasts: {
          "THERE+HAVE": "Piège francophone ! « Il y a » ne se dit JAMAIS « THERE HAVE », mais « THERE IS » !",
          "THERE+ARE": "Un seul objet (singulier) → « THERE IS » !",
        },
      },
      {
        id: "agr-there-are", verb: "THERE", particle: "ARE", level: "A2", potionName: "THERE ARE Lantern", color: "#16a34a",
        meaningEn: "there exist (plural)", meaningFr: "il y a — pluriel (THERE ARE)",
        exampleEn: "There are two buses at the stop.",
        prompts: { A1: "Look! [ ___ ___ ] TWO dogs in the park!", A2: "Look! [ ___ ___ ] ten books on the shelf!" },
        contrasts: {
          "THERE+HAVE": "Piège francophone ! « Il y a » ne se dit JAMAIS « THERE HAVE », mais « THERE ARE » !",
          "THERE+IS": "Plusieurs objets (pluriel) → « THERE ARE » !",
        },
      },
    ],
  },

  questions: {
    id: "questions",
    titleFr: "Questions WH- & HOW (A2+)",
    subtitleFr: "10 mots interrogatifs clés (HOW OLD, HOW MANY vs MUCH, WHAT TIME…)",
    leftLabel: "Mot WH-",
    rightLabel: "Suite",
    leftItems: ["HOW", "WHAT", "WHERE", "WHO", "WHEN", "WHY"],
    rightItems: ["OLD", "MANY", "MUCH", "OFTEN", "TIME", "COLOUR", "IS"],
    leftColor: "#7c3aed",
    rightColor: "#f59e0b",
    recipes: [
      {
        id: "q-how-old", verb: "HOW", particle: "OLD", level: "A2", potionName: "Age-Finder Vial", color: "#f59e0b",
        meaningEn: "ask someone's age", meaningFr: "quel âge… ? (HOW OLD)",
        exampleEn: "How old are you? — I'm thirteen!",
        prompts: { A2: "[ ___ ___ ] are you? — I'm twelve!", B1: "[ ___ ___ ] is Sam? — He's thirteen!" },
        contrasts: { "WHAT+OLD": "Piège français (« quel âge ») ! En anglais on demande toujours « HOW OLD » !" },
      },
      {
        id: "q-how-many", verb: "HOW", particle: "MANY", level: "A2", potionName: "Count-All Potion", color: "#22c55e",
        meaningEn: "ask quantity (countable plural)", meaningFr: "combien de… (objets comptables)",
        exampleEn: "How many apples are on the table?",
        prompts: { A2: "[ ___ ___ ] apples are in the basket? — Five!", B1: "[ ___ ___ ] students are in your class?" },
        contrasts: {
          "HOW+MUCH": "On peut compter les pommes (1, 2, 3…) → « HOW MANY » (et non HOW MUCH) !",
        },
      },
      {
        id: "q-how-much", verb: "HOW", particle: "MUCH", level: "A2", potionName: "Price-Tag Elixir", color: "#eab308",
        meaningEn: "ask price or uncountable amount", meaningFr: "combien coûte / quantité incomptable",
        exampleEn: "How much is this hot chocolate? — £3!",
        prompts: { A2: "[ ___ ___ ] is this muffin? — £2!", B1: "[ ___ ___ ] sugar do you want in your tea?" },
        contrasts: {
          "HOW+MANY": "Pour un prix ou de l'incomptable (eau, sucre, argent), toujours « HOW MUCH » !",
        },
      },
      {
        id: "q-how-often", verb: "HOW", particle: "OFTEN", level: "A2", potionName: "Habit-Clock Brew", color: "#0ea5e9",
        meaningEn: "ask frequency", meaningFr: "à quelle fréquence… ? (HOW OFTEN)",
        exampleEn: "How often do you play football? — Twice a week!",
        prompts: { A2: "[ ___ ___ ] do you play sport? — Every day!", B1: "[ ___ ___ ] do you read? — Twice a week!" },
        contrasts: { "HOW+MANY": "Pour demander la fréquence (« combien de fois / tous les combien »), c'est « HOW OFTEN » !" },
      },
      {
        id: "q-what-time", verb: "WHAT", particle: "TIME", level: "A2", potionName: "Big-Ben Chime", color: "#ef4444",
        meaningEn: "ask the hour", meaningFr: "quelle heure… ? (WHAT TIME)",
        exampleEn: "What time is it? — It's half past eight!",
        prompts: { A2: "[ ___ ___ ] is it? — It's 8:30 AM!", B1: "[ ___ ___ ] does the train leave?" },
        contrasts: { "HOW+TIME": "Pour demander l'heure, c'est toujours « WHAT TIME » !" },
      },
      {
        id: "q-what-colour", verb: "WHAT", particle: "COLOUR", level: "A2", potionName: "Prism-Tint Brew", color: "#ec4899",
        meaningEn: "ask the colour of something", meaningFr: "de quelle couleur… ? (WHAT COLOUR)",
        exampleEn: "What colour is your coat? — Bright red!",
        prompts: { A2: "[ ___ ___ ] is Ollie's fur? — Black and white!", B1: "[ ___ ___ ] are the London buses? — Red!" },
        contrasts: { "WHO+COLOUR": "« WHO » = qui (une personne) ! Pour la couleur : « WHAT COLOUR » !" },
      },
      {
        id: "q-where-is", verb: "WHERE", particle: "IS", level: "A2", potionName: "Compass-Spot Vial", color: "#14b8a6",
        meaningEn: "ask location (singular)", meaningFr: "où est… ? (WHERE IS)",
        exampleEn: "Where is Tower Bridge? — In London!",
        prompts: { A2: "[ ___ ___ ] Tower Bridge? — In London!", B1: "[ ___ ___ ] my backpack? — Under the desk!" },
        contrasts: { "WHEN+IS": "« WHEN » = quand (moment) ! Pour un lieu (« où »), c'est « WHERE IS » !" },
      },
      {
        id: "q-who-is", verb: "WHO", particle: "IS", level: "A2", potionName: "Identity Lens", color: "#3b82f6",
        meaningEn: "ask about a person", meaningFr: "qui est… ? (WHO IS)",
        exampleEn: "Who is your English teacher?",
        prompts: { A2: "[ ___ ___ ] that superhero? — That's Maya!", B1: "[ ___ ___ ] the captain? — Sam!" },
        contrasts: { "WHAT+IS": "Pour une personne (« qui »), on utilise « WHO IS » (pas WHAT) !" },
      },
      {
        id: "q-when-is", verb: "WHEN", particle: "IS", level: "A2", potionName: "Calendar Spark", color: "#8b5cf6",
        meaningEn: "ask date or moment", meaningFr: "quand est… ? (WHEN IS)",
        exampleEn: "When is your birthday? — In June!",
        prompts: { A2: "[ ___ ___ ] your birthday? — In May!", B1: "[ ___ ___ ] the concert? — On Friday!" },
        contrasts: { "WHERE+IS": "« WHERE » = où (lieu) ! Pour une date (« quand »), c'est « WHEN IS » !" },
      },
      {
        id: "q-why-is", verb: "WHY", particle: "IS", level: "A2", potionName: "Curiosity Elixir", color: "#d97706",
        meaningEn: "ask the reason", meaningFr: "pourquoi… ? (WHY IS)",
        exampleEn: "Why is Ollie barking? — Because he's hungry!",
        prompts: { A2: "[ ___ ___ ] Ollie barking? — Because he's hungry!", B1: "[ ___ ___ ] K7 dancing? — Because he won!" },
        contrasts: { "WHAT+IS": "Pour demander la cause (« pourquoi »), c'est « WHY IS » !" },
      },
    ],
  },

  "phrasals-1": {
    id: "phrasals-1",
    titleFr: "Phrasal Potions I",
    subtitleFr: "22 phrasal verbs essentiels (A2-B1)",
    leftLabel: "Verbe",
    rightLabel: "Particule",
    leftItems: ["TURN", "LOOK", "RUN", "PUT", "GIVE", "GET", "TAKE", "PICK"],
    rightItems: ["UP", "DOWN", "AFTER", "OUT OF", "OFF", "ON", "FOR"],
    leftColor: "#2563eb",
    rightColor: "#c026d3",
    recipes: [
      {
        id: "turn-up", verb: "TURN", particle: "UP", level: "A2", potionName: "Echo Amplifier", color: "#f59e0b",
        meaningEn: "increase volume / arrive unexpectedly", meaningFr: "monter le son / arriver à l'improviste",
        exampleEn: "Turn up the music, it's too quiet!",
        prompts: { A2: "I can barely hear the radio — [ ___ ___ ] the volume!", B1: "This song is way too quiet — make it louder right now!", B2: "Nobody invited him, yet he decided to appear unexpectedly at the door!" },
        contrasts: { "TURN+DOWN": "« TURN DOWN » baisse le son (ou refuse une offre) ; ici il faut « TURN UP » !", "TURN+ON": "« TURN ON » allume l'appareil ; pour monter le volume ou arriver, c'est « TURN UP »." },
      },
      {
        id: "turn-down", verb: "TURN", particle: "DOWN", level: "A2", potionName: "Hush Tonic", color: "#3b82f6",
        meaningEn: "lower volume / refuse an offer", meaningFr: "baisser le son / refuser une offre",
        exampleEn: "Please turn down the speakers — my ears hurt!",
        prompts: { A2: "The speakers are way too loud — [ ___ ___ ] the sound!", B1: "Whoa, that bass is shaking the windows — lower the volume!", B2: "That sneaky contract looks risky — help me politely reject the offer!" },
        contrasts: { "TURN+UP": "« TURN UP » monte le son (ou fait apparaître quelqu'un). Pour baisser ou refuser, c'est « TURN DOWN » !", "TURN+OFF": "« TURN OFF » éteint complètement l'appareil ; pour simplement baisser ou refuser, c'est « TURN DOWN » !" },
      },
      {
        id: "turn-on", verb: "TURN", particle: "ON", level: "A2", potionName: "Spark Bulb Brew", color: "#fde047",
        meaningEn: "switch on a light or machine", meaningFr: "allumer (lampe, appareil)",
        exampleEn: "It's dark in here — turn on the lantern!",
        prompts: { A2: "It's pitch dark in the studio — [ ___ ___ ] the spotlight!", B1: "We can't see a thing! Power up the studio lamps please!", B2: "Power up the neon stage lights so the show can begin!" },
        contrasts: { "TURN+OFF": "« TURN OFF » éteint la lumière ! Pour allumer, c'est « TURN ON ».", "PUT+ON": "« PUT ON » veut dire enfiler un vêtement ; pour allumer une lampe, c'est « TURN ON »." },
      },
      {
        id: "turn-off", verb: "TURN", particle: "OFF", level: "A2", potionName: "Night-Switch Draught", color: "#475569",
        meaningEn: "switch off a light or device", meaningFr: "éteindre (lumière, écran, robinet)",
        exampleEn: "Save energy and turn off the oven when you leave.",
        prompts: { A2: "Time to lock the café — [ ___ ___ ] the coffee machine!", B1: "Save electricity before leaving — stop all the studio lights!", B2: "Shut down the stage projector completely before closing time!" },
        contrasts: { "TURN+ON": "« TURN ON » allume l'appareil ! Pour éteindre, il faut « TURN OFF ».", "TURN+DOWN": "« TURN DOWN » baisse seulement le volume ; pour éteindre complètement, c'est « TURN OFF ».", "TAKE+OFF": "« TAKE OFF » enlève un vêtement ou fait décoller un avion ; pour éteindre un appareil, c'est « TURN OFF »." },
      },
      {
        id: "look-up", verb: "LOOK", particle: "UP", level: "A2", potionName: "Lexicon Lens Elixir", color: "#06b6d4",
        meaningEn: "search for a word in a dictionary", meaningFr: "chercher un mot dans un dictionnaire",
        exampleEn: "Look up that strange word in the dictionary.",
        prompts: { A2: "I don't know this word — [ ___ ___ ] its meaning in the book!", B1: "Check that strange English word in the dictionary right now!", B2: "Verify that tricky date in the Royal Archives encyclopedia!" },
        contrasts: { "LOOK+FOR": "« LOOK FOR » = chercher un objet perdu (clés, sac). Dans un dictionnaire/livre, on dit « LOOK UP » !", "LOOK+AFTER": "« LOOK AFTER » = prendre soin de quelqu'un. Pour chercher un mot, c'est « LOOK UP » !" },
      },
      {
        id: "look-after", verb: "LOOK", particle: "AFTER", level: "A2", potionName: "Guardian Care Potion", color: "#10b981",
        meaningEn: "take care of someone or a pet", meaningFr: "s'occuper de / prendre soin de",
        exampleEn: "Will you look after Ollie while I'm away?",
        prompts: { A2: "Ollie needs food and water — [ ___ ___ ] him while I'm out!", B1: "My train leaves soon — can you take care of my puppy tonight?", B2: "Keep my fragile plants safe and healthy while I travel abroad!" },
        contrasts: { "LOOK+FOR": "« LOOK FOR » = chercher un objet perdu ! Pour prendre soin d'un animal ou d'un ami, c'est « LOOK AFTER » !", "RUN+AFTER": "« RUN AFTER » = courir après quelqu'un ! Pour s'occuper de quelqu'un, c'est « LOOK AFTER » !" },
      },
      {
        id: "look-for", verb: "LOOK", particle: "FOR", level: "A2", potionName: "Lost-Key Compass", color: "#38bdf8",
        meaningEn: "try to find something missing", meaningFr: "chercher quelque chose de perdu",
        exampleEn: "I'm looking for my golden backstage key!",
        prompts: { A2: "Where is my golden key? Help me [ ___ ___ ] it!", B1: "I dropped my glasses somewhere on the pier — help me search for them!", B2: "My backstage pass has vanished — scan every corner to track it down!" },
        contrasts: { "LOOK+UP": "« LOOK UP » cherche un mot dans un livre. Pour un objet perdu, c'est « LOOK FOR » !", "LOOK+AFTER": "« LOOK AFTER » signifie garder / prendre soin de ; pour chercher un objet, c'est « LOOK FOR » !" },
      },
      {
        id: "run-out-of", verb: "RUN", particle: "OUT OF", level: "B1", potionName: "Empty-Jar Remedy", color: "#ef4444",
        meaningEn: "have none left / exhaust supply", meaningFr: "ne plus avoir de / tomber à court de",
        exampleEn: "Disaster! We've run out of fresh milk!",
        prompts: { A2: "Oh no, zero honey left in the jar — we have [ ___ ___ ] honey!", B1: "Zero milk left in the fridge and ten guests waiting!", B2: "Our printer ink supply has dropped to absolute zero right before press!" },
        contrasts: { "RUN+AFTER": "« RUN AFTER » = poursuivre quelqu'un en courant ! Tomber à court de stock, c'est « RUN OUT OF » !" },
      },
      {
        id: "run-after", verb: "RUN", particle: "AFTER", level: "A2", potionName: "Dash Pursuit Vial", color: "#fb923c",
        meaningEn: "chase someone quickly", meaningFr: "courir après / poursuivre",
        exampleEn: "Quick! Run after that cheeky seagull!",
        prompts: { A2: "That seagull stole my muffin! [ ___ ___ ] it!", B1: "The wind blew my London map down the pier — chase it fast!", B2: "That spy bolted with our secret recipe — pursue them down the alley!" },
        contrasts: { "LOOK+AFTER": "« LOOK AFTER » = prendre soin de ! Pour poursuivre en courant, c'est « RUN AFTER » !" },
      },
      {
        id: "put-on", verb: "PUT", particle: "ON", level: "A2", potionName: "Warm-Cloak Balm", color: "#8b5cf6",
        meaningEn: "dress in clothes or accessories", meaningFr: "enfiler / mettre (un vêtement)",
        exampleEn: "It's chilly on the pier — put on your scarf!",
        prompts: { A2: "It's freezing outside — [ ___ ___ ] your warm coat!", B1: "Heavy rain on the quays! Slip into your waterproof jacket now!", B2: "Time for the stage rehearsal — get your superhero cape onto your shoulders!" },
        contrasts: { "TAKE+OFF": "« TAKE OFF » enlève un vêtement ! Pour le mettre/enfiler, c'est « PUT ON ».", "PUT+OFF": "« PUT OFF » veut dire reporter un événement — pas s'habiller (« PUT ON ») !" },
      },
      {
        id: "put-off", verb: "PUT", particle: "OFF", level: "B1", potionName: "Time-Shift Elixir", color: "#ec4899",
        meaningEn: "postpone / delay to a later time", meaningFr: "reporter à plus tard / remettre",
        exampleEn: "Because of the storm, we put off the match until Friday.",
        prompts: { A2: "Heavy rain! Let's [ ___ ___ ] the picnic until tomorrow!", B1: "The storm flooded the pitch — postpone the match until Friday!", B2: "Our lead singer lost her voice, so we must reschedule the gig to next week!" },
        contrasts: { "GIVE+UP": "« GIVE UP » = abandonner définitivement ! Reporter à une date ultérieure, c'est « PUT OFF » !" },
      },
      {
        id: "put-down", verb: "PUT", particle: "DOWN", level: "A2", potionName: "Feather-Rest Potion", color: "#a855f7",
        meaningEn: "place an object down / jot down", meaningFr: "poser quelque chose / noter par écrit",
        exampleEn: "Your arms must ache — put down that heavy crate!",
        prompts: { A2: "That box is super heavy — [ ___ ___ ] it on the table!", B1: "Stop holding that giant crate and rest it gently on the counter!", B2: "Before you forget my phone number, write every digit onto your notepad!" },
        contrasts: { "PICK+UP": "« PICK UP » ramasse un objet par terre ! Pour le déposer ou le noter, c'est « PUT DOWN »." },
      },
      {
        id: "give-up", verb: "GIVE", particle: "UP", level: "B1", potionName: "Never-Quit Antidote", color: "#f43f5e",
        meaningEn: "quit / stop trying", meaningFr: "abandonner / baisser les bras",
        exampleEn: "This riddle is tricky, but don't give up!",
        prompts: { A2: "I refuse to quit! I will never [ ___ ___ ]!", B1: "My friend wants to quit practising guitar — stop them from quitting!", B2: "After five failed clues, I'm tempted to throw in the towel completely!" },
        contrasts: { "PUT+OFF": "« PUT OFF » = reporter à plus tard ! Abandonner complètement se dit « GIVE UP » !", "GIVE+OFF": "« GIVE OFF » = dégager une odeur/chaleur ! Abandonner se dit « GIVE UP » !" },
      },
      {
        id: "give-off", verb: "GIVE", particle: "OFF", level: "B2", potionName: "Aroma Mist Flask", color: "#84cc16",
        meaningEn: "emit a smell, heat, or light", meaningFr: "dégager / émettre (odeur, chaleur)",
        exampleEn: "Freshly roasted beans give off an amazing aroma.",
        prompts: { A2: "These herbs smell super strong — they [ ___ ___ ] a mint scent!", B1: "Fresh cinnamon buns release a wonderful warm smell across the street!", B2: "That glowing crystal emits a strange lavender fragrance and soft heat!" },
        contrasts: { "GIVE+UP": "« GIVE UP » = abandonner ! Émettre une odeur ou de la chaleur, c'est « GIVE OFF » !" },
      },
      {
        id: "get-up", verb: "GET", particle: "UP", level: "A2", potionName: "Sunrise Wake-Up", color: "#fbbf24",
        meaningEn: "rise out of bed", meaningFr: "se lever (du lit)",
        exampleEn: "Sam gets up at 6:30 AM every morning.",
        prompts: { A2: "The alarm clock is ringing — time to [ ___ ___ ] from bed!", B1: "It's 7:15 AM and you're still under the duvet — rise and shine!", B2: "I can't drag myself out of bed on rainy Monday mornings!" },
        contrasts: { "PICK+UP": "« PICK UP » = ramasser un objet. Se lever du lit, c'est « GET UP » !" },
      },
      {
        id: "get-on", verb: "GET", particle: "ON", level: "A2", potionName: "Red-Bus Boarding Brew", color: "#dc2626",
        meaningEn: "board a bus/train / get along well", meaningFr: "monter dans (un bus) / bien s'entendre",
        exampleEn: "Quick, get on the bus before the doors close!",
        prompts: { A2: "Here comes the red London bus — [ ___ ___ ] quickly!", B1: "The train doors are closing! Board the carriage right now!", B2: "Everyone at the café gets along wonderfully — zero arguments all shift!" },
        contrasts: { "GET+OFF": "« GET OFF » = descendre du bus/train ! Pour monter à bord, c'est « GET ON » !" },
      },
      {
        id: "get-off", verb: "GET", particle: "OFF", level: "A2", potionName: "Station-Exit Potion", color: "#0ea5e9",
        meaningEn: "step off a bus or train", meaningFr: "descendre de (bus, train)",
        exampleEn: "We get off at Tower Bridge station.",
        prompts: { A2: "This is London Quays stop — [ ___ ___ ] the bus here!", B1: "Wake up! We must leave the train at this station right now!", B2: "Step down from the double-decker before it pulls away toward Soho!" },
        contrasts: { "GET+ON": "« GET ON » = monter dans le bus/train ! Pour descendre à l'arrêt, c'est « GET OFF » !" },
      },
      {
        id: "take-off", verb: "TAKE", particle: "OFF", level: "A2", potionName: "Sky-Launch Serum", color: "#0284c7",
        meaningEn: "remove clothes / plane leaves ground", meaningFr: "enlever (vêtement) / décoller (avion)",
        exampleEn: "Please take off your muddy boots!",
        prompts: { A2: "Your boots are muddy! [ ___ ___ ] them at the door!", B1: "Fasten your seatbelts — our plane leaves the runway in 10 seconds!", B2: "Remove that soaked raincoat immediately and hang it near the stove!" },
        contrasts: { "PUT+ON": "« PUT ON » = enfiler un vêtement ! Pour l'enlever ou décoller, c'est « TAKE OFF » !" },
      },
      {
        id: "take-after", verb: "TAKE", particle: "AFTER", level: "B2", potionName: "Family-Echo Elixir", color: "#d946ef",
        meaningEn: "resemble a parent or relative", meaningFr: "tenir de / ressembler à (un parent)",
        exampleEn: "She really takes after her grandmother!",
        prompts: { A2: "Same curly hair as my dad — I [ ___ ___ ] him!", B1: "Everyone says I inherited my mother's curly hair and quick smile!", B2: "With that fearless curiosity, you clearly resemble your explorer grandfather!" },
        contrasts: { "LOOK+AFTER": "« LOOK AFTER » = prendre soin de quelqu'un ! Ressembler à un parent, c'est « TAKE AFTER » !" },
      },
      {
        id: "take-up", verb: "TAKE", particle: "UP", level: "B1", potionName: "New-Hobby Spark", color: "#14b8a6",
        meaningEn: "start a new hobby or sport", meaningFr: "se mettre à / commencer (un loisir)",
        exampleEn: "Juno convinced Sam to take up the drums.",
        prompts: { A2: "I want a new hobby — I'll [ ___ ___ ] painting!", B1: "Next month I'm going to start learning a brand-new sport: climbing!", B2: "Looking for a creative pastime? Begin playing the cello this autumn!" },
        contrasts: { "GIVE+UP": "« GIVE UP » = abandonner ! Commencer un nouveau loisir se dit « TAKE UP » !" },
      },
      {
        id: "pick-up", verb: "PICK", particle: "UP", level: "A2", potionName: "Magnet-Lift Brew", color: "#22c55e",
        meaningEn: "lift from the floor / collect someone", meaningFr: "ramasser / passer chercher quelqu'un",
        exampleEn: "Your notebooks fell — please pick them up!",
        prompts: { A2: "Oops, my pencils fell on the floor — [ ___ ___ ] them please!", B1: "Can you collect me at the train station at 6 PM with your van?", B2: "Scoop those scattered sheet-music pages off the stage before rehearsal!" },
        contrasts: { "PUT+DOWN": "« PUT DOWN » = poser par terre ! Pour ramasser, c'est « PICK UP » !", "PICK+ON": "« PICK ON » = embêter quelqu'un ! Pour ramasser, c'est « PICK UP » !" },
      },
      {
        id: "pick-on", verb: "PICK", particle: "ON", level: "B2", potionName: "Anti-Bully Shield", color: "#f97316",
        meaningEn: "tease or treat someone unfairly", meaningFr: "s'en prendre à / embêter injustement",
        exampleEn: "Hey! Stop picking on the youngest player!",
        prompts: { A2: "Be kind! Never [ ___ ___ ] the new kid!", B1: "Hey! Why do those bullies always tease the smallest player?", B2: "Stop singling out the rookie unfairly just because it's their first shift!" },
        contrasts: { "PICK+UP": "« PICK UP » = ramasser ! Embêter injustement quelqu'un, c'est « PICK ON » !" },
      },
    ],
  },

  collocations: {
    id: "collocations",
    titleFr: "Chaudron des Collocations",
    subtitleFr: "MAKE, DO, HAVE, TAKE, GIVE, PAY (anti-calques FR)",
    leftLabel: "Verbe",
    rightLabel: "Nom",
    leftItems: ["MAKE", "DO", "HAVE", "TAKE", "GIVE", "PAY", "KEEP", "CATCH"],
    rightItems: ["A MISTAKE", "HOMEWORK", "A DECISION", "A PHOTO", "ATTENTION", "ADVICE", "A COLD"],
    leftColor: "#d97706",
    rightColor: "#7c3aed",
    recipes: [
      {
        id: "col-make-mistake", verb: "MAKE", particle: "A MISTAKE", level: "A2", potionName: "Error-Fix Ink", color: "#ef4444",
        meaningEn: "commit an error", meaningFr: "faire une erreur (toujours MAKE !)",
        exampleEn: "Don't worry if you make a mistake — learn from it!",
        prompts: { A2: "Oops, I wrote the wrong date — I didn't mean to [ ___ ___ ]!", B1: "Even champions sometimes get an answer wrong in front of the class!", B2: "A tiny slip in the blueprint — we must never commit that error again!" },
        contrasts: { "DO+A MISTAKE": "Piège francophone ! En anglais on ne dit JAMAIS « DO a mistake » : c'est toujours « MAKE a mistake » !" },
      },
      {
        id: "col-do-homework", verb: "DO", particle: "HOMEWORK", level: "A2", potionName: "Study-Boost Brew", color: "#2563eb",
        meaningEn: "complete school assignments", meaningFr: "faire ses devoirs (toujours DO !)",
        exampleEn: "Sam always does his homework before dinner.",
        prompts: { A2: "After school, I always [ ___ ___ ] at my desk!", B1: "Finish all your maths and English exercises before the show!", B2: "Before going out to the pier, complete every single school assignment!" },
        contrasts: {
          "MAKE+HOMEWORK": "Piège francophone ! En anglais on dit « DO homework », jamais « MAKE homework » !",
          "HAVE+HOMEWORK": "« HAVE homework » = avoir des devoirs à faire ; pour les faire / les terminer, c'est « DO homework » !",
        },
      },
      {
        id: "col-make-decision", verb: "MAKE", particle: "A DECISION", level: "A2", potionName: "Choice Compass", color: "#f59e0b",
        meaningEn: "choose / decide", meaningFr: "prendre une décision (MAKE !)",
        exampleEn: "We need to make a decision before noon.",
        prompts: { A2: "Left or right? Hurry up and [ ___ ___ ]!", B1: "Stop hesitating between tea and cocoa — choose once and for all!", B2: "The committee must finally settle on a clear choice before midnight!" },
        contrasts: { "TAKE+A DECISION": "En anglais courant on privilégie « MAKE a decision » (calque FR « prendre une décision ») !", "DO+A DECISION": "On ne dit pas « DO a decision », mais « MAKE a decision » !" },
      },
      {
        id: "col-take-photo", verb: "TAKE", particle: "A PHOTO", level: "A2", potionName: "Flash-Lens Vial", color: "#06b6d4",
        meaningEn: "capture a picture", meaningFr: "prendre une photo (TAKE !)",
        exampleEn: "Smile everyone — let's take a photo by Tower Bridge!",
        prompts: { A2: "Say cheese! Grab the camera and [ ___ ___ ]!", B1: "Capture a nice picture of Maya and Ollie in front of the harbour!", B2: "Snap a crisp portrait of the whole cast before the curtain drops!" },
        contrasts: { "MAKE+A PHOTO": "Piège francophone ! On ne dit jamais « MAKE a photo », mais « TAKE a photo » !" },
      },
      {
        id: "col-pay-attention", verb: "PAY", particle: "ATTENTION", level: "A2", potionName: "Focus Beam", color: "#10b981",
        meaningEn: "listen carefully / focus", meaningFr: "faire attention / être attentif (PAY !)",
        exampleEn: "Please pay attention to the customer's allergy!",
        prompts: { A2: "Listen closely! Always [ ___ ___ ] to the instructions!", B1: "Stay sharp and watch every single word on the ticket!", B2: "Concentrate carefully on the speaker's tone — don't miss a detail!" },
        contrasts: { "MAKE+ATTENTION": "Piège francophone ! « Faire attention » ne se traduit pas par MAKE, mais par « PAY attention » !", "DO+ATTENTION": "En anglais on « paie » son attention : « PAY attention » !" },
      },
      {
        id: "col-give-advice", verb: "GIVE", particle: "ADVICE", level: "B1", potionName: "Mentor Scroll", color: "#8b5cf6",
        meaningEn: "offer helpful recommendations", meaningFr: "donner des conseils (GIVE !)",
        exampleEn: "Alma gave me great advice for my trip to London.",
        prompts: { A2: "I don't know what to do — can you [ ___ ___ ]?", B1: "Share some smart tips to help the rookie pass the exam!", B2: "Offer your wisest guidance to a nervous colleague before their speech!" },
        contrasts: { "MAKE+ADVICE": "On dit « GIVE advice » (donner un conseil, indénombrable en anglais) !" },
      },
      {
        id: "col-catch-cold", verb: "CATCH", particle: "A COLD", level: "B1", potionName: "Winter-Scarf Cure", color: "#38bdf8",
        meaningEn: "become ill with a cold", meaningFr: "attraper un rhume (CATCH !)",
        exampleEn: "Wear your scarf or you'll catch a cold!",
        prompts: { A2: "Achoo! Put on your coat or you'll [ ___ ___ ]!", B1: "Standing in the London rain without a coat will make you sniffle and sneeze!", B2: "Bundle up on the windy pier unless you want to come down with a sniffly chill!" },
        contrasts: { "TAKE+A COLD": "On dit « CATCH a cold » (attraper un rhume), jamais « TAKE a cold » !" },
      },
      {
        id: "col-have-mistake", verb: "HAVE", particle: "A PHOTO", level: "B1", potionName: "Memory Snapshot", color: "#ec4899",
        meaningEn: "own or keep a picture", meaningFr: "avoir une photo (en sa possession)",
        exampleEn: "I have a photo of Ollie on my desk.",
        prompts: { A2: "Look in my album — I already [ ___ ___ ] of Tower Bridge!", B1: "I've got a framed picture of our whole team right on my shelf!", B2: "Do you possess a snapshot of the harbour café from last summer?" },
        contrasts: {
          "TAKE+A PHOTO": "« TAKE a photo » = prendre la photo ; ici le client veut dire « posséder une photo » : « HAVE a photo » !",
          "KEEP+A PHOTO": "« KEEP a photo » = conserver une photo en souvenir ; ici le client dit simplement qu'il en a déjà une : « HAVE a photo » !",
        },
      },
      {
        id: "col-take-advice", verb: "TAKE", particle: "ADVICE", level: "B1", potionName: "Wise-Ear Tonic", color: "#14b8a6",
        meaningEn: "accept and follow someone's advice", meaningFr: "suivre / accepter un conseil (TAKE !)",
        exampleEn: "I'm glad I took your advice and brought an umbrella.",
        prompts: { A2: "You were right! I will [ ___ ___ ] next time!", B1: "Follow your coach's recommendation — it will save you trouble!", B2: "Heed the mentor's counsel wisely instead of ignoring it!" },
        contrasts: { "GIVE+ADVICE": "« GIVE advice » = donner un conseil ; pour le suivre/l'accepter, c'est « TAKE advice » !" },
      },
      {
        id: "col-keep-attention", verb: "KEEP", particle: "ATTENTION", level: "B2", potionName: "Spotlight Magnet", color: "#f97316",
        meaningEn: "hold an audience's interest", meaningFr: "retenir l'attention (d'un public)",
        exampleEn: "Great storytellers keep the audience's attention.",
        prompts: { A2: "A good show must [ ___ ___ ] from start to finish!", B1: "Hold the whole classroom's focus throughout your presentation!", B2: "Maintain your audience's undivided focus until the very final slide!" },
        contrasts: { "PAY+ATTENTION": "« PAY attention » = être attentif soi-même ; pour retenir l'attention du public, c'est « KEEP attention » !" },
      },
      {
        id: "col-have-homework", verb: "HAVE", particle: "HOMEWORK", level: "A2", potionName: "Backpack Ledger", color: "#64748b",
        meaningEn: "be assigned schoolwork to complete", meaningFr: "avoir des devoirs (à faire)",
        exampleEn: "We have homework in English tonight.",
        prompts: { A2: "Sorry, I can't play yet — I [ ___ ___ ] tonight!", B1: "The teacher assigned three pages — we've got assignments due tomorrow!", B2: "Every Friday we are assigned reading exercises for the weekend!" },
        contrasts: { "DO+HOMEWORK": "« DO homework » = faire ses devoirs ; ici on dit « avoir des devoirs » : « HAVE homework » !" },
      },
      {
        id: "col-keep-photo", verb: "KEEP", particle: "A PHOTO", level: "B1", potionName: "Locket Keepsake", color: "#a855f7",
        meaningEn: "preserve a picture as a souvenir", meaningFr: "garder une photo en souvenir",
        exampleEn: "Keep a photo of the concert in your wallet.",
        prompts: { A2: "Don't delete it — [ ___ ___ ] in your album forever!", B1: "Save that souvenir picture carefully so you never lose the memory!", B2: "Preserve that precious snapshot in your travel journal for years!" },
        contrasts: { "TAKE+A PHOTO": "« TAKE a photo » = photographier ; pour la conserver en souvenir, c'est « KEEP a photo » !" },
      },
    ],
  },

  "phrasals-2": {
    id: "phrasals-2",
    titleFr: "Phrasal Potions II",
    subtitleFr: "16 phrasal verbs lycée & B1-B2+",
    leftLabel: "Verbe",
    rightLabel: "Particule",
    leftItems: ["BREAK", "BRING", "CARRY", "COME", "FIND", "KEEP", "SET", "WORK"],
    rightItems: ["OUT", "UP", "DOWN", "ON", "OFF", "BACK", "ACROSS"],
    leftColor: "#0f766e",
    rightColor: "#db2777",
    recipes: [
      {
        id: "break-down", verb: "BREAK", particle: "DOWN", level: "B1", potionName: "Engine-Fix Oil", color: "#ef4444",
        meaningEn: "stop working (vehicle / machine)", meaningFr: "tomber en panne (voiture, machine)",
        exampleEn: "Our tour bus broke down in the rain!",
        prompts: { A2: "Smoke from the engine! The bus is going to [ ___ ___ ]!", B1: "Disaster — the delivery van stopped working right on Tower Bridge!", B2: "Our espresso machine suddenly suffered a total mechanical failure mid-rush!" },
        contrasts: { "BREAK+UP": "« BREAK UP » = rompre ou finir le trimestre scolaire ; tomber en panne, c'est « BREAK DOWN » !", "BREAK+OUT": "« BREAK OUT » = éclater (incendie, épidémie) ; pour une panne mécanique, c'est « BREAK DOWN » !" },
      },
      {
        id: "break-up", verb: "BREAK", particle: "UP", level: "B1", potionName: "Split-Bell Potion", color: "#f43f5e",
        meaningEn: "end a relationship / finish school term", meaningFr: "rompre / finir les cours (vacances)",
        exampleEn: "Schools break up for summer in July.",
        prompts: { A2: "Good news! Schools [ ___ ___ ] for summer holidays on Friday!", B1: "After endless arguments, the famous rock band decided to split!", B2: "Our term finishes next Friday before the long summer vacation begins!" },
        contrasts: { "BREAK+DOWN": "« BREAK DOWN » = tomber en panne ! Finir le trimestre ou se séparer, c'est « BREAK UP » !" },
      },
      {
        id: "break-out", verb: "BREAK", particle: "OUT", level: "B2", potionName: "Alarm-Spark Vial", color: "#f97316",
        meaningEn: "start suddenly (fire, storm, conflict)", meaningFr: "éclater soudainement (feu, épidémie)",
        exampleEn: "A fire broke out in the old warehouse.",
        prompts: { A2: "Call the firefighters — a fire might [ ___ ___ ]!", B1: "Panic on stage when a sudden blaze erupted behind the curtains!", B2: "Chaos erupted across the docks as a fierce storm suddenly began!" },
        contrasts: { "BREAK+DOWN": "« BREAK DOWN » = tomber en panne ; éclater brutalement (feu/conflit), c'est « BREAK OUT » !" },
      },
      {
        id: "bring-up", verb: "BRING", particle: "UP", level: "B1", potionName: "Topic-Raise Brew", color: "#8b5cf6",
        meaningEn: "raise a child / mention a topic", meaningFr: "élever un enfant / aborder un sujet",
        exampleEn: "Don't bring up that secret during dinner!",
        prompts: { A2: "My grandparents helped [ ___ ___ ] my cousin in Scotland!", B1: "Wait — why did you mention that awkward topic during the meeting?", B2: "Her aunt raised three energetic kids in a cosy cottage by the sea!" },
        contrasts: { "BRING+BACK": "« BRING BACK » = rapporter un objet ou raviver un souvenir ; élever ou mentionner un sujet, c'est « BRING UP » !" },
      },
      {
        id: "bring-back", verb: "BRING", particle: "BACK", level: "A2", potionName: "Nostalgia Echo", color: "#3b82f6",
        meaningEn: "return something / trigger a memory", meaningFr: "rapporter / faire revenir un souvenir",
        exampleEn: "This song brings back memories of London!",
        prompts: { A2: "If you borrow my umbrella, please [ ___ ___ ] it tomorrow!", B1: "Smelling hot cinnamon immediately revives happy childhood memories!", B2: "Please return the borrowed dictionary to the Royal Archives before dusk!" },
        contrasts: { "COME+BACK": "« COME BACK » = revenir soi-même ! Pour rapporter quelque chose, c'est « BRING BACK » !" },
      },
      {
        id: "carry-on", verb: "CARRY", particle: "ON", level: "B1", potionName: "Keep-Going Fuel", color: "#10b981",
        meaningEn: "continue doing something", meaningFr: "continuer (sans s'arrêter)",
        exampleEn: "Keep calm and carry on!",
        prompts: { A2: "Don't stop now — [ ___ ___ ] serving the customers!", B1: "Keep calm and continue working despite the loud thunderstorm!", B2: "Even after the power flickered, the orchestra refused to pause and pressed ahead!" },
        contrasts: { "CARRY+OUT": "« CARRY OUT » = mener à bien une mission/expérience ! Pour simplement continuer, c'est « CARRY ON » !" },
      },
      {
        id: "carry-out", verb: "CARRY", particle: "OUT", level: "B2", potionName: "Mission-Complete Serum", color: "#0284c7",
        meaningEn: "perform or complete a task / experiment", meaningFr: "mener à bien / effectuer (une enquête, test)",
        exampleEn: "Scientists carried out three experiments.",
        prompts: { A2: "The lab team will [ ___ ___ ] a quick test today!", B1: "The detectives must conduct a careful investigation on the pier!", B2: "Our engineers executed every single safety check ahead of schedule!" },
        contrasts: { "CARRY+ON": "« CARRY ON » = continuer ; réaliser/exécuter une expérience ou une enquête, c'est « CARRY OUT » !" },
      },
      {
        id: "come-across", verb: "COME", particle: "ACROSS", level: "B1", potionName: "Lucky-Find Tonic", color: "#d946ef",
        meaningEn: "find or meet by chance", meaningFr: "tomber par hasard sur",
        exampleEn: "I came across an old map in the attic!",
        prompts: { A2: "Look what I found by chance — I [ ___ ___ ] an old coin!", B1: "While tidying the archives, Alma discovered a hidden diary by accident!", B2: "I stumbled unexpectedly upon an intriguing manuscript in a dusty bookshop!" },
        contrasts: { "FIND+OUT": "« FIND OUT » = découvrir une information en cherchant ; tomber sur quelque chose par pur hasard, c'est « COME ACROSS » !" },
      },
      {
        id: "come-back", verb: "COME", particle: "BACK", level: "A2", potionName: "Boomerang Brew", color: "#06b6d4",
        meaningEn: "return to a place", meaningFr: "revenir (à un endroit)",
        exampleEn: "We loved this café — we'll come back soon!",
        prompts: { A2: "Best hot chocolate ever! I will [ ___ ___ ] tomorrow!", B1: "Don't stay away too long — return to London Quays next week!", B2: "After a year touring Europe, the band finally returned to Studio Minuit!" },
        contrasts: { "BRING+BACK": "« BRING BACK » = rapporter un objet ; revenir soi-même, c'est « COME BACK » !" },
      },
      {
        id: "find-out", verb: "FIND", particle: "OUT", level: "A2", potionName: "Truth-Lens Elixir", color: "#eab308",
        meaningEn: "discover a fact or secret", meaningFr: "découvrir / apprendre (une info, un secret)",
        exampleEn: "Let's find out when the next ferry leaves!",
        prompts: { A2: "What time does the ferry leave? Let's [ ___ ___ ]!", B1: "Basile is determined to uncover who switched the backstage passes!", B2: "Investigate the timetable and learn the exact truth behind the mystery!" },
        contrasts: { "COME+ACROSS": "« COME ACROSS » = tomber dessus par hasard ; découvrir une info/un fait, c'est « FIND OUT » !" },
      },
      {
        id: "keep-up", verb: "KEEP", particle: "UP", level: "B1", potionName: "Turbo-Pace Tonic", color: "#22c55e",
        meaningEn: "move or progress at the same speed", meaningFr: "suivre le rythme / rester à niveau",
        exampleEn: "Slow down! I can't keep up with you!",
        prompts: { A2: "You're running too fast — I can't [ ___ ___ ]!", B1: "Slow down a little so the whole team can stay at the same pace!", B2: "With three VIP orders at once, it takes real agility to match the tempo!" },
        contrasts: { "KEEP+ON": "« KEEP ON » = continuer sans relâche ; suivre le rythme de quelqu'un, c'est « KEEP UP » !" },
      },
      {
        id: "keep-off", verb: "KEEP", particle: "OFF", level: "B1", potionName: "No-Step Barrier", color: "#dc2626",
        meaningEn: "stay away from / do not walk on", meaningFr: "ne pas marcher sur / rester éloigné de",
        exampleEn: "Sign in the park: Please keep off the grass!",
        prompts: { A2: "Look at the park sign: [ ___ ___ ] the wet grass!", B1: "The floor was just waxed — stay off that glossy patch!", B2: "For your own safety, remain strictly away from the slippery pier edge!" },
        contrasts: { "KEEP+ON": "« KEEP ON » = continuer ; ne pas marcher sur / s'écarter, c'est « KEEP OFF » !" },
      },
      {
        id: "set-off", verb: "SET", particle: "OFF", level: "B1", potionName: "Dawn-Journey Vial", color: "#f59e0b",
        meaningEn: "start a journey / trigger an alarm", meaningFr: "partir en voyage / déclencher (alarme)",
        exampleEn: "We set off at 6 AM to catch the ferry.",
        prompts: { A2: "Bags packed! Let's [ ___ ___ ] on our trip at dawn!", B1: "Depart early tomorrow morning before London traffic builds up!", B2: "Careful! That burnt toast might accidentally trigger the smoke alarm!" },
        contrasts: { "SET+UP": "« SET UP » = installer ou fonder ; partir en voyage ou déclencher une alarme, c'est « SET OFF » !" },
      },
      {
        id: "set-up", verb: "SET", particle: "UP", level: "B1", potionName: "Founder's Blueprint", color: "#14b8a6",
        meaningEn: "install equipment / start a business", meaningFr: "installer / monter / fonder (un projet)",
        exampleEn: "They set up a cosy café on the docks.",
        prompts: { A2: "Help me [ ___ ___ ] the chairs and tent before guests arrive!", B1: "Maya wants to launch her own bookshop right beside the harbour!", B2: "Arrange all the microphones and speakers before the live broadcast starts!" },
        contrasts: { "SET+OFF": "« SET OFF » = partir en voyage ; installer ou créer un projet, c'est « SET UP » !" },
      },
      {
        id: "work-out", verb: "WORK", particle: "OUT", level: "B1", potionName: "Brain-Gym Elixir", color: "#6366f1",
        meaningEn: "solve a puzzle / exercise physically", meaningFr: "résoudre (un problème) / faire du sport",
        exampleEn: "Can you work out the answer to this riddle?",
        prompts: { A2: "This maths riddle is tricky — help me [ ___ ___ ] the answer!", B1: "Atlas goes to the gym every morning to train and stay strong!", B2: "Put our heads together and figure out the exact solution to this cipher!" },
        contrasts: { "FIND+OUT": "« FIND OUT » = se renseigner ; calculer/résoudre par réflexion ou faire du sport, c'est « WORK OUT » !" },
      },
      {
        id: "set-back", verb: "SET", particle: "BACK", level: "B2", potionName: "Delay-Shield Potion", color: "#9333ea",
        meaningEn: "delay progress", meaningFr: "retarder / faire prendre du retard",
        exampleEn: "The heavy fog set back our departure by two hours.",
        prompts: { A2: "Oh no, this storm will [ ___ ___ ] our schedule!", B1: "A broken wheel delayed the whole expedition by three full hours!", B2: "Unexpected rain hindered our festival preparations for an entire afternoon!" },
        contrasts: { "SET+OFF": "« SET OFF » = partir ! Retarder un projet ou un planning, c'est « SET BACK » !" },
      },
    ],
  },

  "word-alchemy": {
    id: "word-alchemy",
    titleFr: "Word Alchemy (Affixes)",
    subtitleFr: "Préfixes & suffixes : UN-, DIS-, IM-, IN-, RE-, -LESS, -FUL, MIS-",
    leftLabel: "Affixe",
    rightLabel: "Radical",
    leftItems: ["UN-", "DIS-", "IM-", "IN-", "RE-", "-LESS", "-FUL", "MIS-"],
    rightItems: ["HAPPY", "HONEST", "POSSIBLE", "CORRECT", "BUILD", "CARE", "USE"],
    leftColor: "#059669",
    rightColor: "#ea580c",
    recipes: [
      {
        id: "wa-unhappy", verb: "UN-", particle: "HAPPY", level: "A2", potionName: "UNHAPPY", color: "#3b82f6",
        meaningEn: "not happy / sad", meaningFr: "malheureux (UN- + HAPPY)",
        exampleEn: "He felt unhappy when he dropped his croissant.",
        prompts: { A2: "Form the opposite of HAPPY: sad / not happy!", B1: "Brew the exact negative adjective for HAPPY!", B2: "Create the antonym of HAPPY with the right English prefix!" },
        contrasts: { "DIS-+HAPPY": "On utilise le préfixe « UN- » devant happy → UNHAPPY (jamais dishappy) !", "IN-+HAPPY": "Devant happy, c'est « UN- » → UNHAPPY !" },
      },
      {
        id: "wa-dishonest", verb: "DIS-", particle: "HONEST", level: "B1", potionName: "DISHONEST", color: "#ef4444",
        meaningEn: "not honest / deceitful", meaningFr: "malhonnête (DIS- + HONEST)",
        exampleEn: "A dishonest guest tried to use a fake ticket.",
        prompts: { A2: "Form the opposite of HONEST (telling lies)!", B1: "Brew the negative adjective meaning 'not honest'!", B2: "Transform HONEST into its exact opposite using the right prefix!" },
        contrasts: { "UN-+HONEST": "Avec honest, le préfixe négatif est « DIS- » → DISHONEST (jamais unhonest) !", "IN-+HONEST": "Attention, pas IN- : on dit « DISHONEST » !" },
      },
      {
        id: "wa-impossible", verb: "IM-", particle: "POSSIBLE", level: "A2", potionName: "IMPOSSIBLE", color: "#dc2626",
        meaningEn: "not possible", meaningFr: "impossible (IM- devant P/B/M !)",
        exampleEn: "Serving ten VIPs in two seconds is impossible!",
        prompts: { A2: "Form the opposite of POSSIBLE!", B1: "Brew the negative form of POSSIBLE (watch the P rule!)!", B2: "Pick the exact prefix required before words starting with P: POSSIBLE!" },
        contrasts: { "IN-+POSSIBLE": "Règle d'or ! Devant P, B ou M, IN- devient toujours « IM- » → IMPOSSIBLE !", "UN-+POSSIBLE": "Pas UN- : devant POSSIBLE on utilise « IM- » → IMPOSSIBLE !" },
      },
      {
        id: "wa-incorrect", verb: "IN-", particle: "CORRECT", level: "B1", potionName: "INCORRECT", color: "#f97316",
        meaningEn: "not correct / wrong", meaningFr: "incorrect / faux (IN- + CORRECT)",
        exampleEn: "Oops — that spelling is incorrect!",
        prompts: { A2: "Form the opposite of CORRECT (wrong)!", B1: "Brew the exact negative adjective for CORRECT!", B2: "Select the precise prefix to mean 'not accurate' from CORRECT!" },
        contrasts: { "UN-+CORRECT": "Pour le contraire de correct, on utilise « IN- » → INCORRECT !", "IM-+CORRECT": "IM- s'utilise devant P, B ou M ; devant C c'est « IN- » → INCORRECT !" },
      },
      {
        id: "wa-rebuild", verb: "RE-", particle: "BUILD", level: "A2", potionName: "REBUILD", color: "#eab308",
        meaningEn: "build again", meaningFr: "reconstruire (RE- = à nouveau)",
        exampleEn: "After the storm, we will rebuild the wooden pier.",
        prompts: { A2: "Form the verb meaning 'BUILD again'!", B1: "The storm broke the dock — brew 'construct again' from BUILD!", B2: "Combine the repetition prefix with BUILD to restore the harbour!" },
        contrasts: { "UN-+BUILD": "Pour « faire à nouveau », le préfixe est toujours « RE- » → REBUILD !" },
      },
      {
        id: "wa-reuse", verb: "RE-", particle: "USE", level: "A2", potionName: "REUSE", color: "#10b981",
        meaningEn: "use again / recycle", meaningFr: "réutiliser (RE- + USE)",
        exampleEn: "Bring your mug so we can reuse it!",
        prompts: { A2: "Form the eco-friendly verb 'USE again'!", B1: "Protect the planet: brew the verb meaning 'use a second time'!", B2: "Form the sustainability verb from USE meaning 'utilise again'!" },
        contrasts: { "-FUL+USE": "USEFUL = utile ! Pour « réutiliser », il faut le préfixe « RE- » → REUSE !" },
      },
      {
        id: "wa-misuse", verb: "MIS-", particle: "USE", level: "B2", potionName: "MISUSE", color: "#9333ea",
        meaningEn: "use wrongly or badly", meaningFr: "mal utiliser / abuser de (MIS- = mal)",
        exampleEn: "Do not misuse the alchemy cauldron!",
        prompts: { A2: "Form the word meaning 'USE in the wrong way'!", B1: "Brew the verb meaning 'use badly / wrongly' from USE!", B2: "Combine the prefix meaning 'wrongly' with USE!" },
        contrasts: { "RE-+USE": "REUSE = réutiliser ! Pour « mal utiliser », le préfixe est « MIS- » → MISUSE !" },
      },
      {
        id: "wa-careless", verb: "-LESS", particle: "CARE", level: "B1", potionName: "CARELESS", color: "#f43f5e",
        meaningEn: "without care / reckless", meaningFr: "imprudent / sans soin (-LESS = sans)",
        exampleEn: "A careless chef spilled lemonade everywhere!",
        prompts: { A2: "Form the adjective meaning 'WITHOUT care' (clumsy)!", B1: "He spilled milk everywhere — brew 'without any care' from CARE!", B2: "Form the antonym of attentive using the privative suffix + CARE!" },
        contrasts: { "-FUL+CARE": "CAREFUL = prudent / plein de soin ! Pour « SANS soin / imprudent », c'est « -LESS » → CARELESS !", "UN-+CARE": "On utilise le suffixe « -LESS » (sans) → CARELESS !" },
      },
      {
        id: "wa-careful", verb: "-FUL", particle: "CARE", level: "A2", potionName: "CAREFUL", color: "#22c55e",
        meaningEn: "full of care / cautious", meaningFr: "prudent / attentif (-FUL = plein de)",
        exampleEn: "Be careful around that slippery puddle!",
        prompts: { A2: "Form the adjective meaning 'FULL of care' (cautious)!", B1: "Watch out for the wet floor — brew 'cautious' from CARE!", B2: "Build the adjective meaning 'attentive and thorough' from CARE!" },
        contrasts: { "-LESS+CARE": "CARELESS = imprudent (sans soin) ! Pour « prudent / plein de soin », c'est « -FUL » → CAREFUL !" },
      },
      {
        id: "wa-useless", verb: "-LESS", particle: "USE", level: "B1", potionName: "USELESS", color: "#64748b",
        meaningEn: "having no use / pointless", meaningFr: "inutile (USE + -LESS)",
        exampleEn: "A broken umbrella is useless in a storm!",
        prompts: { A2: "Form the adjective meaning 'WITHOUT any use'!", B1: "A phone with 0% battery is completely pointless — form it from USE!", B2: "Build the adjective meaning 'of zero practical value' from USE!" },
        contrasts: { "-FUL+USE": "USEFUL = utile ! Pour « inutile » (sans utilité), c'est « -LESS » → USELESS !", "UN-+USE": "Pour « inutile », on ajoute le suffixe « -LESS » → USELESS !" },
      },
      {
        id: "wa-useful", verb: "-FUL", particle: "USE", level: "A2", potionName: "USEFUL", color: "#06b6d4",
        meaningEn: "helpful / practical", meaningFr: "utile (USE + -FUL)",
        exampleEn: "The Grimoire is super useful in the lab!",
        prompts: { A2: "Form the adjective meaning 'FULL of use' (helpful)!", B1: "A London map is very practical — build the adjective from USE!", B2: "Form the adjective meaning 'genuinely helpful' from USE!" },
        contrasts: { "-LESS+USE": "USELESS = inutile ! Pour « utile », c'est le suffixe « -FUL » → USEFUL !" },
      },
    ],
  },
};

export const ALCHEMY_TABLE_LIST = Object.values(ALCHEMY_TABLES);

// Flat library of ALL 61+ curated alchemy recipes across all 4 tables for Grimoire & mastery tracking
export const ALL_ALCHEMY_RECIPES = ALCHEMY_TABLE_LIST.flatMap((t) =>
  t.recipes.map((r) => ({ ...r, tableId: t.id, tableTitle: t.titleFr }))
);

// Backwards-compatible exports for verify.mjs / Phrasal Pack 1
export const LAB_VERBS = ALCHEMY_TABLES["phrasals-1"].leftItems;
export const LAB_PARTICLES = ALCHEMY_TABLES["phrasals-1"].rightItems;
export const PHRASAL_RECIPES = ALCHEMY_TABLES["phrasals-1"].recipes;
export const RECIPE_MAP = new Map(PHRASAL_RECIPES.map((r) => [`${r.verb}+${r.particle}`, r]));

export const WORD_ALCHEMY_BONUS = [
  { formula: "UN + COMFORT + ABLE", result: "UNCOMFORTABLE", fr: "inconfortable (préfixe négatif UN + radical + suffixe ABLE)" },
  { formula: "DIS + HONEST", result: "DISHONEST", fr: "malhonnête (préfixe DIS = contraire)" },
  { formula: "IM + POSSIBLE", result: "IMPOSSIBLE", fr: "impossible (IN- devient IM- devant P, B, M)" },
  { formula: "CARE + LESS / FUL", result: "CARELESS / CAREFUL", fr: "-LESS = sans soin (imprudent) · -FUL = plein de soin (prudent)" },
];

export const IDIOM_ELIXIRS_BONUS = [
  { idiom: "PIECE OF CAKE", meaningEn: "Super easy", fr: "C'est du gâteau (très facile) !" },
  { idiom: "SPILL THE BEANS", meaningEn: "Reveal a secret", fr: "Vendre la mèche (révéler un secret)" },
  { idiom: "UNDER THE WEATHER", meaningEn: "Feeling slightly ill", fr: "Ne pas être dans son assiette" },
  { idiom: "BREAK A LEG!", meaningEn: "Good luck before a show!", fr: "Bon courage avant de monter sur scène !" },
];

export function getTableRecipeMap(tableId) {
  const table = ALCHEMY_TABLES[tableId] || ALCHEMY_TABLES["daily-actions"];
  return new Map(table.recipes.map((r) => [`${r.verb}+${r.particle}`, r]));
}

const LAB_PROMPT_FALLBACKS = {
  A1: ["A1", "A2", "B1", "B2"],
  A2: ["A2", "A1", "B1", "B2"],
  B1: ["B1", "A2", "B2", "A1"],
  B2: ["B2", "B1", "A2", "A1"],
};

function pickPromptForCefr(prompts, levelSetting) {
  if (!prompts) return "";
  const order = LAB_PROMPT_FALLBACKS[levelSetting] || ["B1", "A2", "B2", "A1"];
  for (const key of order) {
    if (prompts[key]) return prompts[key];
  }
  return Object.values(prompts)[0] || "";
}

export function formatLabRecipeLabel(recipe) {
  if (!recipe) return "";
  const isAffix = recipe.verb.startsWith("-") || recipe.verb.endsWith("-");
  const isCompound = recipe.potionName === `${recipe.verb}${recipe.particle}`;
  if (isAffix || isCompound) return recipe.potionName;
  return `${recipe.verb} ${recipe.particle}`;
}

export function formatLabFormula(recipe) {
  if (!recipe) return "";
  const isAffix = recipe.verb.startsWith("-") || recipe.verb.endsWith("-");
  const isCompound = recipe.potionName === `${recipe.verb}${recipe.particle}`;
  if (isAffix || isCompound) return `${recipe.verb} + ${recipe.particle} = ${recipe.potionName}`;
  return `${recipe.verb} + ${recipe.particle}`;
}

export function pickLabRecipe(levelSetting, servedCount, rng, tableId = "daily-actions", existingIds = new Set(), missedIds = [], recentIds = []) {
  const table = ALCHEMY_TABLES[tableId] || ALCHEMY_TABLES["daily-actions"];
  // Each Lab stage already selects a CEFR-calibrated Alchemy Table and every recipe carries
  // stage-level prompts, so always draw from the full table pool (never starve B1/B2 tables!).
  const pool = table.recipes;
  const recentSet = new Set(recentIds || []);
  const freshAndVaried = pool.filter((r) => !existingIds.has(r.id) && !recentSet.has(r.id));
  const fresh = pool.filter((r) => !existingIds.has(r.id));
  const candidates = freshAndVaried.length ? freshAndVaried : (fresh.length ? fresh : pool);

  // Spaced repetition: lightly favor previously missed recipes!
  const missedSet = new Set(missedIds || []);
  const reviewPool = candidates.filter((r) => missedSet.has(r.id));
  const activePool = reviewPool.length && rng() < 0.45 ? reviewPool : candidates;

  const recipe = activePool[Math.floor(rng() * activePool.length)];
  return {
    recipe,
    prompt: pickPromptForCefr(recipe.prompts, levelSetting),
  };
}

function stripBoomPrefix(text) {
  return String(text || "").replace(/^BOOM\s*!\s*/i, "");
}

/**
 * Evaluates a Cauldron combination (left + right) against active Lab customers on the current Alchemy Table.
 */
export function evaluateLabBrew(verb, particle, customers, tableId = "phrasals-1") {
  const table = ALCHEMY_TABLES[tableId] || ALCHEMY_TABLES["phrasals-1"];
  const map = getTableRecipeMap(table.id);
  const key = `${verb}+${particle}`;
  const brewedRecipe = map.get(key) || null;

  const matchIdx = customers.findIndex(
    (c) => c.order?.recipe && `${c.order.recipe.verb}+${c.order.recipe.particle}` === key
  );
  if (matchIdx !== -1) {
    return {
      ok: true,
      customerIndex: matchIdx,
      recipe: brewedRecipe,
    };
  }

  // Match the active customer the player was most likely trying to serve (contrast match -> shared root/verb -> first customer)
  const targetCustomer =
    customers.find((c) => c.order?.recipe?.contrasts?.[key]) ||
    customers.find((c) => c.order?.recipe && (c.order.recipe.particle === particle || c.order.recipe.verb === verb)) ||
    customers[0];
  const target = targetCustomer?.order?.recipe || null;
  if (target) {
    const customContrast = target.contrasts?.[key];
    if (customContrast) {
      return {
        ok: false,
        isRealPhrasal: Boolean(brewedRecipe),
        brewedRecipe,
        targetRecipe: target,
        boomTitle: `BOOM! ${verb} + ${particle}`,
        boomExplainFr: stripBoomPrefix(customContrast),
      };
    }
    if (brewedRecipe) {
      const brewedLabel = formatLabRecipeLabel(brewedRecipe);
      const hintPair = table.id === "word-alchemy" ? `? + ${target.particle}` : `${target.verb} + ?`;
      return {
        ok: false,
        isRealPhrasal: true,
        brewedRecipe,
        targetRecipe: target,
        boomTitle: `BOOM! ${verb} + ${particle}`,
        boomExplainFr: `« ${brewedLabel} » signifie « ${brewedRecipe.meaningFr} » ! Pour « ${target.meaningFr} », essaie une autre combinaison (${hintPair}).`,
      };
    }
    return {
      ok: false,
      isRealPhrasal: false,
      brewedRecipe: null,
      targetRecipe: target,
      boomTitle: `PSCHITT! ${verb} + ${particle}`,
      boomExplainFr: `« ${verb} + ${particle} » n'est pas valide sur cette table ! Ouvre le Grimoire ou cherche la bonne paire pour « ${target.meaningFr} ».`,
    };
  }

  return {
    ok: false,
    isRealPhrasal: Boolean(brewedRecipe),
    brewedRecipe,
    targetRecipe: null,
    boomTitle: `BOOM! ${verb} + ${particle}`,
    boomExplainFr: brewedRecipe
      ? `« ${formatLabRecipeLabel(brewedRecipe)} » signifie « ${brewedRecipe.meaningFr} », mais aucun client ne l'a commandé !`
      : `« ${verb} + ${particle} » ne forme pas une potion valide.`,
  };
}
