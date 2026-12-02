import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course47: LessonContent = {
    courseNumber: 47,
    title: "Connecteurs logiques avancés (Although, Despite...)",
    objective: "Reconnaître une objection puis maintenir ou adapter une proposition.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Dans la construction de base, observe ce qui suit le connecteur. On rencontre aussi des propositions réduites comme Although tired, she carried on. Though en fin de phrase est courant à l’oral."}
          examples={[
            { english: "Although the project was expensive, the council approved it. Despite the cost, it was approved.", meaning: "Although introduit ici une proposition complète. Despite est suivi d’un groupe nominal." },
            { english: "One group values speed, whereas the other values comfort. The plan was costly. However, it was approved.", meaning: "Whereas oppose deux points de vue. However rattache une seconde phrase à la précédente." },
          ]}
        >
          {"Le projet coûte cher. Le conseil l’accepte. Deux groupes, eux, n’ont pas la même priorité. Choisis quel type de contraste présenter."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Dire l'opposition sans casser la phrase",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Quand deux idées s'opposent, l'anglais ne choisit pas toujours la même structure. Le vrai point
                        à maîtriser ici, ce n'est pas seulement le sens : c'est la forme qui vient après le connecteur.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2 text-sm">
                        <div className="rounded-xl border border-cyan-500/50 bg-cyan-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-cyan-300">although / though / even though</h4>
                            <p className="text-white">+ clause complète</p>
                            <p className="mt-2 text-slate-300">
                                Although it was late, we kept working.
                            </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">despite / in spite of</h4>
                            <p className="text-white">+ nom / groupe nominal / -ing</p>
                            <p className="mt-2 text-slate-300">
                                Despite the rain, we kept working.
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "1. Clause complète ou groupe nominal",
            content: (
                <div className="space-y-6">
                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <div className="space-y-3 text-slate-200">
                            <p>
                                <strong className="text-cyan-400">Although</strong> she was tired, she finished the report.
                            </p>
                            <p>
                                <strong className="text-emerald-400">Despite</strong> her tiredness, she finished the report.
                            </p>
                            <p>
                                <strong className="text-emerald-400">In spite of</strong> being tired, she finished the report.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-amber-500/50 bg-amber-950/20 p-5">
                        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
                            Le point à mémoriser
                        </p>
                        <p className="text-slate-200">
                            Après <strong>although</strong>, il faut un sujet + verbe. Après <strong>despite</strong> ou{" "}
                            <strong>in spite of</strong>, il faut un nom, un pronom ou un verbe en <strong>-ing</strong>.
                        </p>
                    </div>
                </div>
            )
        },
        {
            title: "2. Transformations utiles",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        On doit souvent reformuler une phrase pour garder le même sens tout en changeant de connecteur.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border-l-4 border-cyan-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Version avec clause</h4>
                            <p className="text-slate-300">
                                Although he had no experience, he got the job.
                            </p>
                        </div>
                        <div className="rounded-xl border-l-4 border-emerald-500 bg-slate-800 p-4">
                            <h4 className="mb-2 font-bold text-white">Version avec groupe nominal</h4>
                            <p className="text-slate-300">
                                Despite having no experience, he got the job.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                        <ul className="space-y-3 text-slate-200">
                            <li>
                                <strong>despite the fact that</strong> / <strong>in spite of the fact that</strong> permettent aussi de garder une clause complète.
                            </li>
                            <li>
                                <strong>though</strong> peut apparaître en fin de phrase à l'oral : <em>Nice place. A bit noisy, though.</em>
                            </li>
                            <li>
                                <strong>even though</strong> marque souvent un contraste plus fort que <strong>although</strong>.
                            </li>
                        </ul>
                    </div>
                </div>
            )
        },
        {
            title: "3. Les fautes les plus courantes",
            content: (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-red-500/50 bg-red-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-red-300">Erreur</h4>
                            <p className="text-white line-through">Despite he was tired, he continued.</p>
                            <p className="mt-2 text-sm text-slate-300">
                                Après despite, on ne met pas directement une clause complète.
                            </p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/20 p-5">
                            <h4 className="mb-3 font-bold uppercase text-emerald-300">Correct</h4>
                            <p className="text-white">Although he was tired, he continued.</p>
                            <p className="text-white mt-2">Despite being tired, he continued.</p>
                        </div>
                    </div>

                    <p className="text-slate-300">
                        Le réflexe utile : si tu vois un sujet et un verbe conjugué après le connecteur, pense à{" "}
                        <strong>although</strong>. Si tu vois un nom ou un verbe en <strong>-ing</strong>, pense à{" "}
                        <strong>despite</strong> ou <strong>in spite of</strong>.
                    </p>
                </div>
            )
        },
        {
            title: "Quiz · Exprimer une opposition",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « Although the project was expensive, the council approved it. Despite the cost, it was approved. » ?",
                        options: ["Whereas oppose deux points de vue. However rattache une seconde phrase à la précédente.", "Although introduit ici une proposition complète. Despite est suivi d’un groupe nominal.", "Le projet a été rejeté à cause du prix."],
                        correctAnswer: 1,
                        explanation: "Dans la construction de base, observe ce qui suit le connecteur. On rencontre aussi des propositions réduites comme Although tired, she carried on. Though en fin de phrase est courant à l’oral.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "___ the rain, we went out.",
                        options: ["Although", "Despite", "Even though"],
                        correctAnswer: 1,
                        explanation: "Après despite, on met un nom ou groupe nominal : the rain.",
                      },
                      {
                        id: 3,
                        reviewSection: 2,
                        question: "In spite of ___ tired, she finished the task.",
                        options: ["being", "was", "were"],
                        correctAnswer: 0,
                        explanation: "Après in spite of, on utilise ici le -ing.",
                      },
                      {
                        id: 4,
                        reviewSection: 4,
                        question: "Choose the correct sentence.",
                        options: ["Despite he had no money, he travelled a lot.", "Although he had no money, he travelled a lot."],
                        correctAnswer: 1,
                        explanation: "Despite ne peut pas être suivi directement d'une clause complète.",
                      },
                      {
                        id: 5,
                        reviewSection: 2,
                        question: "Complète avant le groupe nominal. ___ the lack of time, we finished the job.",
                        options: ["Although", "Despite", "Even though"],
                        correctAnswer: 1,
                        explanation: "The lack of time est un groupe nominal. Despite convient dans cette construction.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "« Even though the path was flooded, we got home. » Quel effet produit even though ?",
                        options: ["Le retour est surprenant vu l’état du chemin.", "Le chemin inondé explique la rapidité du retour.", "La phrase donne une condition pour rentrer demain."],
                        correctAnswer: 0,
                        explanation: "Even though souligne le contraste entre la difficulté et le résultat.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "___ the fact that he apologized, she stayed upset.",
                        options: ["Despite", "Although", "Even though"],
                        correctAnswer: 0,
                        explanation: "Despite the fact that permet d'introduire une clause.",
                      },
                      {
                        id: 8,
                        reviewSection: 3,
                        question: "Nice idea. A bit risky, ___.",
                        options: ["despite", "though", "in spite"],
                        correctAnswer: 1,
                        explanation: "Though peut se placer en fin de phrase dans un style courant.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Deux équipes n’ont pas la même priorité. Quelle phrase compare explicitement leurs points de vue ?",
                        options: ["One team values speed, whereas the other values comfort.", "Both teams value speed and comfort equally.", "The teams met when the doors opened."],
                        correctAnswer: 0,
                        explanation: "Whereas oppose ici deux propositions, chacune avec son sujet et son verbe.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Rédige deux observations pour un compte rendu. La première compare ce que privilégient deux groupes. La seconde indique que le projet a été adopté malgré son prix. Quel passage transmet les deux ?",
                        options: ["One group values speed, whereas the other values comfort. The plan was costly. However, it was approved.", "Although the project was expensive, the council approved it. Despite the cost, it was approved.", "Both groups prefer speed."],
                        correctAnswer: 0,
                        explanation: "Whereas oppose vitesse et confort, les priorités des groupes. However introduit ensuite la décision surprenante compte tenu du prix. La réponse portant seulement sur le coût omet les groupes.",
                      },
                    ]}
                />
            )
        }
    ]
};
