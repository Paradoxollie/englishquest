import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course26: LessonContent = {
    courseNumber: 26,
    title: "Comparaison : Past Simple vs Present Perfect",
    objective: "Passer d’un bilan d’expérience à un récit situé à une date passée.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Today et this week peuvent recevoir plusieurs lectures. Demande si le locuteur fait le bilan ou raconte un événement particulier. En anglais américain le prétérit est aussi fréquent avec already et just."}
          examples={[
            { english: "I’ve interviewed two players this week.", meaning: "Maya compte les entretiens jusqu’à maintenant." },
            { english: "I interviewed the captain on Monday.", meaning: "Elle raconte maintenant un entretien situé dans le passé." },
          ]}
        >
          {"Au journal du club, Maya fait le bilan de la semaine encore en cours. Puis elle ajoute la date d’un entretien précis."}
        </LessonExamples>
      ),
    },
        {
            title: "Ce qui s’est passé aujourd’hui",
            content: (
              <LessonExamples
                examples={[
                  { english: "I saw Maya today.", meaning: "Tu racontes une rencontre qui a eu lieu." },
                  { english: "I’ve seen Maya twice today.", meaning: "Tu comptes les rencontres depuis le début de la journée." },
                ]}
              >
                Une même période peut servir à raconter un événement ou à faire le bilan jusqu’à maintenant.
              </LessonExamples>
            )
        },
        {
            title: "Un moment passé ou un bilan",
            content: (
              <LessonExamples
                examples={[
                  { english: "I lost my keys yesterday.", meaning: "Hier situe l’événement." },
                  { english: "I’ve lost my keys. Can you let me in?", meaning: "Le résultat compte au moment de parler." },
                ]}
              >
                Un moment passé fermé conduit normalement au prétérit. Avec le present perfect, la personne fait le lien avec le présent. Un lieu ou une simple durée ne suffit pas à décider.
              </LessonExamples>
            )
        },
        {
            title: "3. Analyse Comparative",
            content: (
                <div className="space-y-6">
                    <div className="bg-blue-900/20 p-5 rounded border border-blue-500/50">
                        <h4 className="text-blue-400 font-bold mb-4 uppercase text-sm">
                            Erreur Fréquente à Éviter
                        </h4>
                        <p className="text-slate-300 text-sm mb-4">
                            Il est incorrect de mélanger l'auxiliaire "Have" (présent) avec un marqueur de temps passé.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-black/40 p-3 rounded border border-red-500/30">
                                <p className="text-red-400 font-bold text-xs mb-1">INCORRECT</p>
                                <p className="text-slate-400 line-through">"I <strong className="text-red-500">have arrived</strong> yesterday."</p>
                                <p className="text-xs text-slate-500 mt-2">Conflit : Have (Présent) vs Yesterday (Passé).</p>
                            </div>
                            <div className="bg-black/40 p-3 rounded border border-emerald-500/30">
                                <p className="text-emerald-400 font-bold text-xs mb-1">CORRECT</p>
                                <p className="text-white">"I <strong className="text-emerald-400">arrived</strong> yesterday."</p>
                                <p className="text-xs text-slate-500 mt-2">Cohérence : Verbe passé + Date passée.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
    {
      title: "Relire une chronologie",
      content: (
        <div className="eq-lesson-examples">
          <p>Dans un premier passage, entoure les dates et les périodes. Dans un second, demande-toi si le locuteur fait le bilan à l’instant où il parle ou raconte un événement daté.</p>
          <p lang="en">It is Wednesday. We have played twice this week. We played on Monday and Tuesday.</p>
          <p>Tu écris le compte rendu du samedi suivant. La semaine de compétition s’est achevée vendredi. Reformule le bilan et ajoute la date du dernier match.</p>
          <details><summary>Comparer ma réponse</summary><p lang="en">We played twice that week. Our last match was on Tuesday.</p><p>That week présente une période révolue. Le dernier match est daté. Les deux phrases se construisent ici au prétérit.</p></details>
        </div>
      ),
    },
        {
            title: "Quiz · Situer un fait passé",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 2,
                        question: "I ___ to the cinema yesterday.",
                        options: ["have gone", "went", "am going"],
                        correctAnswer: 1,
                        explanation: "'Yesterday' place l'action dans une période révolue. Past Simple obligatoire.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "« I’ve met the director twice this week. » Quelle relance demande le jour de la première rencontre ?",
                        options: ["When did you first meet her?", "Have you ever met her?", "Do you usually meet on Fridays?"],
                        correctAnswer: 0,
                        explanation: "Le bilan a établi les rencontres. La relance en situe une.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "Quelle observation explique « I’ve interviewed two players this week. » ?",
                        options: ["Elle raconte maintenant un entretien situé dans le passé.", "Maya compte les entretiens jusqu’à maintenant.", "La semaine est terminée depuis deux ans."],
                        correctAnswer: 1,
                        explanation: "Today et this week peuvent recevoir plusieurs lectures. Demande si le locuteur fait le bilan ou raconte un événement particulier. En anglais américain le prétérit est aussi fréquent avec already et just.",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "When ___ you born?",
                        options: ["were", "have you been", "did"],
                        correctAnswer: 0,
                        explanation: "La naissance est un événement daté, terminé dans le passé. Past Simple.",
                      },
                      {
                        id: 5,
                        reviewSection: 2,
                        question: "She ___ here for 10 years now.",
                        options: ["lived", "has lived", "will move"],
                        correctAnswer: 1,
                        explanation: "For + now : elle habite toujours ici, la période n'est pas terminée. Present Perfect.",
                      },
                      {
                        id: 6,
                        reviewSection: 1,
                        question: "Shakespeare ___ many plays.",
                        options: ["has written", "wrote", "will write"],
                        correctAnswer: 1,
                        explanation: "Le sujet (Shakespeare) est décédé, sa période d'activité est terminée. Past Simple.",
                      },
                      {
                        id: 7,
                        reviewSection: 2,
                        question: "It is the first time I ___ a helicopter.",
                        options: ["flew", "have flown"],
                        correctAnswer: 1,
                        explanation: "Structure idiomatique de bilan 'It is the first time...' = Present Perfect.",
                      },
                      {
                        id: 8,
                        reviewSection: 2,
                        question: "Qui présente un bilan encore ouvert ?",
                        options: ["I’ve seen two films so far this week.", "I saw a film last Saturday.", "I went to the cinema at six yesterday."],
                        correctAnswer: 0,
                        explanation: "So far compte jusqu’au moment présent.",
                      },
                      {
                        id: 9,
                        reviewSection: 3,
                        question: "He ___ his leg last year.",
                        options: ["broke", "has broken", "will break"],
                        correctAnswer: 0,
                        explanation: "Marqueur temporel strict 'Last year'. Past Simple.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Le journal demande la date exacte d’un entretien déjà réalisé avec la capitaine. Tu l’as interviewée lundi. Quelle réponse peux-tu publier ?",
                        options: ["I interviewed the captain on Monday.", "I’ve interviewed two players this week.", "I might interview her tomorrow."],
                        correctAnswer: 0,
                        explanation: "I interviewed the captain on Monday précise la personne et la date. Le present perfect convient au bilan de la semaine quand l’occasion précise reste ouverte.",
                      },
                    ]}
                />
            )
        }
    ]
};