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
import type { CatalogueActivity } from "./catalogue-skills";

export type GameConfig = {
  slug: string;
  name: string;
  description: string;
  difficulty: GameDifficulty;
  /** Objectif principal du jeu, puis compétences au cœur d’un mode jouable. */
  skills: readonly [CatalogueActivity, ...CatalogueActivity[]];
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
    skills: [
      { skill: "comprehension-ecrite", focus: "Lire une commande", instruction: "Dans la Cuisine des héros, lis le ticket en anglais. Repère les ingrédients demandés et ceux à éviter pour servir le bon plat." },
      { skill: "vocabulaire", focus: "Ingrédients et expressions", instruction: "Dans la Cuisine, retrouve les ingrédients demandés. Dans l’Alambic, associe des mots anglais pour former une expression." },
    ],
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
    skills: [
      { skill: "vocabulaire", focus: "Mots en contexte", instruction: "En mode Aventure, apprends le mot du lieu avec Ollie, puis retrouve-le dans une phrase pendant la course." },
      { skill: "grammaire", focus: "Compléter une phrase", instruction: "Choisis « Mots et grammaire ». Lis la phrase à trou et traverse le passage portant la forme qui la complète." },
      { skill: "comprehension-ecrite", focus: "Résoudre une énigme", instruction: "Choisis « Énigmes ». Lis les indices en anglais, devine de quoi ils parlent et prends le bon passage." },
      { skill: "orthographe", focus: "Ordonner les lettres", instruction: "Choisis « Lettres ». Attrape dans l’ordre les lettres qui composent le mot anglais." },
    ],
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
    skills: [
      { skill: "orthographe", focus: "Déduire le mot caché", instruction: "Propose un mot anglais de quatre à six lettres. À chaque essai, les indices te disent quelles lettres garder et où les placer." },
    ],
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
    skills: [
      { skill: "orthographe", focus: "Former des mots", instruction: "Pioche dans les lettres de ton tirage pour former un mot anglais. Chaque mot accepté te permet d’attaquer le boss." },
    ],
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
    skills: [
      { skill: "vocabulaire", focus: "Classer les mots par sens", instruction: "Intercepte les mots du thème demandé. Par exemple, pour les transports, vise bus et train." },
    ],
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
    skills: [
      { skill: "grammaire", focus: "Verbes irréguliers", instruction: "À partir de la base verbale, retrouve le prétérit. En difficulté moyenne ou difficile, donne aussi le participe passé." },
    ],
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
    skills: [
      { skill: "vocabulaire", focus: "Traduire un mot", instruction: "Un mot français descend. Retrouve sa traduction anglaise et écris-la avant que le bloc atteigne la ligne rouge." },
      { skill: "orthographe", focus: "Écrire à partir d’une initiale", instruction: "En mode « Mot libre », une lettre tombe. Écris un mot anglais correctement orthographié qui commence par cette lettre." },
    ],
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
    skills: [
      { skill: "vocabulaire", focus: "Reconnaître une traduction", instruction: "Lis le mot français et choisis sa traduction anglaise parmi quatre propositions." },
    ],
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
    skills: [
      { skill: "grammaire", focus: "Choisir la bonne forme", instruction: "Complète les phrases en choisissant la forme qui convient au sujet, au temps ou à la construction." },
    ],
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
    skills: [
      { skill: "vocabulaire", focus: "Mémoriser le sens des mots", instruction: "Repère les mots anglais que tu as déjà vus dans la partie. Quand un mot revient, retrouve sa traduction française." },
    ],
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
    skills: [
      { skill: "orthographe", focus: "Orthographier sous la dictée", instruction: "Fais la dictée de mots anglais. Écris chaque mot, puis compare les lettres de ta réponse avec la correction." },
      { skill: "comprehension-orale", focus: "Dictée de mots", instruction: "Écoute le mot dicté, seul ou dans sa phrase. Identifie le mot que tu entends, puis écris-le." },
    ],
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
    skills: [
      { skill: "comprehension-orale", focus: "Comprendre un message", instruction: "Écoute une annonce ou un dialogue en anglais. Repère les deux informations demandées, par exemple un horaire et un lieu." },
    ],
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
  {
    slug: "hero-surge",
    name: "Hero Surge",
    description: "Pilote ton héros dans l’arène. Vise la bonne traduction, retrouve les mots d’un même thème et débusque l’intrus.",
    skills: [
      { skill: "vocabulaire", focus: "Reconnaître et classer les mots", instruction: "Lis la consigne, puis vise le drone qui porte le bon mot en anglais." },
    ],
    difficulty: "medium", tags: ["Vocabulaire", "Traduction", "Survie"], icon: "HS",
    gradient: "linear-gradient(135deg, rgba(14, 116, 144, .22), rgba(245, 158, 11, .22))",
    iconBg: "bg-gradient-to-br from-cyan-700 to-amber-500", iconColor: "text-cyan-400",
  },
  {
    slug: "mind-the-track",
    skills: [
      { skill: "grammaire", focus: "Compléter une phrase", instruction: "Lis la phrase du train et aiguille-le vers le quai qui porte la bonne forme." },
      { skill: "vocabulaire", focus: "Reconnaître le sens d’un mot", instruction: "Lis le mot en anglais et cherche le quai correspondant à son sens." },
      { skill: "comprehension-orale", focus: "Comprendre une annonce", instruction: "Écoute le message du train et dirige-le vers le quai qui répond à la question." },
    ],
    name: "Mind the Track!",
    description: "Prends les commandes de la gare. Chaque train transporte une question d’anglais. À toi de l’envoyer au bon quai.",
    difficulty: "medium", tags: ["Grammaire", "Vocabulaire", "Écoute"], icon: "MT",
    gradient: "linear-gradient(135deg, rgba(37, 77, 133, .2), rgba(237, 189, 82, .24))",
    iconBg: "bg-gradient-to-br from-blue-700 to-amber-500", iconColor: "text-amber-400",
  },
  {
    slug: "soundcaster",
    skills: [
      { skill: "comprehension-orale", focus: "Distinguer deux sons", instruction: "Dans la Galerie des échos, écoute le mot anglais. Deux mots se ressemblent, comme ship et sheep. Touche celui que tu entends." },
      { skill: "orthographe", focus: "Repérer les lettres muettes", instruction: "Dans la Cabine du silence, lis et écoute le mot anglais, puis touche la lettre qui ne se prononce pas." },
    ],
    name: "Soundcaster",
    description:
      "Écoute les mots anglais et joue en rythme avec leurs sons, leurs syllabes accentuées et leurs lettres muettes.",
    difficulty: "medium",
    tags: ["Phonologie", "Écoute", "Rythme"],
    icon: "SC",
    gradient: "linear-gradient(135deg, rgba(124, 58, 237, 0.2) 0%, rgba(245, 158, 11, 0.2) 100%)",
    iconBg: "bg-gradient-to-br from-violet-600 to-amber-500",
    iconColor: "text-violet-400",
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
