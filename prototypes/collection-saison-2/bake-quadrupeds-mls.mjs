/**
 * True 32-Frame Silky-Smooth Rigid MLS (Moving Least Squares — Schaefer et al., SIGGRAPH 2006)
 * Keyframe Morphing Baker for English Quest's 4 Quadruped Heroes (ollie, ollie-chef, toby, griff).
 *
 * ZERO scissor cutouts, ZERO detached rubber legs, ZERO 4-FPS stutter!
 * Takes the 4 intact, volume-matched hand-drawn gallop poses (P0 Stretch -> P1 Landing ->
 * P2 Coiled Gather -> P3 Airborne Leap) and computes 32 mathematically C1-continuous frames
 * via bidirectional Rigid MLS warping + aligned premultiplied crossfade + crisp alpha preservation.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const outDir = path.join(root, "public/essais/word-run/art/heroes");
const posesDir = "C:/Users/pierr/.gemini/antigravity/brain/9be4ed06-d8e6-4d99-811a-b85a51431425/scratch/s2-mls-morph";

const SIDE = 256;
const SIZE = SIDE * SIDE * 4;
const GRID_STEP = 4; // 65x65 warp grid = super accurate & fast!
const GRID_N = Math.floor(SIDE / GRID_STEP) + 1;

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Periodic cubic-Hermite (Catmull-Rom) interpolation through 4 keyframe landmark arrays (C1 smooth wrap!). */
function interpLandmarks(posesLM, phase4) {
  const n = posesLM.length; // 4
  const wrapped = ((phase4 % n) + n) % n;
  const i1 = Math.floor(wrapped) % n;
  const t = wrapped - Math.floor(wrapped);
  const i0 = (i1 + n - 1) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;

  const t2 = t * t, t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  const count = posesLM[0].length;
  const out = new Array(count);
  for (let k = 0; k < count; k++) {
    const p0 = posesLM[i0][k], p1 = posesLM[i1][k], p2 = posesLM[i2][k], p3 = posesLM[i3][k];
    // Gentle tension=0.45 keeps paws from overshooting below the floor while remaining C1 silky smooth
    const m1x = 0.42 * (p2[0] - p0[0]), m1y = 0.42 * (p2[1] - p0[1]);
    const m2x = 0.42 * (p3[0] - p1[0]), m2y = 0.42 * (p3[1] - p1[1]);
    out[k] = [
      h00 * p1[0] + h10 * m1x + h01 * p2[0] + h11 * m2x,
      h00 * p1[1] + h10 * m1y + h01 * p2[1] + h11 * m2y,
    ];
  }
  return out;
}

/**
 * Evaluate Schaefer SIGGRAPH 2006 Rigid/Quasi-Rigid Moving Least Squares inverse warp
 * from destination landmarks Q -> source landmarks P on a 65x65 coarse grid.
 */
function computeMlsGrid(srcPts, dstPts, rigidity = 0.78) {
  const n = srcPts.length;
  const grid = new Float32Array(GRID_N * GRID_N * 2);
  const weights = new Float64Array(n);
  const eps = 28; // smooth regularizer prevents sharp pinch near landmarks

  for (let gy = 0; gy < GRID_N; gy++) {
    const vy = gy * GRID_STEP;
    for (let gx = 0; gx < GRID_N; gx++) {
      const vx = gx * GRID_STEP;
      let wSum = 0, qx = 0, qy = 0, px = 0, py = 0;
      for (let i = 0; i < n; i++) {
        const dx = vx - dstPts[i][0];
        const dy = vy - dstPts[i][1];
        const d2 = dx * dx + dy * dy + eps;
        const w = 1 / (d2 * Math.sqrt(d2)); // alpha = 1.5
        weights[i] = w;
        wSum += w;
        qx += w * dstPts[i][0];
        qy += w * dstPts[i][1];
        px += w * srcPts[i][0];
        py += w * srcPts[i][1];
      }
      const qStarX = qx / wSum, qStarY = qy / wSum;
      const pStarX = px / wSum, pStarY = py / wSum;

      let A = 0, B = 0, muQ = 0;
      for (let i = 0; i < n; i++) {
        const w = weights[i];
        const qhx = dstPts[i][0] - qStarX;
        const qhy = dstPts[i][1] - qStarY;
        const phx = srcPts[i][0] - pStarX;
        const phy = srcPts[i][1] - pStarY;
        A += w * (qhx * phx + qhy * phy);
        B += w * (qhx * phy - qhy * phx);
        muQ += w * (qhx * qhx + qhy * qhy);
      }

      // Blend 78% pure Rigid (length-preserving, zero weird squash!) + 22% Similarity (smooth limb-length adaptation)
      const scaleRigid = Math.hypot(A, B) || 1;
      const scaleSim = Math.max(1e-4, muQ);
      // Similarity maps (v - q*) by (1/muQ) * [[A, -B],[B, A]]; Rigid maps by (1/hypot(A,B)) * [[A, -B],[B, A]]
      const invFactor = rigidity / scaleRigid + (1 - rigidity) / scaleSim;
      const rx = vx - qStarX;
      const ry = vy - qStarY;
      const outX = pStarX + invFactor * (A * rx - B * ry);
      const outY = pStarY + invFactor * (B * rx + A * ry);

      const idx = (gy * GRID_N + gx) * 2;
      grid[idx] = outX;
      grid[idx + 1] = outY;
    }
  }
  return grid;
}

