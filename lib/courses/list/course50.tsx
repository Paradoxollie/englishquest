import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course50: LessonContent = {
    courseNumber: 50,
    title: "Phrasal Verbs (Les essentiels)",
    objective: "Réorganiser un trajet après une panne en indiquant ce que le groupe fera ensuite.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Décris l’incident, puis donne au destinataire une action réalisable. Vérifie les particules et la place des pronoms dans pick us up et drop us off."}
          examples={[
            { english: "Our minibus broke down, so we got off near the station.", meaning: "Le message situe la panne et le lieu où le groupe descend." },
            { english: "Can you pick us up there? We’ll find out when the next train leaves.", meaning: "Le groupe demande un transport et cherche une information." },
          ]}
        >
          {"Le minibus de la sortie tombe en panne. Les accompagnateurs doivent prendre les élèves en charge à la gare et organiser la suite."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Apprendre les essentiels par blocs",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Le but ici n'est pas de mémoriser une liste infinie. Il faut d'abord verrouiller un noyau
                        fréquent, très utile à l'oral comme à l'écrit courant.
                    </p>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <p className="text-slate-200">
                            Méthode conseillée : apprendre chaque phrasal verb avec
                            <strong> un sens central</strong>, <strong>une phrase type</strong> et{" "}
                            <strong>un contraste utile</strong>.
                        </p>
                    </div>
                </div>
            )
        },
        {
            title: "1. Les indispensables du quotidien",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Actions simples</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li><strong>get up</strong> = se lever</li>
                                <li><strong>put on</strong> = enfiler</li>
                                <li><strong>take off</strong> = enlever</li>
                                <li><strong>turn on / off</strong> = allumer / éteindre</li>
                            </ul>
                        </div>
                        <div className="rounded-xl border-l-4 border-emerald-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Objets et déplacements</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li><strong>pick up</strong> = ramasser / récupérer</li>
                                <li><strong>drop off</strong> = déposer</li>
                                <li><strong>run out of</strong> = ne plus avoir</li>
                                <li><strong>go back</strong> = retourner</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "2. Travail, études, interaction",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Communication et information</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li><strong>find out</strong> = découvrir</li>
                                <li><strong>check out</strong> = vérifier / jeter un œil</li>
                                <li><strong>fill in</strong> = remplir un document</li>
                                <li><strong>look into</strong> = examiner</li>
                            </ul>
                        </div>
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Action et progression</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li><strong>deal with</strong> = gérer</li>
                                <li><strong>set up</strong> = installer / mettre en place</li>
                                <li><strong>carry on</strong> = continuer</li>
                                <li><strong>work out</strong> = trouver une solution / bien se passer</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Le trajet de Maya et Sam",
            content: (
              <LessonExamples
                examples={[
                  { english: "Can you pick me up at the station?", meaning: "Maya demande qu’on vienne la chercher." },
                  { english: "Could you drop me off at the theatre?", meaning: "Elle indique ensuite où elle veut descendre." },
                  { english: "We’ve run out of petrol. Let’s find a station.", meaning: "Un imprévu change le trajet." },
                ]}
                note={"Pour raconter ta propre version, change le point de départ, la destination et ce qui vient à manquer."}
              >
                Le téléphone de Maya vibre. Lis les trois messages dans l’ordre et imagine ce que Sam doit faire.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Placer le complément d’un verbe à particule",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « Our minibus broke down, so we got off near the station. » ?",
                        options: ["Le message situe la panne et le lieu où le groupe descend.", "Le groupe demande un transport et cherche une information.", "Le groupe a déjà vérifié l’horaire du prochain train."],
                        correctAnswer: 0,
                        explanation: "Décris l’incident, puis donne au destinataire une action réalisable. Vérifie les particules et la place des pronoms dans pick us up et drop us off.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "If you have no milk left, you have ...",
                        options: ["run into milk", "run out of milk"],
                        correctAnswer: 1,
                        explanation: "Run out of = ne plus avoir.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "Le recruteur te demande d’inscrire tes coordonnées dans les cases. Please ___ this form before the interview.",
                        options: ["fill in", "find out", "look after"],
                        correctAnswer: 0,
                        explanation: "Fill in = remplir un formulaire.",
                      },
                      {
                        id: 4,
                        reviewSection: 3,
                        question: "We need to ___ this complaint quickly.",
                        options: ["drop off", "deal with", "put on"],
                        correctAnswer: 1,
                        explanation: "Deal with = gérer un problème ou une situation.",
                      },
                      {
                        id: 5,
                        reviewSection: 3,
                        question: "I need to ___ why the server failed.",
                        options: ["find out", "put on", "drop off"],
                        correctAnswer: 0,
                        explanation: "Find out = découvrir une information.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "The meeting will continue, so please ___.",
                        options: ["take off", "carry on", "break down"],
                        correctAnswer: 1,
                        explanation: "Carry on = continuer.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "Which one means 'installer / mettre en place'?",
                        options: ["set up", "go back", "put away"],
                        correctAnswer: 0,
                        explanation: "Set up est fréquent pour du matériel, un système ou un événement.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Le minibus tombe en panne à la gare. Quelle demande transmet un vrai plan de secours ?",
                        options: ["Could you pick us up outside the station?", "Could you put on the station?", "Could you give up outside the station?"],
                        correctAnswer: 0,
                        explanation: "Pick us up indique l’action. Outside the station fournit le lieu.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Le minibus est en panne. À la gare, tu dois demander à un parent de venir vous chercher et annoncer que vous allez vérifier le prochain départ. Quel message remplit les deux objectifs ?",
                        options: ["Can you pick us up there? We’ll find out when the next train leaves.", "Our minibus broke down, so we got off near the station.", "We took the minibus home last night."],
                        correctAnswer: 0,
                        explanation: "Pick us up demande de venir chercher le groupe. Find out annonce la recherche d’un renseignement. Broke down et got off raconteraient seulement l’incident.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Après une annulation, quel message contient à la fois un lieu de rendez-vous et un détail à vérifier ?",
                        options: ["Meet me at the station. I’ll find out when the next train leaves.", "The bus is blue. I like its colour.", "I took the bus yesterday and got off at home."],
                        correctAnswer: 0,
                        explanation: "Le destinataire sait où se rendre et quelle information reste à obtenir.",
                      },
                    ]}
                />
            )
        }
    ]
};
