// One set is one family of plausible alternatives. All four explanations belong
// to different meanings. The short label is for the platform, the sentence for the cab.
export const meaningSets = {
  1: [
    ["En famille", [
      ["mother","mère","This is my mother."], ["father","père","This is my father."],
      ["baby","bébé","The baby is asleep."], ["child","enfant","The child is at school."]]],
    ["Dans mon sac", [
      ["book","livre","I read my book."], ["pen","stylo","I write with my pen."],
      ["bag","sac","My bag is on the bus."], ["map","carte","London is on my map."]]],
    ["Au petit déjeuner", [
      ["milk","lait","I drink milk."], ["bread","pain","I eat bread."],
      ["butter","beurre","I put butter on my bread."], ["water","eau","I drink water."]]],
    ["Se déplacer", [
      ["train","train","Our train is at the station."], ["boat","bateau","The boat is on the lake."],
      ["plane","avion","The plane is in the sky."], ["bike","vélo","I ride my bike to school."]]],
  ],
  2: [
    ["À la gare", [["ticket","billet","I buy a ticket."],["suitcase","valise","My clothes are in my suitcase."],["platform","quai","Our train leaves from platform two."],["passenger","passager","Each passenger has a seat."]]],
    ["Se repérer", [["turn left","tourner à gauche","At the bank, turn left."],["go straight ahead","aller tout droit","Go straight ahead to the school."],["get off","descendre","Get off the bus here."],["cross","traverser","Cross the street at the lights."]]],
  ],
  3: [
    ["Un trajet", [["arrival","arrivée","Arrival in York is at noon."],["departure","départ","Departure from Leeds is at ten."],["fare","prix du trajet","The student fare is five pounds."],["delay","retard","Our train has a ten-minute delay."]]],
    ["Attitude", [["ashamed","honteux","I feel ashamed because I lied."],["grateful","reconnaissant","I am grateful for your help."],["curious","curieux","I am curious about the new machine."],["homesick","nostalgique de chez soi","After a week away I started to feel homesick."]]],
  ],
  4: [
    ["Au travail", [["wage","salaire","Her hourly wage has gone up."],["shift","service de travail","My night shift ends at six."],["vacancy","poste vacant","There is a vacancy for a cook."],["commute","trajet domicile-travail","My daily commute takes an hour."]]],
    ["Organiser une sortie", [["refund","remboursement","My cancelled ticket qualifies for a refund."],["deadline","date limite","Friday is the deadline for booking."],["discount","réduction","Pupils get a discount on the usual fare."],["reservation","réservation","We have a reservation for six people."]]],
  ],
  5: [
    ["Lire les médias", [["headline","titre d’article","The headline appears above the story."],["byline","signature du journaliste","The byline gives the reporter’s name."],["correction","rectificatif","The paper printed a correction after the error."],["editorial","éditorial","The editorial sets out the paper’s position."]]],
    ["Une décision", [["assumption","supposition","That assumption has yet to be tested."],["compromise","compromis","Both groups gave up something to reach a compromise."],["amendment","modification proposée","The committee voted on an amendment to the text."],["consensus","accord collectif","After the discussion, the group reached a consensus."]]],
  ],
  6: [
    ["Reliability of a report", [["corroborate","back up with evidence","Two independent logs corroborate her account."],["retract","take back a claim","The paper had to retract its earlier claim."],["dispute","challenge a claim","Local operators dispute the reported figures."],["attribute","name the source","The authors attribute the estimate to a survey."]]],
    ["Changing a service", [["phase out","end gradually","They will phase out paper tickets over five years."],["reinstate","bring back","They will reinstate the service cancelled last year."],["defer","put off until later","They will defer the decision until June."],["waive","drop a requirement","They agreed to waive the usual booking fee."]]],
    ["Working agreements", [["binding","must be followed","The signed agreement is legally binding."],["provisional","may still change","The station has released a provisional timetable."],["optional","a matter of choice","The tour is optional for each participant."],["overdue","past its deadline","The final payment is a week overdue."]]],
    ["Money and funding", [["subsidy","support payment","A public subsidy keeps rural services affordable."],["surcharge","an extra fee","There is a surcharge for a large bicycle."],["deposit","an advance payment","We paid a deposit to reserve the room."],["rebate","money returned","Residents can claim a rebate after paying the full price."]]],
    ["Looking at data", [["sample","group studied","Our sample consisted of ninety commuters."],["outcome","end result","Faster boarding was one outcome of the trial."],["drawback","disadvantage","One drawback is the longer walk to the platform."],["trend","pattern over time","Figures for five years show an upward trend."]]],
    ["Choosing a route", [["viable","able to work","The cheaper route is viable even in winter."],["accessible","easy to reach or use","The lift makes the upper platform accessible."],["scarce","in short supply","Spare parts are scarce after the closure."],["compulsory","required by the rules","A ticket inspection is compulsory on this route."]]],
    ["A place in a report", [["remote","far from towns","The village is so remote that deliveries take two days."],["congested","crowded with traffic","At rush hour the narrow approach is congested."],["derelict","abandoned and decaying","The derelict station has no roof and has stood empty for years."],["scenic","offering fine views","The hilltop is famous for its scenic walking route."]]],
    ["Running a project", [["seek consent","ask for permission","We must seek consent before recording the visitors."],["meet a deadline","finish on time","The volunteers worked late to meet a deadline."],["draw up a plan","prepare a proposal","They will draw up a plan before choosing the equipment."],["raise awareness","help people notice","The campaign aims to raise awareness of hidden disabilities."]]],
    ["Working life", [["recruit","find new staff","The company hopes to recruit three drivers."],["train","teach practical skills","Experienced drivers train the new staff on the simulator."],["promote","give a higher position","The board decided to promote its deputy to director."],["dismiss","remove from a job","The company may dismiss an employee for serious misconduct."]]],
    ["Service updates", [["diverted","sent another way","The bus was diverted along the river to avoid the closed bridge."],["suspended","stopped for now","Services are suspended until the ice is cleared."],["resumed","started again","Normal services resumed after the engineer gave permission."],["shortened","made less long","The walk was shortened from eight miles to five."]]],
    ["A public meeting", [["abstain","choose not to vote","Three members decided to abstain when the vote was called."],["consult","ask for advice","The planners will consult residents before drawing the route."],["object to","argue against","Shopkeepers object to the proposal because deliveries would stop."],["favour","prefer or support","Most pupils favour the later departure because they can walk to school."]]],
    ["Interpreting choices", [["curb demand","reduce the amount wanted","Higher parking fees may curb demand for spaces."],["rule out","exclude a possibility","The engineers could not rule out a fault in the signal."],["rely on","depend on","Travellers rely on the evening service to get home."],["account for","explain the reason for","Roadworks alone cannot account for the rise in delays."]]],
  ],
  7: [
    ["Strength of a claim", [["imply","suggest indirectly","The figures imply a link, without proving one."],["substantiate","provide solid support","Receipts substantiate the claim for expenses."],["refute","prove a claim wrong","The dated footage refutes the claim that the gate was shut."],["qualify","limit a statement","The authors qualify their conclusion by excluding weekends."]]],
    ["A negotiated decision", [["concede","acknowledge a point","Even the critics concede that access improved."],["stipulate","set a condition","The contract must stipulate who pays for repairs."],["endorse","formally support","The union voted to endorse the revised plan."],["withhold","hold something back","They will withhold approval until the figures arrive."]]],
    ["Consequences", [["offset","counterbalance","Lower fares offset some of the extra expense."],["outweigh","matter more than","The long-term benefits outweigh the initial cost."],["compound","make a problem worse","Further delays will compound the existing disruption."],["foresee","see in advance","Few passengers could foresee the knock-on effects."]]],
    ["Reporting uncertainty", [["allegedly","as claimed, unproven","Tickets were allegedly resold, though no proof was offered."],["ostensibly","in outward appearance","The change was ostensibly about safety, but money was the real motive."],["inadvertently","by accident","The clerk inadvertently sent the draft to passengers."],["unanimously","with everyone agreeing","The panel voted unanimously, with no one opposing the motion."]]],
    ["Reading a survey", [["outlier","an atypical result","One journey of six hours was an outlier in the data."],["bias","a systematic slant","Asking only car owners introduced bias into the survey."],["scope","extent covered","Rural stations fall outside the scope of the study."],["margin of error","range of uncertainty","The poll gives a three-point margin of error."]]],
    ["Changing a proposal", [["reconcile","make compatible","The planners must reconcile access with conservation."],["override","overrule a decision","Only the board can override the committee’s decision."],["streamline","remove needless steps","One online form would streamline the booking process."],["safeguard","protect from harm","The guarantee will safeguard passengers’ rights."]]],
    ["Testing an argument", [["premise","starting assumption","Her argument rests on the premise that everyone can travel at night."],["inference","reasoned conclusion","The author draws an inference from the two independent records."],["caveat","limiting warning","One caveat is that the survey excluded holiday travel."],["counterexample","case against a rule","A village with a night bus is a counterexample to the claim about all villages."]]],
    ["Rules and exceptions", [["enforce","make a rule apply","Inspectors enforce the existing noise limits."],["exempt","free from a rule","The committee may exempt night staff from the parking charge."],["repeal","end an existing law","Only parliament can repeal the outdated law."],["enact","turn a bill into law","Parliament voted to enact the revised bill."]]],
    ["Influencing behaviour", [["deter","discourage an action","A steep deposit could deter families from booking."],["enable","make an action possible","A ramp would enable wheelchair users to board."],["compel","leave no choice","The court can compel the operator to publish the figures."],["urge","strongly encourage","The pupils urge the council to act before winter."]]],
    ["Following an argument", [["conversely","from the opposite angle","Higher fares discourage travel. Conversely, lower fares can attract passengers."],["nonetheless","in spite of this","The evidence was patchy. Nonetheless, the committee agreed to a trial."],["moreover","adds another point","The route is shorter. Moreover, it passes the school."],["namely","gives the exact detail","One group was missing, namely commuters who work nights."]]],
    ["Reading a stance", [["sceptical","doubts a claim","She remains sceptical because none of the figures can be checked."],["ambivalent","has mixed feelings","He is ambivalent, welcoming the jobs but worrying about the noise."],["indifferent","has no real interest","They seem indifferent and would accept either outcome without concern."],["adamant","refuses to change stance","The engineer is adamant that the gate must stay closed."]]],
    ["Responsibility", [["accountability","duty to answer for acts","The review seeks accountability for decisions that affected passengers."],["transparency","openness about decisions","Publishing every vote would improve transparency."],["oversight","independent supervision","The project now needs oversight from an independent board."],["discretion","freedom to use judgement","The rules give drivers discretion to wait for a late connection."]]],
  ],
};

