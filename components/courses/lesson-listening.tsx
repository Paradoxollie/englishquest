import { ECHO_SIGNAL_SCENARIOS } from "@/lib/games/echoSignal";
import { ListeningActivity } from "./listening-activity";
import { resolveAudioAsset } from "@/lib/games/audio-manifest-server";
import words from "@/public/audio/mots/index.json";

const activities: Record<number, [clip: string, instruction: string, model: string]> = {
  1: ["l1-lost-bag", "Au bureau des objets trouvés, relève une caractéristique du sac et un objet que possède Sam. Réponds avec be et have.", "The bag is dark blue. Sam has keys in it."],
  2: ["l1-cafe-order", "Un client s’adresse à la personne au comptoir. Imagine que tu commentes la scène en direct. Que commande le client à cet instant ?", "The customer is ordering a cheese sandwich and a small orange juice."],
  3: ["l1-school-club", "Note le lieu et l’habitude du club, puis pose une question sur le jour.", "The chess club meets in room twelve after school. Does it meet on Wednesdays?"],
  4: ["l1-school-club", "Retiens le jour et le lieu habituels du club. Imagine qu’aujourd’hui, exceptionnellement, les élèves jouent dans la bibliothèque. Annonce les deux informations.", "We usually meet in room twelve on Wednesdays. Today we’re playing in the library."],
  5: ["l1-museum-ticket", "Retrouve la question du visiteur. Remplace museum par gift shop et demande l’heure de fermeture.", "What time does the gift shop close today?"],
  6: ["l1-kings-cross-train", "Un camarade a compris « platform two ». Corrige son message avec une phrase négative, puis indique le bon quai.", "The train doesn’t leave from platform two. It leaves from platform four."],
  7: ["l1-lost-bag", "Parle du sac de Sam à la troisième personne. Emploie un possessif devant bag puis un pronom pour reprendre le sac.", "His bag is dark blue. There is a yellow star on it."],
  8: ["l1-lost-bag", "Aide à identifier le sac. Annonce ce qui se trouve sur la poche, puis ce qu’il contient. Change there is en there are quand il le faut.", "There’s a yellow star on the front pocket. There are keys inside the bag."],
  9: ["l2-cinema-booking", "La première question suppose-t-elle que des places sont garanties ? Indique ce qui reste à 19 h 30.", "Maya checks whether there are any seats left. There are two in row C."],
  10: ["l1-cafe-order", "À partir de la commande, présente d’abord le sandwich comme un nouvel objet. Dans la phrase suivante, reprends ce même sandwich pour le donner au client.", "The customer wants a cheese sandwich. Here’s the sandwich."],
  12: ["l2-cooking-recipe", "Repère deux gestes à effectuer en même temps. Imagine que le téléphone a sonné pendant que tu versais le lait. Raconte l’interruption.", "I was stirring the mixture and pouring in the milk when the phone rang."],
  13: ["l1-school-club", "Relève le jour actuel du club d’échecs. Imagine que l’an dernier il se réunissait le lundi. Explique à un ancien membre ce qui a changé.", "The club used to meet on Mondays. Now it meets on Wednesdays after school."],
  14: ["l1-weekend-weather", "Imagine que, juste après la météo, tu décides d’emporter quelque chose pour ce soir. Annonce ton intention et explique-la.", "I’m going to take an umbrella. There’ll be light rain in York tonight."],
  15: ["l2-cinema-booking", "Quelles possibilités l’employé offre-t-il pour les deux séances ? Emploie can pour expliquer tes options à un ami.", "We can take the two seats in row C for the seven thirty film, or we can wait for the nine o’clock show."],
  16: ["l3-library-deadline", "Transmets une obligation de format et la règle concernant la remise sur papier.", "We must email the story as a PDF before midnight on Friday. We cannot hand it in on paper."],
  17: ["l2-school-trip", "Un ami prévoit d’acheter son déjeuner au musée. Conseille-lui une action et justifie-la.", "You should bring a packed lunch because the café is closed for repairs."],
  18: ["l2-cinema-booking", "Compare les deux heures de séance. De combien la première précède-t-elle la seconde ? Emploie earlier than.", "The seven thirty show is an hour and a half earlier than the nine o’clock one."],
  19: ["l2-shoe-shop", "Combien de vestes taille M bleu marine reste-t-il ? Pose la question et réponds. Fais ensuite demander le prix, qui n’est pas indiqué dans l’extrait.", "How many medium navy jackets are left? Just one. How much does it cost?"],
  20: ["l2-sport-rain", "Relie la cause et le changement de lieu, une fois avec because, une fois avec so.", "We’re playing indoors because the outdoor court is flooded. The outdoor court is flooded, so we’re moving to the sports hall."],
  21: ["l3-lost-parcel", "Le destinataire veut savoir où est son colis maintenant. Résume le résultat de la livraison puis indique l’heure de la tentative avec un second temps.", "The courier has left your parcel with the neighbour at number forty-two. The courier tried your door at two."],
  22: ["l3-science-project", "Quelle tâche a déjà été faite ? Laquelle reste à terminer ? Pose ensuite à ton partenaire une question sur une expérience semblable.", "The diagrams have already been drawn. The slides haven’t been finished yet. Have you ever made slides about wind power?"],
  23: ["l3-podcast-intro", "Repère la durée de la réduction des déchets. Puis imagine que l’expérience a commencé en janvier et se poursuit aujourd’hui. Distingue la durée du résultat et le point de départ.", "The canteen cut food waste by half in six months. In our example, the project has been running since January."],
  24: ["l3-science-project", "Repère ce qui est terminé. Imagine ensuite que tu travailles sur les diapositives depuis une heure et qu’il t’en reste deux. Formule les deux idées.", "My partner has already drawn the diagrams. I’ve been working on the slides for an hour, and I still have two to finish."],
  25: ["l2-airport-gate", "Relève la durée du retard annoncé. Deux passagers étaient déjà là avant l’annonce. Pose-leur une question sur leur temps d’attente réel.", "Boarding is delayed by twenty minutes. How long have you been waiting? The announcement doesn’t tell us when they arrived."],
  26: ["l3-lost-parcel", "Tu transmets le message au destinataire. Commence par le résultat qui l’intéresse maintenant, puis date l’action du livreur.", "Your parcel has arrived. The courier tried to deliver it at two and left it at number forty-two."],
  27: ["l2-cinema-booking", "Quelle décision Maya prend-elle au guichet ? Reprends sa réponse puis propose ton aide à un ami pour acheter les billets.", "We’ll take row C. I’ll get the tickets for us."],
  28: ["l1-weekend-weather", "Rapporte la prévision du bulletin pour York. Imagine ensuite que tu vois des nuages très sombres juste au-dessus de toi. Annonce ce que cet indice te fait prévoir.", "The forecast says it will rain tonight. Look at those clouds! It’s going to rain here soon."],
  29: ["l2-shoe-shop", "Un ami veut une veste noire taille M dans ce magasin. Distingue l’état du stock annoncé et une solution possible que tu proposes toi-même.", "Black is sold out here. Another shop might have a medium in black."],
  30: ["l2-cinema-booking", "Deux places restent pour la première séance. Imagine que tu viens avec deux amis. Explique le problème avec enough et rapporte pourquoi Maya écarte la deuxième séance.", "There aren’t enough seats for the three of us at seven thirty. Maya says nine o’clock is too late for her group."],
  31: ["l2-school-trip", "Le café est fermé cette semaine. Donne à un camarade une consigne conditionnelle pour la sortie, avec if et une action à accomplir.", "If you’re coming on the trip, bring a packed lunch. The museum café is closed for repairs."],
  32: ["l4-book-club", "Quels éléments le club prend-il en compte ? Imagine que tu sois membre de ce club. Prends position à titre personnel avec If I were…", "If I were in the club, I’d choose the mystery. It’s half the length, and some members found the last sci-fi novel hard to read."],
  33: ["l3-lost-parcel", "Le voisin du numéro 42 attend des nouvelles. Rédige une phrase qui commence par le colis et précise chez qui il a été laissé.", "The parcel was left with the neighbour at number forty-two. The courier tried the original address at two."],
  34: ["l3-bike-repair", "Annonce ce qui est déjà réparé et à quelle heure le vélo pourra être récupéré.", "The brakes have been fixed. The bike will be ready for collection after 3.30."],
  35: ["l2-dentist-reschedule", "Rapporte à quelqu’un le motif de l’appel et l’horaire proposé.", "The clinic said the doctor had an urgent meeting and asked whether Friday at 11.15 would suit me."],
  36: ["l3-library-deadline", "Rapporte la question sur la longueur de la nouvelle, puis la réponse. Garde le même renseignement et adapte l’ordre des mots.", "A pupil asked how long the story could be. The answer was between five hundred and eight hundred words."],
  37: ["l4-volunteer-briefing", "Deux types de contenants sont mentionnés. Désigne ceux que les bénévoles doivent utiliser pour le verre avec une relative en that.", "The crates that the volunteers should use for glass are blue. Glass does not go in the black bags."],
  38: ["l3-hotel-booking", "Retrouve ce qui est gratuit après le départ. Formule The service … is free avec une relative dont le pronom complément peut disparaître.", "The service the guest can use for free after check-out is luggage storage."],
  39: ["l4-music-lesson", "Imagine que le mercredi à 17 h est déjà réservé pour la natation. Réponds sans abandonner la natation. Emploie avoid suivi d’une action.", "Could we find another time? I’d like to avoid missing swimming practice."],
  40: ["l4-music-lesson", "Que demande le professeur pour la semaine prochaine seulement ? Rapporte son intention avec would like to, puis décide comment répondre.", "The teacher would like to move the lesson to Wednesday at five. I’ll check whether I’m free then."],
  41: ["l5-dialogue-misunderstanding", "Relève la cause réelle du changement de salle. Imagine la suite si cette panne n’avait pas eu lieu et laisse le résultat ouvert.", "If the projector hadn’t broken down, they might have stayed in room 204."],
  42: ["l4-exchange-programme", "Qu’est-ce qui a surpris l’élève le premier jour ? Imagine un regret qu’il aurait pu exprimer ce soir-là. Distingue le témoignage et ta proposition.", "The local accent caught the pupil off guard. One possible regret is “I wish I’d listened to more speakers from Manchester before I came.”"],
  43: ["l4-tech-announcement", "Note l’heure du redémarrage. Écris ton propre plan pour sauvegarder ton travail avant cette échéance. Dis ce que tu auras terminé à 22 h.", "By ten tonight, I’ll have backed up my essay. The library computers are due to restart at ten."],
  44: ["l5-dialogue-misunderstanding", "Remets en ordre la panne, le changement de salle et l’arrivée devant la porte. Commence par When they got to room 204 et explique la situation.", "When they got to room 204, the presentation had already moved downstairs because the projector had broken down."],
  45: ["l5-dialogue-misunderstanding", "Avant l’explication de Maya, propose une hypothèse. Après son explication, rapporte un fait.", "They might have changed rooms. Maya says the projector broke down and the presentation moved to the language lab."],
  46: ["l3-bike-repair", "Les freins sont réparés. Mets-toi à la place du client qui a confié le vélo à l’atelier. Avec have + objet + participe passé, dis ce qu’il a fait faire.", "I’ve had my brakes fixed. I can collect my bike after half past three."],
  47: ["l4-theatre-review", "Qu’apprécie Sam et quelle réserve émet-il ? Relie les deux idées dans une appréciation fidèle.", "Although Sam liked the lighting and costumes, he thought the plot dragged before the final twist."],
  48: ["l4-exchange-programme", "À quel moment l’accent devient-il plus facile à comprendre ? Reformule ce changement progressif avec get used to et un verbe en -ing.", "By the third day, the pupil was getting used to hearing the local accent. On the first day it had come as a surprise."],
  50: ["l5-dialogue-misunderstanding", "Repère le verbe qui décrit la panne. Propose un message à un autre élève en ajoutant find out pour lui indiquer comment retrouver la présentation.", "The projector broke down. Check the notice to find out where the presentation has moved."],
  51: ["l5-rail-policy", "Un élève croit que tous les billets de train coûtent à peu près le même prix. Repère les deux conditions qui changent le tarif dans cette chronique.", "The time of travel matters. Commuters travelling before 9.30 may avoid the higher fare if they book an advance single weeks ahead."],
  52: ["l4-tech-announcement", "Distingue l’opération annoncée de ce que chaque usager doit encore faire.", "The announcement confirms a 10 p.m. restart. Users should back up unsaved essays beforehand."],
  53: ["l5-startup-pitch", "Le café de réparation espérait attirer un certain public. Cite le présupposé initial et un fait observé pour défendre l’idée d’un atelier ouvert aux adolescents.", "The organisers expected retired engineers to volunteer, yet teenagers turned out to be their keenest learners. That experience supports inviting teenagers to a trial workshop."],
  54: ["l5-podcast-debate", "Reformule d’abord l’avantage observé, puis la réserve des enseignants. Précise le moment et l’usage auquel s’applique chaque remarque.", "The break-time ban encouraged face-to-face conversation. Teachers still wanted controlled access for research in class."],
  55: ["l2-dentist-reschedule", "Transforme le message du secrétariat en une réponse polie. Tu acceptes et tu confirmes le créneau exact.", "Thank you for letting me know. I can attend on Friday at 11.15."],
  56: ["l4-music-lesson", "Le professeur demande un déplacement exceptionnel. Suppose que la piscine est réservée à 17 h. Réponds en reconnaissant son besoin, puis propose un créneau soumis à confirmation.", "I understand you have a rehearsal on Monday. Wednesday at five clashes with swimming. Could we try half past six instead, if the room is still free?"],
  57: ["l5-dialogue-misunderstanding", "Tu écris le compte rendu du malentendu. Relève ce que les élèves supposaient, l’incident plus ancien et le moyen de vérifier le lieu réel.", "They expected the presentation in room 204. The projector had broken down an hour earlier, so the session had been moved. The notice directed them to the language lab."],
  58: ["l4-volunteer-briefing", "Un visiteur a une bouteille en verre. Donne-lui la consigne et dis pourquoi le choix du contenant compte.", "Put the glass bottle in a blue crate. This helps the recycling crew handle it safely."],
  59: ["l5-startup-pitch", "De quel public la fondatrice attendait-elle de l’aide ? Quel autre public l’a surprise ? Pose une relance qui tient compte de cet écart.", "You expected retired engineers, but teenagers became your keenest learners. What first drew those teenagers to the repair café?"],
  60: ["l4-book-club", "Le comité doit trancher entre deux romans. Recommande un titre en citant deux éléments du dialogue. Réponds au camarade qui pense que personne n’aime la science-fiction.", "I’d choose the mystery because it is half as long and several members struggled with last month’s book. That tells us about one book, not everyone’s taste in science fiction."],
  61: ["l5-sleep-study", "Le compte rendu compare deux groupes. Repère deux différences entre leurs révisions et formule une limite à l’interprétation du résultat.", "Both time of day and length of revision differed. The recording alone does not establish which difference explains the result."],
  62: ["l5-podcast-debate", "Explique pourquoi le résultat de l’essai et l’observation des enseignants peuvent être vrais ensemble.", "The pilot concerned breaks. The teachers’ comment concerned supervised research during lessons."],
  63: ["l3-lost-parcel", "Le message donne l’heure de la tentative et l’adresse du voisin. Transmets les mêmes faits dans un texto à un ami puis dans un courriel au service de livraison.", "Text: “They tried at two and left it next door at number 42.” Email: “Your courier called at 2 p.m. and left the parcel with my neighbour at number 42. Thank you for the update.”"],
  64: ["l4-ferry-delay", "La traversée de 16 h a été annulée et les passagers à pied sont transférés. Imagine leur situation présente à 17 h si la mer avait été calme, sans garantir l’heure d’arrivée.", "If the seas had been calm, the passengers might be on their way to Calais now. The announcement gives no arrival time."],
  65: ["l4-ferry-delay", "Écris une brève. Distingue la traversée qui a été annulée de celle sur laquelle les passagers à pied sont transférés.", "The 4 p.m. crossing to Calais has been cancelled because of rough seas. Foot passengers have been transferred to the 6.15 vessel."],
  66: ["l4-interview-feedback", "L’entretien a-t-il débouché sur une embauche ? Appuie ta réponse sur la différence entre une impression et une offre.", "Maya says the interviewers seemed impressed by her languages. The recording gives no decision about the job."],
  67: ["l4-volunteer-briefing", "Retrouve la contrainte de sécurité qui vaut pour le verre. Imagine qu’il n’y ait qu’une caisse bleue pour deux équipes. Propose un accord qui garde cette contrainte et prévois ce qu’il faut faire si la caisse est pleine.", "We could share the blue crate, provided both teams keep glass out of the black bags. If it fills up, let’s pause glass collection until another crate arrives."],
  68: ["l5-news-urban-trees", "Reformule les trois éléments qui limitent la portée du chiffre annoncé. Quelles données faudrait-il pour parler de toute la ville ?", "The report mentions three sites, the heatwave last summer and a fall of up to three degrees. Citywide claims would require measurements elsewhere as well."],
  69: ["l5-sleep-study", "Un rédacteur propose « Everyone should study twice as long at night ». Réécris le titre en respectant les groupes, le moment et le résultat réellement rapportés.", "In this study, participants who reviewed words for ten minutes before bed recalled more the next morning than those who studied for twenty minutes at noon."],
  70: ["l5-rail-policy", "Le conseil souhaite rembourser des déplacements. Rédige une condition à vérifier avant de promettre le tarif le plus bas.", "Before we set a reimbursement limit, we should check departure times and whether advance singles are still available."],
};

