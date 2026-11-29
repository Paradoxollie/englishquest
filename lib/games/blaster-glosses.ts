import { vocabularyTopics } from "./words/vocabulary-topics";

const senses = new Map<string, string | null>();
for (const [theme, , entries] of vocabularyTopics) {
  for (const [english, fr] of entries) {
    const en = english.toLowerCase();
    for (const key of [en, theme + "/" + en]) {
      // A free-standing word may translate differently across subject areas.
      if (!senses.has(key)) senses.set(key, fr);
      else if (senses.get(key) !== fr) senses.set(key, null);
    }
  }
}
export function knownFrench(word: string, theme?: string) {
  const en = word.toLowerCase();
  return (theme ? senses.get(theme + "/" + en) : undefined) ?? senses.get(en) ?? undefined;
}
