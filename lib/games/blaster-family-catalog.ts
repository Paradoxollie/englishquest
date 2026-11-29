import { vocabularyTopics } from "./words/vocabulary-topics";
import { expressionSets } from "./words/blaster-expressions";

export type FamilyLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type FamilyKind = "theme" | "family" | "connector";
export interface FamilyWord { en: string; fr: string }
export interface FamilyGroup {
  id: string;
  level: FamilyLevel;
  kind: FamilyKind;
  titleFr: string;
  titleEn: string;
  members: FamilyWord[];
  outsiders: FamilyWord[];
  tip?: string;
}

// Resolve a source by its first word, so reordering the site's bilingual units is harmless.
const units = new Map<string, FamilyWord[]>();
const dictionary = new Map<string, FamilyWord>();
const levelDictionary = new Map<string, FamilyWord>();
function register(level: FamilyLevel, key: string, words: FamilyWord[]) {
  units.set(level + "/" + key, words);
  for (const word of words) {
    dictionary.set(word.en, dictionary.get(word.en) ?? word);
    levelDictionary.set(level + "/" + word.en, word);
  }
}
for (const [,level,entries] of vocabularyTopics) {
  register(level, entries[0][0], entries.map(([en,fr]) => ({en,fr})));
}
for (const [name,level,rows] of expressionSets) {
  register(level, name, rows.split("\n").map(row => {
    const [en,fr] = row.split("|");
    return {en,fr};
  }));
}

// A tilde supplies a gloss for new material or a specific sense of a polysemous word.
function readWords(list: string, level: FamilyLevel, source: FamilyWord[] = []): FamilyWord[] {
  return list.split("|").map(item => {
    const [en,fr] = item.split("~");
    if (fr) return {en,fr};
    const word = source.find(w => w.en === en) ?? levelDictionary.get(level + "/" + en) ?? dictionary.get(en);
    if (!word) throw new Error("Mot sans traduction dans Lexicon Blaster : " + en);
    return word;
  });
}

