// Each group of three rows is a set of alternatives. The context and the
// French sense distinguish them, even when all three fit grammatically.
// Course numbers refer to lib/courses/list and lib/courses/exercises.
const units = [
  // A1. Introducing yourself, family, pets, the school day (courses 1, 3, 7, 8).
  [1, "Ma famille et mes animaux", `mum|maman|This is my ___. I am her son.
dad|papa|This is my ___. I am his son.
friend|ami ou amie|We play together at school. Ben is my ___.
dog|chien|My ___ says 'woof' when I come home.
cat|chat|My ___ says 'meow' and sleeps on my bed.
owl|hibou|My ___ is a bird with big eyes. It flies at night.
sister|sœur|My parents have two children, my ___ and me. Her name is Sue.
brother|frère|My parents have two children, my ___ and me. His name is Leo.
grandma|mamie|My mum's mum is my ___.
pet|animal de compagnie|I have a little rabbit at home. It is my ___.
name|prénom|My ___ is Amy. What do people call you?
age|nombre d’années vécues|I am eleven. What is your ___?`],
  [1, "La journée et les horaires", `morning|matin|It is eight in the ___. Time for school!
afternoon|après-midi|It is three in the ___. School ends at four.
evening|soir|It is seven in the ___. We have dinner now.
wake up|se réveiller|I ___ when my alarm rings at seven.
get dressed|s’habiller|After my shower, I ___ and put on my shoes.
go to bed|aller se coucher|I am tired. It is time to ___.
breakfast|petit-déjeuner|I have ___ before school. Today it is milk and toast.
lunch|repas de midi|We eat ___ at school at twelve.
dinner|repas du soir|We have ___ at home at seven in the evening.
half past|et demie (l’heure)|It is 8:30. We say '___ eight'.
quarter past|et quart (l’heure)|It is 3:15. We say '___ three'.
quarter to|moins le quart|It is 4:45. We say '___ five'.`],
  [1, "Dans la classe", `pen|stylo|I write in blue ink with my ___.
ruler|règle pour tracer|I draw a straight line with my ___.
rubber|gomme|I use my ___ to clean a pencil mark off the page.
sit down|s’asseoir|Your chair is here. Please ___.
stand up|se lever|We are sitting. The teacher says, 'Please ___ now.'
come in|entrer|You are at the door. Please ___ and close it.
spell|épeler|Can you ___ your name? Say each letter.
read|lire|Open the book and ___ the story on page two.
draw|dessiner|Here is a pencil. Please ___ a picture of your cat.
bag|sac|I carry my books to school in my ___.
desk|bureau d’élève|I sit at my ___ and put my books on it.
board|tableau de classe|Our teacher writes our names on the ___ at the front.`],
  [1, "Jouer ensemble", `ball|ballon|Kick the ___ into the goal.
bike|vélo|My ___ has two wheels. I ride it to school.
kite|cerf-volant|My ___ is in the sky. I hold the string.
run|courir|In this race, we ___ as fast as we can.
swim|nager|Fish ___ in the water.
jump|sauter|Put your feet together and ___ over the line.
turn right|tourner à droite|To go to your right, ___ at the door.
turn left|tourner à gauche|To go to your left, ___ at the tree.
go straight|aller tout droit|Stay on this road. Do not turn. Just ___.
fast|rapide|The horse wins every race. It is very ___.
slow|lent|The little snail takes a long time. It is ___.
tall|grand en taille|Look up at the giraffe. It is very ___.`],
  [1, "Météo et petites habitudes", `sun|soleil|The ___ gives us light on a clear day.
rain|pluie|Take your umbrella. The ___ is coming down.
snow|neige|White ___ falls in winter. Let's make a snowman.
cold|qui a froid|I feel ___. Can I have my coat?
hungry|qui a faim|I feel ___. Can I have a sandwich?
thirsty|qui a soif|I feel ___. Can I have some water?
hat|chapeau|I put my ___ on my head.
shoe|chaussure|I put one ___ on my left foot.
coat|manteau|I wear a warm ___ over my jumper in winter.
key|clé|I open the front door with my ___.
cup|tasse|I drink hot milk from my ___.
bed|lit|At night I sleep in my ___.`],
  // A2. A past outing, plans, rules and comparisons (courses 11, 14–19).
  [2, "Une sortie avec la classe", `pack|faire ses bagages|We leave tomorrow. I must ___ my bag tonight.
book|réserver|We need a room. Let's ___ one before we leave.
cancel|annuler|The bus cannot come. We have to ___ our trip.
ticket|billet d’entrée|Show your ___ at the museum door.
map|plan des lieux|This ___ shows all the rooms in the museum.
guide|personne qui conduit la visite|Our ___ walks in front and tells us about the castle.
meet up|se retrouver|Let's ___ outside the station at nine.
get on|monter à bord de|The bus is here! Let's ___ it.
get off|descendre de|This is our stop. Let's ___ the bus here.
before|avant|Put on your shoes ___ you go outside.
during|pendant|We ate our sandwiches ___ the lunch break.
after|après|The trip ends at five. We go home ___ that.`],
  [2, "Sur la piste d’un dragon", `wing|aile|The little dragon cannot fly. Its left ___ hurts.
tail|queue d’un animal|The dog is happy. It moves its ___ from side to side.
teeth|dents|The dragon opens its mouth. I can see its white ___.
hide|se cacher|The dragon is coming. Let's ___ behind this wall!
follow|suivre|Walk behind me and ___ me into the cave.
carry|porter|The egg is too heavy. Can you ___ it for me?
path|sentier|Stay on the narrow ___ as you walk through the forest.
cave|grotte|The dragon lives inside a dark ___ in the mountain.
lake|lac|They swim in the big ___ near the castle.
quiet|silencieux|Be ___! The baby dragon is asleep.
brave|courageux|She is scared but helps the dragon. She is ___.
heavy|lourd|I cannot lift the bag. It is too ___.`],
  [2, "Faire équipe et demander de l’aide", `partner|partenaire de travail|There are two of us. Kim is my ___ for this task.
captain|capitaine d’équipe|Our team ___ wears a band on her arm.
winner|vainqueur|Tom finishes first. He is the ___.
wait|attendre|The light is red. We must ___ here.
choose|choisir|There are three doors. You must ___ one.
practise|s’entraîner à|We ___ passing the ball before each match.
lend|prêter|You forgot your pen. I can ___ you mine.
borrow|emprunter|I forgot my pen. Can I ___ yours?
keep|garder|This photo is for you. You can ___ it.
ready|prêt|We have our bags and coats. We are ___ to leave.
lost|perdu|I can't find the school. I think I am ___.
late|en retard|Class starts at nine. It's ten past. I'm ___.`],
  [2, "Une courte histoire", `at first|au début|___ I was afraid of Ben's dog. Now I like it.
at last|enfin, après une attente|We waited an hour. ___ the bus came!
at once|tout de suite|Come here ___! We need you now.
knock|frapper à la porte|The door is closed. Please ___ so I can hear you.
whisper|chuchoter|The baby is asleep. Please ___ when you speak.
shout|crier pour se faire entendre|The music is loud. You must ___ so I can hear you.
noise|bruit|We heard a strange ___ behind the door.
smell|odeur|Something is cooking. I know that ___!
shape|forme|This box has the ___ of a star.
afraid|qui a peur|I'm ___ of big dogs. Can you stay with me?
surprised|surpris|I did not expect a party. I was very ___.
proud|fier|My brother won the race. I'm ___ of him.`],
  [2, "Maison et collège", `tidy up|ranger|My room is a mess. I need to ___ before dinner.
try on|essayer un vêtement|Are these the right size? Can I ___ these boots?
look for|chercher|I can't find my keys. Can you help me ___ them?
break time|récréation|Lessons stop for fifteen minutes. It's ___.
homework|devoirs à faire chez soi|Our teacher gives us ___ to do after school.
uniform|tenue scolaire obligatoire|Everyone wears the same school ___ here.
upstairs|à l’étage au-dessus|My room is on the first floor. Come ___.
outside|à l’extérieur|It is sunny. Let's play ___ in the garden.
next door|dans la maison voisine|My friend lives ___. Our houses share a wall.
boots|bottes|The ground is wet. Put your ___ on your feet.
gloves|gants|My hands are cold. Where are my ___?
scarf|écharpe|She puts a warm ___ around her neck.`],
  // A2+. A visit, past experiences, telling a short story (courses 20–23, 26).
  [3, "Raconter une aventure", `footprint|empreinte de pas|A wet ___ on the floor showed where someone had walked.
feather|plume d’oiseau|A white ___ fell from the bird's wing.
scratch|griffure|The cat left a long ___ on my hand.
search|fouiller|We must ___ the whole room for the missing key.
unlock|déverrouiller|Turn the key to ___ the door.
escape|s’échapper|The dragon broke the lock and managed to ___.
towards|en direction de|The dog ran ___ me and stopped at my feet.
across|d’un côté à l’autre de|We swam ___ the lake to the other side.
along|le long de|We walked ___ the river without crossing it.
suddenly|soudain|Everything was quiet. Then ___ the door flew open.
luckily|heureusement|I lost my ticket. ___, my friend found it in time.
perhaps|peut-être|I am not sure who made the noise. ___ it was a cat.`],
  [3, "Un premier tournage", `actor|comédien|The ___ plays the father in our film.
director|personne qui dirige le film|The ___ tells the actors where to stand.
audience|public qui regarde|The ___ clapped after watching our film.
scene|partie d’un film qui forme un tout|In the final ___ of our film, the dragon flies home.
costume|tenue de scène|I play the king. My ___ includes a long red coat.
title|titre d’une œuvre|We need a ___ for our film. How about 'The Last Door'?
screen|écran|The picture on the ___ is too small to see.
button|bouton à presser|Press this red ___ to start the camera.
lens|objectif de caméra|Clean the ___ of the camera. The picture looks dirty.
record|enregistrer|Let's ___ her voice so we can listen to it later.
repeat|redire|I didn't hear your line. Could you ___ it?
pause|arrêter momentanément la lecture|Please ___ the video here. I want to look at this face.`],
  [3, "Conseils et travail en groupe", `advice|conseils|I don't know what to do. Can you give me some ___?
reason|raison|Tell us the ___ why you chose this ending.
example|exemple précis|Can you give one ___ of a film with a dragon in it?
explain|expliquer|Can you ___ this rule? I do not understand it.
agree|être d’accord|We both want the same ending. We ___ on that.
compare|comparer|Let's ___ the two posters. Which is easier to read?
in pairs|à deux|Work ___ so that everyone has one partner.
take turns|se relayer|Please ___ reading the lines: you first, then me.
on your own|tout seul|Try it ___ first. We can help you afterwards.
careful|prudent|Be ___ with this glass. It can break.
useful|utile|This map is really ___. It shows every street.
fair|équitable|Each team gets the same time. That seems ___.`],
  [3, "Voyages et expériences", `fare|prix du trajet|How much is the bus ___ for a child?
platform|quai de gare|Our train leaves from ___ six.
journey|trajet|The bus ___ from home to school takes an hour.
set off|se mettre en route|The walk takes all day, so let's ___ early.
come back|revenir|Enjoy your trip! When will you ___ home?
get lost|s’égarer|Take this map so you don't ___ in the woods.
abroad|à l’étranger|Last summer I went ___ for the first time, to Ireland.
nearby|tout près|The café is ___. It is only a minute's walk.
downhill|en descendant la pente|The path goes ___ from the hilltop to the village.
dry|sec|Leave your wet socks in the sun until they are ___.
deep|profond|Don't stand here. The water is two metres ___.
steep|raide|The path up is so ___ that we need to stop and rest.`],
  [3, "Se souvenir et communiquer", `remember|se souvenir de|I still ___ my first day at this school.
forget|oublier|Write down the time so you don't ___ it.
remind|rappeler quelque chose à quelqu’un|Please ___ me to bring my ticket tomorrow.
miss|manquer un transport|Run! If we wait, we'll ___ the last bus.
reach|atteindre|Keep walking until you ___ the top of the hill.
cross|traverser|Look both ways before you ___ this street.
message|petit mot envoyé|She sent a ___ to say she was running late.
reply|réponse à un message|I asked him a question but got no ___.
address|adresse postale|Write the street number in the ___ on the envelope.
already|déjà|No food for me, thanks. I've ___ had lunch.
yet|encore, dans une négation|The show hasn't started ___. We have time.
ever|déjà, dans une question d’expérience|Have you ___ spent a night in a tent?`],
  // B1. Reporting an event, giving reasons and imagining choices (courses 29–37).
  [4, "Construire le suspense", `clue|indice d’enquête|The torn ticket was our first ___ to the stranger's identity.
witness|témoin d’une scène|One ___ saw the bike crash and called for help.
suspect|personne soupçonnée|Police questioned their main ___ but let him go.
notice|remarquer|Did you ___ the open window? It was shut before.
pretend|faire semblant|For this scene I have to ___ to be asleep.
vanish|disparaître|The magician made the ring ___ from the table.
relieved|soulagé|When I found the missing child I felt ___.
suspicious|méfiant|The stranger knew my name. That made me ___.
startled|saisi par surprise|I was ___ by a sudden knock on the window.
otherwise|sinon|Keep your torch on. ___, we might lose the path.
meanwhile|pendant ce temps|Tom checked the garden. ___, Sara searched upstairs.
eventually|finalement, au bout d’un moment|After hours of looking, we ___ found the missing key.`],
  [4, "Du scénario au montage", `script|texte d’un film|Every line the actors say is written in the ___.
soundtrack|bande-son|The music on the film's ___ makes this scene feel sad.
subtitle|ligne de sous-titres|I couldn't hear her words, so I read the ___.
close-up|gros plan|Film a ___ of his face so we can see the tiny tear.
setting|lieu et époque du récit|The story's ___ is London in the winter of 1900.
ending|fin de l’histoire|We changed the ___ so that the lost child gets home.
edit|monter une vidéo|We need to ___ the film and remove two slow scenes.
rehearse|répéter avant de jouer|Let's ___ our lines before anyone starts filming.
upload|mettre en ligne|With everyone's permission, we can ___ the film to our site.
take part|participer|You can ___ in the film even if you don't want to act.
work out|trouver par le raisonnement|Use the clues to ___ which door the actor opened.
find out|apprendre en se renseignant|Let's ask the director to ___ when filming starts.`],
  [4, "Choix, règles et jeu collectif", `reward|récompense|Save the village and collect a ___ for your help.
skill|savoir-faire|You can improve this ___ by practising it every day.
rule|règle du jeu|You cannot touch the ball with your hands. That's a ___.
allow|autoriser|Does our school ___ pupils to film in the hall?
avoid|éviter|Let's leave early to ___ the heavy traffic.
suggest|proposer une idée|Can you ___ a different ending for our game?
advantage|avantage|Knowing the map gives our team an ___ over new players.
drawback|inconvénient|One ___ of this route is that it takes twice as long.
result|résultat|We won't know the final ___ until both teams finish.
take a risk|prendre un risque|It's dark, but crossing now could save time. Shall we ___?
make a choice|faire un choix|You cannot take both paths. You must ___.
keep a promise|tenir une promesse|I said I would help, and I always try to ___.`],
  [4, "Témoigner et informer", `headline|gros titre d’un article|The ___ above the article is short and in huge letters.
source|personne ou document à l’origine d’une information|Who gave you this news? I need to know your ___.
rumour|rumeur|Everyone repeats the story, but it may just be a ___.
describe|décrire|Can you ___ the bag? Tell me its colour and size.
warn|avertir d’un danger|The sign is there to ___ walkers about falling rocks.
deny|nier|Did he ___ taking the bike, or did he admit it?
opinion|avis personnel|I think the film is too long. That's my ___.
fact|fait qui se vérifie|The ticket says the show starts at six. That's a ___.
survey|enquête par questionnaire|In our ___, fifty pupils answered the same questions.
attach|joindre un fichier|Please ___ the photo to your email before sending it.
delete|supprimer|I sent my phone number by mistake. Please ___ the message.
share|partager avec d’autres|Can we ___ your poster with the other classes?`],
  [4, "Organiser un projet", `deadline|date limite|Friday is the ___ for sending in our films.
budget|somme prévue pour un projet|We have a ___ of fifty pounds for all the costumes.
schedule|programme horaire|The shooting ___ tells us when to film each scene.
arrange|organiser|Can you ___ a meeting so both teams can talk?
repair|réparer|The camera won't work. Can anyone ___ it?
replace|remplacer|This battery is dead. Let's ___ it with a new one.
in advance|à l’avance|The tickets sell out fast. Book them ___.
on purpose|exprès|It was no accident. She hid the key ___.
by chance|par hasard|We had no plans to meet. We met ___ at the station.
confident|sûr de soi|After three rehearsals, I feel ___ about my role.
confused|perdu dans les explications|These two instructions disagree. I'm ___.
patient|qui sait attendre|The bus is late. Be ___ for a few more minutes.`],
  // B1+. Evaluating choices, relating events, reporting speakers (courses 32–39, 47).
  [5, "Le joueur face à un dilemme", `outcome|issue d’une décision|The final ___ depends on which player opens the gate.
motive|raison d’agir|What was her ___ for hiding the map from her own team?
limit|limite à ne pas dépasser|There is a ___ of three objects per player.
give up|renoncer|I failed twice, but I refuse to ___ now.
carry on|poursuivre une activité|The lights went out, but the actors decided to ___.
hold back|retenir|She had to ___ a laugh during the serious scene.
trust|faire confiance à|He has always kept his word. I ___ him with the key.
blame|rendre responsable|Don't ___ Maya for the delay. It was my mistake.
deserve|mériter|Both teams worked hard. They ___ a fair chance.
at stake|en jeu|If the bridge falls, the whole village is ___.
in charge|aux commandes|Who is ___ of choosing the next team captain?
under pressure|sous pression|With ten seconds left, the last player felt ___.`],
  [5, "Le regard de la caméra", `angle|point de vue de la caméra|From this camera ___, the small chair looks huge.
prop|accessoire de scène|The old key is a ___ we made for the play.
footage|images déjà filmées|We watched the ___ from yesterday to choose the best shot.
frame|cadrer une image|Can you ___ the shot so both faces appear?
cut|couper au montage|We need to ___ two minutes from the final scene.
dub|doubler une voix|The actor will ___ the main character in English.
viewer|personne qui regarde un écran|A ___ at home wrote to ask how we filmed the scene.
reviewer|critique qui donne son avis|The ___ gave the play four stars in the paper.
performer|artiste sur scène|The last ___ on stage thanked the audience.
in focus|net à l’image|Her face is sharp and clear. It is ___ now.
off screen|hors champ|We hear her voice, but she stays ___.
on location|sur les lieux du tournage|They filmed ___ in the village where the story happened.`],
  [5, "Presse et vérification", `evidence|éléments de preuve|A rumour alone is not enough. We need ___ to support it.
claim|affirmation à vérifier|Before we repeat his ___, let's check whether it is true.
quote|citation exacte|Put this ___ in speech marks. Those were her exact words.
check|vérifier|Before you share the link, ___ the date and the author.
confirm|confirmer|Can a second witness ___ what the first one said?
correct|rectifier|The date in print is wrong. The paper must ___ it.
reliable|fiable|This source checks every story. We find it ___.
unlikely|peu probable|With no wind at all, a storm this minute seems ___.
relevant|pertinent|Keep only the details that are ___ to our question.
in public|en public|He shared his views ___, where anyone could hear them.
in private|en privé|She asked to speak ___, away from the cameras.
in writing|par écrit|Please confirm the agreement ___ so we can keep a copy.`],
  [5, "Suspense et chronologie", `flashback|retour en arrière dans un récit|A ___ takes us from the hero's trial back to his childhood.
twist|retournement de situation|The friend turns out to be the thief. That's the final ___.
threat|menace|The note said the bridge would burn. It was a ___.
overhear|entendre sans participer|In the next room, I could ___ their quiet conversation.
recognise|reconnaître|Her face had changed, but I could still ___ her voice.
suspect|soupçonner|I ___ he opened the door, but I can't prove it.
roughly|approximativement|The walk took ___ an hour. I wasn't watching the time.
directly|directement|Without stopping anywhere, we went ___ to the station.
deliberately|de façon intentionnelle|She knew the rule and broke it ___.
raise the alarm|donner l’alerte|If you see smoke, ___ so everyone can leave.
keep an eye on|surveiller|Could you ___ my bag while I buy the tickets?
lose sight of|perdre de vue|Walk close behind me so you don't ___ the guide.`],
  [5, "Échanger et négocier", `request|demande formulée|She wrote a formal ___ for permission to film in the hall.
offer|proposition d’aide|His ___ to lend us a camera solved our problem.
complaint|réclamation|The sound never worked. We sent the cinema a ___.
object|s’opposer|Several pupils ___ to the rule because it is unfair.
insist|insister|I must ___ on checking that everyone gets a turn.
admit|admettre|It took courage to ___ that the mistake was mine.
equal|égal en quantité|We gave both teams ___ amounts of time.
reasonable|raisonnable|An extra day seems like a ___ request after the power cut.
optional|facultatif|The extra scene is ___. You can leave it out.
in return|en échange|I'll lend you my camera. Could you lend me your mic ___?
in detail|en détail|Please describe the room ___, including all the furniture.
in common|en commun|We both love making films. That's one thing we have ___.`],
  // B2. Perspective, trust in reports, social choices and media (courses 35–36, 41–49).
  [6, "Vérifier un article", `attribute|attribuer une déclaration|Please ___ the remark to the person who actually made it.
verify|vérifier l’exactitude de|We should ___ the date against the original records.
disclose|révéler publiquement|The writer agreed to ___ who had paid for the trip.
coverage|traitement médiatique|We compared the two papers' ___ of the same march.
account|récit des faits|The witness gave a detailed ___ of what she had seen.
figure|chiffre cité|Does this ___ of 800 include adults as well as children?
credible|digne de foi|Her account seems ___ because two records support it.
partial|incomplet|With half the records missing, we have only a ___ picture.
outdated|qui n’est plus à jour|These figures are ___: the station closed five years ago.
cross-check|recouper|To ___ the claim, compare it with an independent report.
leave out|omettre|Don't ___ the date. It changes the meaning of the quote.
sum up|résumer|In one sentence, ___ the speaker's main argument.`],
  [6, "Citoyenneté et décisions", `ballot|bulletin de vote|Each voter marked a paper ___ and put it in the box.
turnout|taux de participation|More people voted this year, so ___ was higher.
pledge|engagement solennel|The candidate signed a ___ to publish all meeting notes.
consult|demander l’avis de|Before changing the rules, ___ the pupils they affect.
enforce|faire appliquer|Who will ___ the new rule if a team breaks it?
amend|modifier un texte|The council voted to ___ one sentence in the proposal.
equal access|égalité d’accès|Free equipment gives every team ___ to the tools.
public funding|financement public|The project relies on ___ from the local council.
informed consent|accord donné en connaissance de cause|Before filming pupils, we must obtain their ___.
put forward|soumettre une idée|Any pupil can ___ a suggestion at the meeting.
carry out|mener à bien|We won the vote. Now we must ___ the planned changes.
turn down|refuser une proposition|The players may ___ this offer if the terms are unfair.`],
  [6, "Récit et choix de mise en scène", `portray|donner une image de|How does the film ___ the newcomer, as a threat or a friend?
imply|laisser entendre|Without saying it directly, the last line seems to ___ blame.
reveal|dévoiler|Keep the ending secret. Don't ___ who owns the key.
buildup|montée progressive|The long silence creates a slow ___ of tension.
contrast|différence mise en relief|The bright set creates a sharp ___ with the sad music.
pace|rythme du récit|Shorter shots increase the ___ of the chase.
unease|malaise diffus|An empty chair at dinner gives the scene a sense of ___.
relief|soulagement|Hearing that everyone was safe brought enormous ___.
betrayal|trahison|The friend gave their secret away. It felt like ___.
point of view|point de vue narratif|Told by the younger sister, the story adopts her ___.
turning point|moment décisif|The first public apology was a ___ in the debate.
loose end|élément resté sans réponse|We never learn who sent the note. That is a ___ in the plot.`],
  [6, "Arguments et conséquences", `weigh|peser le pour et le contre de|Before choosing, we need to ___ the costs against the benefits.
justify|justifier|Which facts can you use to ___ your conclusion?
challenge|contester|You may ___ the result if you can show a counting error.
priority|ce qui passe en premier|Everyone's safety is our top ___, even if filming takes longer.
trade-off|compromis entre deux bénéfices|Less time in traffic means higher fares. That's the ___.
shortfall|manque à gagner|Tickets raised £80 of the £100 needed, leaving a £20 ___.
fairness|caractère équitable|Equal speaking time for all teams is a matter of ___.
privacy|respect de la vie privée|Blurring the child's face protects her ___.
ownership|fait d’être propriétaire|Who may sell the footage? That depends on its ___.
rule out|écarter une possibilité|The clear video allows us to ___ an accidental fall.
bring about|provoquer un changement|Can one petition ___ a change in school policy?
follow up|donner suite à|The editor promised to ___ the reader's complaint.`],
  [6, "Vie de groupe et travail", `backlash|vive réaction hostile|The sudden ban prompted a ___ from angry residents.
incentive|mesure qui incite à agir|Free tickets gave people an ___ to try the new bus.
obstacle|ce qui empêche d’avancer|The licence fee was the main ___ to screening our film.
allocate|répartir des ressources|We need to ___ a small budget among the three teams.
monitor|suivre régulièrement|Volunteers will ___ the noise level during the event.
resolve|régler un différend|A neutral coach helped the two teams ___ their dispute.
flexible|qui peut s’adapter|The timetable is ___, so we can move the meeting to Friday.
binding|qui engage les parties|Once signed, the agreement is ___ for both groups.
temporary|provisoire|The closure is ___. The hall reopens next week.
seek feedback|solliciter des retours|Show a rough cut first to ___ from the audience.
meet a deadline|respecter une date limite|We worked late to ___ set by the film festival.
take the lead|prendre la direction|Nobody was organising the group, so Jo offered to ___.`],
  // B2+. Weighing sources, reconstructing events and defending a reading
  // of a text or film (courses 36, 41, 43–45, 47, 49–50).
  [7, "Nuancer ce que l’on sait", `alleged|présumé, sans preuve établie|The report describes an ___ breach that is still under investigation.
disputed|contesté par les parties|The court must decide who owns the ___ strip of land.
verified|confirmé après vérification|Use only ___ figures that have been checked against the records.
caveat|réserve à garder à l’esprit|The result looks promising, with one ___: only ten people took part.
premise|idée de départ d’un raisonnement|Her conclusion rests on the ___ that both accounts are independent.
inference|conclusion tirée d’indices|Calling the speaker angry is an ___ from her tone, not a quote.
qualify|nuancer une affirmation|You need to ___ 'everyone' here: three pupils disagreed.
retract|retirer publiquement une affirmation|The paper agreed to ___ an accusation it could no longer support.
uphold|confirmer une décision en appel|The appeal panel may ___ the original decision or overturn it.
at face value|sans remettre en question|The author is joking. Don't take that sentence ___.
on balance|tout bien considéré|Both routes have risks, but ___ the first seems safer.
for the record|pour que ce soit consigné|Let me state, ___, that I disagreed with the final wording.`],
  [7, "Lire entre les lignes", `subtext|sens implicite d’un dialogue|They talk about the weather, but the ___ is their broken friendship.
payoff|aboutissement d’une préparation narrative|The old key finally opens the door. That is the ___ for the opening scene.
backstory|passé d’un personnage|A childhood photograph hints at the detective's ___.
evoke|faire naître une impression|How does the soundtrack ___ a sense of approaching danger?
depict|représenter dans une œuvre|The murals ___ families arriving at the station in 1940.
withhold|retenir volontairement une information|The narrator chooses to ___ the name until the final page.
detached|distant sur le plan affectif|The voice stays ___, describing a tragedy without a hint of emotion.
guarded|prudent dans ses propos|Pressed for an answer, the witness remained ___ and offered few details.
blunt|direct, sans ménagement|Her reply was ___: 'Your plan will fail.'
read into|voir dans un détail plus que prévu|Be careful what you ___ that pause. He may simply be tired.
hint at|faire discrètement allusion à|The empty frames ___ a loss the narrator never names.
play down|minimiser l’importance de|The cheerful music seems to ___ the risk the child is taking.`],
  [7, "Comparer des versions", `omission|information passée sous silence|Leaving out the date was a serious ___ in the account.
overlap|partie commune de deux récits|The two reports describe the same meeting. That is their only ___.
mismatch|écart entre deux éléments censés correspondre|There is a ___ between the spoken words and the printed subtitles.
distort|déformer le sens de|Cutting away the answer can ___ what the speaker meant.
endorse|approuver publiquement|Quoting a view does not mean you ___ it.
concede|admettre un point à son adversaire|Even the critic had to ___ that the final figures were accurate.
first-hand|recueilli directement|She heard the speech herself and gave us a ___ account.
selective|qui ne retient que certains éléments|Quoting only the best results makes the account ___.
tentative|encore incertain|These early findings support a ___ conclusion that could change.
look into|examiner de près|Editors promised to ___ the conflicting dates before reprinting.
piece together|reconstituer à partir de fragments|We used three diaries to ___ what happened that night.
brush aside|balayer sans examiner|We cannot ___ a serious objection just because time is short.`],
  [7, "Débattre d’une règle commune", `scope|champ d’application|Does the ban cover private messages? Its ___ is unclear.
loophole|faille permettant de contourner une règle|The rule bans phones, but a ___ still allows tablets.
safeguard|garantie contre un risque|Anonymous voting is a ___ against pressure from classmates.
outweigh|peser davantage que|Do the benefits of filming here ___ the risk to residents?
undermine|affaiblir progressivement|Hiding the decision could ___ public trust in the council.
reinforce|renforcer|The independent check helped ___ confidence in the figures.
consensus|accord général issu d’une discussion|After weeks of talks, the groups finally reached a ___.
dissent|désaccord exprimé|The chair invited those who opposed the plan to voice their ___.
mandate|autorité confiée par un vote|The election gave the new council a ___ to change the rules.
phase in|introduire par étapes|The school plans to ___ the new timetable over three terms.
opt out|choisir de ne pas participer|Consent is voluntary. Any family can ___ before filming starts.
step down|quitter officiellement ses fonctions|After two terms as chair, she decided to ___.`],
  [7, "Crédibilité et conséquences", `threshold|seuil à atteindre|How much proof do we need to publish? The editor sets a high ___.
setback|revers qui retarde un projet|Losing the only recording was a serious ___ for the project.
spillover|effet qui s’étend au-delà du cadre initial|The march helped nearby shops: an unexpected ___ from the event.
trace|retrouver la provenance de|Can you ___ this quotation back to its original interview?
redress|corriger une injustice|The new voting system aims to ___ the imbalance between classes.
foresee|prévoir une conséquence|Few people could ___ how quickly that small edit would spread.
plausible|crédible en l’état des éléments|The dates fit, so her explanation is ___ even without proof.
tenuous|peu solide, faiblement établi|One shared word makes a rather ___ link between the stories.
unfounded|dénué de fondement|The records proved the accusation was entirely ___.
hold up|résister à l’examen|Will their explanation ___ once we compare the two recordings?
fall short|ne pas atteindre un seuil|Two signatures would ___ of the ten required to call a vote.
bear out|confirmer par les faits|We checked the minutes to see if they ___ the witness's account.`],
  [1, "Repères dans la maison", `box|boîte|Put the pens in this small ___ and close the lid.
shelf|étagère|My books stand side by side on this ___.
bin|poubelle|I put my old banana skin in the ___.
ear|oreille|I hear with my left ___ and my right one.
leg|jambe|I stand on one ___ and lift my other foot.
arm|bras|She carries the baby in one ___.
egg|œuf|This ___ comes from a hen. We cook it for lunch.
tea|thé|I drink hot ___ with milk from this cup.
jam|confiture|I put red strawberry ___ on my bread.`],
  [1, "Emploi du temps", `maths|mathématiques|We learn to count in ___.
art|arts plastiques|We paint pictures in ___.
PE|éducation physique|We play football and run in ___.
now|maintenant|Please come here ___! We need you this minute.
today|aujourd’hui|Yesterday was Monday. ___ is Tuesday.
tomorrow|demain|Today is Wednesday, so ___ is Thursday.
old|vieux|Our dog is fifteen. He is very ___.
new|neuf|This book is ___. No one has opened it yet.
wet|mouillé|My hair is ___ after my shower.`],
  [2, "Règles et objectifs", `beat|battre un adversaire|We won 3–1. We managed to ___ the other team.
score|marquer un point|Kick the ball into the goal to ___ a point.
pass|faire une passe|Don't keep the ball. Please ___ it to me.
must|devoir, par obligation|It's a school rule. We ___ wear a blue shirt.
can|pouvoir, en avoir la capacité|I ___ swim a hundred metres. I learned last year.
should|devoir, comme conseil|You look tired. I think you ___ go to bed early.
corner|coin d’une pièce|My desk is in the ___ where two walls meet.
middle|milieu|Anna sits in the ___, with Sam on her left and Jo on her right.
front|avant d’un véhicule|The driver sits at the ___ of the bus.`],
  [2, "Organiser ses affaires", `list|liste|I write a shopping ___ so I remember what to buy.
pair|paire|One sock is not enough. I need a ___.
size|taille de vêtement|This coat is too small. Do you have a bigger ___?
pay|payer|How much do we need to ___ for the tickets?
save|économiser|I keep a few coins each week to ___ for a bike.
cost|coûter|The tickets ___ five pounds each.
together|ensemble|We don't walk alone. We walk ___.
alone|sans compagnie|Nobody came with me. I went ___.
again|encore une fois|I liked the game. Can we play ___?`],
  [3, "Lire et travailler", `meaning|sens d’un mot|I know how to spell this word, but what is its ___?
detail|petit élément précis|The writer mentions one small ___: the door has no handle.
ending|dénouement|The final page gives the story a happy ___.
aloud|à voix haute|Please read the sentence ___ so we can hear it.
clearly|distinctement|Speak ___ and let us hear every word.
instead|à la place|We have no blue paint. Let's use grey ___.
label|étiquette|Put a ___ with your name on your bag.
cover|couverture d’un livre|The picture on the book's ___ is a red dragon.
chapter|partie d’un livre|I finished the first ___ and turned to the next one.`],
  [3, "Conserver un souvenir", `ticket stub|partie du billet gardée après l’entrée|I kept my ___ after the concert as a souvenir.
postcard|carte postale|She wrote our address on a ___ with a beach photo.
diary|journal intime|I write what happened to me in my ___ every night.
promise|promettre|Please ___ you will bring the photos back tomorrow.
expect|s’attendre à|I didn't ___ a party. Your visit surprised me!
mind|voir un inconvénient à|Do you ___ closing the window? It's cold in here.
recently|il y a peu de temps|The new cinema opened ___, just two weeks ago.
twice|deux fois|We watched it ___, once on Friday and once on Sunday.
often|souvent|I don't go every day, but I go quite ___: three days a week.`],
  [4, "Une sortie au théâtre", `aisle|passage entre les rangées|Please keep the ___ clear so people can reach their seats.
row|rangée de sièges|We have three seats in the same ___, numbers 6 to 8.
exit|sortie d’un lieu|After the show, leave by the ___ beside the stage.
hire|louer du matériel|Our club can ___ a camera for the day.
refund|remboursement|The show was cancelled, and we got a full ___.
receipt|justificatif d’achat|Keep the ___ to prove that you paid for the tickets.
display|afficher|May we ___ the poster in your shop window?
collect|venir chercher|Your tickets are ready. You can ___ them at the door.
deliver|livrer|Can the shop ___ the costumes to our school?`],
  [4, "Changer le cours d’une histoire", `warn someone|prévenir quelqu’un d’un danger|If you see a loose board, ___ before they step on it.
take action|agir concrètement|Talking won't fix the broken gate. We must ___.
ask around|se renseigner auprès de plusieurs personnes|No one here knows. Let's ___ in the village.
dare|oser|The room was silent. I didn't ___ to open the door.
refuse|refuser de faire quelque chose|If they ask us to cheat, we will ___.
manage|réussir malgré la difficulté|The box is heavy, but I think I can ___ to lift it.
likely|probable|Look at those black clouds. Rain is ___ this afternoon.
possible|réalisable|With your help, it should be ___ to finish today.
certain|absolument sûr|She was there. I am ___ because I spoke to her.`],
  [5, "Participer à une discussion", `speaker|personne qui prend la parole|Each ___ has one minute to defend a view.
listener|personne qui écoute|A good ___ lets others finish before asking questions.
host|personne qui anime une émission|The radio ___ introduced the guests and opened the debate.
raise|soulever un sujet|May I ___ an issue nobody has mentioned yet?
respond|réagir à une remarque|Before we change topic, would you like to ___ to that point?
stress|insister sur un point|I want to ___ that sharing the photo is entirely optional.
initially|dans un premier temps|___, we agreed. Our opinions changed after we saw the costs.
equally|à parts égales|Divide the time ___, so both teams receive four minutes.
partly|en partie|We lost ___ because of the rain, but we also made mistakes.`],
  [5, "Choisir un itinéraire", `shelter|abri|We found ___ from the storm under a wide stone bridge.
warning|mise en garde|The sign carried a ___ about the weak bridge.
shortcut|raccourci|This ___ cuts ten minutes off our normal walk home.
attempt|tentative|We reached the top on our third ___ after failing twice.
effort|travail qu’on fournit|It took a lot of ___ to move the fallen tree off the path.
progress|progrès accomplis|At first we walked slowly, but soon we made good ___.
rough|irrégulier et accidenté|Wear strong shoes. The path is ___ and covered in rocks.
narrow|étroit|The bridge is so ___ that two bikes cannot pass.
remote|éloigné des lieux habités|The village is so ___ that the nearest shop is a day's walk.`],
  [6, "Ce que le montage fait au récit", `sequence|suite de plans|We moved the entire opening ___ to the end of the film.
voiceover|voix qui commente les images|We hear the narrator in ___ while the screen shows the empty school.
silence|absence complète de son|After the music ends, total ___ makes the room seem empty.
stage|mettre en scène|They asked two actors to ___ the argument for the camera.
adapt|adapter à un autre support|How would you ___ a two-page story for the stage?
extend|prolonger|We held the final shot to ___ the moment of suspense.
sustain|maintenir dans la durée|Can a single location ___ interest throughout the film?
heighten|intensifier|The sudden cut to black helps ___ the tension.
disrupt|interrompre le déroulement de|A comic scene here would ___ the steady buildup of fear.`],
  [6, "Réfléchir à ses choix", `option|possibilité parmi plusieurs|Keeping the gate open is one ___ the council could choose.
impact|effet produit|What ___ would closing this stop have on local families?
burden|charge difficile à supporter|Buying a new uniform is a financial ___ for some families.
prioritise|traiter en priorité|When time is short, we must ___ urgent repairs.
reassess|réexaminer une décision|New evidence forced us to ___ our original decision.
forewarn|avertir à l’avance|Please ___ nearby residents before the noisy scene is filmed.
assume|supposer sans avoir vérifié|Don't ___ the clip is recent just because it was posted today.
dismiss|écarter sans retenir|The council could not ___ her evidence without examining it.
back|appuyer publiquement|Will the other clubs ___ our request for a later bus?`],
  [7, "Interpréter une prise de parole", `assert|affirmer avec assurance|The speaker can ___ that the plan works, but where is the proof?
allude|faire indirectement référence|Why does the speech ___ to a promise without naming it?
reassure|rassurer|The final paragraph aims to ___ residents who fear closures.
stance|position défendue|Her ___ on free entry remained firm throughout the debate.
intent|but recherché|The words sound kind, but what was the speaker's ___?
insight|éclairage qui aide à comprendre|The letters offer fresh ___ into why the writer left.
convey|transmettre une idée|How does the actor ___ grief without saying a word?
counter|répondre à une objection|Use the two witness accounts to ___ the editor's objection.
invoke|invoquer à l’appui d’une idée|The speaker chose to ___ a past agreement to defend her claim.`],
  [7, "Enquête et publication", `leak|divulgation non autorisée|A ___ to the press made the secret plans public before the vote.
excerpt|court passage tiré d’une œuvre|The review printed a short ___ from the opening chapter.
caption|légende accompagnant une image|The image is real, but its ___ gives the wrong location.
audit|passer en revue de façon systématique|We asked an independent team to ___ the voting records.
amplify|accroître la portée de|Even mocking a rumour online can ___ it by reaching new readers.
revise|revoir à la lumière de faits nouveaux|The second interview led us to ___ our original interpretation.
on request|si l’on en fait la demande|The full records are available ___ from the editor.
in hindsight|avec le recul|___, the first warning seems obvious. We missed it at the time.
in isolation|pris séparément|Considered ___, that figure says little about the wider trend.`],
];

