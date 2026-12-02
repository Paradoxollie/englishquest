#!/usr/bin/env node
/**
 * Builder for Brewmaster: The Quest Café & Lab.
 *
 * 1. Extracts English Quest's real classroom vocabulary bank (118 groups, 1,161 words, A1..B2+)
 *    and 70 curated English riddles into `vocab-bank.mjs`.
 * 2. Packages the shared character drawings and Brewmaster illustrations.
 * 3. Copies fonts (QuestDisplay & QuestText) and inlines them for standalone play.
 * 4. Outputs:
 *      - Web preview : public/essais/brewmaster/index.html
 *      - Standalone  : output/brewmaster/Brewmaster.html
 */

import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { BREWMASTER_ART_KEYS, BREWMASTER_SHARED_ART } from "./art-manifest.mjs";
import { HERO_STRIDE } from "./characters.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const require = createRequire(import.meta.url);
const customArtDir = path.join(here, "art");
const fontSourceDir = path.join(root, "public", "essais", "word-run", "art");
const webOutDir = path.join(root, "public", "essais", "brewmaster");
const webArtDir = path.join(webOutDir, "art");
const standaloneDir = path.join(root, "output", "brewmaster");
const standaloneFile = path.join(standaloneDir, "Brewmaster.html");
const vocabBankFile = path.join(here, "vocab-bank.mjs");

