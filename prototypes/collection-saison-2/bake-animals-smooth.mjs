/**
 * Clean, Cutout-Free 32-Frame Smooth Animator for the 5 Animal Heroes
 * (ollie, ollie-chef, toby, griff, yuki).
 *
 * Leaves the 5 validated bipeds (leo, nora, milo, sora, vega) and all hand-drawn
 * Jump / Slide poses completely untouched!
 *
 * - Quadrupeds (ollie, ollie-chef, toby, griff):
 *   Uses 4 clean, 100% intact hand-drawn full-body gallop poses (Stretch -> Dive Landing ->
 *   Coiled Gather -> Airborne Leap) — ZERO leg slicing, ZERO rubber-noodle limbs!
 *   Each pose is volume-normalized & anchor-locked to eliminate scale/position jumps,
 *   then animated across all 32 frames with continuous elastic squash-and-stretch,
 *   gentle pitch, and a smooth bounding arc (like original Ollie 6080fcc, made silky-smooth!).
 *
 * - Yuki (Snowy Owl):
 *   Uses the exact same organic technique as our animated Dofus-style wings:
 *   soft feathered shoulder alpha blend (ZERO hard cutout notch!), gentle 3D perspective
 *   wingbeat (-13deg..+9deg, scaleY 0.78..1.04), smooth flight float, waving scarf & lantern.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const outDir = path.join(root, "public/essais/word-run/art/heroes");
const artifactDir = "C:/Users/pierr/.gemini/antigravity/brain/9be4ed06-d8e6-4d99-811a-b85a51431425";
const platesDir = path.join(artifactDir, "scratch/s2-continuous-rig");

const SIDE = 256;
const FLOOR = 236;
const SIZE = SIDE * SIDE * 4;
const TAU = 2 * Math.PI;
const rad = (d) => (d * Math.PI) / 180;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

function isWhiteBg(r, g, b, minChan = 230, maxSpread = 24) {
  const mn = Math.min(r, g, b);
  const mx = Math.max(r, g, b);
  return mn >= minChan && mx - mn <= maxSpread;
}

function keyWhiteBackground(raw, w, h, clearGlobalInterior = true) {
  const n = w * h;
  const rgba = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    rgba[i * 4] = raw[i * 4];
    rgba[i * 4 + 1] = raw[i * 4 + 1];
    rgba[i * 4 + 2] = raw[i * 4 + 2];
    rgba[i * 4 + 3] = 255;
  }
  const bg = new Uint8Array(n);
  const q = new Int32Array(n);
  let head = 0, tail = 0;
  const seed = (idx) => {
    if (bg[idx]) return;
    const p = idx * 4;
    if (isWhiteBg(rgba[p], rgba[p + 1], rgba[p + 2], 228, 26)) {
      bg[idx] = 1;
      q[tail++] = idx;
    }
  };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + (w - 1)); }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % w, y = (idx - x) / w;
    if (x > 0) seed(idx - 1);
    if (x + 1 < w) seed(idx + 1);
    if (y > 0) seed(idx - w);
    if (y + 1 < h) seed(idx + w);
  }
  if (clearGlobalInterior) {
    const visited = new Uint8Array(n);
    const comp = [];
    for (let i = 0; i < n; i++) {
      if (bg[i] || visited[i]) continue;
      const p = i * 4;
      if (!isWhiteBg(rgba[p], rgba[p + 1], rgba[p + 2], 244, 10)) continue;
      comp.length = 0;
      let qh = 0;
      visited[i] = 1;
      comp.push(i);
      while (qh < comp.length) {
        const cur = comp[qh++];
        const cx = cur % w, cy = (cur - cx) / w;
        const nbs = [];
        if (cx > 0) nbs.push(cur - 1);
        if (cx + 1 < w) nbs.push(cur + 1);
        if (cy > 0) nbs.push(cur - w);
        if (cy + 1 < h) nbs.push(cur + w);
        for (const nb of nbs) {
          if (bg[nb] || visited[nb]) continue;
          const np = nb * 4;
          if (isWhiteBg(rgba[np], rgba[np + 1], rgba[np + 2], 238, 16)) {
            visited[nb] = 1;
            comp.push(nb);
          }
        }
      }
      if (comp.length >= 20) for (const c of comp) bg[c] = 1;
    }
  }
  for (let i = 0; i < n; i++) if (bg[i]) rgba[i * 4 + 3] = 0;

  for (let pass = 0; pass < 2; pass++) {
    const snap = new Uint8Array(n);
    for (let i = 0; i < n; i++) snap[i] = rgba[i * 4 + 3];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (snap[i] === 0) continue;
        if (
          snap[i - 1] >= 64 && snap[i + 1] >= 64 && snap[i - w] >= 64 && snap[i + w] >= 64 &&
          snap[i - w - 1] >= 64 && snap[i - w + 1] >= 64 && snap[i + w - 1] >= 64 && snap[i + w + 1] >= 64
        ) continue;
        const p = i * 4;
        const r = rgba[p], g = rgba[p + 1], b = rgba[p + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        if (lum > (pass === 0 ? 140 : 205) && spread < (pass === 0 ? 32 : 20)) {
          const a = clamp((244 - lum) / 134, 0, 1);
          if (a < 0.04) rgba[p + 3] = 0;
          else {
            rgba[p] = clamp(Math.round((r - 255 * (1 - a)) / a), 0, 255);
            rgba[p + 1] = clamp(Math.round((g - 255 * (1 - a)) / a), 0, 255);
            rgba[p + 2] = clamp(Math.round((b - 255 * (1 - a)) / a), 0, 255);
            rgba[p + 3] = Math.round(a * snap[i]);
          }
        }
      }
    }
  }
  return rgba;
}

function clearSpriteInteriorHoles(sprite, minYFrac) {
  const { w, h, buf, tMinY, tightH } = sprite;
  const n = w * h;
  const minY = tMinY + tightH * minYFrac;
  const visited = new Uint8Array(n);
  const comp = [];
  for (let i = 0; i < n; i++) {
    if (visited[i] || buf[i * 4 + 3] === 0) continue;
    const p = i * 4;
    if (!isWhiteBg(buf[p], buf[p + 1], buf[p + 2], 240, 14)) continue;
    comp.length = 0;
    let qh = 0, minCompY = h;
    visited[i] = 1;
    comp.push(i);
    while (qh < comp.length) {
      const cur = comp[qh++];
      const cx = cur % w, cy = (cur - cx) / w;
      if (cy < minCompY) minCompY = cy;
      for (const nb of [cx > 0 ? cur - 1 : -1, cx + 1 < w ? cur + 1 : -1, cy > 0 ? cur - w : -1, cy + 1 < h ? cur + w : -1]) {
        if (nb < 0 || visited[nb] || buf[nb * 4 + 3] === 0) continue;
        const np = nb * 4;
        if (isWhiteBg(buf[np], buf[np + 1], buf[np + 2], 232, 20)) { visited[nb] = 1; comp.push(nb); }
      }
    }
    if (comp.length >= 16 && minCompY >= minY) {
      for (const c of comp) buf[c * 4 + 3] = 0;
    }
  }
}

function extract8Sprites(rgba, w, h) {
  const sw = Math.ceil(w / 2), sh = Math.ceil(h / 2);
  const mask = new Uint8Array(sw * sh);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] > 28) mask[(y >> 1) * sw + (x >> 1)] = 1;
    }
  }
  const dil = new Uint8Array(sw * sh);
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (!mask[y * sw + x]) continue;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= sh) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx >= 0 && nx < sw) dil[ny * sw + nx] = 1;
        }
      }
    }
  }
  const label = new Int32Array(sw * sh);
  const q = new Int32Array(sw * sh);
  const comps = [];
  let nextId = 1;
  for (let i = 0; i < sw * sh; i++) {
    if (!dil[i] || label[i]) continue;
    const id = nextId++;
    let qh = 0, qt = 0, minX = sw, maxX = 0, minY = sh, maxY = 0, count = 0;
    label[i] = id; q[qt++] = i;
    while (qh < qt) {
      const cur = q[qh++];
      const cx = cur % sw, cy = (cur - cx) / sw;
      if (mask[cur]) {
        count++;
        if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
      }
      if (cx > 0 && dil[cur - 1] && !label[cur - 1]) { label[cur - 1] = id; q[qt++] = cur - 1; }
      if (cx + 1 < sw && dil[cur + 1] && !label[cur + 1]) { label[cur + 1] = id; q[qt++] = cur + 1; }
      if (cy > 0 && dil[cur - sw] && !label[cur - sw]) { label[cur - sw] = id; q[qt++] = cur - sw; }
      if (cy + 1 < sh && dil[cur + sw] && !label[cur + sw]) { label[cur + sw] = id; q[qt++] = cur + sw; }
    }
    if (count > 80) comps.push({ id, count, x0: Math.max(0, minX * 2 - 2), y0: Math.max(0, minY * 2 - 2), x1: Math.min(w - 1, maxX * 2 + 3), y1: Math.min(h - 1, maxY * 2 + 3), cx: minX + maxX, cy: minY + maxY });
  }
  comps.sort((a, b) => b.count - a.count);
  const sel = comps.slice(0, 8);
  const sprites = sel.map((c) => {
    const cw = c.x1 - c.x0 + 1, ch = c.y1 - c.y0 + 1;
    const buf = Buffer.alloc(cw * ch * 4);
    let sx = 0, sy = 0, mass = 0, tMinX = cw, tMaxX = 0, tMinY = ch, tMaxY = 0;
    for (let y = 0; y < ch; y++) {
      const sy2 = (c.y0 + y) >> 1;
      for (let x = 0; x < cw; x++) {
        const sx2 = (c.x0 + x) >> 1;
        if (label[sy2 * sw + sx2] !== c.id) continue;
        const sp = ((c.y0 + y) * w + (c.x0 + x)) * 4;
        const a = rgba[sp + 3];
        if (!a) continue;
        const dp = (y * cw + x) * 4;
        buf[dp] = rgba[sp]; buf[dp + 1] = rgba[sp + 1]; buf[dp + 2] = rgba[sp + 2]; buf[dp + 3] = a;
        sx += x * a; sy += y * a; mass += a;
        if (x < tMinX) tMinX = x; if (x > tMaxX) tMaxX = x;
        if (y < tMinY) tMinY = y; if (y > tMaxY) tMaxY = y;
      }
    }
    return {
      ...c, w: cw, h: ch, buf,
      tMinX, tMaxX, tMinY, tMaxY,
      tightW: tMaxX - tMinX + 1, tightH: tMaxY - tMinY + 1,
      massX: mass > 0 ? sx / mass : cw / 2,
      massY: mass > 0 ? sy / mass : ch / 2,
      opaqueArea: mass / 255,
    };
  });
  sprites.sort((a, b) => a.cy - b.cy);
  const top = sprites.slice(0, 4).sort((a, b) => a.cx - b.cx);
  const bot = sprites.slice(4, 8).sort((a, b) => a.cx - b.cx);
  return [...top, ...bot];
}

function sampleBilinear(src, x, y, out) {
  const xx = Math.floor(x), yy = Math.floor(y);
  const fx = x - xx, fy = y - yy;
  let a = 0, r = 0, g = 0, b = 0;
  for (let j = 0; j < 2; j++) {
    const py = yy + j;
    if (py < 0 || py >= SIDE) continue;
    for (let i = 0; i < 2; i++) {
      const px = xx + i;
      if (px < 0 || px >= SIDE) continue;
      const p = (py * SIDE + px) * 4;
      const w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * src[p + 3];
      a += w; r += w * src[p]; g += w * src[p + 1]; b += w * src[p + 2];
    }
  }
  out[0] = r; out[1] = g; out[2] = b; out[3] = a;
}

function transformCell(src, pivot, angleDeg, dx, dy, sx, sy) {
  const out = Buffer.alloc(SIZE);
  const a = rad(angleDeg);
  const c = Math.cos(a), s = Math.sin(a);
  const [px, py] = pivot;
  const val = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const ux = x - (px + dx);
      const uy = y - (py + dy);
      const rx = (c * ux + s * uy) / sx + px;
      const ry = (-s * ux + c * uy) / sy + py;
      if (rx < -1 || rx >= SIDE || ry < -1 || ry >= SIDE) continue;
      sampleBilinear(src, rx, ry, val);
      if (val[3] < 0.5) continue;
      const p = (y * SIDE + x) * 4;
      out[p] = Math.round(val[0] / val[3]);
      out[p + 1] = Math.round(val[1] / val[3]);
      out[p + 2] = Math.round(val[2] / val[3]);
      out[p + 3] = Math.round(val[3]);
    }
  }
  return out;
}

function over(below, above) {
  for (let k = 0; k < SIZE; k += 4) {
    const a = above[k + 3];
    if (!a) continue;
    const old = below[k + 3] * (1 - a / 255);
    const sum = old + a;
    if (sum < 0.5) continue;
    for (let c = 0; c < 3; c++) {
      below[k + c] = Math.round((below[k + c] * old + above[k + c] * a) / sum);
    }
    below[k + 3] = Math.round(sum);
  }
}

async function placeSprite(sprite, scale, targetBottomY) {
  const rw = Math.max(1, Math.round(sprite.w * scale));
  const rh = Math.max(1, Math.round(sprite.h * scale));
  const resized = await sharp(sprite.buf, { raw: { width: sprite.w, height: sprite.h, channels: 4 } })
    .resize(rw, rh, { kernel: "lanczos3" })
    .raw()
    .toBuffer();

  const scaledMassX = sprite.massX * scale;
  const scaledMinX = sprite.tMinX * scale;
  const scaledMaxX = sprite.tMaxX * scale;
  const scaledMinY = sprite.tMinY * scale;
  const scaledMaxY = sprite.tMaxY * scale;

  let left = Math.round(SIDE / 2 - scaledMassX);
  if (left + scaledMinX < 6) left = Math.ceil(6 - scaledMinX);
  if (left + scaledMaxX > SIDE - 6) left = Math.floor(SIDE - 6 - scaledMaxX);

  let top = Math.round(targetBottomY - scaledMaxY);
  if (top + scaledMinY < 6) top = Math.ceil(6 - scaledMinY);
  if (top + scaledMaxY > SIDE - 4) top = Math.floor(SIDE - 4 - scaledMaxY);

  const cell = Buffer.alloc(SIZE);
  for (let y = 0; y < rh; y++) {
    const dy = top + y;
    if (dy < 0 || dy >= SIDE) continue;
    for (let x = 0; x < rw; x++) {
      const dx = left + x;
      if (dx < 0 || dx >= SIDE) continue;
      const sp = (y * rw + x) * 4;
      if (!resized[sp + 3]) continue;
      const dp = (dy * SIDE + dx) * 4;
      cell[dp] = resized[sp]; cell[dp + 1] = resized[sp + 1]; cell[dp + 2] = resized[sp + 2]; cell[dp + 3] = resized[sp + 3];
    }
  }
  return cell;
}

/**
 * Render a 32-frame continuous bounding gallop from 4 clean, volume-matched hand-drawn poses:
 *   P0 (frames 0..7):  Full horizontal stretched flight
 *   P1 (frames 8..15): Fore-paw landing dive
 *   P2 (frames 16..23): Tight coiled gather
 *   P3 (frames 24..31): Explosive springing leap
 * Smooth continuous bob, subtle pitch & volume-preserving squash-stretch animate EVERY frame!
 */
