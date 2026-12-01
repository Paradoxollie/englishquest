#!/usr/bin/env node
/**
 * True 2-Bone Inverse Kinematics & Triangle-Mesh Skinning Run-Cycle Baker for Season 2 Heroes.
 *
 * Uses the exact same cubic-Hermite gait curves, knee/ankle flexion, heel-to-toe floor roll,
 * and triangle-mesh rasterizer (`drawTriangle`) as Season 1 (`prototypes/word-run/bake-run-cycles.mjs`):
 *  - 5 Bipeds (leo, nora, milo, sora, vega): full 2-bone hip->knee->ankle->sole IK + forward sprint lean
 *    + arm/cape/scarf secondary motion + real bent-knee jump & aerodynamic slide poses.
 *  - 3 Quadrupeds (toby, ollie-chef, griff): full 4-leg 2-bone articulated rotary gallop IK
 *    (fore shoulder->elbow->paw + hind hip->hock->paw) + spine pitch + tail/cape/wings motion.
 *  - 1 Snowy Owl (yuki): wing-assisted bounding flight cycle with articulated flapping wing,
 *    tucking talons, waving crimson scarf, and swinging golden lantern.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { drawTriangle } from "../word-run/animate-runner-upper-body.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const srcDir = path.join(here, "art");
const wordRunHeroesOut = path.join(root, "public", "essais", "word-run", "art", "heroes");
const qaDir = process.env.SEASON2_QA_DIR || null;

fs.mkdirSync(wordRunHeroesOut, { recursive: true });
if (qaDir) fs.mkdirSync(qaDir, { recursive: true });

const SIDE = 256;
const FLOOR = 236;
const TAU = 2 * Math.PI;
const SIZE = SIDE * SIDE * 4;

const rad = (deg) => (deg * Math.PI) / 180;
const diff = (a, b) => [a[0] - b[0], a[1] - b[1]];
const norm = ([x, y]) => Math.hypot(x, y);
const unit = (p) => { const d = norm(p) || 1; return [p[0] / d, p[1] / d]; };
const arg = ([x, y]) => Math.atan2(y, x);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const smooth = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const blendPt = (a, b, w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];

function periodic(keys, phase) {
  const n = keys.length;
  const wrapped = ((phase % n) + n) % n;
  const i = Math.floor(wrapped) % n;
  const t = wrapped - Math.floor(wrapped);
  const slope = (k) => {
    const a = keys[k] - keys[(k + n - 1) % n];
    const b = keys[(k + 1) % n] - keys[k];
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  };
  const j = (i + 1) % n;
  return (
    (2 * t ** 3 - 3 * t * t + 1) * keys[i] +
    (t ** 3 - 2 * t * t + t) * slope(i) +
    (-2 * t ** 3 + 3 * t * t) * keys[j] +
    (t ** 3 - t * t) * slope(j)
  );
}

function inside(x, y, poly) {
  let yes = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [u, v] = poly[i], [u0, v0] = poly[j];
    if ((v > y) !== (v0 > y) && x < ((u0 - u) * (y - v)) / (v0 - v) + u) yes = !yes;
  }
  return yes;
}

function hemAt(hem, x) {
  let i = 1;
  while (i < hem.length - 1 && hem[i][0] < x) i++;
  const [x0, y0] = hem[i - 1], [x1, y1] = hem[i];
  if (x1 === x0) return y0;
  return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
}

function masked(data, test) {
  const layer = Buffer.from(data);
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const i = (y * SIDE + x) * 4 + 3;
      if (layer[i]) layer[i] = Math.round(layer[i] * clamp(test(x + 0.5, y + 0.5), 0, 1));
    }
  }
  return layer;
}

function shadeLayer(data, mul) {
  if (mul === 1) return data;
  const out = Buffer.from(data);
  for (let k = 0; k < SIZE; k += 4) {
    if (!out[k + 3]) continue;
    out[k] = Math.round(out[k] * mul);
    out[k + 1] = Math.round(out[k + 1] * mul);
    out[k + 2] = Math.round(out[k + 2] * mul);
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

function inkAt(data, x, y, out) {
  const xx = Math.floor(x), yy = Math.floor(y);
  const fx = x - xx, fy = y - yy;
  let a = 0, r = 0, g = 0, b = 0;
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 2; i++) {
      const px = xx + i, py = yy + j;
      if (px < 0 || px > 255 || py < 0 || py > 255) continue;
      const p = (py * SIDE + px) * 4;
      const w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * data[p + 3];
      a += w;
      r += w * data[p];
      g += w * data[p + 1];
      b += w * data[p + 2];
    }
  }
  out[0] = r; out[1] = g; out[2] = b; out[3] = a;
}

/** Rotate/translate a whole buffer around pivot [cx, cy] by angleDeg with optional [dx, dy] shift. */
function transformLayer(src, pivot, angleDeg, dx = 0, dy = 0, scaleX = 1, scaleY = 1) {
  const out = Buffer.alloc(SIZE);
  const a = rad(angleDeg);
  const ca = Math.cos(a), sa = Math.sin(a);
  const [cx, cy] = pivot;
  const invSx = 1 / scaleX, invSy = 1 / scaleY;
  const sample = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const rx = (x - (cx + dx)) * invSx;
      const ry = (y - (cy + dy)) * invSy;
      const sx = cx + ca * rx + sa * ry;
      const sy = cy - sa * rx + ca * ry;
      if (sx < 0 || sx >= 255 || sy < 0 || sy >= 255) continue;
      inkAt(src, sx, sy, sample);
      if (sample[3] < 0.5) continue;
      const p = (y * SIDE + x) * 4;
      out[p] = Math.round(sample[0] / sample[3]);
      out[p + 1] = Math.round(sample[1] / sample[3]);
      out[p + 2] = Math.round(sample[2] / sample[3]);
      out[p + 3] = Math.round(sample[3]);
    }
  }
  return out;
}

