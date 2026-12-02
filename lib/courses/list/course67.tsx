import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course67: LessonContent = {
  courseNumber: 67,
  title: "Conduire une négociation à plusieurs contraintes",
  objective: "Faire évoluer un accord provisoire après une objection et expliciter ce que chacun accepte.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "Twenty minutes of rehearsal plus a ten-minute changeover leaves thirty minutes.", meaning: "Après répétition et changement, trente minutes restent disponibles." },
            { english: "The radio team needs at least twenty-five uninterrupted minutes.", meaning: "La durée minimale de la prise de son est de vingt-cinq minutes d’un seul tenant." },
            { english: "We can move the rehearsal as long as we keep our stage time.", meaning: "La chorale accepte de déplacer sa séance sous condition." },
          ]}
        >
          {"La chorale et la radio partagent une salle de 16 h à 17 h. Il faut dix minutes pour changer le matériel entre les groupes. La chorale exige vingt minutes sur scène, la radio vingt-cinq minutes de silence."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "We need at least twenty minutes.", meaning: "At least fixe un minimum." },
            { english: "We can move as long as the stage is free.", meaning: "As long as introduit une condition." },
            { english: "The available time falls short of the total required.", meaning: "Fall short of signifie être inférieur à ce qui est nécessaire." },
            { english: "The room is available from four to five.", meaning: "From… to… donne les bornes du créneau." },
          ]}
        >
          {"Distingue une exigence minimale, une préférence et une concession. Restate confirme ce que chacun accepte. Si une contrainte change, recalcule la durée disponible et demande qui accepte le nouveau compromis."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Five minutes to rescue a timetable"}
          text={"From four to five the hall is available for two groups. The choir requires twenty minutes on stage, the radio team needs twenty-five uninterrupted minutes and the equipment change takes ten. That leaves five minutes to spare. Cutting the change on paper would make the timetable look generous without moving a single microphone any faster. A workable negotiation states who gets the spare time, preserves the radio team's uninterrupted slot and names the exact moment when the technicians can enter."}
          question={"Propose un horaire et une concession que chaque groupe peut réellement accepter."}
          feedback={"« The choir takes 4.00–4.20, changeover runs to 4.30, and radio records until 4.55. The final five minutes are a buffer. » Les trois durées sont couvertes, et aucun groupe n’interrompt l’autre."}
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
            question: "Twenty minutes of rehearsal plus a ten-minute changeover leaves thirty minutes. The radio team needs at least twenty-five uninterrupted minutes. We can move the rehearsal as long as we keep our stage time. Combien de minutes faut-il au minimum en incluant le changement ?",
            options: ["Forty-five.", "Fifty-five.", "Sixty-five."],
            correctAnswer: 1,
            explanation: "Vingt plus dix plus vingt-cinq font cinquante-cinq.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "Twenty minutes of rehearsal plus a ten-minute changeover leaves thirty minutes. The radio team needs at least twenty-five uninterrupted minutes. We can move the rehearsal as long as we keep our stage time. Quelle offre respecte 16 h–17 h dans la salle d’origine ?",
            options: ["Choir 4.00–4.20, radio starts immediately at 4.20.", "Radio gets two separate twelve-minute slots.", "Choir 4.00–4.20, changeover until 4.30, radio 4.30–4.55."],
            correctAnswer: 2,
            explanation: "Avec vingt minutes de chorale, dix minutes de relais et vingt-cinq minutes de radio, la prise est continue et se termine à 16 h 55.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "Twenty minutes of rehearsal plus a ten-minute changeover leaves thirty minutes. The radio team needs at least twenty-five uninterrupted minutes. We can move the rehearsal as long as we keep our stage time. Si la salle ouvre à 16 h 10 et ferme à 17 h, quel est le déficit ?",
            options: ["Five minutes.", "Ten minutes.", "Twenty-five minutes."],
            correctAnswer: 0,
            explanation: "Cinquante minutes disponibles pour cinquante-cinq nécessaires.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "Que signifie « at least twenty-five minutes » ?",
            options: ["Twenty-five is the maximum.", "Twenty-five is the minimum.", "Exactly twenty-four will do."],
            correctAnswer: 1,
            explanation: "At least fixe une borne inférieure.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Quelle concession est conditionnelle ?",
            options: ["We accept any reduction.", "We have already cancelled the concert.", "We can swap slots provided we keep our full rehearsal time."],
            correctAnswer: 2,
            explanation: "Provided exprime la condition maintenue.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quelle phrase vérifie l’accord final des deux partenaires ?",
            options: ["Can each team confirm its time and the changeover?", "Does everyone remember the time we originally proposed?", "Could the choir choose its slot before the radio team responds?"],
            correctAnswer: 0,
            explanation: "Les horaires et le changement sont les points négociés.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "We need at ___ twenty minutes. (minimum)",
            options: ["most", "last", "least"],
            correctAnswer: 2,
            explanation: "At least fixe un minimum.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "We can move as long ___ the stage is free.",
            options: ["as", "than", "so"],
            correctAnswer: 0,
            explanation: "As long as introduit une condition.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "The available time falls short ___ the total required.",
            options: ["to", "of", "by the"],
            correctAnswer: 1,
            explanation: "Fall short of signifie être inférieur à ce qui est nécessaire.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The room is available ___ four to five.",
            options: ["since", "during", "from"],
            correctAnswer: 2,
            explanation: "From… to… donne les bornes du créneau.",
          },
        ]} />
      ),
    },
  ],
};