const MIME = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const THEME_LABELS = {
  TRAVEL: ["Voyages & Transports", "Travel"],
  FOOD: ["Nourriture & Aliments", "Food"],
  SPORTS: ["Sports & Actions", "Sports"],
  NATURE: ["Nature & Paysages", "Nature"],
  EDUCATION: ["École & Classe", "School"],
  CLOTHES: ["Vêtements", "Clothes"],
  "HOUSE & HOME": ["Maison & Objets", "Home"],
  FAMILY: ["Famille & Proches", "Family"],
  "BODY PARTS": ["Corps humain", "Body"],
  ANIMALS: ["Animaux", "Animals"],
  WEATHER: ["Météo & Climat", "Weather"],
  COLOURS: ["Couleurs", "Colours"],
  MUSIC: ["Musique", "Music"],
  GARDEN: ["Jardin", "Garden"],
  SEASIDE: ["Bord de mer", "Seaside"],
  CAMPING: ["Camping & Plein air", "Camping"],
  TIME: ["Temps & Dates", "Time"],
  WORKSHOP: ["Atelier & Outils", "Workshop"],
  CITY_LIFE: ["Vie en ville", "City Life"],
  FEELINGS: ["Émotions & Sentiments", "Feelings"],
  TECHNOLOGY: ["Technologie", "Tech"],
  SOCIAL_MEDIA: ["Médias & Réseaux", "Media"],
  FUTURE_JOBS: ["Métiers & Travail", "Jobs"],
  ENVIRONMENT_ISSUES: ["Environnement", "Ecology"],
  SPACE_MISSION: ["Espace & Astronomie", "Space"],
  "HEALTH & MEDICINE": ["Santé & Médecine", "Health"],
  "ART & CULTURE": ["Art & Culture", "Culture"],
  COOKING: ["Cuisine & Recettes", "Cooking"],
  DIPLOMACY: ["Diplomatie & Société", "Society"],
  "BUSINESS & ECONOMY": ["Économie & Budget", "Economy"],
  "CRIME & JUSTICE": ["Justice & Enquête", "Justice"],
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function toDataUrl(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
}

const tsCache = new Map();
function loadTs(rel) {
  const ts = require(path.join(root, "node_modules/typescript"));
  const full = path.resolve(root, rel);
  if (tsCache.has(full)) return tsCache.get(full);
  const src = fs.readFileSync(full, "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  tsCache.set(full, mod.exports);
  const req = (id) => {
    if (id.startsWith(".")) {
      let target = path.resolve(path.dirname(full), id);
      if (!fs.existsSync(target) && fs.existsSync(target + ".ts")) target += ".ts";
      return loadTs(path.relative(root, target));
    }
    if (id.startsWith("@/")) {
      let target = path.resolve(root, id.slice(2));
      if (!fs.existsSync(target) && fs.existsSync(target + ".ts")) target += ".ts";
      return loadTs(path.relative(root, target));
    }
    return require(id);
  };
  new Function("require", "module", "exports", out)(req, mod, mod.exports);
  tsCache.set(full, mod.exports);
  return mod.exports;
}

async function generateVocabBank() {
  const { vocabularyTopics } = loadTs("lib/games/words/vocabulary-topics.ts");
  const { curatedRiddles } = await import("../word-run/riddles.mjs");

  const topics = vocabularyTopics.map(([theme, level, entries], idx) => {
    const [titleFr, titleEn] = THEME_LABELS[theme] || [theme, theme];
    return {
      id: `vt-${idx + 1}`,
      theme,
      titleFr,
      titleEn,
      level,
      entries,
    };
  });

  const riddles = curatedRiddles.map(([level, clueEn, clueFr, ansEn, ansFr, d1En, d1Fr, d2En, d2Fr]) => ({
    level,
    clueEn,
    clueFr,
    ansEn,
    ansFr,
    decoys: [
      [d1En, d1Fr],
      [d2En, d2Fr],
    ],
  }));

  const content = `// Auto-generated from lib/games/words/vocabulary-topics.ts & prototypes/word-run/riddles.mjs
export const VOCAB_TOPICS = ${JSON.stringify(topics)};
export const VOCAB_RIDDLES = ${JSON.stringify(riddles)};
`;
  fs.writeFileSync(vocabBankFile, content, "utf8");
  const totalWords = topics.reduce((sum, t) => sum + t.entries.length, 0);
  return { topicCount: topics.length, totalWords, riddleCount: riddles.length };
}

function stripModuleSyntax(src, filename) {
  let out = src;
  out = out.replace(/^\s*import\s+[\s\S]*?from\s+["']\.\/[^"']+["'];?\s*$/gm, "");
  out = out.replace(/^\s*export\s*\{[\s\S]*?\};?\s*$/gm, "");
  out = out.replace(/^\s*export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, "");
  return `/* === ${filename} === */\n${out}\n`;
}

function bundleJs() {
  const orderedFiles = [
    "vocab-bank.mjs",
    "characters.mjs",
    "content-cafe.mjs",
    "content-lab.mjs",
    "campaigns.mjs",
    "audio.mjs",
    "engine.mjs",
    "replay.mjs",
    "renderer.mjs",
    "main.mjs",
  ];
  const parts = orderedFiles.map((file) =>
    stripModuleSyntax(fs.readFileSync(path.join(here, file), "utf8"), file)
  );
  return `"use strict";\n(() => {\n${parts.join("\n")}\n})();\n`;
}

async function resolveArt() {
  const webMap = {};
  const inlineMap = {};
  const versionedKeys = new Set([
    "hero-ollie", "face-ollie", "motion-ollie",
    "hero-leo", "hero-nora", "hero-milo", "hero-sora", "hero-vega",
    "hero-toby", "hero-ollie-chef", "hero-griff", "hero-yuki",
    "motion-leo", "motion-nora", "motion-milo", "motion-sora", "motion-vega",
    "motion-toby", "motion-ollie-chef", "motion-griff", "motion-yuki",
  ]);
  const files = BREWMASTER_ART_KEYS.map((key) => {
    const shared = BREWMASTER_SHARED_ART[key];
    if (shared) {
      const source = path.join(root, shared);
      if (!fs.existsSync(source)) throw new Error(`Missing shared English Quest artwork: ${shared}`);
      return { key, source, file: `${key}${path.extname(source)}` };
    }
    const file = [`${key}.webp`, `${key}.png`].find((name) => fs.existsSync(path.join(customArtDir, name)));
    if (!file) throw new Error(`Missing Brewmaster artwork: prototypes/brewmaster/art/${key}.webp`);
    return { key, source: path.join(customArtDir, file), file };
  });

  ensureDir(webArtDir);
  const existingArtFiles = fs.readdirSync(webArtDir);
  for (const { key, source, file } of files) {
    if (key === "cover") {
      webMap[key] = path.relative(webOutDir, source).split(path.sep).join("/");
      inlineMap[key] = toDataUrl(source);
      continue;
    }
    const ext = path.extname(file);
    const outputFile = versionedKeys.has(key)
      ? `${key}-${createHash("sha256").update(fs.readFileSync(source)).digest("hex").slice(0, 12)}${ext}`
      : file;
    if (versionedKeys.has(key)) {
      const staleRe = new RegExp(`^${key}(?:-[0-9a-f]{12})?\\${ext}$`);
      for (const existing of existingArtFiles) {
        if (existing !== outputFile && staleRe.test(existing)) {
          fs.rmSync(path.join(webArtDir, existing), { force: true });
        }
      }
    }
    const target = path.join(webArtDir, outputFile);
    if (key.startsWith("motion-")) {
      const { columns, rows, side } = HERO_STRIDE;
      const { width, height } = await sharp(source).metadata();
      if (width !== columns * side * 2 || height !== rows * side * 2) {
        throw new Error(`Unexpected Word Run atlas dimensions: ${source}`);
      }
      await sharp(source).resize(columns * side, rows * side).webp({ quality: 84 }).toFile(target);
    } else {
      fs.copyFileSync(source, target);
    }
    webMap[key] = `./art/${outputFile}`;
    inlineMap[key] = toDataUrl(target);
  }

  return { webMap, inlineMap };
}

function copyFontsAndInlineCss(cssRaw) {
  let inlineCss = cssRaw;
  for (const fontFile of ["display.woff2", "text.woff2"]) {
    const src = path.join(fontSourceDir, fontFile);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(webArtDir, fontFile));
      inlineCss = inlineCss.replace(`./art/${fontFile}`, toDataUrl(src));
    }
  }
  const license = path.join(fontSourceDir, "OFL.txt");
  if (fs.existsSync(license)) fs.copyFileSync(license, path.join(webArtDir, "OFL.txt"));
  return inlineCss;
}

