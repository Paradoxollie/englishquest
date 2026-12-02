import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course39: LessonContent = {
    courseNumber: 39,
    title: "Gérondif ou Infinitif (1) : Verbes + -ING",
    objective: "Proposer une activité et distinguer arrêter de faire quelque chose et s’arrêter pour le faire.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Après enjoy, le verbe suivant prend -ing. Suggest prend notamment -ing ou une proposition comme I suggest we walk. Apprends les constructions avec une phrase entière."}
          examples={[
            { english: "We stopped to take a photo.", meaning: "La marche s’arrête pour permettre une nouvelle action." },
            { english: "We stopped taking photos.", meaning: "La prise de photos cesse." },
          ]}
        >
          {"Une randonnée s’interrompt brièvement pour une photo. Le soir, quelqu’un cesse complètement de prendre des photos. Les deux expressions décrivent deux changements différents."}
        </LessonExamples>
      ),
    },
        {
            title: "Nommer une activité",
            content: (
              <LessonExamples
                examples={[
                  { english: "I enjoy swimming.", meaning: "Je prends plaisir à nager." },
                  { english: "Swimming helps me relax.", meaning: "L’activité est ici le sujet de la phrase." },
                ]}
              >
                La forme en -ing peut désigner une activité. La construction dépend du premier verbe.
              </LessonExamples>
            )
        },
        {
            title: "Le verbe change la construction",
            content: (
              <LessonExamples
                examples={[
                  { english: "I enjoy cooking. Would you mind waiting?", meaning: "Après enjoy et mind, utilise -ing." },
                  { english: "He stopped smoking.", meaning: "Il a arrêté de fumer." },
                  { english: "He stopped to smoke.", meaning: "Il s’est arrêté pour fumer." },
                ]}
                note={"On dit aussi She suggested taking a break ou She suggested that we take a break."}
              >
                Enjoy, mind, finish, avoid, keep et suggest acceptent un complément en -ing. Stop fonctionne aussi avec un infinitif de but, ce qui change le sens.
              </LessonExamples>
            )
        },
        {
            title: "Après une préposition",
            content: (
              <LessonExamples
                examples={[
                  { english: "She’s good at learning languages.", meaning: "Elle est douée pour apprendre les langues." },
                  { english: "Thanks for coming.", meaning: "Merci d’être venu ou venue." },
                  { english: "He left without saying goodbye.", meaning: "Il est parti sans dire au revoir." },
                ]}
              >
                Une activité placée directement après une préposition comme at, in, for ou without prend généralement la forme en -ing.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Choisir le complément en -ing",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « We stopped to take a photo. » ?",
                        options: ["La prise de photos cesse.", "La marche s’arrête pour permettre une nouvelle action.", "Le groupe a arrêté de prendre toutes les photos."],
                        correctAnswer: 1,
                        explanation: "Après enjoy, le verbe suivant prend -ing. Suggest prend notamment -ing ou une proposition comme I suggest we walk. Apprends les constructions avec une phrase entière.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "Would you mind ___ the window?",
                        options: ["to close", "closing", "closed"],
                        correctAnswer: 1,
                        explanation: "Dans Would you mind + activité, le verbe prend -ing.",
                      },
                      {
                        id: 3,
                        reviewSection: 2,
                        question: "Il a arrêté de fumer il y a cinq ans et n’a plus touché une cigarette. He stopped ___ five years ago.",
                        options: ["to smoke", "smoking", "smoke"],
                        correctAnswer: 1,
                        explanation: "Stop smoking signifie cesser de fumer. Stop to smoke signifie faire une pause pour fumer.",
                      },
                      {
                        id: 4,
                        reviewSection: 3,
                        question: "She is afraid of ___.",
                        options: ["flying", "to fly", "flown"],
                        correctAnswer: 0,
                        explanation: "Of est ici une préposition et flying nomme l’activité qui lui fait peur.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Le groupe suspend la marche afin de prendre une photo. Quelle phrase rapporte le but de la pause ?",
                        options: ["We stopped taking photos.", "We stopped to take a photo.", "We stopped the photographer from walking."],
                        correctAnswer: 1,
                        explanation: "To take présente la raison de l’arrêt.",
                      },
                      {
                        id: 6,
                        reviewSection: 2,
                        question: "Have you finished ___ your homework?",
                        options: ["doing", "to do", "done"],
                        correctAnswer: 0,
                        explanation: "Pour dire quelle activité est terminée après finish, utilise -ing.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "He left without ___ anything.",
                        options: ["to say", "saying", "said"],
                        correctAnswer: 1,
                        explanation: "WITHOUT est une préposition ➔ ING.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "En pleine randonnée, Sam s’est arrêté pour prendre une photo. Quelle phrase raconte cette pause ?",
                        options: ["He stopped to take a photo.", "He stopped taking photos.", "He stopped take a photo."],
                        correctAnswer: 0,
                        explanation: "To take indique le but de l’arrêt.",
                      },
                      {
                        id: 9,
                        reviewSection: 2,
                        question: "We avoided ___ him.",
                        options: ["to meet", "meeting", "met"],
                        correctAnswer: 1,
                        explanation: "Après avoid, meeting him désigne la rencontre qu’on a évitée.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Les batteries sont vides. Vous rangez les appareils et vous ne prenez plus aucune photo de la journée. Quelle phrase raconte cette décision ?",
                        options: ["We stopped taking photos.", "We stopped to take a photo.", "We are buying a camera tomorrow."],
                        correctAnswer: 0,
                        explanation: "We stopped taking photos indique la fin de l’activité. We stopped to take a photo signifierait que vous vous êtes arrêtés dans le but de prendre une photo.",
                      },
                    ]}
                />
            )
        }
    ]
};
