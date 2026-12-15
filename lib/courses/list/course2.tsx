import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course2: LessonContent = {
  courseNumber: 2,
  title: "L'Action en direct (Present Continuous)",
  objective: "Décrire ce qui se passe sous tes yeux et une activité temporaire qui s’étend sur plusieurs jours.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples
          examples={[
            { english: "I am reading. → I’m reading.", meaning: "Je suis en train de lire. Avec I (je), choisis am." },
            { english: "She is reading. → She’s reading.", meaning: "Elle lit. Avec he (il), she (elle) ou it (pour une chose, par exemple), choisis is." },
            { english: "We are reading. → We’re reading.", meaning: "Nous lisons. Avec you (tu ou vous), we (nous) ou they (ils ou elles), choisis are." },
          ]}
          note="Les deux formes de chaque phrase ont le même sens. À l’oral, tu entendras souvent la forme courte."
        >
          Pour décrire une action en cours, assemble trois blocs dans cet ordre. Commence par <strong>le sujet</strong>, la personne ou la chose dont tu parles. Ajoute <strong>am, is ou are</strong>, la forme de <span lang="en">be</span> qui va avec le sujet, puis <strong>le verbe en -ing</strong>. Essaie avec <span lang="en">read</span>, « lire ».
        </LessonExamples>
      ),
    },
    {
      title: "Maintenant et ces jours-ci",
      content: (
        <LessonExamples
          examples={[
            { english: "I’m fixing my bike now.", meaning: "Je répare mon vélo maintenant. La réparation est en cours pendant l’appel." },
            { english: "I’m reading a novel this month.", meaning: "Je lis un roman ce mois-ci. Le livre peut être fermé pendant l’appel. La lecture a commencé et elle n’est pas finie." },
          ]}
          note="Now veut dire « maintenant ». This month veut dire « ce mois-ci ». Dans les deux cas, l’activité est en cours."
        >
          L’action peut se dérouler sous tes yeux ou s’étaler sur plusieurs jours avec des pauses. Au téléphone, Liv te parle de deux activités. Repère les mots qui indiquent quand elles se déroulent.
        </LessonExamples>
      ),
    },
    {
      title: "Former le présent continu",
      content: (
        <LessonExamples
          examples={[
            { english: "They are not working. → They aren’t working.", meaning: "Ils ne sont pas en train de travailler. Are not peut se dire aren’t. De même, is not peut se dire isn’t." },
            { english: "You are sleeping. → Are you sleeping?", meaning: "Tu dors. → Est-ce que tu dors ? Are passe devant you." },
            { english: "No, I’m not. I’m reading.", meaning: "Non, je ne dors pas. Je lis. Pour répondre, reprends la forme de be qui va avec I." },
            { english: "What are you doing?", meaning: "Qu’est-ce que tu fais ? What permet de demander quelle est l’action." },
          ]}
        >
          Pour dire non, ajoute <strong lang="en">not</strong> juste après <span lang="en">am, is</span> ou <span lang="en">are</span>. Pour poser une question, place <strong lang="en">am, is</strong> ou <strong lang="en">are</strong> devant le sujet. Pour demander ce que fait quelqu’un, ajoute <strong lang="en">what</strong> au début.
        </LessonExamples>
      ),
    },
    {
      title: "2. Les règles d’orthographe (-ing)",
      content: (
        <LessonExamples
          examples={[
            { english: "read → reading · fix → fixing", meaning: "Lire, réparer. Ajoute simplement -ing. On ne double ni le w, ni le x, ni le y." },
            { english: "make → making · dance → dancing", meaning: "Faire, danser. En général, enlève le e muet final avant d’ajouter -ing." },
            { english: "run → running · sit → sitting · swim → swimming", meaning: "Courir, s’asseoir, nager. Pour un verbe d’une syllabe qui finit par une seule voyelle brève suivie d’une seule consonne, on double généralement cette consonne." },
            { english: "lie → lying", meaning: "Être allongé. Remplace la terminaison -ie par un y, puis ajoute -ing." },
          ]}
        >
          En général, ajoute <strong>-ing</strong> au verbe. Regarde d’abord sa terminaison pour savoir s’il faut aussi retirer le e muet, doubler la consonne finale ou remplacer -ie par y.
        </LessonExamples>
      ),
    },
    {
      title: "Un état ou une activité",
      content: (
        <LessonExamples
          examples={[
            { english: "I want a camera.", meaning: "Je veux un appareil photo. C’est un souhait." },
            { english: "I love you.", meaning: "Je t’aime. C’est un sentiment durable." },
            { english: "I think this book is great.", meaning: "Je trouve ce livre super. Je donne mon avis." },
            { english: "I’m thinking about the ending.", meaning: "Je réfléchis à la fin du livre. C’est ce que je fais en ce moment." },
          ]}
        >
          Pour décrire un état, un souhait ou un sentiment durable, on utilise généralement le présent simple. Dans les trois premières phrases, après <strong lang="en">I</strong> (« je »), garde le verbe tel quel. Avec <span lang="en">think</span>, le sens change selon que tu donnes ton avis ou que tu es en train de réfléchir.
        </LessonExamples>
      ),
    },
    {
      title: "Quiz · Décrire une action en cours",
      content: (
        <Quiz
          title="Mission : Le Direct"
          questions={[
            {
              id: 1,
              reviewSection: 1,
              question: "Quelle observation explique « I’m fixing my bike now. » ?",
              options: ["La lecture est temporaire, même si le livre est fermé pendant l’appel.", "La réparation est en cours pendant l’appel.", "Le vélo appartient à quelqu’un d’autre.", "La personne explique à quelle fréquence elle fait réparer son vélo."],
              correctAnswer: 1,
              explanation: "Now veut dire « maintenant ». Liv est en train de réparer son vélo pendant l’appel.",
            },
            {
              id: 2,
              reviewSection: 0,
              question: "Complète : Look! She ___ (watch) TV right now.",
              options: ["is watching", "are watching", "watches", "is watch"],
              correctAnswer: 0,
              explanation: "Look! signifie « Regarde ! » et right now signifie « en ce moment même ». Avec she, choisis is, puis ajoute watching.",
            },
            {
              id: 3,
              reviewSection: 3,
              question: "Orthographe : Comment écrire 'Run' au continu ?",
              options: ["Runing", "Running", "Runnning", "Runeing"],
              correctAnswer: 1,
              explanation: "Run a une seule syllabe. Le u bref est suivi d’un seul n. On double ce n avant d’ajouter -ing, ce qui donne running.",
            },
            {
              id: 4,
              reviewSection: 3,
              question: "Choisis la forme correcte :",
              options: ["We are makeing a cake", "We are making a cake", "We is making a cake", "We making a cake"],
              correctAnswer: 1,
              explanation: "Avec we, choisis are. Enlève le e muet de make avant d’ajouter -ing. Tu obtiens « We are making a cake. »",
            },
            {
              id: 5,
              reviewSection: 4,
              question: "Un camarade demande ce que tu souhaites pour ton anniversaire. Quelle réponse présente ton souhait de façon naturelle ?",
              options: ["I own a camera.", "I want a camera.", "I’m using a camera.", "I already have a camera."],
              correctAnswer: 1,
              explanation: "I want a camera signifie « Je veux un appareil photo ». Want exprime un souhait. Own indique une possession et use une activité.",
            },
            {
              id: 6,
              reviewSection: 2,
              question: "Question : ___ you ___ ?",
              options: ["Do / sleeping", "Are / sleeping", "Is / sleeping", "Are / sleep"],
              correctAnswer: 1,
              explanation: "Avec you, choisis are. Place are devant le sujet et garde sleeping après lui. Tu obtiens « Are you sleeping? »",
            },
            {
              id: 7,
              reviewSection: 2,
              question: "Au téléphone, tu précises qu’ils ne sont pas en train de travailler. Quelle phrase convient ?",
              options: ["They not working", "They aren't working", "They don't working", "They isn't working"],
              correctAnswer: 1,
              explanation: "Place not après are. They are not working se raccourcit en They aren’t working.",
            },
            {
              id: 8,
              reviewSection: 4,
              question: "Pourquoi évite-t-on 'I am loving you' pour dire 'je t'aime' ?",
              options: ["Parce que love exprime généralement un état ou un sentiment", "Parce que le sujet I est interdit", "Parce que love n'existe pas", "Parce que am doit toujours être suivi de a"],
              correctAnswer: 0,
              explanation: "Pour un sentiment durable, on dit généralement « I love you ». Dans « I’m loving this! », on insiste sur le plaisir que l’on prend en ce moment.",
            },
            {
              id: 9,
              reviewSection: 1,
              question: "Le livre est fermé pendant la récréation. Nina dit « I’m reading it this month ». Que comprend-on ?",
              options: ["Elle le lit nécessairement à cette seconde.", "Elle est en train de le lire sur une période plus longue.", "Elle l’a terminé le mois dernier.", "Elle a terminé le livre avant le début du mois."],
              correctAnswer: 1,
              explanation: "This month signifie « ce mois-ci ». Nina a commencé le livre et elle peut faire une pause avant de le reprendre.",
            },
            {
              id: 10,
              reviewSection: 1,
              question: "Liv a refermé son livre pour répondre au téléphone. Son amie demande quelle lecture l’occupe ce mois-ci. Que répond Liv ?",
              options: ["I’m fixing my bike now.", "I’m reading a novel this month.", "I read the news every day.", "I finished the novel last month."],
              correctAnswer: 1,
              explanation: "A novel signifie « un roman ». This month situe la lecture sur une période plus longue que l’appel.",
            },
          ]}
        />
      ),
    },
  ],
};
