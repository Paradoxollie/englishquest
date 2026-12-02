import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course36: LessonContent = {
    courseNumber: 36,
    title: "Discours Indirect (2) : Les Questions Rapportées",
    objective: "Transformer une question en demande polie puis raconter ce qui a été demandé.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Dans He asked what I did, did est le verbe lexical do au passé. Dans She asked where I had been, had been place la visite avant la question. Tu retrouveras cette chronologie au cours 44."}
          examples={[
            { english: "Do you know where Jo lives?", meaning: "La question principale porte l’inversion et le point d’interrogation." },
            { english: "Kim asked where Jo lived.", meaning: "Le compte rendu garde sujet puis verbe dans la partie rapportée." },
          ]}
        >
          {"Kim te demande poliment où habite Jo. Plus tard tu rapportes sa question. Seule la première phrase entière demande une réponse."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Vocabulaire Technique",
            content: (
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-600 mb-6">
                    <p className="text-slate-400 text-sm mb-2 uppercase font-bold tracking-wider">Concepts Clés :</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Word Order</span>
                            <span className="text-slate-500 text-sm">Ordre des mots</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">S.V.O.</span>
                            <span className="text-slate-500 text-sm">Sujet - Verbe - Objet</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Wh- Words</span>
                            <span className="text-slate-500 text-sm">Where, What, Who...</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Retrouver l’ordre sujet + verbe",
            content: (
              <LessonExamples
                examples={[
                  { english: "He asked where she lives.", meaning: "Tu racontes ce que quelqu’un a demandé. La phrase se termine par un point." },
                  { english: "Do you know where she lives?", meaning: "Tu poses toi-même une question polie. La phrase se termine par un point d’interrogation." },
                ]}
              >
                Dans la question rapportée, le sujet vient devant le verbe. La ponctuation finale dépend de la phrase complète.
              </LessonExamples>
            )
        },
        {
            title: "Rapporter une question fermée",
            content: (
              <LessonExamples
                examples={[
                  { english: "Are they ready?", meaning: "La question directe s’adresse au groupe." },
                  { english: "He asked if they were ready. He asked whether they were ready.", meaning: "Les deux mots introduisent la même question rapportée." },
                ]}
              >
                Pour rapporter une question à laquelle on pourrait répondre yes ou no, emploie if ou whether, puis le sujet et le verbe.
              </LessonExamples>
            )
        },
        {
            title: "3. La Disparition de DO / DOES / DID",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Les auxiliaires "Do", "Does" et "Did" servent uniquement à former la question directe.
                        <br />Dans la subordonnée rapportée, on retire l’auxiliaire interrogatif do. Le verbe do garde son sens dans He asked what I did.
                    </p>

                    <div className="bg-slate-900 p-4 rounded-xl border border-red-500/30">
                        <p className="text-white mb-2">Direct: "Where <strong className="text-red-400 line-through decoration-2">do</strong> you live?"</p>
                        <p className="text-white font-bold text-lg">Indirect: He asked where I lived.</p>
                        <p className="text-xs text-slate-400 mt-1">Le verbe principal (live) applique la concordance des temps (Subject + Past Simple).</p>
                    </div>
                </div>
            )
        },
    {
      title: "Transmettre fidèlement une question",
      content: (
        <div className="eq-lesson-examples">
          <p>Note qui demande, à qui et ce qui manque. Transforme la question en message pour une troisième personne. Vérifie que le destinataire peut encore fournir le même renseignement.</p>
          <p>Le lundi, au secrétariat, Lee te demande : “Did you send the form on Friday?”</p>
          <p>Le mardi, tu racontes sa question à ton professeur. Conserve le sens de you et le vendredi dont vous parliez.</p>
          <details><summary>Comparer ma réponse</summary><p lang="en">Lee asked me whether I had sent the form the previous Friday.</p><p>Me identifie la personne interrogée. I reprend le you d’origine. Whether introduit une question fermée. Had sent situe l’envoi avant la question de lundi. Tu retrouveras ce repère temporel au cours 44.</p></details>
        </div>
      ),
    },
        {
            title: "Quiz · Rapporter une question",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « Do you know where Jo lives? » ?",
                        options: ["Le compte rendu garde sujet puis verbe dans la partie rapportée.", "La question principale porte l’inversion et le point d’interrogation.", "Kim ordonne à Jo de déménager."],
                        correctAnswer: 1,
                        explanation: "Dans He asked what I did, did est le verbe lexical do au passé. Dans She asked where I had been, had been place la visite avant la question. Tu retrouveras cette chronologie au cours 44.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "DIRECT: 'Are you ready?' ➔ INDIRECT: He asked ___ I was ready.",
                        options: ["that", "if", "whose"],
                        correctAnswer: 1,
                        explanation: "Question fermée (Oui/Non) ➔ Insertion de IF.",
                      },
                      {
                        id: 3,
                        reviewSection: 4,
                        question: "DIRECT: 'What do you want?' ➔ INDIRECT: He asked what ___.",
                        options: ["I wanted", "did I want", "wanted I"],
                        correctAnswer: 0,
                        explanation: "Disparition de DO. Passage à l'ordre affirmatif Passé (I wanted).",
                      },
                      {
                        id: 4,
                        reviewSection: 4,
                        question: "Dans ce récit au passé, applique le décalage des temps. He asked if I ___ swim.",
                        options: ["can", "could", "shall"],
                        correctAnswer: 1,
                        explanation: "Dans le décalage demandé, can devient could.",
                      },
                      {
                        id: 5,
                        reviewSection: 4,
                        question: "DIRECT: 'Where does she live?' ➔ INDIRECT: He asked where ___.",
                        options: ["she lived", "did she live", "does she lives"],
                        correctAnswer: 0,
                        explanation: "Disparition de DOES. Passage à l'affirmative (She lived).",
                      },
                      {
                        id: 6,
                        reviewSection: 4,
                        question: "DIRECT: 'Who are you?' ➔ INDIRECT: He asked who ___.",
                        options: ["was I", "I was", "I were"],
                        correctAnswer: 1,
                        explanation: "Ordre S-V : I (Sujet) avant Was (Verbe).",
                      },
                      {
                        id: 7,
                        reviewSection: 0,
                        question: "Le concert d’hier est fini. Avant le concert, il m’a demandé si je viendrais. He asked if I ___ come.",
                        options: ["would", "will", "has"],
                        correctAnswer: 0,
                        explanation: "Would rapporte ce qui était encore futur à ce moment-là.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "« Where had Kim gone before the meeting? » Pour rapporter la question, garde had gone qui situe le départ avant la réunion.",
                        options: ["She asked where had Kim gone before the meeting.", "She asked where Kim had gone before the meeting.", "She asked where the meeting had gone before Kim."],
                        correctAnswer: 1,
                        explanation: "La subordonnée rapportée garde sujet puis had gone.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Tu demandes poliment une adresse. Quelle question peux-tu poser ?",
                        options: ["Do you know where she lives?", "Do you know where does she live?", "Do you know she where lives?"],
                        correctAnswer: 0,
                        explanation: "L’ensemble est une question, et where she lives garde l’ordre sujet + verbe.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Hier, Kim t’a demandé « Where does Jo live? ». Aujourd’hui, tu racontes à un ami ce que Kim voulait savoir. Quelle phrase rapporte sa question ?",
                        options: ["Do you know where Jo lives?", "Kim asked where Jo lived.", "Jo asked Kim to stay here."],
                        correctAnswer: 1,
                        explanation: "Kim asked where Jo lived est un compte rendu. Dans la partie rapportée, Jo précède le verbe. Do you know where Jo lives? poserait une nouvelle question.",
                      },
                    ]}
                />
            )
        }
    ]
};