/** Paint a waving cloth/tail/scarf/wing appendage anchored at pivot with angle + progressive flex wave. */
function transformWaveLayer(src, pivot, baseDeg, waveAmpDeg, phase, maxDist = 70, dirSign = -1) {
  const out = Buffer.alloc(SIZE);
  const [cx, cy] = pivot;
  const sample = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const bend = clamp(d / maxDist, 0, 1.3);
      const deg = baseDeg + waveAmpDeg * bend * Math.sin(phase - bend * 1.4 * dirSign);
      const a = rad(deg);
      const ca = Math.cos(a), sa = Math.sin(a);
      const sx = cx + ca * dx + sa * dy;
      const sy = cy - sa * dx + ca * dy;
      if (sx < 0 || sx >= 255 || sy < 0 || sy >= 255) continue;
      inkAt(src, sx, sy, sample);
      if (sample[3] < 0.5) continue;
      const p = (y * SIDE + x) * 4;
      out[p] = Math.round(sample[0] / sample[3]);
      out[p + 1] = Math.round(sample[1] / sample[3]);
      out[p + 2] = Math.round(sample[2] / sample[3]);
      out[p + 3] = Math.round(sample[3]);
    }
  }
  return out;
}

function axial(x, y, origin, target, srcDir, tgtDir, scale) {
  const dx = x - origin[0], dy = y - origin[1];
  const along = (dx * srcDir[0] + dy * srcDir[1]) * scale;
  const across = -dx * srcDir[1] + dy * srcDir[0];
  return [
    target[0] + along * tgtDir[0] - across * tgtDir[1],
    target[1] + along * tgtDir[1] + across * tgtDir[0],
  ];
}

function extendBone(origin, length, degrees) {
  const angle = rad(degrees);
  return [origin[0] + length * Math.sin(angle), origin[1] + length * Math.cos(angle)];
}

/** Exact 2-bone IK knee solver from prototypes/word-run/bake-run-cycles.mjs */
function solveJoint(rootPt, endPt, upper, lower, bendDir = 1) {
  const [dx, dy] = diff(endPt, rootPt);
  const d = Math.max(1e-3, Math.hypot(dx, dy));
  const ux = dx / d, uy = dy / d;
  const extension = d / (0.975 * (upper + lower));
  const scale = 0.5 * (1 + extension + Math.hypot(extension - 1, 0.025));
  const a = upper * scale, b = lower * scale;
  const along = (a * a - b * b + d * d) / (2 * d);
  const bend = Math.sqrt(Math.max(0, a * a - along * along)) * bendDir;
  return [rootPt[0] + ux * along + uy * bend, rootPt[1] + uy * along - ux * bend];
}

/** Prepare a 2-bone + foot/paw mesh skin identical to prototypes/word-run/bake-run-cycles.mjs */
function prepareLimb(source, rig, shade = 1) {
  const rawSkin = masked(source, (x, y) => (inside(x, y, rig.mask) ? 1 : 0));
  const skin = shadeLayer(rawSkin, shade);
  const upperV = diff(rig.knee, rig.hip);
  const lowerV = diff(rig.ankle, rig.knee);
  const a = unit(upperV);
  const b = unit(lowerV);
  const sole = unit(diff(rig.toe, rig.heel));
  const bisector = (u, v) => unit([u[0] + v[0], u[1] + v[1]]);
  const kneeAxis = bisector(a, b);
  const ankleAxis = bisector(b, unit(diff(rig.toe, rig.ankle)));
  const footSoft = rig.footSoft ?? 7;
  const kneeSoft = rig.kneeSoft ?? 11;
  const footWeight = (x, y) =>
    smooth(0.5 + ((x - rig.ankle[0]) * ankleAxis[0] + (y - rig.ankle[1]) * ankleAxis[1]) / footSoft);

  const solePoints = [];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      if (skin[(y * SIDE + x) * 4 + 3] > 95 && footWeight(x, y) > 0.85) {
        solePoints.push([x - rig.ankle[0], y - rig.ankle[1]]);
      }
    }
  }
  if (!solePoints.length) {
    solePoints.push(diff(rig.heel, rig.ankle), diff(rig.toe, rig.ankle));
  }

  const gridStep = 3;
  const columns = Math.ceil(SIDE / gridStep) + 1;
  const xMin = Math.min(...rig.mask.map((p) => p[0]));
  const xMax = Math.max(...rig.mask.map((p) => p[0]));
  const yMin = Math.min(...rig.mask.map((p) => p[1]));
  const yMax = Math.max(...rig.mask.map((p) => p[1]));
  const cells = [];
  for (let y = Math.max(0, Math.floor((yMin - 2) / gridStep)); y < Math.ceil((yMax + 2) / gridStep); y++) {
    for (let x = Math.max(0, Math.floor((xMin - 2) / gridStep)); x < Math.ceil((xMax + 2) / gridStep); x++) {
      cells.push(y * columns + x);
    }
  }
  const nodes = Array.from(new Set(cells.flatMap((k) => [k, k + 1, k + columns, k + columns + 1]))).map((k) => {
    const x = (k % columns) * gridStep;
    const y = Math.floor(k / columns) * gridStep;
    const thigh = smooth(0.5 + ((x - rig.knee[0]) * kneeAxis[0] + (y - rig.knee[1]) * kneeAxis[1]) / kneeSoft);
    return { k, x, y, thigh, shoe: thigh * footWeight(x, y) };
  });

  return {
    rig, skin, solePoints, a, b, sole,
    upper: norm(upperV), lower: norm(lowerV),
    cells, nodes, columns, gridStep,
  };
}

/** Rasterize a 2-bone skinned limb given exact target [hip, knee, ankle] and foot orientation angle (rad). */
function rasterizeLimb(limb, hip, knee, ankle, shoeAngleRad) {
  const { rig, a, b, sole, cells, nodes, columns, gridStep } = limb;
  const upperV = diff(knee, hip), lowerV = diff(ankle, knee);
  const upperD = unit(upperV), lowerD = unit(lowerV);
  const upperScale = norm(upperV) / limb.upper;
  const lowerScale = norm(lowerV) / limb.lower;
  const angle = shoeAngleRad - arg(sole);
  const sc = Math.cos(angle), ss = Math.sin(angle);

  const grid = new Float32Array(2 * columns * columns);
  for (const { k, x, y, thigh, shoe } of nodes) {
    const t = 1 - thigh, s = thigh - shoe;
    const p0 = axial(x, y, rig.hip, hip, a, upperD, upperScale);
    const p1 = axial(x, y, rig.knee, knee, b, lowerD, lowerScale);
    const dx = x - rig.ankle[0], dy = y - rig.ankle[1];
    grid[2 * k] = t * p0[0] + s * p1[0] + shoe * (ankle[0] + sc * dx - ss * dy);
    grid[2 * k + 1] = t * p0[1] + s * p1[1] + shoe * (ankle[1] + ss * dx + sc * dy);
  }

  const out = Buffer.alloc(SIZE);
  const sample = [0, 0, 0, 0];
  for (const k of cells) {
    drawTriangle(limb.skin, out, grid, k, k + 1, k + columns, columns, gridStep, sample);
    drawTriangle(limb.skin, out, grid, k + 1, k + columns + 1, k + columns, columns, gridStep, sample);
  }
  return out;
}