async function build() {
  ensureDir(webOutDir);
  ensureDir(standaloneDir);

  const vocabStats = await generateVocabBank();
  const jsBundle = bundleJs();
  const cssRaw = fs.readFileSync(path.join(here, "style.css"), "utf8");
  const { webMap, inlineMap } = await resolveArt();
  const inlineCss = copyFontsAndInlineCss(cssRaw);

  fs.writeFileSync(path.join(webOutDir, "style.css"), cssRaw, "utf8");
  fs.writeFileSync(path.join(webOutDir, "brewmaster.js"), jsBundle, "utf8");

  const webHtml = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Brewmaster · The Quest Café &amp; Lab · English Quest</title>
  <link rel="stylesheet" href="../../game-ui/launch.css?v=4">
  <link rel="stylesheet" href="./style.css?v=3">
</head>
<body>
  <div id="brewmaster-root"></div>
  <script>window.__BREWMASTER_ART__ = ${JSON.stringify(webMap)};</script>
  <script src="./brewmaster.js?v=5"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(webOutDir, "index.html"), webHtml, "utf8");

  const safeJs = jsBundle.replace(/<\/script/gi, "<\\/script");
  const standaloneHtml = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Brewmaster · The Quest Café &amp; Lab · English Quest</title>
  <style>${inlineCss}</style>
</head>
<body>
  <div id="brewmaster-root"></div>
  <script>window.__BREWMASTER_ART__ = ${JSON.stringify(inlineMap)};</script>
  <script>${safeJs}</script>
</body>
</html>
`;
  fs.writeFileSync(standaloneFile, standaloneHtml, "utf8");

  const kb = (Buffer.byteLength(standaloneHtml, "utf8") / 1024).toFixed(1);
  console.log("Built Brewmaster: The Quest Café & Lab cleanly:");
  console.log(`  * Vocab Bank   : ${vocabStats.topicCount} themes (${vocabStats.totalWords} words) + ${vocabStats.riddleCount} English riddles`);
  console.log(`  * Web preview  : public/essais/brewmaster/index.html`);
  console.log(`  * Standalone   : output/brewmaster/Brewmaster.html (${kb} KB)`);
  console.log(`  * Artwork      : ${Object.keys(webMap).length} illustrated assets`);
}

await build();