export function classroomVocabulary() {
  const lessons = [];
  const seenPrompts = new Set();
  for (const [level, topic, text] of units) {
    const rows = text.split("\n").map(line => line.split("|"));
    if (rows.length % 3 !== 0) throw new Error("Incomplete choice set in " + topic);
    for (let start = 0; start < rows.length; start += 3) {
      const choices = rows.slice(start, start + 3);
      if ([0, 1].some(field => new Set(choices.map(row => lexicalForm(row[field] || ""))).size !== 3)) {
        throw new Error("Repeated English option or French meaning in " + topic);
      }
      for (const target of choices) {
        const [en, fr, prompt] = target;
        if (target.length !== 3 || !en || !fr || prompt?.split("___").length !== 2) {
          throw new Error("Incomplete vocabulary scene in " + topic + " · " + en);
        }
        if (seenPrompts.has(prompt) || (" " + lexicalForm(prompt + " " + fr) + " ").includes(" " + lexicalForm(en) + " ")) {
          throw new Error("Repeated prompt or visible answer in " + topic + " · " + en);
        }
        seenPrompts.add(prompt);
        const decoys = choices.filter(choice => choice !== target).map(([other, meaning]) => [other, meaning]);
        lessons.push({ level, topic, en, fr, prompt, decoys });
      }
    }
  }
  return lessons;
}

