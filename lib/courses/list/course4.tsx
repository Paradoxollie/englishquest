import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course4: LessonContent = {
  courseNumber: 4,
  title: "Le Duel du Présent (I do vs I am doing)",
  objective: "Faire comprendre si une action relève d’une habitude ou d’une situation provisoire.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Demande d’abord si tu présentes une habitude ou la situation du moment. Un verbe d’état comme know décrit habituellement ce que l’on sait au présent simple."}
          examples={[
            { english: "Jo takes the bus to the club.", meaning: "Le trajet habituel intéresse la personne qui parle." },
            { english: "Jo is cycling to the club this week.", meaning: "Le déplacement à vélo est présenté comme temporaire." },
          ]}
        >
          {"Le même samedi peut être raconté comme une habitude ou comme une exception. Jo va habituellement au club en bus. Son vélo est réparé pour cette semaine seulement."}
        </LessonExamples>
      ),
    },
    {
      title: "Deux façons de parler de Londres",
      content: (
        <LessonExamples
          examples={[
            { english: "I live in London.", meaning: "Sam présente son lieu de vie habituel." },
            { english: "I’m living in London for a month.", meaning: "Maya présente un séjour temporaire." },
          ]}
        >
          Sam habite Londres. Maya y séjourne le temps d’une mission. Le choix du présent dit comment chacun voit sa situation.
        </LessonExamples>
      )
    },
    {
      title: "Choisir selon le sens",
      content: (
        <LessonExamples
          examples={[
            { english: "We take the train every morning.", meaning: "C’est notre trajet habituel." },
            { english: "We’re taking the bus this week.", meaning: "Le trajet change provisoirement." },
          ]}
        >
          Pour un fait, une habitude ou une opinion, le présent simple est souvent le bon choix. Pour une activité en train de se dérouler ou limitée à une période autour du présent, pense à be + -ing.
        </LessonExamples>
      )
    },
    {
      title: "Une situation temporaire",
      content: (
        <LessonExamples
          examples={[
            { english: "Sam works in a café.", meaning: "C’est son emploi habituel." },
            { english: "Sam is working at a festival this weekend.", meaning: "Ce travail concerne cette période précise." },
          ]}
        >
          Le même verbe peut décrire une habitude ou une activité temporaire. Se représenter la période aide à choisir.
        </LessonExamples>
      )
    },
    {
      title: "Quiz · Choisir le présent qui convient",
      content: (
        <Quiz
          title="Mission : Maîtriser les Nuances"
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Au moment où tu parles, Mina goûte une sauce pour vérifier le sel. Que raconte « Mina is tasting the sauce » ?",
              options: ["Elle participe à une dégustation en cours.", "La sauce a un goût salé quelle que soit la personne.", "C’est son repas habituel.", "Mina décrit le goût habituel de la recette à quelqu’un."],
              correctAnswer: 0,
              explanation: "Taste peut nommer l’action volontaire de goûter. Ici le continu décrit cette action.",
            },
            {
              id: 2,
              reviewSection: 0,
              question: "Quelle observation explique « Jo takes the bus to the club. » ?",
              options: ["Le déplacement à vélo est présenté comme temporaire.", "Le trajet habituel intéresse la personne qui parle.", "Le trajet en bus est déjà terminé aujourd’hui.", "Le trajet en bus est seulement prévu pour la semaine prochaine."],
              correctAnswer: 1,
              explanation: "Demande d’abord si tu présentes une habitude ou la situation du moment. Un verbe d’état comme know décrit habituellement ce que l’on sait au présent simple.",
            },
            {
              id: 3,
              reviewSection: 1,
              question: "She ___ (live) in New York. It's her home.",
              options: ["is living", "live", "lives", "living"],
              correctAnswer: 2,
              explanation: "C'est son domicile fixe (Permanent / Racines). ➔ Simple.",
            },
            {
              id: 4,
              reviewSection: 2,
              question: "Look! The bus ___ (come)!",
              options: ["comes", "coming", "is coming", "come"],
              correctAnswer: 2,
              explanation: "'Look!' indique une action visible EN COURS. ➔ Continuous.",
            },
            {
              id: 5,
              reviewSection: 2,
              question: "I ___ (think) you are right.",
              options: ["am thinking", "think", "thinks", "thinking"],
              correctAnswer: 1,
              explanation: "Ici 'think' = avoir une opinion (État). Si c'était 'réfléchir' (action), on pourrait dire 'I am thinking'.",
            },
            {
              id: 6,
              reviewSection: 2,
              question: "Il loge provisoirement à l’hôtel pendant les travaux. This week he ___ at the Hilton.",
              options: ["stays", "is staying", "stay", "staying"],
              correctAnswer: 1,
              explanation: "This week et le contexte des travaux présentent un hébergement temporaire. Is staying convient.",
            },
            {
              id: 7,
              reviewSection: 2,
              question: "Water ___ (boil) at 100°C.",
              options: ["is boiling", "boils", "boil", "boiling"],
              correctAnswer: 1,
              explanation: "Vérité scientifique générale (Toujours vrai). ➔ Simple.",
            },
            {
              id: 8,
              reviewSection: 2,
              question: "Quelqu’un te fixe en ce moment. Why ___ you ___ at me like that?",
              options: ["do / look", "are / looking", "is / looking", "do / looking"],
              correctAnswer: 1,
              explanation: "Action en cours : tu es en train de me regarder maintenant.",
            },
            {
              id: 9,
              reviewSection: 0,
              question: "Lequel décrit une connaissance actuelle d’un itinéraire ?",
              options: ["I’m finding my way to the station.", "I know the way to the station.", "I usually follow Jo to the station.", "I’m looking for the way to the station."],
              correctAnswer: 1,
              explanation: "Know présente une connaissance. Finding my way décrit une recherche en cours.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Jo prend habituellement le bus. Son ami lui prête un vélo pour cette semaine. Quel message annonce ce changement provisoire ?",
              options: ["Jo takes the bus to the club.", "Jo is cycling to the club this week.", "Jo sold his bike last week.", "Jo left her bike at the club last Saturday."],
              correctAnswer: 1,
              explanation: "Is cycling et this week présentent le vélo comme une solution temporaire. Takes the bus décrit ici l’habitude.",
            },
          ]}
        />
      ),
    },
  ],
};