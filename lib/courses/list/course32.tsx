import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course32: LessonContent = {
    courseNumber: 32,
    title: "L'Imaginaire (Second Conditional)",
    objective: "Imaginer une autre situation et dire ce que tu y ferais.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Après if, une forme passée peut exprimer la distance avec la réalité présente. If I were you reste une formule courante pour donner un conseil. If I was se rencontre aussi à l’oral dans certaines hypothèses."}
          examples={[
            { english: "If I win, I’ll buy a bike.", meaning: "La victoire est traitée comme une possibilité ouverte." },
            { english: "If I won, I’d buy a bike.", meaning: "Le locuteur prend davantage de distance avec cette hypothèse." },
          ]}
        >
          {"Deux amis envisagent le même concours. L’un prépare déjà la suite. L’autre imagine ce qu’il ferait si la victoire lui souriait."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Boîte à Outils (Vocabulaire)",
            content: (
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-600 mb-6">
                    <p className="text-slate-400 text-sm mb-2 uppercase font-bold tracking-wider">Mots clés pour ce cours :</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Dream</span>
                            <span className="text-slate-500 text-sm">Rêver</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Rich / Poor</span>
                            <span className="text-slate-500 text-sm">Riche / Pauvre</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">World</span>
                            <span className="text-slate-500 text-sm">Monde</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Fly</span>
                            <span className="text-slate-500 text-sm">Voler (oiseau)</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Imaginer une possibilité",
            content: (
              <LessonExamples
                examples={[
                  { english: "If I lived by the sea, I’d swim every day.", meaning: "Aujourd’hui, j’habite ailleurs." },
                  { english: "If I won tomorrow, I’d celebrate.", meaning: "La victoire reste possible. Je l’imagine." },
                ]}
              >
                Le deuxième conditionnel présente une hypothèse avec une certaine distance. Elle peut être contraire à la situation actuelle ou simplement jugée peu probable.
              </LessonExamples>
            )
        },
        {
            title: "2. Le Secret : Le 'Passé Distant'",
            content: (
                <div className="space-y-6">
                    <div className="bg-slate-900 p-6 rounded-xl border border-purple-500/30">
                        <p className="text-slate-300 mb-4">
                            Voici le secret : En anglais, on utilise le <strong>PASSÉ (Past Simple)</strong> pour montrer qu'on est <strong>LOIN de la réalité</strong>.
                            <br /><span className="text-sm italic text-slate-500">Ce n'est pas le passé du temps (hier), c'est le passé de la distance (imaginaire).</span>
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center text-center font-mono text-lg mt-6">
                            <div className="bg-purple-900/20 p-3 rounded-lg text-purple-400 border border-purple-500/50">
                                IF + PAST SIMPLE
                                <div className="text-xs text-slate-400 mt-1">(La Condition Imaginaire)</div>
                            </div>
                            <div className="text-white font-bold">➔</div>
                            <div className="bg-pink-900/20 p-3 rounded-lg text-pink-400 border border-pink-500/50">
                                WOULD + VERBE
                                <div className="text-xs text-slate-400 mt-1">(Le Résultat Rêvé)</div>
                            </div>
                        </div>

                        <div className="mt-6 text-center">
                            <p className="text-white text-xl">"If I <strong className="text-purple-400">had</strong> a million dollars, I <strong className="text-pink-400">would buy</strong> an island."</p>
                            <p className="text-sm text-slate-400 italic mt-2">
                                (Si j'avais un million... j'achèterais une île.)
                            </p>
                        </div>
                    </div>

                    <div className="bg-blue-900/20 p-4 rounded-lg border border-blue-500/30 flex items-start gap-4">
                        <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm shrink-0">🔊</div>
                        <div>
                            <h5 className="text-blue-300 font-bold text-sm mb-1">ASTUCE PRONONCIATION</h5>
                            <p className="text-slate-300 text-sm">
                                Le 'L' dans <strong>WOULD</strong> est silencieux !
                                <br />On prononce <strong>"WOU-D"</strong> (comme "Wood" / Bois).
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "If I were et if I was",
            content: (
              <LessonExamples
                examples={[
                  { english: "If I were you, I’d take the earlier train.", meaning: "Tu te mets à la place de ton interlocuteur." },
                  { english: "If she were here, she’d know. If she was here, she’d know.", meaning: "Dans cet exemple d’hypothèse, les deux formes se rencontrent." },
                ]}
              >
                Dans une hypothèse, were est la forme courante en registre soigné avec I, he, she et it. On entend aussi was dans la conversation. If I were you est une tournure très fréquente pour conseiller.
              </LessonExamples>
            )
        },
        {
            title: "4. Négations et Questions",
            content: (
                <div className="space-y-6">
                    <div className="bg-slate-800 p-5 rounded-lg">
                        <h4 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">La Forme Négative (-)</h4>
                        <p className="text-slate-300 mb-2">On utilise <strong>DIDN'T</strong> (Passé) et <strong>WOULDN'T</strong> (Conditionnel).</p>
                        <p className="text-indigo-300 text-lg">"If I <strong>didn't</strong> have to work, I <strong>wouldn't</strong> go."</p>
                        <p className="text-sm text-slate-500 italic">(Si je n'avais pas à travailler, je n'irais pas.)</p>
                    </div>

                    <div className="bg-slate-800 p-5 rounded-lg">
                        <h4 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">La Question (?)</h4>
                        <p className="text-slate-300 mb-2">On place <strong>WOULD</strong> au début de la conséquence.</p>
                        <p className="text-indigo-300 text-lg">"What <strong>would you do</strong> if you <strong>saw</strong> a ghost?"</p>
                        <p className="text-sm text-slate-500 italic">(Que ferais-tu si tu voyais un fantôme ?)</p>
                    </div>
                </div>
            )
        },
        {
            title: "Quiz · Imaginer une autre situation",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « If I win, I’ll buy a bike. » ?",
                        options: ["Le locuteur prend davantage de distance avec cette hypothèse.", "La victoire est traitée comme une possibilité ouverte.", "La personne affirme avoir déjà gagné."],
                        correctAnswer: 1,
                        explanation: "Après if, une forme passée peut exprimer la distance avec la réalité présente. If I were you reste une formule courante pour donner un conseil. If I was se rencontre aussi à l’oral dans certaines hypothèses.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "If I found a wallet, I ___ return it.",
                        options: ["will", "would", "have"],
                        correctAnswer: 1,
                        explanation: "Found est au passé (imaginaire) ➔ Donc on utilise WOULD (le rêve).",
                      },
                      {
                        id: 3,
                        reviewSection: 5,
                        question: "What would you do if you ___ fly?",
                        options: ["can", "could", "will"],
                        correctAnswer: 1,
                        explanation: "On doit utiliser le passé pour l'imaginaire : CAN devient COULD.",
                      },
                      {
                        id: 4,
                        reviewSection: 5,
                        question: "If I didn't know the answer, I ___ ask.",
                        options: ["would", "will", "was"],
                        correctAnswer: 0,
                        explanation: "Didn't (Passé) ➔ Would (Conditionnel).",
                      },
                      {
                        id: 5,
                        reviewSection: 5,
                        question: "___ you go if I paid for you?",
                        options: ["Would", "Will", "Did"],
                        correctAnswer: 0,
                        explanation: "Paid est au passé. On est dans une hypothèse ➔ Would.",
                      },
                      {
                        id: 6,
                        reviewSection: 2,
                        question: "« If I won the raffle, I’d travel. » Quelle lecture convient ?",
                        options: ["Elle annonce qu’elle a gagné hier.", "La personne imagine une victoire et son effet.", "Elle donne le résultat officiel du tirage."],
                        correctAnswer: 1,
                        explanation: "Le prétérit marque ici une distance avec une hypothèse actuelle ou future.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "If we lived in Spain, we ___ happy.",
                        options: ["would be", "will be"],
                        correctAnswer: 0,
                        explanation: "Lived (Passé) implique l'imaginaire ➔ Would be.",
                      },
                      {
                        id: 8,
                        reviewSection: 4,
                        question: "Tu conseilles ton ami. Quelle expression toute faite emploie-t-on habituellement ?",
                        options: ["If I were you, I’d wait.", "If I am you, I’d wait.", "If I had you, I’d wait."],
                        correctAnswer: 0,
                        explanation: "If I were you signifie « à ta place ».",
                      },
                      {
                        id: 9,
                        reviewSection: 2,
                        question: "If I had a dog, I ___ walk him every day.",
                        options: ["would", "will", "was"],
                        correctAnswer: 0,
                        explanation: "Had (Passé) ➔ Would (Conditionnel).",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Tu trouves ta victoire peu probable. Un ami te demande tout de même d’imaginer ce que tu ferais du premier prix. Que lui dis-tu ?",
                        options: ["If I win, I’ll buy a bike.", "If I won, I’d buy a bike.", "I bought a bike after I won."],
                        correctAnswer: 1,
                        explanation: "If I won, I’d buy a bike présente la victoire comme une hypothèse plus distante. If I win, I’ll buy a bike laisse plus directement ouverte la possibilité d’un gain.",
                      },
                    ]}
                />
            )
        }
    ]
};
