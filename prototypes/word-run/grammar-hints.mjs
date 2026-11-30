// One short reading cue for each lesson used by the gate builder.
const hints = [
  "",
  "Repère le sujet. La forme du verbe change selon que l’on parle de soi, d’une personne ou de plusieurs.",
  "L’action se déroule sous tes yeux. Cherche le sujet, puis les deux éléments de la forme en cours.",
  "C’est une habitude. Au présent, regarde si le sujet peut être remplacé par he, she ou it.",
  "Cherche l’indice de temps. L’action se répète-t-elle ou se déroule-t-elle juste maintenant ?",
  "Lis la réponse si elle est donnée. Sinon, regarde le sujet et le verbe pour commencer la question.",
  "Pour nier une habitude, accorde l’auxiliaire avec le sujet. Le verbe qui suit garde sa forme de base.",
  "Le mot manquant désigne-t-il le propriétaire, la personne qui agit ou celle qui reçoit l’action ?",
  "Compte ce que l’on trouve dans ce lieu. Un seul objet ou plusieurs ? Cela change la forme du verbe.",
  "Cherche si la phrase affirme, nie, interroge ou propose quelque chose. Puis regarde le nom.",
  "L’objet est-il présenté pour la première fois ou déjà identifié ? Écoute aussi le premier son du nom.",
  "L’action est terminée et datée. Retrouve la forme du verbe au passé.",
  "Distingue l’action qui était en cours et l’événement bref qui s’est produit.",
  "C’était une habitude qui a disparu. Dans cette construction, le verbe de l’habitude reste à la base verbale.",
  "Il s’agit d’un projet. Retrouve l’ordre des mots du futur de l’intention et regarde le sujet.",
  "La phrase parle d’une capacité. Repère le mot déjà présent juste avant ou après le blanc.",
  "Interdiction, obligation ou liberté de choisir ? Cherche aussi si la contrainte est passée ou actuelle.",
  "Il s’agit d’un conseil. Regarde si to est déjà présent et garde le verbe d’action à la forme de base.",
  "Compare-t-on deux éléments ou distingue-t-on un élément dans tout un groupe ?",
  "Peut-on compter ces choses une par une ? Observe aussi si le nom est pluriel.",
  "Relis les deux actions. La seconde explique-t-elle la première, en découle-t-elle ou situe-t-elle son moment ?",
  "Un événement passé a un effet maintenant. Repère l’auxiliaire et retrouve le participe passé.",
  "La personne parle d’une expérience de sa vie. Cherche si le blanc porte sur le moment ou sur le verbe.",
  "Le groupe de mots qui suit indique-t-il une durée entière ou le moment où elle a commencé ?",
  "L’activité a commencé plus tôt et dure encore. Observe les auxiliaires et la terminaison du verbe d’activité.",
  "Lis la réponse à la question. Donne-t-elle une durée entière ou le point de départ ?",
  "Un moment passé précis est indiqué. Dans une question, regarde aussi si l’auxiliaire porte déjà le passé.",
  "Quelqu’un décide sur le moment ou fait une promesse. Après l’auxiliaire, le verbe garde sa base.",
  "La personne donne-t-elle un avis sur l’avenir ou voit-elle déjà un signe de ce qui va arriver ?",
  "L’idée est possible mais incertaine. Cherche si le blanc ouvre la phrase ou accompagne directement un verbe.",
  "Est-ce excessif ou suffisant ? Regarde si le blanc accompagne un adjectif ou une quantité.",
  "C’est une possibilité réelle. Distingue la condition après if de sa conséquence future.",
  "Imagine une situation différente de la réalité. Distingue l’hypothèse après if de son résultat.",
  "Le sujet reçoit l’action. Cherche le temps et le nombre du sujet, puis la forme du participe passé.",
  "Le sujet reçoit l’action. Est-elle en cours maintenant ou son résultat dure-t-il depuis un moment ?",
  "Quelqu’un rapporte des paroles plus tard. Observe le temps d’origine et si un destinataire suit le verbe.",
  "Une question est rapportée. Après le mot interrogatif, place le sujet avant le verbe.",
  "Cherche le rôle du mot qui relie les deux idées. Renvoie-t-il à une personne, une chose ou un propriétaire ?",
  "Dans la petite proposition, qui fait l’action ? Un pronom complément peut parfois disparaître.",
  "Observe le premier verbe. Ici, le verbe qui décrit l’activité prend la terminaison -ing.",
  "Il s’agit d’une décision, d’une offre, d’une promesse ou d’une action réussie. Retrouve la forme de l’infinitif.",
  "Imagine que le passé a été différent. Après if, situe l’action avant son résultat hypothétique.",
  "Regrette-t-on un fait passé ou souhaite-t-on une situation différente aujourd’hui ?",
  "À la date future indiquée, l’action sera-t-elle encore en cours ou déjà achevée ?",
  "Deux moments sont dans le passé. Repère ce qui était déjà terminé lorsque le second événement a eu lieu.",
  "On déduit ce qui s’est passé. Repère le degré de certitude et le participe passé de l’action.",
  "Quelqu’un d’autre réalise le service. Après l’objet, cherche la forme qui exprime l’action subie.",
  "Les idées s’opposent. Le blanc précède-t-il une proposition, un nom ou une phrase indépendante ?",
  "Repère la préposition juste avant le blanc. Comment transforme-t-on le verbe en nom d’activité ?",
  "Lis le verbe avec sa particule comme une expression. Si l’objet est un pronom, vérifie où il se place.",
  "Relis le sens de l’expression entière dans la situation. La particule peut changer le sens du verbe.",
];

