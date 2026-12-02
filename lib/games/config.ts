/**
 * Static game configuration for the UI.
 *
 * IMPORTANT: This is STATIC CONFIG for display purposes only.
 * The actual game data should be stored in the Supabase `games` table
 * (see supabase/gamification.sql).
 *
 * This config is used to:
 * - Render game cards on the /play page
 * - Define routes under /play/[slug]
 * - Display game information before games are fully implemented
 *
 * TODO: Once the games table is populated in Supabase, fetch games
 * dynamically from the database instead of using this static config.
 */

import type { GameDifficulty } from "./types";
import type { CatalogueSkill } from "./catalogue-skills";

export type GameConfig = {
  slug: string;
  name: string;
  description: string;
  difficulty: GameDifficulty;
  /** L'objectif principal du jeu, puis les autres compétences réellement exercées. */
  skills: readonly [CatalogueSkill, ...CatalogueSkill[]];
  tags: string[];
  icon: string;
  gradient: string;
  iconBg: string;
  iconColor: string;
};

/**
 * Static array of games visible on the /play page.
 *
 * The slugs here MUST match the routes under /play/[slug] that already exist.
 *
 * This config is used for UI rendering only. The actual game data
 * (for scores, statistics, etc.) will come from the Supabase `games` table
 * once it's populated.
 */