// Closely related distractors are hand-picked. A ticket is about travel, but it is
// not a means of transport. A courtroom is not a person at a trial.
type ThemeSpec = [
  level: FamilyLevel, id: string, titleFr: string, titleEn: string, sourceUnits: string,
  outsiders: string, members?: string
];
const themes: ThemeSpec[] = [
  [1,"transport","Moyens de transport","Means of transport","train",
    "ticket|map|wheel|bus stop|seat|bag|station~gare|bus lane",
    "train|bus|boat|plane|bike|taxi|car~voiture|tram~tramway|helicopter~hélicoptère|van~camionnette"],
  [1,"fruit","Fruits","Fruit","banana","carrot|onion|lettuce|plate|flour|butter|teapot|potato",
    "apple~pomme|banana|orange~orange|pear|lemon|grape|strawberry~fraise|peach|melon|plum|cherry|kiwi|apricot"],
  [1,"vegetables","Légumes en cuisine","Vegetables in the kitchen","carrot","banana|plum|peach|flour|salt|jug|pear|apricot",
    "carrot|potato|tomato|pea|onion|mushroom|bean|corn|cucumber|lettuce|broccoli~brocoli|pepper~poivron"],
  [1,"body","Parties du corps","Parts of the body","eye","cap|glove|belt|shoe|coat|boot|shirt|shorts",
    "head~tête|hand~main|leg~jambe|foot~pied|mouth~bouche|eye|ear|nose|face|arm|finger|thumb|toe|knee|back"],
  [1,"clothes","Vêtements et accessoires à porter","Clothes and accessories","coat","arm|knee|toe|finger|sofa|shelf|door|wall",
    "coat|dress|shirt|shoe|boot|cap|glove|belt|tie|shorts|T-shirt~tee-shirt|socks~chaussettes|skirt~jupe|trousers~pantalon|jacket~veste"],
  [1,"animals","Animaux","Animals","cat|bear","tree|rock|lake|shell~coquille vide|pond|leaf|river|hill",
    "dog~chien|cat|bird~oiseau|fish~poisson|horse~cheval|pig~cochon|rabbit|fox|mouse|cow|sheep|goat|duck|hen|frog|bear|lion|wolf|snake|whale|tiger|zebra|monkey|deer"],
  [1,"weather","Phénomènes météo","Weather","wind","rock|mirror|flute|tree|hill|shelf|pen|sofa"],
  [1,"colours","Couleurs","Colours","red","storm|rainbow|wind|thunder|clock~horloge|bell|knee|desk"],
  [1,"instruments","Instruments de musique","Musical instruments","song",
    "song|band|stage|singer|concert~concert|melody|listener~auditeur ou auditrice|audience",
    "drum|flute|violin|guitar|piano|trumpet|cello|harp"],
  [1,"week","Jours de la semaine","Days of the week","Monday","month|year|summer|hour|minute|night|weekend|springtime",
    "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday"],
  [1,"relatives","Liens de parenté","Family relationships","baby","desk|friend~ami ou amie|neighbour~voisin ou voisine|teacher~enseignant ou enseignante|doctor~médecin|map",
    "mother|father|parent|grandfather|cousin|sister~sœur|brother~frère|grandmother~grand-mère|aunt~tante|uncle~oncle"],
  [1,"sports-equipment","Matériel sportif","Sports equipment","ball","team|race|referee|winner~vainqueur|spectator|tournament~tournoi",
    "ball|racket|net|helmet|whistle|bat|goalposts~poteaux de but|skis~skis"],
  [1,"classwork","Consignes de travail scolaire","Classwork instructions","open your book",
    "peel a carrot~épluche une carotte|boil the rice~fais cuire le riz à l’eau|wash the plates~lave les assiettes|pack your suitcase~fais ta valise|buy a ticket~achète un billet|feed the cat~nourris le chat",
    "sit down~assieds-toi|stand up~lève-toi|open your book|raise your hand|listen carefully|work in pairs|read aloud|write your name|look at the board|swap seats"],
  [1,"kitchenware","Récipients pour manger, boire ou verser","Containers for food and drink","teacup",
    "salt|honey|pea|butter|lid|spoon~cuillère|fork~fourchette|knife~couteau",
    "teacup|plate|bowl|bottle|glass|jug|teapot|cup~tasse"],
  [1,"seasons","Saisons de l’année","Seasons","hour","Monday|May|month|noon|midnight|hour|Friday|night",
    "spring~printemps|summer|autumn|winter"],
  [1,"movement","Actions du corps en mouvement","Movement verbs","run","think~penser|know~savoir|remember~se souvenir|want~vouloir|need~avoir besoin de|prefer~préférer",
    "run|jump|throw|catch|kick|climb|dance|skate|walk|ride a bike"],
  [1,"coast","Bord de mer","At the seaside","beach","school bell|desk|chalk|attic|classmate|ceiling"],
  [1,"furniture","Meubles pour la maison","Household furniture","door","wall|roof|door|floor~sol|ceiling|tile~carreau",
    "sofa|shelf|table~table|chair~chaise|bed~lit|wardrobe~armoire|cupboard~placard|armchair~fauteuil"],

  [2,"sports","Sports et activités physiques","Sports and physical activities","rowing","spectator|goalkeeper|racket|whistle|tournament~tournoi|medal|scoreboard|hurdle"],
  [2,"landforms","Paysages et reliefs naturels","Natural landscapes","forest","bridge|roundabout|market|pavement|kerb~bordure de trottoir|car park~parking"],
  [2,"body","Parties du corps","Parts of the body","chin|knuckle","sleeve|zip|hood|lace|waistcoat|hairband|earmuffs|apron"],
  [2,"clothing","Éléments d’un vêtement ou d’une chaussure","Parts of clothes and shoes","sleeve",
    "elbow|ankle|wrist|cheek|eyelash|eyebrow|chin|forehead","sleeve|pocket|zip|button|hood|collar|lace|sole|heel"],
  [2,"family","Parenté et parrainage","Relatives and godparents","niece|family name",
    "headteacher|mechanic|neighbour~voisin ou voisine|classmate|plumber|librarian",
    "niece|nephew|grandchild|stepson|stepmother|only child|relative|ancestor|granddaughter|godmother|godfather|great-aunt|great-uncle|big brother|little sister"],
  [2,"weather","Adjectifs pour décrire la météo","Weather adjectives","chilly","scared|lonely|excited|nervous|relieved|impatient"],
  [2,"feelings","Émotions et sentiments","Emotions and feelings","hungry","windy|cloudy|sunny|foggy|icy|raw|ripe|spicy",
    "scared|surprised|calm|lonely|excited|nervous|relieved|happy~heureux ou heureuse|sad~triste"],
  [2,"animals","Animaux sauvages ou domestiques","Wild and domestic animals","hedgehog|donkey","harbour|seaweed|hedge|thorn|twig|flowerbed|pebble|pond"],
  [2,"calendar","Mois du calendrier","Months of the year","January","Monday|winter|weekend|afternoon|noon|midnight|Wednesday|autumn"],
  [2,"workshop","Outils de bricolage","Hand and power tools","hammer","nail|screw|bolt|wire|wood shavings|hook screw|tool belt|washer",
    "hammer|drill|saw|pliers|screwdriver|spanner|chisel|file~lime à métaux|paint roller"],
  [2,"directions","Instructions pour se déplacer","Travel directions","cross the street",
    "sift the flour~tamise la farine|beat the eggs~bats les œufs|stir the soup~remue la soupe|set the table~mets la table|take notes~prends des notes|read aloud"],
  [2,"shades","Teintes et nuances","Colours and shades","turquoise","sunshine|thunder|lightning|seagull|hedgehog|tent pole"],
  [2,"gardening","Matériel du jardinier","Gardening equipment","rake|flowerbed","daisy|tulip|lawn|thorn|weed|hedge|twig|mud",
    "rake|hoe|watering can|wheelbarrow|garden fork|plant label|seed tray|pruning shears"],
  [2,"camping","Équipement de camping","Camping equipment","campsite|tent pole","harbour|town square|town hall|bakery|orchard|car park~parking",
    "compass|first-aid kit|tent peg|lantern|hammock|rucksack|tent pole|camp bed|cool box|mess tin|camp chair"],
  [2,"music","Instruments de musique","Musical instruments","choir|tambourine","choir|tune|chorus|verse|beat|music lesson|music room|drumstick",
    "keyboard|trumpet|cello|harp|cymbal|tambourine|triangle|recorder|maracas"],
  [2,"coast","Éléments du paysage côtier","Coastal features","lighthouse","attic|ceiling|curtain|tiles|shutter|landing",
    "lighthouse|harbour|pebble|tide|seaweed|dune|pier|rock pool|seashore"],
  [2,"home","Espaces et éléments d’un logement","Parts of a home","attic","crossroads|roundabout|town square|traffic lights|harbour|pier"],
  [2,"food","Aliments","Food","porridge","kettle|toaster|freezer|oven|tap|dishcloth|kitchen scales|sponge"],

  [3,"jobs","Noms de métiers","Job titles","plumber","workbench|workload|gardening~jardinage|toolbox|rehearsal|worksheet"],
  [3,"cooking","Gestes et cuissons en cuisine","Cooking actions","slice","repair~réparer|rehearse~répéter pour un spectacle|commute~faire la navette|vote~voter|compete~participer à une compétition|applaud~applaudir"],
  [3,"plants","Parties d’une plante ou d’un arbre","Parts of a plant or tree","bark",
    "fern|moss|orchard|watering hose|wheelbarrow|greenhouse|seed tray|rake","bark|root|trunk|shoot|petal|stem|pollen|bud"],
  [3,"sensations","Saveurs et textures des aliments","Food tastes and textures","crunchy",
    "foggy|homesick|puzzled|nervous|impatient|grateful|cloudy|windy","crunchy|spicy|sour|bitter|sweet|salty|juicy|creamy~crémeux"],
  [3,"devices","Équipement informatique ou électrique","Computer and electrical equipment","screen","essay|paragraph|quote|glossary|worksheet|mural|sculptor|ankle"],
  [3,"art","Arts visuels et spectacle","Visual and performing arts","canvas","socket|file extension|zebra crossing|pavement|litter|drought"],
  [3,"sports","Personnes dans une compétition","People at a sporting event","goalkeeper",
    "coach's whistle|scoreboard|relay|hurdle|finish line|draw|racket|medal","goalkeeper|referee|opponent|spectator|coach~entraîneur ou entraîneuse|team captain|substitute~remplaçant ou remplaçante|player~joueur ou joueuse"],
  [3,"space","Objets ou corps célestes naturels","Natural objects in space","planet","rocket|spacesuit|telescope|crew|space probe~sonde spatiale|rover|airlock|astronaut~astronaute",
    "planet|moon|star|comet|asteroid~astéroïde|black hole~trou noir|galaxy~galaxie|nebula~nébuleuse"],
  [3,"feelings","Émotions et états d’esprit","Feelings and states of mind","puzzled","crunchy|ripe|raw|stale|spicy|sour|salty|juicy"],
  [3,"health","Symptômes et petits traumatismes","Symptoms and minor injuries","cough","bandage|cast|crutch|thermometer|ointment|first-aid kit",
    "cough|rash|fever|bruise|sneeze|blister|sprain|swelling"],
  [3,"repair","Outils d’atelier","Workshop tools","clamp","washer|hinge|bolt|nail|screw|wood shavings|threaded rod|gasket",
    "clamp|file|chisel|tape measure|spanner|screwdriver|drill|hammer|pliers"],
  [3,"outdoors","Matériel pour camper","Camping gear","shelter","town hall|block of flats|community centre|underpass|noticeboard|town square"],
  [3,"city","Lieux et voies en ville","Places and routes in a city","town hall","pedestrian|taxi driver|carpenter|tailor|plumber|vet",
    "town hall|cycle path|underpass|zebra crossing|suburb|block of flats|community centre|pavement|town square|crossroads"],
  [3,"music","Personnes et groupes de musiciens","People and groups who make music","rehearsal",
    "rehearsal|chord|reed|string|bow|duet|tune|rhythm","conductor|orchestra|choir|band|singer|drummer~batteur ou batteuse|violinist~violoniste|composer"],
  [3,"travel","Vocabulaire d’un trajet","Words for a journey","luggage","rash|stitch|chisel|pollen|chord|mural"],
  [3,"frequency","Fréquence et répétition","Frequency and repetition","once a week",
    "the day before|the following day|within an hour|ahead of schedule|in the meantime|at noon~à midi",
    "once a week|twice a month|every other day|every morning~tous les matins|three times a year~trois fois par an|once a fortnight~une fois toutes les deux semaines|every weekend~chaque week-end"],
  [3,"page","Éléments d’un texte ou d’une page","Parts of a text or page","draft","thermometer|crew|drill|seed tray|lifeguard|crater",
    "heading|paragraph|summary|quote|margin|footnote|glossary|index|diagram|caption"],

  [4,"travel","Réserver et effectuer un voyage","Booking and making a journey","stopover","ointment|verdict|ridge|spreadsheet|tuning fork|blade"],
  [4,"astronomy","Exploration de l’espace","Space exploration","gravity","marsh|stepping stone|grove|tree cover|compost bin|reed bed"],
  [4,"retail","Achats, ventes et commerce","Buying and selling","receipt","eclipse|outline~plan d’une rédaction|sprain|guy rope|ridge tent|tuning fork"],
  [4,"justice","Personnes dans une affaire judiciaire","People in a legal case","witness","clue|verdict|fine|trial|theft|alibi|courtroom|hearing",
    "witness|jury|judge|suspect|defendant|lawyer~avocat ou avocate|juror~juré ou jurée|prosecutor~représentant du ministère public"],
  [4,"jobs","Vie professionnelle","Working life","shift","boulder|estuary|tuning fork|crutch|crater|footbridge"],
  [4,"weathering","Reliefs, roches et eaux naturelles","Natural land and water features","reed bed","footbridge|airlock|wind turbine|solar panel|axle|spirit level"],
  [4,"feelings","Sentiments et états d’esprit","Feelings and states of mind","doubtful","wireless|ripe|spicy|foggy|itchy~qui démange|waterproof~imperméable"],
  [4,"kitchen","Verbes de préparation culinaire","Cooking verbs","simmer","commute~faire la navette|rehearse~répéter pour un spectacle|vote~voter|skate~patiner|upload~mettre en ligne|compete~participer à une compétition"],
  [4,"music","Lire et jouer de la musique","Reading and playing music","pitch","spring clamp|oil spill~déversement de pétrole|extra time~prolongations sportives|thermometer|airlock|jury"],
  [4,"performance","Lexique des arts et du spectacle","Arts and performance","exhibition","invoice|jet lag|compile a budget~établir un budget|water shortage|boulder|sprain"],
  [4,"health","Se faire soigner","Getting medical care","symptom","melody|qualifying round|time trial|invoice|pollinator|launch"],
  [4,"sports","Entraînement et compétition","Training and competition","qualifying round","jury|verdict|prescription|airlock|toolbar|module"],
  [4,"diplomacy","Négociations internationales","International negotiations","border","barometer|reed bed|guy rope|set list|tuning fork|spring clamp"],
  [4,"online","Interagir sur les réseaux sociaux","Social media","follower","sprain|ointment|tuning fork|boulder|spring clamp|stepping stone"],
  [4,"workshop","Mécanique et atelier","Mechanics and the workshop","measurement","glossary|verdict|nostalgic|headteacher|estuary|check-up"],
  [4,"trails","S’orienter et s’équiper en randonnée","Hiking and camping","signpost","orbit|spreadsheet|referee|ward|hashtag|byline"],

  [5,"travel","Organiser un déplacement","Organising a journey","diversion","diagnosis|incision~incision|byline|an heirloom|hailstone|rootstock"],
  [5,"reasoning","Construire et évaluer un texte argumentatif","Building and assessing an argument","viewpoint","gasket|porthole|drainage|hailstone|germination|foghorn"],
  [5,"technology","Matériel et réglages numériques","Digital equipment and settings","bandwidth","compensation~indemnisation|acquittal|seabed|ebb tide|wind chill|pruning shears"],
  [5,"work","Recrutement et emploi","Recruitment and employment","qualification","air pressure|threaded rod|breakwater|foreword~avant-propos|manuscript|endangered"],
  [5,"space","Ingénierie spatiale et astronomie","Space engineering and astronomy","trajectory","germination|crop rotation|turnover rate|humidity|town planning|pedestrian zone"],
  [5,"medicine","Parcours de soins","Medical care","referral","treaty|coalition|counterargument|press release|recital~récital|breakwater"],
  [5,"art","Patrimoine et arts visuels","Heritage and visual arts","curator","runoff|pruning shears|waiting list|heat shield|trial|hailstone"],
  [5,"economy","Économie et finances","Economics and finance","revenue","sleet|rootstock|referral|side effect|foghorn|foreground"],
  [5,"law","Vocabulaire de la justice","Law and justice","testimony","rootstock|drainage|slow tempo~tempo lent|germination|humidity|foghorn"],
  [5,"cooking","Techniques culinaires","Cooking techniques","glaze","verify a source|flag a post|crop a photo|mute a thread|withdraw consent|quote an expert"],
  [5,"gardening","Cultiver un jardin","Growing a garden","germination","porthole|foghorn|deckhand|bill of sale~acte de vente|time trial|courtroom"],
  [5,"sea","Mer, littoral et navigation","Coasts and seafaring","breakwater","seed tray|pruning shears|raised bed|greenhouse|rootstock|germination"],
  [5,"weather","Observer et mesurer la météo","Weather observation","visibility","rivet|screwdriver|template~gabarit|ball bearing|courtroom|compensation~indemnisation"],
  [5,"cities","Urbanisme et logement","Planning and housing","zoning","heat shield|spacewalk|rover|docking|side effect|germination"],
  [5,"press","Presse et traitement de l’information","News and reporting","privacy settings|verify a source",
    "pruning shears|crop rotation|foghorn|referral|gasket|barometer",
    "fact-check|byline|correction|headline|source credit|press release|editorial|verify a source|back up a claim|quote an expert"],
  [5,"music","Interprétation et enregistrement musical","Music performance and recording","arrangement","referral|sleet|wind chill|seabed|torque|air pressure"],

  [6,"news","Publication et journalisme","News publishing","La presse","a payslip|a lay-by|a price tag|a curtain call|an understudy|a down payment",
    "the latest issue|a source|the headline|an editorial|a readership|a press release|a correspondent|a byline|a news outlet"],
  [6,"inquiry","Mener une enquête","Investigating a case","Enquête","a lay-by|a stopover|a dress rehearsal|airtime|a sound check|a cover letter"],
  [6,"work","Emploi et conditions de travail","Jobs and working conditions","Au travail","a freshwater lake|a mountain range|a stopover|a lay-by|a tidal pool|a standing ovation"],
  [6,"radio","Préparer une émission de radio","Producing a radio programme","À la radio","a lay-by|a ballot paper|a boarding pass|a breeding ground|a down payment|a bargaining chip"],
  [6,"theatre","La vie d’un spectacle","Putting on a show","Au spectacle","a boarding pass|an instalment|a payslip|a rain gauge~pluviomètre|a detour|a placement~stage professionnel"],
  [6,"budget","Gérer un budget personnel","Managing a household budget","Vie quotidienne","a voice-over|a byline|a sound check|a ballot paper|a field trip|a mountain range"],
  [6,"travel","Trajets et tarifs","Journeys and fares","Déplacements","an editorial|a jingle|a sound check|a curtain call|a scholarship|a reading list"],
  [6,"civic","Participer à la vie citoyenne","Civic participation","Vie citoyenne","an understudy|a tidal pool|a down payment|sick leave|a byline|a stopover"],
  [6,"study","Études et formation","Education and training","Apprendre","a weather station|a paywall|a stopover|a breeding ground|a tidal pool|carpooling"],
  [6,"ecosystems","Milieux naturels et écologie","Habitats and ecology","En pleine nature","a notice period|a cover letter|a payslip|a dress rehearsal|a ballot paper|a byline",
    "a breeding ground|a protected area|a food chain|a tidal pool|an oil spill|a drought warning|a mountain range|a freshwater lake"],
  [6,"decisions","Prendre et mettre en œuvre une décision","Making and acting on decisions","Prendre une décision",
    "chop finely~hacher finement|stir gently~remuer doucement|weigh the flour~peser la farine|board the train~monter dans le train|tune the guitar~accorder la guitare|raise the curtain~lever le rideau"],
  [6,"money-documents","Documents et justificatifs","Documents and records","Au travail|Vie quotidienne|Déplacements",
    "an overdraft|a vacancy|a bargain|a delay|a shift|a crossing",
    "a payslip|a cover letter|a receipt|a boarding pass|a ballot paper|a reading list|a transcript"],

  [7,"negotiation","Négocier un accord","Negotiating an agreement","Négocier","peak|plummet|a cliffhanger|a flashback|a paywall|a thumbnail"],
  [7,"trends","Décrire une courbe ou un écart","Describing trends","Lire un graphique",
    "retract~retirer une affirmation|misattribute|delegate~déléguer|foreshadow|fabricate|disclose"],
  [7,"argument","Examiner un raisonnement","Examining an argument","Débattre","a first edition|a curator|a listed building|a stage adaptation|an heirloom|a thumbnail"],
  [7,"online","Publication et vie privée en ligne","Online publishing and privacy","Médias numériques",
    "a subplot|an heirloom|a listed building|an oral tradition|a stage adaptation|a freshwater lake"],
  [7,"narrative","Construction d’un récit","Building a narrative","Raconter","a paywall|a takedown request|a data breach|a privacy setting|a vacancy|a cover letter"],
  [7,"team","Coordonner un projet d’équipe","Running a team project","Au travail en équipe",
    "foreshadow|plummet|level off|a cliffhanger|a paywall|a red herring"],
  [7,"heritage","Patrimoine et création","Heritage and creative work","Patrimoine et création",
    "a data breach|a polling station|a privacy setting|a stopover|a notice period|a bottleneck"],
  [7,"verification","Vérifier ou présenter des informations","Handling evidence and claims","Vérifier les faits",
    "rebound~rebondir après une baisse|halve|plummet|level off|tune a violin~accorder un violon|marinate"],
  [7,"interpretation","Interpréter un propos ou un texte","Interpreting language","Lire entre les lignes",
    "halve|caramelise|poach~pocher un aliment|knead|carpooling|breakwater",
    "take issue with|shed light on|call into question|read between the lines|draw a parallel|miss the point|jump to conclusions|put into perspective|pinpoint"],
  [7,"policy","Environnement et mesures de protection","Environmental issues and measures","Environnement et société",
    "foreshadow|misattribute|retract~retirer une affirmation|rebound~rebondir après une baisse|a byline|a paywall",
    "phase out fossil fuels~abandonner progressivement les énergies fossiles|offset emissions|enforce a fishing ban~faire respecter une interdiction de pêche|curb energy demand~freiner la demande d’énergie|restore a habitat|resource depletion|a binding emissions target~un objectif contraignant de réduction des émissions"],
];

