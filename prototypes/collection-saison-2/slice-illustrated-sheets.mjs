import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const outDir = path.join(root, "public/essais/word-run/art/heroes");
const artifactDir = "C:/Users/pierr/.gemini/antigravity/brain/9be4ed06-d8e6-4d99-811a-b85a51431425";

const SIDE = 256;
const FLOOR = 236;
const COLS = 8;
const ROWS = 4;

/**
 * Registry of hand-illustrated sprite sheets generated from each hero's official portrait.
 * Each hero has:
 * - runSheet: 4x2 (8-frame) right-facing cycle on pure #FFFFFF white background
 * - actionsSheet: 2-pose side-by-side (left = jump, right = slide) on pure #FFFFFF white background
 * - clearInteriorWhite: clear enclosed pure-white gaps (between legs/arms/tail); false for white-feathered/hatted heroes
 * - targetMaxW / targetMaxH: visual framing in the 256x256 Word Run cell
 * - flying: true for Yuki (airborne flight hover instead of floor-locked feet)
 */
export const HERO_SHEETS = {
  griff: {
    runSheet: path.join(artifactDir, "griff_run_sheet_v3_1796145239906.jpg"),
    actionsSheet: path.join(artifactDir, "griff_actions_1796145197312.jpg"),
    clearInteriorWhite: true,
    targetMaxW: 232,
    targetMaxH: 214,
  },
  toby: {
    runSheet: path.join(artifactDir, "toby_run_sheet_1796145413640.jpg"),
    actionsSheet: path.join(artifactDir, "toby_actions_1796145407917.jpg"),
    clearInteriorWhite: true,
    normalizeRows: true,
    targetMaxW: 224,
    targetMaxH: 196,
  },
  "ollie-chef": {
    runSheet: path.join(artifactDir, "ollie_chef_run_sheet_1796145390806.jpg"),
    actionsSheet: path.join(artifactDir, "ollie_chef_actions_1796145365840.jpg"),
    clearInteriorWhite: true,
    interiorWhiteMinYFrac: 0.30,
    normalizeRows: true,
    targetMaxW: 218,
    targetMaxH: 190,
  },
  ollie: {
    runSheet: path.join(artifactDir, "ollie_run_sheet_1796145515906.jpg"),
    actionsSheet: null, // Keep Ollie's existing hand-drawn Jump & Slide!
    clearInteriorWhite: true,
    normalizeRows: true,
    targetMaxW: 216,
    targetMaxH: 186,
  },
  yuki: {
    runSheet: path.join(artifactDir, "yuki_run_sheet_1796145504812.jpg"),
    actionsSheet: path.join(artifactDir, "yuki_actions_1796145504003.jpg"),
    clearInteriorWhite: false,
    flying: true,
    normalizeRows: true,
    targetMaxW: 232,
    targetMaxH: 214,
  },
  leo: {
    runSheet: path.join(artifactDir, "leo_run_sheet_1796145570829.jpg"),
    actionsSheet: path.join(artifactDir, "leo_actions_1796145506553.jpg"),
    clearInteriorWhite: true,
    normalizeRows: true,
    targetMaxW: 224,
    targetMaxH: 214,
  },
  nora: {
    runSheet: path.join(artifactDir, "nora_run_sheet_1796145600551.jpg"),
    actionsSheet: path.join(artifactDir, "nora_actions_1796145622750.jpg"),
    clearInteriorWhite: true,
    flopSlide: true,
    normalizeRows: true,
    targetMaxW: 224,
    targetMaxH: 214,
  },
  milo: {
    runSheet: path.join(artifactDir, "milo_run_sheet_1796145685495.jpg"),
    actionsSheet: path.join(artifactDir, "milo_actions_v2_1796145801693.jpg"),
    clearInteriorWhite: true,
    normalizeRows: true,
    targetMaxW: 230,
    targetMaxH: 216,
  },
  sora: {
    runSheet: path.join(artifactDir, "sora_run_sheet_1796145754428.jpg"),
    actionsSheet: path.join(artifactDir, "sora_actions_v2_1796145782178.jpg"),
    clearInteriorWhite: true,
    normalizeRows: true,
    targetMaxW: 228,
    targetMaxH: 214,
  },
  vega: {
    runSheet: path.join(artifactDir, "vega_run_sheet_v2_1796145866816.jpg"),
    actionsSheet: path.join(artifactDir, "vega_actions_v2_1796145857263.jpg"),
    clearInteriorWhite: true,
    normalizeRows: true,
    targetMaxW: 232,
    targetMaxH: 216,
  },
};

