import "server-only";

/**
 * Couvertures publiées dans `public/` pour l'accueil et les pages de jeux.
 * Évite `fs.existsSync` dynamique côté serveur (qui faisait tracer les 18 500+
 * fichiers de `public/` dans chaque fonction Vercel et alourdissait les démarrages).
 */
const PUBLISHED_ART = new Set<string>([
  "/art/bd/couverture-heros.jpg",
  "/art/bd/hero-surge.webp",
  "/art/bd/heros-jeu-brewmaster-duo.webp",
  "/art/bd/heros-jeu-echo-signal-v3.jpg",
  "/art/bd/heros-jeu-enigma-scroll.jpg",
  "/art/bd/heros-jeu-flash-translation.jpg",
  "/art/bd/heros-jeu-flashback.jpg",
  "/art/bd/heros-jeu-grammar-rush.jpg",
  "/art/bd/heros-jeu-mind-the-track-duo.webp",
  "/art/bd/heros-jeu-soundcaster-duo.webp",
  "/art/bd/heros-jeu-space-lex.jpg",
  "/art/bd/heros-jeu-speed-verb-challenge.jpg",
  "/art/bd/heros-jeu-spell-strike-v3.jpg",
  "/art/bd/heros-jeu-wordfall.jpg",
  "/essais/word-run/art/cover-ollie.webp",
  "/inkbound-arena/art/arena-cover-ollie.webp",
]);

/**
 * Retourne le chemin public si le visuel publié existe dans `public/`, sinon null.
 */
export function resolveArt(publicPath: string | null | undefined): string | null {
  if (!publicPath) {
    return null;
  }
  return PUBLISHED_ART.has(publicPath) ? publicPath : null;
}
