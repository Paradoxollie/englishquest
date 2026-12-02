import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course49: LessonContent = {
    courseNumber: 49,
    title: "Phrasal Verbs (Introduction)",
    objective: "Chercher la construction d’un phrasal verb et placer le complément quand c’est un pronom.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Dans un dictionnaire, compare turn something off et look after somebody. Relève un exemple complet avec le verbe et son complément avant de réutiliser l’expression."}
          examples={[
            { english: "Turn it off, please.", meaning: "Avec turn off, le pronom se place entre le verbe et la particule." },
            { english: "Look after him, please.", meaning: "Avec look after, le complément suit after." },
          ]}
        >
          {"Tu dois expliquer deux consignes au téléphone. La lumière a déjà été nommée. Le chat aussi. Remplace chacun par it ou him."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Qu'est-ce qu'un phrasal verb ?",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Un <strong>phrasal verb</strong> est souvent un verbe suivi d'une petite particule comme{" "}
                        <strong>up</strong>, <strong>out</strong>, <strong>on</strong>, <strong>off</strong>. Le sens
                        final peut être évident... ou complètement idiomatique.
                    </p>

                    <div className="grid gap-4 md:grid-cols-3 text-sm">
                        <div className="rounded-xl border-l-4 border-emerald-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Sens assez littéral</h4>
                            <p className="text-slate-300">sit down, come in</p>
                        </div>
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Sens plus abstrait</h4>
                            <p className="text-slate-300">give up, find out</p>
                        </div>
                        <div className="rounded-xl border-l-4 border-amber-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">À apprendre en bloc</h4>
                            <p className="text-slate-300">turn down an offer, carry on working</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "1. Sens littéral ou sens idiomatique",
            content: (
                <div className="space-y-6">
                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <div className="space-y-3 text-slate-200">
                            <p>
                                <strong>sit down</strong> = s'asseoir
                            </p>
                            <p>
                                <strong>turn off</strong> the light = éteindre
                            </p>
                            <p>
                                <strong>give up</strong> = abandonner
                            </p>
                            <p>
                                <strong>find out</strong> = découvrir
                            </p>
                        </div>
                    </div>

                    <p className="text-slate-300">
                        C'est pour cela qu'il faut mémoriser le groupe entier, pas seulement traduire la particule.
                        <strong> give up</strong> ne veut pas dire « donner vers le haut ».
                    </p>
                </div>
            )
        },
        {
            title: "2. Séparable ou inséparable ?",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Certains phrasal verbs peuvent séparer le verbe et la particule. D'autres non. Avec un{" "}
                        <strong>pronom</strong>, ce point devient crucial.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">Séparable</h4>
                            <p className="text-white">turn on the light / turn the light on</p>
                            <p className="text-white mt-2">turn it on</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Avec un pronom, la particule vient après le pronom.
                            </p>
                        </div>

                        <div className="rounded-xl border border-cyan-500/50 bg-cyan-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-cyan-300">Inséparable</h4>
                            <p className="text-white">look after the children</p>
                            <p className="text-white mt-2">look after them</p>
                            <p className="mt-2 text-sm text-slate-300">
                                On ne sépare pas : <span className="line-through">look them after</span>.
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "3. Première boîte à outils",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Au quotidien</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li>get up</li>
                                <li>put on</li>
                                <li>take off</li>
                                <li>pick up</li>
                            </ul>
                        </div>
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Interaction / information</h4>
                            <ul className="space-y-2 text-slate-300">
                                <li>find out</li>
                                <li>look for</li>
                                <li>look after</li>
                                <li>give up</li>
                            </ul>
                        </div>
                    </div>

                    <p className="text-slate-300">
                        La bonne méthode est de les apprendre en petits groupes, avec une phrase complète et un contexte clair.
                    </p>
                </div>
            )
        },
    {
      title: "Constituer une fiche de vocabulaire réutilisable",
      content: (
        <div className="eq-lesson-examples">
          <p>Copie un verbe avec son complément, puis remplace ce complément par un pronom. Cette deuxième ligne t’aide à retrouver la place des mots quand tu parles.</p>
          <p lang="en">Turn the radio down. Turn it down. / Look after the dog. Look after her.</p>
          <p>Une panne t’oblige à reporter une réunion. Construis une petite fiche pour put off avec the meeting, puis avec it.</p>
          <details><summary>Comparer ma réponse</summary><p lang="en">We put off the meeting. We put it off until Friday.</p><p>Pour ce sens de put off, le pronom se place entre put et off. Avec look after, il suit after. Enregistre une phrase entière dans ton carnet.</p></details>
        </div>
      ),
    },
        {
            title: "Quiz · Comprendre un verbe à particule",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « Turn it off, please. » ?",
                        options: ["Avec turn off, le pronom se place entre le verbe et la particule.", "Avec look after, le complément suit after.", "La personne demande d’avancer l’heure de la réunion."],
                        correctAnswer: 0,
                        explanation: "Dans un dictionnaire, compare turn something off et look after somebody. Relève un exemple complet avec le verbe et son complément avant de réutiliser l’expression.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "Which one means 'abandonner'?",
                        options: ["sit down", "give up", "set off"],
                        correctAnswer: 1,
                        explanation: "Give up est un phrasal verb idiomatique très fréquent.",
                      },
                      {
                        id: 3,
                        reviewSection: 3,
                        question: "Choose the correct order with a pronoun.",
                        options: ["turn it on", "turn on it"],
                        correctAnswer: 0,
                        explanation: "Avec un phrasal verb séparable et un pronom, le pronom va au milieu.",
                      },
                      {
                        id: 4,
                        reviewSection: 3,
                        question: "Which one is correct?",
                        options: ["look them after", "look after them"],
                        correctAnswer: 1,
                        explanation: "Look after est inséparable.",
                      },
                      {
                        id: 5,
                        reviewSection: 4,
                        question: "Find out means ...",
                        options: ["discover", "sit quietly", "hand back"],
                        correctAnswer: 0,
                        explanation: "Find out = découvrir, apprendre une information.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "À la réception, un client dit « Could you look after my bag? » Que demande-t-il ?",
                        options: ["De garder son sac.", "De chercher un sac qu’il a perdu.", "De lui donner le prix du sac."],
                        correctAnswer: 0,
                        explanation: "Look after signifie s’occuper de quelqu’un ou de quelque chose.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "Which phrasal verb is most likely separable?",
                        options: ["turn off", "look after", "run into"],
                        correctAnswer: 0,
                        explanation: "Turn off peut se séparer : turn the light off.",
                      },
                      {
                        id: 8,
                        reviewSection: 3,
                        question: "Which one means 's'occuper de'?",
                        options: ["pick up", "look after", "set off"],
                        correctAnswer: 1,
                        explanation: "Look after = prendre soin de / s'occuper de.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Ton voisin garde ton chat, Milo. Tu viens de nommer Milo et tu demandes à ton voisin de s’occuper de lui. Que dis-tu ?",
                        options: ["Look after him, please.", "Turn it off, please.", "I’ll look for my keys."],
                        correctAnswer: 0,
                        explanation: "Look after him signifie « occupe-toi de lui ». Avec look after, le pronom suit after. Turn it off donnerait une consigne pour un appareil ou une lumière.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Pour éteindre un téléphone déjà nommé, quelle paire garde la bonne place pour le nom puis le pronom ?",
                        options: ["turn off the phone / turn off it", "turn off the phone / turn it off", "turn the phone off / turn off it"],
                        correctAnswer: 1,
                        explanation: "Avec le nom, turn off the phone et turn the phone off conviennent. Avec it, utilise turn it off.",
                      },
                    ]}
                />
            )
        }
    ]
};
