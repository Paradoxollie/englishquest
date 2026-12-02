/** Shared by the vocabulary bank, its audio generator and the game players. */
export const WORD_AUDIO_FOLDER = "/audio/mots";

export function wordAudioSlug(text: string): string {
  return text.normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function wordAudioSpeech(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (trimmed === "CEO") return trimmed;
  return /[a-z]/.test(trimmed) ? trimmed : trimmed.toLowerCase();
}
