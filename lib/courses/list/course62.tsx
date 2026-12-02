import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course62: LessonContent = {
  courseNumber: 62,
  title: "Attribuer et comparer deux récits",
  objective: "Rapporter un point d’accord et une divergence en nommant les sources.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The organiser says the basic ticket price stayed the same.", meaning: "L’organisatrice parle du tarif de base." },
            { english: "The treasurer reports a rise in booking fees.", meaning: "Le trésorier vise un supplément distinct du tarif de base." },
            { english: "Both mention higher transport costs.", meaning: "Les deux sources convergent sur les frais de transport." },
          ]}
        >
          {"Après un festival, l’organisatrice dit que le prix des billets est resté stable. Le trésorier indique que les frais de réservation ont augmenté. Les deux parlent d’une hausse du coût du transport."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "According to the treasurer, fees rose.", meaning: "According to marque l’attribution." },
            { english: "Both speakers mention the higher travel costs.", meaning: "Both marque un sujet pluriel." },
            { english: "Neither report gives the final total.", meaning: "Neither report est traité ici comme un groupe singulier." },
            { english: "The fee rose, whereas the base price stayed stable.", meaning: "Whereas relie deux propositions en contraste." },
          ]}
        >
          {"Attribute chaque affirmation à la bonne personne et conserve son objet précis. Acknowledge reconnaît un point. Claim attribue une affirmation et peut marquer une distance. Disagree n’est justifié que si les deux sources parlent réellement du même élément."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Two prices hiding inside one festival ticket"}
          text={"The festival organiser told the paper that the basic ticket price had stayed the same. The treasurer said families who booked online had paid a higher fee. At first sight their accounts seem incompatible. In fact, a ticket can keep its face value while a separate booking charge rises. Both interviewees also mentioned higher transport costs, though neither supplied an amount. Before adding up a family's bill, the reporter would need to know how the ticket was bought and which journey the family made."}
          question={"Quelle divergence est réelle ? Laquelle naît d’un mot imprécis dans le titre ?"}
          feedback={"L’organisatrice décrit le prix de base et le trésorier le supplément. « The basic price was unchanged, while online booking fees rose. » Tous deux signalent la hausse du transport, sans la chiffrer."}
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
            question: "The organiser says the basic ticket price stayed the same. The treasurer reports a rise in booking fees. Both mention higher transport costs. Les propos sur le billet et les frais sont-ils nécessairement incompatibles ?",
            options: ["Yes. Every fee is part of the stated base price by definition.", "Yes. Both speakers describe exactly the same item.", "No. The base price and the booking fee are different items."],
            correctAnswer: 2,
            explanation: "On peut conserver un tarif de base tout en augmentant un supplément.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The organiser says the basic ticket price stayed the same. The treasurer reports a rise in booking fees. Both mention higher transport costs. Quelle phrase attribue correctement la hausse des frais de réservation ?",
            options: ["The treasurer reports higher booking fees.", "The organiser admits raising the base price.", "Both speakers deny any increase in fees."],
            correctAnswer: 0,
            explanation: "Le trésorier nomme le supplément.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The organiser says the basic ticket price stayed the same. The treasurer reports a rise in booking fees. Both mention higher transport costs. Quel point est commun aux deux témoignages ?",
            options: ["All ticket prices fell.", "Transport became more expensive.", "Booking fees were abolished."],
            correctAnswer: 1,
            explanation: "Les deux sources citent le transport.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Quelle reformulation fidèle convient à « We may have underestimated demand » ?",
            options: ["They prove that demand doubled.", "They deny any uncertainty about demand.", "They acknowledge that demand may have been underestimated."],
            correctAnswer: 2,
            explanation: "Le modal et l’idée de reconnaissance doivent être maintenus.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Quel verbe neutre attribue une information sans garantir sa vérité ?",
            options: ["reports", "disproves", "settles"],
            correctAnswer: 0,
            explanation: "Reports indique ce que la source communique.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quel document aiderait à comparer deux affirmations sur un « total price » ?",
            options: ["The totals again, rounded to the nearest pound.", "A breakdown showing what each total includes.", "A comparison of ticket sales that leaves the fees unspecified."],
            correctAnswer: 1,
            explanation: "Il faut vérifier si les mêmes postes entrent dans les deux sommes.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "According ___ the treasurer, fees rose.",
            options: ["to", "of", "at"],
            correctAnswer: 0,
            explanation: "According to marque l’attribution.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "Both speakers ___ the higher travel costs. (mention, présent)",
            options: ["mentions", "mention", "mentioning"],
            correctAnswer: 1,
            explanation: "Both marque un sujet pluriel.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "Neither report ___ the final total. (give, accord singulier)",
            options: ["give to", "giving", "gives"],
            correctAnswer: 2,
            explanation: "Neither report est traité ici comme un groupe singulier.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The fee rose, ___ the base price stayed stable. Choose the contrast.",
            options: ["whereas", "because of", "despite"],
            correctAnswer: 0,
            explanation: "Whereas relie deux propositions en contraste.",
          },
        ]} />
      ),
    },
  ],
};
