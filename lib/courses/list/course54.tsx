import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course54: LessonContent = {
  courseNumber: 54,
  title: "Concéder et répondre à une objection",
  objective: "Reformuler fidèlement l’objection, puis y répondre avec un élément nouveau.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "I understand why evening noise worries you.", meaning: "La personne reconnaît précisément l’objection." },
            { english: "Although the hall is larger, sound travels outside after dark.", meaning: "La capacité n’efface pas le problème acoustique." },
            { english: "We could use the insulated room before six.", meaning: "La réponse apporte une modification qui traite l’objection." },
          ]}
        >
          {"Le club demande une salle plus grande. Un voisin craint le bruit le soir. Une autre salle est isolée et libre avant 18 h."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Although the room is small, it can seat our group.", meaning: "Although peut introduire une proposition sujet-verbe." },
            { english: "Despite the extra cost, we can fund one trial.", meaning: "Despite est ici suivi d’un groupe nominal." },
            { english: "The room is available. However, staffing remains an issue.", meaning: "However rattache une phrase autonome à la précédente." },
            { english: "I agree with you about the noise.", meaning: "Agree with introduit la personne dont on partage l’avis." },
          ]}
        >
          {"Concéder, c’est reconnaître une part de l’argument adverse. Although ouvre une subordonnée. However introduit un énoncé autonome. Propose ensuite un élément qui répond à la difficulté soulevée."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"A bigger hall and a neighbour’s sleep"}
          text={"A club member opened the meeting by asking for the biggest room in the building. A neighbour replied that the last evening event had kept her awake. Simply repeating that a bigger hall held more people did little to answer her. The caretaker then identified a smaller room with insulated walls which was available before six. The club will have to check its capacity, but the new suggestion addresses both the timing and the noise that prompted the complaint."}
          question={"Comment reconnaître l’objection sans promettre que tout le monde pourra entrer ?"}
          feedback={"« I understand the concern about noise. Could we check how many people the insulated room can take before six? » La proposition répond au bruit et laisse la capacité à vérifier."}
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
            question: "I understand why evening noise worries you. Although the hall is larger, sound travels outside after dark. We could use the insulated room before six. Quelle réponse reconnaît la crainte liée au voisinage ?",
            options: ["I see why a late rehearsal could disturb residents.", "I see why residents want another invitation to the rehearsal.", "I agree that the audience needs more space in the evening."],
            correctAnswer: 0,
            explanation: "La concession doit porter sur le bruit tardif.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "I understand why evening noise worries you. Although the hall is larger, sound travels outside after dark. We could use the insulated room before six. Le voisin parle du bruit du soir. Quelle solution le traite directement ?",
            options: ["Use a larger room at the same late hour, with its windows open.", "Finish earlier in a soundproof room.", "Keep the late rehearsal and offer residents free tickets."],
            correctAnswer: 1,
            explanation: "L’heure et l’isolation modifient l’exposition au bruit.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "I understand why evening noise worries you. Although the hall is larger, sound travels outside after dark. We could use the insulated room before six. « Even though it is expensive, we can afford one session. » Quelle idée est concédée ?",
            options: ["Every session is free.", "We have booked several sessions.", "The price is high."],
            correctAnswer: 2,
            explanation: "La subordonnée reconnaît le coût avant la proposition limitée.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Quelle réplique reformule honnêtement « I worry about access after dark » ?",
            options: ["You’re concerned about getting there safely in the evening.", "You want the building closed all day.", "You dislike our project."],
            correctAnswer: 0,
            explanation: "La reformulation garde le problème et son cadre temporel.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Un interlocuteur dit « Good point, but who will supervise? » Quel point doit suivre ?",
            options: ["A proposal to reduce the number of tickets on sale.", "A proposal about adult cover.", "A proposal about who will book the room."],
            correctAnswer: 1,
            explanation: "La relance demande qui sera présent pour surveiller.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quel lien marque une concession dans une seule phrase ?",
            options: ["The space meets our needs because it is close.", "The space is open until five.", "Although the space is small, it meets our needs."],
            correctAnswer: 2,
            explanation: "Although pose d’abord une limite admise.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "___ the room is small, it can seat our group.",
            options: ["Because of", "Although", "Despite"],
            correctAnswer: 1,
            explanation: "Although peut introduire une proposition sujet-verbe.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "___ the extra cost, we can fund one trial.",
            options: ["Although", "Even though", "Despite"],
            correctAnswer: 2,
            explanation: "Despite est ici suivi d’un groupe nominal.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The room is available. ___, staffing remains an issue.",
            options: ["However", "Because", "Despite"],
            correctAnswer: 0,
            explanation: "However rattache une phrase autonome à la précédente.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "I agree ___ you about the noise.",
            options: ["for", "with", "by"],
            correctAnswer: 1,
            explanation: "Agree with introduit la personne dont on partage l’avis.",
          },
        ]} />
      ),
    },
  ],
};
