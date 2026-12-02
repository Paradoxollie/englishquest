import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course12: LessonContent = {
  courseNumber: 12,
  title: "Une action en cours dans le passé (Past Continuous)",
  description: "Le décor de votre film.",
  icon: "🎥",
  difficulty: "Intermédiaire",
  objective: "Préciser si une action avait déjà commencé lorsqu’un événement s’est produit.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"While décrit aussi une période avec un verbe simple dans While I lived in York, I walked to school. Le temps dépend du point de vue. Une arrivée peut se produire pendant le sommeil de quelqu’un sans le réveiller."}
          examples={[
            { english: "When Karen arrived, we were having dinner.", meaning: "Elle découvre les convives à table." },
            { english: "When Karen arrived, we had dinner.", meaning: "Ici, le repas suit son arrivée." },
          ]}
        >
          {"À vingt heures, le repas peut être en cours ou commencer à l’arrivée de Karen. Imagine ce qu’elle voit en ouvrant la porte."}
        </LessonExamples>
      ),
    },
    {
      title: "Planter le décor d’une histoire",
      content: (
        <LessonExamples
          examples={[
            { english: "I was sleeping when you called.", meaning: "Ton appel arrive pendant mon sommeil." },
            { english: "When I was little, I lived in Lyon.", meaning: "J’habitais à Lyon étant petite. Il s’agit de mon lieu de vie à cette époque." },
          ]}
        >
          Le prétérit continu associe was ou were au verbe en -ing. Il permet de se placer à l’intérieur d’une activité passée. L’imparfait français a aussi d’autres traductions.
        </LessonExamples>
      )
    },
    {
      title: "Deux actions au même moment",
      content: (
        <LessonExamples
          examples={[
            { english: "At eight I was cooking and my sister was reading.", meaning: "La même image montre les deux activités en cours." },
            { english: "I cooked dinner, then my sister read to us.", meaning: "Ce récit présente les événements l’un après l’autre." },
          ]}
        >
          Imagine ce que montrerait la caméra à huit heures. Elle peut montrer deux activités déjà en cours.
        </LessonExamples>
      )
    },
    {
      title: "When et while",
      content: (
        <LessonExamples
          examples={[
            { english: "When I arrived, they were talking.", meaning: "La conversation était en cours à mon arrivée." },
            { english: "While I lived in York, I walked to work.", meaning: "While peut aussi porter sur une période entière." },
          ]}
        >
          When situe un moment. While souligne que deux situations se recouvrent. C’est le sens du récit qui guide le choix du temps.
        </LessonExamples>
      )
    },
    {
      title: "Avant ou après l’arrivée ?",
      content: (
        <LessonExamples
          examples={[
            { english: "When Karen arrived, we were having dinner.", meaning: "Le repas avait déjà commencé quand Karen est entrée." },
            { english: "When Karen arrived, we had dinner.", meaning: "Dans ce récit, le repas a suivi son arrivée." },
          ]}
        >
          Deux phrases presque identiques peuvent raconter deux scènes différentes. Imagine ce que la personne voit en ouvrant la porte.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Planter le décor au passé",
      content: (
        <Quiz
          title="Director's Cut Quiz"
          questions={[
            {
              id: 1,
              reviewSection: 1,
              question: "À ton arrivée, j’étais déjà endormi. When you arrived, I ___ (sleep).",
              options: ["slept", "was sleeping", "am sleeping", "sleeped"],
              correctAnswer: 1,
              explanation: "Was sleeping situe l’arrivée pendant le sommeil. On ignore si la personne s’est réveillée.",
            },
            {
              id: 2,
              reviewSection: 2,
              question: "Décris deux activités déjà en cours à huit heures hier. While I ___ (cook), my sister ___ (read).",
              options: ["cooked / read", "was cooking / was reading", "cooked / was reading", "was cooking / read"],
              correctAnswer: 1,
              explanation: "Le contexte précise que les deux activités étaient déjà en cours à huit heures. Was cooking et was reading expriment ce point de vue. While peut également introduire une période au prétérit simple.",
            },
            {
              id: 3,
              reviewSection: 0,
              question: "Quelle observation explique « When Karen arrived, we were having dinner. » ?",
              options: ["Ici, le repas suit son arrivée.", "Elle découvre les convives à table.", "Le repas était terminé avant qu’elle arrive.", "Karen apprend que le repas était terminé avant qu’elle arrive."],
              correctAnswer: 1,
              explanation: "While décrit aussi une période avec un verbe simple dans While I lived in York, I walked to school. Le temps dépend du point de vue. Une arrivée peut se produire pendant le sommeil de quelqu’un sans le réveiller.",
            },
            {
              id: 4,
              reviewSection: 3,
              question: "Dans ton enfance, aimer les bonbons était un goût durable. Quelle phrase décrit ce goût ?",
              options: ["I bought sweets as a child.", "I loved sweets as a child.", "I sold sweets as a child.", "I tried a sweet at the fair."],
              correctAnswer: 1,
              explanation: "Loved exprime ici un goût stable. L’anglais emploie naturellement le prétérit simple dans ce récit.",
            },
            {
              id: 5,
              reviewSection: 4,
              question: "La pluie avait déjà commencé. It ___ when I left home.",
              options: ["rained", "was raining", "raining", "is raining"],
              correctAnswer: 1,
              explanation: "Le décor (il pleuvait) était déjà installé au moment de l'action de partir. ➔ WAS RAINING.",
            },
            {
              id: 6,
              reviewSection: 1,
              question: "« I was getting dressed when Jo rang. » Quel renseignement la phrase laisse-t-elle ouvert ?",
              options: ["Que Jo a téléphoné.", "Si j’ai cessé de m’habiller pour répondre.", "Que j’étais en train de m’habiller.", "Si Jo a téléphoné pendant mon habillage."],
              correctAnswer: 1,
              explanation: "La sonnerie se produit pendant l’action. La phrase ne dit pas ce que j’ai fait ensuite.",
            },
            {
              id: 7,
              reviewSection: 4,
              question: "Karen entre. Nos assiettes sont déjà à moitié vides. When Karen arrived, we ___ dinner.",
              options: ["had", "were having", "have", "are having"],
              correctAnswer: 1,
              explanation: "Le repas a déjà commencé quand Karen entre. Were having décrit ce qu’elle découvre.",
            },
            {
              id: 8,
              reviewSection: 4,
              question: "When Karen arrived, we ___ (have) dinner. (We waited for her to start).",
              options: ["had", "were having", "have", "are having"],
              correctAnswer: 0,
              explanation: "On a mangé APRÈS son arrivée (Chronologie). ➔ HAD.",
            },
            {
              id: 9,
              reviewSection: 1,
              question: "I ___ (walk) down the street when I ___ (fall).",
              options: ["walked / fell", "was walking / fell", "was walking / fallen", "walked / was falling"],
              correctAnswer: 1,
              explanation: "Classique Décor (Marche) coupé par Accident (Chute). ➔ WAS WALKING / FELL.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Tout le monde a attendu Karen avant de passer à table. Elle est arrivée, puis le repas a commencé. Comment le raconter ?",
              options: ["When Karen arrived, we were having dinner.", "When Karen arrived, we had dinner.", "We’ll have dinner with Karen tomorrow.", "When Karen arrived, we had already finished dinner."],
              correctAnswer: 1,
              explanation: "When Karen arrived, we had dinner présente les événements dans cet ordre. Were having dinner placerait Karen au milieu d’un repas déjà commencé.",
            },
          ]}
        />
      )
    }
  ]
};