export function grammarHintForCourse(course, sentence = "") {
  const answer = sentence.match(/\[([^\]]+)\]/)?.[1].toLowerCase();
  if (course === 6 && /\[(?:isn't|aren't)\]/i.test(sentence)) return "La phrase décrit un état ou un lieu. Repère le sujet et accorde la forme négative de be.";
  if (course === 1) {
    if (/\bgot\b/i.test(sentence)) return "Cherche qui possède l’objet. Avec have got, la forme change pour une seule personne comme Sam.";
    if (/\byour boots\b/i.test(sentence)) return "Boots est le sujet de la question. Il y a deux chaussures : pense à la forme de be qui accompagne they.";
    if (/\bI \[/i.test(sentence)) return "La personne parle d’elle-même. Redis dans ta tête le début de la phrase avec I et le verbe be.";
  }
  if (course === 7) {
    if (["mine", "theirs"].includes(answer)) return "Le nom de l’objet est déjà connu. Le pronom possessif remplace tout le groupe nominal.";
    if (["my", "their"].includes(answer)) return "Un nom suit le blanc. Il faut le déterminant qui indique à qui appartient l’objet.";
    if (["me", "them"].includes(answer)) return "La personne reçoit l’action du verbe. On emploie le pronom complément.";
    return "Le pronom est le sujet du verbe qui suit. Il désigne la personne ou les personnes qui agissent.";
  }
  if (course === 18 && ["better", "best"].includes(answer)) {
    return answer === "best" ? "On distingue un élément de tout un groupe. Le superlatif de good est irrégulier." :
      "On compare deux éléments. Good et well ont le même comparatif irrégulier.";
  }
  if (course === 25) {
    if (answer === "how far") return "La réponse donne une distance. La question doit donc porter sur la distance parcourue.";
    if (answer === "how many") return "La réponse est un nombre et le nom est au pluriel. On demande combien d’éléments il y a.";
    if (answer === "how long") return "La réponse indique une durée ou une date de début. La question demande depuis combien de temps.";
    if (answer === "ago") return "Le groupe de durée précède le blanc. On compte à rebours depuis maintenant vers un moment passé.";
  }
  if (course === 35 && ["said", "told"].includes(answer)) {
    return answer === "told" ? "Tell prend directement la personne à qui l’on parle. Ici, le destinataire vient juste après le verbe." :
      "Say peut introduire directement les paroles rapportées. La construction avec tell demanderait d’indiquer à qui on parle.";
  }
  if (course === 36 && answer === "if") return "La question d’origine appelle oui ou non. On l’introduit au discours indirect avec if ou whether.";
  if (course === 37 && answer === "whose") return "Le nom qui suit appartient à la personne mentionnée. Le relatif doit exprimer cette possession.";
  if (course === 43 && answer === "have") return "L’action sera achevée à l’échéance indiquée. Le futur antérieur se forme avec will have et le participe passé.";
  if (course === 44 && answer === "had") return "Un fait était déjà accompli au moment d’un autre fait passé. Le past perfect situe le premier plus tôt.";
  if (course === 46) return "Le sujet demande à quelqu’un de réaliser un service. Après have et l’objet concerné, le participe passé indique ce que cet objet subit.";
  return hints[course] ?? "Lis d’abord la phrase entière, puis observe les mots de chaque côté du blanc.";
}

