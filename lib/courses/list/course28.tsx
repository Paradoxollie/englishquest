import { LessonExamples } from "@/components/courses/lesson-examples";
import { LessonContent } from "@/lib/courses/types";
import { Quiz } from "@/components/courses/quiz";

export const course28: LessonContent = {
    courseNumber: 28,
    title: "Expertise : Futur & Prédictions",
    objective: "Faire une prévision en distinguant un indice déjà visible et ton propre jugement.",
    sections: [
    {
      title: "Observer et choisir",
      content: (
        <LessonExamples note={"Une même prévision peut se dire avec will ou going to. Le choix dépend aussi de la façon de présenter l’indice ou le jugement. La forme seule ne prouve rien sur l’issue."}
          examples={[
            { english: "That ball is going to land in the water!", meaning: "Mo met en avant ce qu’il voit déjà." },
            { english: "I think our team will win tomorrow.", meaning: "Lee présente son jugement sur l’avenir." },
          ]}
        >
          {"Le ballon roule vers une flaque. Mo le voit arriver. Lee donne une opinion sur le match de demain, sans autre indice."}
        </LessonExamples>
      ),
    },
        {
            title: "À l’arrêt de bus",
            content: (
              <LessonExamples
                examples={[
                  { english: "We’re going to miss the bus.", meaning: "Son pronostic s’appuie sur les portes qui se ferment." },
                  { english: "I think we’ll miss the bus.", meaning: "Elle donne son avis sur l’issue de la scène." },
                ]}
              >
                Il reste deux minutes avant le départ. Le bus ferme déjà ses portes. Comment Maya interprète-t-elle ce qu’elle voit ?
              </LessonExamples>
            )
        },
        {
            title: "Pendant le match",
            content: (
              <LessonExamples
                examples={[
                  { english: "Look how well they’re playing. They’re going to win.", meaning: "Tu montres un élément qui te frappe maintenant." },
                  { english: "I think they’ll win. They’re usually strong in the second half.", meaning: "Tu donnes une opinion sur la suite." },
                ]}
              >
                Le score est serré. Deux personnes peuvent anticiper la même victoire tout en présentant des raisons différentes.
              </LessonExamples>
            )
        },
        {
            title: "Expliquer ton pronostic",
            content: (
              <LessonExamples
                examples={[
                  { english: "The glass is slipping. It’s going to break!", meaning: "Tu avertis la personne qui le tient." },
                  { english: "I think it’ll be a long journey. It’s Friday evening.", meaning: "Tu partages une prévision avec un ami." },
                ]}
              >
                Une courte justification donne du sens à will comme à going to. Pense à la personne à qui tu t’adresses.
              </LessonExamples>
            )
        },
        {
            title: "Quiz · Faire une prévision",
            content: (
                <Quiz
                    questions={[
                      {
                        id: 1,
                        reviewSection: 0,
                        question: "Des nuages d’orage s’amoncellent. Quelle réplique fait de ce signe visible la raison d’une prévision ?",
                        options: ["Look at those clouds! It’s going to rain.", "I always carry an umbrella.", "It rained last Saturday."],
                        correctAnswer: 0,
                        explanation: "Le locuteur attire l’attention sur un indice avant d’annoncer la pluie.",
                      },
                      {
                        id: 2,
                        reviewSection: 0,
                        question: "« I think the game will be close. » Que fait le locuteur ?",
                        options: ["Il donne son pronostic.", "Il promet d’arbitrer le match.", "Il communique le score final officiel."],
                        correctAnswer: 0,
                        explanation: "I think présente une opinion sur un événement à venir.",
                      },
                      {
                        id: 3,
                        reviewSection: 0,
                        question: "Quelle observation explique « That ball is going to land in the water! » ?",
                        options: ["Lee présente son jugement sur l’avenir.", "Le ballon est déjà sorti sec de la flaque.", "Mo met en avant ce qu’il voit déjà."],
                        correctAnswer: 2,
                        explanation: "Une même prévision peut se dire avec will ou going to. Le choix dépend aussi de la façon de présenter l’indice ou le jugement. La forme seule ne prouve rien sur l’issue.",
                      },
                      {
                        id: 4,
                        reviewSection: 3,
                        question: "Que fait « I believe robots will change our lives » ?",
                        options: ["La personne exprime une opinion sur l’avenir.", "La personne confirme un rendez-vous.", "La personne décrit un fait achevé."],
                        correctAnswer: 0,
                        explanation: "I believe donne le point de vue de la personne sur une évolution future.",
                      },
                      {
                        id: 5,
                        reviewSection: 0,
                        question: "La tasse penche au bord de la table. Quel message avertit d’un risque immédiat ?",
                        options: ["Look! That cup is going to fall.", "I’ll wash the cup for you.", "I’m buying cups tomorrow."],
                        correctAnswer: 0,
                        explanation: "L’indice visible motive la prévision de chute.",
                      },
                      {
                        id: 6,
                        reviewSection: 0,
                        question: "Quel indice justifie « That child is going to fall » ?",
                        options: ["His shoelace is caught and he’s losing his balance.", "He fell once last year.", "He likes playing outside."],
                        correctAnswer: 0,
                        explanation: "L’enfant perd l’équilibre maintenant.",
                      },
                      {
                        id: 7,
                        reviewSection: 0,
                        question: "Le journaliste estime que la demande augmentera. Quelle formulation lui attribue ce pronostic ?",
                        options: ["The reporter thinks demand will rise.", "The reporter promises to buy every ticket.", "The reporter sold the last ticket."],
                        correctAnswer: 0,
                        explanation: "Thinks annonce une analyse de l’avenir.",
                      },
                      {
                        id: 8,
                        reviewSection: 0,
                        question: "Deux élèves prédisent la pluie avec will et going to. Que doit-on connaître pour interpréter leur choix ?",
                        options: ["Le contexte et le point de vue qu’ils veulent mettre en avant.", "Le nombre de syllabes du mot rain.", "La seule couleur de leurs vêtements."],
                        correctAnswer: 0,
                        explanation: "Les deux formes peuvent être possibles. Un indice présent ou un jugement personnel oriente le choix.",
                      },
                      {
                        id: 9,
                        reviewSection: 1,
                        question: "Quelle phrase donne une raison observable à la prédiction ?",
                        options: ["She’s going to faint. She’s gone very pale.", "She fainted last year.", "Did she feel better?"],
                        correctAnswer: 0,
                        explanation: "Le teint très pâle est l’indice sur lequel s’appuie la prédiction.",
                      },
                      {
                        id: 10,
                        reviewSection: 0,
                        question: "À la veille du match, Lee donne son pronostic personnel sur le vainqueur. Quel message peux-tu lui attribuer ?",
                        options: ["I think our team will win tomorrow.", "That ball is going to land in the water!", "I’ve already seen the final score."],
                        correctAnswer: 0,
                        explanation: "I think our team will win tomorrow annonce une opinion sur le match. La prédiction concernant le ballon provient d’un indice visible et porte sur un autre événement.",
                      },
                    ]}
                />
            )
        }
    ]
};