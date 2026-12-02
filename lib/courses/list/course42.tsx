import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course42: LessonContent = {
    courseNumber: 42,
    title: "Les Souhaits et Regrets (I wish...)",
    objective: "Distinguer un souhait pour le présent, un regret passé et le désir de voir changer une habitude.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Wish + forme passée envisage un présent différent. Wish + had + participe passé revient sur un événement antérieur. I wish the phone would stop ringing exprime ici l’agacement."}
          examples={[
            { english: "I wish I spoke Italian.", meaning: "Le souhait porte sur une compétence actuelle." },
            { english: "I wish I’d saved the hotel number yesterday.", meaning: "Had saved revient sur une action passée impossible à refaire à cet instant." },
          ]}
        >
          {"Sam ne parle pas italien et regrette aussi de ne pas avoir enregistré le numéro de l’hôtel hier. Les deux souhaits portent sur deux moments distincts."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Le système de I wish",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        <strong>I wish</strong> ne sert pas à parler d'un futur probable. Il sert surtout à exprimer
                        un manque, un regret ou une irritation.
                    </p>

                    <div className="grid gap-4 md:grid-cols-3 text-sm">
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Regret sur le présent</h4>
                            <p className="text-slate-300">I wish I knew the answer.</p>
                            <p className="mt-2 text-xs italic text-slate-500">
                                Je ne connais pas la réponse maintenant.
                            </p>
                        </div>
                        <div className="rounded-xl border-l-4 border-rose-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Regret sur le passé</h4>
                            <p className="text-slate-300">I wish I had studied harder.</p>
                            <p className="mt-2 text-xs italic text-slate-500">
                                Je regrette une action déjà terminée.
                            </p>
                        </div>
                        <div className="rounded-xl border-l-4 border-amber-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Agacement / changement voulu</h4>
                            <p className="text-slate-300">I wish you would stop shouting.</p>
                            <p className="mt-2 text-xs italic text-slate-500">
                                Je veux que la situation change.
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "1. Wish pour le présent ou le futur irréel",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Après <strong>wish</strong>, on utilise souvent une forme au <strong>past simple</strong> pour
                        parler d'une situation présente que l'on voudrait différente.
                    </p>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <div className="space-y-3 text-white">
                            <p>
                                I wish I <strong className="text-cyan-400">had</strong> more time.
                            </p>
                            <p>
                                I wish I <strong className="text-cyan-400">were</strong> taller.
                            </p>
                            <p>
                                I wish we <strong className="text-cyan-400">lived</strong> closer to the station.
                            </p>
                        </div>
                        <p className="mt-4 text-sm text-slate-400">
                            Ici, le passé n'indique pas le passé chronologique. Il marque surtout la distance avec la réalité.
                        </p>
                    </div>

                    <div className="rounded-xl border border-amber-500/50 bg-amber-950/20 p-5">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
                            Point fin
                        </p>
                        <p className="text-slate-200">
                            Avec <strong>be</strong>, on rencontre souvent <strong>I wish I were</strong>, surtout dans
                            un registre soigné. <strong>I wish I was</strong> existe aussi dans l'usage courant.
                        </p>
                    </div>
                </div>
            )
        },
        {
            title: "2. Wish pour le regret sur le passé",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Quand on regrette une action déjà terminée, on utilise <strong>wish + past perfect</strong>.
                    </p>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <div className="space-y-3 text-white">
                            <p>
                                I wish I <strong className="text-rose-400">had known</strong> about the meeting.
                            </p>
                            <p>
                                She wishes she <strong className="text-rose-400">hadn't said</strong> that.
                            </p>
                            <p>
                                We wish we <strong className="text-rose-400">had booked</strong> earlier.
                            </p>
                        </div>
                        <p className="mt-4 text-sm text-slate-400">
                            C'est la structure jumelle du third conditional, mais ici on insiste sur le ressenti du locuteur.
                        </p>
                    </div>

                    <div className="rounded-xl border border-cyan-500/50 bg-cyan-950/20 p-5">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                            Raccourci utile
                        </p>
                        <p className="text-slate-200">
                            <strong>If only</strong> fonctionne presque comme <strong>I wish</strong>, mais avec plus
                            d'intensité : <em>If only I had listened to you.</em>
                        </p>
                    </div>
                </div>
            )
        },
        {
            title: "Wish, hope et la volonté",
            content: (
              <LessonExamples
                examples={[
                  { english: "I hope I pass my exam tomorrow.", meaning: "J’espère réussir mon examen demain." },
                  { english: "I wish you would turn the music down.", meaning: "J’aimerais que tu baisses la musique." },
                  { english: "I wish to speak to the manager.", meaning: "Je souhaite parler au responsable. La formule est soutenue." },
                ]}
                note={"I wish to pass my exam tomorrow est grammatical comme expression de volonté. Pour exprimer l’espoir de réussir, I hope I pass est plus naturel."}
              >
                Pour un résultat futur espéré, emploie hope. Wish + would demande souvent un changement de comportement. Dans un registre soutenu, wish to peut exprimer une volonté.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Exprimer un souhait ou un regret",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « I wish I spoke Italian. » ?",
                        options: ["Had saved revient sur une action passée impossible à refaire à cet instant.", "Le souhait porte sur une compétence actuelle.", "Le locuteur regrette une inscription future déjà confirmée."],
                        correctAnswer: 1,
                        explanation: "Wish + forme passée envisage un présent différent. Wish + had + participe passé revient sur un événement antérieur. I wish the phone would stop ringing exprime ici l’agacement.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "She wishes she ___ so rude yesterday.",
                        options: ["hadn't been", "weren't", "will be"],
                        correctAnswer: 0,
                        explanation: "Regret sur le passé : wish + past perfect.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "I wish you ___ making that noise.",
                        options: ["stopped yesterday", "would stop"],
                        correctAnswer: 1,
                        explanation: "Wish + would exprime l'agacement et le désir de changement.",
                      },
                      {
                        id: 4,
                        reviewSection: 4,
                        question: "Choisis la phrase correcte pour demain.",
                        options: ["I hope the train is on time tomorrow.", "I wish the train is on time tomorrow."],
                        correctAnswer: 0,
                        explanation: "Pour un souhait réaliste dans le futur, on utilise hope.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Hier Jo a oublié de réserver. Aujourd’hui tous les sièges sont pris. Quel regret porte sur hier ?",
                        options: ["I wish I lived nearer the station.", "I wish I had booked yesterday.", "I wish they would add another coach."],
                        correctAnswer: 1,
                        explanation: "Had booked imagine une réservation passée différente.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "L’e-mail est parti. Tu regrettes de l’avoir envoyé sans le relire. I wish I ___ it before sending it.",
                        options: ["read", "had read"],
                        correctAnswer: 1,
                        explanation: "Action passée regrettée : had read.",
                      },
                      {
                        id: 7,
                        reviewSection: 0,
                        question: "Tu habites loin de la mer et souhaites habiter près de la plage maintenant. Quel souhait correspond ?",
                        options: ["I wish I had visited the beach yesterday.", "I wish I lived near the beach.", "I wish the shop would open earlier."],
                        correctAnswer: 1,
                        explanation: "Lived exprime ici un souhait sur la situation actuelle.",
                      },
                      {
                        id: 8,
                        reviewSection: 1,
                        question: "I wish it ___ raining so we could go out now.",
                        options: ["would stop", "stops", "has stopped"],
                        correctAnswer: 0,
                        explanation: "Wish + would convient bien pour une situation irritante qui continue.",
                      },
                      {
                        id: 9,
                        reviewSection: 1,
                        question: "Le vase est déjà cassé. Quel regret exprime la personne qui l’a laissé tomber ?",
                        options: ["If only I had been more careful!", "I hope it will arrive tomorrow.", "I wish to order another one."],
                        correctAnswer: 0,
                        explanation: "Had been exprime un regret à propos du passé.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Hier, tu as oublié d’enregistrer le numéro de l’hôtel. Aujourd’hui, tu en as besoin. Comment exprimes-tu ton regret d’hier ?",
                        options: ["I wish I’d saved the hotel number yesterday.", "I wish I spoke Italian.", "I hope the hotel will call tomorrow."],
                        correctAnswer: 0,
                        explanation: "I wish I’d saved the hotel number yesterday imagine l’inverse d’une action passée. I wish I spoke Italian porterait sur une situation actuelle.",
                      },
                    ]}
                />
            )
        }
    ]
};
