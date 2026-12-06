// Essai local des héros dans les jeux : node prototypes/personnages-3d/jeux/servir.mjs
// Ce petit serveur, en lecture seule et sur 127.0.0.1 seulement, sert les fichiers du site (`public/`) et
// glisse dans Word Run et Hero Surge, au moment de les envoyer au navigateur, les héros dessinés et animés
// (`output/personnages-3d/marionnettes`), les héros tirés d'une statuette générée et peints avec leurs dessins
// (`output/personnages-3d/generes`) ou les héros modelés en 3D (`output/personnages-3d`). Il n'écrit rien :
// le site publié et les jeux construits dans `public/essais/` restent tels quels.
import { createServer } from "node:http";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const SITE = join(RACINE, "public");
const ATELIER = join(RACINE, "prototypes", "personnages-3d");
const ANIM2D_PROTO = join(RACINE, "prototypes", "animation-2d");
const MODELES = join(RACINE, "output", "personnages-3d");
const ANIM2D_OUT = join(RACINE, "output", "animation-2d");
const PORT = Number(process.env.PORT || 4174);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".glb": "model/gltf-binary", ".txt": "text/plain; charset=utf-8",
  ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp4": "video/mp4",
  ".woff2": "font/woff2", ".woff": "font/woff", ".webmanifest": "application/manifest+json",
};
const MODULE = '<script type="module" src="/heros-3d/heros-3d.mjs"></script>';

// Liste automatiquement tous les héros disposant d'un cycle 2D HD dans `output/animation-2d/<id>/`.
// Garde Ollie sur son cycle 2D d'origine (`public/essais/word-run/art/heroes/ollie-cycle.webp`) que Pierre apprécie.
function listerHeros2dHd() {
  try {
    return readdirSync(ANIM2D_OUT, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== "ollie" && existsSync(join(ANIM2D_OUT, d.name, `${d.name}-cycle.webp`)))
      .map((d) => d.name)
      .sort();
  } catch {
    return [];
  }
}

// Chaque retouche remplace un passage exact du jeu construit. Si le jeu a changé et que le passage est
// introuvable, la page le dit dans la console du serveur et le jeu est servi avec ses dessins.
const RETOUCHES = {
  "/essais/word-run/index.html": [
    // `wordRunMedia` met le jeu en « essai libre » (tous les héros jouables sans compte) et branche nos sprites 2D HD
    // en mémoire par défaut (et comme repli propre en mode 3D), sauf si `?heros=2d` (comparaison dessins d'origine).
    ['<script type="module" src="word-run.js',
      () => {
        const ids = JSON.stringify(listerHeros2dHd());
        return "<script>(function(){window.wordRunMedia=window.wordRunMedia||{};" +
          "var m=new URLSearchParams(location.search).get('heros');" +
          "if(m!=='2d'){" + ids + ".forEach(function(id){" +
          "['cycle','jump','slide','run','stride0','stride1','stride2','stride3','stride4','stride5','stride6','stride7'].forEach(function(p){" +
          "window.wordRunMedia['art/heroes/'+id+'-'+p+'.webp']='/animation-2d/'+id+'/'+id+'-'+p+'.webp';" +
          "});});}})();</script>\n  " + MODULE +
          '\n  <script type="module" src="word-run.js';
      }],
  ],
  "/essais/word-run/word-run.js": [
    ["function buildHeroMesh3D(charId, cosmeticsSet) {",
      "function buildHeroMesh3D(charId, cosmeticsSet) {\n" +
      "  if (window.Heros3D) return window.Heros3D.wordRun(THREE, charId, cosmeticsSet, buildPaperHeroMesh3D, getPaperHero);\n" +
      "  return buildPaperHeroMesh3D(charId, cosmeticsSet);\n}\n\nfunction buildPaperHeroMesh3D(charId, cosmeticsSet) {"],
    ["heroObj.setPose(pose, p.strideCycle, hitVisibility(p, state.t));",
      "heroObj.setPose(pose, p.strideCycle, hitVisibility(p, state.t), p);"],
  ],
  "/essais/word-survivor/index.html": [
    ['<script src="./word-survivor.js', MODULE + '\n  <script src="./word-survivor.js'],
  ],
  "/essais/word-survivor/word-survivor.js": [
    ["function drawHeroSprite(entry, targetH, squashX = 1, squashY = 1) {",
      "function drawHeroSprite(entry, targetH, squashX = 1, squashY = 1) {\n" +
      "    const h3 = window.Heros3D && window.Heros3D.vignette;\n" +
      "    if (h3 && h3.prete) {\n" +
      "      const s = targetH / h3.hauteur;\n" +
      "      ctx.drawImage(h3.toile, -h3.axe * s * squashX, -h3.sol * s * squashY, h3.toile.width * s * squashX, h3.toile.height * s * squashY);\n" +
      "      return true;\n    }"],
    ["function drawHero(state, aimState) {",
      "function drawHero(state, aimState) {\n    if (window.Heros3D) window.Heros3D.surge(state, aimState);"],
    // Le héros animé court pour de bon : le rebond, l'écrasement et le flip 2D ne servent plus en 360° 3D.
    // Un héros qui n'a pas encore sa version animée garde son dessin, donc aussi son rebond et son flip.
    ["function drawHero(state, aimState) {",
      "const herosAnime = () => !!(window.Heros3D && window.Heros3D.vignette.prete);\n" +
      "  const heros360 = () => !!(window.Heros3D && window.Heros3D.vignette.prete && window.Heros3D.vignette.orientation360);\n\n  function drawHero(state, aimState) {"],
    ["const bounce = moving && !reduceMotion ?", "const bounce = moving && !reduceMotion && !herosAnime() ?"],
    ["const squashX = moving && !reduceMotion ?", "const squashX = moving && !reduceMotion && !herosAnime() ?"],
    ["const squashY = moving && !reduceMotion ?", "const squashY = moving && !reduceMotion && !herosAnime() ?"],
    ["ctx.rotate(lean);\n    ctx.scale(lastFacingSign, 1);",
      "if (!heros360()) { ctx.rotate(lean); ctx.scale(lastFacingSign, 1); }"],
    ["ctx.scale(ghost.facingX < -0.1 ? -1 : 1, 1);",
      "if (!heros360()) ctx.scale(ghost.facingX < -0.1 ? -1 : 1, 1);"],
  ],
};

