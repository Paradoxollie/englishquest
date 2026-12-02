import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course53: LessonContent = {
  courseNumber: 53,
  title: "Construire un argument et l’étayer",
  objective: "Défendre le projet avec une raison et un exemple qui l’étaye réellement.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The workshop could help pupils repair punctures themselves.", meaning: "L’atelier répond à un besoin pratique précis." },
            { english: "Twelve school bikes had punctures this term.", meaning: "Le relevé donne un exemple chiffré du besoin." },
            { english: "We still need a quote for spare parts.", meaning: "Le coût des pièces reste à établir." },
          ]}
        >
          {"Le club veut un atelier de réparation. La salle de technologie est libre le mercredi. Douze vélos du lycée ont eu des crevaisons ce trimestre. On ignore le prix des pièces."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "We need shade because the yard gets very hot.", meaning: "La seconde proposition justifie le besoin." },
            { english: "For instance, three pupils missed the last bus.", meaning: "For instance introduit un cas concret." },
            { english: "The list of repairs provides evidence for our claim.", meaning: "Evidence est ici un nom non comptable." },
            { english: "Rain stopped the game. As a result, we moved indoors.", meaning: "As a result annonce une conséquence." },
          ]}
        >
          {"Un argument relie une affirmation à une raison et à un exemple pertinent. This matters because explique le lien. One example is… présente un cas. Les chiffres établissent ici un besoin, sans démontrer à eux seuls l’efficacité future."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Can a bike workshop earn its place?"}
          text={"Twelve school bikes had punctures this term. On Wednesday afternoons the technology room is empty, which has prompted a proposal for a pupil repair workshop. Being able to fix a flat tyre might get a rider back on the road sooner. It does not follow that the scheme will save the school money straight away. Spare tubes, tools and supervision all need costing. The club has asked for a quote before it asks the head to fund a whole term."}
          question={"Écris la phrase qui manquerait à « We should fund this because twelve bikes had punctures »."}
          feedback={"« A workshop could teach pupils to fix a problem they have actually had, although we still need to price the parts. » Le chiffre justifie le besoin de formation. Il ne chiffre aucune économie."}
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
            question: "The workshop could help pupils repair punctures themselves. Twelve school bikes had punctures this term. We still need a quote for spare parts. Quel fait documente directement le besoin de réparer des vélos ?",
            options: ["The school has twelve bikes available for the workshop.", "The technology room can store twelve bikes.", "Twelve school bikes had punctures this term."],
            correctAnswer: 2,
            explanation: "Les crevaisons sont des problèmes que l’atelier peut apprendre à résoudre.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The workshop could help pupils repair punctures themselves. Twelve school bikes had punctures this term. We still need a quote for spare parts. Une salle est libre. Quelle conclusion cette donnée autorise-t-elle ?",
            options: ["A Wednesday session may be feasible.", "Pupils will repair every bike correctly.", "Spare parts are already funded."],
            correctAnswer: 0,
            explanation: "La disponibilité traite de la faisabilité matérielle.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The workshop could help pupils repair punctures themselves. Twelve school bikes had punctures this term. We still need a quote for spare parts. Quelle suite renforce « We need a repair workshop » ?",
            options: ["The repairs workshop would last for several sessions.", "Several pupils missed rides because their tyres were flat.", "Several pupils already own a working bicycle."],
            correctAnswer: 1,
            explanation: "La conséquence des pannes explique pourquoi apprendre à réparer a un intérêt.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Deux élèves ont testé et terminé une activité. Quelle formulation restitue le résultat en respectant la portée de l’essai ?",
            options: ["The task has been shown to suit every pupil in their class.", "The trial shows both pupils could now complete it unaided.", "Both testers completed it."],
            correctAnswer: 2,
            explanation: "Un tout petit essai renseigne directement sur les deux personnes observées.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Choisis le soutien pertinent à « The later bus would help our club ».",
            options: ["Our rehearsals finish after the current last bus.", "The later service would use our usual bus stop.", "The club already has a bus timetable on its noticeboard."],
            correctAnswer: 0,
            explanation: "Le nouvel horaire résoudrait un conflit réel avec la répétition.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quel connecteur annonce un exemple précis ?",
            options: ["On the contrary", "For instance", "Meanwhile"],
            correctAnswer: 1,
            explanation: "For instance introduit l’illustration d’une idée.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "We need shade ___ the yard gets very hot.",
            options: ["because", "although", "unless"],
            correctAnswer: 0,
            explanation: "La seconde proposition justifie le besoin.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "For ___, three pupils missed the last bus.",
            options: ["contrast", "instance", "least"],
            correctAnswer: 1,
            explanation: "For instance introduit un cas concret.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The list of repairs provides ___ for our claim. Choose the noun.",
            options: ["evident", "evidently", "evidence"],
            correctAnswer: 2,
            explanation: "Evidence est ici un nom non comptable.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "Rain stopped the game. As a ___, we moved indoors.",
            options: ["result", "purpose", "source"],
            correctAnswer: 0,
            explanation: "As a result annonce une conséquence.",
          },
        ]} />
      ),
    },
  ],
};