// Exact Season 1 cubic-Hermite bipedal running gait curves (from prototypes/word-run/bake-run-cycles.mjs)
const BIPED_ANKLE_X = [0.46, -0.02, -0.49, -0.60, -0.49, -0.27, 0.15, 0.43];
const BIPED_SOLE_LIFT = [0, 0, 0, 0.16, 0.42, 0.53, 0.42, 0.15];
const BIPED_SHOE_DEG = [-14, 0, 39, 75, 89, 58, 17, -11];
const BIPED_THIGH_DEG = [36, 15, -12, -14, 3, 30, 57, 49];
const BIPED_SHIN_DEG = [14, -25, -65, -92, -128, -148, -101, -33];

function drawBipedLeg(leg, phase, torsoHip, bob, liftScale = 1, footRoll = 1, strideScale = 1) {
  const hip = [torsoHip[0], torsoHip[1] + bob];
  const upper = leg.upper, lower = leg.lower;
  const length = upper + lower;
  const shoeAngle = rad(periodic(BIPED_SHOE_DEG, phase) * footRoll);
  const angle = shoeAngle - arg(leg.sole);
  const sc = Math.cos(angle), ss = Math.sin(angle);
  let soleBelow = 0;
  for (const [x, y] of leg.solePoints) {
    soleBelow = Math.max(soleBelow, ss * x + sc * y);
  }
  const targetY = FLOOR - periodic(BIPED_SOLE_LIFT, phase) * length * liftScale;
  const footTarget = [hip[0] + periodic(BIPED_ANKLE_X, phase) * length * strideScale, targetY - soleBelow];

  const swing = smooth((phase - 2) / 1.3) * smooth((8 - phase) / 1.65);
  const liftAngle = periodic(BIPED_THIGH_DEG, phase) * (0.5 + 0.5 * liftScale) * strideScale;
  const swingKnee = extendBone(hip, upper, liftAngle);
  const clearance = Math.min(0.16, periodic(BIPED_SOLE_LIFT, phase)) * length * liftScale;
  const freeHeight = FLOOR - clearance - soleBelow - swingKnee[1];
  const minFlex = (-Math.acos(clamp(freeHeight / lower, -1, 1)) * 180) / Math.PI;
  const swingAnkle = extendBone(swingKnee, lower, Math.min(periodic(BIPED_SHIN_DEG, phase), minFlex));
  const knee = swing === 1 ? swingKnee : blendPt(solveJoint(hip, footTarget, upper, lower, 1), swingKnee, swing);
  const ankle = blendPt(footTarget, swingAnkle, swing);

  return rasterizeLimb(leg, hip, knee, ankle, shoeAngle);
}

/** Explicit FK/IK pose helper for biped Jump & Slide frames! */
function drawBipedPoseLeg(leg, hip, thighDeg, shinDeg, shoeDeg) {
  const knee = extendBone(hip, leg.upper, thighDeg);
  const ankle = extendBone(knee, leg.lower, shinDeg);
  return rasterizeLimb(leg, hip, knee, ankle, rad(shoeDeg));
}

// ============================================================================
// QUADRUPED 4-LEG ARTICULATED ROTARY GALLOP CURVES (8 keyframes per stride)
// ============================================================================
// Forelegs: bend backward at wrist/elbow during tuck (phase 4..6) and reach forward at strike (phase 7..0)
const QUAD_FORE_UPPER = [34, 6, -24, -40, -18, 18, 46, 48];
const QUAD_FORE_LOWER = [22, -4, -36, -68, -76, -34, 16, 36];
const QUAD_FORE_PAW = [-10, 0, 24, 52, 62, 32, -8, -14];

// Hindlegs: bend forward at hock during gather (phase 5..7) and kick powerfully backward during push-off (phase 2..4)
const QUAD_HIND_UPPER = [26, -4, -30, -52, -48, -16, 20, 38];
const QUAD_HIND_LOWER = [-8, -24, -44, -40, -68, -72, -32, 6];
const QUAD_HIND_PAW = [-8, 6, 30, 54, 62, 24, -6, -12];

function drawQuadLeg(limb, rootPt, upperKeys, lowerKeys, pawKeys, phase, amp = 1, floorClamp = true) {
  const uDeg = periodic(upperKeys, phase) * amp;
  const lDeg = periodic(lowerKeys, phase) * amp;
  const pDeg = periodic(pawKeys, phase) * amp;
  let knee = extendBone(rootPt, limb.upper, uDeg);
  let ankle = extendBone(knee, limb.lower, lDeg);
  const shoeAngle = rad(pDeg);
  if (floorClamp) {
    const angle = shoeAngle - arg(limb.sole);
    const sc = Math.cos(angle), ss = Math.sin(angle);
    let soleBelow = 0;
    for (const [x, y] of limb.solePoints) soleBelow = Math.max(soleBelow, ss * x + sc * y);
    const overflow = ankle[1] + soleBelow - FLOOR;
    if (overflow > 0) {
      ankle = [ankle[0], ankle[1] - overflow];
      knee = solveJoint(rootPt, ankle, limb.upper, limb.lower, upperKeys === QUAD_HIND_UPPER ? -1 : 1);
    }
  }
  return rasterizeLimb(limb, rootPt, knee, ankle, shoeAngle);
}

