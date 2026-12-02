import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course48: LessonContent = {
    courseNumber: 48,
    title: "Prépositions et Gérondif (Préposition + -ing)",
    objective: "Distinguer une ancienne habitude, un état familier et une adaptation en cours.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Dans When it comes to organising events, I enjoy planning, la préposition to est suivie de -ing. Compare avec I want to organise an event, où to introduit un infinitif."}
          examples={[
            { english: "I’m getting used to starting early.", meaning: "Le changement est en cours. To est une préposition avant starting." },
            { english: "I used to start late. Now I’m used to starting early.", meaning: "Une ancienne habitude est suivie d’une situation devenue familière." },
          ]}
        >
          {"Jo découvre le travail matinal. Elle s’y habitue peu à peu. Dans son ancien poste, elle commençait tard."}
        </LessonExamples>
      ),
    },
        {
            title: "0. La règle d'or",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Quand un verbe arrive juste après une <strong>préposition</strong>, il prend normalement la
                        forme en <strong>-ing</strong>.
                    </p>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
                        <p className="mb-4 text-center text-sm font-bold uppercase tracking-[0.18em] text-emerald-300">
                            Réflexe à automatiser
                        </p>
                        <p className="text-center font-mono text-xl text-white">
                            preposition + verb-ing
                        </p>
                        <div className="mt-5 space-y-2 text-center text-white">
                            <p>She is good at <strong className="text-emerald-400">solving</strong> problems.</p>
                            <p>Thank you for <strong className="text-emerald-400">coming</strong>.</p>
                            <p>He left without <strong className="text-emerald-400">saying</strong> goodbye.</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "1. Prépositions fréquentes et formes courantes",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div className="rounded-xl border-l-4 border-emerald-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Après une préposition classique</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li>before leaving</li>
                                <li>after reading the article</li>
                                <li>without asking</li>
                                <li>instead of complaining</li>
                            </ul>
                        </div>
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Après adjectif + préposition</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li>interested in learning</li>
                                <li>afraid of flying</li>
                                <li>good at speaking</li>
                                <li>tired of waiting</li>
                            </ul>
                        </div>
                    </div>

                    <p className="text-slate-300">
                        Le vrai danger n'est pas la préposition en elle-même, mais l'habitude de vouloir remettre un infinitif après.
                    </p>
                </div>
            )
        },
        {
            title: "2. Le piège du mot TO",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Parfois, <strong>to</strong> n'est pas le marqueur de l'infinitif. C'est simplement une{" "}
                        <strong>préposition</strong>. Dans ce cas, on garde la règle : <strong>to + -ing</strong>.
                    </p>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <div className="space-y-3 text-white">
                            <p>I am looking forward to <strong className="text-cyan-400">seeing</strong> you.</p>
                            <p>She is used to <strong className="text-cyan-400">working</strong> late.</p>
                            <p>He objected to <strong className="text-cyan-400">paying</strong> extra.</p>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-red-500/50 bg-red-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-red-300">Erreur</h4>
                            <p className="text-white line-through">I am looking forward to see you.</p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">Correct</h4>
                            <p className="text-white">I am looking forward to seeing you.</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "3. Used to + verb, ou be used to + -ing ?",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-amber-500/50 bg-amber-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-amber-300">used to + base verbale</h4>
                            <p className="text-white">I used to live in Lyon.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Ancienne habitude ou situation passée.
                            </p>
                        </div>
                        <div className="rounded-xl border border-cyan-500/50 bg-cyan-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-cyan-300">be used to + -ing / noun</h4>
                            <p className="text-white">I am used to living in a big city.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Être habitué à quelque chose.
                            </p>
                        </div>
                    </div>

                    <p className="text-slate-300">
                        Même forme écrite, logique différente. Dans le deuxième cas, <strong>to</strong> est une
                        préposition, donc la forme en <strong>-ing</strong> est normale.
                    </p>
                </div>
            )
        },
        {
            title: "Quiz · Parler d’une activité après une préposition",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « I’m getting used to starting early. » ?",
                        options: ["Le changement est en cours. To est une préposition avant starting.", "Une ancienne habitude est suivie d’une situation devenue familière.", "Jo promet de revenir à son ancien horaire."],
                        correctAnswer: 0,
                        explanation: "Dans When it comes to organising events, I enjoy planning, la préposition to est suivie de -ing. Compare avec I want to organise an event, où to introduit un infinitif.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "She is interested in ___ abroad.",
                        options: ["to work", "working", "worked"],
                        correctAnswer: 1,
                        explanation: "In est une préposition : working.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "I am looking forward to ___ you.",
                        options: ["seeing", "see", "saw"],
                        correctAnswer: 0,
                        explanation: "Ici, to est une préposition, pas un infinitif.",
                      },
                      {
                        id: 4,
                        reviewSection: 1,
                        question: "He left without ___ goodbye.",
                        options: ["to say", "saying", "said"],
                        correctAnswer: 1,
                        explanation: "Without + -ing.",
                      },
                      {
                        id: 5,
                        reviewSection: 4,
                        question: "They are used to ___ early.",
                        options: ["getting up", "get up", "got up"],
                        correctAnswer: 0,
                        explanation: "Be used to = être habitué à, donc to + -ing.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "« I’m getting used to starting early » présente…",
                        options: ["Une adaptation en cours.", "Une ancienne habitude abandonnée.", "Un souhait au sujet du lendemain."],
                        correctAnswer: 0,
                        explanation: "Getting used to met en avant l’évolution. Starting nomme l’activité.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "She insisted on ___ the bill herself.",
                        options: ["pay", "paying", "paid"],
                        correctAnswer: 1,
                        explanation: "On est une préposition : paying.",
                      },
                      {
                        id: 8,
                        reviewSection: 2,
                        question: "Before ___, lock the door.",
                        options: ["leaving", "leave"],
                        correctAnswer: 0,
                        explanation: "Before + -ing.",
                      },
                      {
                        id: 9,
                        reviewSection: 3,
                        question: "He objected to ___ more money.",
                        options: ["pay", "paying", "paid"],
                        correctAnswer: 1,
                        explanation: "Object to + -ing.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Dans ton ancien poste, tu commençais tard. Aujourd’hui les horaires matinaux te sont devenus familiers. Quelle réponse raconte ces deux étapes ?",
                        options: ["I used to start late. Now I’m used to starting early.", "I’m getting used to starting early.", "I’d like to start later tomorrow."],
                        correctAnswer: 0,
                        explanation: "I used to start late décrit l’ancienne habitude. Now I’m used to starting early présente les horaires matinaux comme familiers aujourd’hui.",
                      },
                    ]}
                />
            )
        }
    ]
};