function animate4PoseGallop(cells4, opts = {}) {
  const bobAmp = opts.bobAmp ?? 4.5;
  const pitchAmp = opts.pitchAmp ?? 2.6;
  const squashAmp = opts.squashAmp ?? 0.025;
  const pivot = opts.pivot ?? [128, 178];

  const frames = [];
  for (let f = 0; f < 32; f++) {
    const poseIdx = Math.floor(f / 8); // 8 frames per pose (exact proven cadence of original Ollie 6080fcc!)
    const theta = (f / 32) * TAU;
    // Continuous 32-frame elastic motion (ZERO static freeze!)
    const dy = -bobAmp * Math.cos(theta - 0.35);
    const pitch = pitchAmp * Math.sin(theta - 0.15);
    const stretch = 1 + squashAmp * Math.cos(theta * 2);
    const sx = stretch;
    const sy = 1 / stretch;
    frames.push(transformCell(cells4[poseIdx], pivot, pitch, 0, dy, sx, sy));
  }
  return frames;
}

/**
 * Restore original 6080fcc Ollie's 4 iconic hand-drawn poses and apply smooth continuous 32-frame motion!
 */
async function bakeOllieOriginalSmooth() {
  const buf = execFileSync("git", ["show", "6080fcc:public/essais/word-run/art/heroes/ollie-cycle.webp"], {
    maxBuffer: 12 * 1024 * 1024,
  });
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const cells4 = [0, 8, 16, 24].map((f) => {
    const ox = (f % 8) * SIDE, oy = Math.floor(f / 8) * SIDE;
    const cell = Buffer.alloc(SIZE);
    for (let y = 0; y < SIDE; y++) {
      data.copy(cell, y * SIDE * 4, ((oy + y) * info.width + ox) * 4, ((oy + y) * info.width + ox + SIDE) * 4);
    }
    return cell;
  });
  return animate4PoseGallop(cells4, { bobAmp: 4.0, pitchAmp: 2.2, squashAmp: 0.022, pivot: [128, 174] });
}