function drawQuadPoseLeg(limb, rootPt, uDeg, lDeg, pDeg) {
  const knee = extendBone(rootPt, limb.upper, uDeg);
  const ankle = extendBone(knee, limb.lower, lDeg);
  return rasterizeLimb(limb, rootPt, knee, ankle, rad(pDeg));
}

// ============================================================================
// EXACT ANATOMICAL RIG DEFINITIONS MEASURED ON THE 256x256 GRIDS
// ============================================================================
const BIPED_RIGS = {
  leo: {
    src: "leo-skateur-des-toits.png",
    targetH: 214,
    leanDeg: 7.5,
    hipTarget: [128, 130],
    liftScale: 1.0,
    strideScale: 0.96,
    hem: [[0, 144], [74, 144], [92, 152], [114, 156], [126, 144], [148, 139], [168, 158], [256, 158]],
    leg: {
      hip: [128, 130], knee: [143, 176], ankle: [152, 220], heel: [145, 234], toe: [180, 228],
      mask: [[122,122],[148,122],[152,144],[158,168],[162,192],[168,214],[183,222],[184,234],[144,237],[142,222],[135,196],[127,172],[118,144]],
    },
    arms: [
      {
        pivot: [149, 106], swing: -12, restAngle: 4, jointRadius: 8, front: true,
        polygon: [[141,100],[156,102],[168,124],[170,152],[162,165],[152,164],[148,144],[140,120]],
      },
    ],
  },

  nora: {
    src: "nora-alchimiste-de-la-serre.png",
    targetH: 214,
    leanDeg: 6.5,
    hipTarget: [124, 144],
    liftScale: 0.94,
    strideScale: 0.96,
    slideDy: -6,
    hem: [[0, 176], [86, 176], [100, 166], [112, 160], [136, 160], [148, 164], [156, 172], [256, 172]],
    leg: {
      hip: [131, 146], knee: [137, 182], ankle: [137, 214], heel: [131, 233], toe: [164, 230],
      mask: [[118,140],[146,140],[150,174],[149,204],[156,216],[166,224],[165,236],[129,236],[128,212],[124,180]],
    },
    arms: [
      {
        pivot: [142, 108], swing: -7, restAngle: 0, jointRadius: 8, front: true,
        polygon: [[136,102],[148,80],[156,52],[174,56],[172,96],[160,118],[142,120]],
      },
    ],
  },

  milo: {
    src: "milo-chevalier-de-plume.png",
    targetH: 214,
    leanDeg: 6.5,
    hipTarget: [138, 141],
    liftScale: 0.96,
    strideScale: 0.95,
    hem: [[0, 178], [108, 178], [120, 154], [136, 150], [156, 146], [170, 148], [256, 148]],
    leg: {
      hip: [146, 138], knee: [158, 178], ankle: [156, 216], heel: [150, 233], toe: [188, 231],
      mask: [[132,126],[162,126],[168,166],[168,198],[172,216],[190,224],[190,236],[147,236],[148,208],[144,176],[134,150]],
    },
    cape: {
      pivot: [122, 92], baseDeg: 2, ampDeg: 10, maxDist: 75, dirSign: -1, jointRadius: 7,
      polygon: [[58,82],[122,82],[118,144],[106,178],[60,178]],
    },
    arms: [
      {
        pivot: [122, 100], swing: 10, restAngle: 0, jointRadius: 8, front: true,
        polygon: [[84,102],[124,90],[126,114],[106,136],[84,132]],
      },
    ],
  },

  sora: {
    src: "sora-acrobate-du-vent.png",
    targetH: 214,
    leanDeg: 7.5,
    hipTarget: [116, 134],
    liftScale: 1.0,
    strideScale: 0.98,
    hem: [[0, 144], [86, 144], [98, 150], [110, 142], [124, 136], [136, 136], [256, 136]],
    leg: {
      hip: [118, 134], knee: [137, 176], ankle: [152, 214], heel: [144, 233], toe: [184, 231],
      mask: [[106,124],[134,124],[146,162],[160,196],[172,212],[187,224],[186,236],[140,236],[138,214],[124,182],[110,152]],
    },
    scarf: {
      pivot: [122, 72], baseDeg: 0, ampDeg: 9, maxDist: 72, dirSign: 1, jointRadius: 7,
      polygon: [[122,52],[196,48],[198,94],[122,94]],
    },
    arms: [
      {
        pivot: [132, 98], swing: -9, restAngle: 3, jointRadius: 10, front: true,
        polygon: [[128,84],[164,88],[194,94],[194,124],[160,120],[126,110]],
      },
    ],
  },

  vega: {
    src: "vega-gardienne-du-temps.png",
    targetH: 214,
    leanDeg: 5.5,
    hipTarget: [122, 150],
    liftScale: 0.84,
    strideScale: 0.88,
    slideDy: -18,
    hem: [[0, 224], [60, 224], [82, 218], [94, 204], [104, 174], [120, 152], [136, 166], [148, 206], [162, 220], [256, 220]],
    extraCuts: [
      [[80,194],[110,194],[106,236],[78,236]],
      [[112,172],[158,172],[160,236],[110,236]],
    ],
    leg: {
      hip: [122, 146], knee: [128, 184], ankle: [130, 216], heel: [124, 232], toe: [158, 230],
      mask: [[112,140],[140,140],[146,178],[146,208],[158,222],[158,236],[121,236],[120,210],[114,178]],
    },
    arms: [],
  },
};