function retoucher(chemin, texte) {
  for (const [ancien, nouveau] of RETOUCHES[chemin]) {
    if (!texte.includes(ancien)) {
      console.warn(`Retouche impossible dans ${chemin} : « ${ancien.slice(0, 60)} » est introuvable.`);
      continue;
    }
    const remp = typeof nouveau === "function" ? nouveau() : nouveau;
    texte = texte.replace(ancien, () => remp);
  }
  return texte;
}

// Adresse demandée -> fichier sur le disque, dans l'un des dossiers ouverts en lecture.
function fichier(chemin) {
  if (chemin === "/") return join(ATELIER, "jeux", "index.html");
  if (chemin === "/animation-2d" || chemin === "/animation-2d/" || chemin === "/animation-2d/index.html") {
    return join(ANIM2D_PROTO, "index.html");
  }
  const anim2d = /^\/animation-2d\/([a-z0-9-]+)\/([a-z0-9-]+\.(?:webp|png|jpg))$/.exec(chemin);
  if (anim2d) return join(ANIM2D_OUT, anim2d[1], anim2d[2]);
  if (chemin === "/heros-3d/heros-3d.mjs") return join(ATELIER, "jeux", "heros-3d.mjs");
  if (chemin === "/heros-3d/lire-glb.mjs") return join(ATELIER, "voir", "lire-glb.mjs");
  const modele = /^\/heros-3d\/modeles\/([a-z0-9-]+)\.glb$/.exec(chemin);
  if (modele) return join(MODELES, modele[1], modele[1] + ".glb");
  const marionnette = /^\/heros-3d\/marionnettes\/([a-z0-9-]+)\.glb$/.exec(chemin);
  if (marionnette) return join(MODELES, "marionnettes", marionnette[1], marionnette[1] + ".glb");
  const genere = /^\/heros-3d\/generes\/([a-z0-9-]+)\.glb$/.exec(chemin);
  if (genere) return join(MODELES, "generes", genere[1], genere[1] + ".glb");
  if (chemin.startsWith("/heros-3d/")) return null;
  const relatif = normalize(chemin).split(sep).join("/").replace(/^\/+/, "");
  const cible = join(SITE, relatif);
  return cible.startsWith(SITE + sep) ? cible : null;
}

createServer((demande, reponse) => {
  let chemin = decodeURIComponent(new URL(demande.url, "http://local").pathname);
  if (chemin === "/animation-2d/liste.json") {
    const corps = Buffer.from(JSON.stringify(listerHeros2dHd()), "utf8");
    reponse.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Length": corps.length });
    return reponse.end(corps);
  }
  if (chemin !== "/" && chemin.endsWith("/")) chemin += "index.html";
  const cible = fichier(chemin);
  const type = cible && TYPES[extname(cible).toLowerCase()];
  let taille = -1;
  if (type) {
    try { const s = statSync(cible); if (s.isFile()) taille = s.size; } catch { /* absent */ }
  }
  if (taille < 0) {
    reponse.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return reponse.end("Introuvable");
  }
  const entetes = { "Content-Type": type, "Cache-Control": "no-store" };
  if (RETOUCHES[chemin]) {
    const corps = Buffer.from(retoucher(chemin, readFileSync(cible, "utf8")), "utf8");
    reponse.writeHead(200, { ...entetes, "Content-Length": corps.length });
    return reponse.end(corps);
  }
  reponse.writeHead(200, { ...entetes, "Content-Length": taille });
  createReadStream(cible).pipe(reponse);
}).listen(PORT, "127.0.0.1", () => console.log("Essai des héros dans les jeux : http://127.0.0.1:" + PORT + "/"));
