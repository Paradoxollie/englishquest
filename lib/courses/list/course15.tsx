import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course15: LessonContent = {
  courseNumber: 15,
  title: "La Capacité (Can / Could / Be able to)",
  description: "Savoir faire vs Réussir à faire.",
  icon: "💪",
  difficulty: "Difficile",
  objective: "Dire ce que tu sais faire, quand tu es disponible et si une tentative passée a réussi.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Could convient pour une capacité générale passée. Managed to exprime aussi une réussite particulière. Pour annoncer une capacité future après will, emploie be able to."}
          examples={[
            { english: "I can meet Kim tomorrow.", meaning: "Can a ici une référence future rendue claire par tomorrow." },
            { english: "I was able to swim across the lake that day.", meaning: "Le récit affirme une réussite précise." },
          ]}
        >
          {"Les vacances approchent. Tu peux rencontrer Kim demain. L’été dernier, tu savais nager, puis un jour tu as réussi une traversée difficile."}
        </LessonExamples>
      ),
    },
    {
      title: "Comment construire can et could",
      content: (
        <LessonExamples
          examples={[
            { english: "She can play the guitar. Can she sing too?", meaning: "Can reste identique à toutes les personnes." },
            { english: "I can’t swim very far.", meaning: "Can’t forme la négation." },
            { english: "I hope I’ll be able to come.", meaning: "Après will, be able to permet de parler d’une capacité future." },
          ]}
        >
          Ces modaux précèdent directement la base verbale. Ils gardent la même forme avec tous les sujets. Pour une question, place le modal devant le sujet.
        </LessonExamples>
      )
    },
    {
      title: "Introduction : Le Trio de Tête",
      content: (
        <div className="space-y-6">
          <div className="bg-slate-900/50 p-6 rounded-xl border-l-4 border-emerald-500">
            <p className="text-lg text-slate-100 leading-relaxed font-medium">
              En français, "Pouvoir" fait tout. En anglais, c'est une horlogerie fine.
              <br />
              Nous avons 3 outils différents pour dire "Je peux" ou "J'ai pu". Si vous vous trompez d'outil, vous changez le sens de la phrase.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-center">
            <div className="bg-slate-800 p-4 rounded-lg border-t-4 border-emerald-500">
              <p className="text-emerald-400 font-bold uppercase mb-1">CAN</p>
              <p className="text-xs text-slate-400">Capacité ou disponibilité.</p>
              <p className="text-white font-mono mt-2 text-sm bg-slate-900 p-2 rounded">"I can swim."</p>
            </div>
            <div className="bg-slate-800 p-4 rounded-lg border-t-4 border-amber-500">
              <p className="text-amber-400 font-bold uppercase mb-1">COULD</p>
              <p className="text-xs text-slate-400">Le Passé Général.</p>
              <p className="text-white font-mono mt-2 text-sm bg-slate-900 p-2 rounded">"I could swim."</p>
            </div>
            <div className="bg-slate-800 p-4 rounded-lg border-t-4 border-purple-500">
              <p className="text-purple-400 font-bold uppercase mb-1">BE ABLE TO</p>
              <p className="text-xs text-slate-400">Pour construire la capacité avec will ou have.</p>
              <p className="text-white font-mono mt-2 text-sm bg-slate-900 p-2 rounded">"I will be able to..."</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Dire ce que tu pourras faire",
      content: (
        <LessonExamples
          examples={[
            { english: "I can meet you tomorrow.", meaning: "Je peux te retrouver demain." },
            { english: "After the repairs, we’ll be able to open the shop.", meaning: "Après les réparations, nous pourrons ouvrir le magasin." },
            { english: "I want to be able to travel alone.", meaning: "Je veux être capable de voyager seul ou seule." },
          ]}
        >
          Can exprime déjà certaines possibilités futures. Pour former un autre temps ou placer la capacité après un infinitif, utilise be able to.
        </LessonExamples>
      )
    },
    {
      title: "Exprimer une capacité avec be able to",
      content: (
        <div className="space-y-6">
          <div className="bg-purple-900/20 border-l-4 border-purple-500 p-4 rounded-r">
            <h4 className="text-purple-400 font-bold uppercase text-sm mb-2">Pourquoi "Be able to" ?</h4>
            <p className="text-slate-300 text-sm">
              Essayez de mettre "CAN" au Futur... <em className="text-red-400">"I will can"</em> ?  <strong className="text-red-500 uppercase">IMPOSSIBLE !</strong>
              <br /><br />
              Quand "CAN" est coincé (Futur, Present Perfect, Infinitif...), on appelle le remplaçant : <strong className="text-white">BE ABLE TO</strong>.
              Il se conjugue comme le verbe Être.
            </p>
          </div>

          <div className="space-y-2 font-mono text-sm bg-slate-900 p-4 rounded-xl shadow-inner mt-4">
            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-800">
              <span className="text-slate-500">Futur</span>
              <span className="text-white">I will <span className="text-purple-400 font-bold">be able to</span> go.</span>
            </div>
            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-800">
              <span className="text-slate-500">Present Perfect</span>
              <span className="text-white">I have <span className="text-purple-400 font-bold">been able to</span> sleep.</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <span className="text-slate-500">Infinitif</span>
              <span className="text-white">I want to <span className="text-purple-400 font-bold">be able to</span> fly.</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Une possibilité ou une réussite ?",
      content: (
        <LessonExamples
          examples={[
            { english: "She could swim when she was six.", meaning: "Elle en était capable à cet âge." },
            { english: "He could escape through the window.", meaning: "La fenêtre lui offrait une issue. La phrase laisse le résultat ouvert." },
            { english: "He managed to escape through the window.", meaning: "Il a réussi à sortir." },
          ]}
        >
          Could décrit une capacité générale dans le passé. Managed to ou was able to permettent de préciser qu’une tentative particulière a abouti.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Parler d’une capacité",
      content: (
        <Quiz
          title="Le Maître des Talents"
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Quelle observation explique « I can meet Kim tomorrow. » ?",
              options: ["Le récit affirme une réussite précise.", "Can a ici une référence future rendue claire par tomorrow.", "Kim annonce un voyage déjà réalisé.", "La personne annonce que la rencontre a effectivement eu lieu."],
              correctAnswer: 1,
              explanation: "Could convient pour une capacité générale passée. Managed to exprime aussi une réussite particulière. Pour annoncer une capacité future après will, emploie be able to.",
            },
            {
              id: 2,
              reviewSection: 3,
              question: "La porte était bloquée. Je veux dire « j’ai finalement réussi à l’ouvrir ». I finally ___ open it.",
              options: ["could", "managed to", "can", "could have"],
              correctAnswer: 1,
              explanation: "Succès spécifique difficile (Une fois). 'Could' est interdit pour un succès unique positif. ➔ MANAGED TO (ou Was able to).",
            },
            {
              id: 3,
              reviewSection: 0,
              question: "« I can help you tomorrow. » Quel renseignement can donne-t-il dans cette situation ?",
              options: ["Mon aide a déjà été apportée hier.", "Mon aide est possible demain.", "Je promets d’apprendre le verbe help.", "J’affirme que je t’ai déjà aidé."],
              correctAnswer: 1,
              explanation: "Tomorrow donne une référence future. La forme can convient avec ce sens de disponibilité.",
            },
            {
              id: 4,
              reviewSection: 2,
              question: "I looked everywhere, but I ___ find my keys.",
              options: ["couldn't", "can't", "not managed", "was able to"],
              correctAnswer: 0,
              explanation: "Négation au passé (Échec). COULDN'T marche tout le temps au négatif (Général ou Spécifique).",
            },
            {
              id: 5,
              reviewSection: 0,
              question: "She ___ speak 3 languages.",
              options: ["cans", "can", "is able", "managed"],
              correctAnswer: 1,
              explanation: "Capacité présente générale. CAN (sans S !).",
            },
            {
              id: 6,
              reviewSection: 4,
              question: "I haven't ___ sleep recently.",
              options: ["could", "been able to", "can", "managed"],
              correctAnswer: 1,
              explanation: "Present Perfect (Have + Participe Passé). CAN est impossible. Le participe passé de BE ABLE TO est BEEN ABLE TO.",
            },
            {
              id: 7,
              reviewSection: 5,
              question: "He played well, but he ___ beat the champion.",
              options: ["couldn't", "was not able", "manage to", "has not"],
              correctAnswer: 0,
              explanation: "Couldn’t décrit ici l’échec de la tentative précise.",
            },
            {
              id: 8,
              reviewSection: 3,
              question: "Did you ___ finish the work?",
              options: ["could", "manage to", "can", "able to"],
              correctAnswer: 1,
              explanation: "Question sur un succès spécifique (As-tu réussi ?). 'Could' ne va pas ici. 'Manage to' est parfait.",
            },
            {
              id: 9,
              reviewSection: 0,
              question: "Le lac était agité. Après plusieurs tentatives, tu as réussi à le traverser samedi dernier. Quelle phrase dit clairement que tu es arrivé de l’autre côté ce jour-là ?",
              options: ["I can meet Kim tomorrow.", "I usually swam there as a child.", "I was able to swim across the lake that day.", "I’m able to swim across the lake now."],
              correctAnswer: 2,
              explanation: "I was able to swim across the lake that day indique la réussite de cette traversée précise. Une habitude de baignade ne garantit pas cette réussite.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "La police a réussi à retrouver un vélo hier malgré une piste difficile. Quel bilan affirme cette réussite précise ?",
              options: ["The officers managed to find the bike.", "The officers were usually good at finding bikes.", "The officers hoped to find the bike.", "The officers will try to find the bike tomorrow."],
              correctAnswer: 0,
              explanation: "Managed to décrit l’issue effective de cette recherche.",
            },
          ]}
        />
      )
    }
  ]
};