function isWhiteBg(r, g, b, minChan = 230, maxSpread = 24) {
  const mn = Math.min(r, g, b);
  const mx = Math.max(r, g, b);
  return mn >= minChan && (mx - mn) <= maxSpread;
}

/**
 * Exterior BFS flood-fill white background removal + optional enclosed pure-white hole removal
 * + 2-pass anti-aliased edge color-decontamination against #FFFFFF.
 */
function keyWhiteBackground(raw, w, h, clearInteriorWhite = true) {
  const n = w * h;
  const rgba = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    rgba[i * 4] = raw[i * 4];
    rgba[i * 4 + 1] = raw[i * 4 + 1];
    rgba[i * 4 + 2] = raw[i * 4 + 2];
    rgba[i * 4 + 3] = 255;
  }

  const bg = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0, tail = 0;

  const trySeed = (idx) => {
    if (bg[idx]) return;
    const p = idx * 4;
    if (isWhiteBg(rgba[p], rgba[p + 1], rgba[p + 2], 228, 26)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x);
    trySeed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    trySeed(y * w);
    trySeed(y * w + (w - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) trySeed(idx - 1);
    if (x + 1 < w) trySeed(idx + 1);
    if (y > 0) trySeed(idx - w);
    if (y + 1 < h) trySeed(idx + w);
  }

  // Optional pass: clear enclosed pure-white canvas holes (e.g., loops between legs, arms, tail)
  if (clearInteriorWhite) {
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
        const neigh = [];
        if (cx > 0) neigh.push(cur - 1);
        if (cx + 1 < w) neigh.push(cur + 1);
        if (cy > 0) neigh.push(cur - w);
        if (cy + 1 < h) neigh.push(cur + w);
        for (const nb of neigh) {
          if (bg[nb] || visited[nb]) continue;
          const np = nb * 4;
          if (isWhiteBg(rgba[np], rgba[np + 1], rgba[np + 2], 238, 16)) {
            visited[nb] = 1;
            comp.push(nb);
          }
        }
      }
      if (comp.length >= 20) {
        for (const c of comp) bg[c] = 1;
      }
    }
  }

  // Clear background alpha
  for (let i = 0; i < n; i++) {
    if (bg[i]) rgba[i * 4 + 3] = 0;
  }

  // Pass 1 & 2: anti-aliased edge defringing (un-premultiply light neutral halo pixels bordering transparent bg)
  for (let pass = 0; pass < 2; pass++) {
    const alphaSnap = new Uint8Array(n);
    for (let i = 0; i < n; i++) alphaSnap[i] = rgba[i * 4 + 3];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (alphaSnap[i] === 0) continue;
        const nearClear =
          alphaSnap[i - 1] < 64 || alphaSnap[i + 1] < 64 ||
          alphaSnap[i - w] < 64 || alphaSnap[i + w] < 64 ||
          alphaSnap[i - w - 1] < 64 || alphaSnap[i - w + 1] < 64 ||
          alphaSnap[i + w - 1] < 64 || alphaSnap[i + w + 1] < 64;
        if (!nearClear) continue;
        const p = i * 4;
        const r = rgba[p], g = rgba[p + 1], b = rgba[p + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const spread = mx - mn;
        const lumThresh = pass === 0 ? 140 : 205;
        const spreadThresh = pass === 0 ? 32 : 20;
        if (lum > lumThresh && spread < spreadThresh) {
          const a = Math.max(0, Math.min(1, (244 - lum) / (244 - 110)));
          if (a < 0.04) {
            rgba[p + 3] = 0;
          } else {
            rgba[p] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - a)) / a)));
            rgba[p + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - a)) / a)));
            rgba[p + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - a)) / a)));
            rgba[p + 3] = Math.round(a * alphaSnap[i]);
          }
        }
      }
    }
  }

  return rgba;
}

/**
 * Find foreground sprite clusters via 2x downsampled dilated connected-components.
 * Handles cleanly separated poses without clipping protruding wings/tails/capes!
 */
