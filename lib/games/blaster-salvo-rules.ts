export const WORDS_PER_SECTOR = 5;
export const SHOTS_PER_SECTOR = 6;
export const ASSOCIATIONS_PER_SECTOR = 2;
export const WAVES_PER_SECTOR = SHOTS_PER_SECTOR + ASSOCIATIONS_PER_SECTOR;
export const SECTORS_PER_FLIGHT = 3;
export const IMPACT_MS = 520;

export interface PatrolCounts {
  format: "patrol";
  hits: number;
  cleanHits: number;
  escaped: number;
  associations: number;
  cleanAssociations: number;
}

// Browsers that opened the previous sortie may still submit its written recalls.
interface WrittenSalvoCounts {
  hits: number;
  cleanHits: number;
  recalls: number;
  recalled: number;
  escaped?: number;
}
export type SalvoCounts = PatrolCounts | WrittenSalvoCounts;

export function salvoPoints(counts: SalvoCounts) {
  const bonus = "format" in counts ? 20 * counts.cleanAssociations : 50 * counts.recalled;
  return 10 * counts.hits + 20 * counts.cleanHits + bonus;
}

export function validSalvoScore(counts: SalvoCounts, score: number, sector: number, combo: number,
  learned: number, missed: number, durationMs: number): boolean {
  if (!counts || typeof counts !== "object") return false;
  const wordLimit = ("format" in counts ? WORDS_PER_SECTOR : 3) * sector;
  const escaped = counts.escaped ?? 0;
  const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;
  if (![counts.hits, counts.cleanHits, escaped, score, sector, combo, learned, missed, durationMs].every(whole) ||
      sector < 1 || sector > 1000 || escaped > 3 || counts.cleanHits > counts.hits || combo > counts.cleanHits ||
      learned > Math.min(counts.hits, wordLimit) || missed > wordLimit ||
      counts.hits > 8 + Math.floor(durationMs / IMPACT_MS) || score !== salvoPoints(counts)) return false;

  if ("format" in counts) {
    if (counts.format !== "patrol" || sector > SECTORS_PER_FLIGHT ||
        ![counts.associations, counts.cleanAssociations, counts.escaped].every(whole)) return false;
    const finished = counts.hits + escaped;
    const wave = finished - (sector - 1) * WAVES_PER_SECTOR;
    return wave >= 0 && wave <= WAVES_PER_SECTOR &&
      counts.associations === (sector - 1) * ASSOCIATIONS_PER_SECTOR + Math.max(0, wave - SHOTS_PER_SECTOR) &&
      counts.cleanAssociations <= Math.min(counts.associations, counts.cleanHits) &&
      counts.cleanHits - counts.cleanAssociations <= finished - counts.associations;
  }

  const shots = counts.hits + escaped - (sector - 1) * SHOTS_PER_SECTOR;
  const recalls = counts.recalls - (sector - 1) * ASSOCIATIONS_PER_SECTOR;
  return [counts.recalls, counts.recalled].every(whole) && counts.recalled <= counts.recalls &&
    shots >= 0 && shots <= SHOTS_PER_SECTOR && recalls >= 0 && recalls <= ASSOCIATIONS_PER_SECTOR &&
    (recalls === 0 || shots === SHOTS_PER_SECTOR);
}