// The other games include vocabulary for specialist hobbies and industries.
// These are poor options in a general-language runner at the indicated tier.
const specialistTerms = [
  "",
  "bootlace|wood glue|paint roller|work gloves|work boots|wooden board|sleeping mat",
  "bolt|trowel|hoe|lilac|turquoise|pearl grey|tent peg|mess tin|hook screw|wood shavings|ear defenders|paint thinner|drill bit|masking tape|spanner|chisel|maracas|nostril|knuckle|newt|waistcoat|earmuffs|magpie|tent pole|camp kitchen|camp bed|camp chair|seed packet|flowerbed|garden fork|plant label|beach flag|godfather|great-uncle|great-aunt|wristband",
  "kelp|mulch|buoy|washer|spanner|clamp|chisel|seedling|sapling|watering hose|prune|groundsheet|insect repellent|clove hitch|screwdriver|workbench|sandpaper|nebula|trackpad|headlamp|coach's whistle|footnote|lifeboat|blister|crutch|reed|pollen|sprain|wrestling|soil erosion",
  "axle|spirit level|pulley|reed bed|spring clamp|trailhead|ridge tent|guy rope|kindling|windbreak|limestone|ravine|grove|airlock|tuning fork|sensor|fixture|engraving|ointment|sift|blueprint|pawn|ward|clan|knob|trot",
  "gasket|torque|rootstock|threaded rod|ball bearing|ebb tide|deckhand|pruning shears|dew point|wind chill|zoning|crop rotation|germination|rivet|latency|thrust|docking|payload|perennial|seed tray|foghorn|bracket|garnish|fillet|poach|sear|caramelise|quorum|acquittal|urban sprawl|porthole|breakwater|barometer|binding agent|usurp|spurn|wield|wrath|mirth|jest|toil|whim|nook|reap|seabed|feign|lair|solace|thwart|taunt|homage",
  "", "",
].map(words => new Set(words.split("|").filter(Boolean)));