export const games: GameConfig[] = [
  {
    slug: "brewmaster",
    skills: ["comprehension-ecrite", "vocabulaire"],
    name: "Brewmaster",
    description: "Lis les commandes en anglais, cuisine au café du port ou assemble des potions. Choisis ton atelier et ton niveau de départ.",
    difficulty: "medium",
    tags: ["Vocabulaire", "Grammaire", "Arcade"],
    icon: "BM",
    gradient: "linear-gradient(135deg, rgba(174, 99, 48, 0.24), rgba(31, 99, 109, 0.22))",
    iconBg: "bg-gradient-to-br from-amber-500 to-amber-800",
    iconColor: "text-amber-400",
  },
  {
    slug: "word-run",
    skills: ["vocabulaire", "grammaire"],
    name: "Word Run",
    description: "Cours avec Ollie, attrape les lettres d’un mot anglais et choisis le bon passage pour répondre aux questions de ton niveau.",
    difficulty: "easy",
    tags: ["Vocabulaire", "Grammaire", "Arcade"],
    icon: "WR",
    gradient: "linear-gradient(135deg, rgba(36, 87, 133, 0.22), rgba(239, 189, 97, 0.20))",
    iconBg: "bg-gradient-to-br from-sky-600 to-blue-800",
    iconColor: "text-sky-400",
  },
  {
    slug: "enigma-scroll",
    skills: ["orthographe"],
    name: "Enigma Scroll",
    description:
      "Choisis quatre, cinq ou six lettres, puis déduis le mot anglais en cinq à sept essais.",
    difficulty: "easy",
    tags: ["Vocabulaire", "Jeux de mots"],
    icon: "ES",
    gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(34, 197, 94, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-emerald-500 to-green-600",
    iconColor: "text-emerald-400",
  },
  {
    slug: "inkbound-arena",
    skills: ["orthographe"],
    name: "Inkbound Arena",
    description: "Compose des mots anglais avec huit lettres. Affronte les créatures du théâtre dans un parcours de cinq à sept actes.",
    difficulty: "medium",
    tags: ["Vocabulaire", "Jeux de mots", "Stratégie"],
    icon: "IB",
    gradient: "linear-gradient(135deg, rgba(151, 90, 47, 0.2), rgba(240, 191, 89, 0.2))",
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-700",
    iconColor: "text-amber-400",
  },
  {
    slug: "space-lex",
    skills: ["vocabulaire"],
    name: "Lexicon Blaster",
    description:
      "Pilote ton vaisseau, esquive les météores et intercepte les mots d’un même thème, les membres d’une famille de mots ou les connecteurs logiques.",
    difficulty: "medium",
    tags: ["Vocabulaire", "Arcade", "Shoot'em up"],
    icon: "LB",
    gradient: "linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-purple-600 to-indigo-600",
    iconColor: "text-purple-400",
  },
  {
    slug: "speed-verb-challenge",
    skills: ["grammaire"],
    name: "Speed Verb Challenge",
    description:
      "Conjugue les verbes irréguliers sous chrono. Vitesse, mémoire et automatismes.",
    difficulty: "medium",
    tags: ["Grammaire", "Verbes", "Vitesse"],
    icon: "SV",
    gradient: "linear-gradient(135deg, rgba(251, 191, 36, 0.2) 0%, rgba(245, 158, 11, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-amber-500 to-yellow-500",
    iconColor: "text-amber-400",
  },
  {
    slug: "wordfall",
    skills: ["vocabulaire"],
    name: "Wordfall",
    description:
      "Traduis les blocs français en anglais avant qu’ils ne touchent le sol. En mode libre, trouve un mot pour chaque initiale.",
    difficulty: "easy",
    tags: ["Vocabulaire", "Saisie", "Vitesse"],
    icon: "WF",
    gradient: "linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-cyan-500 to-blue-600",
    iconColor: "text-cyan-400",
  },
  {
    slug: "flash-translation",
    skills: ["vocabulaire"],
    name: "Flash Translation",
    description:
      "Trouve la bonne traduction le plus vite possible. Un duel de réflexes pour le vocabulaire courant.",
    difficulty: "medium",
    tags: ["Vocabulaire", "Réflexes", "Vitesse"],
    icon: "FT",
    gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(251, 146, 60, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-red-600 to-orange-600",
    iconColor: "text-red-400",
  },
  {
    slug: "grammar-rush",
    skills: ["grammaire"],
    name: "Grammar Rush",
    description:
      "Les questions des cours, sous chrono. Soixante secondes et deux à quatre propositions par question.",
    difficulty: "medium",
    tags: ["Grammaire", "Quiz", "Vitesse"],
    icon: "GR",
    gradient: "linear-gradient(135deg, rgba(45, 212, 191, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-teal-500 to-cyan-600",
    iconColor: "text-teal-400",
  },
  {
    slug: "flashback",
    skills: ["vocabulaire"],
    name: "Flashback",
    description:
      "Repère les mots déjà vus et retrouve leur sens quand ils reviennent.",
    difficulty: "medium",
    tags: ["Vocabulaire", "Mémoire", "Apprentissage"],
    icon: "FB",
    gradient: "linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-indigo-600 to-purple-600",
    iconColor: "text-indigo-400",
  },
  {
    slug: "spell-strike",
    skills: ["orthographe"],
    name: "Spell Strike",
    description:
      "Écoute chaque mot anglais, appuie sur le contexte et frappe l'orthographe exacte sans faute.",
    difficulty: "medium",
    tags: ["Orthographe", "Écoute", "Vocabulaire"],
    icon: "SS",
    gradient: "linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(250, 204, 21, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-blue-600 to-amber-500",
    iconColor: "text-blue-400",
  },
  {
    slug: "echo-signal",
    skills: ["comprehension-orale"],
    name: "Echo Signal",
    description:
      "Capte les transmissions radio anglaises et relève les bonnes informations dans de courtes situations.",
    difficulty: "medium",
    tags: ["Écoute", "Compréhension", "Audio"],
    icon: "EC",
    gradient: "linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(244, 63, 94, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-cyan-600 to-rose-600",
    iconColor: "text-cyan-400",
  },
];

/**
 * Get a game config by slug
 */
export function getGameBySlug(slug: string): GameConfig | undefined {
  return games.find((game) => game.slug === slug);
}

/**
 * Difficulty color mapping for UI badges
 */
export const difficultyColors: Record<GameDifficulty, string> = {
  easy: "bg-green-500",
  medium: "bg-amber-500",
  hard: "bg-red-500",
};
