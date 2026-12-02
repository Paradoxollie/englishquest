import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course38: LessonContent = {
    courseNumber: 38,
    title: "Les Propositions Relatives (2) : L'Omission",
    objective: "Décider quand on peut omettre un relatif et placer la préposition dans une conversation.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Dans une relative déterminative, repère d’abord le sujet du verbe. Dans une relative entre virgules, on garde le relatif, même complément."}
          examples={[
            { english: "The book I borrowed is on the desk.", meaning: "I est le sujet de borrowed. Le relatif complément a pu disparaître." },
            { english: "The book that fell is on the floor.", meaning: "That est sujet de fell. Son omission casserait ici la relative." },
          ]}
        >
          {"Tu as emprunté un livre, puis un autre livre est tombé. Le premier subit l’action de you. Le second fait l’action de fall."}
        </LessonExamples>
      ),
    },
        {
            title: "0. Vocabulaire Technique",
            content: (
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-600 mb-6">
                    <p className="text-slate-400 text-sm mb-2 uppercase font-bold tracking-wider">Analyse Grammaticale :</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Object Pronoun</span>
                            <span className="text-slate-500 text-sm">Pronom Objet (Supprimable)</span>
                            <span className="text-xs text-slate-600 italic">Ex: The book (that) I read.</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold">Subject Pronoun</span>
                            <span className="text-slate-500 text-sm">Pronom Sujet (Obligatoire)</span>
                            <span className="text-xs text-slate-600 italic">Ex: The man who called.</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Quand peut-on omettre le pronom ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "The cake (that) I made is ready.", meaning: "I fait l’action. Le gâteau est l’objet de made." },
                  { english: "The friend who called is here.", meaning: "Who fait l’action de téléphoner." },
                  { english: "My bike, which I bought last year, is already broken.", meaning: "La précision entre virgules garde which." },
                ]}
              >
                Dans une relative qui identifie le nom, un pronom objet peut être omis. Un pronom sujet reste nécessaire. Dans une relative entre virgules qui ajoute simplement une précision, conserve le pronom.
              </LessonExamples>
            )
        },
        {
            title: "2. Le Cas des Prépositions",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Si le pronom est supprimé, la préposition (to, at, for, with...) qui l'accompagnait doit être rejetée à la <strong>FIN</strong> de la proposition relative.
                    </p>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="bg-slate-800 p-4 rounded-lg">
                            <p className="text-xs font-bold text-slate-500 mb-1">FORMEL (Avec Pronom)</p>
                            <p className="text-white">The girl <strong className="text-indigo-400">with whom</strong> I work.</p>
                        </div>

                        <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-indigo-500">
                            <p className="text-xs font-bold text-slate-500 mb-1">COURANT (Sans Pronom)</p>
                            <p className="text-white">The girl <span className="text-slate-600 italic">(x)</span> I work <strong className="text-indigo-400">with</strong>.</p>
                            <p className="text-xs text-slate-400 mt-2">La préposition 'with' migre à la fin.</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Quiz · Reconnaître le pronom facultatif",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « The book I borrowed is on the desk. » ?",
                        options: ["That est sujet de fell. Son omission casserait ici la relative.", "I est le sujet de borrowed. Le relatif complément a pu disparaître.", "Le livre a emprunté un autre objet."],
                        correctAnswer: 1,
                        explanation: "Dans une relative déterminative, repère d’abord le sujet du verbe. Dans une relative entre virgules, on garde le relatif, même complément.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "The man ___ lives here is old. (Le pronom est-il obligatoire ?)",
                        options: ["Obligatoire", "Optionnel (Supprimable)"],
                        correctAnswer: 0,
                        explanation: "Suivi directement de 'lives' (Verbe). Pas de sujet intermédiaire ➔ Obligatoire.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "Where is the book ___ I lent you?",
                        options: ["- (Rien)", "who", "whose"],
                        correctAnswer: 0,
                        explanation: "L'omission est possible (et préférée) car suivi de 'I lent' (Sujet + Verbe).",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "I know a girl ___ speaks Japanese. (Peut-on supprimer 'who' ?)",
                        options: ["Oui", "Non"],
                        correctAnswer: 1,
                        explanation: "Non. 'Who' est le sujet du verbe 'speaks'.",
                      },
                      {
                        id: 5,
                        reviewSection: 3,
                        question: "The hotel ___ we stayed at was clean.",
                        options: ["that", "where", "who"],
                        correctAnswer: 0,
                        explanation: "On peut utiliser 'that' (ou rien), mais pas 'where' si la préposition 'at' est à la fin.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "Tu veux omettre le relatif complément dans « The camera that I borrowed is new ». Quelle reformulation convient ?",
                        options: ["The camera I borrowed is new.", "The camera borrowed me is new.", "The camera that borrowed me is new."],
                        correctAnswer: 0,
                        explanation: "I porte le verbe borrowed. Le relatif complément d’une déterminative peut ici disparaître.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "The person ___ I am waiting for is late.",
                        options: ["who", "which", "where"],
                        correctAnswer: 0,
                        explanation: "Antécédent Humain (Person) ➔ WHO (ou omission).",
                      },
                      {
                        id: 8,
                        reviewSection: 1,
                        question: "This is the house ___ Jack built.",
                        options: ["- (Rien)", "who", "whose"],
                        correctAnswer: 0,
                        explanation: "House est un objet, donc pas 'who'. L'omission est possible car le sujet 'Jack' suit.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Deux livres sont devant toi. L’un est resté sur le bureau, l’autre est tombé par terre. Quelle phrase identifie le second par ce qui lui est arrivé ?",
                        options: ["The book I borrowed is on the desk.", "The book that fell is on the floor.", "I have never borrowed any books."],
                        correctAnswer: 1,
                        explanation: "The book that fell désigne le livre qui est tombé. That est sujet de fell. Dans the book I borrowed, le sujet de borrowed est I.",
                      },
                      {
                        id: 10,
                        reviewSection: 2,
                        question: "Quel message ajoute correctement une précision entre virgules sur un vélo déjà identifié ?",
                        options: ["My bike, which I bought last year, is blue.", "My bike, I bought last year, is blue.", "My bike, that I bought last year, is blue."],
                        correctAnswer: 0,
                        explanation: "Which reste exprimé dans cette relative qui ajoute une précision.",
                      },
                    ]}
                />
            )
        }
    ]
};
