import { HEROES } from "../brewmaster/characters.mjs";
import { SHOP_ORNAMENTS } from "../beat-and-speak/characters.mjs";

export const SIGNALS = {
  brake:{name:"Frein de lecture",description:"Ralentit tous les trains pendant 4 secondes.",active:"Trains au ralenti"},
  scout:{name:"Éclaireur",description:"Affiche le quai prévu de chaque train pendant 5 secondes.",active:"Itinéraires visibles"},
  hold:{name:"Espace-trains",description:"Retarde le prochain départ de 5 secondes.",active:"Départ retenu"},
};
const scouts = new Set(["sam","basile","alma","atlas","iona","sora","vega","griff"]);
const dispatchers = new Set(["juno","k7","zenith","rowan","silex","milo","ollie-chef"]);
export const CAST = HEROES.map(({id,name,roleFr,accent,ring}) => ({
  id,name,role:roleFr,accent,ring, signal:scouts.has(id)?"scout":dispatchers.has(id)?"hold":"brake",
}));
export const heroById = Object.fromEntries(CAST.map(h=>[h.id,h]));
export const ORNAMENTS = Object.fromEntries(SHOP_ORNAMENTS.map(({id,artKey}) => [id,artKey]));
export function wardrobe(config) {
  const account = config?.mode === "account";
  const heroIds = CAST.map(hero => hero.id);
  const equipped = config?.equippedOrnamentId;
  const ornament = account && typeof equipped === "string" && Object.hasOwn(ORNAMENTS,equipped)
    && Array.isArray(config.ownedOrnaments) && config.ownedOrnaments.includes(equipped) ? ORNAMENTS[equipped] : null;
  return {heroIds,ornament};
}
