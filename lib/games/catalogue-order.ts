import { createHash } from "node:crypto";
import type { GameConfig } from "./config";

/** Une première place par jeu et par cycle. Les autres places dépendent du jour civil à Paris. */
export function dailyCatalogueOrder(games: readonly GameConfig[], parisDay: string): GameConfig[] {
  if (!games.length) return [];
  const day = Date.parse(`${parisDay}T00:00:00Z`) / 86_400_000;
  const first = games[((day % games.length) + games.length) % games.length];
  const shuffled = games.filter(game => game !== first)
    .map(game => ({ game, key: createHash("sha256").update(`${parisDay}/${game.slug}`).digest("hex") }))
    .sort((a, b) => a.key.localeCompare(b.key))
    .map(({ game }) => game);

  const leading = [first];
  const skills = new Set([first.skills[0]]);
  for (const game of shuffled) {
    if (skills.has(game.skills[0])) continue;
    leading.push(game);
    skills.add(game.skills[0]);
    if (leading.length === 3) break;
  }
  return [...leading, ...shuffled.filter(game => !leading.includes(game))];
}
