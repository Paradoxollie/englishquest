import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course37: LessonContent = {
    courseNumber: 37,
    title: "Les Propositions Relatives (1) : Who / Which",
    objective: "Identifier une personne ou un objet par une proposition relative.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Who, which et that peuvent parfois occuper la même place. Le choix dépend de l’antécédent, du rôle et de la présence éventuelle de virgules."}
          examples={[
            { english: "The camera that records sound is over there.", meaning: "La relative désigne l’appareil qui enregistre le son. Which convient aussi." },
            { english: "The person who fixed it is here.", meaning: "La relative identifie la personne. Dans cette relative déterminative, that est possible aussi." },
          ]}
        >
          {"Le club a deux appareils et plusieurs bénévoles. Une relative aide le technicien à savoir lequel ou laquelle tu désignes."}
        </LessonExamples>
      ),
    },
        {
            title: "Identifier quelqu’un",
            content: (
              <LessonExamples
                examples={[
                  { english: "That’s the woman who found my keys.", meaning: "C’est la femme qui a retrouvé mes clés. Who renvoie à the woman." },
                  { english: "This is the key which opens the gate.", meaning: "C’est la clé qui ouvre le portail. Which renvoie à the key." },
                ]}
              >
                Une relative apporte une précision sur un nom. Le pronom relatif relie cette précision au reste de la phrase.
              </LessonExamples>
            )
        },
        {
            title: "À quel nom renvoie le pronom ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "The woman who called is my aunt.", meaning: "Who reprend the woman et fait l’action de téléphoner." },
                  { english: "The phone which rang is mine.", meaning: "Which reprend the phone." },
                ]}
              >
                Repère le nom que la relative décrit. Dans les exemples qui suivent, who renvoie à une personne et which à un objet.
              </LessonExamples>
            )
        },
        {
            title: "Choisir that, who ou which",
            content: (
              <LessonExamples
                examples={[
                  { english: "The bike that won the race is blue.", meaning: "Which est également possible ici." },
                  { english: "My sister, who lives in York, is here.", meaning: "Who introduit une précision entre virgules." },
                  { english: "The dogs who work with the rescue team are well trained.", meaning: "Who se rencontre également pour des animaux, notamment quand on les individualise." },
                ]}
              >
                Dans une relative qui identifie la personne ou la chose, that peut remplacer who ou which. Une information ajoutée entre virgules suit une autre construction.
              </LessonExamples>
            )
        },
        {
            title: "Lire la phrase entière",
            content: (
              <LessonExamples
                examples={[
                  { english: "The doctor who lives here works nights.", meaning: "Who est le sujet de lives. Le verbe principal est works." },
                  { english: "The book which you recommended is on the table.", meaning: "Which reprend the book. You est le sujet de recommended." },
                  { english: "The book you recommended is on the table.", meaning: "Quand le pronom est complément dans une relative qui identifie le nom, on peut souvent l’omettre." },
                ]}
              >
                Repère le nom que la relative décrit, puis la place qui manque dans cette relative.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Préciser de qui ou de quoi on parle",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « The camera that records sound is over there. » ?",
                        options: ["La relative identifie la personne. Dans cette relative déterminative, that est possible aussi.", "La relative désigne l’appareil qui enregistre le son. Which convient aussi.", "Le message décrit uniquement le prix du micro."],
                        correctAnswer: 1,
                        explanation: "Who, which et that peuvent parfois occuper la même place. Le choix dépend de l’antécédent, du rôle et de la présence éventuelle de virgules.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "The phone ___ I bought is broken.",
                        options: ["which", "who", "whose"],
                        correctAnswer: 0,
                        explanation: "Antécédent : 'The phone' (Objet) ➔ WHICH.",
                      },
                      {
                        id: 3,
                        reviewSection: 4,
                        question: "I met a man ___ works at NASA.",
                        options: ["who", "which", "where"],
                        correctAnswer: 0,
                        explanation: "Antécédent : 'A man' (Humain) ➔ WHO.",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "Complète avec le relatif commun aux personnes et aux choses dans une relative déterminative. The device ___ lights up is mine.",
                        options: ["whose", "that", "whom"],
                        correctAnswer: 1,
                        explanation: "That peut être sujet de lights up. Which conviendrait aussi pour un objet, alors que la consigne vise la forme commune.",
                      },
                      {
                        id: 5,
                        reviewSection: 4,
                        question: "Do you know the people ___ live next door?",
                        options: ["who", "which", "when"],
                        correctAnswer: 0,
                        explanation: "Antécédent : 'The people' (Humains) ➔ WHO.",
                      },
                      {
                        id: 6,
                        reviewSection: 4,
                        question: "Tu décris un objet. The chair ___ broke yesterday is in the garage.",
                        options: ["who", "which", "where"],
                        correctAnswer: 1,
                        explanation: "Which peut être sujet d’une relative qui décrit une chose.",
                      },
                      {
                        id: 7,
                        reviewSection: 2,
                        question: "This is the game ___ I told you about.",
                        options: ["which", "who", "whose"],
                        correctAnswer: 0,
                        explanation: "Antécédent : 'The game' (Objet) ➔ WHICH.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Quelle phrase identifie la personne qui a réparé le micro ?",
                        options: ["The microphone that the person bought is here.", "The person that fixed the microphone is here.", "The person is looking for a microphone."],
                        correctAnswer: 1,
                        explanation: "Dans that fixed the microphone, le relatif est sujet de fixed et désigne la personne.",
                      },
                      {
                        id: 9,
                        reviewSection: 2,
                        question: "A dictionary is a book ___ gives definitions.",
                        options: ["who", "which", "where"],
                        correctAnswer: 1,
                        explanation: "Antécédent : 'A book' (Objet) ➔ WHICH.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Le technicien veut parler à la personne qui a réparé l’appareil. Tu la vois dans la salle. Comment lui indiques-tu qu’elle est là ?",
                        options: ["The person who fixed it is here.", "The camera that records sound is over there.", "I might fix it next year."],
                        correctAnswer: 0,
                        explanation: "The person who fixed it is here identifie la personne par ce qu’elle a fait. The camera that records sound identifierait un objet.",
                      },
                    ]}
                />
            )
        }
    ]
};