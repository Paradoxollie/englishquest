import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course9: LessonContent = {
  courseNumber: 9,
  title: "Quantité (Some / Any)",
  description: "Définir l'indéfini : Du, De la, Des.",
  icon: "⚖️",
  difficulty: "Difficile",
  objective: "Demander s’il reste quelque chose et proposer de partager ce que l’on a.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Some présente une quantité indéfinie. Any est fréquent quand l’existence reste ouverte. Dans Choose any seat, il indique le libre choix."}
          examples={[
            { english: "Would you like some bread?", meaning: "L’offre suppose que du pain est disponible." },
            { english: "Is there any juice left?", meaning: "La question vérifie s’il en reste, sans supposer la réponse." },
          ]}
        >
          {"Au pique-nique, tu offres le pain que tu as devant toi. Plus tard, tu ignores s’il reste du jus."}
        </LessonExamples>
      ),
    },
    {
      title: "Faire les courses",
      content: (
        <LessonExamples
          examples={[
            { english: "I bought apples.", meaning: "J’ai acheté des pommes." },
            { english: "I bought some apples for the pie.", meaning: "J’ai acheté des pommes pour la tarte." },
            { english: "I like apples.", meaning: "J’aime les pommes en général." },
          ]}
        >
          En anglais, un pluriel peut s’employer seul pour parler d’une quantité indéfinie. Some attire l’attention sur une certaine quantité, sans la chiffrer.
        </LessonExamples>
      )
    },
    {
      title: "Some et any dans la conversation",
      content: (
        <LessonExamples
          examples={[
            { english: "We’ve got some apples.", meaning: "Il nous reste des pommes." },
            { english: "Have we got any apples?", meaning: "On vérifie s’il en reste." },
            { english: "We haven’t got any apples.", meaning: "Il ne nous en reste aucune." },
          ]}
          note={"En phrase affirmative, any peut aussi signifier « n’importe quel », comme dans Pick any apple."}
        >
          Some est fréquent quand on affirme qu’il y a une quantité. Any est courant dans une question ouverte sur la quantité ou après une négation.
        </LessonExamples>
      )
    },
    {
      title: "Proposer ou demander quelque chose",
      content: (
        <LessonExamples
          examples={[
            { english: "Would you like some tea?", meaning: "Tu proposes du thé." },
            { english: "Could I have some water, please?", meaning: "Tu demandes un peu d’eau." },
          ]}
        >
          Quand tu offres quelque chose ou demandes une portion, some est naturel, même dans une question.
        </LessonExamples>
      )
    },
    {
      title: "Parler d’une grande quantité",
      content: (
        <LessonExamples
          examples={[
            { english: "Do you have many friends here?", meaning: "Friends se compte." },
            { english: "We don’t have much time.", meaning: "Time désigne ici une durée." },
            { english: "We have a lot of work and a lot of ideas.", meaning: "On peut exprimer les deux quantités avec a lot of." },
          ]}
        >
          Many accompagne les noms dénombrables au pluriel. Much accompagne les indénombrables. A lot of s’emploie avec les deux dans la conversation.
        </LessonExamples>
      )
    },
    {
      title: "Advice, information et luggage",
      content: (
        <LessonExamples
          examples={[
            { english: "Can I give you some advice?", meaning: "Je peux te donner un conseil ?" },
            { english: "I need a piece of information.", meaning: "J’ai besoin d’un renseignement." },
            { english: "Our luggage is here.", meaning: "Nos bagages sont là." },
          ]}
        >
          Dans leur sens courant, ces noms s’emploient comme indénombrables. Si tu veux préciser une unité, ajoute une expression comme a piece of ou parle d’un objet précis.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Exprimer une quantité",
      content: (
        <Quiz
          title="Quantities Master"
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Quelle observation explique « Would you like some bread? » ?",
              options: ["La question vérifie s’il en reste, sans supposer la réponse.", "L’offre suppose que du pain est disponible.", "Le locuteur informe d’une rupture de stock.", "La personne demande à son interlocuteur de lui donner le pain."],
              correctAnswer: 1,
              explanation: "Some présente une quantité indéfinie. Any est fréquent quand l’existence reste ouverte. Dans Choose any seat, il indique le libre choix.",
            },
            {
              id: 2,
              reviewSection: 4,
              question: "Tu poses une question neutre pour savoir si quelqu’un a des frères. Do you have ___ brothers?",
              options: ["a", "any", "an", "much"],
              correctAnswer: 1,
              explanation: "Any convient à une question neutre avec un nom pluriel.",
            },
            {
              id: 3,
              reviewSection: 2,
              question: "Wait! I have ___ good news.",
              options: ["any", "some", "many", "a"],
              correctAnswer: 1,
              explanation: "Phrase Affirmative (+) ➔ SOME.",
            },
            {
              id: 4,
              reviewSection: 3,
              question: "Tu demandes poliment un peu d’eau. Could I have ___ water, please?",
              options: ["a", "some", "many", "an"],
              correctAnswer: 1,
              explanation: "Pour demander une quantité d’eau, some water est naturel.",
            },
            {
              id: 5,
              reviewSection: 4,
              question: "I don't have ___ time to do this.",
              options: ["many", "much", "some", "a"],
              correctAnswer: 1,
              explanation: "Négatif + Indénombrable (Time) ➔ MUCH.",
            },
            {
              id: 6,
              reviewSection: 4,
              question: "Tu veux dire « beaucoup d’amis ». Do you have ___ friends at work?",
              options: ["much", "many", "a lot", "a"],
              correctAnswer: 1,
              explanation: "Friends se compte. Many signifie « beaucoup de ». A lot demanderait of.",
            },
            {
              id: 7,
              reviewSection: 0,
              question: "Devant un plateau plein, tu offres un biscuit. Quelle réplique formule directement cette offre ?",
              options: ["Did you buy any biscuits?", "Would you like some biscuits?", "Did anyone eat the biscuits?", "Would you bring some biscuits tomorrow?"],
              correctAnswer: 1,
              explanation: "Some convient à l’offre de biscuits disponibles. Les deux questions au passé portent sur l’achat ou la consommation.",
            },
            {
              id: 8,
              reviewSection: 2,
              question: "He doesn't have ___ idea what to do.",
              options: ["some", "any", "no", "much"],
              correctAnswer: 1,
              explanation: "Négatif (-) ➔ ANY.",
            },
            {
              id: 9,
              reviewSection: 0,
              question: "There are ___ people in the street.",
              options: ["much", "a lot of", "any", "little"],
              correctAnswer: 1,
              explanation: "Affirmative (+) + Pluriel. 'A lot of' est le meilleur choix naturel.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Au pique-nique, tu voudrais du jus. La carafe est opaque et tu ignores si elle est vide. Quelle question poses-tu ?",
              options: ["Would you like some bread?", "Is there any juice left?", "Any guest can choose a seat.", "Is there any bread left in the basket?"],
              correctAnswer: 1,
              explanation: "Is there any juice left? vérifie s’il reste du jus. Would you like some bread? propose du pain à quelqu’un d’autre.",
            },
          ]}
        />
      )
    }
  ],
};