function findSpriteBoxes(rgba, w, h, expectedCount) {
  const sw = Math.ceil(w / 2);
  const sh = Math.ceil(h / 2);
  const mask = new Uint8Array(sw * sh);
  for (let y = 0; y < h; y++) {
    const sy = y >> 1;
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] > 28) mask[sy * sw + (x >> 1)] = 1;
    }
  }
  // Light 2px dilation in half-res space (4px full-res) so disconnected sparks/whiskers stay attached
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
  const comps = [];
  const q = new Int32Array(sw * sh);
  let nextId = 1;
  for (let i = 0; i < sw * sh; i++) {
    if (!dil[i] || label[i]) continue;
    const id = nextId++;
    let qh = 0, qt = 0;
    label[i] = id;
    q[qt++] = i;
    let minX = sw, maxX = 0, minY = sh, maxY = 0, count = 0;
    while (qh < qt) {
      const cur = q[qh++];
      const cx = cur % sw, cy = (cur - cx) / sw;
      if (mask[cur]) {
        count++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
      }
      if (cx > 0 && dil[cur - 1] && !label[cur - 1]) { label[cur - 1] = id; q[qt++] = cur - 1; }
      if (cx + 1 < sw && dil[cur + 1] && !label[cur + 1]) { label[cur + 1] = id; q[qt++] = cur + 1; }
      if (cy > 0 && dil[cur - sw] && !label[cur - sw]) { label[cur - sw] = id; q[qt++] = cur - sw; }
      if (cy + 1 < sh && dil[cur + sw] && !label[cur + sw]) { label[cur + sw] = id; q[qt++] = cur + sw; }
    }
    if (count > 80) {
      comps.push({
        id,
        count,
        x0: Math.max(0, minX * 2 - 2),
        y0: Math.max(0, minY * 2 - 2),
        x1: Math.min(w - 1, maxX * 2 + 3),
        y1: Math.min(h - 1, maxY * 2 + 3),
        cx: (minX + maxX),
        cy: (minY + maxY),
      });
    }
  }

  comps.sort((a, b) => b.count - a.count);
  const selected = comps.slice(0, expectedCount).map((c) => ({ ...c, ids: new Set([c.id]) }));
  if (selected.length !== expectedCount) {
    throw new Error(`Expected ${expectedCount} sprite components, found ${selected.length} (total ${comps.length})`);
  }

  // Merge nearby floating props (e.g. Vega's levitating golden compass above her hand) into their nearest hero cluster
  for (const extra of comps.slice(expectedCount)) {
    let best = null, bestDist = 72;
    for (const parent of selected) {
      const dx = Math.max(0, parent.x0 - extra.x1, extra.x0 - parent.x1);
      const dy = Math.max(0, parent.y0 - extra.y1, extra.y0 - parent.y1);
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        best = parent;
      }
    }
    if (best) {
      best.ids.add(extra.id);
      best.x0 = Math.min(best.x0, extra.x0);
      best.y0 = Math.min(best.y0, extra.y0);
      best.x1 = Math.max(best.x1, extra.x1);
      best.y1 = Math.max(best.y1, extra.y1);
    }
  }

  // Extract each component's isolated RGBA buffer (using its exact label set so neighbors never bleed into bbox!)
  const sprites = selected.map((c) => {
    const cw = c.x1 - c.x0 + 1;
    const ch = c.y1 - c.y0 + 1;
    const buf = Buffer.alloc(cw * ch * 4);
    let sumX = 0, sumY = 0, mass = 0;
    let tMinX = cw, tMaxX = 0, tMinY = ch, tMaxY = 0;
    for (let y = 0; y < ch; y++) {
      const sy = (c.y0 + y) >> 1;
      for (let x = 0; x < cw; x++) {
        const sx = (c.x0 + x) >> 1;
        if (!c.ids.has(label[sy * sw + sx])) continue;
        const sp = ((c.y0 + y) * w + (c.x0 + x)) * 4;
        const a = rgba[sp + 3];
        if (!a) continue;
        const dp = (y * cw + x) * 4;
        buf[dp] = rgba[sp];
        buf[dp + 1] = rgba[sp + 1];
        buf[dp + 2] = rgba[sp + 2];
        buf[dp + 3] = a;
        sumX += x * a;
        sumY += y * a;
        mass += a;
        if (x < tMinX) tMinX = x;
        if (x > tMaxX) tMaxX = x;
        if (y < tMinY) tMinY = y;
        if (y > tMaxY) tMaxY = y;
      }
    }
    return {
      ...c,
      w: cw,
      h: ch,
      buf,
      tightW: tMaxX - tMinX + 1,
      tightH: tMaxY - tMinY + 1,
      tMinX, tMaxX, tMinY, tMaxY,
      massX: mass > 0 ? sumX / mass : cw / 2,
      massY: mass > 0 ? sumY / mass : ch / 2,
      opaqueMass: mass / 255,
      sheetBottomY: c.y0 + tMaxY,
      sheetCenterY: c.y0 + (mass > 0 ? sumY / mass : ch / 2),
    };
  });

  if (expectedCount === 8) {
    sprites.sort((a, b) => a.cy - b.cy);
    const topRow = sprites.slice(0, 4).sort((a, b) => a.cx - b.cx);
    const botRow = sprites.slice(4, 8).sort((a, b) => a.cx - b.cx);
    return { ordered: [...topRow, ...botRow], rows: [topRow, botRow] };
  }
  sprites.sort((a, b) => a.cx - b.cx);
  return { ordered: sprites, rows: [sprites] };
}

