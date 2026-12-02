import { CAST, ORNAMENTS } from "./characters.mjs";

export const ART = {
  cover:"art/bd/heros-jeu-mind-the-track-duo.webp",
  london:"art/collection/decor-quais.webp",
  "mode-grammar":"art/passage/rail-insert.webp",
  "mode-vocab":"art/passage/refuge-cargo.webp",
  "mode-audio":"art/passage/quai-radio.webp",
  studio:"essais/word-run/art/worlds/studio.webp",
  observatory:"art/collection/decor-observatoire.webp",
  ...Object.fromEntries(CAST.flatMap(({id}) => [
    ["face-" + id,"art/personnages/" + id + "-visage.webp"],
    ["sil-" + id,"art/personnages/" + id + "-silhouette.webp"],
  ])),
  ...Object.fromEntries(Object.entries(ORNAMENTS).map(([id,key]) => [key,"art/ornements/" + id + ".webp"])),
};
export const DISTRICTS = [
  {name:"Londres · Les quais",art:"london",code:"LDN"},
  {name:"Studio Minuit",art:"studio",code:"STM"},
  {name:"Observatoire Boréal",art:"observatory",code:"OBS"},
];