const QUADRUPED_RIGS = {
  toby: {
    src: "toby-renard-facteur.png",
    targetH: 184,
    bodyPivot: [128, 168],
    pitchAmp: 6.5,
    bobAmp: 5.5,
    gallopAmp: 0.88,
    hindBehindBody: true,
    bodyCuts: [
      [[62,174],[112,174],[106,237],[62,237]],
      [[112,196],[134,196],[134,237],[106,237]],
      [[134,176],[160,176],[160,237],[134,237]],
      [[160,168],[204,168],[204,237],[160,237]],
    ],
    hindRoot: [92, 178],
    foreRoot: [148, 174],
    hindLeg: {
      hip: [94, 176], knee: [82, 204], ankle: [76, 224], heel: [72, 233], toe: [92, 233],
      footSoft: 6, kneeSoft: 9,
      mask: [[82,168],[108,168],[102,202],[92,222],[96,236],[68,236],[69,212],[76,188]],
    },
    foreLeg: {
      hip: [148, 174], knee: [149, 202], ankle: [154, 224], heel: [148, 233], toe: [170, 233],
      footSoft: 6, kneeSoft: 9,
      mask: [[138,168],[160,168],[162,204],[171,226],[172,236],[146,236],[140,206]],
    },
    tail: {
      pivot: [96, 166], baseDeg: 2, ampDeg: 11, maxDist: 70, dirSign: -1,
      polygon: [[44,96],[104,96],[100,174],[44,174]],
    },
  },

  "ollie-chef": {
    src: "ollie-maitre-chef.png",
    targetH: 176,
    bodyPivot: [128, 168],
    pitchAmp: 6.5,
    bobAmp: 5.5,
    gallopAmp: 0.86,
    hindBehindBody: false,
    bodyCuts: [
      [[54,182],[128,182],[128,237],[54,237]],
      [[128,180],[164,180],[164,237],[128,237]],
      [[164,174],[208,174],[208,237],[164,237]],
    ],
    hindRoot: [88, 180],
    foreRoot: [148, 178],
    hindLeg: {
      hip: [88, 182], knee: [76, 206], ankle: [72, 224], heel: [68, 233], toe: [86, 233],
      footSoft: 5, kneeSoft: 8,
      mask: [[70,174],[100,174],[92,206],[88,224],[88,236],[60,236],[62,212],[68,192]],
    },
    foreLeg: {
      hip: [148, 180], knee: [148, 206], ankle: [152, 224], heel: [146, 233], toe: [164, 233],
      footSoft: 5, kneeSoft: 8,
      mask: [[136,174],[159,174],[160,206],[165,226],[165,236],[142,236],[138,208]],
    },
    tail: {
      pivot: [92, 160], baseDeg: 0, ampDeg: 10, maxDist: 65, dirSign: -1,
      polygon: [[44,80],[102,80],[96,164],[44,164]],
    },
    cape: {
      pivot: [142, 152], baseDeg: 2, ampDeg: 11, maxDist: 68, dirSign: -1,
      polygon: [[66,132],[142,138],[140,168],[66,178]],
    },
  },

  griff: {
    src: "griff-griffon-de-londres.png",
    targetH: 196,
    bodyPivot: [128, 154],
    pitchAmp: 5.5,
    bobAmp: 5.0,
    gallopAmp: 0.85,
    hindBehindBody: false,
    bodyCuts: [
      [[48,176],[122,176],[122,237],[48,237]],
      [[122,168],[208,168],[208,237],[122,237]],
    ],
    hindRoot: [92, 170],
    foreRoot: [144, 162],
    hindLeg: {
      hip: [94, 168], knee: [75, 202], ankle: [70, 222], heel: [62, 233], toe: [90, 233],
      footSoft: 6, kneeSoft: 10,
      mask: [[78,160],[112,160],[98,198],[90,220],[94,236],[54,236],[58,206],[68,180]],
    },
    foreLeg: {
      hip: [144, 158], knee: [142, 194], ankle: [146, 220], heel: [134, 233], toe: [164, 233],
      footSoft: 6, kneeSoft: 10,
      mask: [[126,152],[160,152],[160,196],[164,218],[166,236],[128,236],[126,196]],
    },
    tail: {
      pivot: [76, 164], baseDeg: 0, ampDeg: 12, maxDist: 72, dirSign: -1,
      polygon: [[30,74],[76,74],[76,184],[30,184]],
    },
    wings: [
      {
        pivot: [126, 126], baseDeg: -4, ampDeg: 14, maxDist: 92, dirSign: -1, front: true,
        polygon: [[46,48],[124,48],[128,128],[74,158],[46,144]],
      },
      {
        pivot: [184, 118], baseDeg: 4, ampDeg: -11, maxDist: 80, dirSign: 1, front: false,
        polygon: [[183,62],[226,62],[226,190],[182,190]],
      },
    ],
  },
};

async function fitSourceToCell(filePath, targetH) {
  const trimmed = await sharp(filePath).ensureAlpha().trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
  const maxW = 216;
  const scale = Math.min(targetH / trimmed.info.height, maxW / trimmed.info.width);
  const w = Math.max(1, Math.round(trimmed.info.width * scale));
  const h = Math.max(1, Math.round(trimmed.info.height * scale));
  const resized = await sharp(trimmed.data).resize(w, h, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer();
  const cell = Buffer.alloc(SIZE);
  const left = Math.round((SIDE - w) / 2);
  const top = FLOOR - h;
  for (let y = 0; y < h; y++) {
    const dy = top + y;
    if (dy < 0 || dy >= SIDE) continue;
    for (let x = 0; x < w; x++) {
      const dx = left + x;
      if (dx < 0 || dx >= SIDE) continue;
      const si = (y * w + x) * 4;
      const di = (dy * SIDE + dx) * 4;
      cell[di] = resized[si];
      cell[di + 1] = resized[si + 1];
      cell[di + 2] = resized[si + 2];
      cell[di + 3] = resized[si + 3];
    }
  }
  return cell;
}

function separateAppendage(body, src, spec) {
  const skin = Buffer.alloc(SIZE);
  const [cx, cy] = spec.pivot;
  const jointR = spec.jointRadius ?? 6;
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const p = (y * SIDE + x) * 4;
      if (!src[p + 3] || !inside(x + 0.5, y + 0.5, spec.polygon)) continue;
      src.copy(skin, p, p, p + 4);
      if (Math.hypot(x - cx, y - cy) > jointR) body.fill(0, p, p + 4);
    }
  }
  return { ...spec, skin };
}

