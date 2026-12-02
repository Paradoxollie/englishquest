#!/usr/bin/env node
/**
 * Web preview and offline builder for Soundcaster.
 *
 * 1. Generates `audio-manifest.json` (700 words across 609 challenges).
 * 2. Packages all 700 Breeze HD English voice MP3s (`prototypes/beat-and-speak/audio/*.mp3`)
 *    and the four music loops and nine effects (`prototypes/beat-and-speak/studio-sfx/*.mp3`)
 *    into `public/essais/beat-and-speak/` AND embeds them inline for 100% offline standalone play!
 * 3. Packages the shared launch stylesheet, the cast, the illustrated rooms and the ornaments.
 * 4. Writes both `output/beat-and-speak/Soundcaster.html` and `output/beat-and-speak/Beat-And-Speak.html`.
 */

import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { HEROES as collectionHeroes } from "../brewmaster/characters.mjs";
import { BEAT_ART_KEYS, BEAT_SHARED_ART } from "./art-manifest.mjs";
import { buildKokoroAudioManifest } from "./phonology-bank.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

const fontSourceDir = path.join(root, "public", "essais", "word-run", "art");
const localVoiceDir = path.join(here, "audio");
const localStudioDir = path.join(here, "studio-sfx");
const webOutDir = path.join(root, "public", "essais", "beat-and-speak");
const webArtDir = path.join(webOutDir, "art");
const webAudioDir = path.join(webOutDir, "audio");
const webStudioDir = path.join(webOutDir, "studio-sfx");
const standaloneDir = path.join(root, "output", "beat-and-speak");
const standaloneMainFile = path.join(standaloneDir, "Soundcaster.html");
const standaloneCompatFile = path.join(standaloneDir, "Beat-And-Speak.html");
const manifestFile = path.join(here, "audio-manifest.json");

const MIME = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function toDataUrl(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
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
    "../../lib/profile/economy.ts",
    "../../lib/shop/ornament-anchors.ts",
    "rooms.mjs",
    "characters.mjs",
    "phonology-bank.mjs",
    "audio.mjs",
    "engine.mjs",
    "replay.mjs",
    "renderer.mjs",
    "main.mjs",
  ];
  const parts = orderedFiles.map((file) => {
    let src = fs.readFileSync(path.join(here, file), "utf8");
    if (file.endsWith(".ts")) {
      src = ts.transpileModule(src, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
      }).outputText;
    }
    return stripModuleSyntax(src, file);
  });
  const cast = collectionHeroes.map(({ id, name, roleFr, accent, ring }) => ({ id, name, roleFr, accent, ring }));
  return `"use strict";\n(() => {\nconst COLLECTION_HEROES = ${JSON.stringify(cast)};\n${parts.join("\n")}\n})();\n`;
}

