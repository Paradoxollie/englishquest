import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course20: LessonContent = {
  courseNumber: 20,
  title: "Lier ses idées (Logical Connectors)",
  objective: "Expliquer une cause, une conséquence et un contraste dans un même message.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"However relie aussi des idées opposées entre deux phrases. The bus was late. However, I arrived on time. As soon as indique le moment dans I called as soon as I arrived."}
          examples={[
            { english: "I walked because the bus was late. The bus was late, so I walked.", meaning: "Because introduit la raison. So introduit ce qui en résulte." },
            { english: "The bus was late, but I arrived on time.", meaning: "But annonce un fait qui déjoue l’attente." },
          ]}
        >
          {"Le bus était en retard. Le club était proche. Explique une cause, une conséquence puis un contraste à un ami."}
        </LessonExamples>
      ),
    },
    {
      title: "Donner une raison avec because",
      content: (
        <LessonExamples
          examples={[
            { english: "Maya walked home because she missed the bus.", meaning: "Elle est rentrée à pied parce qu’elle a raté le bus." },
            { english: "She was late because of the traffic.", meaning: "Après because of, on trouve ici le nom traffic." },
          ]}
        >
          Maya rentre à pied après une sortie. Because introduit une proposition qui explique la cause, avec un sujet et un verbe.
        </LessonExamples>
      )
    },
    {
      title: "Enchaîner avec so",
      content: (
        <LessonExamples
          examples={[
            { english: "Maya missed the bus, so she walked home.", meaning: "Le trajet à pied est le résultat." },
            { english: "I was hungry, so I made a sandwich.", meaning: "La faim explique la préparation du sandwich." },
          ]}
        >
          Avec so, donne la cause en premier. La suite raconte ce qui en découle.
        </LessonExamples>
      )
    },
    {
      title: "Introduire une surprise avec although",
      content: (
        <LessonExamples
          examples={[
            { english: "Although it was raining, Maya walked home.", meaning: "Malgré la pluie, elle est rentrée à pied." },
            { english: "Maya walked home although it was raining.", meaning: "On peut commencer par le choix de Maya." },
          ]}
          note={"Despite peut introduire un nom, comme dans Despite the rain, Maya walked home."}
        >
          Although introduit une information qui rend la suite inattendue. La proposition avec although peut venir au début ou à la fin.
        </LessonExamples>
      )
    },
    {
      title: "Poser une condition",
      content: (
        <LessonExamples
          examples={[
            { english: "You can join us if you have a ticket.", meaning: "L’entrée dépend du billet." },
            { english: "We’ll walk unless it rains.", meaning: "On ira à pied sauf s’il pleut." },
            { english: "You can play as long as you follow the rules.", meaning: "L’autorisation dépend du respect des règles." },
          ]}
        >
          If introduit une condition. Unless exprime « sauf si ». As long as permet de poser une condition que l’on doit respecter.
        </LessonExamples>
      )
    },
    {
      title: "Prendre une précaution",
      content: (
        <LessonExamples
          examples={[
            { english: "Take a jacket in case it gets cold.", meaning: "Tu prends déjà la veste." },
            { english: "Put on your jacket if it gets cold.", meaning: "Tu l’enfileras si la température baisse." },
          ]}
        >
          In case exprime la raison de se préparer à quelque chose qui pourrait arriver.
        </LessonExamples>
      )
    },
    {
      title: "Dire « pendant que »",
      content: (
        <LessonExamples
          examples={[
            { english: "Dad was cooking while I was doing my homework.", meaning: "Les deux activités se recouvraient." },
          ]}
        >
          While ou as relient deux activités qui ont lieu en même temps.
        </LessonExamples>
      )
    },
    {
      title: "Préparer une explication orale",
      content: (
        <div className="eq-lesson-examples">
          <p>Avant de parler, écris deux faits sur deux lignes. Trace une flèche de la cause vers la conséquence. Tu peux commencer ton message par l’une ou l’autre ligne.</p>
          <p lang="en">The bridge was closed. We took the longer route.</p>
          <p>Annonce d’abord la décision aux voyageurs. Recommence en expliquant d’abord le problème. Garde la même relation entre les événements.</p>
          <details><summary>Comparer ma réponse</summary><p lang="en">We took the longer route because the bridge was closed. The bridge was closed, so we took the longer route.</p><p>Because introduit la raison du détour. So introduit ce que les voyageurs ont décidé en conséquence.</p></details>
          <details className="mt-3"><summary>Rappel d’un autre cours</summary><p>Un visiteur demande s’il doit acheter un billet. Reprends le cours 16 pour dire que c’est facultatif, puis ajoute la raison.</p><details><summary>Vérifier mon rappel</summary><p>You don’t have to buy a ticket because entry is free today.</p></details></details>
        </div>
      ),
    },
    {
      title: "Quiz · Relier deux idées",
      content: (
        <Quiz
          questions={[
            {
              id: 1,
              reviewSection: 0,
              question: "Quelle observation explique « I walked because the bus was late. The bus was late, so I walked. » ?",
              options: ["But annonce un fait qui déjoue l’attente.", "Because introduit la raison. So introduit ce qui en résulte.", "Le locuteur précise qui conduit le bus."],
              correctAnswer: 1,
              explanation: "However relie aussi des idées opposées entre deux phrases. The bus was late. However, I arrived on time. As soon as indique le moment dans I called as soon as I arrived.",
            },
            {
              id: 2,
              reviewSection: 0,
              question: "Le bus était en retard. Malgré cela, j’étais à l’heure. Quelle phrase transmet ce contraste ?",
              options: ["The bus was late because I was on time.", "The bus was late, but I was on time.", "I was late, so I missed the bus."],
              correctAnswer: 1,
              explanation: "But relie deux faits qui semblent aller dans des directions différentes.",
            },
            {
              id: 3,
              reviewSection: 4,
              question: "L’entrée est réservée aux détenteurs d’un billet. You can’t come in ___ you have a ticket.",
              options: ["unless", "if"],
              correctAnswer: 0,
              explanation: "Sauf si tu as un ticket. UNLESS contient l'idée de 'Except if'.",
            },
            {
              id: 4,
              reviewSection: 3,
              question: "We stayed home ___ the rain.",
              options: ["because", "because of", "as"],
              correctAnswer: 1,
              explanation: "'The rain' est un nom. Donc BECAUSE OF.",
            },
            {
              id: 5,
              reviewSection: 2,
              question: "Tu n’as pas mangé depuis ce matin. I was hungry, ___ I made a sandwich.",
              options: ["because", "although", "so"],
              correctAnswer: 2,
              explanation: "So introduit la conséquence de la faim.",
            },
            {
              id: 6,
              reviewSection: 1,
              question: "___ being tired, I ran.",
              options: ["Although", "Despite", "In spite"],
              correctAnswer: 1,
              explanation: "Verbe en -ING. Donc DESPITE (ou In spite OF).",
            },
            {
              id: 7,
              reviewSection: 1,
              question: "Explique pourquoi Maya est rentrée à pied. She walked home ___ she missed the last bus.",
              options: ["so", "because", "because of"],
              correctAnswer: 1,
              explanation: "Because est suivi du sujet she et du verbe missed.",
            },
            {
              id: 8,
              reviewSection: 3,
              question: "La journée était froide, pourtant la baignade a eu lieu. ___ it was cold, we went swimming.",
              options: ["Because of", "Although", "So"],
              correctAnswer: 1,
              explanation: "Although introduit la difficulté qui rend la baignade surprenante.",
            },
            {
              id: 9,
              reviewSection: 6,
              question: "Les deux activités avaient lieu en même temps. I was reading ___ Maya was cooking.",
              options: ["while", "so", "because of"],
              correctAnswer: 0,
              explanation: "While situe les deux activités dans la même période.",
            },
            {
              id: 10,
              reviewSection: 0,
              question: "Le bus est arrivé en retard. Ton entraîneur s’attend à ce que tu aies raté le début du match, pourtant tu étais là à temps. Quel message lui envoies-tu ?",
              options: ["I walked because the bus was late. The bus was late, so I walked.", "The bus was late, but I arrived on time.", "We stayed home because the match was cancelled."],
              correctAnswer: 1,
              explanation: "The bus was late, but I arrived on time exprime le résultat inattendu. Because introduirait une cause et so une conséquence attendue.",
            },
          ]}
        />
      )
    }
  ]
};
