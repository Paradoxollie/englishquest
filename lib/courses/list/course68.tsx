import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course68: LessonContent = {
  courseNumber: 68,
  title: "Faire la synthèse de sources divergentes",
  objective: "Écrire une synthèse où les trois sources sont identifiables et la limite expliquée.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Twenty-one of the thirty respondents requested a daily vegetarian option.", meaning: "Le sondage mesure un souhait parmi les répondants." },
            { english: "The till recorded fourteen vegetarian meals on Tuesday.", meaning: "Le registre compte les ventes d’un mardi." },
            { english: "The cook says the dish sold out at 12.35.", meaning: "Le témoignage donne une raison possible pour laquelle les ventes ont été plafonnées." },
          ]}
        >
          {"Trois sources parlent de la cantine. Un sondage volontaire compte 30 répondants dont 21 souhaitent une option végétarienne quotidienne. Un registre compte 14 plats végétariens vendus mardi. La cuisinière dit que le plat s’est épuisé à 12 h 35."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "The till records sales, whereas the poll records preferences.", meaning: "Whereas met deux observations en regard." },
            { english: "The dish sold out before one.", meaning: "Sell out signifie que tout le stock a été vendu." },
            { english: "According to the cook, no portions remained.", meaning: "According to attribue une information." },
            { english: "We cannot draw a firm conclusion from one day.", meaning: "Conclusion est le nom qui désigne le résultat du raisonnement." },
          ]}
        >
          {"Identifie l’unité de chaque chiffre. Un souhait, un achat et un événement rapporté ne mesurent pas la même chose. Compare les sources par question, puis repère une limite et l’information qui permettrait de la lever."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"What the till could never count"}
          text={"In a voluntary canteen poll, twenty-one of thirty respondents wanted a vegetarian option every day. The till recorded fourteen vegetarian meals on Tuesday. Asked about the difference, the cook said the dish had sold out at 12.35. The figures therefore answer different questions. A preference is not a purchase, and once the dish was gone, the till could no longer register demand for it. Recording the time of the last sale and requests made afterwards over several days would help the kitchen plan quantities."}
          question={"Comment relier les trois sources sans transformer les quatorze ventes en plafond de demande ?"}
          feedback={"« The poll records a preference, the till counts fourteen purchases on Tuesday, and the cook’s account suggests that later demand may have gone unmet. » Les demandes ultérieures restent à compter."}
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
            question: "Twenty-one of the thirty respondents requested a daily vegetarian option. The till recorded fourteen vegetarian meals on Tuesday. The cook says the dish sold out at 12.35. Dans le sondage, que compte 21 ?",
            options: ["Meals sold after 12.35.", "Pupils who did not eat on Tuesday.", "Respondents who wanted a daily option."],
            correctAnswer: 2,
            explanation: "Le sondage porte sur une préférence.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Twenty-one of the thirty respondents requested a daily vegetarian option. The till recorded fourteen vegetarian meals on Tuesday. The cook says the dish sold out at 12.35. Pourquoi 14 ventes ne mesurent-elles pas nécessairement toute la demande ?",
            options: ["The cook says the dish sold out.", "The poll covers daily preferences, so every respondent must have queued on Tuesday.", "The till counts individual meals, so it also counts every unsuccessful order."],
            correctAnswer: 0,
            explanation: "Une rupture de stock peut empêcher des achats supplémentaires.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Twenty-one of the thirty respondents requested a daily vegetarian option. The till recorded fourteen vegetarian meals on Tuesday. The cook says the dish sold out at 12.35. Quelle information complémentaire serait la plus pertinente ?",
            options: ["How many portions were sold before the final portion was bought.", "How many people asked for the dish after it sold out.", "How many dishes were on the menu at the beginning of lunch."],
            correctAnswer: 1,
            explanation: "Les demandes non satisfaites renseignent sur la demande au-delà des ventes.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Deux enquêtes comptent respectivement des visiteurs et des visites. Quel risque existe ?",
            options: ["Every visit is automatically a different person.", "People cannot visit twice.", "Repeat visits can inflate the count relative to individuals."],
            correctAnswer: 2,
            explanation: "Une personne peut produire plusieurs visites.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Une source apporte une explication plausible. Quel verbe conserve cette prudence ?",
            options: ["may explain", "disproves every alternative", "guarantees"],
            correctAnswer: 0,
            explanation: "May explain laisse ouverte la vérification.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Au sondage, 21 répondants sur 30 souhaitent une option végétarienne quotidienne. Mardi, 14 plats ont été vendus et le stock était épuisé à 12 h 35. Quel titre respecte ces trois informations ?",
            options: ["Seven pupils abandon vegetarian meals", "Poll suggests interest while Tuesday sales were limited by stock", "School proves that all pupils prefer one dish"],
            correctAnswer: 1,
            explanation: "Ce titre attribue l’intérêt au sondage et les ventes au mardi du registre. La rupture peut plafonner les ventes. Rien ne permet d’identifier sept désistements.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "The till records sales, ___ the poll records preferences. Choose the contrast.",
            options: ["whereas", "despite", "owing to"],
            correctAnswer: 0,
            explanation: "Whereas met deux observations en regard.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "The dish sold ___ before one. (épuisé)",
            options: ["off", "out", "up"],
            correctAnswer: 1,
            explanation: "Sell out signifie que tout le stock a été vendu.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "According ___ the cook, no portions remained.",
            options: ["in", "of", "to"],
            correctAnswer: 2,
            explanation: "According to attribue une information.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "We cannot draw a firm ___ from one day. (conclure, nom)",
            options: ["conclusion", "conclusive", "conclude"],
            correctAnswer: 0,
            explanation: "Conclusion est le nom qui désigne le résultat du raisonnement.",
          },
        ]} />
      ),
    },
  ],
};
