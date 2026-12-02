import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course64: LessonContent = {
  courseNumber: 64,
  title: "Explorer une conséquence passée qui dure",
  objective: "Distinguer le fait passé, la situation présente et la conséquence imaginée.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "If we had kept the late bus, we would have a way home now.", meaning: "Une condition passée imaginée aurait une conséquence actuelle." },
            { english: "If we had kept it, we would have used it last night.", meaning: "Ici, la condition et la conséquence appartiennent toutes deux au passé." },
            { english: "We have no way home after eight at present.", meaning: "Ce constat décrit la situation réelle actuelle." },
          ]}
        >
          {"Le comité a supprimé hier le dernier bus. Aujourd’hui, les bénévoles n’ont aucun transport après vingt heures. Le conseil examine ce que la décision passée change maintenant."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "If we had kept the file, we would have a copy now.", meaning: "Had + participe passé construit la condition passée." },
            { english: "If she had agreed, she would be here now.", meaning: "Would suivi d’une base verbale marque le résultat actuel imaginé." },
            { english: "They could have posted it yesterday.", meaning: "Have appelle un participe passé." },
            { english: "If we had kept the old bus, we could travel now.", meaning: "Le participe passé de keep est kept." },
          ]}
        >
          {"Dessine deux repères, « hier » et « maintenant ». Had kept imagine un passé différent. Would have a way home contient have au sens de posséder. Would have used est au contraire un conditionnel passé suivi d’un participe."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"The bus decision that still matters tonight"}
          text={"Yesterday the committee removed the late bus from the timetable. The immediate problem is today's journey home: volunteers who finish after eight have no service to catch. Imagining that the committee had kept the bus changes a past decision. The consequence can be placed last night or tonight, depending on the point the writer wants to make. A campaign letter asking for a solution now has a reason to choose the second perspective. It can describe today's gap without pretending the decision itself is still open."}
          question={"Transforme le fait passé en hypothèse et conserve une conséquence actuelle. Quel mot ancre celle-ci dans le présent ?"}
          feedback={"« If the committee had kept the late bus, we would have a way home now. » Had kept renvoie à la décision passée et now à la conséquence actuelle."}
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
            question: "If we had kept the late bus, we would have a way home now. If we had kept it, we would have used it last night. We have no way home after eight at present. Dans « we would have a way home now », quel est le rôle de have ?",
            options: ["An auxiliary followed by a past participle.", "A main verb followed by a noun phrase.", "A marker of past time on its own."],
            correctAnswer: 1,
            explanation: "A way home est un groupe nominal.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "If we had kept the late bus, we would have a way home now. If we had kept it, we would have used it last night. We have no way home after eight at present. Quel contraste montre une conséquence actuelle d’une décision passée ?",
            options: ["If we book tomorrow, we will have seats next week.", "If we booked tomorrow, we might travel later.", "If we had booked, we would have seats now."],
            correctAnswer: 2,
            explanation: "Had booked renvoie à la décision antérieure et now au résultat présent.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "If we had kept the late bus, we would have a way home now. If we had kept it, we would have used it last night. We have no way home after eight at present. Quel fait est établi dans le dossier du bus ?",
            options: ["The late service was removed yesterday.", "Volunteers took a late bus last night.", "The route will definitely return tomorrow."],
            correctAnswer: 0,
            explanation: "La condition imaginée ne décrit pas ce qui s’est réellement produit.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "« If she had studied medicine, she might be a doctor now. » À quel moment porte might be ?",
            options: ["A completed examination yesterday.", "The present result.", "A scheduled event tomorrow."],
            correctAnswer: 1,
            explanation: "Now place le statut envisagé dans le présent.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Choisis la conséquence explicitement achevée hier soir.",
            options: ["We might be ready now.", "We might finish tomorrow.", "We might have finished last night."],
            correctAnswer: 2,
            explanation: "Have finished et last night situent une issue passée.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Pourquoi ajouter today ou last night dans une reformulation ?",
            options: ["To make the time of each consequence explicit.", "To turn every conditional into a prediction.", "To guarantee that the imagined result is true."],
            correctAnswer: 0,
            explanation: "Le repère rend l’interprétation temporelle vérifiable.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "If we ___ kept the file, we would have a copy now.",
            options: ["have", "would", "had"],
            correctAnswer: 2,
            explanation: "Had + participe passé construit la condition passée.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "If she had agreed, she ___ be here now. The speaker describes the expected consequence.",
            options: ["would", "had", "was"],
            correctAnswer: 0,
            explanation: "Would suivi d’une base verbale marque le résultat actuel imaginé.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "They could have ___ it yesterday. (post)",
            options: ["posting", "posted", "post"],
            correctAnswer: 1,
            explanation: "Have appelle un participe passé.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "If we had ___ the old bus, we could travel now. (keep)",
            options: ["keep", "keeping", "kept"],
            correctAnswer: 2,
            explanation: "Le participe passé de keep est kept.",
          },
        ]} />
      ),
    },
  ],
};