function bakeBipedFrames(source, rig) {
  const nearLeg = prepareLimb(source, rig.leg, 1.0);
  const farLeg = prepareLimb(source, rig.leg, 0.84);

  // Build clean torso cutout above hem (and removing any extra leg cuts)
  const torsoBase = masked(source, (x, y) => {
    if (rig.extraCuts?.some((poly) => inside(x, y, poly))) return 0;
    return clamp(hemAt(rig.hem, x) - y + 0.5, 0, 1);
  });

  const cape = rig.cape ? separateAppendage(torsoBase, torsoBase, rig.cape) : null;
  const scarf = rig.scarf ? separateAppendage(torsoBase, torsoBase, rig.scarf) : null;
  const arms = (rig.arms || []).map((a) => separateAppendage(torsoBase, torsoBase, a));

  function composeUpper(theta, bob, leanDeg, extraDx = 0, extraDy = 0) {
    const upper = Buffer.alloc(SIZE);
    if (cape) {
      over(upper, transformWaveLayer(cape.skin, cape.pivot, cape.baseDeg, cape.ampDeg, theta * 2, cape.maxDist, cape.dirSign));
    }
    over(upper, torsoBase);
    if (scarf) {
      over(upper, transformWaveLayer(scarf.skin, scarf.pivot, scarf.baseDeg, scarf.ampDeg, theta * 2 + 0.8, scarf.maxDist, scarf.dirSign));
    }
    for (const arm of arms) {
      const deg = (arm.restAngle ?? 0) + arm.swing * Math.cos(theta);
      over(upper, transformLayer(arm.skin, arm.pivot, deg));
    }
    return transformLayer(upper, rig.hipTarget, leanDeg, extraDx, Math.round(bob) + extraDy);
  }

  const frames = [];
  for (let frame = 0; frame < 32; frame++) {
    const phase = frame / 4;
    const theta = (phase * TAU) / 8;
    const bob = 3.2 * Math.sin(2 * theta) + 0.8 * (1 - Math.cos(2 * theta));
    const lean = rig.leanDeg + 1.6 * Math.sin(2 * theta);

    const farPx = drawBipedLeg(farLeg, (phase + 4) % 8, [rig.hipTarget[0] - 4, rig.hipTarget[1] + 0.5], bob, rig.liftScale, 1.0, rig.strideScale);
    const nearPx = drawBipedLeg(nearLeg, phase, rig.hipTarget, bob, rig.liftScale, 1.0, rig.strideScale);
    const upperPx = composeUpper(theta, bob, lean);

    const out = Buffer.from(farPx);
    over(out, nearPx);
    over(out, upperPx);
    frames.push(out);
  }

  // Real dynamic athletic JUMP pose (front knee lifted high, back leg tucked, forward lean!)
  const jumpHip = [rig.hipTarget[0], rig.hipTarget[1] - 12];
  const jumpFar = drawBipedPoseLeg(farLeg, [jumpHip[0] - 5, jumpHip[1]], -26, -112, 58);
  const jumpNear = drawBipedPoseLeg(nearLeg, jumpHip, 62, -28, 12);
  const jumpUpper = composeUpper(Math.PI * 0.35, -12, rig.leanDeg + 5);
  const jump = Buffer.from(jumpFar);
  over(jump, jumpNear);
  over(jump, jumpUpper);

  // Real low aerodynamic SLIDE pose (low hip, front boot extended, rear knee tucked under, torso leaned back!)
  const sDy = rig.slideDy ?? 0;
  const slideHip = [rig.hipTarget[0] - 6, rig.hipTarget[1] + 46 + sDy];
  const slideFar = drawBipedPoseLeg(farLeg, [slideHip[0] - 6, slideHip[1] + 2], -10, -108, 45);
  const slideNear = drawBipedPoseLeg(nearLeg, slideHip, 76, 62, -45);
  const slideUpper = composeUpper(Math.PI * 1.1, 46 + sDy, -22, -8, 4);
  const slide = Buffer.from(slideFar);
  over(slide, slideNear);
  over(slide, slideUpper);

  return { frames, jump, slide };
}

