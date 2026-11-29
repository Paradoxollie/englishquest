export const WORDS_PER_SECTOR = 3;
export const SHOTS_PER_SECTOR = 6;
export const RECALLS_PER_SECTOR = 2;
export const IMPACT_MS = 520;

export interface SalvoCounts {
  hits: number;
  cleanHits: number;
  recalls: number;
  recalled: number;
}

export function salvoPoints(c: SalvoCounts) {
  return 10 * c.hits + 20 * c.cleanHits + 50 * c.recalled;
}

/** A sortie can be banked partway through a sector. Only completed answers earn points. */
export function validSalvoScore(c: SalvoCounts, score: number, sector: number, combo: number,
  learned: number, missed: number, durationMs: number): boolean {
  if (!c || ![c.hits, c.cleanHits, c.recalls, c.recalled, score, sector, combo, learned, missed, durationMs]
    .every(n => Number.isSafeInteger(n) && n >= 0) || sector < 1 || sector > 1000) return false;
  const sectorHits = c.hits - (sector - 1) * SHOTS_PER_SECTOR;
  const sectorRecalls = c.recalls - (sector - 1) * RECALLS_PER_SECTOR;
  return sectorHits >= 0 && sectorHits <= SHOTS_PER_SECTOR &&
    sectorRecalls >= 0 && sectorRecalls <= RECALLS_PER_SECTOR &&
    (sectorRecalls === 0 || sectorHits === SHOTS_PER_SECTOR) &&
    c.cleanHits <= c.hits && c.recalled <= c.recalls && combo <= c.cleanHits &&
    learned <= Math.min(c.hits, WORDS_PER_SECTOR * sector) && missed <= WORDS_PER_SECTOR * sector &&
    c.hits <= 8 + Math.floor(durationMs / IMPACT_MS) && score === salvoPoints(c);
}
