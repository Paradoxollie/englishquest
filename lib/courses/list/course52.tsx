import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course52: LessonContent = {
  courseNumber: 52,
  title: "Distinguer fait, source et déduction",
  objective: "Rédiger trois phrases où la source et le degré de certitude sont repérables.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The library notice confirms a trial this Friday until 5.30.", meaning: "La bibliothèque confirme un essai limité au vendredi indiqué." },
            { english: "A pupil thinks the room might open late on other days.", meaning: "Un élève évoque une possibilité pour d’autres jours." },
            { english: "No decision on a permanent change has been announced.", meaning: "La pérennisation n’a fait l’objet d’aucune annonce." },
          ]}
        >
          {"Une annonce de la bibliothèque confirme un essai vendredi. Un élève a entendu parler d’une prolongation. Deux sources, deux degrés de certitude."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "The head signed a letter fixing the date. The signed letter confirms the date.", meaning: "Un document signé peut confirmer le renseignement qu’il contient." },
            { english: "We have no decision yet. The hours might change.", meaning: "Might présente une possibilité." },
            { english: "The information comes from Jo. According to Jo, talks continue.", meaning: "According to attribue une information à sa source." },
            { english: "The decision is still pending. No date has been confirmed yet.", meaning: "Dans cette négation, yet marque l’attente." },
          ]}
        >
          {"Confirm introduit ce que la source établit. Suggest et might gardent une hypothèse ouverte. Reported by identifie l’origine d’une information sans certifier sa vérité."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"One late Friday at the library"}
          text={"A notice beside the library door promises a late opening this Friday, with staff on duty until half past five. By lunchtime a different story was going round the playground: the library would stay open late every week. Asked where she had heard it, one pupil said she thought the trial might be extended. The librarian has not announced a timetable for next week. Families planning a regular pickup therefore have only one date they can safely enter in their calendars."}
          question={"Quelles informations peux-tu envoyer à une famille qui organise ses trajets ?"}
          feedback={"« You can plan for this Friday until 5.30. Please check again before arranging a regular pickup. » Le panneau confirme un créneau. La prolongation vient d’une élève."}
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
            question: "The library notice confirms a trial this Friday until 5.30. A pupil thinks the room might open late on other days. No decision on a permanent change has been announced. L’avis confirme vendredi jusqu’à 17 h 30. Quelle annonce peut être diffusée immédiatement ?",
            options: ["The room now closes at 5.30 every day.", "The room will stay open until 5.30 this Friday.", "Saturday’s opening time has been confirmed."],
            correctAnswer: 1,
            explanation: "Le jour et la portée d’un essai doivent être conservés.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The library notice confirms a trial this Friday until 5.30. A pupil thinks the room might open late on other days. No decision on a permanent change has been announced. Un témoin dit « It might continue ». Quelle reformulation respecte son propos ?",
            options: ["The witness has announced an extension.", "The witness has ruled out an extension.", "The witness sees an extension as possible."],
            correctAnswer: 2,
            explanation: "Might laisse la décision ouverte.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The library notice confirms a trial this Friday until 5.30. A pupil thinks the room might open late on other days. No decision on a permanent change has been announced. Quel renseignement permettrait d’annoncer un changement permanent ?",
            options: ["An official decision giving the new schedule.", "A second pupil repeating the same rumour.", "A photograph of the room on Friday."],
            correctAnswer: 0,
            explanation: "La nature et la portée du document doivent permettre d’établir la permanence.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Un entraîneur confirme l’heure du départ. Le seul renseignement sur la porte de rendez-vous vient d’un message anonyme. Quel détail de l’itinéraire reste à confirmer ?",
            options: ["The departure time given by the coach.", "The meeting place.", "The date when the coach published the time."],
            correctAnswer: 1,
            explanation: "Le lieu ne repose ici sur aucune confirmation identifiée.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "« The club is considering a move. » Quel titre garde le même sens ?",
            options: ["Club moves today", "Club rejects every move", "Club weighs a possible move"],
            correctAnswer: 2,
            explanation: "Considering désigne une réflexion en cours.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Comment répondre si aucune source ne mentionne le jeudi ?",
            options: ["The notice gives no information about Thursday.", "Thursday has been cancelled.", "Thursday has the same timetable."],
            correctAnswer: 0,
            explanation: "L’absence d’information ne prouve ni maintien ni annulation.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "The head signed a letter fixing the date. The signed letter ___ the date.",
            options: ["questions", "rules out", "confirms"],
            correctAnswer: 2,
            explanation: "Un document signé peut confirmer le renseignement qu’il contient.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "We have no decision yet. The hours ___ change. Choose the possibility, without obligation.",
            options: ["might", "must", "cannot"],
            correctAnswer: 0,
            explanation: "Might présente une possibilité.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The information comes from Jo. According ___ Jo, talks continue.",
            options: ["at", "to", "with"],
            correctAnswer: 1,
            explanation: "According to attribue une information à sa source.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The decision is still pending. No date has been confirmed ___.",
            options: ["always", "ever since", "yet"],
            correctAnswer: 2,
            explanation: "Dans cette négation, yet marque l’attente.",
          },
        ]} />
      ),
    },
  ],
};
