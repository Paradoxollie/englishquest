import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course35: LessonContent = {
    courseNumber: 35,
    title: "Discours Indirect (1) : He said that...",
    objective: "Rapporter à une autre personne un message en adaptant les repères de temps et de lieu.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Tell prend un destinataire. Say peut s’employer avec that sans le nommer. Le recul du temps dépend aussi du sens et de ce qui reste vrai."}
          examples={[
            { english: "Kim told me she would send me her address the next day.", meaning: "Max rapporte la promesse depuis un autre jour et maintient les rôles." },
            { english: "Kim said she would send me her address on Tuesday.", meaning: "La date précise évite de changer le jour par mégarde." },
          ]}
        >
          {"Lundi à York, Kim dit à Max qu’elle lui enverra son adresse le lendemain. Mercredi, Max rapporte cette promesse à un tiers."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Boîte à Outils (Vocabulaire)",
            content: (
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-600 mb-6">
                    <p className="text-slate-400 text-sm mb-2 uppercase font-bold tracking-wider">Mots clés pour ce cours :</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Say (Said)</span>
                            <span className="text-slate-500 text-sm">Dire</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Tell (Told)</span>
                            <span className="text-slate-500 text-sm">Raconter / Dire à qqn</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Ask</span>
                            <span className="text-slate-500 text-sm">Demander</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Rapporter plus tard ou confirmer ce qui reste vrai",
            content: (
              <LessonExamples
                examples={[
                  { english: "Yesterday he said he was ill. Today he’s back at work.", meaning: "Le récit replace la maladie dans le passé." },
                  { english: "Maya said she lives in York.", meaning: "La personne qui rapporte l’adresse la présente comme actuelle." },
                  { english: "Maya said she lived in York.", meaning: "Le décalage des temps est possible, même si Maya y habite encore." },
                ]}
              >
                Après said ou told au passé, on décale souvent le temps du verbe. On peut garder le présent si l’information est toujours valable. Le passé rapporté seul ne précise pas si la situation a changé.
              </LessonExamples>
            )
        },
        {
            title: "Adapter les pronoms",
            content: (
              <LessonExamples
                examples={[
                  { english: "Tom said, “I like my car.”", meaning: "Dans sa bouche, I et my renvoient à Tom." },
                  { english: "Tom said he liked his car.", meaning: "La personne qui raconte parle maintenant de Tom." },
                ]}
              >
                Identifie la personne qui parle, celle à qui elle parle et les personnes qu’elle désigne. Change les pronoms quand le point de vue change.
              </LessonExamples>
            )
        },
        {
            title: "3. Say vs Tell (Le piège)",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        C'est la faute la plus courante. Quelle est la différence ?
                        <br /><span className="text-emerald-400 font-bold">TELL</span> a besoin d'une personne cible.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-800 p-4 rounded-xl">
                            <h4 className="text-white font-bold mb-2">SAY (Dire quelque chose)</h4>
                            <ul className="text-slate-300 space-y-2">
                                <li>✅ He said that...</li>
                                <li>❌ <span className="line-through">He said me that...</span> (INTERDIT)</li>
                                <li>✅ He said <strong>to</strong> me that... (Possible mais lourd)</li>
                            </ul>
                        </div>

                        <div className="bg-slate-800 p-4 rounded-xl">
                            <h4 className="text-emerald-400 font-bold mb-2">TELL (Dire À quelqu'un)</h4>
                            <ul className="text-slate-300 space-y-2">
                                <li>✅ He told <strong>me</strong> that...</li>
                                <li>✅ He told <strong>Ann</strong> that...</li>
                                <li>❌ <span className="line-through">He told that...</span> (Il manque la personne !)</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Quiz · Rapporter des paroles",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « Kim told me she would send me her address the next day. » ?",
                        options: ["La date précise évite de changer le jour par mégarde.", "Max rapporte la promesse depuis un autre jour et maintient les rôles.", "Max a promis de donner sa propre adresse à Kim."],
                        correctAnswer: 1,
                        explanation: "Tell prend un destinataire. Say peut s’employer avec that sans le nommer. Le recul du temps dépend aussi du sens et de ce qui reste vrai.",
                      },
                      {
                        id: 2,
                        reviewSection: 2,
                        question: "Sarah habite toujours York. Quelles paroles rapportent correctement cette information ?",
                        options: ["She said she lives in York. / She said she lived in York.", "She said she live in York. / She says she living there.", "She said me she lives in York."],
                        correctAnswer: 0,
                        explanation: "Le présent souligne que l’information reste vraie. Le décalage au passé est aussi possible.",
                      },
                      {
                        id: 3,
                        reviewSection: 4,
                        question: "He ___ me that he was angry.",
                        options: ["said", "told", "asked to"],
                        correctAnswer: 1,
                        explanation: "Il y a 'ME' (la personne cible) ➔ TOLD.",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "He ___ that he was angry.",
                        options: ["said", "told", "spoke"],
                        correctAnswer: 0,
                        explanation: "Pas de 'ME' (pas de cible) ➔ SAID.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Paul avait promis un appel hier. Le moment prévu est passé. He said he ___ call me that evening.",
                        options: ["would", "will", "has"],
                        correctAnswer: 0,
                        explanation: "Le futur vu depuis un moment passé se rapporte avec would.",
                      },
                      {
                        id: 6,
                        reviewSection: 2,
                        question: "Anna a dit « I can swim ». Rapporte ses paroles en appliquant le décalage au passé. She said she ___ swim.",
                        options: ["can", "could"],
                        correctAnswer: 1,
                        explanation: "Avec le décalage demandé, can devient could. Can reste possible pour affirmer sa capacité actuelle.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "'My feet are cold.' ➔ He said ___ feet were cold.",
                        options: ["my", "his", "our"],
                        correctAnswer: 1,
                        explanation: "On change le pronom : 'Mes pieds' deviennent 'Ses pieds' (His feet).",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Lundi Jo dit « I’ll phone tomorrow ». Mercredi Lee raconte la promesse. Quel jour Jo avait-il annoncé ?",
                        options: ["Wednesday.", "Tuesday.", "Thursday."],
                        correctAnswer: 1,
                        explanation: "Tomorrow se calculait à partir du lundi de la promesse.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "He said me the truth. (Correct ou Faux ?)",
                        options: ["Correct", "Faux"],
                        correctAnswer: 1,
                        explanation: "Faux ! On ne dit jamais 'Said me'. On dit 'Told me'.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Lundi, Kim t’a promis de t’envoyer son adresse le lendemain. Mercredi, tu rapportes sa promesse en nommant explicitement le jour prévu. Quelle formulation conviendrait ?",
                        options: ["Kim said she would send me her address on Tuesday.", "Kim told me she would send me her address the next day.", "Kim will ask about my address next year."],
                        correctAnswer: 0,
                        explanation: "On Tuesday fixe le jour prévu indépendamment du moment où tu racontes. The next day peut aussi rapporter la promesse, mais ne nomme pas le mardi.",
                      },
                    ]}
                />
            )
        }
    ]
};