import { grammarHintForCourse, openingGrammar, splitGrammarCue } from "./grammar-hints.mjs";

// The course catalogue has five broad stages. Assign by the language needed
// for this particular task; the advanced tracks extend the same lessons.
const coursesByTier = [
  [],
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  [11, 12, 14, 15, 16, 17, 18, 19, 20],
  [13, 21, 22, 23, 25, 26, 27, 28, 29, 30],
  [24, 31, 32, 33, 37, 38, 39, 40, 49],
  [34, 35, 41, 42, 47, 48, 50],
  [36, 44, 46],
  [43, 45],
];
const courseTier = new Map(coursesByTier.flatMap((courses, tier) => courses.map(course => [course, tier])));

// Four open-response exercises in each course become three-way choices. The
// wrong forms are chosen for that sentence. The other accepted translations,
// contractions and spellings in the original exercise are never wrong signs.
const gapAlternatives = {
  1: [["are", "has"], ["is", "have"], ["have got", "is"], ["have", "is"]],
  2: [["are sitting", "sitting"], ["are sleeping", "sleeping"], ["is watching", "watching"], ["not doing", "don't doing"]],
  3: [["work", "working"], ["don't like", "doesn't likes"], ["Does", "Is"], ["study", "studying"]],
  4: [["are raining", "raining"], ["play", "playing"], ["want", "wanting"], ["are working", "working"]],
  5: [["Do", "Is"], ["is", "am"], ["Is", "Do"], ["do", "is"]],
  6: [["isn't", "don't"], ["don't drink", "doesn't drinks"], ["Doesn't", "Aren't"], ["don't", "isn't"]],
  7: [["He", "Him"], ["dogs", "dog"], ["their", "them"], ["we", "us"]],
  8: [["There are", "Is there"], ["There is", "There am"], ["There are", "They're"], ["There are", "They are"]],
  9: [["a", "an"], ["an", "many"], ["a", "an"], ["much", "a"]],
  10: [["a", "many"], ["an", "some"], ["an", "many"], ["an", "many"]],
  11: [["gets", "getting"], ["didn't watched", "don't watched"], ["Does", "Are"], ["was", "are"]],
  12: [["was", "did"], ["were listening", "was listen"], ["Were", "Did"], ["was swimming", "were swim"]],
  13: [["use to", "used for"], ["didn't using to", "wasn't use to"], ["were", "are"], ["use to", "using to"]],
  14: [["is", "am"], ["don't", "isn't"], ["is", "am"], ["were", "did"]],
  15: [["can", "able to"], ["can't", "wasn't can"], ["was", "did"], ["am able to", "can"]],
  16: [["has to", "have to"], ["mustn't to", "don't must"], ["doesn't have to", "don't has to"], ["have to", "has"]],
  17: [["ought", "should to"], ["shouldn't to", "don't should"], ["had better to", "better had to"], ["should have ate", "should eaten"]],
  18: [["fastest", "more fast"], ["worse", "badly"], ["sunniest", "sunny"], ["the more popular", "the popularest"]],
  19: [["many", "a"], ["much", "a"], ["many", "a lot"], ["many", "a lot of"]],
  20: [["although", "because of"], ["Despite", "Because of"], ["despite", "because of"], ["during", "because of"]],
  21: [["buy", "buying"], ["drop", "dropping"], ["tidy", "tidying"], ["yet", "ago"]],
  22: [["drove", "driving"], ["ate", "eating"], ["went", "being"], ["gone", "going"]],
  23: [["since", "ago"], ["for", "ago"], ["since", "for"], ["am knowing", "know"]],
  24: [["run", "ran"], ["have", "is"], ["being", "be"], ["drank", "drinking"]],
  25: [["has", "do"], ["being", "be"], ["having", "have"], ["have", "does"]],
  26: [["gone", "have gone"], ["don't seen", "haven't saw"], ["loses", "has lost"], ["has", "do"]],
  27: [["Does", "Is"], ["is", "am"], ["won't to", "don't will"], ["are", "does"]],
  28: [["is going to", "are going"], ["won't to", "don't will"], ["going to", "are going to"], ["is", "do"]],
  29: [["Might", "May to"], ["maybe not", "might not to"], ["maybe", "may being"], ["may to", "are may"]],
  30: [["for", "of"], ["much", "a"], ["too much", "enough"], ["enough strong", "strong too"]],
  31: [["drinks", "drinking"], ["will misses", "missed will"], ["won't going", "don't will go"], ["say", "saying"]],
  32: [["know", "knowing"], ["would bought", "will buying"], ["are", "will be"], ["wouldn't took", "didn't would take"]],
  33: [["was sold", "are sell"], ["is thrown", "are threw"], ["were cancelled", "was cancel"], ["was", "did"]],
  34: [["are being recorded", "is been recorded"], ["has been sold", "have been sell"], ["hasn't been published", "haven't been publish"], ["are being built", "is been built"]],
  35: [["can't", "doesn't could"], ["were", "is"], ["said", "spoke"], ["works", "is working"]],
  36: [["that", "who"], ["were", "am"], ["wants", "wanting"], ["told", "said"]],
  37: [["which", "whose"], ["who", "where"], ["which", "whose"], ["who", "where"]],
  38: [["on", "by"], ["where", "why"], ["which", "where"], ["whose", "what"]],
  39: [["do", "to do"], ["help", "to help"], ["bite", "bites"], ["study", "to study"]],
  40: [["spend", "to spending"], ["tidy", "to tidying"], ["not use", "to not using"], ["drink", "to drinking"]],
  41: [["have listened", "would listen"], ["have get", "had got"], ["haven't stayed", "wouldn't stayed"], ["has had", "would had"]],
  42: [["will speak", "speaking"], ["haven't posted", "wouldn't posted"], ["would to", "will to"], ["will be", "is being"]],
  43: [["will have travel", "will be travelled"], ["will be have", "will having"], ["won't have finish", "won't been finished"], ["will be lie", "will lying"]],
  44: [["has already escaped", "had already escape"], ["has grown", "had grew"], ["have known", "had knew"], ["haven't read", "didn't reading"]],
  45: [["must have kick", "must had kicked"], ["can't have saw", "can't had seen"], ["might have leave", "might had left"], ["may have took", "may had taken"]],
  46: [["fix", "to fix"], ["took", "to take"], ["has", "having"], ["to learn", "learned"]],
  47: [["although", "even though"], ["despite", "in spite of"], ["not have", "not to have"], ["to", "for"]],
  48: [["move", "to move"], ["watch", "to watch"], ["speak", "to speak"], ["be", "to be"]],
  49: [["over", "into"], ["along", "off"], ["they", "them"], ["give it", "giving up"]],
  50: [["runs", "running"], ["turning off", "to turn off"], ["into", "from"], ["handle", "manage"]],
};