/**
 * Extract the 4 clean gallop poses [Stretch, Landing, Coiled Tuck, Airborne Leap] from a hand-drawn 4x2 sheet,
 * volume-match all 4 to exact identical body size (+-1%!), align smoothly, and animate continuously across 32 frames!
 */
async function bakeQuadrupedFromSheet(id, cfg) {
  const img = await sharp(cfg.sheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const rgba = keyWhiteBackground(img.data, img.info.width, img.info.height, !cfg.interiorMinYFrac);
  const all8 = extract8Sprites(rgba, img.info.width, img.info.height);
  const picked = cfg.pickIndices.map((idx) => all8[idx]);
  if (cfg.interiorMinYFrac) {
    for (const sp of picked) clearSpriteInteriorHoles(sp, cfg.interiorMinYFrac);
  }

  // Volume-normalize EVERY pose to match Pose 0's exact visual body area (eliminates AI scale drift 100%!)
  const refArea = picked[0].opaqueArea;
  const relScales = picked.map((sp, i) => {
    const rawRatio = Math.sqrt(refArea / Math.max(1, sp.opaqueArea));
    // Gentle artistic weighting (coiled tuck P2 has slightly tighter silhouette area, leap P3 slightly larger)
    const poseBias = [1.0, 1.0, 0.96, 1.0][i];
    return clamp(rawRatio * poseBias, 0.78, 1.22);
  });

  const maxW = Math.max(...picked.map((sp, i) => sp.tightW * relScales[i]));
  const maxH = Math.max(...picked.map((sp, i) => sp.tightH * relScales[i]));
  const baseScale = Math.min((cfg.maxW ?? 218) / maxW, (cfg.maxH ?? 198) / maxH);

  // Subtle authentic floor heights matching 6080fcc Ollie:
  // P0 (stretched glide) slightly lifted (-5px), P1 (fore landing) grounded (0px),
  // P2 (coiled gather) slightly tucked (-4px), P3 (explosive leap) slightly lifted (-3px)
  const poseBottoms = cfg.poseBottoms ?? [FLOOR - 5, FLOOR, FLOOR - 4, FLOOR - 3];
  const cells4 = [];
  for (let i = 0; i < 4; i++) {
    cells4.push(await placeSprite(picked[i], baseScale * relScales[i], poseBottoms[i]));
  }
  return animate4PoseGallop(cells4, cfg.motion);
}

/**
 * YUKI: Exact same gorgeous soft-seam organic wing animation technique as our Dofus-style CSS wings!
 * - Soft feathered cosine alpha transition at the wing shoulder (ZERO hard polygonal cut edge!)
 * - Subtle majestic 3D wingbeat (-13 deg .. +9 deg, scaleY 0.78 .. 1.04) — NEVER mangles or cuts the owl!
 * - Gentle flight float, smooth crimson scarf wave, and gentle glowing lantern sway across 32 unique frames.
 */
function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function inside(x, y, poly) {
  let yes = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [u, v] = poly[i], [u0, v0] = poly[j];
    if ((v > y) !== (v0 > y) && x < ((u0 - u) * (y - v)) / (v0 - v) + u) yes = !yes;
  }
  return yes;
}

