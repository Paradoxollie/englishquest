import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course33: LessonContent = {
    courseNumber: 33,
    title: "La Voix Passive (1) : Is done / Was done",
    objective: "Choisir le point de départ d’une légende et préciser qui a réalisé l’action si c’est utile.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Be indique le temps et s’accorde avec le sujet au passif. Le participe passé décrit l’action. By introduit l’agent quand il apporte une information utile."}
          examples={[
            { english: "The mural was painted by a local artist in 2024.", meaning: "La fresque occupe le début de la légende." },
            { english: "A local artist painted the mural in 2024.", meaning: "La légende commence par l’artiste." },
          ]}
        >
          {"Le musée publie deux légendes, l’une pour son catalogue des œuvres, l’autre pour le portrait de l’artiste. L’événement peint reste identique."}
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
                            <span className="text-white font-bold">Clean</span>
                            <span className="text-slate-500 text-sm">Nettoyer</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Build</span>
                            <span className="text-slate-500 text-sm">Construire (Built)</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Write</span>
                            <span className="text-slate-500 text-sm">Écrire (Written)</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Invent</span>
                            <span className="text-slate-500 text-sm">Inventer</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "1. Le Concept : Le Changement de Caméra",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        La voix passive, c'est comme au cinéma : on change l'angle de la caméra.
                        <br />Au lieu de filmer celui qui <strong>FAIT</strong> l'action, on filme celui qui la <strong>SUBIT</strong>.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-600">
                            <h4 className="text-slate-400 font-bold uppercase text-xs mb-2">VOIX ACTIVE (Classique)</h4>
                            <p className="text-white text-lg">"Somebody <strong className="text-emerald-400">cleans</strong> the office."</p>
                            <p className="text-xs text-slate-500 italic mt-1">(Quelqu'un nettoie le bureau.)</p>
                            <p className="text-xs text-slate-400 mt-2">➔ La caméra est sur "Quelqu'un".</p>
                        </div>

                        <div className="bg-slate-900 p-4 rounded-xl border-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                            <h4 className="text-indigo-400 font-bold uppercase text-xs mb-2">VOIX PASSIVE (Focus Objet)</h4>
                            <p className="text-white text-lg">"The office <strong className="text-indigo-400">is cleaned</strong>."</p>
                            <p className="text-xs text-slate-500 italic mt-1">(Le bureau est nettoyé.)</p>
                            <p className="text-xs text-indigo-300 mt-2">➔ La caméra est sur "Le Bureau". On se fiche de "Qui" nettoie.</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "2. La Machine à Fabriquer le Passif",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Pour fabriquer le passif, on a besoin de deux ingrédients obligatoires :
                        <br />1. Le verbe <strong>TO BE</strong> (Être)
                        <br />2. Le verbe principal au <strong>PARTICIPE PASSÉ</strong> (3e colonne).
                    </p>

                    <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-9xl text-white">BE</div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                            <div>
                                <h4 className="text-emerald-400 font-bold mb-3 border-b border-emerald-500/30 pb-2">AU PRÉSENT (C'est fait)</h4>
                                <div className="space-y-2 font-mono text-lg">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Objet Singulier</span>
                                        <span className="text-white">IS done</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Objets Pluriels</span>
                                        <span className="text-white">ARE done</span>
                                    </div>
                                </div>
                                <p className="mt-3 text-sm text-slate-300 italic">"The room <strong>is cleaned</strong> every day."</p>
                            </div>

                            <div>
                                <h4 className="text-blue-400 font-bold mb-3 border-b border-blue-500/30 pb-2">AU PASSÉ (C'était fait)</h4>
                                <div className="space-y-2 font-mono text-lg">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Objet Singulier</span>
                                        <span className="text-white">WAS done</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Objets Pluriels</span>
                                        <span className="text-white">WERE done</span>
                                    </div>
                                </div>
                                <p className="mt-3 text-sm text-slate-300 italic">"The room <strong>was cleaned</strong> yesterday."</p>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Quand est-il utile de nommer l’auteur ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "The mural was painted last summer.", meaning: "La légende date la fresque." },
                  { english: "The mural was painted by local artists.", meaning: "Cette autre légende donne le mérite aux artistes du quartier." },
                ]}
              >
                Au passif, by introduit la personne ou l’organisation qui fait l’action. Tu peux laisser cette précision de côté quand elle apporte peu à l’interlocuteur.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Choisir la voix passive",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « The mural was painted by a local artist in 2024. » ?",
                        options: ["La légende commence par l’artiste.", "La fresque occupe le début de la légende.", "L’artiste a acheté la fresque."],
                        correctAnswer: 1,
                        explanation: "Be indique le temps et s’accorde avec le sujet au passif. Le participe passé décrit l’action. By introduit l’agent quand il apporte une information utile.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "Décris la situation actuelle. English ___ spoken in many countries.",
                        options: ["is", "was"],
                        correctAnswer: 0,
                        explanation: "C'est une vérité générale (Présent). Donc IS spoken.",
                      },
                      {
                        id: 3,
                        reviewSection: 4,
                        question: "My car ___ stolen last night!",
                        options: ["was", "is", "will be"],
                        correctAnswer: 0,
                        explanation: "Last night (Hier soir) = Passé ➔ WAS stolen.",
                      },
                      {
                        id: 4,
                        reviewSection: 3,
                        question: "These windows ___ cleaned every Friday.",
                        options: ["are", "is", "has"],
                        correctAnswer: 0,
                        explanation: "Windows est pluriel ➔ ARE cleaned.",
                      },
                      {
                        id: 5,
                        reviewSection: 1,
                        question: "This book was written ___ J.K. Rowling.",
                        options: ["from", "by"],
                        correctAnswer: 1,
                        explanation: "Pour dire 'par' quelqu'un au passif ➔ BY.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "Butter is ___ from milk.",
                        options: ["make", "made", "making"],
                        correctAnswer: 1,
                        explanation: "Passif = TO BE + Participe Passé (3e colonne). Make ➔ Made.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "Where ___ you born?",
                        options: ["were", "are", "did"],
                        correctAnswer: 0,
                        explanation: "On naît dans le passé. Toujours 'I was born', 'Were you born'.",
                      },
                      {
                        id: 8,
                        reviewSection: 3,
                        question: "The letters ___ sent yesterday.",
                        options: ["was", "were", "will be"],
                        correctAnswer: 1,
                        explanation: "Letters (Pluriel) + Yesterday (Passé) ➔ WERE.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Pour une notice consacrée à une fresque, quelle légende met l’œuvre en tête et nomme l’artiste ?",
                        options: ["The mural was painted by Sara in 2024.", "Sara painted the mural in 2024.", "The mural attracted visitors in 2024."],
                        correctAnswer: 0,
                        explanation: "The mural was painted by Sara in 2024 commence par l’œuvre et attribue le travail à Sara. Sara painted the mural commence par l’artiste.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Le musée prépare le portrait de l’artiste qui a peint la fresque en 2024. Quelle légende prend cette personne comme point de départ ?",
                        options: ["A local artist painted the mural in 2024.", "The mural was painted by a local artist in 2024.", "The mural will be moved tomorrow."],
                        correctAnswer: 0,
                        explanation: "A local artist painted the mural commence par la personne qui effectue l’action. The mural was painted… conviendrait à une légende centrée sur l’œuvre.",
                      },
                    ]}
                />
            )
        }
    ]
};