// Two options only. Each sentence contains the clue which resolves the contrast.
export const firstContrasts = [
  ["À table",[
    ["hungry","qui a faim","I am hungry. I want a sandwich.","Hungry exprime la faim. Le sandwich est l’indice."],
    ["thirsty","qui a soif","I am thirsty. I want some water.","Thirsty exprime la soif. L’eau est l’indice."],
  ]],
  ["Deux jours proches",[
    ["Tuesday","mardi","Tuesday is the day after Monday.","Tuesday est le jour qui suit lundi."],
    ["Thursday","jeudi","Thursday is the day before Friday.","Thursday est le jour qui précède vendredi."],
  ]],
  ["Lire l’heure",[
    ["clock","horloge","The clock is on the wall.","On lit l’heure sur une clock fixée au mur."],
    ["watch","montre","I wear my watch on my wrist.","Ici, watch désigne la montre portée au poignet."],
  ]],
];

// Each line focuses on a construction that does useful work in the linked advanced lesson.
// The cue in parentheses also resolves options that could express a different intention.
export const advancedGrammar = [
  [51,"Comparaison","than|as|fewer|less","The rural route is longer [than] the direct one.|Both trains are equally fast. This one is as fast [as] that one.|There are [fewer] seats than before.|The new engine uses [less] fuel than the old one."],
  [52,"Source et déduction","according to|suggests|confirmed|appears","[According to] the log, the doors opened at six.|The pattern [suggests] a link but cannot prove it.|The operator has [confirmed] the time in writing.|The record [appears] to be incomplete."],
  [53,"Construire un argument","because|despite|therefore|whereas","The trial ended early [because] the grant ran out.|[Despite] the delay, attendance rose.|The only exit was shut. The team [therefore] stayed inside.|Contraste : the first line serves homes, [whereas] the second serves offices."],
  [54,"Concession","although|despite|even if|nevertheless","Concession avérée : [although] it was raining, everyone came.|[Despite] the rain, everyone came.|Condition hypothétique : we will come [even if] the next train is late.|The delay was serious. We arrived on time [nevertheless]."],
  [55,"Politesse","mind|minding|to confirm|confirming","Would you [mind] changing our seats?|Thank you for [minding] the luggage while we checked in.|Would it be possible [to confirm] our booking?|Would you mind [confirming] the revised price?"],
  [56,"Échéance et durée","until|for|by|during","Jusqu’à la fermeture : the desk will remain open [until] six.|Durée totale : the desk stayed open [for] six hours.|Date limite : the form must reach us [by] Friday at the latest.|[During] the meeting, we received two more offers."],
  [57,"Chronologie du récit","had|were|while|before","By the time the doors opened, everyone [had] left.|Two passengers [were] waiting when the bell rang.|Simultanéité : [while] we were waiting, the lights went out.|Antériorité : check the date [before] you sign."],
  [58,"Reformuler une consigne","must|may|unless|including","Obligation : visitors [must] show a valid pass.|Permission : you [may] leave early if you wish.|Do not enter [unless] a guide is present.|All bags, [including] small ones, must be checked."],
  [59,"Question indirecte","whether|where|why|who","Choix oui/non : could you tell me [whether] the lift is working?|Lieu : could you explain [where] we should meet?|Raison : do you know [why] the line was closed?|Personne : can you tell me [who] approved the plan?"],
  [60,"Poser des conditions","provided|unless|despite|therefore","Accord sous condition : we can go [provided] that the fare stays low.|We cannot proceed [unless] the grant is renewed.|[Despite] the cost, the board voted in favour.|No funding remains. The plan is [therefore] on hold."],
  [61,"Limiter la portée","only if|only after|except for|within","Condition nécessaire : the result holds [only if] the sample is representative.|Ordre chronologique : [only after] the third survey did the trend emerge.|The service runs every day [except for] bank holidays.|The conclusion holds [within] the limits of this sample."],
  [62,"Mettre deux récits en regard","whereas|both|neither|according to","Contraste : the witness describes a crowd, [whereas] the log lists six people.|Les deux : [both] witnesses confirm the time.|Aucun des deux : [neither] witness recalls the colour.|[According to] the second witness, the doors were shut."],
  [63,"Changer de registre","were|would|to|being","[Were] you to need assistance, we would be glad to help.|We [would] appreciate a written reply at your convenience.|We regret [to] inform you that your train is cancelled.|We appreciate [being] informed of changes in advance."],
  [64,"Condition mixte","had|would|were|have","If the panel [had] invested last year, the line would be open today.|If the panel had invested, the line [would] be open today.|If the line [were] open now, we could travel today.|The board would [have] saved money last year if it had invested sooner."],
  [65,"Rapporter avec réserve","reportedly|said|to|been","Statut non vérifié : the gate was [reportedly] left open.|The gate is [said] to have been left open.|The gate is thought [to] have closed early.|The notice is believed to have [been] removed overnight."],
  [66,"Nuancer un désaccord","might|must|can't|needn't","Possibilité prudente : you [might] have overlooked one entry.|Déduction certaine : with every exit sealed, the group [must] still be inside.|Impossibilité : that [can't] be yesterday’s photo because the sign was installed today.|Absence d’obligation : you [needn't] agree with the entire proposal."],
  [67,"Négocier sous condition","subject to|in return for|unless|provided","The extension is [subject to] written approval.|Échange : we offer a later deadline [in return for] a smaller fee.|We cannot guarantee seats [unless] everyone books today.|We can guarantee seats [provided] that everyone books today."],
  [68,"Relier des sources","whereas|despite|owing to|therefore","Contraste : one survey counts trips, [whereas] the other counts travellers.|Concession : [despite] their different methods, both studies found a rise.|Cause : the sample was smaller [owing to] the loss of two records.|The units differ. The totals are [therefore] not directly comparable."],
  [69,"Réviser un argument","however|although|consequently|despite","Opposition entre deux phrases : the figure rose. It is, [however], still low.|[Although] the figure rose, it is still low.|Conséquence : the grant ended. Staff numbers [consequently] fell.|[Despite] the increase, the sample remains small."],
  [70,"Rédiger un compromis","provided|subject|unless|despite","We accept the extension [provided] that access remains free.|The extension is [subject] to an annual review.|The offer lapses [unless] both parties sign by noon.|[Despite] the remaining doubts, both parties signed the agreement."],
];

