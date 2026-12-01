export type BrewmasterMode = "cafe" | "lab";
export type BrewmasterLevel = "A1" | "A2" | "B1" | "B2";
export type BrewmasterSubmission = {
  sessionId: string;
  ms: number;
  mode: BrewmasterMode;
  cefr: BrewmasterLevel;
  heroId: string;
  ticks: number;
  score: number;
  events: Array<[number, number, (number | string)?, number?]>;
};
