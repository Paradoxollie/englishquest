import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course17: LessonContent = {
  courseNumber: 17,
  title: "Conseil (Should / Ought to)",
  objective: "Conseiller une personne qui peut encore agir et lui expliquer la conséquence de son choix.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Should et ought to permettent de conseiller. Après should et had better, le verbe reste à la base. Pour revenir plus tard sur un choix déjà fait, tu rencontreras should have + participe passé."}
          examples={[
            { english: "You should leave now.", meaning: "C’est un conseil pour prendre le bus." },
            { english: "You’d better leave now, or you’ll miss the last bus.", meaning: "La conséquence précise donne au conseil la force d’un avertissement." },
          ]}
        >
          {"Il est 21 h 50. Le dernier bus part à 22 h. Un ami hésite à finir sa partie."}
        </LessonExamples>
      ),
    },
    {
      title: "Un conseil à un ami",
      content: (
        <LessonExamples
          examples={[
            { english: "You should get some sleep.", meaning: "Tu suggères du repos." },
            { english: "What should I do?", meaning: "Tu demandes un avis." },
          ]}
        >
          Should suivi de la base verbale permet de recommander une action. Tu peux aussi poser une question pour demander conseil.
        </LessonExamples>
      )
    },
    {
      title: "Ought to",
      content: (
        <LessonExamples
          examples={[
            { english: "You should call her.", meaning: "Tu devrais l’appeler." },
            { english: "You ought to call her.", meaning: "La même recommandation est formulée avec ought to." },
          ]}
        >
          Ought to permet de conseiller. Il est proche de should et se construit avec to suivi de la base verbale.
        </LessonExamples>
      )
    },
    {
      title: "Pour aller plus loin (Un regret passé)",
      content: (
        <LessonExamples
          examples={[
            { english: "I should have left earlier. I missed the bus.", meaning: "J’aurais dû partir plus tôt. J’ai raté le bus." },
            { english: "You shouldn’t have said that.", meaning: "Tu n’aurais pas dû dire ça." },
          ]}
        >
          Pour dire après coup qu’un autre choix aurait été préférable, emploie should have suivi du participe passé.
        </LessonExamples>
      )
    },
    {
      title: "Had better et la conséquence",
      content: (
        <LessonExamples
          examples={[
            { english: "We’d better hurry or we’ll miss the bus.", meaning: "Deux amis risquent de rater le bus." },
            { english: "You’d better not touch that pan.", meaning: "La personne te prévient d’un danger." },
          ]}
        >
          Had better exprime un conseil appuyé par une conséquence possible. Le ton peut être amical, pressant ou menaçant selon la situation.
        </LessonExamples>
      )
    },
    {
      title: "Pour aller plus loin (it’s time)",
      content: (
        <LessonExamples
          examples={[
            { english: "It’s time to go home.", meaning: "C’est le moment de rentrer." },
            { english: "It’s time we went home.", meaning: "Il est grand temps que nous rentrions." },
          ]}
        >
          It’s time peut être suivi de to + verbe. Avec un sujet exprimé, le prétérit peut signifier qu’il est grand temps d’agir.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Donner un conseil",
      content: (
        <Quiz
          title="Le Conseiller Expert"
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Quelle observation explique « You should leave now. » ?",
              options: ["La conséquence précise donne au conseil la force d’un avertissement.", "La personne annonce le prix du trajet.", "C’est un conseil pour prendre le bus.", "La personne exprime son regret à propos d’un bus déjà parti."],
              correctAnswer: 2,
              explanation: "Should et ought to permettent de conseiller. Après should et had better, le verbe reste à la base. Pour revenir plus tard sur un choix déjà fait, tu rencontreras should have + participe passé.",
            },
            {
              id: 2,
              reviewSection: 1,
              question: "Le contrôle est demain. Quel conseil aide encore ton camarade à se préparer ?",
              options: ["You should have revised last week.", "You should revise tonight.", "You revised last week.", "You revised before the last test."],
              correctAnswer: 1,
              explanation: "Tonight présente une action encore possible avant le contrôle.",
            },
            {
              id: 3,
              reviewSection: 2,
              question: "It's formal. You ___ to wear a tie.",
              options: ["should", "must", "ought", "better"],
              correctAnswer: 2,
              explanation: "Le seul modal de la liste suivi de 'TO' est OUGHT TO.",
            },
            {
              id: 4,
              reviewSection: 0,
              question: "Le dernier bus part dans trois minutes. Quel avertissement porte sur la conséquence annoncée ?",
              options: ["You’d better hurry, or the shop will close next week.", "You’d better hurry, or you’ll miss the last bus.", "You can take another bus later tonight.", "The last bus left half an hour ago."],
              correctAnswer: 1,
              explanation: "Le dernier bus rend la conséquence concrète et imminente.",
            },
            {
              id: 5,
              reviewSection: 2,
              question: "Quel conseil pourrait suivre « I feel ill » ?",
              options: ["You should get some rest.", "You should resting.", "You ought get some rest."],
              correctAnswer: 0,
              explanation: "Should est suivi de la base verbale. Ought demanderait to.",
            },
            {
              id: 6,
              reviewSection: 0,
              question: "Choisis la forme complète en anglais écrit. I ___ leave now or I’ll miss the train.",
              options: ["better to", "had better", "should to", "ought"],
              correctAnswer: 1,
              explanation: "Had better se construit avec une base verbale.",
            },
            {
              id: 7,
              reviewSection: 2,
              question: "Une amie débute le sport et demande un conseil pour aujourd’hui. Quelle réponse l’aide à régler son effort ?",
              options: ["You started slowly yesterday.", "You ought to start slowly.", "You might have started early last week.", "You ought to sign up for next year’s race."],
              correctAnswer: 1,
              explanation: "Ought to suivi de la base présente un conseil applicable maintenant.",
            },
            {
              id: 8,
              reviewSection: 0,
              question: "You ___ tell him the truth. He deserves to know.",
              options: ["ought", "ought to", "should to", "better"],
              correctAnswer: 1,
              explanation: "Conseil moral. OUGHT TO.",
            },
            {
              id: 9,
              reviewSection: 4,
              question: "Le bus part dans une minute. Quel conseil le groupe se donne-t-il ?",
              options: ["We’d better hurry.", "We had better hurrying.", "We’d better to hurry."],
              correctAnswer: 0,
              explanation: "We’d better hurry est une recommandation pressante qui inclut la personne qui parle.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Ton ami joue encore. Il est 21 h 50 et le dernier bus part à 22 h. Quel message lui conseille de partir ET lui indique ce qu’il risque ?",
              options: ["You’d better leave now, or you’ll miss the last bus.", "You should leave now.", "Did you catch yesterday’s bus?", "You needn’t leave yet. There’s another bus after ten."],
              correctAnswer: 0,
              explanation: "You’d better leave now, or you’ll miss the last bus contient le conseil et sa conséquence. You should leave now donne le conseil seul.",
            },
          ]}
        />
      )
    }
  ]
};