// A few course questions give the missing tense/verb in brackets. A runner
// chooses between forms instead. Keep the intended meaning where it matters.
const gapOverrides = {
  "2.x10": { prompt: "I ___ my homework now. I'm playing a game!" },
  "8.x7": { prompt: "Look at my school. ___ a big tree by the gate." },
  "9.x9": { cue: "Tu demandes si la personne a un animal." },
  "10.x7": { cue: "Il s’agit d’un œuf quelconque." },
  "10.x8": { cue: "Vous êtes devant la porte déjà ouverte." },
  "10.x10": { cue: "Tu présentes son animal pour la première fois." },
  "13.x8": { cue: "Avant, il n’aimait pas l’école." },
  "14.x8": { cue: "La personne annonce qu’elle va se coucher tôt." },
  "16.x9": { cue: "Aujourd’hui, aller à l’école est facultatif." },
  "17.x10": { tier: 5, cue: "Tu regrettes de n’avoir rien mangé." },
  "18.x10": { prompt: "Fans voted football ___ sport in their school." },
  "19.x9": { cue: "Elle en boit beaucoup." },
  "20.x7": { cue: "Introduis la conséquence." },
  "20.x8": { tier: 5, cue: "Le soleil aurait pu nous inciter à sortir." },
  "20.x9": { tier: 4, cue: "Prends la veste par précaution." },
  "21.x10": { cue: "Tu en as déjà acheté." },
  "22.x9": { prompt: "Welcome back! Have you ___ to the pool? Your hair is wet." },
  "24.x9": { prompt: "We have ___ waiting for this bus for twenty minutes!" },
  "26.x8": { cue: "Votre dernière rencontre remonte à cet été." },
  "27.x9": { cue: "La personne promet d’arriver à l’heure." },
  "28.x8": { cue: "Prédis que les voitures se conduiront toutes seules." },
  "29.x8": { cue: "Tu n’es pas sûr qu’il fera chaud." },
  "29.x10": { cue: "Donne la permission de partir." },
  "30.x9": { cue: "Le prix dépasse ton budget." },
  "31.x9": { cue: "La pluie ferait annuler la sortie." },
  "32.x10": { cue: "Imagine pouvoir te passer du bus." },
  "33.x7": { prompt: "All the tickets ___ within an hour last Saturday." },
  "35.x8": { prompt: "When I rang yesterday, Yanis said he ___ busy just then." },
  "35.x10": { prompt: "Sara told me she ___ in a café then. She has since left." },
  "36.x7": { prompt: "A tourist asked ___ the museum was open on Mondays.", cue: "La réponse attendue était oui ou non." },
  "36.x8": { prompt: "My sister asked me yesterday why I ___ crying then." },
  "36.x10": { prompt: "My brother ___ me if he could borrow my charger." },
  "37.x8": { prompt: "This is the jacket ___ I bought in London." },
  "38.x7": { prompt: "The flat we live ___ is too small for five people." },
  "38.x10": { prompt: "The friends I went on holiday ___ are coming to my party." },
  "43.x7": { cue: "Tu fais le bilan des voyages déjà achevés à cet âge." },
  "45.x7": { prompt: "A ball lies among the broken glass. Someone ___ it in.", cue: "Déduis la cause de la vitre cassée." },
  "45.x9": { prompt: "My keys are gone. I ___ them on the bus, but I'm not sure." },
  "45.x10": { cue: "Propose une explication possible." },
  "49.x7": { cue: "Demande à quelqu’un de prendre soin du chat." },
  "49.x8": { cue: "La journée de Mia commence." },
  "49.x10": { cue: "Encourage la personne à persévérer." },
  "50.x8": { cue: "Demande d’éteindre la lumière." },
  "50.x9": { cue: "Ta mère vient te chercher." },
};

// Already multiple-choice in the course. Only take items whose short English
// sentence and three signs preserve the distinction from the classroom task.
const mcqIds = {
  1: [2, 5], 2: [2], 3: [2, 6], 4: [1, 2, 3], 5: [3, 4, 6],
  6: [6], 7: [3, 4, 5, 6], 8: [2, 3, 6], 9: [1, 2, 5], 10: [1, 3, 4, 6],
  11: [1, 2, 4], 12: [1, 2, 5], 13: [1, 2, 4, 6], 14: [1, 4, 5], 15: [3, 4, 5],
  16: [1, 2, 4, 5], 17: [1, 3], 18: [1, 2, 4, 5], 19: [1, 2, 4, 5], 20: [1, 2, 3, 4, 5, 6],
  21: [1, 3, 4, 5], 22: [2, 3, 5], 23: [1, 3, 4], 24: [1, 5, 6], 25: [2, 4],
  26: [1, 3, 4], 27: [2, 4, 6], 28: [], 29: [2, 3, 5], 30: [3, 4],
  31: [1, 3], 32: [1, 3, 4], 33: [1, 2, 4], 34: [1, 2, 4, 6], 35: [1],
  36: [3, 6], 37: [1, 2, 4, 6], 38: [], 39: [1, 2, 5], 40: [1, 3, 5],
  41: [1, 5], 42: [2, 3], 43: [1, 4, 6], 44: [2, 4, 6], 45: [3, 6],
  46: [3, 4, 5], 47: [1, 2, 6], 48: [1, 2, 4, 6], 49: [2, 3, 5, 6], 50: [2, 4, 5, 6],
};
const mcqCues = {
  "4.x2": "C’est son habitude toute l’année.",
  "7.x5": "Il s’agit de la batterie du téléphone.",
  "7.x6": "Tes frères cherchent leurs propres chaussures.",
  "8.x2": "Tu annonces ce que tu vois sur la table.",
  "9.x2": "Il ne reste plus de lait.",
  "9.x5": "Le tiroir est vide.",
  "10.x1": "Tu présentes sa profession pour la première fois.",
  "13.x2": "C’était un seul voyage.",
  "15.x5": "On raconte comment il y est arrivé cette fois-là.",
  "16.x1": "C’est une obligation scolaire.",
  "17.x1": "Tu donnes un conseil à un ami.",
  "17.x3": "Tu demandes un conseil.",
  "19.x2": "La personne parle de la quantité de travail.",
  "20.x1": "Donne la cause.",
  "20.x2": "Introduis la conséquence.",
  "20.x4": "Les deux amis ont des goûts différents.",
  "20.x5": "Finir ses devoirs est une condition pour pouvoir sortir.",
  "20.x6": "Appelle dès ton arrivée.",
  "21.x1": "Annonce que le travail est désormais terminé.",
  "22.x5": "Tu as bien vu cette vidéo.",
  "25.x4": "Tu es encore à l’arrêt. L’attente a commencé plus tôt.",
  "26.x3": "Demande quand l’achat a eu lieu.",
  "27.x4": "Donne ton avis sur sa réaction future.",
  "29.x5": "Il est possible qu’elle soit absente.",
  "31.x3": "Le mensonge lui fera perdre confiance.",
  "32.x4": "Tu imagines vivre loin de tes amis.",
  "33.x1": "Parle de la création passée de cette chanson.",
  "33.x4": "La marque décrit sa production actuelle.",
  "36.x6": "Elle voulait savoir si tu avais faim.",
  "41.x5": "La pluie nous a obligés à annuler.",
  "42.x2": "Tu regrettes d’avoir manqué sa fête.",
  "43.x1": "L’épreuve commencera à 9 h 30 et finira à 10 h 30.",
  "43.x6": "Les devoirs seront terminés avant ton appel.",
  "44.x6": "Raconte les révisions terminées avant l’examen.",
  "45.x6": "Tu reproches à la personne de ne pas t’avoir prévenu.",
  "48.x6": "Elle a la capacité de courir cette distance.",
  "50.x6": "Tu recommandes la série à une personne qui ne la connaît pas.",
};
const mcqAlternatives = {
  "7.x6": ["theirs", "there"],
  "15.x5": ["can", "is able to"],
  "25.x4": ["you have been waiting", "do you wait"],
  "30.x4": ["too many", "enough"],
  "50.x4": ["fill in it", "it fill in"],
};
const mcqExplanations = {
  "15.x5": "On raconte une réussite précise et achevée. Was able to souligne qu’Hugo a réussi à terminer ce test.",
  "25.x4": "L’attente se prolonge au moment où l’on pose la question. Avec how long, le present perfect continu mesure le temps déjà écoulé.",
};

