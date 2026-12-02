import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course31: LessonContent = {
    courseNumber: 31,
    title: "Le Futur Réel (First Conditional)",
    objective: "Prévoir ce qui arrivera si une condition se réalise et indiquer la marche à suivre.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Pour ces conditions sur demain, le présent est naturel après if. Dans I wonder if it will rain, if signifie « si » dans une question indirecte. La construction est différente."}
          examples={[
            { english: "If it rains, we’ll meet indoors.", meaning: "La pluie déclencherait le changement de lieu." },
            { english: "If it rains, bring your coat.", meaning: "La conséquence peut être une consigne." },
          ]}
        >
          {"La sortie est prévue demain. Le guide donne une condition encore ouverte et une consigne à appliquer s’il pleut."}
        </LessonExamples>
      ),
    },
        {
            title: "Une éventualité et sa suite",
            content: (
              <LessonExamples
                examples={[
                  { english: "If it rains tomorrow, we’ll stay inside.", meaning: "Tu annonces ce que vous ferez." },
                  { english: "If it rains, take a coat.", meaning: "Tu donnes une consigne." },
                  { english: "You can call me if you get lost.", meaning: "Tu proposes une possibilité." },
                ]}
              >
                Le premier conditionnel permet d’envisager une situation future que l’on considère possible. Dans la proposition avec if, le présent simple est courant.
              </LessonExamples>
            )
        },
        {
            title: "Changer l’ordre des propositions",
            content: (
              <LessonExamples
                examples={[
                  { english: "If we miss the train, we’ll walk.", meaning: "On entend d’abord la condition." },
                  { english: "We’ll walk if we miss the train.", meaning: "On entend d’abord la décision." },
                ]}
              >
                La condition peut être placée avant ou après la conséquence. À l’écrit, on met généralement une virgule après la condition lorsqu’elle arrive en tête.
              </LessonExamples>
            )
        },
        {
            title: "3. La Phrase Négative (Dire NON)",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Pour faire une phrase négative, on utilise <strong>DON'T / DOESN'T</strong> (pour le présent) et <strong>WON'T</strong> (pour le futur).
                    </p>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-emerald-500">
                            <h4 className="text-emerald-400 font-bold text-sm mb-2">Si cela N'ARRIVE PAS...</h4>
                            <p className="text-white">"If it <strong className="text-emerald-400">doesn't</strong> rain..."</p>
                            <p className="text-xs text-slate-500 italic">(S'il ne pleut pas...)</p>
                        </div>

                        <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-blue-500">
                            <h4 className="text-blue-400 font-bold text-sm mb-2">...Je NE FERAI PAS cela.</h4>
                            <p className="text-white">"...I <strong className="text-blue-400">won't</strong> stay home."</p>
                            <p className="text-xs text-slate-500 italic">(...je ne resterai pas à la maison.)</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "4. Poser une Question",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Pour poser une question, on inverse simplement "WILL" et la personne, comme d'habitude.
                    </p>

                    <div className="bg-slate-900 p-5 rounded-xl border border-indigo-500/30">
                        <p className="text-white text-lg mb-2">
                            "What <strong className="text-indigo-400">will you do</strong> if you miss the bus?"
                        </p>
                        <p className="text-sm text-slate-400 italic">
                            (Que feras-tu si tu rates le bus ?)
                        </p>

                        <div className="mt-4 pt-4 border-t border-slate-700">
                            <p className="text-white text-lg">
                                "<strong className="text-indigo-400">Will she come</strong> if I invite her?"
                            </p>
                            <p className="text-sm text-slate-400 italic">
                                (Viendra-t-elle si je l'invite ?)
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Quiz · Envisager une conséquence",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Il pourrait pleuvoir demain. Quel message présente une consigne à appliquer dans ce cas ?",
                        options: ["If it rains, bring a coat.", "I wonder if it will rain.", "It rained, so I took a coat."],
                        correctAnswer: 0,
                        explanation: "Bring est une consigne et if it rains décrit la condition.",
                      },
                      {
                        id: 2,
                        reviewSection: 0,
                        question: "Quelle observation explique « If it rains, we’ll meet indoors. » ?",
                        options: ["La conséquence peut être une consigne.", "La pluie déclencherait le changement de lieu.", "La sortie a déjà eu lieu malgré la pluie."],
                        correctAnswer: 1,
                        explanation: "Pour ces conditions sur demain, le présent est naturel après if. Dans I wonder if it will rain, if signifie « si » dans une question indirecte. La construction est différente.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "If she ___ study, she won't pass.",
                        options: ["don't", "doesn't", "isn't"],
                        correctAnswer: 1,
                        explanation: "She (3e personne) ➔ doesn't.",
                      },
                      {
                        id: 4,
                        reviewSection: 4,
                        question: "___ you help me if I pay you?",
                        options: ["Will", "Do", "Were"],
                        correctAnswer: 0,
                        explanation: "C'est une question sur le futur (la conséquence) ➔ Will you help me?",
                      },
                      {
                        id: 5,
                        reviewSection: 4,
                        question: "If I miss the bus, I ___ walk.",
                        options: ["will", "would", "had"],
                        correctAnswer: 0,
                        explanation: "C'est une possibilité réelle ➔ WILL.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "If you are tired, ___ to bed.",
                        options: ["go", "will go", "going"],
                        correctAnswer: 0,
                        explanation: "C'est un conseil/ordre : on utilise l'impératif (go). Will go est impossible ici, la phrase n'a pas de sujet.",
                      },
                      {
                        id: 7,
                        reviewSection: 0,
                        question: "Demain, si la pluie commence, quel conseil pourras-tu donner ?",
                        options: ["If it rains, take a coat.", "If it rains, took a coat.", "If rains, take a coat."],
                        correctAnswer: 0,
                        explanation: "La consigne se formule à l’impératif dans la proposition principale.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Tu demandes à Sam ce qu’il fera demain dans ce cas précis. What ___ if you lose your keys?",
                        options: ["will you do", "do you do", "did you do"],
                        correctAnswer: 0,
                        explanation: "Question sur une conséquence future spécifique : Will you do?",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Dans quelle phrase if signifie-t-il « si oui ou non » dans une question indirecte ?",
                        options: ["I wonder if it will rain.", "If it rains, we’ll stay inside.", "Take an umbrella if it rains."],
                        correctAnswer: 0,
                        explanation: "I wonder introduit une interrogation. Will y est possible.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Le guide demande à chacun d’emporter son manteau s’il pleut demain. Quel message un élève doit-il transmettre au groupe ?",
                        options: ["If it rains, bring your coat.", "If it rains, we’ll meet indoors.", "It’s raining at the moment."],
                        correctAnswer: 0,
                        explanation: "If it rains pose la condition possible et bring your coat donne la consigne adressée au groupe. We’ll meet indoors annoncerait une décision différente.",
                      },
                    ]}
                />
            )
        }
    ]
};
