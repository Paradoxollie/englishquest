import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course63: LessonContent = {
  courseNumber: 63,
  title: "Réécrire pour changer de registre",
  objective: "Produire deux versions qui conservent les faits et ajustent adresse, formulation et chute.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Thanks for helping me carry the box on Thursday.", meaning: "La personne remercie une amie pour une action précise." },
            { english: "The parcel arrived two days after the agreed date.", meaning: "Le courrier relève un écart de deux jours." },
            { english: "I would appreciate a refund of the delivery charge.", meaning: "La demande porte sur les frais de livraison." },
          ]}
        >
          {"Un colis attendu mardi est arrivé jeudi. Une amie t’a aidé à le porter. Tu écris d’abord à ton amie, puis au fournisseur pour demander le remboursement des frais de livraison. Tu ne connais pas la cause du retard."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "I would appreciate an update.", meaning: "Update commence par un son vocalique." },
            { english: "I am writing to request a refund.", meaning: "L’infinitif avec to donne le but du courrier." },
            { english: "The parcel arrived two days after the concert.", meaning: "After situe l’événement ultérieur." },
            { english: "Could you look into this issue?", meaning: "Look into signifie examiner un problème." },
          ]}
        >
          {"Le changement de registre modifie adresse, vocabulaire et demande. Conserve date, objet et degré de certitude. An order et a delivery charge ne désignent pas la même somme. Un courrier ferme peut rester factuel."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Two days late, two different readers"}
          text={"The supplier promised a Tuesday delivery. The box arrived on Thursday, when a friend helped carry it inside. In a message to the friend, the helpful act and a personal thank-you matter most. In a complaint, the supplier needs the agreed date, the actual date and a remedy it can identify. Calling the driver careless would add a cause the customer cannot establish. Asking for the delivery charge back is more precise than saying “refund everything”, which could include the goods themselves."}
          question={"Réécris « You let me down. Refund everything. » pour rendre la demande vérifiable."}
          feedback={"« The parcel arrived on Thursday, two days after the agreed date. I would appreciate a refund of the delivery charge. » La somme demandée correspond au service en cause."}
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
            question: "Thanks for helping me carry the box on Thursday. The parcel arrived two days after the agreed date. I would appreciate a refund of the delivery charge. Quel détail doit survivre au changement de registre ?",
            options: ["The parcel arrived on Thursday.", "The use of the greeting Hi.", "The number of exclamation marks."],
            correctAnswer: 0,
            explanation: "La date est un fait de la situation.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Thanks for helping me carry the box on Thursday. The parcel arrived two days after the agreed date. I would appreciate a refund of the delivery charge. Quel montant est demandé dans « a refund of the delivery charge » ?",
            options: ["The price of every item.", "The amount paid for shipping.", "Compensation for an unnamed accident."],
            correctAnswer: 1,
            explanation: "Delivery charge désigne les frais d’envoi.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Thanks for helping me carry the box on Thursday. The parcel arrived two days after the agreed date. I would appreciate a refund of the delivery charge. Quelle phrase évite d’attribuer une cause inconnue ?",
            options: ["Your driver deliberately held the parcel.", "The warehouse lost it on purpose.", "The parcel arrived on Thursday."],
            correctAnswer: 2,
            explanation: "Seule la date d’arrivée a été établie.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Un ami demande « Can you sort this out? ». Quel équivalent convient à un fournisseur ?",
            options: ["Could you look into this issue, please?", "I would be grateful if you could explain how this was resolved last week.", "Thank you for confirming that the issue has been resolved."],
            correctAnswer: 0,
            explanation: "Could you look into…? demande une intervention avec un registre adapté au fournisseur, sans départager les responsabilités.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Quel objet de message permet de traiter une réclamation ?",
            options: ["A thought", "Late delivery of order 42 and refund request", "You know what I mean"],
            correctAnswer: 1,
            explanation: "La commande et l’action attendue sont identifiables.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quelle fin indique clairement la suite souhaitée ?",
            options: ["That’s everything that happened in my week.", "I might buy something someday.", "Please let me know when the refund has been processed."],
            correctAnswer: 2,
            explanation: "La phrase donne au destinataire une action concrète.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "I would appreciate ___ update. (article)",
            options: ["a", "an", "some"],
            correctAnswer: 1,
            explanation: "Update commence par un son vocalique.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "I am writing ___ request a refund.",
            options: ["for", "by", "to"],
            correctAnswer: 2,
            explanation: "L’infinitif avec to donne le but du courrier.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The parcel arrived two days ___ the concert.",
            options: ["after", "during", "while"],
            correctAnswer: 0,
            explanation: "After situe l’événement ultérieur.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "Could you look ___ this issue? (examiner)",
            options: ["up to", "into", "away"],
            correctAnswer: 1,
            explanation: "Look into signifie examiner un problème.",
          },
        ]} />
      ),
    },
  ],
};
