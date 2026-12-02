import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course34: LessonContent = {
    courseNumber: 34,
    title: "La Voix Passive (2) : Formes continues et parfaites",
    objective: "Annoncer si une intervention est prévue, en cours ou déjà terminée.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Au pluriel, are being repaired et have been repaired gardent la différence. Réfléchis à l’action possible pour le client avant de choisir."}
          examples={[
            { english: "Your bike is being repaired.", meaning: "La réparation est en cours au moment du premier message." },
            { english: "Your bike has been repaired. You can collect it.", meaning: "Le second message présente une réparation achevée avec un résultat actuel." },
          ]}
        >
          {"Le réparateur envoie un SMS à 10 h puis à midi. À 10 h le vélo est toujours sur l’établi. À midi le client peut le récupérer."}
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
                            <span className="text-white font-bold">Repair</span>
                            <span className="text-slate-500 text-sm">Réparer</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Paint</span>
                            <span className="text-slate-500 text-sm">Peindre</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Kick</span>
                            <span className="text-slate-500 text-sm">Frapper (pied)</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Bite</span>
                            <span className="text-slate-500 text-sm">Mordre (Bitten)</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "1. En train d'être fait (Being)",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Parfois, l'action est <strong>EN COURS</strong> au moment où on parle.
                        <br />Au passif, on ajoute l'ingrédient magique : <strong>BEING</strong>.
                    </p>

                    <div className="bg-slate-900 p-6 rounded-xl border border-blue-500/30">
                        <div className="flex items-center justify-center gap-4 mb-4">
                            <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                            <h4 className="text-blue-400 font-bold uppercase">ACTION EN COURS (NOW)</h4>
                        </div>

                        <div className="text-center">
                            <p className="text-2xl text-white font-bold mb-2">IS <span className="text-blue-400">BEING</span> DONE</p>
                            <p className="text-slate-400 italic">Exemple : The car is being repaired.</p>
                            <p className="text-xs text-slate-500 mt-1">(La voiture est en train d'être réparée.)</p>
                        </div>

                        <div className="mt-6 bg-slate-800/50 p-4 rounded-lg text-sm text-slate-300">
                            <strong>Différence clé :</strong>
                            <ul className="mt-2 space-y-2">
                                <li>• The room <strong className="text-white">is cleaned</strong> every day. (Habitude)</li>
                                <li>• The room <strong className="text-blue-400">is being cleaned</strong> right now. (Maintenant)</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "2. Ça a ÉTÉ fait (Been)",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Quand on veut dire que c'est fini, que c'est accompli, on utilise le <strong>Perfect</strong>.
                        <br />L'ingrédient magique change : on utilise <strong>BEEN</strong>.
                    </p>

                    <div className="bg-slate-900 p-6 rounded-xl border border-emerald-500/30">
                        <div className="flex items-center justify-center gap-4 mb-4">
                            <span className="text-2xl">✅</span>
                            <h4 className="text-emerald-400 font-bold uppercase">ACTION FINIE (RESULT)</h4>
                        </div>

                        <div className="text-center">
                            <p className="text-2xl text-white font-bold mb-2">HAS <span className="text-emerald-400">BEEN</span> DONE</p>
                            <p className="text-slate-400 italic">Exemple : The room has been painted.</p>
                            <p className="text-xs text-slate-500 mt-1">(La chambre a été peinte. Regarde, elle est bleue !)</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Deux messages du réparateur",
            content: (
              <LessonExamples
                examples={[
                  { english: "Your phone is being repaired.", meaning: "La réparation est en cours." },
                  { english: "Your phone has been repaired. It’s ready to collect.", meaning: "Le téléphone peut être récupéré." },
                  { english: "Your phones have been repaired.", meaning: "Avec le sujet pluriel phones, on emploie have." },
                ]}
              >
                Le premier message décrit le travail en cours. Le deuxième, envoyé plus tard, annonce que l’intervention a abouti.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Situer une action au passif",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "« Your bike is being repaired. » Que peut raisonnablement en déduire le client ?",
                        options: ["L’atelier est encore en train de le réparer.", "On lui confirme qu’il peut déjà le récupérer.", "Le vélo ne sera jamais réparé."],
                        correctAnswer: 0,
                        explanation: "Is being repaired présente l’opération en cours.",
                      },
                      {
                        id: 2,
                        reviewSection: 0,
                        question: "Quelle observation explique « Your bike is being repaired. » ?",
                        options: ["Le second message présente une réparation achevée avec un résultat actuel.", "La réparation est en cours au moment du premier message.", "Le client a réparé le vélo lui-même."],
                        correctAnswer: 1,
                        explanation: "Au pluriel, are being repaired et have been repaired gardent la différence. Réfléchis à l’action possible pour le client avant de choisir.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "My car ___ stolen yesterday.",
                        options: ["has been", "was", "will be"],
                        correctAnswer: 1,
                        explanation: "Yesterday ➔ Past Simple (WAS), pas Present Perfect.",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "Somebody is painting the door. (Passif ?)",
                        options: ["The door is being painted.", "The door is painted."],
                        correctAnswer: 0,
                        explanation: "Action en cours (is painting) ➔ is BEING painted.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Quel message permet d’annoncer qu’une réparation est terminée ?",
                        options: ["Your phone has been repaired. You can collect it.", "Your phone is being repaired now.", "Your phone will be inspected tomorrow."],
                        correctAnswer: 0,
                        explanation: "Has been repaired indique ici le résultat disponible.",
                      },
                      {
                        id: 6,
                        reviewSection: 2,
                        question: "Décris une pratique générale, sans référence à un match en cours. Football ___ played in many countries.",
                        options: ["is", "is being", "will be playing"],
                        correctAnswer: 0,
                        explanation: "C'est une vérité générale/habitude ➔ IS (Simple).",
                      },
                      {
                        id: 7,
                        reviewSection: 2,
                        question: "I can't use my office. It is ___ painted.",
                        options: ["being", "been"],
                        correctAnswer: 0,
                        explanation: "Je ne peux pas l'utiliser car l'action est en cours ➔ BEING.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "The shirt has been ___.",
                        options: ["wash", "washed", "washing"],
                        correctAnswer: 1,
                        explanation: "Toujours le Participe Passé (3e colonne) au passif.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "À midi, le réparateur vient de finir le travail. Quel SMS peut-il envoyer au client pour qu’il vienne récupérer son vélo ?",
                        options: ["Your bike is being repaired.", "Your bike has been repaired. You can collect it.", "The bike will be checked next month."],
                        correctAnswer: 1,
                        explanation: "Has been repaired indique une réparation terminée dont le résultat compte maintenant. Is being repaired signifierait que le travail continue.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Les places ont toutes été vendues. Quel message peut afficher le guichet ?",
                        options: ["All the tickets have been sold.", "All the tickets are being sold right now.", "Tickets will go on sale tomorrow."],
                        correctAnswer: 0,
                        explanation: "Have been sold présente le résultat.",
                      },
                    ]}
                />
            )
        }
    ]
};