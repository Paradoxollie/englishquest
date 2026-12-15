import { getGameBySlug } from "@/lib/games/config";
import { getCourseCompletionReward } from "@/lib/profile/economy";
import { getCourseById, getPalierForCourse, paliers, type CourseType } from "./data";

export type CourseMetadata = {
  courseId: number;
  palierId: number;
  levelLabel: string;
  type: CourseType;
  typeLabel: string;
  estimatedMinutes: number;
  summary: string;
  learningGoals: string[];
  focusTags: string[];
  recommendedGameSlugs: string[];
};

type MetadataRule = {
  test: RegExp;
  summary: string;
  learningGoals: string[];
  focusTags: string[];
  recommendedGameSlugs: string[];
};

const metadataRules: MetadataRule[] = [
  {
    test: /(etre et avoir|be and have|have something done)/i,
    summary: "Installer les verbes pivots et les structures qui servent partout.",
    learningGoals: [
      "Construire des phrases simples et stables",
      "Choisir rapidement la bonne forme verbale",
      "Reconstruire des automatismes de base",
    ],
    focusTags: ["Fondations", "Verbes", "Structures"],
    recommendedGameSlugs: ["speed-verb-challenge", "flash-translation", "wordfall"],
  },
  {
    test: /(present|pr[ée]sent|routine|action en direct|do vs i am doing)/i,
    summary: "Mieux décrire ce qui se passe maintenant et ce qui revient souvent.",
    learningGoals: [
      "Distinguer action en cours et habitude",
      "Stabiliser les auxiliaires du présent",
      "Produire des phrases naturelles à l'oral",
    ],
    focusTags: ["Temps", "Present", "Auxiliaires"],
    recommendedGameSlugs: ["flash-translation", "speed-verb-challenge", "flashback"],
  },
  {
    test: /(question|negation|pronoms|possession|there is|it is|articles|some|any|much|many|little|few)/i,
    summary: "Rendre les phrases plus justes et plus fluides dans les détails du quotidien.",
    learningGoals: [
      "Poser des questions sans hésitation",
      "Corriger les structures qui reviennent dans les erreurs de base",
      "Mieux choisir les petits mots qui changent tout",
    ],
    focusTags: ["Précision", "Questions", "Déterminants"],
    recommendedGameSlugs: ["flash-translation", "wordfall", "flashback"],
  },
  {
    test: /(past|pass[eé]|used to|nostalgie)/i,
    summary: "Raconter le passé avec plus de clarté et de nuances.",
    learningGoals: [
      "Faire la différence entre action et contexte",
      "Raconter une habitude ou un souvenir",
      "Ancrer les formes verbales du passé",
    ],
    focusTags: ["Temps", "Passé", "Narration"],
    recommendedGameSlugs: ["flashback", "flash-translation", "speed-verb-challenge"],
  },
  {
    test: /(future|futur|will|going to|prediction|plan)/i,
    summary: "Parler d'intentions, de prédictions et de plans avec plus de contrôle.",
    learningGoals: [
      "Choisir entre intention, plan et prédiction",
      "Construire des réponses plus précises",
      "Renforcer la projection dans le temps",
    ],
    focusTags: ["Temps", "Futur", "Projection"],
    recommendedGameSlugs: ["flash-translation", "enigma-scroll", "wordfall"],
  },
  {
    test: /(can|could|must|have to|should|may|might|obligation|permission|conseil|capacite)/i,
    summary: "Mieux exprimer la possibilité, la contrainte, le conseil et la nuance.",
    learningGoals: [
      "Employer le bon modal selon l'intention",
      "Nuancer un avis ou une obligation",
      "Mieux comprendre les sous-entendus du locuteur",
    ],
    focusTags: ["Modaux", "Nuance", "Decision"],
    recommendedGameSlugs: ["flash-translation", "speed-verb-challenge", "flashback"],
  },
  {
    test: /(comparaisons|better|best|too|enough|quantite)/i,
    summary: "Comparer, nuancer et mesurer avec des formulations plus solides.",
    learningGoals: [
      "Mieux comparer deux idées ou deux objets",
      "Éviter les formulations floues",
      "S'exprimer avec davantage de précision",
    ],
    focusTags: ["Comparaison", "Précision", "Quantité"],
    recommendedGameSlugs: ["wordfall", "flash-translation", "space-lex"],
  },
  {
    test: /(present perfect|for vs since|how long)/i,
    summary: "Relier le passé au présent sans tomber dans les confusions classiques.",
    learningGoals: [
      "Faire la différence avec le past simple",
      "Parler d'expérience, de durée et de résultat",
      "Stabiliser les marqueurs temporels sensibles",
    ],
    focusTags: ["Temps", "Present Perfect", "Durée"],
    recommendedGameSlugs: ["flash-translation", "flashback", "speed-verb-challenge"],
  },
  {
    test: /(conditionnel|if|wish|regret|third conditional|first conditional|second conditional)/i,
    summary: "Explorer les hypothèses, les regrets et les scénarios imaginaires.",
    learningGoals: [
      "Construire des conditions claires",
      "Exprimer l'irréel sans casser la grammaire",
      "Mieux gérer les temps dans les hypothèses",
    ],
    focusTags: ["Conditionnels", "Hypothèses", "Nuance"],
    recommendedGameSlugs: ["flash-translation", "space-lex", "enigma-scroll"],
  },
  {
    test: /(passive|voix passive|discours indirect|reported|relatives|who|which|that)/i,
    summary: "Passer à des phrases plus denses et plus académiques.",
    learningGoals: [
      "Transformer la structure sans perdre le sens",
      "Rapporter une parole ou une information",
      "Relier les idées dans une seule phrase",
    ],
    focusTags: ["Structure", "Syntaxe", "B2"],
    recommendedGameSlugs: ["flash-translation", "space-lex", "wordfall"],
  },
  {
    test: /(gerondif|infinitif|preposition|phrasal verbs|connecteurs|although|despite)/i,
    summary: "Gagner en naturel sur les structures qui distinguent un bon niveau d'un niveau scolaire.",
    learningGoals: [
      "Choisir la bonne construction après un verbe ou une préposition",
      "Relier les idées avec plus de souplesse",
      "Mémoriser les tournures qui posent problème à l'oral",
    ],
    focusTags: ["Fluidité", "Idiomaticité", "Avancé"],
    recommendedGameSlugs: ["wordfall", "enigma-scroll", "flashback"],
  },
];

