import { EditorialReading } from "@/components/courses/editorial-reading";
import { LessonExamples } from "@/components/courses/lesson-examples";
import { Quiz } from "@/components/courses/quiz";
import type { LessonContent } from "@/lib/courses/types";

export const course69: LessonContent = {
  courseNumber: 69,
  title: "Réviser une argumentation pour son public",
  objective: "Réviser trois passages et expliquer comment chaque changement améliore le sens ou le ton.",
  sections: [
    {
      title: "Lire les sources",
      content: (
        <LessonExamples
          examples={[
            { english: "The organisers should publish the costs.", meaning: "Le responsable de l’action est désormais explicite." },
            { english: "Families cannot compare options without a price list.", meaning: "La révision dit ce qui pose concrètement problème." },
            { english: "Publishing the figures by Friday would allow time for questions.", meaning: "La proposition relie une échéance à son utilité." },
          ]}
        >
          {"Un éditorial dit « The volunteers met the organisers. They should publish the costs. It’s a disaster. » Le comité veut confier la publication aux organisateurs. Le seul problème établi est que les familles ignorent le prix."}
        </LessonExamples>
      ),
    },
    {
      title: "Choisir ses formulations",
      content: (
        <LessonExamples
          examples={[
            { english: "Staff were asked to send the notice yesterday.", meaning: "Were + participe passé forme le passif au prétérit pluriel." },
            { english: "The revision makes responsibility clear.", meaning: "Make + objet + adjectif décrit le résultat." },
            { english: "We need to know who will send the message.", meaning: "Who est sujet du verbe qui suit." },
            { english: "The editor replaced it with a specific noun.", meaning: "Replace X with Y désigne le remplacement." },
          ]}
        >
          {"Pour réviser, demande qui fait quoi, à partir de quel fait et pour quel destinataire. Une référence nominale précise évite l’ambiguïté de they. Remplace un jugement global par une conséquence vérifiable puis indique l’action demandée."}
        </LessonExamples>
      ),
    },
    {
      title: "Le journal du lycée",
      content: (
        <EditorialReading
          title={"Who is “they” in the school bulletin?"}
          text={"The draft bulletin reads, “The volunteers met the organisers. They should publish the costs. It's a disaster.” The committee intended the organisers to release the figures. A reader could reasonably take they to mean the volunteers or both groups. The description disaster supplies heat but no usable detail. Families currently have no price list and cannot compare their options. Naming the organiser, describing that consequence and suggesting a publication date turns a complaint into a request that somebody can answer."}
          question={"Révise les deux dernières phrases pour qu’on puisse identifier le responsable, le problème et une action."}
          feedback={"« Families cannot compare options without a price list. Could the organisers publish the figures by Friday? » On sait qui peut agir, ce qui manque et quand la réponse serait utile."}
        />
      ),
    },
    {
      title: "Quiz · Vérifier en contexte",
      content: (
        <Quiz questions={[
          {
            id: 1,
            reviewSection: 0,
            question: "The organisers should publish the costs. Families cannot compare options without a price list. Publishing the figures by Friday would allow time for questions. Qui doit publier les coûts d’après le dossier ?",
            options: ["The organisers.", "The volunteers alone.", "The families."],
            correctAnswer: 0,
            explanation: "Le mandat du comité désigne les organisateurs.",
          },
          {
            id: 2,
            reviewSection: 0,
            question: "The organisers should publish the costs. Families cannot compare options without a price list. Publishing the figures by Friday would allow time for questions. Quel problème précis remplace « It’s a disaster » ?",
            options: ["The building is unsafe.", "Families cannot compare prices without the figures.", "Every volunteer has resigned."],
            correctAnswer: 1,
            explanation: "Seule la difficulté de comparaison est étayée.",
          },
          {
            id: 3,
            reviewSection: 0,
            question: "The organisers should publish the costs. Families cannot compare options without a price list. Publishing the figures by Friday would allow time for questions. Quelle modification rend l’action vérifiable ?",
            options: ["Add three stronger adjectives.", "Remove every reference to the recipient.", "Name who will send which figures by what date."],
            correctAnswer: 2,
            explanation: "Un acteur, un objet et une échéance permettent de suivre la demande.",
          },
          {
            id: 4,
            reviewSection: 0,
            question: "« The club wrote to the school after it closed. » Quel renseignement faut-il préciser ?",
            options: ["Which institution closed.", "Whether wrote is past simple.", "Whether school can take an article."],
            correctAnswer: 0,
            explanation: "It peut reprendre deux noms singuliers.",
          },
          {
            id: 5,
            reviewSection: 0,
            question: "Le texte dit « Some families may be late because of the change ». Quelle révision conserve le groupe concerné, la cause et l’incertitude ?",
            options: ["All families will be late.", "The change could delay some families.", "No family can arrive in time."],
            correctAnswer: 1,
            explanation: "Could et some conservent le degré et l’étendue.",
          },
          {
            id: 6,
            reviewSection: 0,
            question: "Quel commentaire explique une révision plutôt que de la juger vaguement ?",
            options: ["It sounds much better somehow.", "The paragraph has more words now.", "I named the organisers so readers know who will act."],
            correctAnswer: 2,
            explanation: "Le commentaire lie le changement à son effet sur la lecture.",
          },
          {
            id: 7,
            reviewSection: 1,
            question: "Staff ___ asked to send the notice yesterday. Choose the plural passive.",
            options: ["was", "were", "has"],
            correctAnswer: 1,
            explanation: "Were + participe passé forme le passif au prétérit pluriel.",
          },
          {
            id: 8,
            reviewSection: 1,
            question: "The revision makes responsibility ___. (clair)",
            options: ["clearly", "clarify", "clear"],
            correctAnswer: 2,
            explanation: "Make + objet + adjectif décrit le résultat.",
          },
          {
            id: 9,
            reviewSection: 1,
            question: "We need to know ___ will send the message. Ask for the person.",
            options: ["who", "where", "when"],
            correctAnswer: 0,
            explanation: "Who est sujet du verbe qui suit.",
          },
          {
            id: 10,
            reviewSection: 1,
            question: "The editor replaced it ___ a specific noun.",
            options: ["of", "with", "to"],
            correctAnswer: 1,
            explanation: "Replace X with Y désigne le remplacement.",
          },
        ]} />
      ),
    },
  ],
};
