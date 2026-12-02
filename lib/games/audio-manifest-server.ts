import "server-only";
import recordings from "@/public/audio/recordings.json";
import { gameRecordingUrl } from "./game-recording-url";

const packagedClips = new Set([
  ...recordings.words.map(id => `/audio/spell-strike/${id}.mp3`),
  ...recordings.sentences.map(id => `/audio/spell-strike/${id}-sentence.mp3`),
  ...Object.keys(recordings.dialogues).map(id => `/audio/echo-signal/${id}.mp3`),
]);

export const dialogueLineStarts: Record<string, number[]> = recordings.dialogues;

/** Les pistes du manifeste sont restaurées avant la compilation et servies par le CDN. */
export function resolveAudioAsset(publicPath: string | null | undefined): string | null {
  return publicPath && packagedClips.has(publicPath) ? gameRecordingUrl(publicPath) : null;
}

/** Fourni aux joueurs individuels et aux activités de classe. */
export function resolveAudioMap(gameFolder: "spell-strike" | "echo-signal", ids: readonly string[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const id of ids) {
    const publicPath = `/audio/${gameFolder}/${id}.mp3`;
    const resolved = resolveAudioAsset(publicPath);
    if (resolved) {
      result[id] = resolved;
    }
  }
  return result;
}