const courseSummaries: Record<number, string> = {
  1: "Am, is, are, have got, has got : les deux verbes qu'on utilise dans presque chaque phrase, et le piège de l'âge et de la faim.",
  2: "Décris une action en cours ou une activité temporaire avec be et un verbe en -ing.",
  3: "Parle de tes habitudes au présent simple. Apprends à placer le -s et à poser une question avec do ou does.",
  4: "Choisir entre I do et I am doing : ce qui est habituel contre ce qui est en train de se passer.",
  5: "Poser une question avec do, does, am, is, are, et dans le bon ordre.",
  6: "Dire non sans se tromper : don't, doesn't, isn't, aren't, et où placer not.",
  7: "I, me, my, mine : les pronoms sujets, compléments et possessifs, plus le 's de possession.",
  8: "There is, there are pour dire qu'une chose existe, et ne pas les confondre avec it is.",
  9: "Some dans les phrases affirmatives, any dans les questions et les négations, et les exceptions utiles.",
  10: "A, an, the, ou rien du tout : l'article qu'il faut devant un nom.",
  11: "Le prétérit pour raconter une action finie et datée : -ed pour les réguliers, did pour les questions.",
  12: "Was doing, were doing : décrire ce qui se passait quand autre chose est arrivé.",
  13: "Used to pour une habitude ou un état du passé qui n'existe plus.",
  14: "Going to pour un projet décidé ou une prédiction qu'on voit venir.",
  15: "Can, could, be able to : savoir faire, pouvoir faire, demander la permission.",
  16: "Distinguer une obligation, une interdiction et ce qui reste facultatif.",
  17: "Should et ought to pour donner un conseil sans donner un ordre.",
  18: "Plus grand, aussi grand, le plus grand : comparatifs et superlatifs, courts et longs.",
  19: "Much, many, little, few, a lot of : quelle quantité devant quel nom.",
  20: "If, when, because, but, so : relier deux idées dans une phrase qui tient.",
  21: "Le present perfect quand une action passée a un résultat maintenant : I've lost my keys.",
  22: "Ever, never, already, yet : parler de ce qu'on a vécu sans dire quand.",
  23: "For pour une durée, since pour un point de départ : how long have you lived here?",
  24: "Have been doing : insister sur l'activité, pas sur le résultat.",
  25: "How long have you… ? faire le bilan d'une durée qui continue.",
  26: "Present perfect ou past simple : la différence qui compte le plus en anglais.",
  27: "Will pour une décision prise sur le moment, une promesse, une offre.",
  28: "Will ou going to : prédire avec ou sans preuve, annoncer un plan.",
  29: "May, might, maybe : dire qu'une chose est possible sans en être sûr.",
  30: "Too et enough : trop grand, assez grand, et où les placer dans la phrase.",
  31: "If + présent, will : une condition réelle et sa conséquence probable.",
  32: "If + prétérit, would : imaginer une situation qui n'est pas vraie aujourd'hui.",
  33: "La voix passive au présent et au passé : is done, was done, quand l'action compte plus que l'auteur.",
  34: "La voix passive aux formes continues et parfaites : is being done, has been done.",
  35: "Rapporter ce que quelqu'un a dit : he said that…, et le recul des temps.",
  36: "Rapporter une question et garder l’ordre sujet-verbe dans la partie rapportée.",
  37: "Who, which, that : relier deux phrases autour d'une personne ou d'une chose.",
  38: "Quand on peut supprimer that dans une relative, et quand on ne peut pas.",
  39: "Les verbes suivis de -ing : enjoy doing, stop doing, et les plus fréquents à retenir.",
  40: "Les verbes suivis de to : want to do, decide to do, et ceux qui changent de sens.",
  41: "If + past perfect, would have : le regret et la situation qui aurait pu être différente.",
  42: "I wish et if only : souhaiter autre chose au présent, regretter le passé.",
  43: "Will be doing, will have done : ce qui sera en cours ou terminé à un moment du futur.",
  44: "Had done : le passé du passé, pour ordonner deux événements révolus.",
  45: "Must have, can't have, might have : déduire ce qui s'est passé.",
  46: "Have something done : faire faire quelque chose par quelqu'un d'autre.",
  47: "Although, despite, whereas, however : nuancer et opposer avec les bons connecteurs.",
  48: "Interested in doing, good at doing : la préposition appelle le -ing.",
  49: "Les phrasal verbs : comment ils se construisent et pourquoi il faut les apprendre tels quels.",
  50: "Les phrasal verbs les plus utiles au quotidien : get up, look after, give up, et les autres.",
  51: "Recommander une sortie en donnant deux comparaisons exactes.",
  52: "Rédiger trois phrases où la source et le degré de certitude sont repérables.",
  53: "Défendre le projet avec une raison et un exemple qui l’étaye réellement.",
  54: "Reformuler fidèlement l’objection, puis y répondre avec un élément nouveau.",
  55: "Écrire à une amie puis au responsable avec la même contrainte et une solution praticable.",
  56: "Parvenir en quatre répliques à un accord dont les deux conditions sont respectées.",
  57: "Rédiger un bref récit qui distingue l’état initial, l’incident et ce qui l’avait précédé.",
  58: "Transmettre en anglais le lieu, l’action et l’exception sans ajouter une règle.",
  59: "Citer l’indice qui modifie l’interprétation et enregistrer ou jouer une relance pertinente.",
  60: "Rédiger un avis au conseil puis répondre oralement à une objection à partir du dossier.",
  61: "Séparer une observation de l’inférence et préciser la population concernée.",
  62: "Rapporter un point d’accord et une divergence en nommant les sources.",
  63: "Produire deux versions qui conservent les faits et ajustent adresse, formulation et chute.",
  64: "Distinguer le fait passé, la situation présente et la conséquence imaginée.",
  65: "Réécrire un bref bulletin en attribuant deux informations et en retirant l’affirmation infondée.",
  66: "Identifier une lecture plausible, citer le passage pertinent et demander confirmation.",
  67: "Faire évoluer un accord provisoire après une objection et expliciter ce que chacun accepte.",
  68: "Écrire une synthèse où les trois sources sont identifiables et la limite expliquée.",
  69: "Réviser trois passages et expliquer comment chaque changement améliore le sens ou le ton.",
  70: "Remettre une recommandation motivée, répondre à une relance et laisser une trace fidèle de l’accord.",
};

