import { GAME_LEVELS, type GameLevel } from "./levels";

export type SalvoLevel = GameLevel | 6 | 7;
export const SALVO_LEVELS = [...GAME_LEVELS,
  { value: 6, label: "Avancé", cefr: "B2" },
  { value: 7, label: "Extrême", cefr: "B2+" },
] as const;
