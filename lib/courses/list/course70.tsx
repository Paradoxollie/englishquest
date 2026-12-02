import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course70: LessonContent = {
  courseNumber: 70,
  title: "Négocier, puis rédiger un compromis",
  objective: "Remettre une recommandation motivée, répondre à une relance et laisser une trace fidèle de l’accord.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Two Fridays would cost £160 with the extra cover.", meaning: "Les deux dates coûteraient 160 £ en incluant la nouvelle obligation." },
            { english: "The volunteers want a review after the first session.", meaning: "Le groupe demande une évaluation intermédiaire." },
            { english: "The council has set a ceiling of £200.", meaning: "Le financement ne doit pas dépasser deux cents livres." },
          ]}
        >
          {"Le conseil dispose de 200 £. Le club veut deux vendredis d’ouverture. Chaque vendredi exige deux heures de présence adulte à 25 £ l’heure. La mairie impose désormais un agent supplémentaire à 30 £ par vendredi. Les bénévoles demandent une évaluation après le premier essai."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "The second session is subject to review.", meaning: "Subject to annonce une condition." },
            { english: "We can fund one event within the current budget.", meaning: "Within situe la dépense dans la limite." },
            { english: "We will review attendance before confirming the next Friday.", meaning: "Before place la vérification en premier." },
            { english: "The partners have agreed to hold one trial.", meaning: "Have + participe passé annonce ici le résultat de la discussion." },
          ]}
        >
          {"Prépare un accord avec coût total, responsabilités, échéance et clause de révision. During the review indique quand on discute. Subject to review indique que la poursuite dépend de la discussion. Signale à l’écrit les points qui restent ouverts."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"A two-Friday deal with a review in the middle"}
          text={"The council has set aside £200. Two hours of adult supervision cost £50 each Friday. A new condition adds a £30 attendant on every opening, taking a two-Friday trial to £160. Funding is therefore possible, but the volunteers will only promise to review the arrangement after the first opening. If the minutes claim that both dates are unconditional, the budget will be right and the agreement wrong. The chair needs to record the ceiling, the safeguard and who will decide whether the second Friday goes ahead."}
          question={"Rédige la phrase du procès-verbal et réponds à « So Friday two is guaranteed? »."}
          feedback={"« The council will fund the first Friday and can cover a second within £200, subject to the review. » À la relance, « We still need the review before we confirm Friday two. » Capacité de payer et engagement sont deux informations distinctes."}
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
            question: "Two Fridays would cost £160 with the extra cover. The volunteers want a review after the first session. The council has set a ceiling of £200. Quel est le coût d’un vendredi avec l’agent supplémentaire ?",
            options: ["£55.", "£80.", "£105."],
            correctAnswer: 1,
            explanation: "Deux heures à 25 £ font 50 £. Ajoute 30 £ pour l’agent.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Two Fridays would cost £160 with the extra cover. The volunteers want a review after the first session. The council has set a ceiling of £200. Avec 200 £ pour deux vendredis à 80 £, quelle marge reste-t-il ?",
            options: ["£20.", "£120.", "£40."],
            correctAnswer: 2,
            explanation: "Deux séances coûtent 160 £.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Two Fridays would cost £160 with the extra cover. The volunteers want a review after the first session. The council has set a ceiling of £200. Le budget tombe à 100 £. Quelle décision reste entièrement financée ?",
            options: ["One £80 Friday with £20 left.", "Two guaranteed Fridays.", "Three sessions if attendance is high."],
            correctAnswer: 0,
            explanation: "Le budget couvre une seule séance aux conditions fixées.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Les bénévoles acceptent un premier vendredi. Ils demanderont un bilan de l’essai avant de s’engager pour le suivant. Quelle phrase inscrire au procès-verbal ?",
            options: ["We confirm both sessions regardless of feedback.", "We will review the first session before confirming the next.", "There will be no review until next year."],
            correctAnswer: 1,
            explanation: "La révision doit intervenir après le premier essai.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Une subvention supplémentaire est demandée, mais pas accordée. Quel compte rendu est exact ?",
            options: ["The second session is fully paid for.", "The request has already been rejected.", "The second session depends on further funding."],
            correctAnswer: 2,
            explanation: "Une demande en cours laisse son issue ouverte.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quel dernier échange permet de ratifier le compromis ?",
            options: ["Can each group confirm its role, the limit and the review date?", "Can we stop mentioning money altogether?", "Shall we announce both Fridays immediately?"],
            correctAnswer: 0,
            explanation: "L’accord doit être compris et accepté par les deux parties.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "The second session is subject ___ review.",
            options: ["at", "from", "to"],
            correctAnswer: 2,
            explanation: "Subject to annonce une condition.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "We can fund one event ___ the current budget.",
            options: ["within", "although", "beyond"],
            correctAnswer: 0,
            explanation: "Within situe la dépense dans la limite.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "We will review attendance first. We will review it ___ confirming the next Friday.",
            options: ["despite", "before", "instead of"],
            correctAnswer: 1,
            explanation: "Before place la vérification en premier.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The partners have ___ to hold one trial. (agree)",
            options: ["agreeing", "agrees", "agreed"],
            correctAnswer: 2,
            explanation: "Have + participe passé annonce ici le résultat de la discussion.",
          },
        ]} />
      ),
    },
  ],
};
