import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course55: LessonContent = {
  courseNumber: 55,
  title: "Demander un changement avec tact",
  objective: "Écrire à une amie puis au responsable avec la même contrainte et une solution praticable.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Could we move our chat to Monday?", meaning: "Un échange informel propose une autre date." },
            { english: "I would be grateful if we could reschedule Friday’s appointment.", meaning: "La formulation convient à un destinataire institutionnel." },
            { english: "I can attend on Monday after two.", meaning: "La personne indique une disponibilité concrète." },
          ]}
        >
          {"Tu dois déplacer un entretien de vendredi à lundi pour la même raison dans deux messages. Avec une amie, tu peux écrire brièvement. Au secrétariat, rends la demande et la contrainte explicites."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Would it be possible to move the meeting?", meaning: "Possible est ici suivi d’un infinitif avec to." },
            { english: "I would be grateful if you could reply.", meaning: "Grateful if you could est une demande conventionnelle." },
            { english: "I am writing regarding our Friday appointment.", meaning: "Regarding annonce le sujet de la demande." },
            { english: "Would you mind sending the message?", meaning: "Après mind le verbe prend -ing." },
          ]}
        >
          {"Could et would atténuent souvent une demande. Dès que la date initiale, le changement souhaité ou la nouvelle disponibilité disparaissent, le destinataire doit faire préciser la demande. Le ton seul ne suffit pas."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"The same Monday in two inboxes"}
          text={"A pupil needs to move a Friday appointment. Her friend already knows about the timetable clash and can act on a short message. The school office handles dozens of appointments, so “Monday instead?” leaves its reader guessing which booking to change. What both readers need is an alternative the pupil can keep. She is free after two on Monday. Giving the office the original date and a time window makes it easier to reply with an actual appointment."}
          question={"À qui envoyer « Monday after two instead? » et que faut-il rétablir pour l’autre personne ?"}
          feedback={"À l’amie qui connaît le rendez-vous. Au secrétariat, nommer celui de vendredi et demander un déplacement. « Could we move Friday’s appointment to Monday after two? »"}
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
            question: "Could we move our chat to Monday? I would be grateful if we could reschedule Friday’s appointment. I can attend on Monday after two. Quel message donne une alternative que le secrétariat peut inscrire au calendrier ?",
            options: ["Friday is rather difficult.", "I can attend on Monday after two.", "I often come to school."],
            correctAnswer: 1,
            explanation: "Seule la première information fournit un jour et une plage.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Could we move our chat to Monday? I would be grateful if we could reschedule Friday’s appointment. I can attend on Monday after two. Lequel garde le sens de « I am asking to move it » ?",
            options: ["Thank you for already cancelling it.", "I have moved your other meetings.", "Would it be possible to reschedule?"],
            correctAnswer: 2,
            explanation: "La demande laisse au destinataire la décision.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Could we move our chat to Monday? I would be grateful if we could reschedule Friday’s appointment. I can attend on Monday after two. Quelle différence porte sur le registre et conserve la demande ?",
            options: ["Can we swap times? / Would it be possible to exchange our slots?", "Can we swap times? / Where is the hall?", "Can we swap times? / I accept the current time."],
            correctAnswer: 0,
            explanation: "Les deux formulations demandent un échange de créneaux.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "L’employée écrit « Could you confirm which Friday? » Que lui manque-t-il ?",
            options: ["The speaker’s opinion of Fridays.", "The date of the appointment.", "The fee for the appointment."],
            correctAnswer: 1,
            explanation: "Which Friday demande d’identifier la date.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Tu écris « Monday after two ». Quelle proposition respecte ta disponibilité ?",
            options: ["Monday at noon.", "Tuesday at 3 p.m.", "Monday at 2.30 p.m."],
            correctAnswer: 2,
            explanation: "Le jour et l’heure doivent convenir simultanément.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quelle fin invite poliment à proposer un autre horaire ?",
            options: ["Please let me know if another time would suit you better.", "You have agreed to my time.", "I will ignore any other suggestion."],
            correctAnswer: 0,
            explanation: "La formule laisse une autre option ouverte.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "Would it be possible ___ move the meeting?",
            options: ["for", "that", "to"],
            correctAnswer: 2,
            explanation: "Possible est ici suivi d’un infinitif avec to.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "I would be grateful ___ you could reply.",
            options: ["if", "whether", "despite"],
            correctAnswer: 0,
            explanation: "Grateful if you could est une demande conventionnelle.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The subject of the email is our Friday appointment. I am writing ___ this appointment.",
            options: ["throughout", "regarding", "beneath"],
            correctAnswer: 1,
            explanation: "Regarding annonce le sujet de la demande.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "Would you mind ___ the message? (send)",
            options: ["send", "to send", "sending"],
            correctAnswer: 2,
            explanation: "Après mind le verbe prend -ing.",
          },
        ]} />
      ),
    },
  ],
};