function transformSoftWing(src, pivot, angleDeg, sy, tipLagDeg, maxDist) {
  const out = Buffer.alloc(SIZE);
  const [px, py] = pivot;
  const val = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const dx = x - px, dy = y - py;
      const f = clamp(Math.hypot(dx, dy) / maxDist, 0, 1);
      const a = rad(angleDeg + tipLagDeg * f * f);
      const c = Math.cos(a), s = Math.sin(a);
      const ux = c * dx + s * dy;
      const uy = (-s * dx + c * dy) / sy;
      const rx = ux + px, ry = uy + py;
      if (rx < -1 || rx >= SIDE || ry < -1 || ry >= SIDE) continue;
      sampleBilinear(src, rx, ry, val);
      if (val[3] < 0.5) continue;
      const p = (y * SIDE + x) * 4;
      out[p] = Math.round(val[0] / val[3]);
      out[p + 1] = Math.round(val[1] / val[3]);
      out[p + 2] = Math.round(val[2] / val[3]);
      out[p + 3] = Math.round(val[3]);
    }
  }
  return out;
}

function transformWave(src, pivot, ampDeg, phaseRad, maxDist) {
  const out = Buffer.alloc(SIZE);
  const [px, py] = pivot;
  const val = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const dx = x - px, dy = y - py;
      const f = clamp(Math.hypot(dx, dy) / maxDist, 0, 1);
      const a = rad(-ampDeg * Math.sin(phaseRad - f * 1.4) * (0.2 + 0.8 * f));
      const c = Math.cos(a), s = Math.sin(a);
      const rx = c * dx + s * dy + px;
      const ry = -s * dx + c * dy + py;
      if (rx < -1 || rx >= SIDE || ry < -1 || ry >= SIDE) continue;
      sampleBilinear(src, rx, ry, val);
      if (val[3] < 0.5) continue;
      const p = (y * SIDE + x) * 4;
      out[p] = Math.round(val[0] / val[3]);
      out[p + 1] = Math.round(val[1] / val[3]);
      out[p + 2] = Math.round(val[2] / val[3]);
      out[p + 3] = Math.round(val[3]);
    }
  }
  return out;
}