function samplePremul(src, x, y, out) {
  if (x < -0.5 || x >= SIDE - 0.5 || y < -0.5 || y >= SIDE - 0.5) {
    out[0] = 0; out[1] = 0; out[2] = 0; out[3] = 0;
    return;
  }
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

function lookupGrid(grid, x, y) {
  const gx = Math.min(GRID_N - 2, x >> 2);
  const gy = Math.min(GRID_N - 2, y >> 2);
  const fx = (x - (gx << 2)) * 0.25;
  const fy = (y - (gy << 2)) * 0.25;
  const i00 = (gy * GRID_N + gx) * 2;
  const i10 = i00 + 2;
  const i01 = i00 + GRID_N * 2;
  const i11 = i01 + 2;
  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;
  return [
    grid[i00] * w00 + grid[i10] * w10 + grid[i01] * w01 + grid[i11] * w11,
    grid[i00 + 1] * w00 + grid[i10 + 1] * w10 + grid[i01 + 1] * w01 + grid[i11 + 1] * w11,
  ];
}

/** Render one bidirectional Rigid-MLS morphed frame between poseA and poseB at blend t in [0, 1]. */
function renderMorphedFrame(imgA, lmA, imgB, lmB, lmTarget, t, rigidity = 0.78) {
  if (t <= 0.001) return Buffer.from(imgA);
  if (t >= 0.999) return Buffer.from(imgB);

  const gridA = computeMlsGrid(lmA, lmTarget, rigidity);
  const gridB = computeMlsGrid(lmB, lmTarget, rigidity);
  // Crisp transition window: frames 0..2 use 100% warped Pose A, frames 3..5 crossfade cleanly,
  // frames 6..7 use 100% warped Pose B -> silky 32-FPS motion with ZERO ghosting!
  const wB = smoothstep(0.24, 0.76, t);
  const wA = 1 - wB;

  const out = Buffer.alloc(SIZE);
  const sA = [0, 0, 0, 0];
  const sB = [0, 0, 0, 0];

  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const [ax, ay] = lookupGrid(gridA, x, y);
      const [bx, by] = lookupGrid(gridB, x, y);
      samplePremul(imgA, ax, ay, sA);
      samplePremul(imgB, bx, by, sB);

      const aRaw = wA * sA[3] + wB * sB[3];
      if (aRaw < 24) continue;

      // Eliminate faint double-exposure shadows (< 34% combined alpha) during the 3 crossfade frames
      const midWeight = 4 * wA * wB; // 0 when pure A/B, 1 at exact 50/50 midpoint
      const cutLo = 0.08 + 0.28 * midWeight;
      const cutHi = 0.68 + 0.06 * midWeight;
      const alphaNorm = aRaw / 255;
      const alphaCrisp = clamp((alphaNorm - cutLo) / (cutHi - cutLo), 0, 1);
      if (alphaCrisp <= 0.01) continue;

      const rSum = wA * sA[0] + wB * sB[0];
      const gSum = wA * sA[1] + wB * sB[1];
      const bSum = wA * sA[2] + wB * sB[2];

      const p = (y * SIDE + x) * 4;
      out[p] = clamp(Math.round(rSum / aRaw), 0, 255);
      out[p + 1] = clamp(Math.round(gSum / aRaw), 0, 255);
      out[p + 2] = clamp(Math.round(bSum / aRaw), 0, 255);
      out[p + 3] = Math.round(alphaCrisp * 255);
    }
  }
  return out;
}

