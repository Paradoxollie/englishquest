import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course25: LessonContent = {
    courseNumber: 25,
    title: "Le Bilan : HOW LONG...",
    objective: "Demander depuis combien de temps dure une situation et combien de temps a duré un événement terminé.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Pour la durée habituelle ou prévue, demande How long does the journey take? Le choix dépend de la situation, même si les trois questions commencent par how long."}
          examples={[
            { english: "How long have you been waiting?", meaning: "On demande depuis combien de temps l’attente continue." },
            { english: "How long did the journey take yesterday?", meaning: "On mesure un trajet terminé." },
          ]}
        >
          {"À la gare, une personne attend encore. L’agent connaît la durée prévue du trajet. Hier le même trajet a pris davantage de temps."}
        </LessonExamples>
      ),
    },
        {
            title: "Demander une durée",
            content: (
              <LessonExamples
                examples={[
                  { english: "How long have you been waiting?", meaning: "Depuis combien de temps attends-tu ?" },
                  { english: "How long does the film last?", meaning: "Combien de temps dure le film ?" },
                  { english: "How long did you stay?", meaning: "Combien de temps es-tu resté ?" },
                ]}
              >
                Pour une situation commencée auparavant et toujours en cours, how long se construit souvent avec le present perfect. Une question de durée peut aussi concerner un horaire ou un séjour terminé.
              </LessonExamples>
            )
        },
        {
            title: "Quand le verbe exprime un état",
            content: (
              <LessonExamples
                examples={[
                  { english: "How long have you known Maya?", meaning: "Know décrit ici une relation." },
                  { english: "How long have you had that bike?", meaning: "Have décrit ici la possession." },
                ]}
              >
                Si le verbe décrit une connaissance ou une possession, la forme simple est habituelle. Regarde le sens du verbe dans ta phrase.
              </LessonExamples>
            )
        },
        {
            title: "Deux façons de raconter sa durée",
            content: (
              <LessonExamples
                examples={[
                  { english: "I’ve lived here for ten years.", meaning: "Je donne un fait sur mon lieu de vie." },
                  { english: "I’ve been living here for ten years.", meaning: "Je regarde la période passée ici." },
                ]}
              >
                Avec live et work, on rencontre souvent les deux formes. La forme continue met plus volontiers l’accent sur la durée ou sur l’activité en cours.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Demander depuis combien de temps",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « How long have you been waiting? » ?",
                        options: ["On demande depuis combien de temps l’attente continue.", "On mesure un trajet terminé.", "La personne demande l’heure de départ prévue demain."],
                        correctAnswer: 0,
                        explanation: "Pour la durée habituelle ou prévue, demande How long does the journey take? Le choix dépend de la situation, même si les trois questions commencent par how long.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "___ did you arrive?",
                        options: ["How long", "When", "How much"],
                        correctAnswer: 1,
                        explanation: "Auxiliaire 'Did' (Passé) + Arriver (action ponctuelle) = Date précise = When.",
                      },
                      {
                        id: 3,
                        reviewSection: 2,
                        question: "You met Jo years ago and are still friends. How long ___ him?",
                        options: ["have you been knowing", "have you known", "did you meet"],
                        correctAnswer: 1,
                        explanation: "'Know' est un verbe d'état (State Verb). Forme continue INTERDITE.",
                      },
                      {
                        id: 4,
                        reviewSection: 1,
                        question: "They married in 2018 and are still married. How long ___ married?",
                        options: ["have they been", "are they", "will they get"],
                        correctAnswer: 0,
                        explanation: "Bilan d'une situation qui a commencé dans le passé et continue = Present Perfect.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Un film dure habituellement 90 minutes et le public attend encore dehors. Quelle question porte sur la durée du film ?",
                        options: ["How long does the film last?", "How long have you been waiting outside?", "When did you leave the cinema?"],
                        correctAnswer: 0,
                        explanation: "La première question mesure le film. La seconde mesure une attente encore en cours.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "I have ___ here for 5 years.",
                        options: ["lived", "living", "live"],
                        correctAnswer: 0,
                        explanation: "Forme correcte 'Have lived'. 'Have living' n'existe pas (il manque 'been').",
                      },
                      {
                        id: 7,
                        reviewSection: 1,
                        question: "Tu suis toujours des cours. Demande depuis combien de temps cet apprentissage dure. How long ___ English?",
                        options: ["do you learn", "have you been learning", "did you first learn"],
                        correctAnswer: 1,
                        explanation: "Action commencée dans le passé et toujours en cours = Present Perfect Continuous.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Tous sont rentrés après un trajet terminé hier. Quelle question demande la durée effective ?",
                        options: ["How long have you been travelling?", "How long did the journey take?", "What time does tomorrow’s train leave?"],
                        correctAnswer: 1,
                        explanation: "Le trajet est terminé et daté. Did… take en demande la durée.",
                      },
                      {
                        id: 9,
                        reviewSection: 2,
                        question: "I have known her ___ a long time.",
                        options: ["for", "since", "at"],
                        correctAnswer: 0,
                        explanation: "A long time = Durée = FOR.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Un train est arrivé hier avec du retard. Tu veux demander au passager combien de temps a duré le trajet qu’il a terminé. Que demandes-tu ?",
                        options: ["How long have you been waiting?", "How long did the journey take yesterday?", "How old is the station?"],
                        correctAnswer: 1,
                        explanation: "How long did the journey take yesterday? mesure le trajet terminé. How long have you been waiting? s’adresse à quelqu’un qui attend encore.",
                      },
                    ]}
                />
            )
        }
    ]
};