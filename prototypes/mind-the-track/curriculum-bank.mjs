import { advancedGrammar, advancedNotes, advancedPractice, meaningSets, firstContrasts } from "./teaching-lines.mjs";

export const LEVELS = ["A1", "A2", "A2+", "B1", "B1+", "B2", "B2+"];
export const MODES = { grammar: "Grammaire", vocab: "Vocabulaire", audio: "Écoute" };

const lessons = [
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
];

const extras = [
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
];

export const fold = value => String(value).normalize("NFKC").replace(/[’‘]/g, "'").trim().toLowerCase();
export function parseCourse(value) {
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

export function compileGrammar(drills, courses, allowed) {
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
const ambiguousLines = [
  "The museum [isn't] open", "The front door [doesn't] open",
  "Look out of the window! Two foxes", "class going to build", "Did you see what I [saw]",
  "Your hands are full", "complète l’expression", "This path [use to]", "you packed too",
  "Do we have [enough] blankets", "There are [some] clean bowls", "Who [has] got my ruler",
  "I'm not tall [enough]", "Both teams [have] finished", "We [make] soup",
];

// Each timetable is a reviewed set of contrasting lexical domains. A word with another sense
// on an active line is filtered against its English AND French indexes before dispatch.
export const timetables = [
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
export const themeNames = {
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

export function compileVocabulary(topics, allowed) {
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

export function wordFilter(file) {
  const normalize = value => fold(value).replace(/[^\p{L}\p{N}']+/gu, " ").trim();
  const terms = file.split(/\r?\n/).map(s => normalize(s.replace(/#.*/, ""))).filter(Boolean);
  return text => {
    const words = " " + normalize(text) + " ";
    return !terms.some(term => words.includes(" " + term + " "));
  };
}

export function randomFrom(seed) {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}
export function shuffled(items, random) {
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

export function listeningHistory(openings = []) {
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

export function listeningDeck(round, history, random, limit=round.cards.length) {
  const bags=round.stations.map(station=>shuffled(round.cards.filter(c=>c.target===station.key),random)
    .sort((a,b)=>(history.heard.get(b.clip)||0)-(history.heard.get(a.clip)||0)));
  const deck=[];
  while (deck.length<limit && bags.some(bag=>bag.length)) {
    for (const bag of shuffled(bags,random)) if (bag.length && deck.length<limit) deck.push(bag.pop());
  }
  // Balance the destinations over the wave without giving away the next train's answer.
  return shuffled(deck,random);
}

export function makeWave(bank, mode, level, courseId, width, random, waveIndex = 0, previous = null, history = null) {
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
