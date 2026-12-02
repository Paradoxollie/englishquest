import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course3: LessonContent = {
  courseNumber: 3,
  title: "La Routine et les Faits (Present Simple)",
  objective: "Décrire la routine d’une autre personne et vérifier son horaire en posant une question.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Une habitude se décrit au présent simple. L’adverbe sometimes peut ouvrir la phrase ou se placer devant le verbe principal."}
          examples={[
            { english: "Lee closes the club on Wednesdays.", meaning: "Le verbe porte le -s de la troisième personne." },
            { english: "Does Lee close the club on Wednesdays?", meaning: "Dans la question, does porte cette marque." },
          ]}
        >
          {"Le mercredi, Lee ferme le club. Aujourd’hui tu vérifies son horaire habituel auprès de sa sœur."}
        </LessonExamples>
      ),
    },
    {
      title: "Parler de sa journée",
      content: (
        <LessonExamples
          examples={[
            { english: "I walk to work.", meaning: "C’est mon trajet habituel." },
            { english: "The café opens at nine.", meaning: "C’est l’horaire du café." },
          ]}
        >
          Le présent simple décrit tes habitudes, des faits ou ce que tu penses. Un repère comme every Sunday aide à comprendre le rythme.
        </LessonExamples>
      ),
    },
    {
      title: "1. La Formule (Formation)",
      content: (
        <div className="space-y-6">
          <p className="text-slate-200 text-lg leading-relaxed text-balance">
            À l’affirmatif, utilise la base du verbe avec I, you, we et they. Avec he, she ou it, ajoute souvent -s. Le verbe be a ses propres formes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { type: "Affirmation (+)", formula: "I work", sub: "Simple et efficace", color: "emerald" },
              { type: "Négation (-)", formula: "I don't work", sub: "Besoin de l'assistant DO", color: "red" },
              { type: "Question (?)", formula: "Do I work?", sub: "L'assistant DO passe devant", color: "cyan" }
            ].map((item, idx) => (
              <div key={idx} className={`h-full bg-slate-800/60 border border-${item.color}-500/30 rounded-xl p-6 hover:border-${item.color}-500 transition-all duration-300 group shadow-lg flex flex-col items-center text-center`}>
                <div className={`text-${item.color}-400 text-xs font-bold uppercase tracking-widest mb-3 border-b border-${item.color}-500/30 pb-1 w-full`}>{item.type}</div>
                <div className="bg-slate-900/40 rounded-lg p-4 w-full flex-1 flex flex-col items-center justify-center gap-2">
                  <span className="text-white font-black text-xl md:text-2xl tracking-wide text-balance">{item.formula}</span>
                  <span className="text-slate-500 text-xs italic">{item.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "He, she et it",
      content: (
        <LessonExamples
          examples={[
            { english: "She watches the game. He tries again.", meaning: "Watch prend -es. Try devient tries." },
            { english: "Does she watch the game? He can swim.", meaning: "Après does ou can, le verbe garde sa forme de base." },
          ]}
        >
          À la forme affirmative, la plupart des verbes prennent -s à la troisième personne du singulier. Après does ou un modal, on garde la base du verbe.
        </LessonExamples>
      ),
    },
    {
      title: "Dire à quelle fréquence",
      content: (
        <LessonExamples
          examples={[
            { english: "She usually walks to work.", meaning: "Usually se place ici devant le verbe principal." },
            { english: "She is often early.", meaning: "Avec be, l’adverbe suit souvent le verbe." },
            { english: "Sometimes I walk to work.", meaning: "Sometimes peut aussi ouvrir la phrase." },
          ]}
        >
          Always, usually, often, sometimes, rarely et never permettent d’exprimer une fréquence. Leur sens dépend des habitudes que tu décris.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Parler des habitudes",
      content: (
        <Quiz
          title="Mission : La Vérité"
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Quelle observation explique « Lee closes the club on Wednesdays. » ?",
              options: ["Dans la question, does porte cette marque.", "Le verbe porte le -s de la troisième personne.", "Lee ferme exceptionnellement le club juste maintenant.", "Lee donne la date d’une fermeture exceptionnelle ce mercredi."],
              correctAnswer: 1,
              explanation: "Une habitude se décrit au présent simple. L’adverbe sometimes peut ouvrir la phrase ou se placer devant le verbe principal.",
            },
            {
              id: 2,
              reviewSection: 0,
              question: "Water ___ at 100 degrees.",
              options: ["boil", "boils", "is boiling", "boiling"],
              correctAnswer: 1,
              explanation: "C'est une vérité scientifique générale. Water = It ➔ Boils.",
            },
            {
              id: 3,
              reviewSection: 2,
              question: "I ___ usually wake up early.",
              options: ["don't", "doesn't", "not", "am not"],
              correctAnswer: 0,
              explanation: "Négation au present simple avec 'I' ➔ Don't.",
            },
            {
              id: 4,
              reviewSection: 3,
              question: "Que fait 'He' avec le verbe 'Watch' ?",
              options: ["He watchs", "He watchies", "He watches", "He watch"],
              correctAnswer: 2,
              explanation: "Watch finit par CH (son chuintant) ➔ on ajoute ES pour la prononciation ➔ Watches.",
            },
            {
              id: 5,
              reviewSection: 2,
              question: "___ you speak English?",
              options: ["Are", "Do", "Does", "Is"],
              correctAnswer: 1,
              explanation: "Pour poser une question au present simple (sauf BE), on utilise l'auxiliaire DO.",
            },
            {
              id: 6,
              reviewSection: 3,
              question: "He ___ (try) very hard.",
              options: ["trys", "tries", "tryes", "trying"],
              correctAnswer: 1,
              explanation: "Try finit par consonne + Y. Le Y devient IES ➔ Tries.",
            },
            {
              id: 7,
              reviewSection: 3,
              question: "Where ___ she live?",
              options: ["do", "does", "is", "are"],
              correctAnswer: 1,
              explanation: "She est une 3e personne. L'auxiliaire DO prend le S et devient DOES.",
            },
            {
              id: 8,
              reviewSection: 4,
              question: "I ___ never late.",
              options: ["am", "do", "have", "go"],
              correctAnswer: 0,
              explanation: "Piège ! Late est un adjectif. Il faut le verbe Être. I AM late. Never se place après BE.",
            },
            {
              id: 9,
              reviewSection: 0,
              question: "Au sujet d’une habitude de Lee, tu vérifies « Lee watches birds on Sundays ». Quelle question conserve le sujet et l’activité ?",
              options: ["Does Lee watch birds on Sundays?", "Do the birds watch Lee on Sundays?", "Does Lee watch the news on Sundays?", "What does Lee watch on Sundays?"],
              correctAnswer: 0,
              explanation: "Does porte la marque de la troisième personne. Lee reste l’observateur.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Tu sais que le club ferme le mercredi. Tu veux vérifier par oui ou non si c’est habituellement Lee qui le ferme. Que demandes-tu à sa sœur ?",
              options: ["Lee closes the club on Wednesdays.", "Did Lee close early yesterday?", "Does Lee close the club on Wednesdays?", "What time does Lee close the club?"],
              correctAnswer: 2,
              explanation: "Does Lee close…? vérifie une habitude de Lee. Does porte la marque de la troisième personne et close garde sa forme de base. What time…? demanderait une heure.",
            },
          ]}
        />
      ),
    },
  ],
};