// Simplify incidental vocabulary and clause structure in the first track.
// Original prompts remain available to players returning to their notebook.
const easyEnglish = {
  "Perhaps I ___ on the wrong team.": "I ___ on the red team with Sam.",
  "The last runner ___ coming into view.": "Look! The last runner ___ coming.",
  "Why ___ you whispering?": "Why ___ you running?",
  "Lena is ___ her address on the parcel.": "Lena is ___ her name on the bag.",
  "Are they ___ the next verse together?": "Are they ___ a song together?",
  "We are ___ in the slow lane today.": "We are ___ in the pool today.",
  "I ___ to choir practice every Wednesday.": "I ___ to music club on Wednesdays.",
  "Who usually ___ from the balcony?": "Who usually ___ TV after school?",
  "Our bakery ___ fresh rolls every morning.": "My dad ___ bread every morning.",
  "Please give me a minute. I ___ the directions now.": "One minute! I ___ your note now.",
  "They asked ___ to hold the rope.": "They want ___ to hold the bag.",
  "We invited ___ to our picnic.": "We see ___ in the park.",
  "The twins forgot ___ lunch.": "The twins eat ___ lunch at school.",
  "I know the birds are hungry because ___ keep calling.": "The birds are hungry. Look! ___ want some food.",
  "Tell ___ about the new timetable.": "Give ___ the red ball, please.",
  "There ___ no windows in the cellar.": "There ___ no windows in this room.",
  "___ there a first-aid kit in the gym?": "___ there a ball in the gym?",
  "___ there a footpath to the lake?": "___ there a bus to the lake?",
  "She has packed ___ apples for everyone.": "She has ___ apples for her friends.",
  "He bought ___ postcard after lunch.": "Here is ___ postcard for you.",
  "I found ___ old photos in the attic.": "I have ___ old photos in my book.",
  "I haven't seen ___ dolphins today.": "I can't see ___ fish in the lake.",
  "I've added ___ rice to the stew.": "There is ___ rice in my bowl.",
  "Rita brought ___ extra blanket.": "Rita has ___ orange bag.",
  "I bought ___ postcard of the harbour.": "I want ___ postcard of the town.",
  "Unlike most animals, ___ birds have feathers.": "In general, ___ birds have wings.",
  "It was ___ honour to meet her.": "My brother has ___ old bike.",
  "We heard ___ noise outside.": "I can hear ___ dog outside.",
  "She found ___ empty box.": "She has ___ empty box.",
  "We missed the first train. When does ___ next one leave?": "Here is my first photo. Look at ___ next one.",
};

const firstChoiceCues = {
  "I can't see ___ fish in the lake.": "Il n’y a aucun poisson en vue.",
  "We haven't got ___ clean towels.": "Il ne reste aucune serviette propre.",
  "There aren't ___ batteries in that drawer.": "Le tiroir ne contient aucune pile.",
  "They don't have ___ paper left.": "Il ne leur reste plus de papier.",
};

function withoutVerbNote(text) {
  return text.replace(/\s*\([^()]*\)/g, "").replace(/\s+([.,!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
}

function originalTier(course, sentence) {
  if (course === 19 && /\[(?:fewer|less)\]/i.test(sentence)) return 3;
  return courseTier.get(course);
}

function classroomTier(course, id) {
  if (course === 20 && ["x3", "x4", "x5", "x6"].includes(id)) return 4;
  if (course === 34 && id === "x6") return 4;
  if (course === 42 && id === "x3") return 4;
  return courseTier.get(course);
}

const openingCourse = { 1: [1, 1], 2: [11, 18], 3: [23, 23], 4: [31, 33], 5: [42, 47], 6: [44, 36], 7: [45, 43] };

export function collectCourseGrammar(grammarDrills, readExercises) {
  const exercises = [];
  const seenPrompts = new Set();
  function add(tier, course, prompt, correct, alternatives, hint, detail = {}) {
    const key = prompt.replace(/[’‘]/g, "'").trim().toLowerCase();
    if (seenPrompts.has(key)) return;
    const answers = [correct, ...alternatives].map(item => item.toLowerCase().trim());
    if (!tier || !course || !prompt.includes("___") || prompt.split("___").length !== 2 ||
        alternatives.length !== 2 || new Set(answers).size !== 3 || !hint) {
      throw new Error("Invalid Word Run grammar exercise: " + prompt);
    }
    seenPrompts.add(key);
    exercises.push([tier, ["grammar", prompt, hint, correct, "", alternatives.map(en => [en, ""]), { course, ...detail }]]);
  }

  for (const [course, options, sentences] of grammarDrills) {
    if (course === 38) continue; // These ask for a metalinguistic label in French.
    for (const sentence of sentences) {
      const match = sentence.match(/\[([^\]]+)\]/);
      if (!match) continue;
      const original = sentence.replace(match[0], "___");
      const { english, cue } = splitGrammarCue(original);
      const prompt = easyEnglish[english] || english;
      if (prompt.length > 78) continue;
      const alternatives = options.filter(en => en.toLowerCase() !== match[1].toLowerCase()).slice(0, 2);
      const detail = {};
      if (cue || firstChoiceCues[prompt]) detail.cue = firstChoiceCues[prompt] || cue;
      if (original !== prompt) detail.original = original;
      add(originalTier(course, sentence), course, prompt, match[1], alternatives, grammarHintForCourse(course, sentence), detail);
    }
  }

  const examplesPerTier = new Map();
  for (const [tier, prompt, answer, alternatives, example, hint, translation] of openingGrammar) {
    const n = examplesPerTier.get(tier) ?? 0;
    add(tier, openingCourse[tier][n], prompt, answer, alternatives, hint, { example, translation });
    examplesPerTier.set(tier, n + 1);
  }
  for (const course of courseTier.keys()) {
    const items = readExercises(course);
    for (const item of items) {
      const i = Number(item.id.slice(1));
      const key = course + "." + item.id;
      const detail = { exercise: item.id };
      if (item.type === "gap") {
        const { prompt, cue, tier } = gapOverrides[key] || {};
        if (cue) detail.cue = cue;
        const wrong = gapAlternatives[course][i - 7];
        if (!wrong || wrong.some(en => item.answers.some(valid => valid.toLowerCase() === en.toLowerCase()))) {
          throw new Error("Check accepted answers for " + key);
        }
        add(tier || classroomTier(course, item.id), course, prompt || withoutVerbNote(item.prompt), item.answers[0], wrong, item.explanation, detail);
      } else if (item.type === "mcq" && mcqIds[course].includes(i)) {
        const prompt = withoutVerbNote(item.question.replace(/^Complète\s*:\s*/, ""));
        if (mcqCues[key]) detail.cue = mcqCues[key];
        const answer = item.options[item.correctAnswer];
        const wrong = mcqAlternatives[key] || item.options.filter((_, index) => index !== item.correctAnswer).slice(0, 2);
        add(classroomTier(course, item.id), course, prompt, answer, wrong, mcqExplanations[key] || item.explanation, detail);
      }
    }
  }
  for (const [tier, course, hint, a, b, lines] of trackSentences) {
    for (const [index, line] of lines.entries()) {
      const [text, firstWrong, secondWrong] = Array.isArray(line) ? line : [line, a, b];
      const [sentence, cue] = text.split(" | ");
      const match = sentence.match(/\[([^\]]+)\]/);
      if (!match) throw new Error("Missing grammar answer: " + sentence);
      const detail = cue ? { cue } : {};
      if (index === 0) {
        const nextText = Array.isArray(lines[1]) ? lines[1][0] : lines[1];
        detail.example = nextText.split(" | ")[0].replace(/\[([^\]]+)\]/, "$1");
      }
      add(tier, course, sentence.replace(match[0], "___"), match[1], [firstWrong, secondWrong], hint, detail);
    }
  }
  return exercises;
}

