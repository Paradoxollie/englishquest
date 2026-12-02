import type { Difficulty } from "@/lib/profile/leveling";
import { TRACK_MODES, type TrackMode } from "./mind-the-track-score";
import type { BrewmasterMode } from "./brewmaster-score";
import { SOUNDCASTER_POWERS, type SoundcasterPower } from "./soundcaster-score";

export type LeaderboardScoreFormat = "points" | "seconds";
export type LeaderboardScoreOrder = "asc" | "desc";

export type GameLeaderboardBucketConfig = {
  key: string;
  label: string;
  difficulty?: Difficulty;
  cefrLevel?: number;
  wordRunMode?: WordRunMode;
  brewmasterMode?: BrewmasterMode;
  soundcasterPower?: SoundcasterPower;
  trackMode?: TrackMode;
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

export const BREWMASTER_LEVEL_BUCKETS = [
  { key: "a1", label: "A1", cefrLevel: 1 },
  { key: "a2", label: "A2", cefrLevel: 2 },
  { key: "b1", label: "B1", cefrLevel: 4 },
  { key: "b2", label: "B2", cefrLevel: 6 },
];
export const BREWMASTER_MODES: Record<BrewmasterMode, string> = { cafe: "Cuisine", lab: "Alambic" };

export function getModeLeaderboard(slug: string, levelKey?: string, mode?: string) {
  if (slug === "mind-the-track") {
    const level = WORD_RUN_LEVEL_BUCKETS.find(item => item.key === levelKey) ?? WORD_RUN_LEVEL_BUCKETS[0];
    const trackMode = mode && Object.hasOwn(TRACK_MODES, mode) ? mode as TrackMode : "grammar";
    return { bucket: { ...level, trackMode }, mode: trackMode, modes: TRACK_MODES, label: "Compétence" };
  }
  if (slug === "soundcaster") {
    const power = mode && Object.hasOwn(SOUNDCASTER_POWERS, mode) ? mode as SoundcasterPower : "ed-beatbox";
    const bucket: GameLeaderboardBucketConfig = { ...SINGLE_BUCKET[0], soundcasterPower: power };
    return { bucket, mode: power, modes: SOUNDCASTER_POWERS, label: "Salle" };
  }
  if (slug === "word-run") {
    const bucket = getWordRunBoard(levelKey, mode);
    return { bucket, mode: bucket.wordRunMode, modes: WORD_RUN_MODES, label: "Parcours" };
  }
  if (slug === "brewmaster") {
    const level = BREWMASTER_LEVEL_BUCKETS.find(bucket => bucket.key === levelKey) ?? BREWMASTER_LEVEL_BUCKETS[0];
    const brewmasterMode: BrewmasterMode = mode === "lab" ? "lab" : "cafe";
    return { bucket: { ...level, brewmasterMode }, mode: brewmasterMode, modes: BREWMASTER_MODES, label: "Atelier" };
  }
  return null;
}

const GAME_LEADERBOARD_META: Record<string, GameLeaderboardMeta> = {
  "hero-surge": {
    slug: "hero-surge", hasDifficultyTabs: true, scoreOrder: "desc", format: "points",
    boardTitle: "Classement", buckets: WORD_RUN_LEVEL_BUCKETS.filter(bucket => [1, 2, 3, 4, 6].includes(bucket.cefrLevel)),
  },
  "mind-the-track": {
    slug: "mind-the-track", hasDifficultyTabs: true, scoreOrder: "desc", format: "points",
    boardTitle: "Classement", buckets: WORD_RUN_LEVEL_BUCKETS,
  },
  soundcaster: {
    slug: "soundcaster", hasDifficultyTabs: false, scoreOrder: "desc", format: "points",
    boardTitle: "Classement", buckets: SINGLE_BUCKET,
  },
  brewmaster: {
    slug: "brewmaster",
    hasDifficultyTabs: true,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: BREWMASTER_LEVEL_BUCKETS,
  },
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
    hasDifficultyTabs: false,
    scoreOrder: "desc",
    format: "points",
    boardTitle: "Classement",
    buckets: SINGLE_BUCKET,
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