function bakeQuadrupedFrames(source, rig) {
  const nearHind = prepareLimb(source, rig.hindLeg, 1.0);
  const farHind = prepareLimb(source, rig.hindLeg, 0.78);
  const nearFore = prepareLimb(source, rig.foreLeg, 1.0);
  const farFore = prepareLimb(source, rig.foreLeg, 0.78);

  const bodyBase = masked(source, (x, y) => (rig.bodyCuts.some((poly) => inside(x, y, poly)) ? 0 : 1));
  const tail = rig.tail ? separateAppendage(bodyBase, bodyBase, rig.tail) : null;
  const cape = rig.cape ? separateAppendage(bodyBase, bodyBase, rig.cape) : null;
  const wings = (rig.wings || []).map((w) => separateAppendage(bodyBase, bodyBase, w));

  function rotatedRoot(pt, pitchDeg, bob) {
    const a = rad(pitchDeg);
    const ca = Math.cos(a), sa = Math.sin(a);
    const dx = pt[0] - rig.bodyPivot[0], dy = pt[1] - rig.bodyPivot[1];
    return [
      rig.bodyPivot[0] + ca * dx - sa * dy,
      rig.bodyPivot[1] + sa * dx + ca * dy + bob,
    ];
  }

  function composeBody(theta, bob, pitchDeg) {
    const back = Buffer.alloc(SIZE);
    const mid = Buffer.alloc(SIZE);
    for (const w of wings) {
      if (!w.front) {
        over(back, transformWaveLayer(w.skin, w.pivot, w.baseDeg, w.ampDeg, theta, w.maxDist, w.dirSign));
      }
    }
    if (tail) {
      over(back, transformWaveLayer(tail.skin, tail.pivot, tail.baseDeg, tail.ampDeg, theta + 0.4, tail.maxDist, tail.dirSign));
    }
    over(mid, bodyBase);
    if (cape) {
      over(mid, transformWaveLayer(cape.skin, cape.pivot, cape.baseDeg, cape.ampDeg, theta + 0.9, cape.maxDist, cape.dirSign));
    }
    for (const w of wings) {
      if (w.front) {
        over(mid, transformWaveLayer(w.skin, w.pivot, w.baseDeg, w.ampDeg, theta, w.maxDist, w.dirSign));
      }
    }
    return {
      back: transformLayer(back, rig.bodyPivot, pitchDeg, 0, Math.round(bob)),
      mid: transformLayer(mid, rig.bodyPivot, pitchDeg, 0, Math.round(bob)),
    };
  }

  const frames = [];
  for (let frame = 0; frame < 32; frame++) {
    const phase = frame / 4;
    const theta = (phase * TAU) / 8;
    // Rotary gallop: hind push -> suspension -> fore landing -> gather
    const bob = -rig.bobAmp * (0.5 + 0.5 * Math.sin(theta - 0.6));
    const pitch = rig.pitchAmp * Math.cos(theta - 0.4);

    const hRootNear = rotatedRoot(rig.hindRoot, pitch, bob);
    const hRootFar = rotatedRoot([rig.hindRoot[0] + 6, rig.hindRoot[1] - 2], pitch, bob);
    const fRootNear = rotatedRoot(rig.foreRoot, pitch, bob);
    const fRootFar = rotatedRoot([rig.foreRoot[0] + 7, rig.foreRoot[1] - 2], pitch, bob);

    const { back, mid } = composeBody(theta, bob, pitch);

    const farHindPx = drawQuadLeg(farHind, hRootFar, QUAD_HIND_UPPER, QUAD_HIND_LOWER, QUAD_HIND_PAW, (phase + 1.4) % 8, rig.gallopAmp);
    const farForePx = drawQuadLeg(farFore, fRootFar, QUAD_FORE_UPPER, QUAD_FORE_LOWER, QUAD_FORE_PAW, (phase + 4.8) % 8, rig.gallopAmp);
    const nearHindPx = drawQuadLeg(nearHind, hRootNear, QUAD_HIND_UPPER, QUAD_HIND_LOWER, QUAD_HIND_PAW, phase, rig.gallopAmp);
    const nearForePx = drawQuadLeg(nearFore, fRootNear, QUAD_FORE_UPPER, QUAD_FORE_LOWER, QUAD_FORE_PAW, (phase + 3.4) % 8, rig.gallopAmp);

    const out = Buffer.from(back);
    over(out, farHindPx);
    over(out, farForePx);
    if (rig.hindBehindBody) {
      over(out, nearHindPx);
      over(out, mid);
      over(out, nearForePx);
    } else {
      over(out, mid);
      over(out, nearHindPx);
      over(out, nearForePx);
    }
    frames.push(out);
  }

  // Dynamic leaping JUMP pose (forelegs stretched forward, hind legs stretched back!)
  const jBob = -14, jPitch = -11;
  const jBody = composeBody(1.4, jBob, jPitch);
  const jNearHind = drawQuadPoseLeg(nearHind, rotatedRoot(rig.hindRoot, jPitch, jBob), -54, -68, 56);
  const jNearFore = drawQuadPoseLeg(nearFore, rotatedRoot(rig.foreRoot, jPitch, jBob), 44, 18, -14);
  const jump = Buffer.from(jBody.back);
  over(jump, drawQuadPoseLeg(farHind, rotatedRoot([rig.hindRoot[0] + 6, rig.hindRoot[1] - 2], jPitch, jBob), -44, -56, 48));
  over(jump, drawQuadPoseLeg(farFore, rotatedRoot([rig.foreRoot[0] + 7, rig.foreRoot[1] - 2], jPitch, jBob), 56, 38, -22));
  if (rig.hindBehindBody) { over(jump, jNearHind); over(jump, jBody.mid); over(jump, jNearFore); }
  else { over(jump, jBody.mid); over(jump, jNearHind); over(jump, jNearFore); }

  // Low crouching pounce SLIDE pose
  const sBob = 18, sPitch = 7;
  const sBody = composeBody(4.2, sBob, sPitch);
  const sNearHind = drawQuadPoseLeg(nearHind, rotatedRoot(rig.hindRoot, sPitch, sBob), -58, -82, 68);
  const sNearFore = drawQuadPoseLeg(nearFore, rotatedRoot(rig.foreRoot, sPitch, sBob), 54, 42, -32);
  const slide = Buffer.from(sBody.back);
  over(slide, drawQuadPoseLeg(farHind, rotatedRoot([rig.hindRoot[0] + 6, rig.hindRoot[1] - 2], sPitch, sBob), -48, -76, 60));
  over(slide, drawQuadPoseLeg(farFore, rotatedRoot([rig.foreRoot[0] + 7, rig.foreRoot[1] - 2], sPitch, sBob), 64, 54, -40));
  if (rig.hindBehindBody) { over(slide, sNearHind); over(slide, sBody.mid); over(slide, sNearFore); }
  else { over(slide, sBody.mid); over(slide, sNearHind); over(slide, sNearFore); }

  return { frames, jump, slide };
}