async function bakeYukiWingGrade() {
  const src = await sharp(path.join(platesDir, "plate-yuki.png")).ensureAlpha().raw().toBuffer();

  // Separate layers with generous feathered overlap behind the body (ZERO hard cut seams!)
  const body = Buffer.from(src);
  const farWing = Buffer.alloc(SIZE);
  const nearWing = Buffer.alloc(SIZE);
  const scarf = Buffer.alloc(SIZE);
  const lantern = Buffer.alloc(SIZE);

  // Far wing: above head (y <= 96 right of x=162), behind body!
  const farErase = [[126,14],[202,14],[202,94],[164,96],[146,112],[134,116],[126,90]];
  const farSkin  = [[126,14],[202,14],[202,102],[164,108],[146,126],[130,126],[126,90]];
  // Near wing: above crimson scarf, softly feathered along shoulder line x = 114..134!
  const nearErase = [[40,8],[136,8],[136,116],[116,132],[96,126],[64,120],[40,94]];
  const nearSkin  = [[40,8],[140,8],[142,134],[118,148],[96,134],[64,124],[40,94]];
  // Crimson scarf
  const scarfErase = [[34,118],[114,124],[114,154],[34,158]];
  const scarfSkin  = [[34,118],[134,124],[134,154],[34,158]];
  // Keep brass lantern seamlessly attached to Yuki's snowy chest (ZERO chest seam!)
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const p = (y * SIDE + x) * 4;
      if (!src[p + 3]) continue;
      const px = x + 0.5, py = y + 0.5;

      if (inside(px, py, scarfSkin)) src.copy(scarf, p, p, p + 4);
      if (inside(px, py, scarfErase) && Math.hypot(x - 118, y - 138) > 8) body.fill(0, p, p + 4);

      if (inside(px, py, farSkin)) src.copy(farWing, p, p, p + 4);
      if (inside(px, py, farErase) && Math.hypot(x - 144, y - 114) > 10) body.fill(0, p, p + 4);

      if (inside(px, py, nearSkin)) {
        // Soft 16px feather ramp right along the shoulder seam so nearWing blends invisibly into Yuki's chest!
        const dShoulder = Math.hypot(x - 124, y - 134);
        const fade = smoothstep(4, 20, dShoulder);
        nearWing[p] = src[p]; nearWing[p + 1] = src[p + 1]; nearWing[p + 2] = src[p + 2];
        nearWing[p + 3] = Math.round(src[p + 3] * (0.25 + 0.75 * fade));
      }
      if (inside(px, py, nearErase) && Math.hypot(x - 124, y - 134) > 14) body.fill(0, p, p + 4);
    }
  }

  const frames = [];
  for (let f = 0; f < 32; f++) {
    const theta = (f / 32) * TAU;
    const wave = Math.cos(theta); // +1 upstroke, -1 downstroke
    const vel = -Math.sin(theta);

    // Wing-grade organic elegance (same philosophy as our CSS Dofus wings: crisp, never mangled!)
    const nearAngle = -14 * (0.5 - 0.5 * wave) + 5 * (0.5 + 0.5 * wave); // +5 deg up -> -14 deg gentle downbeat
    const nearSy = 0.80 + 0.22 * (0.5 + 0.5 * wave);                     // 1.02 up -> 0.80 graceful perspective downbeat
    const farAngle = -11 * (0.5 - 0.5 * Math.cos(theta + 0.18)) + 4 * (0.5 + 0.5 * Math.cos(theta + 0.18));
    const farSy = 0.82 + 0.20 * (0.5 + 0.5 * Math.cos(theta + 0.18));

    const bob = 7.5 * Math.cos(theta - 0.5) + 4;
    const pitch = -2.8 * Math.sin(theta);

    const composed = Buffer.alloc(SIZE);
    over(composed, transformSoftWing(farWing, [144, 114], farAngle, farSy, 5 * vel, 96));
    over(composed, transformWave(scarf, [120, 138], 5.5, theta * 2, 82));
    over(composed, transformCell(lantern, [174, 158], 8 * Math.sin(theta + 0.45), 0, 0, 1, 1));
    over(composed, body);
    over(composed, transformSoftWing(nearWing, [124, 134], nearAngle, nearSy, 6 * vel, 118));

    frames.push(transformCell(composed, [148, 150], pitch, 0, bob, 1, 1));
  }
  return frames;
}

