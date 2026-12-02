import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course59: LessonContent = {
  courseNumber: 59,
  title: "Comprendre et relancer une interview",
  objective: "Citer l’indice qui modifie l’interprétation et enregistrer ou jouer une relance pertinente.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "We had enough money to start.", meaning: "La bénévole écarte ici un manque de financement au départ." },
            { english: "Hardly anyone knew where to meet.", meaning: "La difficulté initiale concerne l’information sur le lieu." },
            { english: "What helped people find the meeting point?", meaning: "La relance explore la solution au problème nommé." },
          ]}
        >
          {"Une bénévole parle du lancement d’un club. « The first month was difficult. We had enough money, but hardly anyone knew where to meet. » Il faut choisir la relance qui précise réellement le problème."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "What did you mean by difficult?", meaning: "Mean by demande le sens attribué à un terme." },
            { english: "Could you tell us what changed?", meaning: "What demande l’événement ou le changement." },
            { english: "I would like to follow up on your comment.", meaning: "Follow up on signifie approfondir." },
            { english: "Hardly anyone knew the venue.", meaning: "Hardly anyone signifie « presque personne »." },
          ]}
        >
          {"Une question ouverte reprend un détail de la réponse. Reformuler avec Do you mean…? vérifie une interprétation. Laisser le témoin préciser évite de lui attribuer une explication qu’il a déjà écartée."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"The question the interviewer nearly missed"}
          text={"The founder of a lunch club remembers the first month as a disappointment. The interviewer had prepared a question about fundraising. Listening to the answer, however, changed the direction of the interview. There had been enough money to start. What most pupils lacked was a reliable place to meet: some waited outside the old room while the group gathered in the new one. Asking how the venue was eventually made clear invites the founder to explain a change rather than repeat a fact she has already given."}
          question={"Choisis une relance qui s’appuie sur un indice entendu et ouvre une information nouvelle."}
          feedback={"« You said pupils went to the old room. How did you let them know about the new one? » L’indice porte sur le lieu. Le moyen d’informer le groupe reste à découvrir."}
        />
      ),
    },
    {
      title: "Quiz · Vérifier en contexte",
      content: (
        <Quiz questions={[
          {
            id: 1,
            reviewSection: 0,
            question: "We had enough money to start. Hardly anyone knew where to meet. What helped people find the meeting point? Après « We had enough money », quelle relance s’appuie sur la suite du témoignage ?",
            options: ["Why did you run out of money immediately?", "Why did nobody want the club?", "How did new members find the meeting place?"],
            correctAnswer: 2,
            explanation: "Le témoin cite un manque d’information et écarte la pénurie d’argent.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "We had enough money to start. Hardly anyone knew where to meet. What helped people find the meeting point? « Hardly anyone knew » signifie ici…",
            options: ["Very few people knew.", "Everyone knew after working hard.", "Nobody could ever learn it."],
            correctAnswer: 0,
            explanation: "Hardly anyone décrit un très petit nombre.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "We had enough money to start. Hardly anyone knew where to meet. What helped people find the meeting point? Quelle relance laisse plusieurs réponses possibles ?",
            options: ["Was the map blue, yes or no?", "What changed after the first month?", "Was everything perfect from day one?"],
            correctAnswer: 1,
            explanation: "What changed invite le témoin à expliquer.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "« The timing was awkward. » Quelle relance vérifie le sens sans imposer une réponse ?",
            options: ["So you refused to attend, didn’t you?", "You mean it was a waste of money, right?", "Do you mean the start time or the length of the session?"],
            correctAnswer: 2,
            explanation: "La question propose deux sens du mot timing et laisse le témoin préciser.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Quelle note reste fidèle à « Two notices arrived late » ?",
            options: ["Two notices were delayed.", "Every notice was missing.", "The timetable never changed."],
            correctAnswer: 0,
            explanation: "Deux messages tardifs ne permettent aucune généralisation à tous les messages.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Après « A map helped us », quelle est la relance la plus précise ?",
            options: ["Who paid for the extra copies of the map?", "Which part of the map made the place easier to find?", "How many meeting places had the club used before?"],
            correctAnswer: 1,
            explanation: "La relance reprend le nouvel indice fourni par la réponse.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "What did you mean ___ difficult?",
            options: ["by", "at", "for"],
            correctAnswer: 0,
            explanation: "Mean by demande le sens attribué à un terme.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "Could you tell us ___ changed? The interviewer wants the thing that changed.",
            options: ["when", "what", "who"],
            correctAnswer: 1,
            explanation: "What demande l’événement ou le changement.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "I would like to follow ___ on your comment.",
            options: ["off", "out", "up"],
            correctAnswer: 2,
            explanation: "Follow up on signifie approfondir.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "Hardly ___ knew the venue. Choose the word meaning anyone at all.",
            options: ["anyone", "everyone", "something"],
            correctAnswer: 0,
            explanation: "Hardly anyone signifie « presque personne ».",
          },
        ]} />
      ),
    },
  ],
};
