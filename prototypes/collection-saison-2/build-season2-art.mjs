#!/usr/bin/env node
/**
 * Season 2 Collection Art & Articulated Run-Cycle Baker for English Quest.
 * Converts all 20 high-res ChatGPT PNGs into lightweight WebP assets:
 *  - 4 backdrops (960x540 WebP) -> public/art/collection/
 *  - 1 ship skin (320x320 WebP) -> public/art/collection/
 *  - 6 animated-ready wings/auras (512x512 WebP) -> public/art/ornements/
 *  - 9 heroes (silhouette + face portrait WebP) -> public/art/personnages/
 *  - 9 articulated 32-frame 8x4 run cycles (2048x1024 WebP) + stride0..7, run, jump, slide
 *    -> public/essais/word-run/art/heroes/ (shared automatically with Brewmaster!)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const srcDir = path.join(here, "art");
const collectionOut = path.join(root, "public", "art", "collection");
const ornamentsOut = path.join(root, "public", "art", "ornements");
const heroesArtOut = path.join(root, "public", "art", "personnages");
const wordRunHeroesOut = path.join(root, "public", "essais", "word-run", "art", "heroes");
const qaDir = process.env.SEASON2_QA_DIR || null;

for (const d of [collectionOut, ornamentsOut, heroesArtOut, wordRunHeroesOut]) {
  fs.mkdirSync(d, { recursive: true });
}

const BACKGROUNDS = [
  ["cafe-du-port-au-crepuscule.png", "decor-cafe-port.webp"],
  ["serre-des-potions.png", "decor-serre-potions.webp"],
  ["toits-de-londres-sous-la-pluie-neon.png", "decor-toits-neon.webp"],
  ["citadelle-des-nuages.png", "decor-citadelle-nuages.webp"],
];

const SHIPS = [
  ["eclair-de-cuivre.png", "vaisseau-eclair-cuivre.webp"],
];

const ORNAMENTS = [
  ["ailes-de-plume-et-d-encre.png", "ailes-plume-encre.webp"],
  ["ailes-de-cuivre-steampunk.png", "ailes-cuivre-steampunk.webp"],
  ["aura-electrique-du-studio.png", "aura-electrique-studio.webp"],
  ["ailes-de-phenix-solaire.png", "ailes-phenix-solaire.webp"],
  ["ailes-d-aurore-boreale.png", "ailes-aurore-boreale.webp"],
  ["ailes-et-halo-astral.png", "ailes-halo-astral.webp"],
];

// Match the existing collection cards by cropping each finished figure at the legs.
// Face crops are measured on the 1024×1536 originals (left, top, size).
const HERO_SPECS = [
  { id: "leo", src: "leo-skateur-des-toits.png", rig: "biped", hipFrac: 0.48, kneeFrac: 0.72, splitBias: 0.50, face: [315, 10, 355], targetH: 214, cardBottom: 0.67 },
  { id: "nora", src: "nora-alchimiste-de-la-serre.png", rig: "biped", hipFrac: 0.59, kneeFrac: 0.78, splitBias: 0.50, face: [265, 10, 440], targetH: 214, cardBottom: 0.72 },
  { id: "milo", src: "milo-chevalier-de-plume.png", rig: "biped", hipFrac: 0.54, kneeFrac: 0.76, splitBias: 0.52, face: [405, 65, 350], targetH: 214, cardBottom: 0.70 },
  { id: "sora", src: "sora-acrobate-du-vent.png", rig: "biped", hipFrac: 0.51, kneeFrac: 0.74, splitBias: 0.48, face: [185, 10, 415], targetH: 214, cardBottom: 0.68 },
  { id: "vega", src: "vega-gardienne-du-temps.png", rig: "biped", hipFrac: 0.62, kneeFrac: 0.80, splitBias: 0.44, capeBands: [0.22, 0.63], face: [260, 10, 410], targetH: 214, cardBottom: 0.72 },
  { id: "toby", src: "toby-renard-facteur.png", rig: "quadruped", bellyFrac: 0.62, splitX: 0.54, tailX: 0.34, face: [435, 175, 530], targetH: 184, cardBottom: 0.81 },
  { id: "griff", src: "griff-griffon-de-londres.png", rig: "griffin", bellyFrac: 0.64, splitX: 0.50, tailX: 0.24, face: [460, 235, 450], targetH: 196, cardBottom: 0.81 },
  { id: "ollie-chef", src: "ollie-maitre-chef.png", rig: "quadruped", bellyFrac: 0.65, splitX: 0.54, tailX: 0.35, face: [435, 215, 555], targetH: 176, cardBottom: 0.79 },
  { id: "yuki", src: "yuki-chouette-des-archives.png", rig: "owl", hipFrac: 0.79, scarfX: 0.34, face: [285, 125, 535], targetH: 198, cardBottom: 0.88 },
];

const CELL = 256;
const FLOOR = 236;
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };

function sampleBilinear(buf, w, h, x, y, out) {
  if (x < 0 || y < 0 || x >= w - 1 || y >= h - 1) {
    out[0] = out[1] = out[2] = out[3] = 0;
    return;
  }
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const i00 = (y0 * w + x0) * 4;
  const i10 = i00 + 4;
  const i01 = i00 + w * 4;
  const i11 = i01 + 4;
  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;
  // Premultiplied alpha blending prevents dark fringe halos!
  const a00 = buf[i00 + 3] * w00;
  const a10 = buf[i10 + 3] * w10;
  const a01 = buf[i01 + 3] * w01;
  const a11 = buf[i11 + 3] * w11;
  const aSum = a00 + a10 + a01 + a11;
  if (aSum < 0.5) {
    out[0] = out[1] = out[2] = out[3] = 0;
    return;
  }
  out[0] = Math.round((buf[i00] * a00 + buf[i10] * a10 + buf[i01] * a01 + buf[i11] * a11) / aSum);
  out[1] = Math.round((buf[i00 + 1] * a00 + buf[i10 + 1] * a10 + buf[i01 + 1] * a01 + buf[i11 + 1] * a11) / aSum);
  out[2] = Math.round((buf[i00 + 2] * a00 + buf[i10 + 2] * a10 + buf[i01 + 2] * a01 + buf[i11 + 2] * a11) / aSum);
  out[3] = Math.min(255, Math.round(aSum));
}

function alphaOver(dst, src) {
  for (let i = 0; i < dst.length; i += 4) {
    const sa = src[i + 3];
    if (!sa) continue;
    const da = dst[i + 3];
    if (!da || sa === 255) {
      dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; dst[i + 3] = sa;
      continue;
    }
    const inv = (255 - sa) / 255;
    const outA = sa + da * inv;
    dst[i]     = Math.round((src[i] * sa + dst[i] * da * inv) / outA);
    dst[i + 1] = Math.round((src[i + 1] * sa + dst[i + 1] * da * inv) / outA);
    dst[i + 2] = Math.round((src[i + 2] * sa + dst[i + 2] * da * inv) / outA);
    dst[i + 3] = Math.min(255, Math.round(outA));
  }
}

function rotateInv(x, y, cx, cy, angleRad, sx = 1, sy = 1) {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  const c = Math.cos(-angleRad);
  const s = Math.sin(-angleRad);
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

// Compute tight alpha bounding box of raw RGBA buffer
function findBounds(buf, w, h) {
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY, bw: maxX - minX + 1, bh: maxY - minY + 1 };
}

// Find clean vertical valley between left & right legs below hipY
function findLegSplitX(buf, w, h, bounds, hipY, kneeY, bias = 0.5) {
  const startX = Math.floor(bounds.minX + bounds.bw * (bias - 0.16));
  const endX = Math.ceil(bounds.minX + bounds.bw * (bias + 0.16));
  let bestX = Math.round(bounds.minX + bounds.bw * bias);
  let bestScore = Infinity;
  for (let x = startX; x <= endX; x++) {
    let solid = 0;
    for (let y = Math.floor(hipY + (kneeY - hipY) * 0.25); y <= bounds.maxY; y++) {
      if (buf[(y * w + x) * 4 + 3] > 30) solid++;
    }
    const centerDist = Math.abs(x - (bounds.minX + bounds.bw * bias)) * 0.15;
    const score = solid + centerDist;
    if (score < bestScore) {
      bestScore = score;
      bestX = x;
    }
  }
  return bestX;
}

// Prepare a normalized 256x256 registered source buffer with character feet on FLOOR
async function registerHero256(srcPath, targetH) {
  const trimmed = await sharp(srcPath).trim({ threshold: 12 }).png().toBuffer();
  const meta = await sharp(trimmed).metadata();
  const maxW = 206;
  const scale = Math.min(targetH / meta.height, maxW / meta.width);
  const rw = Math.max(1, Math.round(meta.width * scale));
  const rh = Math.max(1, Math.round(meta.height * scale));
  const resized = await sharp(trimmed).resize(rw, rh, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer();

  const canvas = Buffer.alloc(CELL * CELL * 4);
  const offX = Math.round((CELL - rw) / 2);
  const offY = Math.max(4, FLOOR - rh);
  for (let y = 0; y < rh; y++) {
    const dy = offY + y;
    if (dy < 0 || dy >= CELL) continue;
    for (let x = 0; x < rw; x++) {
      const dx = offX + x;
      if (dx < 0 || dx >= CELL) continue;
      const si = (y * rw + x) * 4;
      const di = (dy * CELL + dx) * 4;
      canvas[di] = resized[si];
      canvas[di + 1] = resized[si + 1];
      canvas[di + 2] = resized[si + 2];
      canvas[di + 3] = resized[si + 3];
    }
  }
  const bounds = findBounds(canvas, CELL, CELL);
  return { canvas, bounds };
}

// Render 1 articulated leg layer (2-bone thigh + shin/boot bend)
function renderArticulatedLeg(legMaskBuf, pivotX, pivotY, kneeY, thighDeg, kneeBendDeg, bobY, shiftX = 0) {
  const out = Buffer.alloc(CELL * CELL * 4);
  const sample = [0, 0, 0, 0];
  const thRad = (thighDeg * Math.PI) / 180;
  const knRad = (kneeBendDeg * Math.PI) / 180;
  const shinLen = kneeY - pivotY;
  const destPivotX = pivotX + shiftX;
  const destPivotY = pivotY + bobY;
  // Rotated knee position in destination space
  const kDestX = destPivotX + (-Math.sin(thRad)) * shinLen;
  const kDestY = destPivotY + (Math.cos(thRad)) * shinLen;

  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      // Inverse transform through thigh + smooth shin bend below knee
      const [tx, ty] = rotateInv(x - shiftX, y - bobY, pivotX, pivotY, thRad);
      // Estimate bend weight based on distance below knee along rotated thigh
      const bendT = smooth((ty - (kneeY - 8)) / 18);
      let sx = tx;
      let sy = ty;
      if (bendT > 0.001 && Math.abs(knRad) > 0.001) {
        // Inverse-rotate around rotated knee, then inverse thigh back to source
        const [kx, ky] = rotateInv(x, y, kDestX, kDestY, knRad);
        const [sx2, sy2] = rotateInv(kx - shiftX, ky - bobY, pivotX, pivotY, thRad);
        sx = tx * (1 - bendT) + sx2 * bendT;
        sy = ty * (1 - bendT) + sy2 * bendT;
      }
      sampleBilinear(legMaskBuf, CELL, CELL, sx, sy, sample);
      if (sample[3] > 2) {
        const di = (y * CELL + x) * 4;
        out[di] = sample[0]; out[di + 1] = sample[1]; out[di + 2] = sample[2]; out[di + 3] = sample[3];
      }
    }
  }
  return out;
}

// Render rigidly rotated/bobbed layer
function renderLayer(srcBuf, cx, cy, angleDeg, bobY, shiftX = 0, scaleX = 1, scaleY = 1) {
  const out = Buffer.alloc(CELL * CELL * 4);
  const sample = [0, 0, 0, 0];
  const rad = (angleDeg * Math.PI) / 180;
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const [sx, sy] = rotateInv(x - shiftX, y - bobY, cx, cy, rad, scaleX, scaleY);
      sampleBilinear(srcBuf, CELL, CELL, sx, sy, sample);
      if (sample[3] > 2) {
        const di = (y * CELL + x) * 4;
        out[di] = sample[0]; out[di + 1] = sample[1]; out[di + 2] = sample[2]; out[di + 3] = sample[3];
      }
    }
  }
  return out;
}

// Soft-masked copy of buffer
function splitLayer(srcBuf, weightFn) {
  const out = Buffer.from(srcBuf);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const i = (y * CELL + x) * 4 + 3;
      if (!out[i]) continue;
      out[i] = Math.round(out[i] * clamp(weightFn(x, y), 0, 1));
    }
  }
  return out;
}

// Shift a finished frame vertically so feet sit cleanly on targetFloor (never below!)
function seatOnFloor(buf, targetFloor = FLOOR, extraLift = 0) {
  const b = findBounds(buf, CELL, CELL);
  if (b.maxY <= 0) return buf;
  const dy = Math.round(targetFloor - extraLift - b.maxY);
  if (dy === 0) return buf;
  const out = Buffer.alloc(CELL * CELL * 4);
  for (let y = 0; y < CELL; y++) {
    const sy = y - dy;
    if (sy < 0 || sy >= CELL) continue;
    buf.copy(out, y * CELL * 4, sy * CELL * 4, (sy + 1) * CELL * 4);
  }
  return out;
}

function bakeBipedHero(canvas, bounds, spec) {
  const hipY = Math.round(bounds.minY + bounds.bh * spec.hipFrac);
  const kneeY = Math.round(bounds.minY + bounds.bh * spec.kneeFrac);
  const splitX = findLegSplitX(canvas, CELL, CELL, bounds, hipY, kneeY, spec.splitBias);
  const cx = Math.round((bounds.minX + bounds.maxX) / 2);

  // Clean feathered split: torso overlaps slightly over hip so there is ZERO gap during stride!
  // Optional capeBands [leftFrac, rightFrac] keep wide flowing cloaks (e.g. Vega) on the torso layer!
  const capeMinX = spec.capeBands ? bounds.minX + bounds.bw * spec.capeBands[0] : -999;
  const capeMaxX = spec.capeBands ? bounds.minX + bounds.bw * spec.capeBands[1] : 999;
  const inLegsBand = (x) => (spec.capeBands ? smooth((x - (capeMinX - 4)) / 8) * smooth((capeMaxX + 4 - x) / 8) : 1);
  const torsoBuf = splitLayer(canvas, (x, y) => Math.max(smooth((hipY + 9 - y) / 12), 1 - inLegsBand(x)));
  const leftLegBuf = splitLayer(canvas, (x, y) => smooth((y - (hipY - 8)) / 10) * smooth((splitX + 3 - x) / 6) * inLegsBand(x));
  const rightLegBuf = splitLayer(canvas, (x, y) => smooth((y - (hipY - 8)) / 10) * smooth((x - (splitX - 3)) / 6) * inLegsBand(x));

  // Find actual centroids of each leg near hip for natural pivots
  const legPivot = (buf, fallbackX) => {
    let sx = 0, cnt = 0;
    for (let y = hipY; y <= Math.min(CELL - 1, hipY + 24); y++) {
      for (let x = 0; x < CELL; x++) {
        if (buf[(y * CELL + x) * 4 + 3] > 60) { sx += x; cnt++; }
      }
    }
    return cnt > 10 ? Math.round(sx / cnt) : fallbackX;
  };
  const backPivotX = legPivot(leftLegBuf, splitX - 18);
  const frontPivotX = legPivot(rightLegBuf, splitX + 18);
  const hipCenter = Math.round((backPivotX + frontPivotX) / 2);

  const frames = [];
  for (let f = 0; f < 32; f++) {
    const t = (f / 32) * TAU;
    const s = Math.sin(t);
    const sOpp = -s;
    // Stride angles (positive rotates leg forward-right in our facing-right convention: negative angle moves bottom right!)
    // In screen coords (Y down): rotating by -angle moves (0, +L) to (+L*sin(angle), +L*cos(angle)) = FORWARD RIGHT!
    const frontThigh = -s * 24 - 2;
    const backThigh = -sOpp * 24 - 2;
    // Knee bends BACKWARD (+angle moves shin left/back) during swing recovery!
    const frontKnee = Math.max(0, -Math.cos(t - 0.35)) * 42 + 6;
    const backKnee = Math.max(0, Math.cos(t - 0.35)) * 42 + 6;
    const bob = -Math.abs(Math.sin(t)) * 7;
    const lean = 5.5 + Math.cos(t * 2) * 1.8;

    const frame = Buffer.alloc(CELL * CELL * 4);
    const backShift = (hipCenter - backPivotX) * 0.45;
    const frontShift = (hipCenter - frontPivotX) * 0.45;
    // Draw back leg first, then front leg, then torso hem over hips!
    alphaOver(frame, renderArticulatedLeg(leftLegBuf, backPivotX, hipY, kneeY, backThigh, backKnee, bob, backShift));
    alphaOver(frame, renderArticulatedLeg(rightLegBuf, frontPivotX, hipY, kneeY, frontThigh, frontKnee, bob, frontShift));
    alphaOver(frame, renderLayer(torsoBuf, cx, hipY, lean, bob));
    frames.push(seatOnFloor(frame, FLOOR, Math.max(0, Math.abs(Math.sin(t)) - 0.65) * 14));
  }

  // Jump frame: athletic tuck, front knee forward-up, back leg bent behind!
  const jump = Buffer.alloc(CELL * CELL * 4);
  alphaOver(jump, renderArticulatedLeg(leftLegBuf, backPivotX, hipY, kneeY, 22, 48, -10, (hipCenter - backPivotX) * 0.35));
  alphaOver(jump, renderArticulatedLeg(rightLegBuf, frontPivotX, hipY, kneeY, -32, 34, -10, (hipCenter - frontPivotX) * 0.35));
  alphaOver(jump, renderLayer(torsoBuf, cx, hipY, -4, -10));

  // Slide frame: low dynamic skate/dash slide
  const slide = Buffer.alloc(CELL * CELL * 4);
  alphaOver(slide, renderArticulatedLeg(leftLegBuf, backPivotX, hipY, kneeY, 34, 42, 18, 0));
  alphaOver(slide, renderArticulatedLeg(rightLegBuf, frontPivotX, hipY, kneeY, -38, 12, 18, 0));
  alphaOver(slide, renderLayer(torsoBuf, cx, hipY, -16, 18, -4, 1.0, 0.92));

  return {
    frames,
    jump: seatOnFloor(jump, FLOOR, 16),
    slide: seatOnFloor(slide, FLOOR, 0),
  };
}

function bakeQuadrupedHero(canvas, bounds, spec) {
  const bellyY = Math.round(bounds.minY + bounds.bh * spec.bellyFrac);
  const splitX = Math.round(bounds.minX + bounds.bw * spec.splitX);
  const tailX = Math.round(bounds.minX + bounds.bw * spec.tailX);
  const cx = Math.round((bounds.minX + bounds.maxX) / 2);
  const cy = Math.round((bounds.minY + bounds.maxY) / 2);
  const isGriffin = spec.rig === "griffin";
  const wingY = Math.round(bounds.minY + bounds.bh * 0.50);
  const wingSplitX = Math.round(bounds.minX + bounds.bw * 0.50);

  const hindLegs = splitLayer(canvas, (x, y) => smooth((y - (bellyY - 10)) / 12) * smooth((splitX + 4 - x) / 10));
  const frontLegs = splitLayer(canvas, (x, y) => smooth((y - (bellyY - 10)) / 12) * smooth((x - (splitX - 4)) / 10));
  const tailBuf = splitLayer(canvas, (x, y) => smooth((tailX + 6 - x) / 14) * smooth((bellyY + 6 - y) / 14));
  // Keep Griffin's majestic eagle head 100% crisp; only flap the broad rear golden wing on the left!
  const wingsBuf = isGriffin
    ? splitLayer(canvas, (x, y) => smooth((wingY - y) / 14) * smooth((wingSplitX - x) / 14) * smooth((x - (tailX - 4)) / 12))
    : null;
  const bodyBuf = splitLayer(canvas, (x, y) => {
    let w = smooth((bellyY + 8 - y) / 12) * smooth((x - (tailX - 6)) / 14);
    if (isGriffin) {
      const wingW = smooth((wingY - y) / 14) * smooth((wingSplitX - x) / 14) * smooth((x - (tailX - 4)) / 12);
      w *= (1 - clamp(wingW, 0, 1));
    }
    return w;
  });

  const hindPivotX = Math.round(bounds.minX + bounds.bw * 0.30);
  const frontPivotX = Math.round(bounds.minX + bounds.bw * 0.72);
  const hindKneeY = Math.round(bellyY + (bounds.maxY - bellyY) * 0.52);
  const frontKneeY = Math.round(bellyY + (bounds.maxY - bellyY) * 0.50);

  const frames = [];
  for (let f = 0; f < 32; f++) {
    const t = (f / 32) * TAU;
    const gallop = Math.sin(t);
    const pitch = Math.cos(t) * 5.2;
    const bob = -Math.max(0, Math.sin(t - 0.5)) * 10;
    const stretchX = 1 + Math.sin(t) * 0.035;
    const frontAngle = -gallop * 26 - 4;
    const hindAngle = gallop * 26 + 4;
    const frontBend = Math.max(0, -gallop) * 30;
    const hindBend = Math.max(0, gallop) * 28;
    const tailWag = Math.sin(t * 2) * 9;

    const frame = Buffer.alloc(CELL * CELL * 4);
    alphaOver(frame, renderLayer(tailBuf, tailX + 8, bellyY - 22, tailWag + pitch, bob));
    if (wingsBuf) {
      const flap = Math.sin(t) * 10;
      alphaOver(frame, renderLayer(wingsBuf, wingSplitX, wingY - 6, -flap + pitch * 0.5, bob, 0, 1, 1 - Math.abs(Math.sin(t)) * 0.06));
    }
    alphaOver(frame, renderArticulatedLeg(hindLegs, hindPivotX, bellyY, hindKneeY, hindAngle, hindBend, bob));
    alphaOver(frame, renderArticulatedLeg(frontLegs, frontPivotX, bellyY, frontKneeY, frontAngle, frontBend, bob));
    alphaOver(frame, renderLayer(bodyBuf, cx, cy, pitch, bob, 0, stretchX, 1));
    frames.push(seatOnFloor(frame, FLOOR, Math.max(0, Math.sin(t - 0.5)) * 11));
  }

  const jump = Buffer.alloc(CELL * CELL * 4);
  alphaOver(jump, renderLayer(tailBuf, tailX + 8, bellyY - 22, 10, -10));
  if (wingsBuf) alphaOver(jump, renderLayer(wingsBuf, cx + 6, wingY - 8, -16, -12, 0, 1.04, 1.06));
  alphaOver(jump, renderArticulatedLeg(hindLegs, hindPivotX, bellyY, hindKneeY, 28, 12, -10));
  alphaOver(jump, renderArticulatedLeg(frontLegs, frontPivotX, bellyY, frontKneeY, -30, 14, -10));
  alphaOver(jump, renderLayer(bodyBuf, cx, cy, -10, -10, 0, 1.04, 1));

  const slide = renderLayer(canvas, cx, bounds.maxY - 20, 4, 14, 0, 1.08, 0.78);
  return {
    frames,
    jump: seatOnFloor(jump, FLOOR, 18),
    slide: seatOnFloor(slide, FLOOR, 0),
  };
}

function bakeOwlHero(canvas, bounds, spec) {
  const hipY = Math.round(bounds.minY + bounds.bh * spec.hipFrac);
  const scarfX = Math.round(bounds.minX + bounds.bw * spec.scarfX);
  const cx = Math.round((bounds.minX + bounds.maxX) / 2);
  const cy = Math.round((bounds.minY + bounds.maxY) / 2);
  const splitX = findLegSplitX(canvas, CELL, CELL, bounds, hipY, bounds.maxY - 12, 0.48);

  const scarfTail = splitLayer(canvas, (x, y) => smooth((scarfX + 4 - x) / 14) * smooth((hipY - y) / 16));
  const leftTalon = splitLayer(canvas, (x, y) => smooth((y - (hipY - 6)) / 10) * smooth((splitX + 3 - x) / 6));
  const rightTalon = splitLayer(canvas, (x, y) => smooth((y - (hipY - 6)) / 10) * smooth((x - (splitX - 3)) / 6));
  const bodyBuf = splitLayer(canvas, (x, y) => smooth((hipY + 8 - y) / 12) * smooth((x - (scarfX - 6)) / 14));

  const frames = [];
  for (let f = 0; f < 32; f++) {
    const t = (f / 32) * TAU;
    const s = Math.sin(t);
    const bob = -Math.abs(Math.sin(t)) * 9;
    const lean = 6 + Math.cos(t * 2) * 2.5;
    const flutter = Math.sin(t * 2 + 0.6) * 11;

    const frame = Buffer.alloc(CELL * CELL * 4);
    alphaOver(frame, renderLayer(scarfTail, scarfX + 12, bounds.minY + 75, flutter + lean * 0.5, bob));
    alphaOver(frame, renderLayer(leftTalon, splitX - 18, hipY, s * 20, bob));
    alphaOver(frame, renderLayer(rightTalon, splitX + 18, hipY, -s * 20, bob));
    alphaOver(frame, renderLayer(bodyBuf, cx, cy, lean, bob));
    frames.push(seatOnFloor(frame, FLOOR, Math.abs(Math.sin(t)) * 10));
  }

  const jump = renderLayer(canvas, cx, cy, -9, -10, 0, 1.03, 0.98);
  const slide = renderLayer(canvas, cx, bounds.maxY - 22, 14, 14, 0, 1.06, 0.78);
  return {
    frames,
    jump: seatOnFloor(jump, FLOOR, 18),
    slide: seatOnFloor(slide, FLOOR, 0),
  };
}

async function saveAtlasAndSprites(id, baked) {
  // 8x4 = 32 cells of 256x256 -> 2048x1024 WebP!
  const atlasW = CELL * 8;
  const atlasH = CELL * 4;
  const atlas = Buffer.alloc(atlasW * atlasH * 4);
  for (let f = 0; f < 32; f++) {
    const col = f % 8;
    const row = Math.floor(f / 8);
    const frame = baked.frames[f];
    for (let y = 0; y < CELL; y++) {
      const dstOff = ((row * CELL + y) * atlasW + col * CELL) * 4;
      frame.copy(atlas, dstOff, y * CELL * 4, (y + 1) * CELL * 4);
    }
  }
  await sharp(atlas, { raw: { width: atlasW, height: atlasH, channels: 4 } })
    .webp({ quality: 84 })
    .toFile(path.join(wordRunHeroesOut, `${id}-cycle.webp`));

  for (let s = 0; s < 8; s++) {
    const frame = baked.frames[s * 4];
    await sharp(frame, { raw: { width: CELL, height: CELL, channels: 4 } })
      .webp({ quality: 86 })
      .toFile(path.join(wordRunHeroesOut, `${id}-stride${s}.webp`));
  }
  await sharp(baked.frames[0], { raw: { width: CELL, height: CELL, channels: 4 } })
    .webp({ quality: 86 })
    .toFile(path.join(wordRunHeroesOut, `${id}-run.webp`));
  await sharp(baked.jump, { raw: { width: CELL, height: CELL, channels: 4 } })
    .webp({ quality: 86 })
    .toFile(path.join(wordRunHeroesOut, `${id}-jump.webp`));
  await sharp(baked.slide, { raw: { width: CELL, height: CELL, channels: 4 } })
    .webp({ quality: 86 })
    .toFile(path.join(wordRunHeroesOut, `${id}-slide.webp`));
}

async function saveCardSilhouette(spec) {
  const { data, info } = await sharp(path.join(srcDir, spec.src))
    .trim({ threshold: 12 })
    .png()
    .toBuffer({ resolveWithObject: true });
  const out = path.join(heroesArtOut, `${spec.id}-silhouette.webp`);
  await sharp(data)
    .extract({ left: 0, top: 0, width: info.width, height: Math.round(info.height * spec.cardBottom) })
    .resize({ height: 780, width: 640, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(out);
  return out;
}

async function main() {
  if (process.argv.includes("--silhouettes")) {
    for (const spec of HERO_SPECS) console.log(await saveCardSilhouette(spec));
    return;
  }
  console.log("1. Converting 4 Season 2 backdrops -> public/art/collection/ ...");
  for (const [src, dst] of BACKGROUNDS) {
    const out = path.join(collectionOut, dst);
    await sharp(path.join(srcDir, src)).resize(960, 540, { fit: "cover" }).webp({ quality: 84 }).toFile(out);
    console.log(`   OK ${dst} (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
  }

  console.log("2. Converting 1 Season 2 ship skin -> public/art/collection/ ...");
  for (const [src, dst] of SHIPS) {
    const out = path.join(collectionOut, dst);
    await sharp(path.join(srcDir, src))
      .trim({ threshold: 10 })
      .resize(304, 304, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 88 })
      .toFile(out);
    console.log(`   OK ${dst} (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
  }

  console.log("3. Converting 6 animated-ready Wings & Auras -> public/art/ornements/ ...");
  for (const [src, dst] of ORNAMENTS) {
    const out = path.join(ornamentsOut, dst);
    // Keep exact square symmetry so split-wing CSS clip-path at 50% is dead-center!
    await sharp(path.join(srcDir, src))
      .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 86 })
      .toFile(out);
    console.log(`   OK ${dst} (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
  }

  console.log("4. Converting 9 Season 2 heroes (silhouette, portrait & 32-frame run cycles) ...");
  const portraitComposites = [];
  const strideStripComposites = [];

  for (let idx = 0; idx < HERO_SPECS.length; idx++) {
    const spec = HERO_SPECS[idx];
    const srcPath = path.join(srcDir, spec.src);

    const silOut = await saveCardSilhouette(spec);

    // Portrait WebP (256x256 square)
    const [fx, fy, fSize] = spec.face;
    const meta = await sharp(srcPath).metadata();
    const left = clamp(fx, 0, Math.max(0, meta.width - fSize));
    const top = clamp(fy, 0, Math.max(0, meta.height - fSize));
    const w = Math.min(fSize, meta.width - left);
    const h = Math.min(fSize, meta.height - top);
    const faceOut = path.join(heroesArtOut, `${spec.id}-visage.webp`);
    const faceBuf = await sharp(srcPath)
      .extract({ left, top, width: w, height: h })
      .resize(256, 256, { fit: "cover" })
      .webp({ quality: 88 })
      .toBuffer();
    fs.writeFileSync(faceOut, faceBuf);

    // 32-frame articulated run cycle + stride0..7 + jump + slide
    const { canvas, bounds } = await registerHero256(srcPath, spec.targetH);
    const baked =
      spec.rig === "biped"
        ? bakeBipedHero(canvas, bounds, spec)
        : spec.rig === "owl"
          ? bakeOwlHero(canvas, bounds, spec)
          : bakeQuadrupedHero(canvas, bounds, spec);
    await saveAtlasAndSprites(spec.id, baked);

    const cycKb = (fs.statSync(path.join(wordRunHeroesOut, `${spec.id}-cycle.webp`)).size / 1024).toFixed(1);
    console.log(
      `   OK ${spec.id.padEnd(11)} sil=${(fs.statSync(silOut).size / 1024).toFixed(1)}KB face=${(fs.statSync(faceOut).size / 1024).toFixed(1)}KB cycle=${cycKb}KB`
    );

    if (qaDir) {
      portraitComposites.push({ input: faceBuf, left: (idx % 3) * 260 + 2, top: Math.floor(idx / 3) * 260 + 2 });
      const sampleFrames = [baked.frames[0], baked.frames[8], baked.frames[16], baked.frames[24], baked.jump, baked.slide];
      for (let c = 0; c < sampleFrames.length; c++) {
        const png = await sharp(sampleFrames[c], { raw: { width: CELL, height: CELL, channels: 4 } })
          .resize(128, 128)
          .png()
          .toBuffer();
        strideStripComposites.push({ input: png, left: c * 130 + 1, top: idx * 130 + 1 });
      }
    }
  }

  if (qaDir) {
    fs.mkdirSync(qaDir, { recursive: true });
    await sharp({ create: { width: 784, height: 784, channels: 4, background: { r: 245, g: 240, b: 225, alpha: 1 } } })
      .composite(portraitComposites)
      .png()
      .toFile(path.join(qaDir, "qa-portraits.png"));
    await sharp({ create: { width: 130 * 6, height: 130 * HERO_SPECS.length, channels: 4, background: { r: 24, g: 34, b: 56, alpha: 1 } } })
      .composite(strideStripComposites)
      .png()
      .toFile(path.join(qaDir, "qa-strides.png"));
    console.log(`   Saved QA contact sheets to ${qaDir}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