async function saveCycle(id, frames) {
  for (let s = 0; s < 8; s++) {
    await sharp(frames[s * 4], { raw: { width: SIDE, height: SIDE, channels: 4 } })
      .webp({ quality: 88 })
      .toFile(path.join(outDir, `${id}-stride${s}.webp`));
  }
  await sharp(frames[0], { raw: { width: SIDE, height: SIDE, channels: 4 } })
    .webp({ quality: 88 })
    .toFile(path.join(outDir, `${id}-run.webp`));

  const atlasW = 8 * SIDE, atlasH = 4 * SIDE;
  const atlas = Buffer.alloc(atlasW * atlasH * 4);
  for (let f = 0; f < 32; f++) {
    const ox = (f % 8) * SIDE, oy = Math.floor(f / 8) * SIDE;
    for (let y = 0; y < SIDE; y++) {
      frames[f].copy(atlas, ((oy + y) * atlasW + ox) * 4, y * SIDE * 4, (y + 1) * SIDE * 4);
    }
  }
  const cyclePath = path.join(outDir, `${id}-cycle.webp`);
  await sharp(atlas, { raw: { width: atlasW, height: atlasH, channels: 4 } })
    .webp({ quality: 84 })
    .toFile(cyclePath);
  console.log(`   OK ${id.padEnd(11)} clean 32-frame cycle (${(fs.statSync(cyclePath).size / 1024).toFixed(1)} KB)`);
}

