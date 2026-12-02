import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course56: LessonContent = {
  courseNumber: 56,
  title: "Négocier un imprévu",
  objective: "Parvenir en quatre répliques à un accord dont les deux conditions sont respectées.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "We can rehearse from 3.30 to 3.50.", meaning: "La chorale propose vingt minutes avant seize heures." },
            { english: "Provided the studio is quiet after 3.50, we can record until 4.20.", meaning: "Le théâtre accepte à condition d’avoir ensuite trente minutes de silence." },
            { english: "So the handover is at ten to four.", meaning: "Les deux groupes fixent le passage de relais à 15 h 50." },
          ]}
        >
          {"Deux groupes veulent le studio jeudi. La chorale a besoin de vingt minutes avant 16 h. Le théâtre doit enregistrer pendant trente minutes sans interruption entre 15 h 30 et 16 h 30."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "We can share as long as we have twenty minutes.", meaning: "As long as introduit la condition." },
            { english: "We cannot record unless the room is quiet.", meaning: "Unless correspond ici à « à moins que »." },
            { english: "We will leave the room by four at the latest.", meaning: "By exprime une échéance." },
            { english: "Does that time work for you?", meaning: "Work for someone signifie lui convenir." },
          ]}
        >
          {"Une condition négociée rend l’accord vérifiable. As long as et provided (that) posent une limite. Unless introduit le cas qui ferait échouer l’accord. Reformule le dernier accord avec les deux horaires."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Two groups, one recording light"}
          text={"The studio is shared on Thursday. The choir wants twenty minutes before four. The drama group needs thirty quiet minutes in one stretch between half past three and half past four. An early suggestion gave the actors two fifteen-minute slots. That adds up on paper, but an interrupted recording fails their condition. The choir can rehearse until ten to four. If the handover is quiet and immediate, the actors can finish at twenty past four, leaving ten minutes before the booking ends."}
          question={"Pourquoi le découpage en deux quarts d’heure échoue-t-il ? Confirme le compromis en anglais."}
          feedback={"« The choir can finish at 3.50. We can then record until 4.20 without a break. » L’exigence porte aussi sur la continuité, pas seulement sur le total."}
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
            question: "We can rehearse from 3.30 to 3.50. Provided the studio is quiet after 3.50, we can record until 4.20. So the handover is at ten to four. Qui dispose de trente minutes ininterrompues avec le relais à 15 h 50 ?",
            options: ["The choir, until 4.20.", "Both groups simultaneously.", "The theatre group, until 4.20."],
            correctAnswer: 2,
            explanation: "De 15 h 50 à 16 h 20 il s’écoule trente minutes.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "We can rehearse from 3.30 to 3.50. Provided the studio is quiet after 3.50, we can record until 4.20. So the handover is at ten to four. La chorale termine à 16 h 10. Que devient sa propre contrainte ?",
            options: ["It has missed its before-four deadline.", "It has kept its deadline.", "Its deadline automatically moves with the rehearsal."],
            correctAnswer: 0,
            explanation: "On compare sa fin avec la limite de seize heures.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "We can rehearse from 3.30 to 3.50. Provided the studio is quiet after 3.50, we can record until 4.20. So the handover is at ten to four. Que signifie « We’ll agree provided the room is quiet » ?",
            options: ["Agreement is unconditional.", "Silence is a condition of agreement.", "Silence will end the agreement."],
            correctAnswer: 1,
            explanation: "Provided introduit la condition exigée.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Une offre reste provisoire. Quelle réponse confirme les détails ?",
            options: ["We could probably find a different room next week.", "Let’s decide about the studio after rehearsals have started.", "So we have the studio from three until half past, correct?"],
            correctAnswer: 2,
            explanation: "La reprise de la plage horaire permet de vérifier l’accord.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "« We won’t start unless the room is clear. » Quand le groupe peut-il commencer ?",
            options: ["When the room is clear.", "Only while someone is still inside.", "Before anyone has checked the room."],
            correctAnswer: 0,
            explanation: "Unless rend la libération de la salle nécessaire.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quelle demande laisse le choix au partenaire ?",
            options: ["You signed this yesterday.", "Would an earlier start work for you?", "The earlier start is already compulsory."],
            correctAnswer: 1,
            explanation: "Would… work invite une réaction à l’offre.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "We can share as ___ as we have twenty minutes.",
            options: ["long", "much", "fast"],
            correctAnswer: 0,
            explanation: "As long as introduit la condition.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "We cannot record ___ the room is quiet.",
            options: ["although", "unless", "despite"],
            correctAnswer: 1,
            explanation: "Unless correspond ici à « à moins que ».",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "We will leave the room ___ four at the latest.",
            options: ["since", "during", "by"],
            correctAnswer: 2,
            explanation: "By exprime une échéance.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "Does that time work ___ you?",
            options: ["for", "of", "by"],
            correctAnswer: 0,
            explanation: "Work for someone signifie lui convenir.",
          },
        ]} />
      ),
    },
  ],
};