export const advancedNotes = [
  ["Than introduit le deuxième terme après un comparatif.","L’égalité prend la forme as + adjectif + as.","Fewer précède un pluriel que l’on peut compter.","Less précède une quantité que l’on ne dénombre pas."],
  ["According to attribue une information à sa source.","Le sujet singulier commande suggests.","Après has, on attend le participe passé confirmed.","Le sujet singulier commande appears, suivi ici de to be."],
  ["Because introduit une proposition de cause.","Despite précède un groupe nominal.","Therefore relie la décision à sa cause.","Whereas met deux propositions en contraste."],
  ["Although introduit une concession portant sur un fait avéré.","Despite est suivi d’un groupe nominal.","Even if introduit une hypothèse qui ne change pas la décision.","Nevertheless marque la concession et peut terminer la phrase."],
  ["Après would you, mind reste à la base.","La préposition for est suivie de la forme en -ing.","Après possible, on emploie to + base verbale.","Après mind, le deuxième verbe prend -ing."],
  ["Until fixe la fin d’une période continue.","For indique combien de temps une situation a duré.","By fixe la date limite pour avoir terminé.","During situe un événement à l’intérieur d’une période."],
  ["Had + participe passé situe une action avant le repère passé.","Were + -ing présente l’action en cours au pluriel.","While relie deux événements qui se déroulent en même temps.","Before indique laquelle des deux actions passe en premier."],
  ["Must exprime une obligation.","May accorde une permission.","Unless introduit la condition qui lève la restriction.","Including précise qui ou quoi est également concerné."],
  ["Whether introduit une question indirecte à réponse oui/non.","Where demande un lieu.","Why demande une raison.","Who demande l’identité de la personne."],
  ["Provided that introduit la condition de l’accord.","Unless signifie « à moins que ».","Despite est suivi d’un groupe nominal.","Therefore annonce une conséquence."],
  ["Only if rend la condition indispensable.","Only after place l’événement après un repère. En tête de phrase, il entraîne ici l’inversion avec did.","Except for signale l’exception.","Within borne la portée de la conclusion."],
  ["Whereas oppose les informations provenant des deux sources.","Both est suivi d’un nom au pluriel.","Neither + nom singulier exclut les deux possibilités.","According to attribue l’information à une source."],
  ["Were you to est une condition formelle avec inversion.","Would atténue la demande ou l’invitation.","Regret to introduit formellement une mauvaise nouvelle.","Being + participe passé est le passif en -ing après appreciate."],
  ["Had + participe passé présente la condition passée de ce résultat présent.","Would marque la conséquence imaginaire actuelle.","Were marque ici une hypothèse contraire à la situation présente.","Would have + participe passé situe le résultat imaginaire dans le passé."],
  ["Reportedly précise que l’information vient de tiers.","Is said to est une construction passive de discours rapporté.","Après is thought ou is understood, l’infinitif est introduit par to.","Have been + participe passé est un infinitif passé à la voix passive."],
  ["Might exprime une possibilité avec prudence.","Must exprime ici une déduction jugée certaine.","Can’t exprime une impossibilité logique.","Needn’t indique que l’action n’est pas obligatoire."],
  ["Subject to subordonne la décision à une approbation.","In return for indique ce qui est offert en échange.","Unless introduit l’exception à la formulation négative.","Provided that précise la condition de l’accord."],
  ["Whereas oppose le contenu des deux propositions.","Despite introduit la concession devant un groupe nominal.","Owing to donne la cause devant un groupe nominal.","Therefore annonce la conclusion logique."],
  ["However marque ici une réserve entre deux phrases.","Although introduit une subordonnée de concession.","Consequently exprime le résultat de la situation précédente.","Despite introduit la concession devant un nom."],
  ["Provided that introduit la condition acceptée.","Subject to introduit une réserve formelle.","Unless présente la condition nécessaire pour éviter l’expiration.","Despite est suivi d’un groupe nominal."],
];

