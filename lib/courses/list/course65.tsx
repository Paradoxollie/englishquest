import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course65: LessonContent = {
  courseNumber: 65,
  title: "Rapporter une information en gardant ses réserves",
  objective: "Réécrire un bref bulletin en attribuant deux informations et en retirant l’affirmation infondée.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The hall was initially rumoured to be reopening on Monday.", meaning: "La première date venait d’une rumeur." },
            { english: "An inspection is scheduled for Monday, according to the council.", meaning: "Le communiqué confirme l’inspection de lundi." },
            { english: "The reopening date has yet to be confirmed.", meaning: "La date d’ouverture reste en attente de confirmation." },
          ]}
        >
          {"Une première rumeur annonçait la réouverture de la salle lundi. Un communiqué officiel publié ensuite prévoit une inspection lundi. La date de réouverture dépend de son résultat."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "The hall is expected to reopen soon.", meaning: "Expected to est suivi de la base du verbe." },
            { english: "The date has not been confirmed.", meaning: "Has been + participe passé forme un passif au present perfect." },
            { english: "According to the council, an inspection is planned.", meaning: "According to nomme une source." },
            { english: "The outcome depends on the inspection.", meaning: "Depend on introduit la condition déterminante." },
          ]}
        >
          {"Is expected to annonce une prévision, is scheduled to un événement programmé et has been confirmed une information établie. La source et la date du message permettent de corriger un premier bulletin. Une inspection prévue ne vaut pas autorisation d’ouverture."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Monday is an inspection date"}
          text={"A message forwarded over the weekend promised that the hall would reopen on Monday. By the time the council issued a statement, several clubs were already planning to return. The statement schedules an inspection for Monday and makes reopening dependent on its result. It gives no opening date. Writing that the council “postponed the reopening” would imply that an official date had previously existed. The reporter can correct the timetable and identify the origin of the earlier claim while leaving open what the inspection will find."}
          question={"Pourquoi « Council delays reopening » dépasse-t-il les faits ? Propose un titre."}
          feedback={"Aucune ouverture officielle n’avait été fixée. « Council schedules Monday inspection as reopening date remains open » distingue l’événement confirmé de la décision à venir."}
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
            question: "The hall was initially rumoured to be reopening on Monday. An inspection is scheduled for Monday, according to the council. The reopening date has yet to be confirmed. Que confirme réellement le communiqué de lundi ?",
            options: ["The hall has reopened.", "The inspection has already been passed.", "An inspection is planned."],
            correctAnswer: 2,
            explanation: "La date connue est celle du contrôle.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The hall was initially rumoured to be reopening on Monday. An inspection is scheduled for Monday, according to the council. The reopening date has yet to be confirmed. « Is expected to reopen » présente…",
            options: ["An expectation that may change.", "A completed reopening.", "An unconditional legal guarantee."],
            correctAnswer: 0,
            explanation: "Expected marque une prévision.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The hall was initially rumoured to be reopening on Monday. An inspection is scheduled for Monday, according to the council. The reopening date has yet to be confirmed. Quel titre de rectification est fidèle ?",
            options: ["Monday reopening guaranteed", "Monday inspection confirmed, reopening decision pending", "Council cancels inspection and closes hall forever"],
            correctAnswer: 1,
            explanation: "Les deux parties du titre correspondent à deux statuts distincts.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "« The school is said to be moving. » Quel renseignement manque pour évaluer la nouvelle ?",
            options: ["Whether an earlier rumour used the same wording.", "How many accounts shared the claim without naming a source.", "Who is reporting it and on what evidence."],
            correctAnswer: 2,
            explanation: "Le passif de reportage peut laisser la source implicite.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Qu’apporte « according to the latest notice » ?",
            options: ["An identifiable and more recent source.", "Proof that no future change is possible.", "A second inspection date."],
            correctAnswer: 0,
            explanation: "L’expression attribue et date relativement l’information.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Que peut-on dire après une rectification sans accuser la première source ?",
            options: ["The first speaker must have lied.", "The earlier date has not been confirmed.", "The rumour was definitely a joke."],
            correctAnswer: 1,
            explanation: "L’absence de confirmation ne suffit pas pour attribuer une intention.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "The hall is expected ___ reopen soon.",
            options: ["to", "for", "with"],
            correctAnswer: 0,
            explanation: "Expected to est suivi de la base du verbe.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "The date has not ___ confirmed.",
            options: ["being", "been", "be"],
            correctAnswer: 1,
            explanation: "Has been + participe passé forme un passif au present perfect.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "___ to the council, an inspection is planned.",
            options: ["Depending", "Across", "According"],
            correctAnswer: 2,
            explanation: "According to nomme une source.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The outcome depends ___ the inspection.",
            options: ["on", "to", "of"],
            correctAnswer: 0,
            explanation: "Depend on introduit la condition déterminante.",
          },
        ]} />
      ),
    },
  ],
};
