import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course23: LessonContent = {
    courseNumber: 23,
    title: "La Durée : FOR vs SINCE",
    objective: "Distinguer le début d’une situation, sa durée et un événement terminé.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Repère les trois moments dans l’ordre lundi → mercredi → jeudi. Since désigne le début, for une durée, ago situe un événement en remontant depuis le moment où l’on parle."}
          examples={[
            { english: "I’ve been here since Monday.", meaning: "Mercredi, Monday est le point de départ. Le séjour continue." },
            { english: "I stayed there for three days.", meaning: "Vendredi, for mesure la durée du séjour terminé." },
          ]}
        >
          {"Lina arrive lundi et repart jeudi à la même heure. Mercredi elle est encore là. Vendredi elle raconte son séjour terminé."}
        </LessonExamples>
      ),
    },
        {
            title: "Une durée ou un point de départ ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "We’ve been here for two hours.", meaning: "Imagine un segment long de deux heures." },
                  { english: "We’ve been here since nine o’clock.", meaning: "Neuf heures est le point de départ." },
                ]}
              >
                For mesure une longueur de temps. Since part d’un repère. Place les deux expressions sur une même ligne du temps.
              </LessonExamples>
            )
        },
        {
            title: "Traduire « depuis »",
            content: (
              <LessonExamples
                examples={[
                  { english: "I’ve been here for three days.", meaning: "Three days est une durée." },
                  { english: "I’ve been here since Monday.", meaning: "Monday en situe le début." },
                ]}
              >
                Repère si le complément donne la longueur de la période ou le moment où elle commence.
              </LessonExamples>
            )
        },
        {
            title: "For, since ou ago ?",
            content: (
              <LessonExamples
                examples={[
                  { english: "I lived there for two years, then I moved.", meaning: "Le séjour est terminé." },
                  { english: "I’ve lived here for two years.", meaning: "J’habite toujours ici." },
                  { english: "I moved here two years ago.", meaning: "Le déménagement est daté." },
                ]}
              >
                For mesure une durée dans le passé, le présent ou l’avenir. Since donne le départ d’une période. Ago situe un événement par rapport à maintenant.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Situer le début et la durée",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Quelle observation explique « I’ve been here since Monday. » ?",
                        options: ["Vendredi, for mesure la durée du séjour terminé.", "Mercredi, Monday est le point de départ. Le séjour continue.", "Le séjour s’est terminé avant lundi."],
                        correctAnswer: 1,
                        explanation: "Repère les trois moments dans l’ordre lundi → mercredi → jeudi. Since désigne le début, for une durée, ago situe un événement en remontant depuis le moment où l’on parle.",
                      },
                      {
                        id: 2,
                        reviewSection: 3,
                        question: "I have lived in London ___ 2010.",
                        options: ["since", "for", "during"],
                        correctAnswer: 0,
                        explanation: "2010 = Une date sur le calendrier (Punaise) = SINCE.",
                      },
                      {
                        id: 3,
                        reviewSection: 1,
                        question: "It has been raining ___ I got up.",
                        options: ["since", "for", "during"],
                        correctAnswer: 0,
                        explanation: "'I got up' (mon réveil) est un point précis dans le temps = SINCE.",
                      },
                      {
                        id: 4,
                        reviewSection: 1,
                        question: "He has been waiting ___ a long time.",
                        options: ["since", "for", "ago"],
                        correctAnswer: 1,
                        explanation: "'A long time' est une durée mesurable (même si floue) = FOR.",
                      },
                      {
                        id: 5,
                        reviewSection: 2,
                        question: "I have been working here ___ April.",
                        options: ["since", "for", "ago"],
                        correctAnswer: 0,
                        explanation: "April = Un mois du calendrier = SINCE.",
                      },
                      {
                        id: 6,
                        reviewSection: 3,
                        question: "Kelly has been married ___ three years.",
                        options: ["since", "for", "during"],
                        correctAnswer: 1,
                        explanation: "Three years = Quantité = FOR.",
                      },
                      {
                        id: 7,
                        reviewSection: 3,
                        question: "Noa a vécu à Bath de 2010 à 2013. Quelle phrase mesure son séjour terminé ?",
                        options: ["Noa lived in Bath for three years.", "Noa has lived in Bath since 2013.", "Noa moved to Bath three years from now."],
                        correctAnswer: 0,
                        explanation: "For mesure une durée, y compris au prétérit.",
                      },
                      {
                        id: 8,
                        reviewSection: 2,
                        question: "We haven't seen them ___ ages.",
                        options: ["since", "for", "ago"],
                        correctAnswer: 1,
                        explanation: "'Ages' (des lustres) est considéré comme une durée = FOR.",
                      },
                      {
                        id: 9,
                        reviewSection: 0,
                        question: "Lina arrive lundi à 14 h et repart jeudi à 14 h. Le vendredi, quelle phrase peut-elle employer pour raconter combien de temps a duré son séjour ?",
                        options: ["I stayed there for three days.", "I’ve been here since Monday.", "I’ll stay for three days next month."],
                        correctAnswer: 0,
                        explanation: "De lundi 14 h à jeudi 14 h, trois jours se sont écoulés. Stayed situe le séjour dans le passé et for three days en donne la durée.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "Le stage a commencé lundi et continue mercredi. Quel énoncé indique son point de départ ?",
                        options: ["We stayed for two days last year.", "We’ve been here since Monday.", "We arrived two hours ago."],
                        correctAnswer: 1,
                        explanation: "Since introduit ici le début d’une situation encore en cours.",
                      },
                    ]}
                />
            )
        }
    ]
};