const advancedGoals: Record<number, { goal: string; tags: string[] }> = {
  51: { goal: "Compter, comparer, qualifier l’écart. Reprendre 18 et 19, puis travailler slightly, nearly as…as et twice as many.", tags: ["tarif", "budget", "comparaison"] },
  52: { goal: "Attribuer une information. Reprendre 35 et 45, puis introduire according to, appears to et suggests.", tags: ["source", "rumeur", "certitude"] },
  53: { goal: "Organiser thèse, raison, exemple et conséquence. Réemployer 20 et 31.", tags: ["argument", "exemple", "preuve"] },
  54: { goal: "Distinguer concession, opposition et réfutation. Prolonger 47 avec granted, whereas et however.", tags: ["objection", "concession", "bruit"] },
  55: { goal: "Adapter demande, modalité et registre. Passer de 17 et 36 à Would it be possible…? et Would you mind…?", tags: ["courriel", "registre", "politesse"] },
  56: { goal: "Formuler une contre-proposition et poser une condition. Reprendre 31–32 et travailler provided (that), unless et otherwise.", tags: ["accord", "condition", "horaire"] },
  57: { goal: "Combiner prétérit, forme continue et antériorité au service du récit. Réinvestir 12 et 44.", tags: ["témoignage", "chronologie", "incident"] },
  58: { goal: "Sélectionner l’essentiel et rendre explicites les références. Réutiliser obligation, passif et consignes.", tags: ["médiation", "consigne", "exception"] },
  59: { goal: "Repérer attitude et rectification à l’écoute. Travailler Actually, what I meant was… et les questions de relance.", tags: ["interview", "relance", "écoute"] },
  60: { goal: "Bilan du chapitre. Mobiliser comparaison, attribution, concession et justification.", tags: ["débat", "sortie", "décision"] },
  61: { goal: "Passer d’une conclusion générale à une lecture prudente d’un petit échantillon. Quelques quantifieurs et limites de preuve.", tags: ["sondage", "échantillon", "limite"] },
  62: { goal: "Choisir entre acknowledge, claim, suggest et report sans exagérer la position. Reprendre le discours indirect.", tags: ["sources", "témoignage", "divergence"] },
  63: { goal: "Rendre la demande aussi précise dans un message informel que dans un courrier argumenté. Travailler les collocations et le ton.", tags: ["réclamation", "registre", "livraison"] },
  64: { goal: "Construire des conditionnels mixtes et vérifier l’ancrage temporel. Réinvestir 32, 41 et 44.", tags: ["hypothèse", "conséquence", "chronologie"] },
  65: { goal: "Comparer passif de reportage, source explicite et modalisation. Reprendre 33–35 et 52.", tags: ["brève", "rumeur", "attribution"] },
  66: { goal: "Interpréter une réserve, l’intonation et une atténuation. Vérifier l’hypothèse par une question neutre.", tags: ["implicite", "intention", "relance"] },
  67: { goal: "Reformuler les priorités, limiter une concession et vérifier l’accord. Réinvestir 55–56.", tags: ["négociation", "concession", "accord"] },
  68: { goal: "Hiérarchiser, paraphraser et signaler un point non résolu avec les bons verbes d’attribution.", tags: ["synthèse", "sources", "demande"] },
  69: { goal: "Travailler la cohésion, les reprises nominales, les collocations et les références ambiguës.", tags: ["réécriture", "précision", "ton"] },
  70: { goal: "Bilan intégré. Articuler écoute, synthèse sourcée, concession et réponse à un imprévu.", tags: ["conseil", "négociation", "médiation"] },
};

