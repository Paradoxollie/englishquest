import index from "@/public/audio/mots/index.json";
import { WORD_AUDIO_FOLDER, wordAudioSlug } from "./word-audio";

// Keep lookup synchronous so the MP3 starts within the learner's tap, including on iOS.
const normalRecordings = new Set(index.normal);
const slowRecordings = new Set(index.lent);

export function wordAudioUrl(text: string, slow = false): string | null {
  const slug = wordAudioSlug(text);
  if (slow && slowRecordings.has(slug)) return `${WORD_AUDIO_FOLDER}/lent/${slug}.mp3?v=${index.revision}`;
  if (normalRecordings.has(slug)) return `${WORD_AUDIO_FOLDER}/${slug}.mp3?v=${index.revision}`;
  return null;
}
