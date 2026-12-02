import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course40: LessonContent = {
    courseNumber: 40,
    title: "Gérondif ou Infinitif (2) : Verbes + TO",
    objective: "Présenter une décision et demander à une personne précise d’agir.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"On apprend decide to do, want someone to do et would like someone to do avec leur construction. On rencontre aussi plan to stay et plan on staying."}
          examples={[
            { english: "We decided not to use social media.", meaning: "Not to use est l’ordre courant pour nier l’infinitif. To not use est également possible." },
            { english: "We’d like Sam to turn his phone off.", meaning: "Sam est la personne appelée à agir." },
          ]}
        >
          {"Une équipe décide d’éviter les réseaux pendant le projet. Un adulte souhaite que Sam éteigne son téléphone."}
        </LessonExamples>
      ),
    },
        {
            title: "L’infinitif avec to",
            content: (
              <LessonExamples
                examples={[
                  { english: "I want to be here.", meaning: "Je souhaite être ici maintenant." },
                  { english: "I hope to see you tomorrow.", meaning: "L’espoir concerne demain." },
                ]}
              >
                Après certains verbes, une base verbale précédée de to complète le sens. Le contexte donne le moment de l’action.
              </LessonExamples>
            )
        },
        {
            title: "Associer le verbe à sa construction",
            content: (
              <LessonExamples
                examples={[
                  { english: "She decided to walk. We hope to arrive by six.", meaning: "Décision et espoir." },
                  { english: "He promised to call. She offered to help.", meaning: "Promesse et proposition d’aide." },
                  { english: "I plan to stay. I plan on staying.", meaning: "Plan accepte aussi on suivi de -ing." },
                ]}
              >
                Want, decide, hope, promise et offer peuvent introduire to + verbe. Mémorise la construction avec un exemple du quotidien.
              </LessonExamples>
            )
        },
        {
            title: "2. Verbe + Objet + TO + Verbe",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Structure très fréquente en anglais : On veut que <strong>QUELQU'UN D'AUTRE</strong> fasse l'action.
                        <br />Verbe 1 + <span className="text-green-400">PERSONNE</span> + TO + Verbe 2.
                    </p>

                    <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl">
                        <ul className="space-y-3 text-white">
                            <li>• I want <strong className="text-green-400">you</strong> <strong className="text-blue-400">to come</strong>. (Je veux que tu viennes)</li>
                            <li>• She asked <strong className="text-green-400">me</strong> <strong className="text-blue-400">to help</strong>. (Elle m'a demandé d'aider)</li>
                            <li>• They told <strong className="text-green-400">us</strong> <strong className="text-blue-400">to wait</strong>. (Ils nous ont dit d'attendre)</li>
                        </ul>
                    </div>
                    <p className="text-xs text-red-400 mt-2 font-bold">ATTENTION : "I want that you come" est une erreur grave en anglais.</p>
                </div>
            )
        },
        {
            title: "Quiz · Choisir le complément à l’infinitif",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « We decided not to use social media. » ?",
                        options: ["Not to use est l’ordre courant pour nier l’infinitif. To not use est également possible.", "Sam est la personne appelée à agir.", "Le sujet envisage de doubler le temps passé en ligne."],
                        correctAnswer: 0,
                        explanation: "On apprend decide to do, want someone to do et would like someone to do avec leur construction. On rencontre aussi plan to stay et plan on staying.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "He promised ___ late.",
                        options: ["not to be", "not being", "not been"],
                        correctAnswer: 0,
                        explanation: "PROMISE + TO (Engagement futur).",
                      },
                      {
                        id: 3,
                        reviewSection: 2,
                        question: "We decided ___ a pizza.",
                        options: ["ordering", "to order", "ordered"],
                        correctAnswer: 1,
                        explanation: "DECIDE + TO (Décision d'une action future).",
                      },
                      {
                        id: 4,
                        reviewSection: 0,
                        question: "I want ___ to clean your room.",
                        options: ["that you", "you", "yours"],
                        correctAnswer: 1,
                        explanation: "Dans la construction avec une personne à qui on demande d’agir, on peut employer want + personne + to + base.",
                      },
                      {
                        id: 5,
                        reviewSection: 2,
                        question: "She offered ___ us.",
                        options: ["to help", "helping", "helped"],
                        correctAnswer: 0,
                        explanation: "OFFER + TO (Proposition).",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "Quelle demande confie bien à Sam l’action d’apporter le dossier ?",
                        options: ["Sam would like me to bring the file.", "I’d like Sam to bring the file.", "I’d like to bring Sam the file."],
                        correctAnswer: 1,
                        explanation: "Le groupe Sam to bring désigne Sam comme auteur de l’action souhaitée.",
                      },
                      {
                        id: 7,
                        reviewSection: 0,
                        question: "He plans ___ his job.",
                        options: ["quit", "to quit", "quits"],
                        correctAnswer: 1,
                        explanation: "PLAN + TO (Projet).",
                      },
                      {
                        id: 8,
                        reviewSection: 3,
                        question: "She asked him ___ quiet.",
                        options: ["be", "to be", "staying"],
                        correctAnswer: 1,
                        explanation: "Ask + Someone + TO + Verb.",
                      },
                      {
                        id: 9,
                        reviewSection: 1,
                        question: "I hope ___ the exam.",
                        options: ["passing", "to pass", "passed"],
                        correctAnswer: 1,
                        explanation: "HOPE + TO (Espoir futur).",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Sam consulte son téléphone pendant la répétition. Les organisateurs souhaitent que ce soit lui qui l’éteigne. Comment annoncent-ils leur demande ?",
                        options: ["We’d like Sam to turn his phone off.", "We decided not to use social media.", "Sam asked to borrow my phone."],
                        correctAnswer: 0,
                        explanation: "We’d like Sam to turn his phone off nomme la personne appelée à agir. We decided not to use social media rapporte une décision du groupe.",
                      },
                    ]}
                />
            )
        }
    ]
};