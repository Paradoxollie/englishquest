import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course57: LessonContent = {
  courseNumber: 57,
  title: "Raconter un incident en ordonnant les faits",
  objective: "Rédiger un bref récit qui distingue l’état initial, l’incident et ce qui l’avait précédé.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The badge had been activated at 8.45.", meaning: "L’activation précède le problème d’accès." },
            { english: "A technician was checking the door when the visitor arrived.", meaning: "La vérification était déjà en cours à l’arrivée." },
            { english: "The visitor reported the fault at 9.15.", meaning: "Le signalement est un événement daté." },
          ]}
        >
          {"Le badge d’un visiteur cesse de fonctionner à 9 h 15. Il avait été activé à 8 h 45. Un technicien vérifiait la porte lorsque le visiteur est arrivé. Raconte l’incident sans inventer sa cause."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "At 9.15 yesterday, I was explaining the fault when the call ended.", meaning: "Was + -ing installe le décor au passé avec I." },
            { english: "By nine, they had already tested the alarm.", meaning: "Had construit l’antériorité au repère passé." },
            { english: "The lift stopped while we were going up.", meaning: "While introduit ici une action en cours." },
            { english: "Nobody knew why it failed that day.", meaning: "Know a pour prétérit knew." },
          ]}
        >
          {"Décide ce qui fait avancer le récit, ce qui en constitue le décor et ce qui avait déjà eu lieu. Deux événements proches dans le temps peuvent coïncider sans que l’un soit la cause de l’autre."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"A failed badge at 9.15"}
          text={"The visitor reported a badge problem at a quarter past nine. The log shows that reception had activated the badge at 8.45. When the visitor reached the entrance, a technician was checking the door. These three details answer different questions: what had already happened, what was in progress and what was reported. They do not establish that the technician caused the fault. The office is comparing the badge record with the door log before assigning a cause."}
          question={"Quel lien le bulletin pourrait-il affirmer entre l’intervention et la panne ?"}
          feedback={"Il peut dire que l’intervention était en cours à l’arrivée. « A technician was checking the door when the visitor arrived. » Pour attribuer la panne au technicien, il faudrait un autre indice."}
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
            question: "The badge had been activated at 8.45. A technician was checking the door when the visitor arrived. The visitor reported the fault at 9.15. Dans le rapport du badge, quel événement est antérieur à 9 h 15 ?",
            options: ["Activation at 8.45.", "A replacement promised for tomorrow.", "The technician finishing after lunch."],
            correctAnswer: 0,
            explanation: "L’activation est située trente minutes avant le signalement.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The badge had been activated at 8.45. A technician was checking the door when the visitor arrived. The visitor reported the fault at 9.15. Le technicien « was checking » à l’arrivée. Quelle information reste ouverte ?",
            options: ["Whether someone was checking at that time.", "Whether the check caused the fault.", "Whether the visitor arrived."],
            correctAnswer: 1,
            explanation: "La simultanéité n’établit aucune cause.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The badge had been activated at 8.45. A technician was checking the door when the visitor arrived. The visitor reported the fault at 9.15. « By the time we arrived, the doors had closed. » Quel constat découle du récit ?",
            options: ["We watched them close afterwards.", "We closed them ourselves.", "The doors were already closed when we arrived."],
            correctAnswer: 2,
            explanation: "Had closed place la fermeture avant notre arrivée.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Le serveur est tombé en panne pendant un appel. Quelle phrase décrit ce décor ?",
            options: ["We were talking when the server failed.", "We will talk after the repair.", "We had never spoken to each other."],
            correctAnswer: 0,
            explanation: "Were talking présente l’action en cours au moment de la panne.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Quel mot ordonne deux événements sans affirmer une cause ?",
            options: ["Therefore", "Afterwards", "Consequently"],
            correctAnswer: 1,
            explanation: "Afterwards les place dans le temps. Les deux autres marquent une conséquence.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "La panne a été signalée, l’enquête continue. Quelle fin reste fidèle ?",
            options: ["The visitor definitely caused it.", "The repair had been completed before any report.", "The cause is still being investigated."],
            correctAnswer: 2,
            explanation: "Aucun responsable ni résultat d’enquête n’est établi.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "At 9.15 yesterday, I ___ explaining the fault when the call ended. (be)",
            options: ["am", "was", "were"],
            correctAnswer: 1,
            explanation: "Was + -ing installe le décor au passé avec I.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "By nine, they ___ already tested the alarm. (have)",
            options: ["are", "will", "had"],
            correctAnswer: 2,
            explanation: "Had construit l’antériorité au repère passé.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The lift stopped ___ we were going up. Choose the conjunction meaning pendant que.",
            options: ["while", "because of", "despite"],
            correctAnswer: 0,
            explanation: "While introduit ici une action en cours.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "Nobody ___ why it failed that day. (know, prétérit)",
            options: ["known", "knew", "knows"],
            correctAnswer: 1,
            explanation: "Know a pour prétérit knew.",
          },
        ]} />
      ),
    },
  ],
};
