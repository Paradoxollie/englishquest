import type { Difficulty } from "@/lib/profile/leveling";

export type LeaderboardScoreFormat = "points" | "seconds";
export type LeaderboardScoreOrder = "asc" | "desc";

export type GameLeaderboardBucketConfig = {
  key: string;
  label: string;
  difficulty?: Difficulty;
  cefrLevel?: number;
  wordRunMode?: WordRunMode;
};

export type GameLeaderboardMeta = {
  slug: string;
  hasDifficultyTabs: boolean;
  scoreOrder: LeaderboardScoreOrder;
  format: LeaderboardScoreFormat;
  boardTitle: string;
  buckets: GameLeaderboardBucketConfig[];
};

const DEFAULT_DIFFICULTY_BUCKETS: GameLeaderboardBucketConfig[] = [
  { key: "easy", label: "Facile", difficulty: "easy" },
  { key: "medium", label: "Moyen", difficulty: "medium" },
  { key: "hard", label: "Difficile", difficulty: "hard" },
];

const SINGLE_BUCKET: GameLeaderboardBucketConfig[] = [{ key: "all", label: "Tous" }];

export const WORD_RUN_LEVEL_BUCKETS = [
  { key: "a1", label: "A1", cefrLevel: 1 },
  { key: "a2", label: "A2", cefrLevel: 2 },
  { key: "a2plus", label: "A2+", cefrLevel: 3 },
  { key: "b1", label: "B1", cefrLevel: 4 },
  { key: "b1plus", label: "B1+", cefrLevel: 5 },
  { key: "b2", label: "B2", cefrLevel: 6 },
  { key: "b2plus", label: "B2+", cefrLevel: 7 },
];
export const WORD_RUN_MODES = {
  adventure: "Aventure", letters: "Lettres", words: "Mots et grammaire", riddles: "Énigmes",
};
export type WordRunMode = keyof typeof WORD_RUN_MODES;

export function getWordRunBoard(levelKey?: string, mode?: string) {
  const level = WORD_RUN_LEVEL_BUCKETS.find(bucket => bucket.key === levelKey) ?? WORD_RUN_LEVEL_BUCKETS[0];
  const wordRunMode: WordRunMode = mode && Object.hasOwn(WORD_RUN_MODES, mode) ? mode as WordRunMode : "adventure";
  return { ...level, wordRunMode };
}

const GAME_LEADERBOARD_META: Record<string, GameLeaderboardMeta> = {
  "word-run": {
    slug: "word-run",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: WORD_RUN_LEVEL_BUCKETS,
  },
  "inkbound-arena": {
    slug: "inkbound-arena",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: [
      { key: "easy", label: "Beginner", difficulty: "easy" },
      { key: "medium", label: "Intermediate", difficulty: "medium" },
      { key: "hard", label: "Advanced", difficulty: "hard" },
    ],
  },
  "enigma-scroll": {
    slug: "enigma-scroll",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: [
      { key: "easy", label: "4 lettres", difficulty: "easy" },
      { key: "medium", label: "5 lettres", difficulty: "medium" },
      { key: "hard", label: "6 lettres", difficulty: "hard" },
    ],
  },
  "space-lex": {
    slug: "space-lex",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: [
      { key: "patrol", label: "Patrouille", difficulty: "hard" },
      { key: "arcade", label: "Arcade", difficulty: "medium" },
    ],
  },
  "speed-verb-challenge": {
    slug: "speed-verb-challenge",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: DEFAULT_DIFFICULTY_BUCKETS,
  },
  wordfall: {
    slug: "wordfall",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: [
      { key: "exact", label: "Vocabulaire", difficulty: "easy" },
      { key: "free", label: "Mot libre", difficulty: "hard" },
    ],
  },
  "flash-translation": {
    slug: "flash-translation",
    hasDifficultyTabs: false,
    scoreOrder: "asc",
    format: "seconds",
    boardTitle: "Meilleurs temps",
    buckets: SINGLE_BUCKET,
  },
  "grammar-rush": {
    slug: "grammar-rush",
    hasDifficultyTabs: false,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: SINGLE_BUCKET,
  },
  flashback: {
    slug: "flashback",
    hasDifficultyTabs: false,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: SINGLE_BUCKET,
  },
  "spell-strike": {
    slug: "spell-strike",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: DEFAULT_DIFFICULTY_BUCKETS,
  },
  "echo-signal": {
    slug: "echo-signal",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: DEFAULT_DIFFICULTY_BUCKETS,
  },
};

export function getGameLeaderboardMeta(slug: string): GameLeaderboardMeta {
  return (
    GAME_LEADERBOARD_META[slug] ?? {
      slug,
      hasDifficultyTabs: false,
      scoreOrder: "desc",
      format: "points",
      boardTitle: "Classement",
      buckets: SINGLE_BUCKET,
    }
  );
}

export function formatLeaderboardScore(format: LeaderboardScoreFormat, score: number): string {
  if (format === "seconds") {
    return `${(score / 1000).toFixed(2)} s`;
  }
  return score.toLocaleString("fr-FR");
}
