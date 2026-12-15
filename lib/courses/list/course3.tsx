import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course3: LessonContent = {
  courseNumber: 3,
  title: "La Routine et les Faits (Present Simple)",
  objective: "Parler de tes habitudes, décrire celles de quelqu’un et poser une question pour vérifier un horaire.",
  sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples
          examples={[
            { english: "I play tennis every Saturday.", meaning: "Je joue au tennis tous les samedis. Avec I (je), garde play." },
            { english: "She plays tennis every Saturday.", meaning: "Elle joue au tennis tous les samedis. Avec she (elle), ajoute un s à play." },
          ]}
          note="Dis les deux phrases à voix haute. Garde le même jour et la même activité. Seuls le sujet et la fin du verbe changent."
        >
          Pour parler d’une <strong>habitude</strong>, utilise le présent simple. Commence par le sujet, la personne ou la chose dont tu parles. Ajoute le verbe dans sa forme de base avec <span lang="en">I, you, we, they</span>. Avec <span lang="en">he, she, it</span>, ajoute généralement <strong>-s</strong> au verbe. Pour essayer, retiens <span lang="en">play</span> (jouer) et <span lang="en">every Saturday</span> (tous les samedis).
        </LessonExamples>
      ),
    },
    {
      title: "Parler de sa journée",
      content: (
        <LessonExamples
          examples={[
            { english: "We walk to school.", meaning: "Nous allons à l’école à pied. C’est notre trajet habituel." },
            { english: "Lee closes the club on Wednesdays.", meaning: "Lee ferme le club le mercredi. Lee est une seule personne, donc close prend un s." },
            { english: "Water boils at 100 degrees.", meaning: "L’eau bout à 100 °C à pression normale. Water se reprend par it. Boil prend un s." },
          ]}
          note="On Wednesday désigne un mercredi. On Wednesdays, avec un s au jour, veut dire « le mercredi, tous les mercredis »."
        >
          Le présent simple sert aussi à donner <strong>un horaire régulier</strong> ou à énoncer <strong>un fait général</strong>. Un prénom ou un nom au singulier peut prendre la place de <span lang="en">he, she</span> ou <span lang="en">it</span>. Même règle pour le verbe. Tu vas lire <span lang="en">walk</span> (marcher), <span lang="en">close</span> (fermer) et <span lang="en">boil</span> (bouillir).
        </LessonExamples>
      ),
    },
    {
      title: "1. La Formule (Formation)",
      content: (
        <div className="space-y-6">
          <LessonExamples
            examples={[
              { english: "I don’t play tennis.", meaning: "Je ne joue pas au tennis. Don’t est la forme courte de do not." },
              { english: "She doesn’t play tennis.", meaning: "Elle ne joue pas au tennis. Doesn’t est la forme courte de does not. Le s est déjà dans does." },
            ]}
          >
            Pour <strong>dire non</strong> avec un verbe comme <span lang="en">play</span>, place <strong lang="en">don’t</strong> après <span lang="en">I, you, we, they</span> ou <strong lang="en">doesn’t</strong> après <span lang="en">he, she, it</span>. Ajoute le verbe à sa base, sans -s.
          </LessonExamples>
          <LessonExamples
            examples={[
              { english: "Do you play tennis? — Yes, I do.", meaning: "Est-ce que tu joues au tennis ? Oui. Tu réponds en parlant de toi, avec I." },
              { english: "Does she play tennis? — No, she doesn’t.", meaning: "Est-ce qu’elle joue au tennis ? Non. Avec she, la question et la réponse utilisent does." },
              { english: "Does Lee close the club on Wednesdays?", meaning: "Est-ce que Lee ferme le club le mercredi ? Does porte la marque de la troisième personne. Il reste close." },
              { english: "Where does she live?", meaning: "Où habite-t-elle ? Where demande le lieu. Live veut dire « habiter »." },
            ]}
            note="Avec be (être), reprends les formes du premier cours. She is ready. → Is she ready? Elle est prête. → Est-elle prête ?"
          >
            Pour <strong>poser une question</strong>, commence par <strong lang="en">Do</strong> ou <strong lang="en">Does</strong> selon le sujet. Ajoute le sujet, puis la base du verbe. Dans une réponse courte, reprends cet auxiliaire, le petit mot qui aide à poser la question. Pour demander où, place <span lang="en">where</span> tout au début.
          </LessonExamples>
        </div>
      ),
    },
    {
      title: "He, she et it",
      content: (
        <LessonExamples
          examples={[
            { english: "play → plays · She plays tennis.", meaning: "Elle joue au tennis. Avant le y, il y a une voyelle. Garde le y et ajoute s." },
            { english: "watch → watches · He watches birds.", meaning: "Il observe les oiseaux. Après -ch, ajoute -es." },
            { english: "try → tries · He tries very hard.", meaning: "Il fait beaucoup d’efforts. Après la consonne r, le y devient -ies." },
            { english: "Does he watch birds? — Yes, he does.", meaning: "Est-ce qu’il observe les oiseaux ? Oui. Does porte déjà la marque de la troisième personne." },
          ]}
          note="Retiens aussi go → goes (aller), do → does (faire) et have → has (avoir). Après can (pouvoir), garde la base du verbe. He can swim veut dire « Il sait nager »."
        >
          À l’affirmatif, avec <span lang="en">he, she, it</span>, ajoute en général <strong>-s</strong>. Après <strong>-s, -sh, -ch, -x</strong> ou <strong>-z</strong>, on ajoute le plus souvent <strong>-es</strong>. Si le verbe finit par une consonne suivie d’un <strong>y</strong>, remplace le y par <strong>-ies</strong>. Compare <span lang="en">play</span> (jouer), <span lang="en">watch</span> (observer) et <span lang="en">try</span> (essayer).
        </LessonExamples>
      ),
    },
    {
      title: "Dire à quelle fréquence",
      content: (
        <div className="space-y-4">
          <LessonExamples
            examples={[
              { english: "She usually walks to school.", meaning: "D’habitude, elle va à l’école à pied. Usually vient avant walks." },
              { english: "I don’t usually wake up early.", meaning: "En général, je ne me réveille pas tôt. Usually se place entre don’t et wake up." },
              { english: "I am never late.", meaning: "Je ne suis jamais en retard. Never vient après am. Ce mot suffit pour dire « jamais »." },
              { english: "Sometimes I walk to school.", meaning: "Parfois, je vais à l’école à pied. Sometimes peut aussi se placer au début." },
            ]}
            note="À toi de jouer. Dis en anglais « Elle joue au tennis le samedi ». Demande ensuite si elle joue le samedi. Essaie avant de vérifier."
          >
            Pour préciser le rythme, place le mot de fréquence <strong>devant le verbe principal</strong> ou <strong>après am, is, are</strong>. Du plus fréquent au plus rare, retiens <span lang="en">always</span> (toujours), <span lang="en">usually</span> (d’habitude), <span lang="en">often</span> (souvent), <span lang="en">sometimes</span> (parfois), <span lang="en">rarely</span> (rarement) et <span lang="en">never</span> (jamais).
          </LessonExamples>
          <details className="eq-lesson-examples">
            <summary className="cursor-pointer">Vérifier mes deux phrases</summary>
            <p lang="en">She play<strong>s</strong> tennis on Saturdays.</p>
            <p lang="en"><strong>Does</strong> she play tennis on Saturdays?</p>
            <p>As-tu mis le s une seule fois ? Dans la première phrase, écoute la fin de <span lang="en">plays</span>. Dans la question, c’est <span lang="en">does</span> qui porte cette marque.</p>
          </details>
        </div>
      ),
    },
    {
      title: "Quiz · Parler des habitudes",
      content: (
        <Quiz
          title="Les habitudes de Lee"
          questions={[
            {
              id: 1,
              reviewSection: 1,
              question: "Quelle observation explique « Lee closes the club on Wednesdays. » ?",
              options: ["Dans la question, does porte cette marque.", "Le verbe porte le -s de la troisième personne.", "Lee ferme exceptionnellement le club juste maintenant.", "Lee donne la date d’une fermeture exceptionnelle ce mercredi."],
              correctAnswer: 1,
              explanation: "Lee désigne une seule personne. Dans cette affirmation, close prend un s. On Wednesdays indique une habitude.",
            },
            {
              id: 2,
              reviewSection: 1,
              question: "Water ___ at 100 degrees.",
              options: ["boil", "boils", "is boiling", "boiling"],
              correctAnswer: 1,
              explanation: "Water se reprend par it. Pour énoncer un fait général, ajoute un s à boil. Water boils signifie « L’eau bout ».",
            },
            {
              id: 3,
              reviewSection: 2,
              question: "I ___ usually wake up early.",
              options: ["don't", "doesn't", "not", "am not"],
              correctAnswer: 0,
              explanation: "Avec I, place don’t devant usually et garde wake up à sa base. « En général, je ne me réveille pas tôt. »",
            },
            {
              id: 4,
              reviewSection: 3,
              question: "Que fait 'He' avec le verbe 'Watch' ?",
              options: ["He watchs", "He watchies", "He watches", "He watch"],
              correctAnswer: 2,
              explanation: "Watch se termine par -ch. À l’affirmatif avec he, ajoute -es. He watches signifie « Il regarde ».",
            },
            {
              id: 5,
              reviewSection: 2,
              question: "___ you speak English?",
              options: ["Are", "Do", "Does", "Is"],
              correctAnswer: 1,
              explanation: "Pour demander « Parles-tu anglais ? », utilise Do avec you. Le verbe speak garde sa forme de base.",
            },
            {
              id: 6,
              reviewSection: 3,
              question: "He ___ (try) very hard.",
              options: ["trys", "tries", "tryes", "trying"],
              correctAnswer: 1,
              explanation: "Juste avant le y de try, on trouve une consonne. Avec he, remplace le y par -ies. He tries very hard signifie « Il fait beaucoup d’efforts ».",
            },
            {
              id: 7,
              reviewSection: 2,
              question: "Where ___ she live?",
              options: ["do", "does", "is", "are"],
              correctAnswer: 1,
              explanation: "Where signifie « où ». Avec she, place does avant le sujet et garde live à sa base. « Où habite-t-elle ? »",
            },
            {
              id: 8,
              reviewSection: 4,
              question: "I ___ never late.",
              options: ["am", "do", "have", "go"],
              correctAnswer: 0,
              explanation: "« Je ne suis jamais en retard » se dit I am never late. Avec le verbe be, never se place après am.",
            },
            {
              id: 9,
              reviewSection: 2,
              question: "Au sujet d’une habitude de Lee, tu vérifies « Lee watches birds on Sundays ». Quelle question conserve le sujet et l’activité ?",
              options: ["Does Lee watch birds on Sundays?", "Do the birds watch Lee on Sundays?", "Does Lee watch the news on Sundays?", "What does Lee watch on Sundays?"],
              correctAnswer: 0,
              explanation: "Lee observe les oiseaux le dimanche. Pour vérifier cette habitude, commence par Does Lee et garde watch à sa base.",
            },
            {
              id: 10,
              reviewSection: 2,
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