function makeTheme([level,id,titleFr,titleEn,sourceUnits,outsiders,selection]: ThemeSpec): FamilyGroup {
  const source = sourceUnits.split("|").flatMap(key => {
    const entries = units.get(level + "/" + key);
    if (!entries) throw new Error("Liste thématique inconnue : " + key);
    return entries;
  });
  return {
    id: level + "-theme-" + id, level, kind:"theme", titleFr, titleEn,
    members: selection ? readWords(selection, level, source) : source,
    outsiders: readWords(outsiders, level),
  };
}

type GroupSpec = [
  level: FamilyLevel, id: string, titleFr: string, titleEn: string,
  members: string, outsiders: string, tip: string
];

// These families share a word-building base. Items from a related situation (e.g.
// book in the READ family) make good distractors without being morphological relatives.
const families: GroupSpec[] = [
  [1,"play","Famille du mot PLAY","The PLAY family",
    "play~jouer|player~joueur ou joueuse|playground~cour de récréation|playtime~temps de jeu|playmate~camarade de jeu|replay~rejouer",
    "game~jeu|toy~jouet|team|plate|place~endroit|coach~entraîneur ou entraîneuse",
    "Player désigne la personne qui joue. Attention aux mots proches par les lettres comme plate ou place."],
  [1,"rain","Mots construits avec RAIN","Words built with RAIN",
    "rain~pluie|rainy~pluvieux|raincoat~imperméable|raindrop|rainwater~eau de pluie|rainbow|raincloud~nuage de pluie",
    "storm|wind|cloud~nuage|umbrella~parapluie|train~train|brain~cerveau",
    "Raincoat assemble rain et coat. Train et brain contiennent les mêmes lettres mais n’ont aucun lien avec la pluie."],
  [1,"school","Mots construits avec SCHOOL","Words built with SCHOOL",
    "school~école|schoolbag~cartable|schoolwork~travail scolaire|schoolbook~manuel scolaire|schoolyard~cour d’école|schoolteacher~enseignant ou enseignante",
    "headteacher~chef d’établissement|lesson~leçon|pupil~élève|classroom~salle de classe|stool~tabouret|pool~piscine",
    "Schoolwork associe school à work. Classroom relève du même univers et se compose de class et room."],
  [1,"sun","Mots construits avec SUN","Words built with SUN",
    "sun~soleil|sunny~ensoleillé|sunlight~lumière du soleil|sunshine|sunglasses|sunflower~tournesol|sunrise~lever du soleil|sunset~coucher du soleil",
    "daylight~lumière du jour|son~fils|sound~son|summer|cloud~nuage|moon",
    "Sunflower associe sun et flower. Son se prononce comme sun mais désigne le fils."],

  [2,"help","Famille du mot HELP","The HELP family",
    "help~aider|helper~personne qui aide|helpful~utile, serviable|helpless~impuissant|unhelpful~peu utile|helpfully~de manière serviable",
    "aid~aide|support~soutien|helmet~casque|shell~coquillage|lend~prêter|advice~conseil",
    "Le suffixe -ful donne helpful. Le suffixe -less donne helpless, quand on ne peut pas agir seul."],
  [2,"work","Famille du mot WORK","The WORK family",
    "work~travailler|worker~travailleur ou travailleuse|homework~devoirs|workbook~cahier d’exercices|workplace~lieu de travail|teamwork~travail d’équipe|workshop~atelier|workday~journée de travail",
    "job~emploi|world~monde|worm~ver de terre|task~tâche|colleague|shift",
    "Work change de place dans les mots composés. Compare workbook et homework, et évite world ou worm."],
  [2,"friend","Famille du mot FRIEND","The FRIEND family",
    "friend~ami ou amie|friendly~amical|friendship~amitié|unfriendly~peu aimable|girlfriend~petite amie|penfriend~correspondant ou correspondante",
    "classmate|partner|fried~frit|fridge~réfrigérateur|neighbour~voisin ou voisine|kind~gentil",
    "Friendship nomme le lien entre amis. Unfriendly ajoute un- devant l’adjectif friendly."],
  [2,"read","Famille du mot READ","The READ family",
    "read~lire|reader~lecteur ou lectrice|reread~relire|reading~lecture|e-reader~liseuse électronique|readable~facile à lire",
    "writer~écrivain ou écrivaine|book|bread~pain|page|ready~prêt|novel~roman",
    "Dans reread, re- indique qu’on lit une nouvelle fois. Ready et bread contiennent les lettres read mais sont d’une autre famille."],

  [3,"care","Famille du mot CARE","The CARE family",
    "care~prendre soin de|careful~prudent|carefully~avec précaution|careless~négligent|carelessly~négligemment|carelessness~négligence|carer~personne aidante",
    "nurse~infirmier ou infirmière|scare~effrayer|safe~en sécurité|fearless~intrépide|safely~en toute sécurité|career~carrière",
    "Careful et careless expriment deux attitudes différentes. Career et scare ressemblent à care mais ont une autre origine."],
  [3,"use","Famille du mot USE","The USE family",
    "use~utiliser|user~utilisateur ou utilisatrice|useful~utile|useless~inutile|reuse~réutiliser|reusable~réutilisable|misuse~mal utiliser",
    "tool~outil|museum~musée|amuse~amuser|practical~pratique|recycle~recycler|valuable~précieux",
    "On peut utiliser de nouveau un objet reusable. Museum et amuse contiennent -use- mais ne viennent pas de use."],
  [3,"build","Famille du mot BUILD","The BUILD family",
    "build~construire|builder~constructeur ou constructrice|building~bâtiment|rebuild~reconstruire|homebuilder~constructeur de logements|shipbuilding~construction navale",
    "brick~brique|architect~architecte|guilty~coupable|quilt~couette|repair~réparer|construction~construction",
    "Rebuild exprime une nouvelle construction. Shipbuilding précise ce qui est construit."],
  [3,"act","Famille du mot ACT","The ACT family",
    "act~jouer un rôle|actor~acteur ou actrice|acting~jeu d’acteur|action~action|react~réagir|reaction~réaction|overact~surjouer",
    "director~réalisateur ou réalisatrice|fact~fait|contact~contact|drama~théâtre|stage~scène|rehearse~répéter",
    "Dans react, re- s’ajoute à act. Fact et contact contiennent les lettres act mais viennent d’autres racines."],

  [4,"agree","Famille du mot AGREE","The AGREE family",
    "agree~être d’accord|agreement~accord|disagree~être en désaccord|disagreement~désaccord|agreeable~agréable|disagreeable~désagréable",
    "consent~consentir|degree~degré|green~vert|debate~débattre|conclude~conclure|oppose~s’opposer à",
    "Agreement se construit avec -ment. Dis- inverse le sens dans disagreement ; degree n’appartient pas à cette famille."],
  [4,"appear","Famille du mot APPEAR","The APPEAR family",
    "appear~apparaître|appearance~apparition ou apparence|disappear~disparaître|disappearance~disparition|reappear~réapparaître|reappearance~réapparition",
    "arrival|appeal~appel d’un jugement|vanish~s’évanouir, disparaître|visible~visible|peer~regarder attentivement|return~revenir",
    "Reappearance combine le retour exprimé par re- et le nom appearance. Appeal et peer sont des faux-amis visuels."],
  [4,"employ","Famille du mot EMPLOY","The EMPLOY family",
    "employ~employer|employer|employee~salarié ou salariée|employment~emploi|unemployed~sans emploi|unemployment~chômage|self-employed~à son compte",
    "profession~profession|empty~vide|enjoy~apprécier|salary~salaire|vacancy|recruit~recruter",
    "L’employer embauche. L’employee est la personne embauchée."],
  [4,"create","Famille du mot CREATE","The CREATE family",
    "create~créer|creator~créateur ou créatrice|creation~création|creative~créatif|creativity~créativité|creatively~avec créativité|recreate~recréer",
    "artist~artiste|treat~traiter|crease~pli|inventor~inventeur ou inventrice|credit~crédit|compose~composer",
    "La finale de create se modifie devant -ion, -ive et -ivity. Le groupe creat- reste reconnaissable."],

  [5,"depend","Famille du mot DEPEND","The DEPEND family",
    "depend~dépendre|dependent~dépendant|dependence~dépendance|independent~indépendant|independence~indépendance|independently~de manière indépendante|dependable~fiable",
    "defend~défendre|deepen~approfondir|self-reliant~autonome|reliability|uncertain~incertain|autonomy~autonomie",
    "Independent ajoute in- à dependent. Dependable qualifie quelqu’un ou quelque chose sur qui l’on peut compter."],
  [5,"predict","Famille du mot PREDICT","The PREDICT family",
    "predict~prédire|prediction~prédiction|predictable~prévisible|unpredictable~imprévisible|predictably~comme on pouvait le prévoir|predictor~indicateur prédictif|predictive~prédictif",
    "forecast~prévision|present~présenter|strict~strict|estimate~estimer|assumption|prevent~empêcher",
    "Predictive décrit ce qui aide à prévoir. Predictable décrit ce qu’on peut prévoir."],
  [5,"produce","Famille du mot PRODUCE","The PRODUCE family",
    "produce~produire|producer~producteur ou productrice|production~production|productive~productif|productivity~productivité|reproduce~reproduire|unproductive~improductif",
    "proceed~poursuivre|protect~protéger|manufacture~fabriquer|output~volume produit|supply~approvisionner|industry~industrie",
    "Produce et production ont deux terminaisons. On retrouve product- dans productivity."],
  [5,"protect","Famille du mot PROTECT","The PROTECT family",
    "protect~protéger|protection~protection|protective~protecteur|protector~personne ou objet qui protège|unprotected~sans protection|overprotective~surprotecteur",
    "protest~protester|project~projet|defend~défendre|precaution~précaution|prevent~empêcher|preserve~préserver",
    "Overprotective décrit une protection excessive. Protest et project ressemblent à protect mais ont un tout autre sens."],

  [6,"assess","Famille du mot ASSESS","The ASSESS family",
    "assess~évaluer|assessment|assessor~évaluateur ou évaluatrice|reassess~réévaluer|reassessment~réévaluation|self-assessment~autoévaluation|assessable~évaluable",
    "access~accès|estimate~estimer|feedback|indicator~indicateur|assert~affirmer|assignment",
    "Reassess signifie évaluer de nouveau. Access et assert se ressemblent à l’écrit mais relèvent d’autres familles."],
  [6,"interpret","Famille du mot INTERPRET","The INTERPRET family",
    "interpret~interpréter|interpretation|interpreter~interprète|reinterpret~réinterpréter|misinterpret~interpréter de travers|misinterpretation~interprétation erronée|interpretive~interprétatif",
    "interrupt~interrompre|interact~interagir|translate~traduire|meaning~signification|analysis~analyse|inference~déduction",
    "Misinterpretation combine l’idée d’une erreur et le nom interpretation."],
  [6,"persuade","Famille du mot PERSUADE","The PERSUADE family",
    "persuade~persuader|persuasion~persuasion|persuasive~convaincant|persuasively~de façon convaincante|unpersuasive~peu convaincant|persuasiveness~force de conviction",
    "persist~persister|convince~convaincre|argue~argumenter|advocate~défendre une idée|influence~influence|pursue~poursuivre",
    "La forme persuad- de persuade devient persuas- dans persuasive et persuasion."],
  [6,"equal","Famille du mot EQUAL","The EQUAL family",
    "equal~égal|equality~égalité|equally~de manière égale|unequal~inégal|inequality~inégalité|equalise~égaliser|equaliser~but égalisateur",
    "quality~qualité|equip~équiper|fairness~équité|identical~identique|balanced~équilibré|parity~parité",
    "Unequal prend un-. Le nom correspondant emploie in- dans inequality. Quality et equip viennent d’autres racines."],

  [7,"perceive","Famille du mot PERCEIVE","The PERCEIVE family",
    "perceive~percevoir|perception~perception|perceptive~perspicace|perceptible~perceptible|imperceptible~imperceptible|misperception~perception erronée|perceptiveness~perspicacité",
    "persist~persister|achieve~accomplir|reception~réception|observation~observation|assumption|intuition~intuition",
    "Perceptive décrit la perspicacité d’une personne. Perceptible indique qu’on peut percevoir quelque chose."],
  [7,"sustain","Famille du mot SUSTAIN","The SUSTAIN family",
    "sustain~maintenir dans la durée|sustainable~durable|sustainably~de manière durable|sustainability~durabilité|unsustainable~non viable à long terme|self-sustaining~capable de se maintenir seul",
    "stain~tache|suspect~soupçonner|renewable|durable~résistant dans le temps|resilience~résilience|withstand~résister à",
    "Sustainability est le nom abstrait formé à partir de sustainable. Stain (tache) n’appartient pas à cette famille."],
  [7,"argue","Famille du mot ARGUE","The ARGUE family",
    "argue~argumenter|argument~argument|argumentative~enclin à la dispute|arguably~on peut soutenir que|arguable~défendable|inarguable~incontestable|counterargument",
    "target~cible|vague~vague|premise~prémisse|rebuttal~réfutation|debate~débat|dispute~contester",
    "Arguably introduit un point de vue défendable. Target et vague partagent des lettres sans lien avec argue."],
  [7,"comply","Famille du mot COMPLY","The COMPLY family",
    "comply~se conformer|compliance~respect des règles|compliant~conforme|non-compliance~non-respect des règles|non-compliant~non conforme|overcompliance~application excessive des règles",
    "compare~comparer|reply~répondre|conformity~conformité|binding~contraignant|complicate~compliquer|obligation~obligation",
    "Comply devient compli- dans compliance et compliant. Complicate, compare et reply relèvent d’autres familles."],
];

