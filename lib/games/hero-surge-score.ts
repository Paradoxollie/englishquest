export type SurgeSettings = {
  cefr: "A1" | "A2" | "A2+" | "B1" | "B2";
  heroId: string; arenaId: string; vocabId: number | null; isCompact: boolean;
};
export type SurgeSubmission = SurgeSettings & {
  sessionId: string; ticks: number; ms: number; score: number; log: string;
};
export function surgeSessionSeed(sessionId: string) {
  return Number.parseInt(sessionId.slice(0, 8), 16) || 1;
}