async function placeSpriteInCell(sprite, scale, targetBottomY, centerMode = "mass") {
  const rw = Math.max(1, Math.round(sprite.w * scale));
  const rh = Math.max(1, Math.round(sprite.h * scale));
  const resized = await sharp(sprite.buf, { raw: { width: sprite.w, height: sprite.h, channels: 4 } })
    .resize(rw, rh, { kernel: "lanczos3" })
    .raw()
    .toBuffer();

  const scaledMassX = sprite.massX * scale;
  const scaledTightMinX = sprite.tMinX * scale;
  const scaledTightMaxX = sprite.tMaxX * scale;
  const scaledTightMinY = sprite.tMinY * scale;
  const scaledTightMaxY = sprite.tMaxY * scale;

  let left = centerMode === "mass"
    ? Math.round(SIDE / 2 - scaledMassX)
    : Math.round(SIDE / 2 - (scaledTightMinX + scaledTightMaxX) / 2);

  // Clamp horizontally so sprite never clips outside [4..252]
  if (left + scaledTightMinX < 4) left = Math.ceil(4 - scaledTightMinX);
  if (left + scaledTightMaxX > SIDE - 4) left = Math.floor(SIDE - 4 - scaledTightMaxX);

  let top = Math.round(targetBottomY - scaledTightMaxY);
  if (top + scaledTightMinY < 4) top = Math.ceil(4 - scaledTightMinY);
  if (top + scaledTightMaxY > SIDE - 4) top = Math.floor(SIDE - 4 - scaledTightMaxY);

  const cell = Buffer.alloc(SIDE * SIDE * 4);
  for (let y = 0; y < rh; y++) {
    const dy = top + y;
    if (dy < 0 || dy >= SIDE) continue;
    for (let x = 0; x < rw; x++) {
      const dx = left + x;
      if (dx < 0 || dx >= SIDE) continue;
      const sp = (y * rw + x) * 4;
      if (!resized[sp + 3]) continue;
      const dp = (dy * SIDE + dx) * 4;
      cell[dp] = resized[sp];
      cell[dp + 1] = resized[sp + 1];
      cell[dp + 2] = resized[sp + 2];
      cell[dp + 3] = resized[sp + 3];
    }
  }
  return cell;
}

