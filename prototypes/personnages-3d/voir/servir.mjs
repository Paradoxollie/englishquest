// Petit serveur local, en lecture seule, pour regarder un personnage dans le navigateur.
// Il sert le dépôt sur 127.0.0.1 seulement : node prototypes/personnages-3d/voir/servir.mjs
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const PORT = Number(process.env.PORT || 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".glb": "model/gltf-binary",
  ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".mp4": "video/mp4",
};
// Seuls ces dossiers sont lisibles : le moteur 3D, les sources de l'atelier et ses sorties.
const OUVERTS = [
  "prototypes/personnages-3d/",
  "output/personnages-3d/",
  "public/essais/word-run/vendor/",
  "public/art/personnages/",
  "public/art/heros-3d/",
  "public/art/ornements/",
];

createServer((demande, reponse) => {
  let chemin = decodeURIComponent(new URL(demande.url, "http://local").pathname);
  if (chemin === "/") {
    reponse.writeHead(302, { Location: "/prototypes/personnages-3d/voir/" });
    return reponse.end();
  }
  if (chemin.endsWith("/")) chemin += "index.html";
  const relatif = normalize(chemin).split(sep).join("/").replace(/^\/+/, "");
  const fichier = join(RACINE, relatif);
  const type = TYPES[extname(fichier).toLowerCase()];
  let taille = -1;
  if (type && fichier.startsWith(RACINE + sep) && OUVERTS.some((d) => relatif.startsWith(d))) {
    try { const s = statSync(fichier); if (s.isFile()) taille = s.size; } catch { /* absent */ }
  }
  if (taille < 0) {
    reponse.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return reponse.end("Introuvable");
  }
  reponse.writeHead(200, { "Content-Type": type, "Content-Length": taille, "Cache-Control": "no-store" });
  createReadStream(fichier).pipe(reponse);
}).listen(PORT, "127.0.0.1", () => console.log("Atelier des personnages : http://127.0.0.1:" + PORT + "/"));