const soundTasks: Record<number, { title: string; spokenPrompt: string; prompt: string; clips: [string, string][]; feedback: string }> = {
  11: {
    title: "Les trois terminaisons de -ed",
    spokenPrompt: "Écoute les trois extraits avant d’ouvrir les mots. Dans lequel la terminaison du verbe ajoute-t-elle une syllabe ? Rejoue l’extrait pour vérifier.",
    prompt: "Lis les trois extraits. Dans helped, rained et started, souligne le verbe dont la base se termine par le son /t/ ou /d/. La terminaison -ed lui ajoute une syllabe. Classe ensuite watched, played et waited selon la même règle.",
    clips: [["although-i-helped", "although I helped"], ["although-it-rained", "although it rained"], ["before-i-started-speaking", "before I started speaking"]],
    feedback: "Dans l’extrait C, started a deux syllabes, avec /ɪd/ après /t/. Helped finit par /t/ après /p/ et rained par /d/ après /n/. De même, watched finit par /t/, played par /d/ et waited par /ɪd/.",
  },
  49: {
    title: "Où placer it ?",
    spokenPrompt: "Écoute les deux verbes. Donne une consigne pour éteindre une lampe puis une autre pour s’occuper d’un animal. Remplace chaque nom par it.",
    prompt: "Lis les deux verbes. Écris une consigne pour éteindre la lampe, puis une autre pour s’occuper du chat. Réécris chaque phrase en remplaçant le nom par it.",
    clips: [["turn-off", "turn off"], ["look-after", "look after"]],
    feedback: "Turn off the lamp devient Turn it off. Look after the cat devient Look after it. Avec turn off, le pronom se place entre le verbe et la particule. Avec look after, il reste après after.",
  },
};

export function LessonListening({ course }: { course: number }) {
  const sounds = soundTasks[course];
  if (sounds) {
    const names = sounds.clips.map((_, i) => `Extrait ${String.fromCharCode(65 + i)}`);
    return <ListeningActivity title={sounds.title} prompt={sounds.prompt} spokenPrompt={sounds.spokenPrompt}
      tracks={sounds.clips.map(([clip], i) => ({ src: `/audio/mots/${clip}.mp3?v=${words.revision}`, label: names[i] }))}
      lines={sounds.clips.map(([, text], i) => ({ speaker: names[i], text }))}
      answer={sounds.feedback} answerLanguage="fr" />;
  }
  const activity = activities[course];
  const scene = activity && ECHO_SIGNAL_SCENARIOS.find(clip => clip.id === activity[0]);
  if (!scene) return null;
  const src = resolveAudioAsset(`/audio/echo-signal/${scene.id}.mp3`);
  return <ListeningActivity title={scene.title} prompt={activity[1]} lines={scene.lines}
    tracks={src ? [{ src, label: scene.title }] : []} answer={activity[2]} />;
}