export const advancedPractice = [
  "The return journey is cheaper [than] the single fare.|The old bus is just as reliable [as] the new one.|This train makes [fewer] stops than the express.|The change causes [less] disruption than a full closure.",
  "[According to] the guard, every exit was open.|A fresh footprint [suggests] that someone recently passed.|The supervisor has [confirmed] the new arrangements.|The proposed shortcut [appears] to be unsafe.",
  "The station closed [because] the roof was leaking.|[Despite] the repairs, the roof still leaks.|The room was full. They [therefore] booked another.|Opposition : the train has a ramp, [whereas] the coach has steps.",
  "Concession avérée : [although] the report was late, we read it.|[Despite] strong objections, the vote went ahead.|Hypothèse : the shelter will stay open [even if] nobody comes.|It looked impossible. They finished the work [nevertheless].",
  "Would you [mind] speaking a little more slowly?|Thank you for [minding] the desk during my break.|Would it be possible [to confirm] the new platform number?|Would you mind [confirming] the name on the ticket?",
  "Jusqu’au dernier jour : the pass remains valid [until] Sunday.|Durée : she managed the station [for] ten years.|Dernier délai : submit the application [by] noon tomorrow.|[During] our conversation, the line manager called twice.",
  "By the time help arrived, the crowd [had] dispersed.|The guides [were] leading the group when it began to snow.|Pendant que : [while] the guard spoke, I checked the map.|D’abord lire, ensuite répondre : read the note [before] you answer.",
  "Exigence : every driver [must] carry a valid licence.|Autorisation : pupils [may] use the lift if they wish.|The gate stays locked [unless] a member of staff opens it.|Everyone, [including] the team leader, needs a badge.",
  "Oui ou non : did she say [whether] we needed a ticket?|Lieu : please tell us [where] we can store our bikes.|Raison : could you explain [why] the fare has risen?|Personne : do you know [who] signed the agreement?",
  "We will lend the hall [provided] that it is cleaned afterwards.|The club cannot travel [unless] more families volunteer.|[Despite] the long journey, everyone arrived smiling.|Both rooms are in use. We will [therefore] meet outside.",
  "Condition indispensable : we can generalise [only if] rural users are represented.|Chronologie : [only after] comparing the two logs did she find the error.|The survey covered every group [except for] first-time travellers.|The claim is valid [within] the narrow limits of the trial.",
  "Contraste : the log mentions rain, [whereas] the guide recalls snow.|Les deux : [both] reports name the same guard.|Aucun : [neither] report contains the original photograph.|[According to] the diary, the queue stretched across the yard.",
  "[Were] you to prefer another date, we could arrange one.|We [would] welcome the opportunity to discuss your proposal.|We regret [to] announce that the museum must close.|Passengers appreciate [being] consulted before a permanent change.",
  "If they [had] repaired the lift, the platform would be accessible now.|If we had kept the old signs, visitors [would] still be getting lost.|If the spare lift [were] working now, we could open the gallery.|They would [have] lost the grant last year without the extension.",
  "Information attribuée aux médias : prices will [reportedly] rise in June.|The guide is [said] to have warned the team.|The timetable is understood [to] be provisional.|Several tickets are thought to have [been] printed twice.",
  "Possibilité ouverte : the sample [might] exclude some commuters.|Déduction certaine : all other platforms are shut, so this [must] be the right one.|Impossibilité : it [can't] be the original because that was destroyed.|Absence de nécessité : you [needn't] repeat the figures already in the report.",
  "The rate remains [subject to] approval by the chair.|Contrepartie : the group offers help [in return for] a later train.|We cannot book the coach [unless] the deposit is paid.|The coach can be booked [provided] that the deposit is paid.",
  "Opposition : the log records sales, [whereas] the poll records intentions.|Concession : [despite] their disagreement, both witnesses signed the account.|Cause : attendance fell [owing to] a transport strike.|The groups overlap. Their totals must [therefore] be treated with care.",
  "Réserve : the route is quicker. It is, [however], more expensive.|[Although] the trial was short, the records are complete.|Conséquence : two pages were missing. The reviewer [consequently] requested a new copy.|[Despite] its limitations, the survey was worth reading.",
  "We will share the hall [provided] that both groups can book it.|The reduced fare is [subject] to proof of age.|The booking expires [unless] the office receives written confirmation.|[Despite] one final objection, the committee accepted the compromise.",
];
