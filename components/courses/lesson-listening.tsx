import { ECHO_SIGNAL_SCENARIOS } from "@/lib/games/echoSignal";
import { ListeningActivity } from "./listening-activity";
import recordings from "@/lib/courses/listening-recordings.json";
import { resolveAudioAsset } from "@/lib/games/audio-manifest-server";
import words from "@/public/audio/mots/index.json";

const activities: Record<number, [clip: string, instruction: string, model: string]> = {
  1: ["l1-lost-bag", "Au bureau des objets trouvés, relève une caractéristique du sac et un objet que possède Sam. Réponds avec be et have.", "The bag is dark blue. Sam has keys in it."],
  2: ["l1-cafe-order", "Un client s’adresse à la personne au comptoir. Imagine que tu commentes la scène en direct. Que commande le client à cet instant ?", "The customer is ordering a cheese sandwich and a small orange juice."],
  3: ["l1-school-club", "Note le lieu et l’habitude du club, puis pose une question sur le jour.", "The chess club meets in room twelve after school. Does it meet on Wednesdays?"],
  5: ["l1-museum-ticket", "Retrouve la question du visiteur. Remplace museum par gift shop et demande l’heure de fermeture.", "What time does the gift shop close today?"],
  6: ["l1-kings-cross-train", "Un camarade a compris « platform two ». Corrige son message avec une phrase négative, puis indique le bon quai.", "The train doesn’t leave from platform two. It leaves from platform four."],
  9: ["l2-cinema-booking", "La première question suppose-t-elle que des places sont garanties ? Indique ce qui reste à 19 h 30.", "Maya checks whether there are any seats left. There are two in row C."],
  12: ["l2-cooking-recipe", "Repère deux gestes à effectuer en même temps. Imagine que le téléphone a sonné pendant que tu versais le lait. Raconte l’interruption.", "I was stirring the mixture and pouring in the milk when the phone rang."],
  14: ["l1-weekend-weather", "Imagine que, juste après la météo, tu décides d’emporter quelque chose pour ce soir. Annonce ton intention et explique-la.", "I’m going to take an umbrella. There’ll be light rain in York tonight."],
  16: ["l3-library-deadline", "Transmets une obligation de format et la règle concernant la remise sur papier.", "We must email the story as a PDF before midnight on Friday. We cannot hand it in on paper."],
  17: ["l2-school-trip", "Un ami prévoit d’acheter son déjeuner au musée. Conseille-lui une action et justifie-la.", "You should bring a packed lunch because the café is closed for repairs."],
  19: ["l2-shoe-shop", "Combien de vestes taille M bleu marine reste-t-il ? Pose la question et réponds. Fais ensuite demander le prix, qui n’est pas indiqué dans l’extrait.", "How many medium navy jackets are left? Just one. How much does it cost?"],
  20: ["l2-sport-rain", "Relie la cause et le changement de lieu, une fois avec because, une fois avec so.", "We’re playing indoors because the outdoor court is flooded. The outdoor court is flooded, so we’re moving to the sports hall."],
  21: ["l3-lost-parcel", "Le destinataire veut savoir où est son colis maintenant. Résume le résultat de la livraison puis indique l’heure de la tentative avec un second temps.", "The courier has left your parcel with the neighbour at number forty-two. The courier tried your door at two."],
  22: ["l3-science-project", "Quelle tâche a déjà été faite ? Laquelle reste à terminer ? Pose ensuite à ton partenaire une question sur une expérience semblable.", "The diagrams have already been drawn. The slides haven’t been finished yet. Have you ever made slides about wind power?"],
  23: ["l3-podcast-intro", "Repère la durée de la réduction des déchets. Puis imagine que l’expérience a commencé en janvier et se poursuit aujourd’hui. Distingue la durée du résultat et le point de départ.", "The canteen cut food waste by half in six months. In our example, the project has been running since January."],
  25: ["l2-airport-gate", "Relève la durée du retard annoncé. Deux passagers étaient déjà là avant l’annonce. Pose-leur une question sur leur temps d’attente réel.", "Boarding is delayed by twenty minutes. How long have you been waiting? The announcement doesn’t tell us when they arrived."],
  32: ["l4-book-club", "Quels éléments le club prend-il en compte ? Imagine que tu sois membre de ce club. Prends position à titre personnel avec If I were…", "If I were in the club, I’d choose the mystery. It’s half the length, and some members found the last sci-fi novel hard to read."],
  34: ["l3-bike-repair", "Annonce ce qui est déjà réparé et à quelle heure le vélo pourra être récupéré.", "The brakes have been fixed. The bike will be ready for collection after 3.30."],
  35: ["l2-dentist-reschedule", "Rapporte à quelqu’un le motif de l’appel et l’horaire proposé.", "The clinic said the doctor had an urgent meeting and asked whether Friday at 11.15 would suit me."],
  37: ["l4-volunteer-briefing", "Deux types de contenants sont mentionnés. Désigne ceux que les bénévoles doivent utiliser pour le verre avec une relative en that.", "The crates that the volunteers should use for glass are blue. Glass does not go in the black bags."],
  38: ["l3-hotel-booking", "Retrouve ce qui est gratuit après le départ. Formule The service … is free avec une relative dont le pronom complément peut disparaître.", "The service the guest can use for free after check-out is luggage storage."],
  39: ["l4-music-lesson", "Imagine que le mercredi à 17 h est déjà réservé pour la natation. Réponds sans abandonner la natation. Emploie avoid suivi d’une action.", "Could we find another time? I’d like to avoid missing swimming practice."],
  42: ["l4-exchange-programme", "Qu’est-ce qui a surpris l’élève le premier jour ? Imagine un regret qu’il aurait pu exprimer ce soir-là. Distingue le témoignage et ta proposition.", "The local accent caught the pupil off guard. One possible regret is “I wish I’d listened to more speakers from Manchester before I came.”"],
  43: ["l4-tech-announcement", "Note l’heure du redémarrage. Écris ton propre plan pour sauvegarder ton travail avant cette échéance. Dis ce que tu auras terminé à 22 h.", "By ten tonight, I’ll have backed up my essay. The library computers are due to restart at ten."],
  44: ["l5-dialogue-misunderstanding", "Remets en ordre la panne, le changement de salle et l’arrivée devant la porte. Commence par When they got to room 204 et explique la situation.", "When they got to room 204, the presentation had already moved downstairs because the projector had broken down."],
  47: ["l4-theatre-review", "Qu’apprécie Sam et quelle réserve émet-il ? Relie les deux idées dans une appréciation fidèle.", "Although Sam liked the lighting and costumes, he thought the plot dragged before the final twist."],
  51: ["l5-rail-policy", "Un élève croit que tous les billets de train coûtent à peu près le même prix. Repère les deux conditions qui changent le tarif dans cette chronique.", "The time of travel matters. Commuters travelling before 9.30 may avoid the higher fare if they book an advance single weeks ahead."],
  53: ["l5-startup-pitch", "Le café de réparation espérait attirer un certain public. Cite le présupposé initial et un fait observé pour défendre l’idée d’un atelier ouvert aux adolescents.", "The organisers expected retired engineers to volunteer, yet teenagers turned out to be their keenest learners. That experience supports inviting teenagers to a trial workshop."],
  54: ["l5-podcast-debate", "Reformule d’abord l’avantage observé, puis la réserve des enseignants. Précise le moment et l’usage auquel s’applique chaque remarque.", "The break-time ban encouraged face-to-face conversation. Teachers still wanted controlled access for research in class."],
  61: ["l5-sleep-study", "Le compte rendu compare deux groupes. Repère deux différences entre leurs révisions et formule une limite à l’interprétation du résultat.", "Both time of day and length of revision differed. The recording alone does not establish which difference explains the result."],
  65: ["l4-ferry-delay", "Écris une brève. Distingue la traversée qui a été annulée de celle sur laquelle les passagers à pied sont transférés.", "The 4 p.m. crossing to Calais has been cancelled because of rough seas. Foot passengers have been transferred to the 6.15 vessel."],
  66: ["l4-interview-feedback", "L’entretien a-t-il débouché sur une embauche ? Appuie ta réponse sur la différence entre une impression et une offre.", "Maya says the interviewers seemed impressed by her languages. The recording gives no decision about the job."],
  68: ["l5-news-urban-trees", "Reformule les trois éléments qui limitent la portée du chiffre annoncé. Quelles données faudrait-il pour parler de toute la ville ?", "The report mentions three sites, the heatwave last summer and a fall of up to three degrees. Citywide claims would require measurements elsewhere as well."],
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
  const original = recordings[String(course) as keyof typeof recordings];
  if (original) {
    return <ListeningActivity title={original.title} prompt={original.prompt} lines={original.lines}
      tracks={[{ src: `/audio/cours/mission-${String(course).padStart(2, "0")}.mp3`, label: original.title }]}
      answer={original.model} />;
  }
  const activity = activities[course];
  const scene = activity && ECHO_SIGNAL_SCENARIOS.find(clip => clip.id === activity[0]);
  if (!scene) return null;
  const src = resolveAudioAsset(`/audio/echo-signal/${scene.id}.mp3`);
  return <ListeningActivity title={scene.title} prompt={activity[1]} lines={scene.lines}
    tracks={src ? [{ src, label: scene.title }] : []} answer={activity[2]} />;
}