export function fitsRunnerVocabulary(level, en, fr) {
  const bare = en.toLowerCase().replace(/^(?:a|an|the)\s+/, "");
  if (specialistTerms[level].has(bare)) return false;
  // A computer file belongs in class discussion; a metalworking file does not.
  return !(level <= 3 && bare === "file" && /lime/.test(fr));
}

// French and English sometimes share an identical word. Retrieve it from
// the meaning, just as pupils do in the contextual questions.
const cognateClues = {
  age: "nombre d’années vécues", animal: "être vivant comme un chat ou un cheval",
  bus: "véhicule de transport collectif sur la route", cousin: "fils de mon oncle ou de ma tante",
  dragon: "créature ailée qui crache du feu", film: "histoire que l’on regarde au cinéma",
  fruit: "aliment comme la pomme ou la poire", hockey: "sport qui se joue avec une crosse",
  jungle: "forêt tropicale très dense", lion: "grand félin dont le mâle porte une crinière",
  long: "de grande longueur", minute: "soixante secondes", moment: "court instant",
  orange: "couleur entre le jaune et le rouge", page: "un côté d’une feuille de livre",
  panda: "ours noir et blanc de Chine", parent: "père ou mère", piano: "grand instrument à touches noires et blanches",
  pirate: "bandit qui attaque les bateaux", pizza: "plat rond italien garni de tomate",
  radio: "appareil pour écouter des émissions", robot: "machine qui exécute des gestes automatiquement",
  skis: "deux longues lames pour glisser sur la neige", sport: "activité physique comme la natation",
  table: "meuble sur lequel on mange", tennis: "sport de raquette avec une balle jaune",
  train: "véhicule qui transporte des voyageurs sur des rails", local: "qui vient de la région",
  menu: "liste des plats au restaurant", image: "dessin ou photographie", note: "court message écrit",
  match: "rencontre entre deux équipes", score: "nombre de points marqués", pause: "arrêter momentanément la lecture",
  guide: "personne qui conduit la visite", sauce: "préparation liquide qui accompagne un plat",
  olive: "petit fruit qui donne de l’huile", nature: "monde des plantes et des animaux",
  tunnel: "passage creusé sous terre", danger: "risque de se faire mal",
  scene: "partie d’un film qui forme un tout", source: "origine d’une information",
  message: "petit mot envoyé à quelqu’un", bandage: "bande de tissu posée sur une blessure",
  portrait: "tableau qui représente une personne", microphone: "appareil qui capte la voix",
  statue: "personnage sculpté", budget: "somme d’argent disponible pour un projet",
  vote: "choix exprimé lors d’une élection", verdict: "décision du tribunal",
  mentor: "personne expérimentée qui conseille quelqu’un", nuance: "différence de sens très fine",
  action: "acte accompli", reaction: "façon de répondre à un événement",
  creation: "fait d’inventer quelque chose", prediction: "annonce de ce qu’on pense qu’il arrivera",
  production: "fait de fabriquer ou de réaliser quelque chose", protection: "fait de mettre à l’abri d’un danger",
  interpretation: "sens que l’on donne à un texte", persuasion: "fait d’amener quelqu’un à changer d’avis",
  perception: "manière de ressentir ou de comprendre quelque chose",
  perceptible: "que l’on peut remarquer", imperceptible: "trop discret pour être remarqué",
  argument: "raison avancée pour défendre une idée",
};

