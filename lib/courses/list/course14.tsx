import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course14: LessonContent = {
  courseNumber: 14,
  title: "Intentions et prévisions (Be going to)",
  description: "L'intention et la preuve.",
  icon: "🔮",
  difficulty: "Indispensable",
  objective: "Distinguer un projet déjà décidé, une prédiction fondée sur un indice et une offre spontanée.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Be going to sert également à annoncer une intention. I’ll close the door est une offre faite en réponse à la situation. Le contexte précise ce que la personne fait en parlant."}
          examples={[
            { english: "I’m meeting Eva at ten on Saturday.", meaning: "Le rendez-vous est fixé avec Eva." },
            { english: "Look at the glass! It’s going to fall.", meaning: "L’inclinaison visible motive la prévision." },
          ]}
        >
          {"Un rendez-vous est confirmé pour samedi. À la fenêtre un verre penche. À la porte ton ami propose soudain de t’aider."}
        </LessonExamples>
      ),
    },
    {
      title: "Une intention et un indice",
      content: (
        <LessonExamples
          examples={[
            { english: "I’m going to visit my aunt.", meaning: "La visite est dans mes projets." },
            { english: "Look at that glass on the edge. It’s going to fall!", meaning: "La position du verre motive ta prédiction." },
          ]}
        >
          Be going to peut annoncer une intention déjà formée ou une prédiction que la situation suggère.
        </LessonExamples>
      )
    },
    {
      title: "Accorder be",
      content: (
        <LessonExamples
          examples={[
            { english: "Are you going to come with us?", meaning: "Tu comptes venir avec nous ?" },
            { english: "She isn’t going to go by car.", meaning: "Elle ne compte pas y aller en voiture. Going to go est courant." },
          ]}
        >
          Garde going to devant la base du verbe et accorde be avec le sujet. La question commence par be.
        </LessonExamples>
      )
    },
    {
      title: "Parler d’une prévision et d’un ancien projet",
      content: (
        <LessonExamples
          examples={[
            { english: "Look at those clouds. It’s going to rain.", meaning: "Tu attires l’attention sur les nuages." },
            { english: "Look at those clouds. I think it’ll rain.", meaning: "Tu donnes ton avis sur la suite." },
            { english: "I was going to call you, but I lost your number.", meaning: "Tu avais l’intention d’appeler." },
          ]}
        >
          Le locuteur choisit comment présenter sa prévision. Will est également possible lorsque tu exprimes ton avis, même si tu vois un indice.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Annoncer une intention",
      content: (
        <Quiz
          title="Le Prophète"
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Quelle observation explique « I’m meeting Eva at ten on Saturday. » ?",
              options: ["L’inclinaison visible motive la prévision.", "Le rendez-vous est fixé avec Eva.", "Eva a refusé le rendez-vous.", "La personne propose de faire connaissance avec Eva sans avoir fixé d’heure."],
              correctAnswer: 1,
              explanation: "Be going to sert également à annoncer une intention. I’ll close the door est une offre faite en réponse à la situation. Le contexte précise ce que la personne fait en parlant.",
            },
            {
              id: 2,
              reviewSection: 3,
              question: "Exprime ce projet avec be going to. I ___ buy a house next year.",
              options: ["will", "am going to", "am going", "go to"],
              correctAnswer: 1,
              explanation: "Am going to buy présente l’intention annoncée. Will peut avoir d’autres emplois selon la situation.",
            },
            {
              id: 3,
              reviewSection: 1,
              question: "Quel indice justifie le mieux « You’re going to fall » ?",
              options: ["The ladder is shaking.", "You own a ladder.", "You bought it last month."],
              correctAnswer: 0,
              explanation: "Le mouvement actuel de l’échelle permet d’anticiper la chute.",
            },
            {
              id: 4,
              reviewSection: 0,
              question: "La porte est ouverte et ton amie a les mains prises. Fais une offre spontanée pour la fermer.",
              options: ["I’m meeting Jo by the door.", "I closed it yesterday.", "I’ll close it for you.", "Shall we leave it open?"],
              correctAnswer: 2,
              explanation: "I’ll close it propose de prendre en charge l’action.",
            },
            {
              id: 5,
              reviewSection: 3,
              question: "I ___ call you, but I lost your number.",
              options: ["am going to", "was going to", "will", "went to"],
              correctAnswer: 1,
              explanation: "Intention passée non réalisée (Plan abandonné). ➔ WAS GOING TO.",
            },
            {
              id: 6,
              reviewSection: 1,
              question: "Complète avec la forme de be going to pour we. We ___ visit Paris next summer.",
              options: ["are going to", "will", "go to", "going to"],
              correctAnswer: 0,
              explanation: "Projet de vacances (Intention).",
            },
            {
              id: 7,
              reviewSection: 2,
              question: "Dans un message soigné, demande le projet de ton ami avec be going to. What ___ you ___ do with that money?",
              options: ["are / going to", "is / going to", "do / going to", "are / go to"],
              correctAnswer: 0,
              explanation: "Avec you, on utilise are. Going to précède la base do.",
            },
            {
              id: 8,
              reviewSection: 0,
              question: "Ton ami devient soudain très pâle. Quelle phrase attire son attention sur cet indice ?",
              options: ["You look pale. Are you going to be sick?", "Were you ill last winter?", "Are you usually ill on boats?"],
              correctAnswer: 0,
              explanation: "L’indice présent suggère que quelque chose va se produire.",
            },
            {
              id: 9,
              reviewSection: 0,
              question: "Utilise le présent continu pour un rendez-vous déjà fixé. I ___ my doctor at six.",
              options: ["am seeing", "will see", "seeing", "see"],
              correctAnswer: 0,
              explanation: "C'est un rendez-vous confirmé : le Present Continuous (I am seeing) est le plus naturel. 'Seeing' seul ne suffit pas : il faut l'auxiliaire am.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Tu vois un verre pencher dangereusement au bord de la table. Quel avertissement donnes-tu immédiatement ?",
              options: ["I’m meeting Eva at ten on Saturday.", "Look at the glass! It’s going to fall.", "The glass fell last night.", "That glass fell off the table this morning."],
              correctAnswer: 1,
              explanation: "It’s going to fall est une prévision fondée sur ce que tu vois. It fell situerait la chute dans le passé.",
            },
          ]}
        />
      )
    }
  ]
};
