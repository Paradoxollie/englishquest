export type ArenaDifficulty = "beginner" | "intermediate" | "advanced";

export type ArenaSubmission = {
  sessionId: string;
  difficulty: ArenaDifficulty;
  ms: number;
  score: number;
  initial: { recentRackKeys: string[]; recentSuggestions: string[]; recentBossIds: string[] };
  rulesVersion?: 2 | 3;
  moves: { word?: string | null; penalty?: number; timeout?: boolean }[];
};