function clearSpriteInteriorHoles(sprite, minYFrac = 0) {
  const { w, h, buf, tMinY, tightH } = sprite;
  const n = w * h;
  const minY = tMinY + tightH * minYFrac;
  const visited = new Uint8Array(n);
  const comp = [];
  let clearedAny = false;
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
      if (cx > 0 && !visited[cur - 1] && buf[(cur - 1) * 4 + 3] > 0) {
        const np = (cur - 1) * 4;
        if (isWhiteBg(buf[np], buf[np + 1], buf[np + 2], 232, 20)) { visited[cur - 1] = 1; comp.push(cur - 1); }
      }
      if (cx + 1 < w && !visited[cur + 1] && buf[(cur + 1) * 4 + 3] > 0) {
        const np = (cur + 1) * 4;
        if (isWhiteBg(buf[np], buf[np + 1], buf[np + 2], 232, 20)) { visited[cur + 1] = 1; comp.push(cur + 1); }
      }
      if (cy > 0 && !visited[cur - w] && buf[(cur - w) * 4 + 3] > 0) {
        const np = (cur - w) * 4;
        if (isWhiteBg(buf[np], buf[np + 1], buf[np + 2], 232, 20)) { visited[cur - w] = 1; comp.push(cur - w); }
      }
      if (cy + 1 < h && !visited[cur + w] && buf[(cur + w) * 4 + 3] > 0) {
        const np = (cur + w) * 4;
        if (isWhiteBg(buf[np], buf[np + 1], buf[np + 2], 232, 20)) { visited[cur + w] = 1; comp.push(cur + w); }
      }
    }
    if (comp.length >= 16 && minCompY >= minY) {
      for (const c of comp) buf[c * 4 + 3] = 0;
      clearedAny = true;
    }
  }
  if (!clearedAny) return;
  // Softly defringe edges newly exposed around cleared interior holes
  const snap = new Uint8Array(n);
  for (let i = 0; i < n; i++) snap[i] = buf[i * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (snap[i] === 0) continue;
      if (snap[i - 1] > 64 && snap[i + 1] > 64 && snap[i - w] > 64 && snap[i + w] > 64) continue;
      const p = i * 4;
      const r = buf[p], g = buf[p + 1], b = buf[p + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum > 150 && spread < 28) {
        const a = Math.max(0, Math.min(1, (244 - lum) / 134));
        if (a < 0.04) buf[p + 3] = 0;
        else {
          buf[p] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - a)) / a)));
          buf[p + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - a)) / a)));
          buf[p + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - a)) / a)));
          buf[p + 3] = Math.round(a * snap[i]);
        }
      }
    }
  }
}

