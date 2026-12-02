import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course46: LessonContent = {
    courseNumber: 46,
    title: "Faire faire quelque chose (Have something done)",
    objective: "Expliquer qui effectue une tâche, qui la commande et qui subit un incident.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Have + objet + participe passé ne garantit donc pas que le sujet ait demandé l’action. Cherche dans la situation s’il l’organise ou la subit."}
          examples={[
            { english: "I repaired my brakes. I had my wheels repaired.", meaning: "Dans le second cas, un autre a effectué le travail." },
            { english: "I had my saddle stolen.", meaning: "Cette construction peut aussi présenter un événement subi." },
          ]}
        >
          {"Le cycliste raconte trois choses. Il répare parfois lui-même ses freins, paie un mécanicien pour ses roues et découvre un jour le vol de sa selle."}
        </LessonExamples>
      ),
    },
        {
            title: "Au salon de coiffure",
            content: (
              <LessonExamples
                examples={[
                  { english: "I had my hair cut yesterday.", meaning: "Quelqu’un m’a coupé les cheveux." },
                  { english: "I cut my hair myself yesterday.", meaning: "J’ai tenu les ciseaux moi-même." },
                  { english: "I’m having my phone repaired today.", meaning: "Je confie la réparation de mon téléphone à quelqu’un." },
                ]}
              >
                Le coiffeur t’a coupé les cheveux. En anglais, tu peux mettre l’accent sur le service reçu avec have + objet + participe passé.
              </LessonExamples>
            )
        },
        {
            title: "1. Service, intervention, organisation",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        C'est la structure typique pour parler d'un service professionnel ou d'une tâche confiée à quelqu'un.
                    </p>

                    <div className="grid gap-4 md:grid-cols-3 text-sm">
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Service</h4>
                            <p className="text-slate-300">We had the kitchen painted.</p>
                        </div>
                        <div className="rounded-xl border-l-4 border-emerald-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Réparation</h4>
                            <p className="text-slate-300">She had her phone repaired.</p>
                        </div>
                        <div className="rounded-xl border-l-4 border-amber-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Organisation</h4>
                            <p className="text-slate-300">I need to have my eyes tested.</p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <p className="text-slate-200">
                            Le temps change normalement sur <strong>have</strong> :{" "}
                            <em>I am having the roof repaired.</em> / <em>We had the car serviced yesterday.</em>
                        </p>
                    </div>
                </div>
            )
        },
        {
            title: "2. Événement subi et contraste utile",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        La même structure peut aussi servir quand quelque chose nous arrive, souvent de façon négative.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-rose-500/50 bg-rose-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-rose-300">Événement subi</h4>
                            <p className="text-white">He had his wallet stolen.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Il ne l'a pas organisé : il a subi le vol.
                            </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">Action commandée</h4>
                            <p className="text-white">He had his suit cleaned.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Ici, il a demandé un service.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
                            Ne pas confondre
                        </p>
                        <ul className="space-y-3 text-slate-200">
                            <li>
                                <strong>have something done</strong> = l'accent est mis sur la chose
                            </li>
                            <li>
                                <strong>have someone do something</strong> = on dit directement qu'on a demandé à une personne d'agir
                            </li>
                        </ul>
                        <div className="mt-4 space-y-2 text-sm text-slate-300">
                            <p>I had the mechanic check the brakes.</p>
                            <p>I had the brakes checked.</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "3. Les erreurs les plus courantes",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-red-500/50 bg-red-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-red-300">Erreur</h4>
                            <p className="text-white line-through">I cut my hair yesterday.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Cette phrase veut dire que je l'ai fait moi-même.
                            </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">Si un coiffeur l'a fait</h4>
                            <p className="text-white">I had my hair cut yesterday.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                La structure montre bien l'intervention d'une autre personne.
                            </p>
                        </div>
                    </div>

                    <p className="text-slate-300">
                        Pense donc toujours à la question : <strong>qui a vraiment fait l'action ?</strong> Si ce n'est
                        pas le sujet, la structure causative est souvent la bonne.
                    </p>
                </div>
            )
        },
        {
            title: "Quiz · Dire ce qu’on fait faire",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « I repaired my brakes. I had my wheels repaired. » ?",
                        options: ["Dans le second cas, un autre a effectué le travail.", "Cette construction peut aussi présenter un événement subi.", "La réparation des roues était un simple projet pour l’année suivante."],
                        correctAnswer: 0,
                        explanation: "Have + objet + participe passé ne garantit donc pas que le sujet ait demandé l’action. Cherche dans la situation s’il l’organise ou la subit.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "She had her phone ___ last week.",
                        options: ["repair", "repaired", "repairs"],
                        correctAnswer: 1,
                        explanation: "La structure demande le past participle : repaired.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "He had his wallet ___ on the train.",
                        options: ["stolen", "steal", "steals"],
                        correctAnswer: 0,
                        explanation: "Stolen est le past participle. Ici, on parle d'un événement subi.",
                      },
                      {
                        id: 4,
                        reviewSection: 1,
                        question: "Le salon a fait la coupe. Quelle phrase met explicitement l’accent sur le service reçu ?",
                        options: ["I cut my own hair.", "I had my hair cut at the salon.", "I cut the stylist’s hair."],
                        correctAnswer: 1,
                        explanation: "Have my hair cut présente les cheveux comme l’objet du service.",
                      },
                      {
                        id: 5,
                        reviewSection: 3,
                        question: "We are having the kitchen ___.",
                        options: ["painted", "paint", "paints"],
                        correctAnswer: 0,
                        explanation: "Have something done = object + past participle.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "I had the mechanic ___ the brakes.",
                        options: ["checked", "check", "checks"],
                        correctAnswer: 1,
                        explanation: "Have someone do something prend la base verbale après la personne.",
                      },
                      {
                        id: 7,
                        reviewSection: 2,
                        question: "They had their passports ___ before the trip.",
                        options: ["renewed", "renew", "renews"],
                        correctAnswer: 0,
                        explanation: "On parle d'un service réalisé avant le voyage.",
                      },
                      {
                        id: 8,
                        reviewSection: 3,
                        question: "Une voyageuse dit « I had my passport stolen ». Que lui est-il arrivé ?",
                        options: ["Elle a été victime d’un vol.", "Elle a commandé un nouveau passeport.", "Elle a volé le passeport de quelqu’un."],
                        correctAnswer: 0,
                        explanation: "La structure peut aussi décrire un événement subi.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Au retour d’une balade, tu découvres que quelqu’un a volé ta selle. Quelle phrase présente ce qui t’est arrivé ?",
                        options: ["I had my saddle stolen.", "I repaired my brakes. I had my wheels repaired.", "I put a new cover on the saddle myself."],
                        correctAnswer: 0,
                        explanation: "I had my saddle stolen décrit un événement subi. Le contexte du vol donne ce sens à la construction have + objet + participe passé.",
                      },
                      {
                        id: 10,
                        reviewSection: 1,
                        question: "Compare « I repaired my bike » et « I had my bike repaired at the shop ». Quel message indique qu’un atelier s’en est chargé ?",
                        options: ["I repaired my bike myself.", "I had my bike repaired at the shop.", "I bought new tools to repair my bike."],
                        correctAnswer: 1,
                        explanation: "Dans I had my bike repaired, l’objet précède le participe. Le contexte de l’atelier indique un service.",
                      },
                    ]}
                />
            )
        }
    ]
};
