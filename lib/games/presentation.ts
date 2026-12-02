import { ART } from "@/lib/art";
import type { GameConfig } from "./config";

export type GamePresentation = {
  mark: string;
  emblem: "scroll" | "crosshair" | "bolt" | "tiles" | "arrows" | "memory";
  /** Compétence travaillée, en un mot ou deux. */
  skill: string;
  /** Ce qu'on fait dans le jeu, en une phrase courte. */
  hook: string;
  /** Durée typique d'une partie. */
  duration: string;
  primary: string;
  secondary: string;
  /** Visuel 3:2 du jeu, servi depuis public/art/ s'il existe. */
  artworkSrc: string;
  imageAlt: string;
};

const manualPresentations: Record<string, GamePresentation> = {
  brewmaster: {
    mark: "BM",
    emblem: "scroll",
    skill: "Lecture de consignes",
    hook: "Lis les tickets en anglais, prépare les commandes de la Cuisine ou compose les formules de l’Alambic.",
    duration: "A1 à B2+",
    primary: "#aa6336",
    secondary: "#efbd61",
    artworkSrc: "/art/bd/heros-jeu-brewmaster-duo.webp",
    imageAlt: "Maya fait sauter une crêpe pendant que Sam prépare une potion au café du port.",
  },
  "word-run": {
    mark: "WR",
    emblem: "tiles",
    skill: "Vocabulaire et grammaire",
    hook: "Attrape les lettres pour épeler un mot anglais, puis choisis le passage qui complète la phrase.",
    duration: "A1 à B2+",
    primary: "#245785",
    secondary: "#efbd61",
    artworkSrc: "/essais/word-run/art/cover-ollie.webp",
    imageAlt: "Maya, Sam et Ollie courent sur les quais de Londres, sous les lettres B, U et S.",
  },
  "inkbound-arena": {
    mark: "IB",
    emblem: "tiles",
    skill: "Jeu de lettres",
    hook: "Forme des mots anglais avec huit lettres, repère le point faible du boss et mène la troupe jusqu’au dernier acte.",
    duration: "5 à 7 actes",
    primary: "#d79c46",
    secondary: "#f2d5a0",
    artworkSrc: "/inkbound-arena/art/arena-cover-ollie.webp",
    imageAlt: "Maya, Sam et Ollie, leur petite chihuahua noire, affrontent un dragon de papier avec les lettres du mot WORD.",
  },
  "enigma-scroll": {
    mark: "ES",
    emblem: "scroll",
    skill: "Orthographe",
    hook: "Devine un mot anglais de quatre à six lettres grâce aux couleurs, puis découvre sa traduction.",
    duration: "3 min",
    primary: "#5bd39a",
    secondary: "#a8ecc9",
    artworkSrc: "/art/bd/heros-jeu-enigma-scroll.jpg",
    imageAlt: "Maya et Sam, détectives, examinent une grille de lettres à la loupe.",
  },
  "space-lex": {
    mark: "LB",
    emblem: "crosshair",
    skill: "Vocabulaire",
    hook: "Pilote dans le champ de météores et intercepte les mots d’un même thème, d’une famille de mots ou d’un lien logique. De A1 à B2+.",
    duration: "5 min",
    primary: "#f472b6",
    secondary: "#fbcfe8",
    artworkSrc: "/art/bd/heros-jeu-space-lex.jpg",
    imageAlt: "Maya et Sam pilotent une petite fusée et tirent sur des bulles de mots.",
  },
  "speed-verb-challenge": {
    mark: "SV",
    emblem: "bolt",
    skill: "Conjugaison",
    hook: "Quel est le prétérit de go ? Retrouve les formes des verbes irréguliers anglais avant la fin du chrono.",
    duration: "2 min",
    primary: "#f2b53a",
    secondary: "#fde5a8",
    artworkSrc: "/art/bd/heros-jeu-speed-verb-challenge.jpg",
    imageAlt: "Maya et Sam font la course devant un grand chronomètre.",
  },
  wordfall: {
    mark: "WF",
    emblem: "tiles",
    skill: "Vocabulaire",
    hook: "Traduis chaque mot français en anglais avant que son bloc touche la ligne rouge, ou essaie le mode libre avec une initiale.",
    duration: "4 min",
    primary: "#3ec6e8",
    secondary: "#a9e6f5",
    artworkSrc: "/art/bd/heros-jeu-wordfall.jpg",
    imageAlt: "Des blocs de mots tombent du ciel sur Maya et Sam, ordinateurs en main.",
  },
  "flash-translation": {
    mark: "FT",
    emblem: "arrows",
    skill: "Traduction",
    hook: "Pour chaque mot français, choisis la bonne traduction anglaise parmi quatre propositions.",
    duration: "2 min",
    primary: "#ff8a5b",
    secondary: "#ffc7ad",
    artworkSrc: "/art/bd/heros-jeu-flash-translation.jpg",
    imageAlt: "Sam frappe le buzzer d'un jeu télévisé, Maya l'encourage.",
  },
  "grammar-rush": {
    mark: "GR",
    emblem: "scroll",
    skill: "Grammaire",
    hook: "Tu as une minute pour compléter des phrases en anglais et choisir la bonne forme grammaticale.",
    duration: "1 min",
    primary: "#2dd4bf",
    secondary: "#99f6e4",
    artworkSrc: "/art/bd/heros-jeu-grammar-rush.jpg",
    imageAlt: "Maya et Sam se disputent la réponse sur le plateau d'un jeu télévisé.",
  },
  flashback: {
    mark: "FB",
    emblem: "memory",
    skill: "Vocabulaire et mémoire",
    hook: "Repère les mots anglais qui reviennent et retrouve leur traduction pour exercer ta mémoire.",
    duration: "3 min",
    primary: "#a78bfa",
    secondary: "#d6c9ff",
    artworkSrc: "/art/bd/heros-jeu-flashback.jpg",
    imageAlt: "Maya reconnaît une image sur un mur de cartes, Sam cherche dans sa mémoire.",
  },
  "spell-strike": {
    mark: "SS",
    emblem: "bolt",
    skill: "Dictée et orthographe",
    hook: "Écoute le mot anglais, reconnais-le à l’oreille et écris-le sous la dictée.",
    duration: "2 min",
    primary: "#facc15",
    secondary: "#fde68a",
    artworkSrc: "/art/bd/heros-jeu-spell-strike-v3.jpg",
    imageAlt: "Maya dicte un mot au micro pendant que Sam l'écrit au crayon sur une feuille.",
  },
  "echo-signal": {
    mark: "EC",
    emblem: "arrows",
    skill: "Compréhension orale",
    hook: "Écoute une annonce ou un dialogue en anglais, puis réponds à deux questions sur le message.",
    duration: "3 min",
    primary: "#38bdf8",
    secondary: "#bae6fd",
    artworkSrc: "/art/bd/heros-jeu-echo-signal-v3.jpg",
    imageAlt: "Sur un toit de Londres, Maya règle une radio ancienne pendant que Sam écoute au casque.",
  },
  "hero-surge": {
    mark: "HS", emblem: "crosshair", skill: "Vocabulaire en arène", duration: "A1 à B2",
    hook: "Vise les drones qui portent la bonne réponse. À chaque vague, la consigne change. Les boss te défient en anglais.",
    primary: "#117285", secondary: "#efb84d", artworkSrc: "/art/bd/hero-surge.webp",
    imageAlt: "Maya et Ollie affrontent des drones sur les quais de Londres.",
  },
  "mind-the-track": {
    mark: "MT", emblem: "arrows", skill: "Aiguillage Express", duration: "A1 à B2+",
    hook: "Lis ou écoute l’annonce, puis actionne les aiguillages pour envoyer le train au bon quai. Le trafic augmente à chaque arrivée.",
    primary: "#cc9141", secondary: "#f4d18c", artworkSrc: "/art/bd/heros-jeu-mind-the-track-duo.webp",
    imageAlt: "Sam manœuvre le levier d’aiguillage pendant que Maya indique la voie au train.",
  },
  soundcaster: {
    mark: "SC",
    emblem: "bolt",
    skill: "Phonologie",
    hook: "Ship ou sheep ? Écoute le mot et touche la bonne piste en rythme. Essaie aussi les syllabes accentuées et les lettres muettes.",
    duration: "A1 à B2",
    primary: "#a78bfa",
    secondary: "#efbd61",
    artworkSrc: "/art/bd/heros-jeu-soundcaster-duo.webp",
    imageAlt: "Maya chante au micro et Sam marque le rythme sur les pads de la console.",
  },
};

export function getGameMark(game: Pick<GameConfig, "slug" | "name">): string {
  const manual = manualPresentations[game.slug]?.mark;
  if (manual) {
    return manual;
  }

  const words = game.name
    .split(/\s+/)
    .map((word) => word.replace(/[^A-Za-z]/g, ""))
    .filter(Boolean);

  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function getGamePresentation(game: Pick<GameConfig, "slug" | "name">): GamePresentation {
  const manual = manualPresentations[game.slug];
  if (manual) {
    return manual;
  }

  return {
    mark: getGameMark(game),
    emblem: "scroll",
    skill: "Anglais",
    hook: "Une partie courte pour s'entraîner.",
    duration: "3 min",
    primary: "#3ec6e8",
    secondary: "#a9e6f5",
    artworkSrc: ART.heroHome,
    imageAlt: "Illustration English Quest.",
  };
}