// The whole expression supplies the context. For instance, "since last May"
// marks time, while "since the shop is shut" gives a reason.
const connectors: GroupSpec[] = [
  [1,"addition","Ajouter un élément","Adding one more thing",
    "tea and milk~du thé et du lait|I swim too~je nage aussi|I also sing~je chante aussi|you and me~toi et moi|bread and jam~du pain et de la confiture",
    "tea or milk?~du thé ou du lait ?|first I swim~d’abord je nage|then I sing~ensuite je chante|you or me?~toi ou moi ?|small but fast~petit mais rapide",
    "And réunit deux éléments. Also et too indiquent qu’on ajoute quelque chose."],
  [1,"choice","Proposer un choix","Offering a choice",
    "red or blue?~rouge ou bleu ?|walk or run?~marcher ou courir ?|today or tomorrow?~aujourd’hui ou demain ?|you or me?~toi ou moi ?|tea or milk?~du thé ou du lait ?",
    "red and blue?~rouge et bleu ?|do you run too?~est-ce que tu cours aussi ?|today and tomorrow~aujourd’hui et demain|you and me?~toi et moi ?|then we walk~ensuite nous marchons",
    "Or présente deux possibilités. Un point d’interrogation seul ne suffit pas : repère or."],
  [1,"order","Ordonner des étapes","Putting steps in order",
    "first, sit down~d’abord, assieds-toi|then, listen~ensuite, écoute|next, open it~puis, ouvre-le|first I wash~d’abord je me lave|then I get dressed~ensuite je m’habille",
    "I sing too~je chante aussi|sit or stand?~s’asseoir ou rester debout ?|small but strong~petit mais fort|I also listen~j’écoute aussi|red and blue~rouge et bleu",
    "First indique la première étape. Then et next font passer à la suivante."],
  [1,"contrast","Opposer deux idées","Contrasting two ideas",
    "small but strong~petit mais fort|old but fast~vieux mais rapide|sunny but cold~ensoleillé mais froid|tired but happy~fatigué mais content|slow but safe~lent mais sûr",
    "old and slow~vieux et lent|hot or cold?~chaud ou froid ?|big and strong~grand et fort|happy too~content aussi|then we rest~ensuite nous nous reposons",
    "But signale que la deuxième idée change ce qu’on pouvait attendre de la première."],
  [2,"reason","Donner une raison","Giving a reason",
    "because it is dark~parce qu’il fait sombre|because we are late~parce que nous sommes en retard|because of the snow~à cause de la neige|thanks to your help~grâce à ton aide|because I am tired~parce que je suis fatigué",
    "after dark~après la tombée de la nuit|until we arrive~jusqu’à notre arrivée|before the snow~avant la neige|to help Max~pour aider Max|but I am tired~mais je suis fatigué",
    "Because introduit une proposition. Because of et thanks to introduisent un nom ou un groupe nominal."],
  [2,"result","Dire ce qui en résulte","Saying what happens as a result",
    "I fell, so I cried~je suis tombé, alors j’ai pleuré|it rained, so we left~il pleuvait, alors nous sommes partis|no bus, so we walked~il n’y avait pas de bus, alors nous avons marché|it is late, so we go home~il est tard, alors on rentre|I was ill, so I stayed in~j’étais malade, alors je suis resté chez moi",
    "I cried because I fell~j’ai pleuré parce que je suis tombé|we left before lunch~nous sommes partis avant le déjeuner|we walked to keep warm~nous avons marché pour nous réchauffer|I was ill but I went out~j’étais malade mais je suis sorti|we left after lunch~nous sommes partis après le déjeuner",
    "Dans ces énoncés, so annonce ce qui s’est passé à cause de la situation précédente."],
  [2,"time","Situer une action dans le temps","Saying when something happens",
    "before lunch~avant le déjeuner|after the game~après le match|when school starts~quand l’école commence|until six o’clock~jusqu’à six heures|during the film~pendant le film",
    "because of the rain~à cause de la pluie|to win the game~pour gagner le match|but not at home~mais pas à la maison|thanks to my sister~grâce à ma sœur|for example, tennis~par exemple, le tennis",
    "Demande-toi quand se passe l’action. Before et after placent un repère, until indique une limite."],
  [2,"example","Donner un exemple","Giving an example",
    "for example, a pear~par exemple, une poire|fruit like apples~des fruits comme les pommes|sports such as tennis~des sports tels que le tennis|for instance, a bike~par exemple, un vélo|pets like cats~des animaux de compagnie comme les chats",
    "a pear or a peach?~une poire ou une pêche ?|before the game~avant le match|apples and bread~des pommes et du pain|because I like tennis~parce que j’aime le tennis|to buy a bike~pour acheter un vélo",
    "Ici, like et such as relient une catégorie à un de ses exemples."],
  [3,"purpose","Exprimer le but d’une action","Giving the purpose of an action",
    "to catch the bus~pour prendre le bus|in order to help~afin d’aider|to save time~pour gagner du temps|so we can see~pour que nous puissions voir|to keep the room warm~pour garder la pièce au chaud",
    "because we missed the bus~parce que nous avons raté le bus|although I helped~bien que j’aie aidé|after a long time~après un long moment|because I saw it~parce que je l’ai vu|while the room is warm~pendant que la pièce est chaude",
    "Le but répond à la question « dans quelle intention ? ». To précède un verbe, so … can introduit ce que l’action rend possible."],
  [3,"condition","Poser une condition","Setting a condition",
    "if you agree~si tu es d’accord|only if it fits~seulement si c’est à la bonne taille|if the gate is open~si le portail est ouvert|unless it rains~sauf s’il pleut|if we have time~si nous avons le temps",
    "when you agreed yesterday~quand tu as donné ton accord hier|because it fits~parce que c’est à la bonne taille|after the gate opens~après l’ouverture du portail|although it rained~bien qu’il ait plu|until six o’clock~jusqu’à six heures",
    "If pose une condition. Unless introduit le cas qui empêcherait l’action."],
  [3,"contrast","Montrer un contraste","Showing a contrast",
    "warm here but cold there~il fait chaud ici mais froid là-bas|unlike my brother~contrairement à mon frère|cheap but useful~bon marché mais utile|I run, but she walks~je cours, mais elle marche|noisy yet friendly~bruyant mais sympathique",
    "both warm and dry~à la fois chaud et sec|like my brother~comme mon frère|cheap and cheerful~bon marché et agréable|I run because I enjoy it~je cours parce que j’aime ça|for example, my sister~par exemple, ma sœur",
    "But et yet mettent deux idées en contraste. Unlike introduit ce qui diffère."],
  [3,"addition","Ajouter un autre argument","Adding another point",
    "the price as well~le prix aussi|also, it is close~de plus, c’est tout près|another reason is time~une autre raison, c’est le temps|and it is free too~et c’est gratuit aussi|both safe and cheap~à la fois sûr et bon marché",
    "unlike the price~contrairement au prix|although it is close~bien que ce soit tout près|because we have time~parce que nous avons le temps|only if it is free~seulement si c’est gratuit|either safe or cheap~soit sûr, soit bon marché",
    "As well et too ajoutent un élément. Both … and réunit deux arguments."],
  [4,"comparison","Opposer deux éléments comparés","Contrasting two things",
    "whereas mine is new~alors que le mien est neuf|unlike the first plan~contrairement au premier projet|cheap here, dear there~bon marché ici, cher là-bas|hers is big, mine is small~le sien est grand, le mien est petit|in contrast to last year~contrairement à l’an dernier",
    "like the first plan~comme le premier projet|both plans cost the same~les deux projets coûtent la même chose|as cheap as yours~aussi bon marché que le tien|because mine is new~parce que le mien est neuf|up to last year~jusqu’à l’an dernier",
    "Cherche deux éléments entre lesquels le locuteur fait ressortir une différence."],
  [4,"simultaneous","Montrer que deux actions ont lieu en même temps","Showing things happening at the same time",
    "while we were waiting~pendant que nous attendions|at the same time~en même temps|as I was speaking~pendant que je parlais|meanwhile, Jo was reading~pendant ce temps, Jo lisait|while the soup cooks~pendant que la soupe cuit",
    "once we had finished~une fois que nous avions terminé|before I started speaking~avant que je commence à parler|after Jo had read it~après que Jo l’avait lu|until the soup is ready~jusqu’à ce que la soupe soit prête|as a result, we waited~par conséquent, nous avons attendu",
    "While peut opposer deux idées. Ici, il situe deux actions pendant le même intervalle."],
  [4,"consequence","Introduire une conséquence","Introducing a consequence",
    "as a result, we lost~par conséquent, nous avons perdu|therefore we waited~nous avons donc attendu|that is why I left~c’est pourquoi je suis parti|so the road was closed~la route a donc été fermée|for this reason, we stopped~pour cette raison, nous nous sommes arrêtés",
    "although we lost~bien que nous ayons perdu|while we waited~pendant que nous attendions|before I left~avant mon départ|because the road was closed~parce que la route était fermée|in order to stop~afin de s’arrêter",
    "As a result et therefore placent la conséquence après la raison."],
  [4,"illustration","Introduire un exemple concret","Introducing a concrete example",
    "take Paris, for example~prends Paris, par exemple|such as solar power~comme l’énergie solaire|one example is cycling~le vélo en est un exemple|for instance, the ferry~par exemple, le ferry|places like our library~des lieux comme notre bibliothèque",
    "apart from Paris~à l’exception de Paris|unlike solar power~contrairement à l’énergie solaire|instead of cycling~au lieu de faire du vélo|owing to the strike~en raison de la grève|until the library closes~jusqu’à la fermeture de la bibliothèque",
    "Take … for example invite à regarder un cas précis. Such as introduit un exemple de la catégorie."],
  [5,"condition","Formuler une condition ou une réserve","Giving a condition",
    "provided you sign~à condition que tu signes|as long as it is safe~à condition que ce soit sûr|unless the rules change~sauf si les règles changent|only if both sides agree~seulement si les deux parties sont d’accord|on condition that we share~à condition de partager entre nous",
    "even though you signed~même si tu as effectivement signé|because it is safe~parce que c’est sûr|as the rules have changed~puisque les règles ont changé|after both sides agreed~après l’accord des deux parties|so that we can share~pour que nous puissions partager",
    "As long as exprime ici une condition. Unless présente la condition qui ferait exception."],
  [5,"concession","Admettre un fait qui contrarie l’attente","Conceding an unexpected fact",
    "despite the high cost~malgré le coût élevé|although it was risky~même si c’était risqué|in spite of the delay~malgré le retard|even though she objected~bien qu’elle se soit opposée|it rained, yet we stayed~il pleuvait, et pourtant nous sommes restés",
    "because of the high cost~à cause du coût élevé|since it was risky~puisque c’était risqué|owing to the delay~en raison du retard|as soon as she objected~dès qu’elle s’est opposée|it rained, so we stayed in~il pleuvait, donc nous sommes restés chez nous",
    "Despite et in spite of précèdent un nom. Although et even though précèdent une proposition."],
  [5,"cause","Invoquer une cause","Citing a cause",
    "owing to heavy traffic~en raison des embouteillages|due to a wiring fault~à cause d’un défaut de câblage|since the shop is shut~puisque le magasin est fermé|because demand fell~parce que la demande a baissé|as no seats were left~puisqu’il ne restait aucune place",
    "in spite of heavy traffic~malgré les embouteillages|after the fault was fixed~après la réparation de la panne|since last May~depuis mai dernier|until demand fell~jusqu’à la baisse de la demande|so there were no seats left~il ne restait donc aucune place",
    "Since peut expliquer une décision ou marquer un point de départ dans le temps. Lis la suite avant de tirer."],
  [5,"rephrase","Redire une idée plus clairement","Restating an idea more clearly",
    "in other words~autrement dit|to put it simply~pour le dire simplement|that is to say~c’est-à-dire|what I mean is~ce que je veux dire, c’est|to put it another way~pour le dire autrement",
    "on the other hand~d’un autre côté|for that reason~pour cette raison|take this example~prenons cet exemple|even so~malgré cela|in the meantime~entre-temps",
    "Ces expressions annoncent une nouvelle formulation de la même idée."],
  [6,"alternative","Présenter une solution de remplacement","Presenting an alternative",
    "alternatively, walk~sinon, allez-y à pied|instead of cancelling~au lieu d’annuler|another option is to wait~une autre possibilité est d’attendre|rather than take a taxi~plutôt que de prendre un taxi|failing that, call us~à défaut, appelez-nous",
    "besides walking~en plus de la marche|in spite of cancelling~malgré l’annulation|provided you wait~à condition que vous attendiez|as well as taking a taxi~en plus de prendre un taxi|as a result, call us~par conséquent, appelez-nous",
    "Alternatively et instead of présentent un autre choix. Failing that propose une solution de repli."],
  [6,"similarity","Établir un parallèle","Drawing a parallel",
    "similarly, costs rose~de même, les coûts ont augmenté|in much the same way~à peu près de la même manière|likewise, both teams voted~de même, les deux équipes ont voté|as with the first trial~comme pour le premier essai|by analogy with a map~par analogie avec une carte",
    "by contrast, costs rose~en revanche, les coûts ont augmenté|in a very different way~d’une manière très différente|otherwise, both teams lose~dans le cas contraire, les deux équipes perdent|unlike the first trial~contrairement au premier essai|by means of a map~au moyen d’une carte",
    "Likewise et similarly rapprochent deux observations. By analogy with explicite le rapprochement."],
  [6,"prevention","Exprimer le but d’éviter quelque chose","Expressing a preventive purpose",
    "so as not to disturb~afin de ne pas déranger|to avoid a false alarm~pour éviter une fausse alerte|in order not to wake her~afin de ne pas la réveiller|to prevent a second loss~pour empêcher une seconde perte|so that no one gets hurt~pour que personne ne soit blessé",
    "since no one was hurt~puisque personne n’a été blessé|despite a false alarm~malgré une fausse alerte|even if we wake her~même si nous la réveillons|following a second loss~à la suite d’une seconde perte|unless we disturb her~sauf si nous la dérangeons",
    "Demande-toi si la suite dit quel événement indésirable on cherche à empêcher."],
  [6,"qualification","Limiter la portée d’une affirmation","Limiting the scope of a claim",
    "at least in this sample~du moins dans cet échantillon|to some extent~dans une certaine mesure|in most cases~dans la plupart des cas|as far as costs go~pour ce qui est des coûts|within these limits~dans ces limites",
    "in every single case~dans absolument tous les cas|without any exception~sans aucune exception|beyond all doubt~au-delà de tout doute|namely, the first sample~à savoir le premier échantillon|for that very reason~pour cette raison précise",
    "Ces expressions restreignent le domaine, le degré ou le nombre de cas auxquels une affirmation s’applique."],
  [7,"concession","Concéder un point dans une argumentation","Conceding a point in an argument",
    "admittedly, costs rose~certes, les coûts ont augmenté|granted, the sample is small~certes, l’échantillon est petit|be that as it may~quoi qu’il en soit|while that may be true~même si c’est peut-être vrai|albeit at a higher cost~quoique à un coût supérieur",
    "consequently, costs rose~par conséquent, les coûts ont augmenté|given the small sample~étant donné le petit échantillon|in sum, the gains lasted~en somme, les gains ont duré|only insofar as that is true~seulement dans la mesure où c’est vrai|hence the higher cost~d’où le coût plus élevé",
    "Granted et admittedly reconnaissent un point avant de reprendre l’argument. Albeit introduit une concession brève."],
  [7,"exception","Exclure un cas d’une règle","Making an exception to a rule",
    "unless otherwise stated~sauf indication contraire|save for one clause~à l’exception d’une clause|barring a late appeal~sauf recours tardif|with the exception of minors~à l’exception des mineurs|apart from this one case~hormis ce seul cas",
    "including this clause~y compris cette clause|irrespective of any appeal~indépendamment de tout recours|precisely because of the delay~précisément à cause du retard|even in this particular case~même dans ce cas précis|especially for minors~surtout pour les mineurs",
    "Save for et barring soustraient un cas à la règle. Ici, apart from veut dire « à l’exception de »."],
  [7,"inference","Tirer une conclusion des indices","Drawing an inference from evidence",
    "it follows that~il s’ensuit que|we may therefore infer~nous pouvons donc en déduire|this points to a shortage~cela laisse penser à une pénurie|on that basis, we infer~sur cette base, nous déduisons|hence the likely link~d’où le lien probable",
    "for the sake of argument~pour les besoins du raisonnement|suppose instead that~supposons au contraire que|in order to test the link~afin de tester le lien|as an illustration~à titre d’illustration|except in a shortage~sauf en cas de pénurie",
    "Les expressions vont des éléments observés à une conclusion. La conclusion peut rester probable."],
  [7,"correction","Rectifier ou affiner un propos","Correcting or refining a statement",
    "or, more precisely~ou, plus précisément|or rather, a slight fall~ou plutôt, une légère baisse|to be more exact~pour être plus exact|I should say a delay~je devrais dire un retard|more accurately, a pause~plus exactement, une pause",
    "more importantly, a delay~plus important encore, un retard|what is more, costs fell~de plus, les coûts ont baissé|in consequence, a pause~en conséquence, une pause|for instance, a delay~par exemple, un retard|by contrast, a slight rise~en revanche, une légère hausse",
    "Le locuteur revient sur les mots employés pour les remplacer par une formulation plus exacte."],
];

function makeGroup(kind: "family" | "connector", [level,id,titleFr,titleEn,members,outsiders,tip]: GroupSpec): FamilyGroup {
  return {
    id: level + "-" + kind + "-" + id, level, kind, titleFr, titleEn,
    members: readWords(members, level), outsiders: readWords(outsiders, level), tip,
  };
}

export const familyCatalog: FamilyGroup[] = [
  ...themes.map(makeTheme),
  ...families.map(spec => makeGroup("family", spec)),
  ...connectors.map(spec => makeGroup("connector", spec)),
];
