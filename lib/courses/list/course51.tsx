import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course51: LessonContent = {
  courseNumber: 51,
  title: "Comparer deux propositions",
  objective: "Recommander une sortie en donnant deux comparaisons exactes.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Coach: £12 per person. Arrival at 10.00.", meaning: "Le car arrive à dix heures et coûte douze livres par personne." },
            { english: "Rail: £9 per person. Arrival at 10.20.", meaning: "Le train arrive plus tard et chaque billet coûte neuf livres." },
            { english: "Both prices include the return journey.", meaning: "Dans les deux cas, le retour est compris." },
          ]}
        >
          {"Le club organise une sortie pour 24 élèves. Le bus part à neuf heures et coûte 12 £ par personne. Le train coûte 9 £ et arrive vingt minutes plus tard. Le budget est de 250 £."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Bus A has 20 seats and B has 40. B has twice as many seats as A.", meaning: "Seats et chairs sont des noms comptables au pluriel." },
            { english: "Tickets cost £8 and £5. The second costs three pounds less.", meaning: "Less porte sur le prix. Fewer servirait à compter des objets." },
            { english: "X arrives at eight and Y at nine. X arrives an hour earlier.", meaning: "On compare deux heures d’arrivée." },
            { english: "The costs are equal. A is just as expensive as B.", meaning: "La comparaison d’égalité se construit avec as… as." },
          ]}
        >
          {"Compare la même unité des deux côtés. Three pounds less per pupil devient £72 less for 24 pupils. Twenty minutes later porte sur l’arrivée. Twice as much et twice as many distinguent quantité et nombre."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"The cheaper ticket that changes the morning"}
          text={"The school travel desk received two return quotes for twenty-four pupils. The coach would leave at nine and reach the museum at ten. At £12 a head, it looked convenient, until the treasurer checked the £250 budget. Rail would bring the group in at 10.20 for £9 each. The museum can hold the introduction for twenty minutes. One pupil called the train slower, but the desk has still not been told when it leaves."}
          question={"Le journal peut-il écrire que le train met vingt minutes de plus ? Quel titre pourrait-il publier ?"}
          feedback={"On connaît l’écart entre les arrivées. Il manque le départ du train pour comparer les durées. « Rail saves school £72 but brings pupils in later » chiffre l’économie pour le groupe."}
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
            question: "Coach: £12 per person. Arrival at 10.00. Rail: £9 per person. Arrival at 10.20. Both prices include the return journey. Pour les 24 élèves du club, quel total correspond au train à 9 £ ?",
            options: ["£216", "£288", "£240"],
            correctAnswer: 0,
            explanation: "Multiplie le prix individuel de 9 £ par les 24 voyageurs.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Coach: £12 per person. Arrival at 10.00. Rail: £9 per person. Arrival at 10.20. Both prices include the return journey. Quel message conserve l’information de deux billets aller-retour à 9 £ et 12 £ ?",
            options: ["Rail saves £3 for the whole group.", "The train saves £3 per person on the return fare.", "The train saves £3 on each leg of the journey."],
            correctAnswer: 1,
            explanation: "Le prix annoncé couvre déjà l’aller et le retour. Le multiplier encore par deux fausserait l’écart.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Coach departs at 9.00. £12 per person. Arrival at 10.00. Rail: £9 per person. Arrival at 10.20. Both prices include the return journey. Un élève dit « The coach is quicker. » Quel renseignement manque pour comparer les durées des trajets ?",
            options: ["The price of the coach return.", "The number of travellers.", "The train’s departure time."],
            correctAnswer: 2,
            explanation: "Les heures d’arrivée sont données. La durée dépend aussi du départ de chaque véhicule.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Un groupe de dix compare 5 £ et 7 £ par personne. De combien diffèrent les totaux ?",
            options: ["£20", "£2", "£12"],
            correctAnswer: 0,
            explanation: "Deux livres par personne font vingt livres pour le groupe.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Deux visites coûtent la même somme. Un billet inclut le déjeuner. Quelle comparaison est étayée ?",
            options: ["The two days have the same total cost whatever you eat.", "The ticket prices are equal, but one includes lunch.", "Both groups will receive lunch."],
            correctAnswer: 1,
            explanation: "Les billets ont le même prix. Les autres dépenses dépendent de ce que chacun fera.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Bus X arrives at 11.15 and Y at 11.45. Which comparison is accurate?",
            options: ["X leaves half an hour earlier than Y.", "X takes half an hour less than Y.", "X arrives half an hour earlier than Y."],
            correctAnswer: 2,
            explanation: "L’écart entre les arrivées ne donne ni l’heure du départ ni la durée du trajet.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "Bus A has 20 seats and B has 40. B has twice as ___ seats as A.",
            options: ["much", "many", "more"],
            correctAnswer: 1,
            explanation: "Seats et chairs sont des noms comptables au pluriel.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "Tickets cost £8 and £5. The second costs three pounds ___.",
            options: ["fewer", "least", "less"],
            correctAnswer: 2,
            explanation: "Less porte sur le prix. Fewer servirait à compter des objets.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "X arrives at eight and Y at nine. X arrives an hour ___.",
            options: ["earlier", "later", "longer"],
            correctAnswer: 0,
            explanation: "On compare deux heures d’arrivée.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The costs are equal. A is just as expensive ___ B.",
            options: ["than", "as", "that"],
            correctAnswer: 1,
            explanation: "La comparaison d’égalité se construit avec as… as.",
          },
        ]} />
      ),
    },
  ],
};
