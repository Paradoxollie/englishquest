import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course27: LessonContent = {
    courseNumber: 27,
    title: "Le Futur : Décision vs Plan",
    objective: "Offrir ton aide, promettre une action et répondre à une demande au moment où elle survient.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Will suivi de la base peut servir à offrir, décider, promettre ou prédire. Écoute ce que la réplique précédente rend pertinent."}
          examples={[
            { english: "I’ll carry that box for you.", meaning: "La personne offre de s’en charger au moment où elle parle." },
            { english: "I’ll call you tonight. I promise.", meaning: "Elle s’engage auprès de son interlocuteur." },
          ]}
        >
          {"Léo porte deux cartons. En le voyant, tu offres de l’aider. Plus tard tu lui promets d’appeler."}
        </LessonExamples>
      ),
    },
        {
            title: "Le téléphone sonne",
            content: (
              <LessonExamples
                examples={[
                  { english: "I’ll get it!", meaning: "Tu te proposes sur le moment." },
                  { english: "I’m going to call him after lunch.", meaning: "Tu avais déjà l’intention de le rappeler." },
                ]}
              >
                Ta sœur a les mains prises. En entendant le téléphone, tu décides de répondre. Will, souvent réduit à ’ll, est courant dans cette offre spontanée.
              </LessonExamples>
            )
        },
        {
            title: "Offrir, promettre, choisir",
            content: (
              <LessonExamples
                examples={[
                  { english: "I’ll carry that for you.", meaning: "Tu proposes de porter le sac." },
                  { english: "I promise I’ll be there.", meaning: "Tu t’engages à venir." },
                  { english: "I’ll have the soup, please.", meaning: "Tu choisis au moment de commander." },
                ]}
              >
                Will permet de faire quelque chose en parlant, par exemple promettre son aide ou prendre une décision.
              </LessonExamples>
            )
        },
        {
            title: "Exprimer une intention",
            content: (
              <LessonExamples
                examples={[
                  { english: "I’m going to learn Italian. I haven’t picked a course yet.", meaning: "L’intention existe déjà." },
                  { english: "You’re learning Italian? I’ll join you!", meaning: "L’idée te vient pendant l’échange." },
                ]}
              >
                Be going to présente ton intention comme déjà formée. Les détails peuvent être encore ouverts. Les deux formes sont possibles dans de nombreuses situations et la nuance dépend de ce que tu souhaites dire.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Annoncer une décision ou un projet",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelqu’un pose un carton lourd devant toi. Quelle phrase propose spontanément de le porter ?",
                        options: ["I’ll carry it for you.", "I carry my bag every day.", "I’m carrying my own bag already."],
                        correctAnswer: 0,
                        explanation: "I’ll carry it engage la personne à aider.",
                      },
                      {
                        id: 2,
                        reviewSection: 0,
                        question: "Quelle observation explique « I’ll carry that box for you. » ?",
                        options: ["La personne offre de s’en charger au moment où elle parle.", "Elle s’engage auprès de son interlocuteur.", "La personne demande à quelqu’un d’acheter le carton."],
                        correctAnswer: 0,
                        explanation: "Will suivi de la base peut servir à offrir, décider, promettre ou prédire. Écoute ce que la réplique précédente rend pertinent.",
                      },
                      {
                        id: 3,
                        reviewSection: 2,
                        question: "Une amie hésite à te confier un secret. Quelle réponse constitue une promesse ?",
                        options: ["I won’t tell anyone, I promise.", "Nobody told me yesterday.", "I sometimes hear secrets."],
                        correctAnswer: 0,
                        explanation: "La réponse engage le locuteur sur sa conduite à venir.",
                      },
                      {
                        id: 4,
                        reviewSection: 2,
                        question: "Quel message annonce une décision prise en réponse à « There’s no milk left » ?",
                        options: ["I’ll get some on my way home.", "I bought milk last Tuesday.", "Milk keeps for a few days."],
                        correctAnswer: 0,
                        explanation: "La proposition répond au besoin qui vient d’être signalé.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "Que fait la personne en disant « I think Liverpool will win » ?",
                        options: ["Elle annonce le score final déjà connu.", "Elle donne son pronostic.", "Elle promet de jouer."],
                        correctAnswer: 1,
                        explanation: "I think annonce le point de vue du locuteur.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "Quelle phrase est une promesse de remboursement ?",
                        options: ["I’ll pay you back, I promise.", "Did you pay him?", "You paid me back."],
                        correctAnswer: 0,
                        explanation: "Le locuteur s’engage à rendre l’argent.",
                      },
                      {
                        id: 7,
                        reviewSection: 1,
                        question: "Une amie oublie d’éteindre la lumière. Tu t’en charges tout de suite. « Don’t worry, I ___ do it. »",
                        options: ["’ll", "did", "have"],
                        correctAnswer: 0,
                        explanation: "Will contracté en ’ll convient à une prise en charge immédiate.",
                      },
                      {
                        id: 8,
                        reviewSection: 1,
                        question: "Quel indice convient à « It’s going to rain » ?",
                        options: ["The clouds are getting very dark.", "It rained last winter.", "I have a new umbrella at home."],
                        correctAnswer: 0,
                        explanation: "Des nuages qui s’assombrissent motivent cette prévision.",
                      },
                      {
                        id: 9,
                        reviewSection: 2,
                        question: "Tu commandes au café. Quelle réplique est naturelle ?",
                        options: ["I’ll have a coffee, please.", "I having a coffee, please.", "I am have a coffee, please."],
                        correctAnswer: 0,
                        explanation: "I’ll have … est courant pour commander.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Tu quittes Léo. Il te demande de le rappeler ce soir pour lui donner le résultat. Quelle réponse l’assure que tu le feras ?",
                        options: ["I’ll call you tonight. I promise.", "I’ll carry that box for you.", "I called your sister last night."],
                        correctAnswer: 0,
                        explanation: "I’ll call you tonight. I promise engage le locuteur à rappeler. I’ll carry that box for you est une offre d’aide pour une autre action.",
                      },
                    ]}
                />
            )
        }
    ]
};