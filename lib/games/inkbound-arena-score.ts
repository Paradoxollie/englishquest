export type ArenaDifficulty = "beginner" | "intermediate" | "advanced";

export type ArenaSubmission = {
  sessionId: string;
  difficulty: ArenaDifficulty;
  ms: number;
  score: number;
  initial: { recentRackKeys: string[]; recentSuggestions: string[]; recentBossIds: string[] };
  moves: { word: string | null; penalty: number }[];
};
