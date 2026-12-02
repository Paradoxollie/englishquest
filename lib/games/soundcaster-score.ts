export const SOUNDCASTER_POWERS = {
  "ed-beatbox": "La terminaison -ed",
  "stress-tap": "La syllabe accentuée",
  "silent-snipe": "La lettre muette",
  "minimal-pairs": "Les sons proches",
} as const;

export type SoundcasterPower = keyof typeof SOUNDCASTER_POWERS;
export type { SoundcasterSubmission } from "@/prototypes/beat-and-speak/replay.mjs";