// Each line is a separate, authored situation. The bracketed part is the
// target; the optional French cue fixes a meaning before the player chooses.
const trackSentences = [
  [1, 1, "Avec I, on emploie am pour donner son âge, son identité ou son état.", "is", "are", [
    "I [am] eleven today.", "I [am] new at this school.", "I [am] cold. Where is my coat?",
    "I [am] ready for the game.", "Hello! I [am] Ben's sister.", "I [am] happy to see you.",
  ]],
  [1, 1, "Un animal, un objet ou une seule personne se reprend par it, he ou she. On emploie has got.", "have", "is", [
    "My rabbit [has] got long ears.", "My sister [has] got a red bike.", "This dog [has] got brown eyes.",
    "Our classroom [has] got two doors.", "My friend [has] got a new pet.", "The cat [has] got white feet.",
  ]],
  [1, 3, "Dans ces habitudes, le sujet est une personne. Au présent simple, le verbe porte la marque de la troisième personne.", "walk", "walking", [
    "Mia [walks] to school every day.", "My dad [walks] the dog at eight.", "Ben [walks] home after lunch.",
    "Our cat [walks] on my desk every morning.", "Leo [walks] to the park on Sundays.", "Ava [walks] to the bus stop every day.",
  ]],
  [1, 5, "Dans une question sur une habitude avec I, you, we ou they, on place do avant le sujet.", "Does", "Are", [
    "[Do] you like this song?", "[Do] your friends play football?", "[Do] they have lunch at school?",
    "[Do] we need our books today?", "[Do] both cats sleep here?", "[Do] you read in bed?",
  ]],
  [1, 7, "Devant un nom, my indique à qui appartient la chose. Mine peut remplacer tout le groupe nominal.", "mine", "me", [
    "I feed [my] cat after school.", "This is [my] little sister.", "I keep [my] pen in this bag.",
    "I wash [my] hands before lunch.", "I share [my] room with Ben.", "I can spell [my] name.",
  ]],
  [1, 8, "Après there, plusieurs personnes ou objets demandent are.", "is", "am", [
    "There [are] four pets in our class.", "There [are] six eggs in the box.", "There [are] two girls at the door.",
    "There [are] three games on this shelf.", "There [are] five apples in my bag.", "There [are] two clocks in the hall.",
  ]],
  [1, 2, "Pour décrire une action en cours, on accorde be avec le sujet pluriel et on garde le verbe en -ing.", "is", "am", [
    "Look! The boys [are] kicking the ball.", "The two birds [are] eating now.", "The girls [are] singing our song.",
    "Look! We [are] all wearing blue.", "My friends [are] sitting by the door.", "Our dogs [are] playing in the park.",
  ]],
  [1, 10, "Un objet comptable présenté pour la première fois prend an devant un son voyelle.", "a", "many", [
    "Mia wants [an] apple for lunch.", "He has [an] egg in his bag.", "My uncle has [an] old dog.",
    "Sam needs [an] orange pencil.", "I can see [an] animal in the tree.", "She wants [an] ice cream.",
  ]],

  [2, 11, "L’action a eu lieu à un moment passé et terminé. Le prétérit de find est found.", "finds", "finding", [
    "I [found] my ticket on the bus yesterday.", "Last week we [found] a nest in our garden.", "Ben [found] the keys after lunch yesterday.",
    "Last Sunday she [found] an old picture.", "Last night the team [found] a place to sleep.", "Two days ago I [found] a coin on the path.",
  ]],
  [2, 11, "Dans une question datée au passé, did porte le temps et le verbe suivant garde sa base.", "Does", "Are", [
    "[Did] you draw the dragon yesterday?", "[Did] the class visit London last year?", "[Did] your sister win last night?",
    "[Did] they walk home last Friday?", "[Did] he call you after the match yesterday?", "[Did] the film start at eight last night?",
  ]],
  [2, 14, "Pour annoncer un projet avec going to, on accorde be. Le sujet de ces phrases désigne plusieurs personnes.", "is", "am", [
    "We [are] going to make a short film.", "My cousins [are] going to stay here.", "The players [are] going to meet at nine.",
    "Both classes [are] going to visit the castle.", "You two [are] going to draw the map.", "The girls [are] going to build a model.",
  ]],
  [2, 18, "Than introduit le deuxième élément d’une comparaison. On utilise l’adjectif au comparatif.", "small", "smallest", [
    "The baby dragon is [smaller] than its mother.", "This key is [smaller] than mine.", "Their new classroom is [smaller] than ours.",
    "That island is [smaller] than my town.", "My old bag is [smaller] than this one.", "The green tent is [smaller] than the red one.",
  ]],
  [2, 19, "Le nom qui suit est un pluriel que l’on peut compter. On demande How many.", "much", "long", [
    "How [many] wings can you see?", "How [many] tickets do we need?", "How [many] pupils missed the bus?",
    "How [many] people live on the island?", "How [many] matches did they play?", "How [many] steps lead to the tower?",
  ]],
  [2, 17, "Après should, le verbe se met à la base verbale. Pour dire « prendre », on choisit take.", "to take", "taking", [
    "It's cold. You should [take] your coat.", "We should [take] a map on this walk.", "You should [take] a break after the race.",
    "Should I [take] the bus to the castle?", "The team should [take] water on the trip.", "Should we [take] our boots to the farm?",
  ]],
  [2, 12, "Deux personnes ou plus faisaient déjà l’action au moment indiqué. Le prétérit en be + -ing commence ici par were.", "was", "did", [
    "At eight last night we [were] watching the match.", "The twins [were] reading when Mum called.", "My friends [were] swimming when it began to rain.",
    "We [were] walking home when we saw the fox.", "The girls [were] drawing when the bell rang.", "At noon yesterday they [were] cooking lunch.",
  ]],
  [2, 20, "Because introduit une proposition qui donne la raison de ce qui précède.", "because of", "despite", [
    "We stayed indoors [because] the wind was strong.", "Mia took the bus [because] her bike was broken.", "I wore boots [because] the path was wet.",
    "Tom left early [because] he felt ill.", "The team stopped [because] it was getting dark.", "I closed the door [because] the cat was outside.",
  ]],

  [3, 23, "Since situe le début de la situation à un point précis dans le temps.", "for", "ago", [
    "The hall has been empty [since] Monday.", "We have lived in this village [since] 2021.", "I have known the coach [since] last summer.",
    "The camera has been here [since] the start of term.", "It has been dark [since] six o'clock.", "They have worked together [since] January.",
  ]],
  [3, 23, "For indique toute la durée écoulée. Le groupe qui suit mesure la durée.", "since", "ago", [
    "She has played the drums [for] four years.", "They have been friends [for] a long time.", "We have had this camera [for] three weeks.",
    "The shop has been closed [for] two days.", "I have known this song [for] ten years.", "We have been on the bus [for] an hour.",
  ]],
  [3, 22, "Après have ou has, le participe passé de see est seen. On fait le bilan d’une expérience.", "saw", "see", [
    "Have you ever [seen] a play in English?", "Ben has never [seen] a fox in the wild.", "Have they [seen] our new film yet?",
    "I've [seen] that mask in an old photo.", "Has your class ever [seen] a live concert?", "We've never [seen] the castle in the snow.",
  ]],
  [3, 21, "Le sujet singulier prend has. Le participe passé qui suit annonce le résultat présent.", "have", "is", [
    "The clock [has] just stopped. What time is it?", "Our bus [has] already left. Let's walk.", "My brother [has] lost his part of the script.",
    "The actor [has] just arrived. We can start.", "A branch [has] fallen across the road.", "The last guest [has] just come in.",
  ]],
  [3, 25, "How long sert à demander une durée. La réponse précise combien de temps s’est écoulé.", "How many", "How much", [
    "[How long] have you lived here? For six months.", "[How long] has she been ill? Since Tuesday.", "[How long] have they had the boat? For a year.",
    "[How long] has the café been open? Since May.", "[How long] have you known him? For ten years.", "[How long] has she played the flute? For a year.",
  ]],
  [3, 26, "Avec did ou didn't, le verbe principal reste à la base. Le passé est déjà marqué par l’auxiliaire.", "went", "gone", [
    "Did you [go] to the concert last week?", "We didn't [go] into the empty house.", "Where did the camera crew [go] yesterday?",
    "I didn't [go] to rehearsal last night.", "Did your class [go] to the coast on Friday?", "Why did she [go] back to the station?",
  ]],
  [3, 30, "Enough se place après l’adjectif pour dire que le degré nécessaire est atteint.", "many", "too", [
    "The room isn't dark [enough] to film the scene.", "Is the shelf low [enough] for the children?", "His voice is loud [enough] for us to hear.",
    "Are these boots warm [enough] for the trip?", "The boat is wide [enough] for four people.", "The clue was clear [enough] for everyone.",
  ]],
  [3, 29, "Might exprime une possibilité et est suivi de la base verbale, sans to.", "maybe", "might to", [
    "Take a coat. It [might] get cold later.", "We [might] use a torch for the next scene.", "Ask the guide. She [might] know the answer.",
    "The footsteps [might] belong to our neighbour.", "He [might] join us if his bus arrives.", "There [might] be a note inside the box.",
  ]],

  [4, 31, "Dans l’hypothèse avec if, on emploie le présent simple pour parler d’un événement futur possible.", "will stop", "stopping", [
    "If the rain [stops], we'll film outside.", "If the lift [stops], I'll call for help.", "If the noise [stops], we'll hear the birds.",
    "If the wind [stops], we'll light the candles.", "If the bus [stops] here, we'll get on.", "If the clock [stops], how will we tell the time?",
  ]],
  [4, 32, "Pour imaginer une situation différente, la conséquence se construit avec would suivi de la base verbale.", "will have", "had", [
    "If our game were fairer, more people [would] play.", "If I had a map, I [would] mark the exit.", "If they knew the ending, they [would] tell us.",
    "If the school had a stage, we [would] put on plays.", "I [would] travel more if the tickets were cheaper.", "If she lived here, she [would] join the choir.",
  ]],
  [4, 33, "Le sujet subit l’action. Plusieurs objets à un moment passé demandent were suivi du participe passé.", "was", "are", [
    "The two final scenes [were] filmed last Sunday.", "The missing maps [were] found yesterday.", "Both poems [were] written in 1950.",
    "The prizes [were] given out last night.", "Those ruins [were] discovered in 1921.", "Our seats [were] booked three weeks ago.",
  ]],
  [4, 37, "Le pronom whose relie une personne à ce qui lui appartient. Il précède le nom.", "who", "which", [
    "The pupil [whose] phone rang turned red.", "A writer [whose] work I love is visiting.", "The actor [whose] coat was missing waited backstage.",
    "The boy [whose] bike we found lives nearby.", "Meet the artist [whose] posters cover the hall.", "The teacher [whose] class won took a photo.",
  ]],
  [4, 39, "Enjoy, avoid et finish peuvent être suivis d’une activité exprimée en -ing.", "to film", "film", [
    "I enjoy [filming] short scenes outdoors.", "They avoided [filming] people's faces.", "Have you finished [filming] the last scene?",
    "Mia enjoys [filming] birds by the river.", "The class finished [filming] before dark.", "We avoid [filming] during the lunch break.",
  ]],
  [4, 40, "Après decide, agree, hope ou offer, on construit l’infinitif avec to.", "sharing", "shared", [
    "Both teams agreed [to share] the prize.", "Ben offered [to share] his notes with me.", "They decided [to share] the rehearsal room.",
    "We hope [to share] the film with another class.", "She agreed [to share] her first draft.", "The guide offered [to share] his map.",
  ]],
  [4, 24, "Have been ou has been est suivi du verbe en -ing lorsqu’on insiste sur l’activité qui se prolonge.", "look", "looked", [
    "We've been [looking] for the camera all day.", "They've been [looking] into the old story.", "I've been [looking] for a birthday present.",
    "Has she been [looking] after the stage lights?", "He's been [looking] at old maps since noon.", "How long have you been [looking] for work?",
  ]],
  [4, 49, "Avec un phrasal verb séparable, un objet pronom se place entre le verbe et la particule.", "down it", "it to down", [
    "That music is too loud. Please turn [it down].", "The radio woke the baby. Turn [it down].", "The volume was high, so I turned [it down].",
    "The sound is too strong. Can you turn [it down]?", "Your speaker is loud. Please turn [it down].", "The heat is too high. Let's turn [it down].",
  ]],

  [5, 42, "Le fait est passé et on le regrette. Après I wish ou if only, on forme ici le past perfect avec had et le participe passé.", "have", "would", [
    "I wish I [had] saved the video before the crash.", "If only I [had] brought the invitation yesterday!", "She wishes she [had] asked before using his photo.",
    "We wish we [had] checked the votes last night.", "He wishes he [had] read the rules before the match.", "If only we [had] taken the coast road yesterday!",
  ]],
  [5, 42, "Pour un souhait irréel sur une capacité actuelle, on emploie could suivi de la base verbale.", "will", "have", [
    "I wish I [could] read the tiny print on this map.", "If only I [could] remember her name right now.", "He wishes he [could] play by ear.",
    "We wish we [could] stay a little longer.", "If only we [could] see the stars through this fog.", "I wish I [could] understand the last line.",
  ]],
  [5, 47, "Despite introduit ici un nom ou un groupe nominal qui représente un obstacle.", "Although", "Even though", [
    "[Despite] the long delay, the crowd waited.", "[Despite] the missing page, we solved the puzzle.", "[Despite] her ankle injury, she finished the race.",
    "[Despite] the noise outside, the actors kept going.", "[Despite] their doubts, both teams entered.", "[Despite] the rain, the band played outdoors.",
  ]],
  [5, 47, "Although introduit une concession suivie d’un sujet et d’un verbe conjugué.", "Despite", "In spite of", [
    "[Although] the rules were clear, one team objected.", "[Although] he was out of breath, he kept singing.", "[Although] the hall was full, we found two seats.",
    "[Although] the path looked safe, we took a guide.", "[Although] nobody spoke, we could feel the tension.", "[Although] I knew the plot, the ending surprised me.",
  ]],
  [5, 41, "L’hypothèse porte sur un passé qui aurait pu être différent. Après if, on utilise had et le participe passé.", "have", "would", [
    "If they [had] followed the signs, they'd have got home.", "If we [had] left earlier, we could have caught the ferry.", "If she [had] seen the vote, she'd have objected.",
    "If I [had] read the notice, I'd have waited.", "We might have won if we [had] kept the ball.", "If Ben [had] kept a copy, he could have proved it.",
  ]],
  [5, 34, "Dans un passif en cours, be est suivi de being et du participe passé.", "been", "be", [
    "Wait outside. The final scene is [being] filmed.", "Use the side gate. The lock is [being] changed.", "Please wait. Your ticket is [being] printed.",
    "Quiet, please. The last song is [being] recorded.", "Our stage is [being] rebuilt at the moment.", "Stay back. The loose boards are [being] removed.",
  ]],
  [5, 35, "Tell prend directement la personne à qui on parle. Au prétérit, told précède ce destinataire.", "said", "spoke", [
    "The captain [told] us that the vote was secret.", "Our guide [told] the class that the path was safe.", "Ben [told] his sister that the key was missing.",
    "I [told] my partner that we had one minute left.", "The actor [told] the crew that he needed a break.", "They [told] the judge that the camera had stopped.",
  ]],
  [5, 48, "Après une préposition comme after, without ou before, le verbe prend la forme -ing.", "to check", "check", [
    "Nobody signed the report without [checking] the facts.", "After [checking] the map, we changed our route.", "Think twice before [checking] a stranger's bag.",
    "Instead of [checking] every box, she asked for help.", "We left early after [checking] the tide times.", "He made the claim without [checking] the source.",
  ]],
  [5, 50, "Run out of signifie « ne plus avoir de ». La particule out précède ici of.", "over", "into", [
    "We ran [out] of paint halfway through the set.", "The camera ran [out] of power before the last shot.", "The judges ran [out] of time to hear both teams.",
    "The printer has run [out] of paper again.", "What will we do if the hall runs [out] of seats?", "Our group ran [out] of ideas for the final clue.",
  ]],

  [6, 44, "Les deux événements sont passés. Had et le participe passé situent le premier avant le deuxième.", "has", "have", [
    "By the time the jury voted, one member [had] left.", "The note was gone. Someone [had] moved it overnight.", "I recognised the voice because I [had] heard it before.",
    "They knew the ending. They [had] read the script earlier.", "At the hearing we discovered who [had] sent the file.", "When the tide turned, two boats [had] already sunk.",
    "It was the first time we [had] sung before a crowd.", "When we found the letter, the ink [had] already dried.",
  ]],
  [6, 44, "L’activité était en cours depuis un certain temps avant le moment passé indiqué. On emploie had been suivi de -ing.", "has been", "have been", [
    "When help came, we [had been] waiting for five hours.", "Before she retired in 2012, Jo [had been] acting for years.", "His hands were blue. He [had been] painting the set.",
    "Her eyes were red. She [had been] crying before the show.", "The road was wet. It [had been] raining all night.", "When the bus came, they [had been] queuing since dawn.",
    "The battery died. We [had been] filming since sunrise.", "When the alarm rang, I [had been] working for two hours.",
  ]],
  [6, 36, "Après une question rapportée, on place d’abord le sujet puis le verbe. L’inversion de la question directe disparaît.", "", "", [
    ["She asked where [the camera was] before the show.", "was the camera", "did the camera be"],
    ["The judge asked why [we had stopped] halfway.", "had we stopped", "did we stopped"],
    ["We wondered how much [the tickets cost].", "did the tickets cost", "cost the tickets"],
    ["The crew asked which door [they should use].", "should they use", "did they should use"],
    ["The guide asked how long [we could stay].", "could we stay", "did we could stay"],
    ["I asked where [Maya had put] the spare key.", "had Maya put", "did Maya putted"],
    ["The teacher asked when [our film would start].", "would our film start", "did our film would start"],
    ["He wondered why [the lights had gone out].", "had the lights gone out", "did the lights gone out"],
  ]],
  [6, 36, "Pour rapporter une question dont la réponse est oui ou non, on peut employer whether. Le sujet vient ensuite.", "that", "whose", [
    "The witness was asked [whether] she had seen the van.", "He asked [whether] the votes had all been counted.", "They wondered [whether] the bridge was still safe.",
    "Can you tell us [whether] the rumour is true?", "We need to establish [whether] the letter is genuine.", "The editor asked [whether] both sides had been heard.",
    "She wanted to know [whether] the route had changed.", "The director asked [whether] anyone had kept a copy.",
  ]],
  [6, 35, "La promesse ou la prédiction était encore future au moment où ces paroles ont été prononcées. Will devient would dans ce récit passé.", "had", "has", [
    "In May she promised she [would] return in June. She did.", "In 2010 they predicted the mill [would] close. It did.", "He knew the missing scene [would] cost them time.",
    "Last year Jo said the vote [would] take place in May.", "The actor promised the show [would] go on. It did.", "Back then we believed the rules [would] never change.",
    "We were told the noise [would] stop at six. It did.", "She had warned us that the tape [would] break. It did.",
  ]],
  [6, 46, "Le sujet confie le travail à une autre personne. Dans have + objet + participe passé, l’objet subit l’action.", "", "", [
    ["We had the damaged frame [repaired] by a specialist.", "repair", "to repair"],
    ["The editor had the claim [checked] by a second reporter.", "check", "to check"],
    ["She had the recording [cleaned] by the sound engineer.", "clean", "to clean"],
    ["We're having our costumes [altered] before the concert.", "alter", "to alter"],
    ["He had the missing lines [translated] by a local teacher.", "translate", "to translate"],
    ["The town is having the old stage [rebuilt].", "rebuild", "rebuilding it"],
    ["Have you had the faded photos [copied] yet?", "copy", "to copy"],
    ["They had the witness statement [read] aloud by the clerk.", "to read", "reads"],
  ]],
  [6, 46, "Lorsque have est suivi de la personne chargée du travail, on met le verbe d’action à la base verbale.", "", "", [
    ["The editor had a colleague [check] both dates.", "to check", "checked"],
    ["The teacher had each team [explain] its rule.", "to explain", "explained"],
    ["We had the technician [test] both microphones.", "to test", "tested"],
    ["She had the actor [repeat] the line more slowly.", "to repeat", "repeated"],
    ["They had the guide [mark] the shortest route.", "to mark", "marked"],
    ["Our director had two pupils [read] the last scene.", "to read", "reads"],
    ["The museum had a researcher [date] the parchment.", "to date", "dated"],
    ["The organiser had a steward [count] the votes again.", "to count", "counted"],
  ]],
  [6, 37, "Après une virgule, which peut reprendre tout le fait qui précède et apporter un commentaire sur ce fait.", "that", "what", [
    "The lights went out, [which] made the audience gasp.", "Both teams refused the prize, [which] surprised us.", "The votes were tied, [which] meant a second round.",
    "Nobody kept the receipt, [which] made a refund difficult.", "The band played for free, [which] helped our budget.", "Her story kept changing, [which] raised doubts.",
    "The last bus had gone, [which] left us stranded.", "The tape was dated 1982, [which] ruled out our theory.",
  ]],
  [6, 37, "Après une préposition exprimée devant le relatif, on emploie whom pour une personne. Le registre est soutenu.", "whose", "where", [
    "The artist to [whom] we wrote replied in person.", "The witness from [whom] it came asked to stay unnamed.", "The pupils with [whom] we worked suggested a new rule.",
    "The editor for [whom] I worked kept the original notes.", "The couple to [whom] it belonged live on the coast.", "The expert with [whom] she spoke recognised the stamp.",
    "The volunteers on [whom] we relied stayed until dark.", "The singer about [whom] we wrote has seen the article.",
  ]],
  [6, 47, "Whereas introduit une proposition et permet de comparer deux comportements ou résultats opposés.", "despite", "because of", [
    "Our team values speed, [whereas] theirs rewards accuracy.", "One witness heard a shout, [whereas] the other heard music.", "The first test was public, [whereas] the second was secret.",
    "The headline blamed staff, [whereas] the article blamed a rule.", "She sees a threat, [whereas] I see an opportunity.", "The north gate was locked, [whereas] the south one was open.",
    "The book ends happily, [whereas] the film leaves us in doubt.", "One graph shows sales, [whereas] the other shows profits.",
  ]],
  [6, 39, "Stop doing exprime l’arrêt de l’activité en cours. Stop to do signifie que l’on interrompt autre chose pour la commencer.", "", "", [
    ["Her throat hurt so much that she stopped [singing] altogether. | Elle a cessé de chanter.", "to sing", "sing"],
    ["We stopped [to read] the warning, then carried on walking. | Vous avez interrompu votre marche pour lire.", "reading", "read"],
    ["The editor stopped [printing] rumours after the complaint. | Le journal a cessé d’en publier.", "to print", "print"],
    ["Halfway home, I stopped [to call] the missing actor. | Tu t’es arrêté pour téléphoner.", "calling", "call"],
    ["The crowd stopped [clapping] as the speech began. | Les applaudissements ont pris fin.", "to clap", "clap"],
    ["On the hike we stopped [to sketch] the ruined tower. | Le dessin était le but de la pause.", "sketching", "sketch"],
    ["The company stopped [using] the hall after the roof fell in. | Le bâtiment a été abandonné.", "to use", "use"],
    ["During filming we stopped [to check] the battery. | La vérification était le but de la pause.", "checking", "check"],
  ]],
  [6, 33, "Dans un récit au passé, le sujet peut subir une action déjà terminée auparavant. Le passif au past perfect se forme avec had been et le participe passé.", "has been", "have been", [
    "At last year's hearing we learnt both pages [had been] altered.", "The hall was empty. The match [had been] cancelled an hour earlier.", "In 1990 we found the map [had been] copied decades earlier.",
    "The photo was unreadable. It [had been] folded for years.", "We found no prints. The handle [had been] wiped before we arrived.", "The case reopened in 2002. New evidence [had been] found.",
    "By the time we woke up, the tents [had been] moved.", "Before the jury arrived, the names [had been] covered up.",
  ]],

  [7, 43, "By fixe une échéance future. Pour faire le bilan de ce qui sera achevé, on emploie will have et le participe passé.", "", "", [
    ["By next Friday the jury [will have heard] all twelve witnesses. | Fais le bilan des auditions qui seront achevées.", "had heard", "would hear"],
    ["By 2035 the town [will have replaced] its last coal boiler. | Annonce un résultat acquis à cette date.", "had replaced", "would replace"],
    ["By tomorrow's vote, both teams [will have read] the rules. | La lecture sera déjà terminée.", "had read", "would read"],
    ["By next week's finale she [will have played] every role once. | Fais le bilan au soir de la dernière.", "had played", "would play"],
    ["By next July we [will have paid] for the new stage. | Le paiement sera achevé.", "had paid", "would pay"],
    ["By tonight's show, the band [will have rehearsed] every song. | Annonce ce qui sera déjà fait.", "had rehearsed", "would rehearse"],
    ["By this time next year, I [will have finished] the course. | Le cours sera alors terminé.", "had finished", "would finish"],
    ["By next May the lab [will have tested] each sample twice. | Décris le résultat qui sera atteint.", "had tested", "would test"],
  ]],
  [7, 43, "Le repère tombe pendant l’activité. Le futur continu met cette action en cours au premier plan.", "", "", [
    ["The debate runs from 2 to 4. At 3 we [will be debating].", "will have finished", "had debated"],
    ["Her flight is from noon to 4. At 2 she [will be flying].", "will have landed", "had landed"],
    ["The interview is from 5 to 6. At 5.30 she [will be recording] it.", "will have finished", "had recorded"],
    ["The shoot runs from 8 to 10. At 9 they [will be filming].", "will have wrapped up", "had stopped"],
    ["I am on duty from 6 to 9. At 7 I [will be working].", "will have finished", "had finished"],
    ["The band plays from 7 to 8. At 7.15 they [will be performing].", "will have finished", "had performed"],
    ["The climb lasts all morning. At ten we [will be climbing].", "will have finished", "had climbed"],
    ["Counting starts at 8 and ends at 10. At 9 we [will be counting].", "will have finished", "had counted"],
  ]],
  [7, 43, "Au futur antérieur passif, will have been est suivi du participe passé. Le sujet subit ce qui sera déjà terminé.", "be", "being", [
    "By Monday the results will have [been] independently checked.", "By then every missing page will have [been] replaced.", "By the premiere both endings will have [been] filmed.",
    "By the next vote, all ballots will have [been] counted.", "By next winter the roof will have [been] repaired.", "By our return the tapes will have [been] digitised.",
    "By the end of May the accounts will have [been] audited.", "By the final hearing each witness will have [been] questioned.",
  ]],
  [7, 45, "Un fait établi rend l’explication impossible. On la rejette avec can’t have suivi du participe passé.", "must have", "should have", [
    "The scene was cut in 1980. A child born in 1990 [can't have] acted in it.", "The seal is unbroken. The thief [can't have] opened this packet.",
    "This file dates from 2001. It [can't have] caused the crash in 1999.", "Jo was abroad all week. She [can't have] signed here in person.", "Both keys stayed in the safe. He [can't have] used either key.",
    "The photo predates the bridge. It [can't have] been taken from it.", "The train never ran that day. They [can't have] caught it.", "The lamp had no battery or cable. It [can't have] been shining.",
  ]],
  [7, 45, "Pour présenter une hypothèse incertaine sur le passé, on emploie might have. Le contexte laisse d’autres explications ouvertes.", "must have", "can't have", [
    "I can't tell which route she took. She [might have] gone east.", "One possibility is that the witness [might have] misheard the name.", "We can only guess. The bell [might have] frightened the fox.",
    "No one is sure. A gust [might have] slammed the door.", "She [might have] used a copy. We haven't ruled that out.", "We can only speculate. The page [might have] blown away.",
    "There's no firm evidence. A visitor [might have] moved the chair.", "It's one theory among many. The light [might have] come from a boat.",
  ]],
  [7, 45, "Pour un reproche rétrospectif, should have ou shouldn’t have porte sur ce que quelqu’un aurait dû faire autrement.", "", "", [
    ["I blame myself. I [should have checked] the source before print. | Tu regrettes d’avoir oublié de vérifier.", "can't have checked", "must have checked"],
    ["Sharing her address was wrong. We [shouldn't have shared] it. | Tu juges l’action qui a bien eu lieu.", "couldn't have shared", "must share"],
    ["You left us outside for hours. You [should have warned] us. | Exprime un reproche.", "must have warned", "can't have warned"],
    ["It was unfair of us to laugh. We [shouldn't have laughed]. | Exprime un regret.", "couldn't have laughed", "mustn't laugh"],
    ["I leaked the ending. I [should have kept] it secret. | Tu reconnais ton erreur.", "must have kept", "can't have kept"],
    ["They ignored our consent. They [should have asked] first. | Tu critiques leur décision passée.", "must have asked", "can't have asked"],
    ["I was wrong to guess. I [should have read] the whole report. | Tu indiques le meilleur choix passé.", "must have read", "can't have read"],
    ["That private photo is online. I [shouldn't have posted] it. | Tu assumes l’erreur.", "couldn't have posted", "mustn't post"],
  ]],
  [7, 41, "Une autre décision dans le passé aurait un résultat aujourd’hui. L’hypothèse se place au past perfect et le résultat actuel au conditionnel.", "", "", [
    ["If I'd saved the map, I [would know] the way now.", "had known", "have known"],
    ["If she'd taken the job, she [would live] abroad now.", "had lived", "has lived"],
    ["If we'd replaced the cable, the camera [would work] now.", "had worked", "has worked"],
    ["If I'd learnt the lines, I [would feel] calmer now.", "had felt", "have felt"],
    ["If they hadn't moved, we [would still be] neighbours today.", "had still been", "have still been"],
    ["If he'd signed the form, he [would be] eligible now.", "had been", "has been"],
    ["If I'd kept the receipt, I [could prove] it was mine now.", "had proved", "have proved"],
    ["If we had taken the ferry, we [would be] home by now.", "had been", "have been"],
  ]],
  [7, 41, "Une hypothèse passée peut commencer par had suivi du sujet, sans if. Le participe passé et le résultat hypothétique confirment cette lecture.", "Were", "Should", [
    "[Had] the jury known the truth, the result might have changed.", "[Had] we kept the receipt, we'd have claimed a refund.", "[Had] she seen the warning, she would have waited.",
    "[Had] the crew left earlier, the tide wouldn't have trapped them.", "[Had] I known who wrote it, I would have asked permission.", "[Had] the votes been counted twice, we'd have spotted the error.",
    "[Had] they checked the dates, the rumour would have collapsed.", "[Had] the lens been covered, the picture would have been black.",
  ]],
  [7, 47, "La forme de ce qui suit le lien compte. Although introduit une proposition, despite un groupe nominal, whereas deux points de vue contrastés.", "", "", [
    ["[Although] the two reports agree on dates, their accounts differ.", "Despite", "In spite of"],
    ["[Despite] having checked her notes, she named the wrong street.", "Although", "Even though"],
    ["The first clip shows the vote, [whereas] the second shows a rehearsal. | Compare les deux extraits.", "despite", "because of"],
    ["[Although] witnesses were interviewed apart, their details match.", "In spite of", "Despite"],
    ["The verdict stood [despite] a late challenge to the evidence.", "although", "even though"],
    ["Mia tests the claims, [whereas] Alex studies the speaker's tone. | Compare leurs méthodes.", "in spite of", "despite"],
    ["[Despite] the jury's doubts about the clock, the alibi held.", "Even though", "Although"],
    ["[Although] both papers quote Jo, they draw opposite conclusions.", "Despite", "In spite of"],
  ]],
  [7, 35, "Dans un récit au passé, une action antérieure aux paroles rapportées peut se mettre au past perfect. Les repères de la scène fixent ici l’ordre.", "has", "will", [
    "In 2005 she admitted that she [had] faked the 1998 photo.", "At last year's trial he said the file [had] already vanished.", "In 1984 the band revealed it [had] recorded the song in 1979.",
    "In 2012 the crew admitted they [had] missed the opening vote.", "At the 1990 trial she denied that she [had] altered the map.", "He testified in 2008 that both rivals [had] met in 2003.",
    "In May Jo said the jury [had] reached a verdict in March.", "In 1999 the editor learnt that the story [had] appeared in 1970.",
  ]],
  [7, 48, "Une préposition peut introduire having + participe passé pour rappeler explicitement qu’une action a déjà eu lieu.", "have", "had", [
    "He denied the claim despite [having] signed the note himself.", "She apologised for [having] made the figures public.", "After [having] seen the original, we recognised the copy.",
    "I felt uneasy about [having] left the witness alone.", "They accused her of [having] changed the rules afterwards.", "She was praised for [having] spotted the error in time.",
    "He regretted speaking without [having] checked the sound.", "They thanked us for [having] kept a complete record.",
  ]],
  [7, 45, "Might have présente une possibilité, must have une conclusion que les indices imposent, et can’t have une impossibilité. Appuie-toi sur l’indice précis.", "", "", [
    ["Only Jo had the key. It was used. Jo [must have] opened the door. | Présente la seule conclusion possible.", "might have", "can't have"],
    ["The witness was born in 1980. She [can't have] seen the 1968 vote.", "must have", "should have"],
    ["The source is anonymous. It [might have] been a pupil. | Formule une simple possibilité.", "must have", "can't have"],
    ["The lock fits only key B, and it worked. They [must have] used B. | Tire la conclusion imposée.", "can't have", "might have"],
    ["The letter mentions a 2012 law. It [can't have] been written in 2008.", "must have", "should have"],
    ["The copy is unsigned. Jo [might have] drawn it. | Son identité reste une hypothèse parmi d’autres.", "must have", "can't have"],
    ["Only the east gate was open. They [must have] entered there. | Ils sont entrés par une porte. Déduis laquelle.", "couldn't have", "might have"],
    ["We have no proof. Someone [might have] misread the time. | Tu avances une explication incertaine.", "must have", "can't have"],
  ]],
];
