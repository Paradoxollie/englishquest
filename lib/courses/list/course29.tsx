import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course29: LessonContent = {
    courseNumber: 29,
    title: "Incertitude : May, Might & Maybe",
    objective: "Estimer la probabilité d’un événement et distinguer une hypothèse d’une autorisation.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"May et might permettent une hypothèse sans pourcentage fixe. Will peut présenter une prévision avec assurance sans garantir l’avenir."}
          examples={[
            { english: "The meeting may be upstairs. Maybe it’s upstairs.", meaning: "May be est ici un modal suivi du verbe. Maybe est un adverbe." },
            { english: "May I come in?", meaning: "La question demande une permission." },
          ]}
        >
          {"Le club a peut-être changé de salle. Tu le signales à une amie et demandes l’autorisation d’entrer à l’accueil."}
        </LessonExamples>
      ),
    },
        {
            title: "Exprimer un degré de certitude",
            content: (
              <LessonExamples
                examples={[
                  { english: "It may rain. It might rain.", meaning: "Dans les deux cas, la pluie est possible." },
                  { english: "I’m sure it’ll rain soon.", meaning: "I’m sure rend la confiance du locuteur explicite." },
                ]}
              >
                May, might et could peuvent tous introduire une possibilité. Le contexte et l’intonation comptent. Ces modaux ne correspondent pas à des pourcentages fixes.
              </LessonExamples>
            )
        },
        {
            title: "Maybe ou may be ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "Maybe he is ill.", meaning: "Peut-être qu’il est malade. La phrase contient déjà is." },
                  { english: "He may be ill.", meaning: "Il se peut qu’il soit malade. Be est ici le verbe après may." },
                ]}
              >
                Maybe, en un mot, se comporte comme un adverbe. May be, en deux mots, réunit le modal may et le verbe be.
              </LessonExamples>
            )
        },
        {
            title: "Demander une permission",
            content: (
              <LessonExamples
                examples={[
                  { english: "May I leave early today?", meaning: "Tu demandes l’autorisation de partir plus tôt." },
                  { english: "Can I borrow your pen?", meaning: "Tu demandes un stylo à un ami." },
                ]}
              >
                May I…? est une façon polie, assez formelle, de demander une permission. Can I…? est très courant dans la conversation.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Exprimer un doute",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 2,
                        question: "___ he likes football.",
                        options: ["May be", "Maybe", "May"],
                        correctAnswer: 1,
                        explanation: "C'est en début de phrase et suivi d'un sujet + verbe ('he likes'). C'est l'adverbe.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "Tu envisages sa présence actuelle chez lui. He ___ at home right now. (hypothèse au présent)",
                        options: ["maybe", "may be", "may have been"],
                        correctAnswer: 1,
                        explanation: "Il manque le verbe. 'He may be' = Il se peut qu'il soit.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "Quelle observation explique « The meeting may be upstairs. Maybe it’s upstairs. » ?",
                        options: ["May be est ici un modal suivi du verbe. Maybe est un adverbe.", "La question demande une permission.", "Le locuteur garantit que la réunion est annulée."],
                        correctAnswer: 0,
                        explanation: "May et might permettent une hypothèse sans pourcentage fixe. Will peut présenter une prévision avec assurance sans garantir l’avenir.",
                      },
                      {
                        id: 4,
                        reviewSection: 1,
                        question: "The sky is blue. It ___ rain, but I doubt it.",
                        options: ["must", "might", "has to be"],
                        correctAnswer: 1,
                        explanation: "Probabilité faible ('I doubt it') = might. Must exprimerait une quasi-certitude.",
                      },
                      {
                        id: 5,
                        reviewSection: 1,
                        question: "She ___ not want to come.",
                        options: ["mights", "might", "is"],
                        correctAnswer: 1,
                        explanation: "Les modaux sont invariables. Jamais de 'S'.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "« I think the bus will come. » Quelle reformulation respecte le propos ?",
                        options: ["L’arrivée est prouvée et irrévocable.", "La personne s’attend à voir le bus arriver.", "La personne interdit au bus de venir."],
                        correctAnswer: 1,
                        explanation: "Will présente ici une prévision. Il ne garantit pas l’événement.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "Le parent donne explicitement la permission. You ___ leave the table now.",
                        options: ["may", "might", "were able to"],
                        correctAnswer: 0,
                        explanation: "Donner la permission (formalité/autorité) = You may leave.",
                      },
                      {
                        id: 8,
                        reviewSection: 3,
                        question: "It is strictly forbidden. You ___ not enter.",
                        options: ["might", "may", "are allowed to"],
                        correctAnswer: 1,
                        explanation: "'You may not' exprime une interdiction formelle (l'inverse de la permission).",
                      },
                      {
                        id: 9,
                        reviewSection: 1,
                        question: "Sue est en retard en ce moment et on ignore pourquoi. She ___ stuck in traffic. Choisis l’hypothèse ouverte concernant ce trajet.",
                        options: ["can be", "might be", "was"],
                        correctAnswer: 1,
                        explanation: "Pour exprimer une probabilité sur un fait actuel, on utilise Might/May/Could, mais rarement Can (qui exprime plutôt la capacité).",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "La porte du bureau est ouverte mais tu veux recevoir l’autorisation d’entrer. Que dis-tu à la personne à l’accueil ?",
                        options: ["The meeting may be upstairs. Maybe it’s upstairs.", "May I come in?", "I went in yesterday."],
                        correctAnswer: 1,
                        explanation: "May I come in? donne à l’interlocuteur la possibilité d’autoriser l’entrée. May be upstairs exprimerait une incertitude sur le lieu.",
                      },
                    ]}
                />
            )
        }
    ]
};
