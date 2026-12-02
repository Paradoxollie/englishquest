import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course44: LessonContent = {
    courseNumber: 44,
    title: "Le Passé du Passé (Past Perfect)",
    objective: "Reconstituer l’ordre de deux événements et expliquer ce qui était déjà arrivé.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Choisis d’abord le repère passé, puis l’événement déjà accompli à ce moment. After et before peuvent suffire à rendre l’ordre clair, même avec deux prétérits."}
          examples={[
            { english: "When I arrived, they left.", meaning: "Leur départ est raconté à ton arrivée." },
            { english: "When I arrived, they had left.", meaning: "Leur départ précède ton arrivée. Tu les as manqués." },
          ]}
        >
          {"Tu ouvres la porte à huit heures. Dans un récit, tu croises tes amis qui partent. Dans l’autre, la salle est déjà vide."}
        </LessonExamples>
      ),
    },
        {
            title: "Es-tu arrivé à temps ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "When I arrived, they left.", meaning: "1. J’arrive. 2. Ils partent. Les actions se suivent." },
                  { english: "When I arrived, they had left.", meaning: "1. Ils partent. 2. J’arrive. À mon arrivée, ils sont déjà partis." },
                ]}
                note={"Had + participe passé situe ici le départ avant un autre moment passé."}
              >
                Sam ouvre la porte et se demande s’il a croisé ses amis. Une petite différence de temps change l’ordre des événements.
              </LessonExamples>
            )
        },
        {
            title: "1. Une action avant une autre action passée",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        C'est l'usage central : on combine souvent <strong>past perfect</strong> avec{" "}
                        <strong>past simple</strong> pour marquer l'ordre des événements.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div className="rounded-xl border-l-4 border-purple-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Événement ancien</h4>
                            <p className="text-slate-300">
                                She <strong>had left</strong> before I called.
                            </p>
                        </div>
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Repère passé</h4>
                            <p className="text-slate-300">
                                I <strong>called</strong> at 8 p.m.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <ul className="space-y-3 text-slate-200">
                            <li>By the time we got to the station, the train had left.</li>
                            <li>They were tired because they had worked all night.</li>
                            <li>I couldn't get in because I had forgotten my keys.</li>
                        </ul>
                    </div>
                </div>
            )
        },
        {
            title: "2. Marqueurs utiles et emplois fréquents",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-3 text-sm">
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">already / just / never</h4>
                            <p className="text-slate-300">She had already eaten.</p>
                        </div>
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">before / after / by the time</h4>
                            <p className="text-slate-300">After he had finished, he went home.</p>
                        </div>
                        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Cause dans le passé</h4>
                            <p className="text-slate-300">She was upset because she had lost her wallet.</p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-amber-500/50 bg-amber-950/20 p-5">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
                            Autre emploi important
                        </p>
                        <p className="text-slate-200">
                            On retrouve aussi souvent le past perfect dans le <strong>reported speech</strong> quand
                            on raconte après coup ce que quelqu'un a dit ou ce qui était déjà vrai avant un moment passé.
                        </p>
                    </div>
                </div>
            )
        },
        {
            title: "3. Les erreurs classiques",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-red-500/50 bg-red-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-red-300">Sur-utilisation</h4>
                            <p className="text-slate-200">
                                On n'a pas besoin du past perfect à chaque fois que deux actions sont au passé. Il sert
                                seulement quand on veut <strong>clarifier l'antériorité</strong>.
                            </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">Bonne logique</h4>
                            <p className="text-slate-200">
                                Utilise le past perfect pour l'action plus ancienne, puis le past simple pour le repère.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                            Compare
                        </p>
                        <div className="space-y-3 text-slate-200">
                            <p>
                                <strong>When I arrived, they left.</strong> : ils sont partis à mon arrivée (une action suit l'autre).
                            </p>
                            <p>
                                <strong>When I arrived, they had left.</strong> : ils étaient déjà partis.
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
    {
      title: "Retrouver les deux moments d’un témoignage",
      content: (
        <div className="eq-lesson-examples">
          <p>Écris séparément ce qui s’est produit en premier et le moment depuis lequel le témoin raconte. Garde cette chronologie lorsque tu changes l’ordre des phrases.</p>
          <p lang="en">18:10 — the guests left. 18:20 — Nina arrived.</p>
          <p>Nina s’exprime à 19 h. Commence son témoignage par By the time I arrived et fais comprendre si elle a rencontré les invités.</p>
          <details><summary>Comparer ma réponse</summary><p lang="en">By the time I arrived, the guests had already left.</p><p>Arrived donne le point de repère. Had left situe le départ avant ce repère. Nina les a manqués.</p></details>
          <details className="mt-3"><summary>Rappel d’un autre cours</summary><p>Reprends le cours 12. Cette fois, les invités mangeaient encore lorsque Nina est entrée. Que dit-elle ?</p><details><summary>Vérifier mon rappel</summary><p>When I arrived, the guests were still eating. Le repas était en cours au moment de son arrivée.</p></details></details>
        </div>
      ),
    },
        {
            title: "Quiz · Remettre deux événements dans l’ordre",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Nous sommes entrés pendant la deuxième chanson. When we arrived, the concert ___.",
                        options: ["had already started", "would start the next day", "has yet to start"],
                        correctAnswer: 0,
                        explanation: "Le début du concert précède notre arrivée.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "« When we got to the station, the train had left. » Qu’est-il arrivé en premier ?",
                        options: ["The train left.", "We reached the station.", "We boarded that train."],
                        correctAnswer: 0,
                        explanation: "Had left situe le départ avant l’arrivée à la gare.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "Quelle observation explique « When I arrived, they left. » ?",
                        options: ["Leur départ précède ton arrivée. Tu les as manqués.", "Leur départ est raconté à ton arrivée.", "Les convives étaient partis depuis longtemps quand le locuteur les a vus partir."],
                        correctAnswer: 1,
                        explanation: "Choisis d’abord le repère passé, puis l’événement déjà accompli à ce moment. After et before peuvent suffire à rendre l’ordre clair, même avec deux prétérits.",
                      },
                      {
                        id: 4,
                        reviewSection: 3,
                        question: "Choose the best option: After they ___ dinner, they went for a walk.",
                        options: ["had finished", "finish", "are finishing"],
                        correctAnswer: 0,
                        explanation: "L'action de finir le repas est antérieure à la promenade.",
                      },
                      {
                        id: 5,
                        reviewSection: 3,
                        question: "The shop ___ by the time we got there.",
                        options: ["closed now", "had closed"],
                        correctAnswer: 1,
                        explanation: "La fermeture était déjà accomplie à notre arrivée.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "Tu as vu les danseurs quitter la salle au moment où tu es entré. Quelle phrase garde cet ordre ?",
                        options: ["When I arrived, the dancers left.", "When I arrived, the dancers had already left.", "The dancers had left before I arrived."],
                        correctAnswer: 0,
                        explanation: "Le prétérit simple enchaîne ici l’arrivée puis le départ. Had already left situerait le départ auparavant.",
                      },
                      {
                        id: 7,
                        reviewSection: 4,
                        question: "Le past perfect sert surtout à montrer ...",
                        options: ["une habitude présente", "une antériorité dans le passé", "une échéance future"],
                        correctAnswer: 1,
                        explanation: "C'est le temps de l'action déjà accomplie avant un autre point passé.",
                      },
                      {
                        id: 8,
                        reviewSection: 1,
                        question: "By 2001, she ___ to five countries in Europe.",
                        options: ["was being", "had been"],
                        correctAnswer: 1,
                        explanation: "On fait le bilan des expériences accumulées jusqu'à un point du passé.",
                      },
                      {
                        id: 9,
                        reviewSection: 2,
                        question: "Quel récit emploie le past perfect pour situer l’oubli avant l’arrivée à la porte ?",
                        options: ["I forgot my keys and I couldn't get in.", "I couldn't get in because I had forgotten my keys."],
                        correctAnswer: 1,
                        explanation: "L’explication avec had forgotten indique explicitement l’antériorité. Les deux événements pourraient aussi se raconter au prétérit dans l’ordre.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Tu es arrivé à huit heures. Tes amis étaient partis dix minutes avant et tu ne les as pas croisés. Quel récit respecte cet ordre ?",
                        options: ["When I arrived, they had left.", "When I arrived, they left.", "They will leave after lunch tomorrow."],
                        correctAnswer: 0,
                        explanation: "When I arrived, they had left situe leur départ avant ton arrivée. When I arrived, they left les ferait partir au moment de ton arrivée.",
                      },
                    ]}
                />
            )
        }
    ]
};