function getRuleForCourseTitle(title: string): MetadataRule | undefined {
  return metadataRules.find((rule) => rule.test.test(title));
}

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

const metadataByCourse = new Map<number, CourseMetadata>();

function copyMetadata(metadata: CourseMetadata): CourseMetadata {
  return {
    ...metadata,
    learningGoals: [...metadata.learningGoals],
    focusTags: [...metadata.focusTags],
    recommendedGameSlugs: [...metadata.recommendedGameSlugs],
  };
}

export function getCourseRewardProfile(courseId: number) {
  const palier = getPalierForCourse(courseId);
  return getCourseCompletionReward(palier?.id ?? 1);
}

export function getCourseMetadata(courseId: number): CourseMetadata {
  const known = metadataByCourse.get(courseId);
  if (known) return copyMetadata(known);

  const course = getCourseById(courseId);
  const palier = getPalierForCourse(courseId);

  if (!course || !palier) {
    return {
      courseId,
      palierId: 1,
      levelLabel: paliers[0]?.level ?? "A1",
      type: "grammar",
      typeLabel: "Grammaire",
      estimatedMinutes: 8,
      summary: "Renforcer un point clé du parcours.",
      learningGoals: [
        "Clarifier le point de langue",
        "Prendre un repère utile pour la suite",
      ],
      focusTags: ["Parcours"],
      recommendedGameSlugs: ["flash-translation", "wordfall"],
    };
  }

  const matchedRule = getRuleForCourseTitle(course.title);
  const defaultGoals = [
    "Comprendre la logique du point de cours",
    "Le réutiliser dans des phrases simples",
    "Vérifier rapidement la compréhension",
  ];

  const defaultGameRotation =
    palier.id <= 2
      ? ["flash-translation", "wordfall", "flashback"]
      : palier.id <= 4
        ? ["flash-translation", "space-lex", "enigma-scroll"]
        : ["wordfall", "enigma-scroll", "flashback"];

  const summary =
    courseSummaries[courseId] ??
    matchedRule?.summary ??
    (palier.id <= 2
      ? "Construire une base fiable avant d'accélérer."
      : palier.id <= 4
        ? "Ajouter de la nuance et de la structure à l'expression."
        : "Approcher les usages avancés avec plus de naturel.");

  const focusTags = unique([
    palier.level.split(" - ")[0],
    course.type === "grammar" ? "Grammaire" : "Méthodologie",
    ...(advancedGoals[courseId]?.tags ?? matchedRule?.focusTags ?? []),
  ]).slice(0, 4);

  const recommendedGameSlugs = unique([
    ...(matchedRule?.recommendedGameSlugs ?? defaultGameRotation),
    "grammar-rush",
    "flash-translation",
  ]).filter((slug) => Boolean(getGameBySlug(slug))).slice(0, 4);

  const metadata: CourseMetadata = {
    courseId,
    palierId: palier.id,
    levelLabel: palier.level,
    type: course.type,
    typeLabel: course.type === "grammar" ? "Grammaire" : "Méthodologie",
    // Lecture (200 à 600 mots) plus quiz de dix questions : 7 minutes au niveau A1, un peu plus ensuite.
    estimatedMinutes: courseId === 60 || courseId === 70 ? 25 : palier.id > 5 ? 18 : 8 + palier.id,
    summary,
    learningGoals: advancedGoals[courseId] ? [advancedGoals[courseId].goal, summary] : matchedRule?.learningGoals ?? defaultGoals,
    focusTags,
    recommendedGameSlugs,
  };
  metadataByCourse.set(courseId, metadata);
  return copyMetadata(metadata);
}

export function getRecommendedGamesForCourse(courseId: number) {
  return getCourseMetadata(courseId).recommendedGameSlugs
    .map((slug) => getGameBySlug(slug))
    .filter((game): game is NonNullable<typeof game> => Boolean(game));
}