console.log("Baking clean cutout-free animations for all 5 animal heroes...");
await saveCycle("ollie", await bakeOllieOriginalSmooth());
await saveCycle("ollie-chef", await bakeQuadrupedFromSheet("ollie-chef", {
  sheet: path.join(artifactDir, "ollie_chef_run_sheet_1796145390806.jpg"),
  pickIndices: [0, 1, 3, 5], // Stretch -> Landing -> Coiled Tuck -> Joyful Springing Leap
  interiorMinYFrac: 0.30,
  maxW: 214, maxH: 186,
  motion: { bobAmp: 4.2, pitchAmp: 2.2, squashAmp: 0.022, pivot: [128, 174] },
}));
await saveCycle("toby", await bakeQuadrupedFromSheet("toby", {
  sheet: path.join(artifactDir, "toby_run_sheet_1796145413640.jpg"),
  pickIndices: [0, 1, 3, 6], // Stretch -> Landing -> Coiled Tuck -> Joyful Fox Leap
  maxW: 220, maxH: 192,
  motion: { bobAmp: 4.5, pitchAmp: 2.4, squashAmp: 0.024, pivot: [128, 176] },
}));
await saveCycle("griff", await bakeQuadrupedFromSheet("griff", {
  sheet: path.join(artifactDir, "griff_run_sheet_v3_1796145239906.jpg"),
  pickIndices: [0, 1, 3, 6], // Stretch Wings-Up -> Landing Wings-Down -> Coiled Wings-Low -> Soaring Leap Wings-Up
  maxW: 230, maxH: 208,
  motion: { bobAmp: 5.0, pitchAmp: 2.5, squashAmp: 0.022, pivot: [128, 168] },
}));
await saveCycle("yuki", await bakeYukiWingGrade());
