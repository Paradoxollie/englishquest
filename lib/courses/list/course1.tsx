import { LessonExamples } from "@/components/courses/lesson-examples";
import Link from "next/link";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";
import { AlertIcon } from "@/components/ui/icons";

export const course1: LessonContent = {
  courseNumber: 1,
  title: "Être et Avoir (Les Fondamentaux)",
  objective: "Donner ton âge, te présenter et nommer un objet que tu as avec toi.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Be relie le sujet à un âge, un état ou une identité. Have peut être suivi directement d’un objet. I have two keys et I’ve got two keys conviennent."}
          examples={[
            { english: "I’m twelve.", meaning: "La personne donne son âge." },
            { english: "I’ve got two keys.", meaning: "La personne dit ce qu’elle possède." },
          ]}
        >
          {"Au bureau des objets trouvés, Jo te demande ton âge puis ce que tu as dans ton sac."}
        </LessonExamples>
      ),
    },
    {
      title: "Te présenter en deux phrases",
      content: (
        <LessonExamples
          examples={[
            { english: "I’m Maya. I’m eleven.", meaning: "Je m’appelle Maya. J’ai onze ans." },
            { english: "I’m cold. I’ve got a scarf.", meaning: "J’ai froid. J’ai une écharpe." },
          ]}
          note={"Dans I’m, l’apostrophe marque la forme courte de I am. Dans I’ve got, elle marque celle de I have."}
        >
          Maya accueille un visiteur. Pour dire qui elle est, comment elle se sent ou quel âge elle a, elle utilise be. Pour parler de ce qu’elle possède, elle utilise have.{" "}
          <Link href="/quest/atlas/1" className="eq-text-link">Essaie de te présenter à Maya dans la BD.</Link>
        </LessonExamples>
      ),
    },
    {
      title: "1. Le Verbe Être (To Be)",
      content: (
        <div className="space-y-6">
          <p className="text-slate-200 text-lg leading-relaxed text-balance">
            Le verbe <strong className="text-cyan-300">BE</strong> est unique : c'est le seul verbe anglais qui change autant de forme. Il sert à définir <span className="text-white font-bold">l'identité, l'âge, ou l'état.</span>
          </p>

          {/* Cards with equal height and perfect centering */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { subject: "I", form: "am", example: "I am a student." },
              { subject: "You", form: "are", example: "You are late." },
              { subject: "He / She / It", form: "is", example: "She is happy." },
              { subject: "We / They", form: "are", example: "They are English." }
            ].map((item, idx) => (
              <div key={idx} className="h-full bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 hover:border-cyan-500/50 hover:bg-slate-800 transition-all duration-300 group shadow-lg flex flex-col items-center justify-between gap-4">
                {/* Top: Subject */}
                <div className="w-full flex items-center justify-center pt-2">
                  <span className="text-white text-2xl font-bold tracking-tight text-center">{item.subject}</span>
                </div>

                {/* Bottom: Verb Form & Example */}
                <div className="w-full bg-cyan-950/30 rounded-lg p-3 border border-cyan-500/20 group-hover:border-cyan-500/40 transition-colors flex flex-col items-center gap-1">
                  <span className="text-cyan-300 font-black text-3xl">{item.form}</span>
                  <span className="text-cyan-100/60 text-xs italic text-center w-full leading-snug">{item.example}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "2. Le Verbe Avoir (To Have)",
      content: (
        <div className="space-y-6">
          <p className="text-slate-200 text-lg leading-relaxed text-balance">
            Pour la <strong>possession</strong>, <strong className="text-emerald-300">have got</strong> est très courant, surtout en anglais britannique. La forme simple <strong>have</strong> est aussi correcte, notamment en anglais américain. Ici, on apprend d'abord <strong>have got</strong> pour bien voir la conjugaison de <strong>have</strong>.
          </p>

          {/* Equal height cards for Have */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Card 1: Standard */}
            <div className="h-full bg-slate-800/60 border border-slate-700/50 rounded-xl p-6 hover:border-emerald-500/50 transition-colors relative overflow-hidden group shadow-lg flex flex-col items-center text-center">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-25 transition-opacity duration-500 pointer-events-none">
                <div className="w-32 h-32 bg-emerald-500 rounded-full blur-3xl -mr-10 -mt-10"></div>
              </div>

              <div className="relative z-10 w-full flex flex-col items-center gap-4 flex-1">
                <div className="text-emerald-400 font-bold uppercase tracking-widest text-xs border-b border-emerald-500/30 pb-1 mb-1">Le Cas Général</div>

                <div className="text-white text-xl font-medium tracking-tight h-16 flex items-center justify-center">
                  I / You / We / They
                </div>

                <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl px-6 py-2 shadow-inner">
                  <span className="text-3xl font-black text-white tracking-wide">have got</span>
                </div>

                <div className="mt-auto pt-2">
                  <p className="text-emerald-200/50 italic text-sm">"I have got a question."</p>
                </div>
              </div>
            </div>

            {/* Card 2: Exception */}
            <div className="h-full bg-slate-800/60 border border-slate-700/50 rounded-xl p-6 hover:border-red-500/50 transition-colors relative overflow-hidden group shadow-lg flex flex-col items-center text-center">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-25 transition-opacity duration-500 pointer-events-none">
                <div className="w-32 h-32 bg-red-500 rounded-full blur-3xl -mr-10 -mt-10"></div>
              </div>

              <div className="relative z-10 w-full flex flex-col items-center gap-4 flex-1">
                <div className="text-red-400 font-bold uppercase tracking-widest text-xs border-b border-red-500/30 pb-1 mb-1">L'Exception (3ème pers.)</div>

                <div className="text-white text-xl font-medium tracking-tight h-16 flex items-center justify-center">
                  He / She / It
                </div>

                <div className="bg-red-950/40 border border-red-500/30 rounded-xl px-6 py-2 shadow-inner">
                  <span className="text-3xl font-black text-red-500 tracking-wide">has got</span>
                </div>

                <div className="mt-auto pt-2">
                  <p className="text-red-200/50 italic text-sm">"She has got a key."</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 bg-red-950/20 border border-red-900/50 p-3 rounded-lg mx-auto max-w-2xl">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shrink-0"></div>
            <p className="text-sm text-red-200 text-center text-balance">
              <span className="font-bold">Règle d'or :</span> Seule la 3ème personne du singulier change en <strong className="text-red-400 underline decoration-2 underline-offset-2">HAS</strong>.
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Point de vigilance : le calque du français",
      content: (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-red-950/80 to-slate-900 border-l-4 border-red-500 rounded-r-xl shadow-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

            <div className="shrink-0 flex items-start md:pt-1 relative z-10">
              <div className="bg-red-500 p-3 rounded-xl shadow-lg shadow-red-900/40 group-hover:scale-105 transition-transform duration-300 ring-4 ring-red-500/20">
                <AlertIcon className="w-8 h-8 text-white" />
              </div>
            </div>

            <div className="flex-1 relative z-10">
              <h4 className="font-bold text-white text-2xl mb-4 tracking-tight">Le "Piège du Français"</h4>
              <p className="text-slate-200 text-lg leading-relaxed mb-6 text-balance">
                En anglais, <span className="text-white font-bold">la faim, le froid, ou l'âge</span> sont des <strong className="text-red-400">ÉTATS</strong> (To Be), et non des possessions.
                <br /><span className="italic text-slate-400 text-base mt-1 block">On ne "possède" pas son âge, on "est" son âge.</span>
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-xl">
                  <p className="text-red-400 font-bold text-xs uppercase tracking-wider mb-3">À ne pas dire 🚫</p>
                  <ul className="space-y-3 font-mono text-sm text-slate-400">
                    <li className="line-through decoration-red-500/50" lang="en">I have 20 years old.</li>
                    <li className="line-through decoration-red-500/50" lang="en">I have cold.</li>
                  </ul>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-xl">
                  <p className="text-emerald-400 font-bold text-xs uppercase tracking-wider mb-3">La forme correcte ✅</p>
                  <ul className="space-y-3 font-medium text-white text-lg">
                    <li className="flex items-center gap-2">I <span className="text-cyan-400 font-bold">am</span> 20 years old.</li>
                    <li className="flex items-center gap-2">I <span className="text-cyan-400 font-bold">am</span> cold.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Quiz · Se présenter avec be et have",
      content: (
        <Quiz
          title="Mission Validation"
          questions={[
            {
              id: 1,
              reviewSection: 1,
              question: "Comment traduire correctement 'J'ai faim' ?",
              options: ["I have hungry", "I am hungry", "I have hunger", "I am hunger"],
              correctAnswer: 1,
              explanation: "La faim est un état physique temporaire. On utilise donc le verbe 'To Be' (Être).",
            },
            {
              id: 2,
              reviewSection: 0,
              question: "Quelle observation explique « I’m twelve. » ?",
              options: ["La personne dit ce qu’elle possède.", "La personne donne l’âge du propriétaire du sac.", "La personne donne son âge.", "La personne indique combien d’objets elle a trouvés."],
              correctAnswer: 2,
              explanation: "Be relie le sujet à un âge, un état ou une identité. Have peut être suivi directement d’un objet. I have two keys et I’ve got two keys conviennent.",
            },
            {
              id: 3,
              reviewSection: 3,
              question: "Quelle est la conjugaison correcte pour 'You' ?",
              options: ["You is ready", "You am ready", "You are ready", "You be ready"],
              correctAnswer: 2,
              explanation: "Avec le pronom 'You' (singulier ou pluriel), la conjugaison est toujours 'are'.",
            },
            {
              id: 4,
              reviewSection: 2,
              question: "Traduis : 'Ils sont contents' (They = ils, happy = contents / heureux)",
              options: ["They have happy", "They is happy", "They are happy", "They am happy"],
              correctAnswer: 2,
              explanation: "Le sujet est pluriel ('They'). La forme correcte du verbe Être est 'are'.",
            },
            {
              id: 5,
              reviewSection: 4,
              question: "Piège ! Comment dire 'J'ai 25 ans' ?",
              options: ["I have 25 years", "I am 25 years old", "I have 25 years old", "I'm have 25"],
              correctAnswer: 1,
              explanation: "L'âge s'exprime avec le verbe BE en anglais, pas avec HAVE. On dit donc : I am 25 years old.",
            },
            {
              id: 6,
              reviewSection: 0,
              question: "Complète : We ___ a big house.",
              options: ["are", "is", "have got", "has got"],
              correctAnswer: 2,
              explanation: "Nous 'possédons' une maison. Le sujet 'We' demande 'have got'.",
            },
            {
              id: 7,
              reviewSection: 3,
              question: "Quelle phrase est correcte ?",
              options: ["It are a dog", "It is a dog", "It am a dog", "It have a dog"],
              correctAnswer: 1,
              explanation: "Pour un animal ou un objet (It), on utilise 'is' (Singulier).",
            },
            {
              id: 8,
              reviewSection: 1,
              question: "Sensation : 'Nous avons froid' (Cold = Froid)",
              options: ["We have cold", "We are cold", "We has cold", "We is cold"],
              correctAnswer: 1,
              explanation: "Le froid est une sensation/état. On utilise 'To Be'.",
            },
            {
              id: 9,
              reviewSection: 0,
              question: "Aux objets trouvés, Jo te demande ce que tu as déjà dans ton sac. Quelle réponse lui donne un renseignement sur son contenu actuel ?",
              options: ["I’m twelve.", "My sister likes keys.", "I need two keys.", "I’ve got two keys."],
              correctAnswer: 3,
              explanation: "I’ve got two keys signifie que les deux clés sont dans tes affaires. I need two keys exprime un besoin, et I’m twelve donne ton âge.",
            },
            {
              id: 10,
              reviewSection: 1,
              question: "Maya a douze ans et vient à vélo. Elle veut aussi préciser que le vélo lui appartient. Quelle présentation donne ces deux informations ?",
              options: ["I’m twelve and I like this bike.", "I’m twelve and I have a bike.", "I have a bike and my sister is twelve."],
              correctAnswer: 1,
              explanation: "I’m twelve donne l’âge de Maya. I have a bike exprime la possession.",
            },
          ]}
        />
      ),
    },
  ],
};
