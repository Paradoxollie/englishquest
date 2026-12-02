import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course60: LessonContent = {
  courseNumber: 60,
  title: "Choisir un projet et défendre sa décision",
  objective: "Rédiger un avis au conseil puis répondre oralement à une objection à partir du dossier.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The workshop can take all twenty pupils for £200.", meaning: "L’atelier respecte ici le budget et la capacité nécessaires." },
            { english: "The guided visit can only take sixteen pupils at a time.", meaning: "La visite ne peut pas accueillir tout le groupe en une séance." },
            { english: "A second guided session has not been confirmed.", meaning: "Un second créneau reste à vérifier." },
          ]}
        >
          {"Le conseil a 240 £ pour une sortie de 20 élèves. L’atelier coûte 10 £ par élève et accepte 20 participants. La visite coûte 8 £ et accepte 16 participants. Tous doivent pouvoir participer le même jour."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "The workshop is within our budget, as it costs less than the limit.", meaning: "Within signifie que le plafond est respecté." },
            { english: "We can proceed provided that everyone agrees.", meaning: "Provided that et on condition that introduisent une condition." },
            { english: "The second visit depends on a new time slot.", meaning: "Depend on relie le choix à sa condition." },
            { english: "The cost per pupil is £8.", meaning: "Per donne l’unité de calcul." },
          ]}
        >
          {"Défends un choix par un critère, une donnée et un lien entre les deux. Reconnais l’avantage de l’option écartée. Si une contrainte change, recalcule ce qu’elle permet avant de maintenir ton avis."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Twenty places or a cheaper ticket?"}
          text={"The school council has £240 and wants all twenty pupils to take part on the same day. The workshop offers exactly twenty places at £10 each. A guided visit costs only £8 a head but takes sixteen people at a time. At the meeting somebody multiplied eight by twenty and announced an instant saving. That calculation would be relevant if four more places, or a second session that day, could actually be booked. Neither has been confirmed. The workshop, meanwhile, would leave forty pounds unspent."}
          question={"Réponds au conseiller qui privilégie l’offre à 8 £. Quelle information pourrait te faire changer d’avis ?"}
          feedback={"« A £160 visit would be cheaper if all twenty places were available that day. At present, only the £200 workshop guarantees that everyone can go. » Vérifier un créneau pour les quatre élèves restants."}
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
            question: "The workshop can take all twenty pupils for £200. The guided visit can only take sixteen pupils at a time. A second guided session has not been confirmed. Avec 240 £ et vingt présents, quel choix satisfait directement les deux contraintes ?",
            options: ["One workshop session at £200.", "One guided visit for all twenty at once.", "A second visit already guaranteed."],
            correctAnswer: 0,
            explanation: "La capacité de l’atelier est vingt et son prix total reste sous le plafond.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The workshop can take all twenty pupils for £200. The guided visit can only take sixteen pupils at a time. A second guided session has not been confirmed. Pourquoi le tarif de 8 £ ne suffit-il pas à choisir la visite ?",
            options: ["It costs more per pupil than the workshop.", "Its capacity is below the group size.", "It has no guide."],
            correctAnswer: 1,
            explanation: "La capacité et le coût doivent être vérifiés ensemble.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The workshop can take all twenty pupils for £200. The guided visit can only take sixteen pupils at a time. A second guided session has not been confirmed. Quelle objection reconnaît un vrai avantage de la visite ?",
            options: ["It can certainly take forty at once.", "Its second session is already booked.", "Its price per pupil is lower."],
            correctAnswer: 2,
            explanation: "Huit livres est effectivement moins cher que dix.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Dix-neuf élèves viennent. La remise exige vingt. Quelle information manque ?",
            options: ["The price the organiser will apply to nineteen pupils.", "Whether nineteen is less than twenty.", "Whether a pupil is absent."],
            correctAnswer: 0,
            explanation: "La condition du tarif réduit n’est plus satisfaite.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Quelle conclusion montre qu’une décision peut être revue ?",
            options: ["The first decision can never change.", "If a second slot is confirmed, I would compare both options again.", "We can assume there is always a second slot."],
            correctAnswer: 1,
            explanation: "Une nouvelle disponibilité peut modifier le choix.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quel compte rendu distingue une proposition d’un engagement ?",
            options: ["The school has paid already.", "Every family has signed.", "We recommend the workshop, subject to the organiser’s reply."],
            correctAnswer: 2,
            explanation: "Une recommandation sous condition ne prouve ni paiement ni accord des familles.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "The workshop is ___ our budget, as it costs less than the limit.",
            options: ["beyond", "within", "above"],
            correctAnswer: 1,
            explanation: "Within signifie que le plafond est respecté.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "We can proceed provided ___ everyone agrees.",
            options: ["which", "who", "that"],
            correctAnswer: 2,
            explanation: "Provided that et on condition that introduisent une condition.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The second visit depends ___ a new time slot.",
            options: ["on", "of", "at"],
            correctAnswer: 0,
            explanation: "Depend on relie le choix à sa condition.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The cost ___ pupil is £8. Choose the unit marker.",
            options: ["over", "per", "by the time"],
            correctAnswer: 1,
            explanation: "Per donne l’unité de calcul.",
          },
        ]} />
      ),
    },
  ],
};