function bakeOwlFrames(source) {
  // Yuki: snowy owl with joyful wing-flap bounding cycle, tucking talons, waving scarf & swinging lantern!
  const bodyPivot = [132, 138];
  const bodyBase = masked(source, (x, y) => (y > 214 ? 0 : 1));
  // Keep a seamless soft white chest under the wing hinge so zero dark seam ever opens during flaps!
  const nearWing = separateAppendage(Buffer.from(bodyBase), bodyBase, {
    pivot: [134, 130], jointRadius: 14,
    polygon: [[60,114],[144,114],[138,166],[104,218],[60,218]],
  });
  // Erase only the outer wing feathers far from the chest hinge on bodyBase
  for (let y = 122; y < 218; y++) {
    for (let x = 60; x < 104; x++) {
      if (inside(x + 0.5, y + 0.5, nearWing.polygon)) bodyBase.fill(0, (y * SIDE + x) * 4, (y * SIDE + x) * 4 + 4);
    }
  }
  const scarf = separateAppendage(bodyBase, bodyBase, {
    pivot: [116, 102], jointRadius: 6,
    polygon: [[56,42],[118,42],[118,136],[56,136]],
  });
  const lantern = separateAppendage(bodyBase, bodyBase, {
    pivot: [168, 136], jointRadius: 4,
    polygon: [[150,136],[192,136],[192,198],[150,198]],
  });

  // Extract both golden owl talons cleanly
  const leftTalon = masked(source, (x, y) => (y >= 208 && x < 138 ? 1 : 0));
  const rightTalon = masked(source, (x, y) => (y >= 208 && x >= 134 ? 1 : 0));

  function composeOwl(theta, bob, pitchDeg, wingBaseDeg, wingAmp, talonTuck) {
    const out = Buffer.alloc(SIZE);
    // Talons behind/under belly
    const lAngle = -14 + 28 * Math.sin(theta) + talonTuck * 28;
    const rAngle = -14 - 28 * Math.sin(theta) + talonTuck * 28;
    const lLift = Math.max(0, Math.sin(theta)) * -10 - talonTuck * 10;
    const rLift = Math.max(0, -Math.sin(theta)) * -10 - talonTuck * 10;
    over(out, transformLayer(leftTalon, [118, 214], lAngle, 0, Math.round(bob + lLift)));
    over(out, transformLayer(rightTalon, [148, 214], rAngle, 0, Math.round(bob + rLift)));

    // Core owl body + scarf + flapping wing + swinging lantern
    const upper = Buffer.alloc(SIZE);
    over(upper, transformWaveLayer(scarf.skin, scarf.pivot, 2, 11, theta * 2 + 0.5, 62, -1));
    over(upper, bodyBase);
    over(upper, transformWaveLayer(nearWing.skin, nearWing.pivot, wingBaseDeg, wingAmp, theta * 2, 86, -1));
    over(upper, transformLayer(lantern.skin, lantern.pivot, 12 * Math.sin(theta * 2 - 0.6)));
    over(out, transformLayer(upper, bodyPivot, pitchDeg, 0, Math.round(bob)));
    return out;
  }

  const frames = [];
  for (let frame = 0; frame < 32; frame++) {
    const phase = frame / 4;
    const theta = (phase * TAU) / 8;
    const bob = -7.5 * Math.abs(Math.sin(theta));
    const pitch = 6.5 + 3.5 * Math.sin(2 * theta);
    const wingBase = -4 + 14 * Math.sin(2 * theta - 0.4);
    frames.push(composeOwl(theta, bob, pitch, wingBase, 10, Math.abs(Math.sin(theta)) * 0.55));
  }

  const jump = composeOwl(Math.PI * 0.5, -14, -4, -22, 8, 1.0);
  const slide = composeOwl(Math.PI * 0.25, 16, 22, 16, 4, 0.9);
  return { frames, jump, slide };
}

async function saveHeroOutputs(id, frames, jump, slide) {
  const atlas = Buffer.alloc(32 * SIZE);
  for (let frame = 0; frame < 32; frame++) {
    const px = frames[frame];
    if (frame % 4 === 0) {
      await sharp(px, { raw: { width: SIDE, height: SIDE, channels: 4 } })
        .webp({ quality: 90, alphaQuality: 100 })
        .toFile(path.join(wordRunHeroesOut, `${id}-stride${frame / 4}.webp`));
    }
    for (let y = 0; y < SIDE; y++) {
      const at = ((Math.floor(frame / 8) * SIDE + y) * 8 * SIDE + (frame % 8) * SIDE) * 4;
      px.copy(atlas, at, y * SIDE * 4, (y + 1) * SIDE * 4);
    }
  }
  await sharp(atlas, { raw: { width: 8 * SIDE, height: 4 * SIDE, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(path.join(wordRunHeroesOut, `${id}-cycle.webp`));
  await sharp(frames[0], { raw: { width: SIDE, height: SIDE, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(wordRunHeroesOut, `${id}-run.webp`));
  await sharp(jump, { raw: { width: SIDE, height: SIDE, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(wordRunHeroesOut, `${id}-jump.webp`));
  await sharp(slide, { raw: { width: SIDE, height: SIDE, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(wordRunHeroesOut, `${id}-slide.webp`));
}

export async function bakeSeason2Cycles(onlyIds = null) {
  const qaRows = [];
  const allIds = [...Object.keys(BIPED_RIGS), ...Object.keys(QUADRUPED_RIGS), "yuki"];
  const targets = onlyIds?.length ? allIds.filter((id) => onlyIds.includes(id)) : allIds;

  for (const id of targets) {
    let result;
    if (BIPED_RIGS[id]) {
      const rig = BIPED_RIGS[id];
      const cell = await fitSourceToCell(path.join(srcDir, rig.src), rig.targetH);
      result = bakeBipedFrames(cell, rig);
    } else if (QUADRUPED_RIGS[id]) {
      const rig = QUADRUPED_RIGS[id];
      const cell = await fitSourceToCell(path.join(srcDir, rig.src), rig.targetH);
      result = bakeQuadrupedFrames(cell, rig);
    } else {
      const cell = await fitSourceToCell(path.join(srcDir, "yuki-chouette-des-archives.png"), 198);
      result = bakeOwlFrames(cell);
    }
    await saveHeroOutputs(id, result.frames, result.jump, result.slide);
    const kb = (fs.statSync(path.join(wordRunHeroesOut, `${id}-cycle.webp`)).size / 1024).toFixed(1);
    console.log(`   OK ${id.padEnd(11)} 2-bone IK 32-frame cycle (${kb} KB)`);
    if (qaDir) {
      qaRows.push({
        id,
        // 8 key stride poses (0, 4, 8, 12, 16, 20, 24, 28) + jump + slide!
        cells: [0, 4, 8, 12, 16, 20, 24, 28].map((idx) => result.frames[idx]).concat([result.jump, result.slide]),
      });
    }
  }

  if (qaDir && qaRows.length > 0) {
    const cellSz = 160;
    const cols = 10;
    const comps = [];
    for (let r = 0; r < qaRows.length; r++) {
      for (let c = 0; c < cols; c++) {
        const png = await sharp(qaRows[r].cells[c], { raw: { width: SIDE, height: SIDE, channels: 4 } })
          .resize(cellSz, cellSz)
          .png()
          .toBuffer();
        comps.push({ input: png, left: c * cellSz, top: r * cellSz });
      }
    }
    await sharp({
      create: { width: cols * cellSz, height: qaRows.length * cellSz, channels: 4, background: { r: 22, g: 34, b: 56, alpha: 1 } },
    })
      .composite(comps)
      .png()
      .toFile(path.join(qaDir, "qa-ik-strides.png"));
    console.log("   Saved IK QA contact sheet:", path.join(qaDir, "qa-ik-strides.png"));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ids = process.argv.slice(2);
  console.log("Baking 2-bone IK articulated run cycles for Season 2 heroes...");
  await bakeSeason2Cycles(ids.length ? ids : null);
}