// ============================================================================
// EXACT 1PX LANDMARKS MEASURED ON THE 4 CLEAN HAND-DRAWN POSES OF EACH QUADRUPED
// ============================================================================
const QUADRUPED_MLS = {
  ollie: {
    rigidity: 0.76,
    landmarks: [
      [[145,98],[194,96],[186,128],[206,142],[180,180],[116,158],[76,162],[58,120],[148,176],[216,196],[208,210],[22,192],[28,208]],
      [[150,82],[198,84],[188,118],[204,138],[174,180],[104,148],[64,158],[64,104],[144,174],[204,226],[156,226],[26,194],[44,204]],
      [[144,92],[194,94],[188,128],[204,146],[174,186],[106,152],[78,168],[72,114],[146,184],[158,216],[130,224],[118,214],[108,218]],
      [[140,66],[190,62],[182,102],[202,114],[178,156],[108,144],[76,162],[72,110],[144,160],[186,184],[164,196],[34,228],[52,232]],
    ],
  },
  "ollie-chef": {
    rigidity: 0.76,
    landmarks: [
      [[176,94],[146,110],[188,136],[208,144],[180,174],[106,144],[76,164],[36,120],[144,178],[214,196],[206,214],[34,210],[54,220]],
      [[174,84],[144,98],[184,128],[204,142],[174,174],[104,132],[74,160],[58,98],[146,174],[194,218],[158,230],[58,210],[110,220]],
      [[172,96],[146,112],[182,140],[204,152],[170,180],[104,136],[78,166],[62,126],[146,184],[152,216],[134,224],[114,226],[108,224]],
      [[162,72],[134,88],[176,112],[196,118],[174,154],[106,126],[76,160],[56,114],[142,162],[188,184],[176,196],[68,230],[96,226]],
    ],
  },
  toby: {
    rigidity: 0.74,
    // Added tailMid + tailBottom + foreElbow + hindHock for 100% locked fox tail & paws!
    landmarks: [
      [[160,108],[182,120],[182,138],[204,148],[176,176],[128,184],[84,166],[16,150],[50,148],[48,168],[118,162],[184,196],[218,198],[204,220],[62,190],[42,208],[58,218]],
      [[162,110],[184,122],[184,142],[204,154],[174,180],[118,176],[84,162],[44,104],[58,128],[66,148],[122,158],[162,198],[194,220],[164,232],[68,188],[58,204],[98,218]],
      [[158,116],[180,128],[180,148],[200,158],[172,184],[118,180],[88,166],[76,118],[64,146],[72,166],[122,156],[152,198],[160,214],[138,222],[92,204],[118,228],[114,228]],
      [[138,98],[162,102],[168,122],[188,132],[168,168],[118,194],[84,174],[38,148],[56,162],[64,178],[120,162],[170,188],[194,186],[186,204],[68,204],[54,224],[70,232]],
    ],
  },
  griff: {
    rigidity: 0.72,
    // Added wingNearArch, wingNearTrail, wingFarArch + elbow/hock for razor-locked golden eagle wings!
    landmarks: [
      [[58,64],[94,90],[100,114],[82,126],[134,64],[144,102],[194,126],[218,142],[174,158],[118,162],[86,168],[24,148],[168,178],[224,200],[210,216],[44,214],[64,214],[126,184]],
      [[48,108],[108,82],[108,104],[88,118],[162,102],[176,120],[182,146],[204,168],[164,168],[104,136],[76,148],[32,124],[148,182],[200,224],[164,230],[56,198],[86,198],[120,174]],
      [[52,146],[108,96],[112,118],[90,136],[164,100],[156,122],[186,140],[212,156],[168,168],[108,150],[82,166],[38,150],[148,184],[162,218],[142,226],[106,226],[122,224],[122,190]],
      [[52,58],[88,88],[94,106],[82,128],[126,46],[138,94],[176,100],[198,116],[164,138],[110,152],[88,168],[44,166],[156,164],[202,192],[184,210],[66,232],[96,230],[122,178]],
    ],
  },
};

async function bakeHero(id, cfg) {
  const poses = [];
  for (let p = 0; p < 4; p++) {
    poses.push(await sharp(path.join(posesDir, `${id}-p${p}.png`)).ensureAlpha().raw().toBuffer());
  }

  const frames = [];
  for (let f = 0; f < 32; f++) {
    const phase4 = f / 8; // 0..4
    const pA = Math.floor(phase4) % 4;
    const pB = (pA + 1) % 4;
    const t = phase4 - Math.floor(phase4);
    const lmTarget = interpLandmarks(cfg.landmarks, phase4);
    frames.push(renderMorphedFrame(poses[pA], cfg.landmarks[pA], poses[pB], cfg.landmarks[pB], lmTarget, t, cfg.rigidity));
  }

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
    .webp({ quality: 85 })
    .toFile(cyclePath);
  console.log(`   OK ${id.padEnd(11)} 32-frame Rigid MLS morphed cycle (${(fs.statSync(cyclePath).size / 1024).toFixed(1)} KB)`);
}

const args = process.argv.slice(2);
const targets = args.length ? args : Object.keys(QUADRUPED_MLS);
console.log("Baking 32-frame Rigid MLS keyframe-morphed gallop cycles...");
for (const id of targets) {
  await bakeHero(id, QUADRUPED_MLS[id]);
}