function lexicalForm(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function retrievalGloss(en, fr, sceneGloss) {
  const answer = " " + lexicalForm(en) + " ";
  if (!(" " + lexicalForm(fr) + " ").includes(answer)) return fr;
  // For polysemous nouns, keep the sense selected by the source.
  if (en.toLowerCase() === "orange" && !/couleur/.test(fr)) return "agrume rond qu’on mange ou qu’on presse";
  return sceneGloss || cognateClues[en.toLowerCase()] || null;
}

// Some short exercise sentences in the Enigma material use the past tense
// before the A1 unit has introduced it. Keep their vocabulary in the present.
const beginnerScenes = {
  "The taxi driver left a melon and a plum on the kitchen table.": "A taxi is outside. A melon and a plum are on the table.",
  "I packed a kiwi and a small bag of flour for our cooking lesson.": "I have a kiwi and some flour for our cooking lesson.",
  "I left one boot under the sofa and my cap in the drawer.": "One boot is under the sofa and my cap is in the drawer.",
  "She put the teapot on a tray and carried it outside.": "She puts a teapot and two cups on the tray.",
  "A woman with a red bag showed us a safe place to cross.": "A woman shows us a safe place to cross the road.",
  "This is my cup, and that is the one you left here.": "This is my cup here. Is that your cup over there?",
  "These are my drawings, but those belong to my sister.": "These are my pictures here. Are those yours over there?",
  "Where did you put your gloves?": "Where are your gloves? Look in the bag.",
  "The kitten hid under the seat and peeped over my bag.": "The kitten sits under the seat and looks over my bag.",
  "I only want one pear, but my brother would also like a plum.": "I only want a pear. My brother also wants a plum.",
  "I am very glad you found the right box.": "This box is very big. Is it the right box for your toys?",
  "We got on the wrong bus and had to walk back.": "We are on the wrong bus. This bus goes to the zoo!",
};

export function runnerScene(level, original) {
  const sentence = level === 1 ? beginnerScenes[original] || original : original;
  // An on-level answer is little help if decoding the rest needs workshop
  // or botany jargon. Keep these sentences in the source game.
  const words = sentence.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g) || [];
  return words.some(word => specialistTerms[level].has(word)) ? null : sentence;
}
