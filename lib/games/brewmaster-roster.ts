import "server-only";
import { HEROES_BY_ID } from "@/prototypes/brewmaster/characters.mjs";
import { loadWordRunRoster } from "./word-run-score-roster";

export async function loadBrewmasterHeroIds(userId: string): Promise<string[]> {
  const roster = await loadWordRunRoster(userId);
  return roster.filter(({ id, playable }) => playable && Object.hasOwn(HEROES_BY_ID, id)).map(({ id }) => id);
}

export async function canPlayBrewmasterHero(userId: string, heroId: unknown): Promise<boolean> {
  return typeof heroId === "string" && Object.hasOwn(HEROES_BY_ID, heroId) &&
    (await loadBrewmasterHeroIds(userId)).includes(heroId);
}
