#!/usr/bin/env node
/** Publishes the vocabulary arenas and their recordings. Without --web the
 * builder also exports a portable HTML copy with embedded character art. */

import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HEROES as COLLECTION_HEROES } from "../brewmaster/characters.mjs";
import { SURVIVOR_ART_KEYS, SURVIVOR_SHARED_ART } from "./art-manifest.mjs";
import { BOSS_QUESTIONS } from "./boss-questions.mjs";
import { CURRICULUM_VOCAB, SAFE_CATEGORY_DECOYS, VOCAB_FAMILIES } from "./curriculum-vocab.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

const fontSourceDir = path.join(root, "public", "essais", "word-run", "art");
const webOutDir = path.join(root, "public", "essais", "word-survivor");
const webArtDir = path.join(webOutDir, "art");
const standaloneDir = path.join(root, "output", "word-survivor");
const standaloneFile = path.join(standaloneDir, "Word-Survivor.html");
const bankFile = path.join(here, "content-bank.mjs");

const MIME = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function toDataUrl(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
}

function generateContentBank() {
  const vocabChapters = CURRICULUM_VOCAB.map((ch) => ({
    id: ch.id,
    code: `vc-${ch.id}`,
    level: ch.level,
    cefr: ch.cefr,
    gradeFr: ch.gradeFr,
    family: ch.family || "quotidien",
    category: ch.category,
    titleFr: ch.titleFr,
    titleEn: ch.titleEn,
    safeCategories: SAFE_CATEGORY_DECOYS[ch.category] || ["clothes", "food_cooking", "animals"],
    entries: ch.entries,
  }));

  const content = `// Auto-generated from prototypes/word-survivor/curriculum-vocab.mjs (80 concrete themes, 1,600 words)
export const VOCAB_FAMILIES = ${JSON.stringify(VOCAB_FAMILIES)};
export const VOCAB_TOPICS = ${JSON.stringify(vocabChapters)};
`;
  fs.writeFileSync(bankFile, content, "utf8");

  return {
    vocabChapters: vocabChapters.length,
    vocabWords: vocabChapters.reduce((s, t) => s + t.entries.length, 0),
  };
}

function stripModuleSyntax(src, filename) {
  let out = src;
  out = out.replace(/^\s*import\s+[\s\S]*?from\s+["']\.{1,2}\/[^"']+["'];?\s*$/gm, "");
  out = out.replace(/^\s*export\s*\{[\s\S]*?\};?\s*$/gm, "");
  out = out.replace(/^\s*export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, "");
  return `/* === ${filename} === */\n${out}\n`;
}

function bundleJs() {
  const orderedFiles = [
    "content-bank.mjs",
    "boss-questions.mjs",
    "characters.mjs",
    "arenas.mjs",
    "upgrades.mjs",
    "audio.mjs",
    "engine.mjs",
    "replay.mjs",
    "renderer.mjs",
    "main.mjs",
  ];
  const parts = orderedFiles.map((file) =>
    stripModuleSyntax(fs.readFileSync(path.join(here, file), "utf8"), file)
  );
  const cast = COLLECTION_HEROES.map(({ id, name, roleFr, accent, ring }) => ({ id, name, roleFr, accent, ring }));
  return `"use strict";\n(() => {\nconst COLLECTION_HEROES = ${JSON.stringify(cast)};\n${parts.join("\n")}\n})();\n`;
}

