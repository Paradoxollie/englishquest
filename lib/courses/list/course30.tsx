import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course30: LessonContent = {
    courseNumber: 30,
    title: "Mesure : Too & Enough",
    objective: "Expliquer pourquoi une option dépasse une limite ou remplit une condition.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Enough précède un nom et suit un adjectif ou un adverbe. Too quickly porte sur la manière. Too many bags et too much luggage distinguent ce qui se compte et l’ensemble des bagages."}
          examples={[
            { english: "The ticket is too expensive for me.", meaning: "Le prix dépasse la limite de la personne." },
            { english: "There’s enough time to catch the bus.", meaning: "Le temps disponible permet le trajet." },
          ]}
        >
          {"Un billet coûte 15 € et tu as 12 €. Le spectacle finit à 20 h et le bus de 21 h laisse assez de temps."}
        </LessonExamples>
      ),
    },
        {
            title: "Très cher ou trop cher ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "The bag was very expensive.", meaning: "Tu insistes sur son prix." },
                  { english: "The bag was too expensive for my budget.", meaning: "Le prix dépasse le budget prévu." },
                  { english: "It was too expensive, but I bought it anyway.", meaning: "Tu peux décider de dépasser ta limite." },
                ]}
              >
                Very renforce une description. Too indique que le prix, la quantité ou l’intensité dépasse une limite dans la situation.
              </LessonExamples>
            )
        },
        {
            title: "2. La Structure Complexe (La Conséquence)",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Les Anglais adorent combiner ces mots avec l&apos;infinitif complet pour expliquer la conséquence.
                    </p>

                    <div className="bg-slate-900 p-6 rounded-xl border border-indigo-500/30 shadow-lg">
                        <div className="mb-6">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-2">Formule Magique</p>
                            <div className="flex flex-wrap items-center gap-2 text-lg md:text-xl font-mono bg-black/40 p-4 rounded-lg">
                                <span className="text-red-400 font-bold">TOO</span>
                                <span className="text-slate-500">+</span>
                                <span className="text-indigo-300">ADJECTIVE</span>
                                <span className="text-slate-500">+</span>
                                <span className="bg-white/10 px-2 rounded text-white font-bold">TO</span>
                                <span className="text-slate-500">+</span>
                                <span className="text-emerald-400">VERB</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="border-l-4 border-red-500 pl-4">
                                <p className="text-white">"It is <strong className="text-red-400">too</strong> late <strong className="text-white">to</strong> <span className="text-emerald-400">go</span> out."</p>
                                <p className="text-sm text-slate-400 italic">Il est trop tard pour sortir.</p>
                            </div>
                            <div className="border-l-4 border-indigo-500 pl-4">
                                <p className="text-white">"He is <strong className="text-indigo-300">old</strong> <strong className="text-white">enough</strong> <strong className="text-white">to</strong> <span className="text-emerald-400">vote</span>."</p>
                                <p className="text-sm text-slate-400 italic">Il est assez vieux pour voter.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "3. Gymnastique Mentale : Le Placement d'ENOUGH",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        C&apos;est la règle la plus stricte. <strong>Enough</strong> change de place comme un caméléon.
                        <br />Mémorisez ces deux "boîtes".
                    </p>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Boîte Adjectif */}
                        <div className="flex-1 bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-xl border-t-8 border-cyan-500">
                            <div className="flex justify-between items-start mb-4">
                                <h4 className="text-cyan-400 font-bold text-lg">Avec ADJECTIF</h4>
                                <span className="text-xs bg-cyan-900/50 text-cyan-300 px-2 py-1 rounded">POST-POSITION</span>
                            </div>
                            <p className="text-slate-300 text-sm mb-4">Enough se place <strong>APRÈS</strong>.</p>

                            <div className="space-y-2 font-medium">
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-500">❌</span>
                                    <span className="line-through text-slate-600">Enough big</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-emerald-400">✅</span>
                                    <span className="text-white">Big <strong className="text-cyan-400">enough</strong></span>
                                </div>
                            </div>
                        </div>

                        {/* Boîte Nom */}
                        <div className="flex-1 bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-xl border-t-8 border-amber-500">
                            <div className="flex justify-between items-start mb-4">
                                <h4 className="text-amber-400 font-bold text-lg">Avec NOM</h4>
                                <span className="text-xs bg-amber-900/50 text-amber-300 px-2 py-1 rounded">PRÉ-POSITION</span>
                            </div>
                            <p className="text-slate-300 text-sm mb-4">Enough se place <strong>AVANT</strong> (comme "assez de").</p>

                            <div className="space-y-2 font-medium">
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-500">❌</span>
                                    <span className="line-through text-slate-600">Money enough</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-emerald-400">✅</span>
                                    <span className="text-white"><strong className="text-amber-400">Enough</strong> money</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Quiz · Dire ce qui suffit",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « The ticket is too expensive for me. » ?",
                        options: ["Le temps disponible permet le trajet.", "Le prix dépasse la limite de la personne.", "Le billet est disponible gratuitement."],
                        correctAnswer: 1,
                        explanation: "Enough précède un nom et suit un adjectif ou un adverbe. Too quickly porte sur la manière. Too many bags et too much luggage distinguent ce qui se compte et l’ensemble des bagages.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "Tu veux savoir si la pièce est assez chaude pour le bébé. Is your room ___ for the baby?",
                        options: ["enough warm", "warm enough", "too warm"],
                        correctAnswer: 1,
                        explanation: "Warm est un adjectif. Enough se place APRÈS les adjectifs.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "Tous les invités pourront manger. We have ___ for the party. Choisis l’ordre courant qui exprime une quantité suffisante.",
                        options: ["food enough", "enough food", "no food"],
                        correctAnswer: 1,
                        explanation: "Food est un nom. Enough se place AVANT les noms.",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "It is too cold ___ outside.",
                        options: ["for going", "to go", "going"],
                        correctAnswer: 1,
                        explanation: "Structure : Too + Adj + TO + Verbe.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Le guide parlait trop vite pour être compris. Quelle phrase exprime la limite rencontrée ?",
                        options: ["The guide spoke too quickly for us to follow.", "The guide spoke very clearly.", "We had enough time for questions."],
                        correctAnswer: 0,
                        explanation: "Too porte sur l’adverbe quickly. La suite indique la conséquence.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "Le bus est bondé et plusieurs personnes doivent attendre le suivant. There are ___ people on this bus.",
                        options: ["too much", "too many", "too little"],
                        correctAnswer: 1,
                        explanation: "People est un pluriel dénombrable = Too many.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "I don't have ___ money to buy this car.",
                        options: ["enough", "too", "plenty"],
                        correctAnswer: 0,
                        explanation: "Manque de quantité suffisante (Not enough).",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Le problème dépasse ce que nous pouvons régler. This is ___ trouble for one person to handle!",
                        options: ["too much", "too many", "far less"],
                        correctAnswer: 0,
                        explanation: "Trouble (les ennuis/le problème) est indénombrable = Too much.",
                      },
                      {
                        id: 9,
                        reviewSection: 3,
                        question: "Demande si la force de ton ami suffit pour soulever la caisse. Are you ___ to lift this box?",
                        options: ["strong enough", "enough strong", "too strong"],
                        correctAnswer: 0,
                        explanation: "Strong (Adj) + Enough.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Le spectacle finit à 20 h. Il faut quinze minutes pour aller à l’arrêt et le bus part à 21 h. Que peux-tu dire du temps disponible ?",
                        options: ["There’s enough time to catch the bus.", "The ticket is too expensive for me.", "I’ll catch a different bus next week."],
                        correctAnswer: 0,
                        explanation: "There’s enough time to catch the bus signifie que le temps suffit. Il y a une heure disponible pour quinze minutes de trajet.",
                      },
                    ]}
                />
            )
        }
    ]
};
