export const TRACK_MODES = { grammar: "Grammaire", vocab: "Vocabulaire", audio: "Écoute" } as const;
export type TrackMode = keyof typeof TRACK_MODES;
export function trackSessionSeed(sessionId: string) {
  return Number.parseInt(sessionId.slice(0, 8), 16) || 1;
}
export type TrackSettings = { mode: TrackMode; level: number; course: number | null; heroId: string; openings: string[] };
export type TrackSubmission = TrackSettings & {
  sessionId: string; ticks: number; ms: number; score: number; events: [number, "point" | "boost" | "signal", number][];
};