function slugifyAudio(text) {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function resolveSiteWordAudio() {
  // Banque du site d'abord (voix naturelles des jeux), puis les prises propres a Hero Surge,
  // generees avec la meme voix Breeze et controlees par Whisper (output/prises-hero-surge).
  // Les dictees lentes de Spell Strike ne servent plus ici : leur debit ne convient pas au jeu.
  const sources = [
    { dir: path.join(root, "public", "audio", "mots"), relPrefix: "../../audio/mots" },
    { dir: path.join(webOutDir, "audio"), relPrefix: "./audio" },
  ];
  const available = new Map();
  for (const src of sources) {
    if (!fs.existsSync(src.dir)) continue;
    for (const file of fs.readdirSync(src.dir)) {
      if (!file.endsWith(".mp3")) continue;
      const base = file.slice(0, -4).toLowerCase();
      if (!available.has(base)) {
        available.set(base, `${src.relPrefix}/${file}`);
      }
    }
  }

  const neededTexts = new Set();
  for (const ch of CURRICULUM_VOCAB) {
    for (const [en] of ch.entries) neededTexts.add(en);
  }
  for (const bq of BOSS_QUESTIONS) {
    if (bq.speakEn) neededTexts.add(bq.speakEn);
  }

  const audioMap = {};
  for (const text of neededTexts) {
    const s = slugifyAudio(text);
    if (!s) continue;
    const hit = available.get(s);
    if (hit) {
      audioMap[s] = hit;
    }
  }
  return audioMap;
}

function resolveArt() {
  const webMap = {};
  const inlineMap = {};
  ensureDir(webArtDir);

  for (const key of SURVIVOR_ART_KEYS) {
    const sharedRel = SURVIVOR_SHARED_ART[key];
    const source = path.join(root, sharedRel);
    if (!fs.existsSync(source)) {
      throw new Error(`Missing shared English Quest artwork: ${sharedRel}`);
    }
    webMap[key] = path.relative(webOutDir, source).split(path.sep).join("/");
    if (!process.argv.includes("--web")) inlineMap[key] = toDataUrl(source);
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

// Ignore the transparent margins drawn around each original illustration. The browser
// can centre the actual artwork without downloading or decoding an extra sprite.
async function measureCastArt() {
  const frames = {};
  for (const [key, file] of Object.entries(SURVIVOR_SHARED_ART)) {
    if (!key.startsWith("face-") && !key.startsWith("sil-")) continue;
    const { data, info } = await sharp(path.join(root, file)).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
    const { width, height } = info;
    let left = width, top = height, right = -1, bottom = -1;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[y * width + x] < 16) continue;
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
    }
    if (right < left) throw new Error("Illustration vide : " + file);
    left = Math.max(0, left - 2); top = Math.max(0, top - 2);
    right = Math.min(width - 1, right + 2); bottom = Math.min(height - 1, bottom + 2);
    frames[key] = [width, height, left, top, right - left + 1, bottom - top + 1];
  }
  return frames;
}

async function build() {
  ensureDir(webOutDir);
  ensureDir(standaloneDir);

  const stats = generateContentBank();
  const frames = await measureCastArt();
  const jsBundle = "window.__WORD_SURVIVOR_FRAMES__ = " + JSON.stringify(frames) + ";\n" + bundleJs();
  const cssRaw = fs.readFileSync(path.join(here, "style.css"), "utf8");
  const launchCssPath = path.join(root, "public", "game-ui", "launch.css");
  const launchCssRaw = fs.existsSync(launchCssPath) ? fs.readFileSync(launchCssPath, "utf8") : "";
  const { webMap, inlineMap } = resolveArt();
  const webAudioMap = resolveSiteWordAudio();
  const inlineCss = `${launchCssRaw}\n${copyFontsAndInlineCss(cssRaw)}`;

  fs.writeFileSync(path.join(webOutDir, "style.css"), cssRaw, "utf8");
  fs.writeFileSync(path.join(webOutDir, "word-survivor.js"), jsBundle, "utf8");

  const version = createHash("sha256").update(jsBundle).update(cssRaw).digest("hex").slice(0, 10);
  const webHtml = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Hero Surge · English Quest</title>
  <link rel="stylesheet" href="../../game-ui/launch.css?v=4">
  <link rel="stylesheet" href="./style.css?v=${version}">
</head>
<body>
  <div id="word-survivor-root"></div>
  <script>window.__WORD_SURVIVOR_ART__ = ${JSON.stringify(webMap)};</script>
  <script>window.__WORD_SURVIVOR_AUDIO__ = ${JSON.stringify(webAudioMap)};</script>
  <script type="module" src="/art/heros-3d/heros-3d-bridge.mjs?v=3"></script>
  <script src="./word-survivor.js?v=${version}"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(webOutDir, "index.html"), webHtml, "utf8");

  if (process.argv.includes("--web")) return;

  const safeJs = jsBundle.replace(/<\/script/gi, "<\\/script");
  const standaloneHtml = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Hero Surge · English Quest</title>
  <style>${inlineCss}</style>
</head>
<body>
  <div id="word-survivor-root"></div>
  <script>window.__WORD_SURVIVOR_ART__ = ${JSON.stringify(inlineMap)};</script>
  <script>window.__WORD_SURVIVOR_AUDIO__ = {};</script>
  <script>${safeJs}</script>
</body>
</html>
`;
  fs.writeFileSync(standaloneFile, standaloneHtml, "utf8");
  fs.writeFileSync(path.join(standaloneDir, "Hero-Surge.html"), standaloneHtml, "utf8");

  const kb = (Buffer.byteLength(standaloneHtml, "utf8") / 1024).toFixed(1);
  console.log("Built Hero Surge cleanly:");
  console.log(`  * Vocab Bank   : ${stats.vocabChapters}/80 concrete themes (${stats.vocabWords} essential words, A1 6e -> B2 Term)`);
  console.log(`  * Boss Quiz    : ${BOSS_QUESTIONS.length} English boss challenges`);
  console.log(`  * Site Audio   : ${Object.keys(webAudioMap).length} recorded MP3 words linked (+ Web Speech fallback)`);
  console.log(`  * Web preview  : public/essais/word-survivor/index.html`);
  console.log(`  * Standalone   : output/word-survivor/Hero-Surge.html (${kb} KB)`);
  console.log(`  * Artwork      : ${Object.keys(webMap).length} illustrated assets`);
}

await build();
