import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course66: LessonContent = {
  courseNumber: 66,
  title: "Comprendre un désaccord implicite",
  objective: "Identifier une lecture plausible, citer le passage pertinent et demander confirmation.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "That’s quite ambitious. How much testing time does that leave?", meaning: "La question suggère une réserve sur le délai." },
            { english: "I’m not against the idea itself.", meaning: "Jo distingue l’idée du calendrier proposé." },
            { english: "Could we trial it with one group first?", meaning: "Jo ouvre la possibilité d’un essai limité." },
          ]}
        >
          {"Lors d’une réunion, Jo répond à une échéance de vendredi par « That’s quite ambitious. How much testing time does that leave? » Puis Jo propose d’essayer un petit groupe. Plusieurs lectures restent possibles."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Are you worried about the deadline?", meaning: "Worried about et concerned about introduisent la préoccupation." },
            { english: "Do you mean that we need more time?", meaning: "Mean by demande le sens attribué à un terme." },
            { english: "It might be a concern about timing.", meaning: "Un modal est suivi de la base verbale." },
            { english: "She is unsure rather than opposed.", meaning: "Rather than permet d’affiner l’interprétation." },
          ]}
        >
          {"Une réserve peut passer par un adjectif, une question ou l’intonation. Ambitious peut aussi être un compliment. Appuie ton interprétation sur la réplique qui suit et vérifie-la avec une question ouverte."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"An ambitious Friday deadline"}
          text={"When the chair suggested launching the service on Friday, Jo paused. “That's quite ambitious. How much testing time does that leave?” Later in the same meeting, Jo proposed a trial with one group. The phrase quite ambitious could express admiration in another conversation. Here the follow-up about testing and the proposal for a smaller trial make concern about timing a plausible reading. They still do not prove opposition to the project. A question that names the possible concern gives Jo room to confirm it or correct the interpretation."}
          question={"Comment vérifier cette réserve sans faire dire à Jo qu’elle rejette le projet ?"}
          feedback={"« Is it the testing time that worries you, or is there something else we should discuss? » La question reprend un indice et laisse Jo corriger l’interprétation."}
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
            question: "That’s quite ambitious. How much testing time does that leave? I’m not against the idea itself. Could we trial it with one group first? Quel indice étaye une réserve sur le délai plutôt qu’un rejet global ?",
            options: ["The follow-up asks how much testing time remains.", "The speaker describes the idea as ambitious before discussing any dates.", "The other speaker presents the timetable before taking questions."],
            correctAnswer: 0,
            explanation: "Le détail de la relance indique la difficulté envisagée.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "That’s quite ambitious. How much testing time does that leave? I’m not against the idea itself. Could we trial it with one group first? Quel énoncé garde l’interprétation ouverte ?",
            options: ["Jo has vetoed the project.", "Jo may be concerned about the deadline.", "Jo is certain that nobody can help."],
            correctAnswer: 1,
            explanation: "May laisse le témoin préciser.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "That’s quite ambitious. How much testing time does that leave? I’m not against the idea itself. Could we trial it with one group first? Quelle question vérifie sans transformer une hypothèse en accusation ?",
            options: ["Why have you refused to help us?", "When did you decide to cancel?", "Is the testing time your main concern?"],
            correctAnswer: 2,
            explanation: "La première demande confirmation du point précis.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Un collègue dit « That might be tricky with two rooms. » Quelle relance est la plus ciblée ?",
            options: ["Which part of using two rooms seems tricky?", "Would you prefer to postpone all the sessions?", "Shall we assume both rooms are unavailable?"],
            correctAnswer: 0,
            explanation: "La question reprend la contrainte nommée.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Que peut changer l’intonation de « Interesting » ?",
            options: ["It fixes one meaning in every conversation.", "It can suggest enthusiasm or hesitation in context.", "It replaces the need to hear the next sentence."],
            correctAnswer: 1,
            explanation: "L’intonation et le contexte apportent des indices complémentaires.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "« Could we try it first? » propose…",
            options: ["A permanent ban.", "A guarantee that the plan will succeed.", "A trial before a wider decision."],
            correctAnswer: 2,
            explanation: "First indique une étape avant un engagement plus large.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "Are you worried ___ the deadline?",
            options: ["across", "about", "beneath"],
            correctAnswer: 1,
            explanation: "Worried about et concerned about introduisent la préoccupation.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "Do you ___ that we need more time? (vouloir dire)",
            options: ["say to", "suggesting", "mean"],
            correctAnswer: 2,
            explanation: "Mean by demande le sens attribué à un terme.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "It might ___ a concern about timing. (be)",
            options: ["be", "is", "been"],
            correctAnswer: 0,
            explanation: "Un modal est suivi de la base verbale.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "She is unsure rather ___ opposed.",
            options: ["as", "than", "to"],
            correctAnswer: 1,
            explanation: "Rather than permet d’affiner l’interprétation.",
          },
        ]} />
      ),
    },
  ],
};
