export type LessonVideo = {
  id: string;
  duration: number;
  poster: string;
  objective: string;
  chapters?: readonly [seconds: number, title: string][];
};

export type LessonVideos = {
  playlistId: string;
  lesson: LessonVideo;
  review: LessonVideo;
  challenge: LessonVideo;
};

// Seuls les cours dont les trois vidéos sont publiques figurent ici.
// Les temps sont les secondes entières des descriptions YouTube, prises avant le début de la phrase.
export const lessonVideos: Partial<Record<number, LessonVideos>> = {
  1: {
    playlistId: "PLVaPlQ9QTgE4",
    lesson: {
      id: "T1OY6HrEqyE",
      duration: 613,
      poster: "/art/cours/cours-1.webp",
      objective: "Apprends à te présenter, à dire ton âge et à parler de ce que tu as. Écoute le dialogue, puis réponds à voix haute.",
      chapters: [
        [0, "Choisir entre BE et HAVE"],
        [58, "Se présenter et dire son âge"],
        [185, "J’ai froid ou j’ai une écharpe ?"],
        [265, "La carte et le dialogue du club"],
        [373, "Parler de Maya avec SHE"],
        [437, "Le quiz du club"],
        [504, "À toi de parler"],
        [558, "Les pronoms et les deux verbes au présent"],
      ],
    },
    review: {
      id: "xWnl5W_T05k",
      duration: 180,
      poster: "/art/cours/revision-1.webp",
      objective: "Revois la différence entre un état et une possession. Puis essaie les deux défis avant la correction.",
      chapters: [
        [0, "Choisir entre BE et HAVE"],
        [25, "Dire son âge"],
        [55, "Décrire une sensation ou parler d’un objet"],
        [90, "Passer de I à SHE"],
        [103, "Deux défis corrigés"],
      ],
    },
    challenge: {
      id: "LYashfMnNpE",
      duration: 59,
      poster: "/art/cours/defi-1.webp",
      objective: "Comment dit-on « j’ai froid » en anglais ? Écoute la règle et le dialogue, puis dis ta réponse avant Maya.",
    },
  },
};