function resolveArt() {
  const webMap = {};
  const inlineMap = {};
  ensureDir(webArtDir);

  for (const key of BEAT_ART_KEYS) {
    const sharedRel = BEAT_SHARED_ART[key];
    const source = path.join(root, sharedRel);
    if (!fs.existsSync(source)) {
      throw new Error(`Missing shared English Quest artwork: ${sharedRel}`);
    }
    webMap[key] = path.relative(webOutDir, source).split(path.sep).join("/");
    inlineMap[key] = toDataUrl(source);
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

function resolveVoices(manifest) {
  const availableClips = [];
  const inlineVoices = {};
  if (!manifest.clips.every(({ id }) => fs.existsSync(path.join(localVoiceDir, id + ".mp3")))) {
    execFileSync(process.execPath, [path.join(root, "scripts", "game-audio-packs.cjs"), "--soundcaster"], { stdio: "inherit" });
  }
  ensureDir(webAudioDir);
  for (const clip of manifest.clips) {
    const src = path.join(localVoiceDir, `${clip.id}.mp3`);
    if (fs.existsSync(src) && fs.statSync(src).size > 200) {
      const dst = path.join(webAudioDir, `${clip.id}.mp3`);
      fs.copyFileSync(src, dst);
      availableClips.push(clip.id);
      inlineVoices[clip.id] = toDataUrl(src);
    }
  }
  return { availableClips, inlineVoices };
}

function resolveStudioKit() {
  const studioIds = [];
  const inlineStudio = {};
  if (!fs.existsSync(localStudioDir)) {
    return { studioIds, inlineStudio };
  }
  ensureDir(webStudioDir);
  const validFiles = new Set(
    fs.readdirSync(localStudioDir).filter((f) => f.endsWith(".mp3"))
  );
  for (const existing of fs.readdirSync(webStudioDir)) {
    if (existing.endsWith(".mp3") && !validFiles.has(existing)) {
      fs.unlinkSync(path.join(webStudioDir, existing));
    }
  }
  for (const file of [...validFiles].sort()) {
    const id = path.basename(file, ".mp3");
    const src = path.join(localStudioDir, file);
    if (fs.statSync(src).size > 200) {
      const dst = path.join(webStudioDir, file);
      fs.copyFileSync(src, dst);
      studioIds.push(id);
      inlineStudio[id] = toDataUrl(src);
    }
  }
  return { studioIds, inlineStudio };
}

function build() {
  ensureDir(webOutDir);
  ensureDir(standaloneDir);

  const audioManifest = buildKokoroAudioManifest();
  const manifestJson = JSON.stringify(audioManifest, null, 2) + "\n";
  fs.writeFileSync(manifestFile, manifestJson, "utf8");
  fs.writeFileSync(path.join(webOutDir, "audio-manifest.json"), manifestJson, "utf8");

  const { availableClips, inlineVoices } = resolveVoices(audioManifest);
  const { studioIds, inlineStudio } = resolveStudioKit();
  const jsBundle = bundleJs();
  const cssRaw = fs.readFileSync(path.join(here, "style.css"), "utf8");
  const { webMap, inlineMap } = resolveArt();
  const launchCss = fs.readFileSync(path.join(root, "public", "game-ui", "launch.css"), "utf8");
  const inlineCss = launchCss + "\n" + copyFontsAndInlineCss(cssRaw);

  fs.writeFileSync(path.join(webOutDir, "style.css"), cssRaw, "utf8");
  fs.writeFileSync(path.join(webOutDir, "beat-and-speak.js"), jsBundle, "utf8");

  const webHtml = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Soundcaster · Les salles de l’écho · English Quest</title>
  <link rel="stylesheet" href="../../game-ui/launch.css">
  <link rel="stylesheet" href="./style.css">
</head>
<body>
  <div id="beat-and-speak-root"></div>
  <script>window.__BEAT_AND_SPEAK_ART__ = ${JSON.stringify(webMap)};window.__BEAT_AND_SPEAK_CLIPS__ = ${JSON.stringify(availableClips)};window.__BEAT_AND_SPEAK_STUDIO_LIST__ = ${JSON.stringify(studioIds)};</script>
  <script src="./beat-and-speak.js"></script>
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
  <title>Soundcaster · Les salles de l’écho · English Quest</title>
  <style>${inlineCss}</style>
</head>
<body>
  <div id="beat-and-speak-root"></div>
  <script>window.__BEAT_AND_SPEAK_ART__ = ${JSON.stringify(inlineMap)};window.__BEAT_AND_SPEAK_CLIPS__ = ${JSON.stringify(availableClips)};window.__BEAT_AND_SPEAK_STUDIO_LIST__ = ${JSON.stringify(studioIds)};window.__BEAT_AND_SPEAK_VOICE_DATA__ = ${JSON.stringify(inlineVoices)};window.__BEAT_AND_SPEAK_STUDIO_SFX__ = ${JSON.stringify(inlineStudio)};</script>
  <script>${safeJs}</script>
</body>
</html>
`;
  fs.writeFileSync(standaloneMainFile, standaloneHtml, "utf8");
  fs.writeFileSync(standaloneCompatFile, standaloneHtml, "utf8");

  const kb = (Buffer.byteLength(standaloneHtml, "utf8") / 1024).toFixed(1);
  console.log("Built Soundcaster for web and offline play:");
  console.log(`  * Studio Band/SFX : ${studioIds.length} real studio instrument & SFX MP3s packaged`);
  console.log(`  * Breeze Voices   : ${availableClips.length}/${audioManifest.clipCount} neural MP3 clips packaged (web + offline)`);
  console.log(`  * Web preview     : public/essais/beat-and-speak/index.html`);
  console.log(`  * Standalone      : output/beat-and-speak/Soundcaster.html & Beat-And-Speak.html (${kb} KB)`);
  console.log(`  * Artwork         : ${Object.keys(webMap).length} illustrated English Quest assets`);
}

build();