// The first grammar gate gives a short worked example at the selected level.
// Returning learners with an outstanding sentence see that sentence first.
export const openingGrammar = [
  [1, "We ___ at the harbour.", "are", ["is", "am"], "I am on the boat. They are on the boat.", "We désigne plusieurs personnes, comme they.", "Nous sommes au port."],
  [1, "The book ___ on my desk.", "is", ["am", "are"], "My bag is here. My shoes are here.", "Compte les livres, puis choisis la forme de be.", "Le livre est sur mon bureau."],
  [2, "Yesterday Maya ___ the ferry.", "took", ["takes", "take"], "Today I go home. Yesterday I went home.", "Yesterday situe le trajet dans le passé. Take est irrégulier.", "Hier, Maya a pris le bac."],
  [2, "The studio was ___ than the hall.", "smaller", ["smallest", "small"], "My room is warmer than yours.", "Than introduit le deuxième lieu de la comparaison.", "Le studio était plus petit que la salle."],
  [3, "Sam has lived here ___ three years.", "for", ["since", "ago"], "I’ve worked here since June, for six months.", "Three years indique une durée.", "Sam habite ici depuis trois ans."],
  [3, "We’ve known Maya ___ 2024.", "since", ["for", "during"], "I’ve waited for an hour, since noon.", "2024 indique le point de départ.", "Nous connaissons Maya depuis 2024."],
  [4, "If it rains tomorrow, we ___ stay inside.", "will", ["would", "had"], "If the sky clears, we will see the stars.", "La pluie est possible demain. Cherche la conséquence future.", "S’il pleut demain, nous resterons à l’intérieur."],
  [4, "These tapes ___ recorded here in 1990.", "were", ["was", "are"], "The first show was recorded here. Both shows were a success.", "These tapes est pluriel et 1990 situe l’enregistrement dans le passé.", "Ces bandes ont été enregistrées ici en 1990."],
  [5, "I wish I ___ checked the map yesterday.", "had", ["have", "would"], "She wishes she had taken an umbrella.", "Yesterday situe le regret dans le passé.", "Si seulement j’avais vérifié la carte hier."],
  [5, "___ the strong wind, the ferry sailed.", "Despite", ["Although", "Even"], "Despite the fog, the boat left on time.", "The strong wind est un groupe nominal. Il exprime un obstacle.", "Malgré le vent fort, le bac est parti."],
  [6, "By the time we arrived, the band ___ left.", "had", ["has", "would"], "When I arrived, the lights had already gone out.", "Le départ du groupe précède notre arrivée.", "Quand nous sommes arrivés, le groupe était déjà parti."],
  [6, "The presenter asked where the guests ___.", "were", ["were they", "are they"], "‘Where is Sam?’ She asked where Sam was.", "Dans la question rapportée, le sujet the guests précède le verbe.", "La présentatrice a demandé où se trouvaient les invités."],
  [7, "The lens is still sealed. It ___ have been used.", "can’t", ["must", "should"], "The safe was empty. The key can’t have been inside.", "Le scellé intact rend impossible une utilisation antérieure.", "L’objectif est encore scellé. Il ne peut pas avoir servi."],
  [7, "By next June, the team will ___ mapped every star on its list.", "have", ["be", "had"], "By Friday, we will have tested every lens.", "By next June fixe une échéance. L’action sera achevée à cette date.", "D’ici juin prochain, l’équipe aura cartographié toutes les étoiles de sa liste."],
];

// Preserve the French situation where it affects the answer, while giving the
// learner a clean English sentence to complete. Some prompts have two cues.
const readingCues = new Map([
  ["The bell ___ continuously when I entered.", "La sonnerie était déjà en cours à mon arrivée."],
  ["Snow ___ steadily when the bus arrived.", "Il neigeait déjà à l’arrivée du bus."],
  ["On school days she ___ show her pass.", "Parle du règlement actuel."],
  ["He ___ carry an ID card every day.", "Parle d’une obligation actuelle."],
  ["Do we have ___ blankets for everyone?", "Demande si la quantité suffit."],
  ["Every morning our milk ___ delivered by bike.", "Décris notre habitude actuelle."],
  ["These posters ___ printed here every Monday.", "Décris ce qui se fait chaque semaine en ce moment."],
  ["Today every label ___ checked by hand.", "Décris la méthode actuelle."],
]);

export function splitGrammarCue(prompt) {
  const cueStart = /^(?:Première mention|Voici |Les oiseaux |Une seule |Indique |Le petit-déjeuner |Complète |Réponds |C’est |Entrée |Donne |Marque |Propose |Action |D’abord |La séance |Deux actions |Pour dire |Le téléphone |Tu te proposes|Une promesse|Décision |Un service|Promets |Offre |Nous devons |On ne peut |Conseil |Rapporte |Question oui\/non|Regret |Souhait |Déduction |Impossibilité|Simple possibilité|Reproche|Opposition|Cause|Conséquence|Compare |Concession|Condition|Former )/;
  const cues = [];
  let english = prompt;
  while (cueStart.test(english)) {
    const end = english.indexOf(". ");
    if (end < 0) break;
    cues.push(english.slice(0, end + 1));
    english = english.slice(end + 2);
  }
  // Both "doesn't open" and "isn't open" can describe an opening schedule.
  // Use an unambiguous verb or adjective for this auxiliary contrast.
  if (english === "The front door ___ open from outside.") english = "The front door ___ lock properly.";
  if (english === "The museum ___ open on Mondays.") english = "The museum ___ very busy on Mondays.";
  return { english, cue: cues.join(" ") || readingCues.get(english) || "" };
}
