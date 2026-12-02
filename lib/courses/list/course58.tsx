import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course58: LessonContent = {
  courseNumber: 58,
  title: "Reformuler des consignes pour un autre public",
  objective: "Transmettre en anglais le lieu, l’action et l’exception sans ajouter une règle.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Most visitors should use the garden door.", meaning: "La porte du jardin sert de sortie au groupe général." },
            { english: "Wheelchair users should leave through reception.", meaning: "L’accueil constitue l’itinéraire accessible indiqué." },
            { english: "Both routes lead to the square.", meaning: "Tous les visiteurs peuvent se retrouver sur la même place." },
          ]}
        >
          {"Lis cette consigne pour des visiteurs. La sortie habituelle est fermée. Tous passent par la porte du jardin, sauf les utilisateurs de fauteuil roulant qui passent par l’accueil. Les deux itinéraires rouvrent sur la place."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Both routes lead to the square.", meaning: "Lead to introduit une destination." },
            { english: "All bags are allowed except large suitcases.", meaning: "Except signale l’exception à la règle." },
            { english: "You need to show your ticket at the door.", meaning: "Your reprend le visiteur auquel on s’adresse." },
            { english: "The same rule applies to both groups.", meaning: "Apply to précise qui est concerné." },
          ]}
        >
          {"Pour transmettre une consigne, conserve le groupe concerné, l’action, la destination et l’exception. Une phrase simple peut être plus précise qu’un synonyme approximatif. Vérifie ensuite ce que l’autre a compris."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Two ways to the same meeting point"}
          text={"Visitors arriving at the centre will see a sign over the usual exit. Most people are being directed out through the garden door. Wheelchair users are asked to leave through reception, which provides the accessible route. Both routes end on the square, where groups can meet again. A volunteer shortened the instructions to “Everyone out through the garden.” It was quick to say but would send some visitors the wrong way. The sign needs to be short enough to follow and precise enough to preserve the exception."}
          question={"Transmets la consigne à un groupe en deux phrases au maximum."}
          feedback={"« Use the garden door, or leave through reception if you use a wheelchair. We’ll all meet on the square. » L’exception porte sur le chemin, tandis que le point de rencontre est commun."}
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
            question: "Most visitors should use the garden door. Wheelchair users should leave through reception. Both routes lead to the square. Un visiteur en fauteuil roulant demande quelle sortie prendre. Que réponds-tu ?",
            options: ["Use the garden door like everyone else.", "Please leave through reception.", "The square is closed today."],
            correctAnswer: 1,
            explanation: "La consigne prévoit explicitement cet itinéraire.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Most visitors should use the garden door. Wheelchair users should leave through reception. Both routes lead to the square. Quel renseignement peut être donné à tout le groupe ?",
            options: ["You must all use the same door.", "Reception is closed to everyone.", "You will meet on the square."],
            correctAnswer: 2,
            explanation: "Les itinéraires convergent sur la place.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Most visitors should use the garden door. Wheelchair users should leave through reception. Both routes lead to the square. Quelle simplification déforme le message ?",
            options: ["Everyone must use the garden door.", "Most people leave through the garden.", "Both groups meet outside on the square."],
            correctAnswer: 0,
            explanation: "Everyone efface l’exception d’accessibilité.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Une affiche dit « Bring ID unless you already have a pass ». Qui est dispensé de la pièce d’identité ?",
            options: ["Everyone who forgot their pass.", "Visitors who already have a pass.", "Only members of staff."],
            correctAnswer: 1,
            explanation: "Unless introduit la dispense.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Tu as expliqué quel chemin emprunter en sortant du musée. Quelle question te permet de vérifier que le groupe pourra suivre la consigne ?",
            options: ["Was the announcement easy to hear?", "Did you receive the same notice as the group leader?", "Which door will your group use?"],
            correctAnswer: 2,
            explanation: "La réponse doit révéler le trajet compris.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "L’avis interdit les grandes valises. Quelle reformulation conserve la limite ?",
            options: ["Large suitcases are not allowed.", "All bags are banned.", "Everyone must bring a suitcase."],
            correctAnswer: 0,
            explanation: "Large limite le type de bagage concerné.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "Both routes lead ___ the square.",
            options: ["at", "with", "to"],
            correctAnswer: 2,
            explanation: "Lead to introduit une destination.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "All bags are allowed ___ large suitcases. (sauf)",
            options: ["except", "beside", "until"],
            correctAnswer: 0,
            explanation: "Except signale l’exception à la règle.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "You need to show ___ own ticket at the door. The instruction addresses the ticket holder.",
            options: ["their", "your", "our"],
            correctAnswer: 1,
            explanation: "Your reprend le visiteur auquel on s’adresse.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The same rule applies ___ both groups.",
            options: ["of", "under", "to"],
            correctAnswer: 2,
            explanation: "Apply to précise qui est concerné.",
          },
        ]} />
      ),
    },
  ],
};
