import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course24: LessonContent = {
    courseNumber: 24,
    title: "Present Perfect Continuous : L'Action",
    objective: "Présenter soit une activité en cours, soit ce qu’elle a permis d’obtenir.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Une quantité peut figurer au continu dans I’ve been running five kilometres a day. Ce qui compte est la répétition de l’activité. Au simple, I’ve run five kilometres présente un total."}
          examples={[
            { english: "We’ve painted three signs.", meaning: "Le bilan porte sur les panneaux terminés." },
            { english: "Kim’s been painting signs all morning.", meaning: "La deuxième phrase s’intéresse à l’activité et peut expliquer les traces de peinture." },
          ]}
        >
          {"À l’atelier, nous avons peint trois panneaux terminés. Kim rentre avec les mains bleues après avoir peint toute la matinée."}
        </LessonExamples>
      ),
    },
        {
            title: "1. La Formation",
            content: (
                <div className="space-y-6">
                    <p className="text-slate-300">
                        Ce temps est comme une caméra qui zoome sur l&apos;action en cours ou qui vient juste de finir.
                    </p>

                    <div className="bg-slate-900 p-6 rounded-lg border-l-4 border-indigo-500">
                        <h4 className="text-indigo-400 font-bold mb-4 text-lg">HAVE/HAS + BEEN + V-ING</h4>

                        <div className="space-y-2 text-lg">
                            <p className="text-white">I <strong className="text-indigo-400">have been running</strong>.</p>
                            <p className="text-white">He <strong className="text-indigo-400">has been sleeping</strong>.</p>
                            <p className="text-white">They <strong className="text-indigo-400">have been waiting</strong>.</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: "Une activité et ses traces",
            content: (
              <LessonExamples
                examples={[
                  { english: "It’s been raining. The ground is wet.", meaning: "Il a pu cesser de pleuvoir." },
                  { english: "I’ve been working since eight. Can we take a break?", meaning: "La personne décrit l’activité qui l’occupe." },
                ]}
              >
                Le present perfect continu peut décrire une activité qui continue ou qui vient de s’arrêter. Les traces qu’elle laisse expliquent souvent pourquoi on en parle.
              </LessonExamples>
            )
        },
        {
            title: "Compter un résultat ou décrire une activité",
            content: (
              <LessonExamples
                examples={[
                  { english: "I’ve been running five kilometres every morning.", meaning: "La distance décrit chaque sortie d’une habitude répétée." },
                  { english: "I’ve run five kilometres today.", meaning: "Tu annonces le total parcouru aujourd’hui." },
                  { english: "I’ve written three emails. I’ve been writing emails all morning.", meaning: "La première phrase compte les messages terminés. La seconde décrit l’activité." },
                ]}
              >
                Une quantité est possible dans les deux formes. Le choix dépend de ce que tu veux mettre au premier plan.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Décrire une activité récente",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 2,
                        question: "Ton ami est essoufflé. Tu lui demandes quelle activité l’occupait. ___ you ___?",
                        options: ["Have / been running", "Has / running", "Are / been running"],
                        correctAnswer: 0,
                        explanation: "Le present perfect continu demande la cause de son essoufflement.",
                      },
                      {
                        id: 2,
                        reviewSection: 1,
                        question: "La fenêtre est en morceaux. Fais le bilan du dommage. Someone ___ that window.",
                        options: ["has broken", "has been breaking"],
                        correctAnswer: 0,
                        explanation: "La fenêtre est cassée (Résultat final visible, pas l'action en cours) = Simple.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "Fais le bilan actuel de cette perte. I ___ my keys and cannot open the door.",
                        options: ["have been losing", "have lost"],
                        correctAnswer: 1,
                        explanation: "Perdre n'est pas une activité qu'on fait 'pendant' une durée. C'est un résultat = Simple.",
                      },
                      {
                        id: 4,
                        reviewSection: 0,
                        question: "Quelle observation explique « We’ve painted three signs. » ?",
                        options: ["Le bilan porte sur les panneaux terminés.", "La deuxième phrase s’intéresse à l’activité et peut expliquer les traces de peinture.", "Le nombre de panneaux encore à peindre est connu."],
                        correctAnswer: 0,
                        explanation: "Une quantité peut figurer au continu dans I’ve been running five kilometres a day. Ce qui compte est la répétition de l’activité. Au simple, I’ve run five kilometres présente un total.",
                      },
                      {
                        id: 5,
                        reviewSection: 3,
                        question: "« I’ve been running five kilometres every morning. » Quel aspect est mis en avant ?",
                        options: ["Une activité répétée, même avec une distance chiffrée.", "Un seul total définitif pour toute la période.", "Un projet encore jamais commencé."],
                        correctAnswer: 0,
                        explanation: "Every morning répartit la distance sur plusieurs occasions. Une quantité peut accompagner le continu.",
                      },
                      {
                        id: 6,
                        reviewSection: 2,
                        question: "Tes vêtements sont terreux. Choisis la forme continue correcte. I ___ in the garden.",
                        options: ["have been working", "have working", "have been worked"],
                        correctAnswer: 0,
                        explanation: "Le sol sur les vêtements est un indice de l’activité récente.",
                      },
                      {
                        id: 7,
                        reviewSection: 0,
                        question: "Where is the book? I ___ it yet.",
                        options: ["haven't been finishing", "haven't finished", "didn’t finish"],
                        correctAnswer: 1,
                        explanation: "Négation d'accomplissement (fini ou pas) = Simple.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Tu as les mains couvertes d’encre après avoir écrit toute la matinée. Quelle phrase explique ces traces par l’activité ?",
                        options: ["I’ve been writing letters.", "I’m about to buy a pen.", "I wrote one letter last summer."],
                        correctAnswer: 0,
                        explanation: "Le continu met au premier plan l’activité récente qui explique les traces.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "It is the first time I ___ a car.",
                        options: ["have been driving", "have driven"],
                        correctAnswer: 1,
                        explanation: "La formule It is the first time présente ici le bilan d’une première expérience. Have driven convient.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Kim rentre les mains bleues. Tu veux expliquer ce qui l’a occupée toute la matinée. Le nombre de panneaux terminés est inconnu. Que dis-tu ?",
                        options: ["We’ve painted three signs.", "Kim’s been painting signs all morning.", "We’ll buy paint tomorrow."],
                        correctAnswer: 1,
                        explanation: "Kim’s been painting signs all morning explique les traces par une activité prolongée. We’ve painted three signs annoncerait un nombre de réalisations.",
                      },
                    ]}
                />
            )
        }
    ]
};