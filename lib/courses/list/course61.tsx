import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course61: LessonContent = {
  courseNumber: 61,
  title: "Délimiter la portée d’une affirmation",
  objective: "Séparer une observation de l’inférence et préciser la population concernée.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Of the 24 respondents, 18 supported Friday opening.", meaning: "La majorité concerne les personnes qui ont répondu." },
            { english: "Eleven pupils used the room on the trial Friday.", meaning: "Le registre compte les usagers d’un jour précis." },
            { english: "We cannot tell how many visitors answered the poll.", meaning: "Le recoupement entre les deux groupes est inconnu." },
          ]}
        >
          {"Un sondage volontaire recueille 24 réponses, dont 18 favorables à l’ouverture tardive du vendredi. Au seul vendredi testé, le registre compte 11 visiteurs. Aucun nom ne relie les deux documents."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Among those who replied, most supported the trial.", meaning: "Among délimite le groupe décrit." },
            { english: "The result concerns respondents rather than all pupils.", meaning: "Dans rather than, than introduit le terme opposé." },
            { english: "The figures suggest a possible link.", meaning: "Suggest signale une interprétation prudente." },
            { english: "We cannot tell whether the two groups overlap.", meaning: "Whether introduit une question indirecte portant sur deux possibilités." },
          ]}
        >
          {"Distingue population, répondants et usagers. Among respondents restreint explicitement une conclusion. Suggest et may signalent une interprétation. Une différence de deux effectifs ne mesure un changement individuel que si les groupes sont reliés."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Who voted, and who came?"}
          text={"Eighteen of the twenty-four volunteers who answered a library poll wanted a later Friday opening. On the first trial evening, eleven pupils used the room. One headline described this as proof that most supporters had stayed away. Yet the poll and the register contain no matching names. Some visitors might never have answered the poll, and some respondents might not have been free that particular Friday. A second count would help establish whether eleven was typical. It would still leave the identity of the original voters unknown."}
          question={"Rédige une légende qui garde les deux chiffres et indique ce que le journal ne peut en déduire."}
          feedback={"« Eighteen respondents supported the idea and eleven pupils attended the trial. The records do not show whether these were the same pupils. » Le sondage est volontaire et le registre porte sur un seul soir."}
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
            question: "Of the 24 respondents, 18 supported Friday opening. Eleven pupils used the room on the trial Friday. We cannot tell how many visitors answered the poll. 18 réponses favorables sur 24 réponses volontaires. Quelle conclusion est étayée ?",
            options: ["Most pupils in the school favour it.", "Most respondents favoured the change.", "Every visitor voted in favour."],
            correctAnswer: 1,
            explanation: "Le dénominateur est l’ensemble des répondants.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Of the 24 respondents, 18 supported Friday opening. Eleven pupils used the room on the trial Friday. We cannot tell how many visitors answered the poll. Pourquoi 18 moins 11 ne prouve-t-il pas sept désistements ?",
            options: ["The poll and the register cover different lengths of time, so neither count is usable.", "Everyone who took part in the poll should be counted as a visitor.", "The poll and register do not identify matching individuals."],
            correctAnswer: 2,
            explanation: "Il manque un lien individuel entre ceux qui ont répondu et ceux qui sont venus.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Of the 24 respondents, 18 supported Friday opening. Eleven pupils used the room on the trial Friday. We cannot tell how many visitors answered the poll. Quel ajout renforcerait l’analyse du passage de l’intention à la visite ?",
            options: ["A voluntary follow-up asking respondents whether they attended.", "A second anonymous count of everyone who arrived on the same Friday.", "Another poll about preferred opening hours with no attendance question."],
            correctAnswer: 0,
            explanation: "Un suivi consenti relierait les deux comportements dans un même groupe.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Sur 40 spectateurs interrogés après un spectacle, 38 le recommandent. Quel groupe est directement décrit ?",
            options: ["All ticket holders in the country.", "The 40 spectators interviewed.", "Everyone who considered attending."],
            correctAnswer: 1,
            explanation: "L’échantillon est défini par la participation à l’entretien.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "« Attendance doubled from 2 to 4. » Quelle précision évite une impression trompeuse ?",
            options: ["Replace both counts with the word huge.", "Say attendance rose by four.", "Give both counts as well as the percentage change."],
            correctAnswer: 2,
            explanation: "Les valeurs de départ et d’arrivée donnent l’échelle réelle.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Une seule soirée a accueilli onze élèves. Quelle question vise la stabilité du résultat ?",
            options: ["Would attendance be similar on other Fridays?", "Did the eleven visitors stay until the room closed that evening?", "How many pupils voted for Friday in the original poll?"],
            correctAnswer: 0,
            explanation: "Plusieurs observations comparables permettraient d’apprécier la variation.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "___ those who replied, most supported the trial. Choose the group marker.",
            options: ["Throughout", "Unless", "Among"],
            correctAnswer: 2,
            explanation: "Among délimite le groupe décrit.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "This is an estimate rather ___ an exact total.",
            options: ["than", "as", "from"],
            correctAnswer: 0,
            explanation: "Dans rather than, than introduit le terme opposé.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The figures ___ a possible link. Choose the cautious reporting verb.",
            options: ["prove conclusively", "suggest", "guarantee"],
            correctAnswer: 1,
            explanation: "Suggest signale une interprétation prudente.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "We cannot tell ___ the two groups overlap. Choose the conjunction introducing an indirect yes-or-no question.",
            options: ["despite", "whose", "whether"],
            correctAnswer: 2,
            explanation: "Whether introduit une question indirecte portant sur deux possibilités.",
          },
        ]} />
      ),
    },
  ],
};
