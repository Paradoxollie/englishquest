import recordings from "@/public/audio/recordings.json";

/** Spell Strike dictations, example sentences and Echo Signal messages share this revision. */
export function gameRecordingUrl(path: string): string {
  return `${path}?v=${recordings.revision}`;
}
