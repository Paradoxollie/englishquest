// Each cue names the same sense as its French gloss. Choices come from the same set.
export type ExpressionSet = readonly [string, 6 | 7, string];

export const expressionSets: readonly ExpressionSet[] = [
  ["La presse", 6, `the latest issue|le dernier numéro|the newest edition
an issue|un problème|a difficulty
a source|une source d’information|a provider of information
the headline|le titre de l’article|the title above a story
an editorial|un éditorial|the newspaper’s opinion
a readership|un lectorat|a publication’s readers
a press release|un communiqué de presse|an official announcement
a correspondent|un correspondant de presse|a reporter based elsewhere
a byline|la signature d’un article|the writer’s name
a news outlet|un média d’information|a news organisation`],
  ["Enquête", 6, `an account|un récit des faits|a version of events
a statement|une déclaration|a formal announcement
evidence|des éléments de preuve|facts supporting a case
a claim|une affirmation à vérifier|an assertion
an eyewitness|un témoin oculaire|someone who saw it
a lead|une piste d’enquête|a clue to follow
a fingerprint|une empreinte digitale|a mark from a finger
a suspect|une personne soupçonnée|a possible offender
a motive|un mobile|a reason for acting
a breakthrough|une avancée décisive|a major step forward`],
  ["Au travail", 6, `a shift|une période de travail|a stretch of working time
a deadline|une date limite|the latest time allowed
a vacancy|un poste vacant|an unfilled job
a fee|des honoraires|a professional charge
a payslip|une fiche de paie|a record of earnings
sick leave|un congé maladie|time off for illness
a workload|une charge de travail|the amount of work
a referee|une personne qui recommande un candidat|a job applicant’s reference
a notice period|un préavis|time before leaving a job
a cover letter|une lettre de motivation|a job application letter`],
  ["Prendre une décision", 6, `weigh up|peser le pour et le contre|consider the options
rule out|écarter une possibilité|exclude a possibility
put off|remettre à plus tard|delay until later
carry out|mener à bien|perform a task
bring forward|avancer une date|move to an earlier date
draw up|rédiger un document|prepare a written plan
turn down|refuser une proposition|reject an offer
look into|examiner une question|investigate a matter
opt out|choisir de ne pas participer|choose not to join
stick to|s’en tenir à|keep to a plan`],
  ["À la radio", 6, `a broadcast|une émission diffusée|a transmitted programme
a transcript|une transcription|a written record of speech
a rehearsal|une répétition avant le spectacle|a practice performance
a listener|un auditeur ou une auditrice|someone tuning in
airtime|du temps d’antenne|time on air
a sound check|une balance sonore|a test of audio levels
live coverage|une retransmission en direct|reporting as events happen
a voice-over|une voix hors champ|off-screen narration
a recording booth|une cabine d’enregistrement|a room for recording
a jingle|un indicatif musical|a short musical signature`],
  ["Au spectacle", 6, `a standing ovation|une ovation debout|applause on one’s feet
a curtain call|un salut de fin de spectacle|the cast’s final bow
an understudy|une doublure de théâtre|a substitute actor
a backstage pass|un laissez-passer pour les coulisses|access behind the stage
a dress rehearsal|une répétition générale en costumes|the final costumed practice
a prop|un accessoire de scène|an object used on stage
stage fright|le trac|fear of performing
a sold-out show|un spectacle à guichets fermés|a show with no seats left
a set designer|un décorateur de théâtre|the stage scenery designer
an intermission|un entracte|a break in the show`],
  ["Vie quotidienne", 6, `make ends meet|joindre les deux bouts|manage on your income
set aside|mettre de côté|save for later
a refund|un remboursement|money given back
a household budget|un budget familial|a family spending plan
a bargain|une bonne affaire|a very good deal
an overdraft|un découvert bancaire|a negative bank balance
an instalment|un versement échelonné|one part of a payment
a down payment|un acompte|an initial payment
a price tag|une étiquette de prix|a label showing the cost
a receipt|un ticket de caisse|proof of purchase`],
  ["Déplacements", 6, `a detour|un détour|a longer alternative route
a stopover|une escale|a break between flights
a fare|un tarif de transport|the cost of a journey
a delay|un retard|a late arrival
a crossing|une traversée|a trip across water
a boarding pass|une carte d’embarquement|a document to board a flight
a round trip|un aller-retour|a journey there and back
a one-way street|une rue à sens unique|a street with one direction
a lay-by|une aire d’arrêt en bord de route|a roadside stopping place
carpooling|le covoiturage|sharing a car journey`],
  ["Vie citoyenne", 6, `a ballot paper|un bulletin de vote|a voting slip
a polling station|un bureau de vote|a place to vote
voter turnout|la participation électorale|the proportion who voted
a landslide victory|une victoire écrasante|a win by a huge margin
an opinion poll|un sondage d’opinion|a survey of public views
a public hearing|une audience publique|an open official meeting
a campaign pledge|une promesse électorale|a candidate’s promise
a term of office|la durée d’un mandat|time in an elected post
a spokesperson|un porte-parole|someone speaking for a group
a petition|une pétition|a signed public request`],
  ["Défis collectifs", 6, `raise awareness|sensibiliser le public|make people more aware
cut down on|réduire sa consommation de|consume less
run out of|ne plus avoir de|use the last of
a shortage|une pénurie|too little available
a long-term goal|un objectif à long terme|an aim for the distant future
a setback|un revers|a delay in progress
a fundraiser|une collecte de fonds|an event to raise money
voluntary work|le bénévolat|unpaid work to help others
an outreach programme|une action de proximité|a programme reaching local people
a shared resource|une ressource commune|a resource used together`],
  ["Apprendre", 6, `peer feedback|un retour entre élèves|comments from classmates
an assignment|un travail à rendre|a task set by a teacher
a scholarship|une bourse d’études|financial support for study
a placement|un stage pratique|a period of work experience
a field trip|une sortie pédagogique|a study visit
a rough draft|un premier brouillon|an unfinished first version
tuition fees|des frais de scolarité|the cost of teaching
a lecture hall|un amphithéâtre universitaire|a room for large lectures
a learning outcome|un acquis visé|what learners should achieve
a reading list|une bibliographie de cours|texts assigned for study`],
  ["En pleine nature", 6, `a breeding ground|un lieu de reproduction|a place where animals breed
a protected area|une zone protégée|land under conservation
a food chain|une chaîne alimentaire|a sequence of feeding relationships
a tidal pool|une mare de marée|a pool left by the tide
an oil spill|une marée noire|oil released into water
a drought warning|une alerte sécheresse|an alert about water scarcity
a weather station|une station météorologique|a site measuring the weather
a footpath|un sentier pédestre|a path for walkers
a mountain range|une chaîne de montagnes|a group of connected mountains
a freshwater lake|un lac d’eau douce|a lake without salt water`],
  ["Degré de certitude", 7, `allegedly|selon des accusations non vérifiées|as accused but not proven
arguably|on peut soutenir que|it could be argued
admittedly|il faut le reconnaître|as one must concede
presumably|selon toute vraisemblance|in all probability
undeniably|indéniablement|beyond reasonable dispute
reportedly|d’après les informations reçues|according to news reports
conceivably|de manière concevable|it is possible to imagine
unwittingly|à son insu|without realising it
reluctantly|à contrecœur|with hesitation or unwillingness
deliberately|de propos délibéré|on purpose`],
  ["Lire entre les lignes", 7, `fall short of|ne pas être à la hauteur de|fail to reach a standard
take issue with|contester un point précis|object to a particular point
shed light on|éclairer une question|help explain a mystery
call into question|remettre en cause|cast doubt on
read between the lines|lire entre les lignes|infer an unstated meaning
draw a parallel|établir un parallèle|point out a similarity
miss the point|passer à côté de l’essentiel|fail to grasp the main idea
jump to conclusions|tirer des conclusions hâtives|judge before knowing enough
put into perspective|mettre en perspective|show the wider context
pinpoint|cerner avec précision|identify exactly`],
  ["Vérifier les faits", 7, `corroborate|confirmer par une source indépendante|confirm independently
retract|retirer publiquement une affirmation|take a statement back
qualify|nuancer un propos|add a limiting detail
withhold|choisir de ne pas communiquer|keep information back
distort|déformer les faits|give a twisted account
scrutinise|examiner minutieusement|inspect very closely
fabricate|inventer de toutes pièces|make something up
misattribute|attribuer à tort|credit the wrong source
disclose|divulguer|make information public
refute|réfuter|prove a claim wrong`],
  ["Négocier", 7, `break the deadlock|sortir de l’impasse|unblock stalled negotiations
meet halfway|faire chacun un compromis|make concessions on both sides
back down|renoncer à sa position|withdraw a demand
buy time|gagner du temps|gain a delay
stand one’s ground|camper sur ses positions|refuse to yield
strike a deal|conclure un accord|reach an agreement
lay down conditions|poser des conditions|state firm requirements
a sticking point|un point de blocage|an unresolved obstacle
a bargaining chip|un moyen de pression|something to trade for leverage
a go-between|un intermédiaire|a person linking two sides`],
  ["Lire un graphique", 7, `level off|se stabiliser après une évolution|stop rising or falling
fluctuate|varier à la hausse comme à la baisse|move up and down
plummet|chuter brutalement|drop very sharply
outstrip|dépasser en quantité ou en rythme|grow faster than a rival
peak|atteindre un maximum|reach the highest point
rebound|repartir à la hausse|recover after a fall
double|doubler|rise to twice the amount
halve|diminuer de moitié|fall to half the amount
remain steady|rester stable|show no change throughout
widen the gap|creuser l’écart|increase the difference`],
  ["Débattre", 7, `a counterargument|un contre-argument|an opposing line of reasoning
a premise|une prémisse|a starting assumption
a loophole|une faille dans une règle|a gap allowing an exception
a fallacy|une erreur de raisonnement|a flaw in reasoning
a vested interest|un intérêt personnel en jeu|a personal stake
a caveat|une réserve|a warning or limitation
common ground|un terrain d’entente|a point of agreement
a trade-off|un compromis entre deux avantages|a gain at a cost
a misconception|une idée fausse|a mistaken belief
a rebuttal|une réponse qui réfute|an answer to an objection`],
  ["Médias numériques", 7, `a digital footprint|une empreinte numérique|the trail of online activity
an echo chamber|une chambre d’écho|a space repeating similar views
a paywall|un accès réservé aux abonnés|a barrier requiring payment
a data breach|une fuite de données|exposure of private data
a takedown request|une demande de retrait|a request to remove content
an opt-in scheme|un dispositif sur adhésion volontaire|participation by explicit choice
a privacy setting|un paramètre de confidentialité|a control over who can see
a misleading headline|un titre trompeur|a title giving a false impression
a disclaimer|une mise en garde préalable|a notice limiting responsibility
a thumbnail|une vignette d’aperçu|a small preview image`],
  ["Raconter", 7, `foreshadow|annoncer la suite par un indice|hint at future events
a red herring|une fausse piste|a deliberately misleading clue
a turning point|un tournant du récit|a moment changing the story
a cliffhanger|une fin en suspens|an unresolved dramatic ending
an unreliable narrator|un narrateur peu fiable|a storyteller one cannot trust
the setting|le cadre du récit|the story’s time and place
a flashback|un retour en arrière|a scene from the past
a subplot|une intrigue secondaire|a secondary storyline
a twist ending|un dénouement inattendu|a surprising final reversal
the aftermath|les suites d’un événement|what follows a major event`],
  ["Au travail en équipe", 7, `take the lead|prendre la direction des opérations|assume leadership
delegate|déléguer|entrust a task to someone
take the blame|endosser la responsabilité d’une faute|accept fault
ease the strain|alléger la pression|reduce the burden
pool resources|mettre les moyens en commun|combine available assets
iron out differences|aplanir les divergences|resolve disagreements
a handover|une passation de responsabilités|a transfer of duties
a bottleneck|un goulet d’étranglement|a point that slows everything
a contingency plan|un plan de secours|a plan for unexpected events
a milestone|une étape marquante|a significant point in progress`],
  ["Environnement et société", 7, `phase out|supprimer progressivement|gradually discontinue
offset emissions|compenser des émissions|counterbalance released carbon
enforce a ban|faire appliquer une interdiction|ensure a prohibition is obeyed
curb demand|freiner la demande|restrain demand
restore a habitat|restaurer un habitat naturel|repair a damaged ecosystem
a tipping point|un seuil de basculement|a threshold for major change
a vested right|un droit acquis|an already established entitlement
resource depletion|l’épuisement des ressources|the running down of supplies
a binding target|un objectif contraignant|a legally compulsory goal
a spillover effect|une répercussion indirecte|an impact spreading elsewhere`],
  ["Nuancer une critique", 7, `overlook|ne pas remarquer|fail to notice
overstate|exagérer l’importance de|express too strongly
downplay|minimiser l’importance de|make something seem less important
acknowledge|reconnaître un fait|accept that something is true
challenge an assumption|contester un présupposé|question a starting belief
draw a distinction|établir une distinction|differentiate two things
make allowances for|tenir compte de circonstances particulières|consider special circumstances
see eye to eye|être du même avis|agree in outlook
a mixed blessing|un avantage à double tranchant|something both helpful and harmful
a rule of thumb|une règle approximative|a practical general guideline`],
  ["Patrimoine et création", 7, `a restoration grant|une subvention de restauration|funding to repair heritage
a listed building|un édifice classé|a legally protected building
a stage adaptation|une adaptation théâtrale|a work rewritten for theatre
public domain|domaine public|works free of copyright restrictions
a first edition|une édition originale|a book’s first published version
an attribution|une attribution d’auteur|the naming of a work’s creator
a forgery|un faux|a fraudulent imitation
a curator|un commissaire d’exposition|a person selecting exhibits
an heirloom|un objet transmis dans une famille|an inherited family possession
an oral tradition|une tradition orale|stories passed down by word of mouth`],
];