async function processHero(id, cfg) {
  const globalInterior = cfg.clearInteriorWhite !== false && !cfg.interiorWhiteMinYFrac;
  // 1. Decode & slice 8-frame run sheet
  const runImg = await sharp(cfg.runSheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const runRgba = keyWhiteBackground(runImg.data, runImg.info.width, runImg.info.height, globalInterior);
  const { ordered: runSprites, rows } = findSpriteBoxes(runRgba, runImg.info.width, runImg.info.height, 8);
  if (cfg.clearInteriorWhite !== false && cfg.interiorWhiteMinYFrac) {
    for (const s of runSprites) clearSpriteInteriorHoles(s, cfg.interiorWhiteMinYFrac);
  }

  // Uniform scale across all 8 poses (with optional per-row volume matching if Row 2 drifted slightly in size)
  const rowMeanMass = rows.map((row) => row.reduce((acc, s) => acc + s.opaqueMass, 0) / row.length);
  const rowRelFactor = cfg.normalizeRows && rowMeanMass[1] > 0
    ? [1, Math.max(0.76, Math.min(1.24, Math.sqrt(rowMeanMass[0] / rowMeanMass[1])))]
    : [1, 1];
  const maxW = Math.max(...runSprites.map((s, i) => s.tightW * rowRelFactor[i < 4 ? 0 : 1]));
  const maxH = Math.max(...runSprites.map((s, i) => s.tightH * rowRelFactor[i < 4 ? 0 : 1]));
  const baseRunScale = Math.min((cfg.targetMaxW ?? 228) / maxW, (cfg.targetMaxH ?? 214) / maxH);

  // Per-row ground baseline preserves authentic vertical hop/suspension arc drawn by the artist!
  const rowFloorY = rows.map((row) => Math.max(...row.map((s) => s.sheetBottomY)));
  const cells8 = [];
  for (let i = 0; i < 8; i++) {
    const s = runSprites[i];
    const rowIdx = i < 4 ? 0 : 1;
    const frameScale = baseRunScale * rowRelFactor[rowIdx];
    let targetBottomY;
    if (cfg.flying) {
      // Airborne owl hover: preserve vertical wingbeat float around center-lower band
      const rowMeanCy = rows[rowIdx].reduce((acc, r) => acc + r.sheetCenterY, 0) / 4;
      const relDy = Math.max(-18, Math.min(18, (s.sheetCenterY - rowMeanCy) * frameScale));
      targetBottomY = 224 + relDy;
    } else {
      // Preserve natural suspension lift (clamped gently to 0..18px above FLOOR so grounded frames touch FLOOR!)
      const liftPx = Math.max(0, Math.min(18, (rowFloorY[rowIdx] - s.sheetBottomY) * frameScale));
      targetBottomY = FLOOR - liftPx;
    }
    cells8.push(await placeSpriteInCell(s, frameScale, targetBottomY, "mass"));
  }

  // Save stride0..7 and run (= stride0)
  for (let i = 0; i < 8; i++) {
    await sharp(cells8[i], { raw: { width: SIDE, height: SIDE, channels: 4 } })
      .webp({ quality: 88 })
      .toFile(path.join(outDir, `${id}-stride${i}.webp`));
  }
  await sharp(cells8[0], { raw: { width: SIDE, height: SIDE, channels: 4 } })
    .webp({ quality: 88 })
    .toFile(path.join(outDir, `${id}-run.webp`));

  // Pack 32-frame 8x4 atlas (2048x1024): 8 unique hand-drawn keyframes x 4 slots each (2x Ollie's framerate!)
  const atlasW = COLS * SIDE;
  const atlasH = ROWS * SIDE;
  const atlas = Buffer.alloc(atlasW * atlasH * 4);
  for (let f = 0; f < 32; f++) {
    const keyIdx = Math.floor(f / 4);
    const cell = cells8[keyIdx];
    const ox = (f % COLS) * SIDE;
    const oy = Math.floor(f / COLS) * SIDE;
    for (let y = 0; y < SIDE; y++) {
      cell.copy(atlas, ((oy + y) * atlasW + ox) * 4, y * SIDE * 4, (y + 1) * SIDE * 4);
    }
  }
  const cyclePath = path.join(outDir, `${id}-cycle.webp`);
  await sharp(atlas, { raw: { width: atlasW, height: atlasH, channels: 4 } })
    .webp({ quality: 84 })
    .toFile(cyclePath);

  // 2. Decode & slice 2-pose actions sheet (Jump + Slide) if provided
  if (cfg.actionsSheet) {
    const actImg = await sharp(cfg.actionsSheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const actRgba = keyWhiteBackground(actImg.data, actImg.info.width, actImg.info.height, globalInterior);
    const { ordered: [jumpSp, slideSp] } = findSpriteBoxes(actRgba, actImg.info.width, actImg.info.height, 2);
    if (cfg.clearInteriorWhite !== false && cfg.interiorWhiteMinYFrac) {
      clearSpriteInteriorHoles(jumpSp, cfg.interiorWhiteMinYFrac);
      clearSpriteInteriorHoles(slideSp, cfg.interiorWhiteMinYFrac);
    }

    // Jump: fit generously inside cell matching run proportion
    const jumpScale = Math.min((cfg.targetMaxW ?? 232) / jumpSp.tightW, (cfg.targetMaxH ?? 218) / jumpSp.tightH);
    const jumpCell = await placeSpriteInCell(jumpSp, jumpScale, 232, "mass");
    await sharp(jumpCell, { raw: { width: SIDE, height: SIDE, channels: 4 } })
      .webp({ quality: 88 })
      .toFile(path.join(outDir, `${id}-jump.webp`));

    // Slide: keep scale proportional to Jump/Run so crouching/sliding actually looks LOW!
    const slideScale = Math.min(jumpScale * 1.02, 236 / slideSp.tightW, 188 / slideSp.tightH);
    const slideCell = await placeSpriteInCell(slideSp, slideScale, 240, "bbox");
    const slideImg = sharp(slideCell, { raw: { width: SIDE, height: SIDE, channels: 4 } });
    if (cfg.flopSlide) slideImg.flop();
    await slideImg.webp({ quality: 88 }).toFile(path.join(outDir, `${id}-slide.webp`));
  }

  const kb = (fs.statSync(cyclePath).size / 1024).toFixed(1);
  console.log(`   OK ${id.padEnd(11)} 8-keyframe illustrated cycle (${kb} KB)${cfg.actionsSheet ? " + Jump + Slide" : ""}`);
}

const args = process.argv.slice(2);
const targets = args.length ? args : Object.keys(HERO_SHEETS);
console.log("Slicing illustrated 8-keyframe sprite sheets...");
for (const id of targets) {
  if (!HERO_SHEETS[id]) throw new Error(`Unknown hero sheet: ${id}`);
  await processHero(id, HERO_SHEETS[id]);
}
