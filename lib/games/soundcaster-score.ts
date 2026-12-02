import { ROOMS } from "../../prototypes/beat-and-speak/rooms.mjs";

export type SoundcasterPower = keyof typeof ROOMS;
export const SOUNDCASTER_POWERS = Object.fromEntries(
  Object.entries(ROOMS).map(([id, room]) => [id, room.name]),
) as Record<SoundcasterPower, string>;
export type { SoundcasterSubmission } from "@/prototypes/beat-and-speak/replay.mjs";
