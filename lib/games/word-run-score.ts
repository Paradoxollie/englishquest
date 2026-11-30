import type { WordRunMode } from "./leaderboard-config";

export type WordRunSubmission = {
  sessionId: string;
  level: number;
  mode: WordRunMode;
  startPlace: string;
  character: string;
  ms: number;
  score: number;
  // The server checks the shape and meaning of every contact from the frame.
  events: unknown[];
};
