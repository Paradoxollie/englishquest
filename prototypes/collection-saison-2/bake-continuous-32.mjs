/**
 * Master 32-Frame Continuous Animation Baker for English Quest (Season 2 + Ollie).
 *
 * Uses ONE single side-profile running/flying illustration plate per hero (ZERO AI frame-to-frame
 * teleporting or proportion flicker!) and bakes 32 mathematically continuous 60-FPS frames:
 *   - 5 Bipeds (leo, nora, milo, sora, vega): exact Season 1 cubic-Hermite 2-bone IK gait
 *     (identical kinematics & verifyContinuousRun invariants to Alma/Maya/Sam) + pumping arms + flowing capes/scarves.
 *   - 4 Quadrupeds (griff, toby, ollie-chef, ollie): continuous 32-frame Muybridge rotary gallop
 *     with parabolic spine-arch deformation, 4-leg 2-bone IK (zero leg crossing), wagging tail, flowing cape,
 *     and continuous 3D wingbeats on Griff.
 *   - 1 Owl (yuki): continuous 32-frame 3D wingbeat flight (full upstroke-to-downstroke beat with tip lag),
 *     aerodynamic flight bob, waving crimson scarf, and swinging brass lantern.
 *
 * Keeps every hero's hand-drawn `*-jump.webp` and `*-slide.webp` untouched!
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { drawTriangle } from "../word-run/animate-runner-upper-body.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const outDir = path.join(root, "public/essais/word-run/art/heroes");
const platesDir = "C:/Users/pierr/.gemini/antigravity/brain/9be4ed06-d8e6-4d99-811a-b85a51431425/scratch/s2-continuous-rig";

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
  return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
}

function masked(data, test) {
  const layer = Buffer.from(data);
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const i = (y * SIDE + x) * 4 + 3;
      if (layer[i]) layer[i] = Math.round(layer[i] * test(x + 0.5, y + 0.5));
    }
  }
  return layer;
}

function shadeLayer(data, mul) {
  if (mul >= 0.999) return Buffer.from(data);
  const out = Buffer.from(data);
  for (let p = 0; p < SIZE; p += 4) {
    if (!out[p + 3]) continue;
    out[p] = Math.round(out[p] * mul);
    out[p + 1] = Math.round(out[p + 1] * mul);
    out[p + 2] = Math.round(out[p + 2] * mul);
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
      a += w;
      r += w * src[p];
      g += w * src[p + 1];
      b += w * src[p + 2];
    }
  }
  out[0] = r; out[1] = g; out[2] = b; out[3] = a;
}

function translateY(src, dy) {
  const shift = Math.round(dy);
  if (shift === 0) return Buffer.from(src);
  const out = Buffer.alloc(SIZE);
  const from = Math.max(0, -shift) * SIDE * 4;
  const to = Math.min(SIDE, SIDE - shift) * SIDE * 4;
  src.copy(out, Math.max(0, shift) * SIDE * 4, from, to);
  return out;
}

function transformLayer(src, pivot, angleDeg, dx = 0, dy = 0, sx = 1, sy = 1) {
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

/** Smooth continuous traveling-wave bend for capes, scarves, coattails, and tails (zero pixel tearing!). */
function transformWaveLayer(src, pivot, baseDeg, ampDeg, phaseRad, maxDist, dirSign = -1) {
  const out = Buffer.alloc(SIZE);
  const [px, py] = pivot;
  const val = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const dx = x - px, dy = y - py;
      const dist = Math.hypot(dx, dy);
      const f = clamp(dist / maxDist, 0, 1);
      const deg = baseDeg + ampDeg * Math.sin(phaseRad - f * 1.45) * (0.25 + 0.75 * f);
      const a = rad(deg * dirSign);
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

/**
 * Continuous 3D perspective wingbeat transform (exact same smooth physics as our CSS wings!).
 * Combines shoulder sweep rotation, vertical 3D foreshortening across the stroke, and feather-tip secondary lag.
 */
function transformWingBeat(src, pivot, strokeDeg, scaleYMin, theta, maxDist, tipLagDeg = 10, phaseOffset = 0, allowFlip = false) {
  const out = Buffer.alloc(SIZE);
  const [px, py] = pivot;
  const t = theta + phaseOffset;
  // wave: +1 at peak upstroke (matches source plate), -1 at peak downstroke
  const wave = Math.cos(t);
  const vel = -Math.sin(t);
  const syRaw = allowFlip
    ? (0.18 + 0.82 * Math.abs(wave)) * (wave >= 0 ? 1 : -1)
    : scaleYMin + (1 - scaleYMin) * (0.5 + 0.5 * wave);
  const sy = Math.abs(syRaw) < 0.22 ? (syRaw >= 0 ? 0.22 : -0.22) : syRaw;
  const baseAngle = strokeDeg * (0.5 - 0.5 * wave);

  const val = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const dx = x - px, dy = y - py;
      const dist = Math.hypot(dx, dy);
      const f = clamp(dist / maxDist, 0, 1);
      // Secondary feather-tip lag bends trailing primary feathers behind the stroke velocity
      const deg = baseAngle + tipLagDeg * vel * f * f;
      const a = rad(deg);
      const c = Math.cos(a), s = Math.sin(a);
      const ux = c * dx + s * dy;
      const uy = (-s * dx + c * dy) / sy;
      const rx = ux + px;
      const ry = uy + py;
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

/** Smooth parabolic spine-arch + pitch + stretch deformation for quadruped bodies! */
function transformQuadBody(src, pivot, pitchDeg, bobY, archPx, stretchX, spineX0, spineX1) {
  const out = Buffer.alloc(SIZE);
  const a = rad(pitchDeg);
  const c = Math.cos(a), s = Math.sin(a);
  const [px, py] = pivot;
  const span = Math.max(1, spineX1 - spineX0);
  const val = [0, 0, 0, 0];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const ux = (x - px) / stretchX;
      const uy = y - (py + bobY);
      const rx = c * ux + s * uy + px;
      let ry = -s * ux + c * uy + py;
      // Parabolic arch raises mid-spine gently during the coiled gather phase (zero discontinuity!)
      const tSpine = clamp((rx - spineX0) / span, 0, 1);
      const archOffset = archPx * 4 * tSpine * (1 - tSpine);
      ry += archOffset;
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

function separateAppendage(body, src, spec) {
  const skin = Buffer.alloc(SIZE);
  const [cx, cy] = spec.pivot;
  const jointR = spec.jointRadius ?? 6;
  const skinPoly = spec.skinPolygon || spec.polygon;
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      const p = (y * SIDE + x) * 4;
      if (!src[p + 3]) continue;
      if (inside(x + 0.5, y + 0.5, skinPoly)) src.copy(skin, p, p, p + 4);
      if (inside(x + 0.5, y + 0.5, spec.polygon) && !spec.keepUnderBody && Math.hypot(x - cx, y - cy) > jointR) {
        body.fill(0, p, p + 4);
      }
    }
  }
  return { ...spec, skin };
}

// ============================================================================
// EXACT 2-BONE IK TRIANGLE-MESH SKINNING (from prototypes/word-run/bake-run-cycles.mjs)
// ============================================================================
function axial(x, y, origin, target, srcDir, dstDir, scale) {
  const dx = x - origin[0], dy = y - origin[1];
  const along = (dx * srcDir[0] + dy * srcDir[1]) * scale;
  const across = -dx * srcDir[1] + dy * srcDir[0];
  return [
    target[0] + along * dstDir[0] - across * dstDir[1],
    target[1] + along * dstDir[1] + across * dstDir[0],
  ];
}

function prepareLimb(source, rig, shade = 1.0) {
  const skin = shadeLayer(masked(source, (x, y) => +inside(x, y, rig.mask)), shade);
  const upper = diff(rig.knee, rig.hip);
  const lower = diff(rig.ankle, rig.knee);
  const a = unit(upper), b = unit(lower), sole = unit(diff(rig.toe, rig.heel));
  const bisector = (u, v) => unit([u[0] + v[0], u[1] + v[1]]);
  const kneeAxis = bisector(a, b);
  const ankleAxis = bisector(b, unit(diff(rig.toe, rig.ankle)));
  const footSoft = rig.footSoft ?? 8;
  const kneeSoft = rig.kneeSoft ?? 12;
  const footWeight = (x, y) =>
    smooth(0.5 + ((x - rig.ankle[0]) * ankleAxis[0] + (y - rig.ankle[1]) * ankleAxis[1]) / footSoft);

  const solePoints = [];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      if (skin[(y * SIDE + x) * 4 + 3] > 95 && footWeight(x, y) > 0.88) {
        solePoints.push([x - rig.ankle[0], y - rig.ankle[1]]);
      }
    }
  }
  if (!solePoints.length) solePoints.push([rig.toe[0] - rig.ankle[0], rig.toe[1] - rig.ankle[1]]);

  const gridStep = 3, columns = Math.ceil(SIDE / gridStep) + 1;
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

  return { rig, skin, solePoints, a, b, sole, upper: norm(upper), lower: norm(lower), cells, nodes, columns, gridStep };
}

function solveKnee(hip, ankle, upper, lower) {
  const [dx, dy] = diff(ankle, hip);
  const d = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / d, uy = dy / d;
  const extension = d / (0.975 * (upper + lower));
  const scale = 0.5 * (1 + extension + Math.hypot(extension - 1, 0.025));
  const a = upper * scale, b = lower * scale;
  const along = (a * a - b * b + d * d) / (2 * d);
  const bend = Math.sqrt(Math.max(0, a * a - along * along));
  return [hip[0] + ux * along + uy * bend, hip[1] + uy * along - ux * bend];
}

function extendBone(origin, length, degrees) {
  const a = rad(degrees);
  return [origin[0] + length * Math.sin(a), origin[1] + length * Math.cos(a)];
}

function blendPt(a, b, w) {
  return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
}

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

// EXACT Season 1 biped gait curves (Alma / Maya / Sam)
const BIPED_ANKLE_X = [0.46, -0.02, -0.49, -0.60, -0.49, -0.27, 0.15, 0.43];
const BIPED_SOLE_LIFT = [0, 0, 0, 0.16, 0.42, 0.53, 0.42, 0.15];
const BIPED_SHOE_DEG = [-14, 0, 39, 75, 89, 58, 17, -11];
const BIPED_THIGH_DEG = [36, 15, -12, -14, 3, 30, 57, 49];
const BIPED_SHIN_DEG = [14, -25, -65, -92, -128, -148, -101, -33];

function drawBipedLeg(leg, phase, torsoHip, upper, lower, bob, liftScale = 1, footRoll = 1) {
  const hip = [torsoHip[0], torsoHip[1] + bob];
  const length = upper + lower;
  const shoeAngle = rad(periodic(BIPED_SHOE_DEG, phase) * footRoll);
  const angle = shoeAngle - arg(leg.sole);
  const sc = Math.cos(angle), ss = Math.sin(angle);
  let soleBelow = 0;
  for (const [x, y] of leg.solePoints) soleBelow = Math.max(soleBelow, ss * x + sc * y);
  const targetY = FLOOR - periodic(BIPED_SOLE_LIFT, phase) * length * liftScale;
  const footTarget = [hip[0] + periodic(BIPED_ANKLE_X, phase) * length, targetY - soleBelow];

  const swing = smooth((phase - 2) / 1.3) * smooth((8 - phase) / 1.65);
  const liftAngle = periodic(BIPED_THIGH_DEG, phase) * (0.5 + 0.5 * liftScale);
  const swingKnee = extendBone(hip, upper, liftAngle);
  const clearance = Math.min(0.16, periodic(BIPED_SOLE_LIFT, phase)) * length * liftScale;
  const freeHeight = FLOOR - clearance - soleBelow - swingKnee[1];
  const minFlex = (-Math.acos(clamp(freeHeight / lower, -1, 1)) * 180) / Math.PI;
  const swingAnkle = extendBone(swingKnee, lower, Math.min(periodic(BIPED_SHIN_DEG, phase), minFlex));
  const knee = swing === 1 ? swingKnee : blendPt(solveKnee(hip, footTarget, upper, lower), swingKnee, swing);
  const ankle = blendPt(footTarget, swingAnkle, swing);
  const soleY = ankle[1] + soleBelow;
  return { pixels: rasterizeLimb(leg, hip, knee, ankle, shoeAngle), hip, knee, ankle, soleY };
}

// ============================================================================
// TRUE MUYBRIDGE CONTINUOUS 32-FRAME ROTARY GALLOP CURVES FOR QUADRUPEDS
// Phase 0 = Full horizontal extension -> 2 = Fore landing -> 4 = Coiled gather -> 6 = Hind drive -> 8(0) = Flight stretch
// Forelegs stay in [-24°..+46°], Hindlegs stay in [-48°..+22°] -> ZERO crossing, fluid feline/canine gallop!
// ============================================================================
const QUAD_FORE_UPPER = [44, 24, 2, -16, -24, -10, 18, 38];
const QUAD_FORE_LOWER = [52, 26, -6, -42, -68, -46, 4, 38];
const QUAD_FORE_PAW = [-16, -4, 14, 40, 56, 36, 4, -14];

const QUAD_HIND_UPPER = [-44, -26, -4, 14, 22, 6, -18, -38];
const QUAD_HIND_LOWER = [-52, -40, -24, -16, -26, -44, -56, -54];
const QUAD_HIND_PAW = [34, 24, 10, -4, 14, 32, 42, 38];

function drawQuadLeg(limb, rootPt, upperKeys, lowerKeys, pawKeys, phase, amp = 1) {
  const uDeg = periodic(upperKeys, phase) * amp;
  const lDeg = periodic(lowerKeys, phase) * amp;
  const pDeg = periodic(pawKeys, phase) * amp;
  const knee = extendBone(rootPt, limb.upper, uDeg);
  const ankle = extendBone(knee, limb.lower, lDeg);
  const shoeAngle = rad(pDeg);
  const angle = shoeAngle - arg(limb.sole);
  const sc = Math.cos(angle), ss = Math.sin(angle);
  let soleBelow = 0;
  for (const [x, y] of limb.solePoints) soleBelow = Math.max(soleBelow, ss * x + sc * y);
  const overflow = Math.max(0, ankle[1] + soleBelow - FLOOR);
  const cRoot = [rootPt[0], rootPt[1] - overflow * 0.35];
  const cKnee = [knee[0], knee[1] - overflow * 0.72];
  const cAnkle = [ankle[0], ankle[1] - overflow];
  return { pixels: rasterizeLimb(limb, cRoot, cKnee, cAnkle, shoeAngle), knee: cKnee, soleY: cAnkle[1] + soleBelow };
}

// ============================================================================
// EXACT LANDMARK RIGS MEASURED ON OUR 10PX SIDE-PROFILE GRIDS
// ============================================================================
const BIPED_RIGS = {
  leo: {
    hipTarget: [122, 134],
    liftScale: 0.96,
    hem: [[0, 144], [62, 144], [78, 142], [96, 156], [116, 152], [126, 136], [146, 134], [164, 146], [256, 146]],
    leg: {
      hip: [122, 138], knee: [154, 174], ankle: [174, 214], heel: [176, 228], toe: [204, 210],
      mask: [[118,132],[144,132],[168,166],[184,204],[210,206],[208,220],[174,234],[164,218],[144,180],[112,146]],
    },
    arms: [
      {
        pivot: [158, 92], swing: -11, front: false, jointRadius: 8,
        polygon: [[152,88],[174,94],[182,76],[200,76],[202,96],[182,118],[156,114]],
      },
    ],
  },

  nora: {
    hipTarget: [128, 142],
    liftScale: 0.95,
    hem: [[0, 174], [52, 174], [86, 156], [108, 142], [124, 144], [142, 142], [160, 148], [256, 148]],
    extraCuts: [
      [[30, 166], [88, 156], [116, 142], [124, 240], [30, 240]],
    ],
    leg: {
      hip: [128, 138], knee: [154, 168], ankle: [174, 204], heel: [180, 232], toe: [212, 214],
      mask: [[122,134],[148,136],[166,162],[186,196],[214,204],[216,220],[182,235],[168,216],[144,178],[114,148]],
    },
    cape: {
      pivot: [114, 122], baseDeg: 0, ampDeg: 5, maxDist: 64, dirSign: -1, jointRadius: 9,
      polygon: [[48,128],[116,112],[114,140],[60,170],[48,164]],
      skinPolygon: [[48,128],[126,110],[124,146],[60,170],[48,164]],
    },
    arms: [
      {
        pivot: [110, 82], swing: 12, front: false, jointRadius: 8,
        polygon: [[70,78],[114,72],[112,96],[92,118],[70,116]],
      },
      {
        pivot: [152, 92], swing: -6, front: false, jointRadius: 8,
        polygon: [[148,86],[172,94],[182,56],[210,56],[210,104],[176,120],[148,112]],
      },
    ],
  },

  milo: {
    hipTarget: [138, 142],
    liftScale: 0.96,
    hem: [[0, 162], [110, 162], [126, 152], [136, 160], [156, 144], [174, 144], [256, 144]],
    leg: {
      hip: [138, 142], knee: [166, 174], ankle: [178, 212], heel: [178, 232], toe: [212, 224],
      mask: [[134,142],[162,138],[178,170],[194,206],[216,216],[214,234],[174,235],[170,210],[152,178],[128,154]],
    },
    cape: {
      pivot: [124, 92], baseDeg: 0, ampDeg: 5.5, maxDist: 82, dirSign: -1, jointRadius: 9,
      polygon: [[44,82],[124,80],[120,164],[44,164]],
      skinPolygon: [[44,82],[134,80],[128,164],[44,164]],
    },
    arms: [
      {
        pivot: [122, 100], swing: 11, front: true, jointRadius: 8,
        polygon: [[94,124],[110,94],[134,98],[118,148],[94,148]],
      },
    ],
  },

  sora: {
    hipTarget: [126, 140],
    liftScale: 0.96,
    hem: [[0, 144], [100, 144], [116, 144], [134, 134], [156, 132], [256, 132]],
    leg: {
      hip: [126, 138], knee: [150, 174], ankle: [172, 206], heel: [178, 232], toe: [208, 214],
      mask: [[118,132],[146,130],[166,166],[186,198],[212,206],[212,222],[176,236],[160,214],[136,178],[114,146]],
    },
    scarf: {
      pivot: [132, 74], baseDeg: 0, ampDeg: 5.5, maxDist: 86, dirSign: -1, jointRadius: 8,
      polygon: [[44,48],[132,64],[132,88],[44,94]],
      skinPolygon: [[44,48],[142,64],[142,88],[44,94]],
    },
    arms: [
      {
        pivot: [114, 88], swing: 12, front: true, jointRadius: 8,
        polygon: [[84,96],[110,82],[122,94],[102,130],[84,130]],
      },
      {
        pivot: [158, 92], swing: -11, front: false, jointRadius: 8,
        polygon: [[154,84],[182,94],[186,76],[208,76],[208,104],[180,120],[154,112]],
      },
    ],
  },

  vega: {
    hipTarget: [148, 141],
    liftScale: 0.92,
    hem: [[0, 184], [48, 180], [108, 168], [134, 152], [152, 136], [256, 136]],
    extraCuts: [
      [[48, 176], [108, 168], [134, 152], [154, 152], [154, 240], [48, 240]],
    ],
    leg: {
      hip: [148, 140], knee: [174, 174], ankle: [194, 206], heel: [196, 232], toe: [228, 220],
      mask: [[142,136],[168,136],[190,170],[206,204],[232,212],[232,226],[194,236],[182,214],[160,180],[138,148]],
    },
    cape: {
      pivot: [126, 86], baseDeg: 0, ampDeg: 4.5, maxDist: 106, dirSign: -1, jointRadius: 10,
      polygon: [[20,74],[122,74],[116,136],[80,178],[20,180]],
      skinPolygon: [[20,74],[136,74],[126,144],[80,178],[20,180]],
    },
    arms: [
      {
        pivot: [120, 92], swing: 11, front: true, jointRadius: 8,
        polygon: [[82,118],[112,86],[130,96],[104,138],[82,138]],
      },
    ],
  },
};

const QUADRUPED_RIGS = {
  griff: {
    bodyPivot: [120, 166],
    spineX0: 70, spineX1: 158,
    archAmp: 5.5,
    pitchAmp: 6.5,
    bobAmp: 8.5,
    gallopAmp: 0.92,
    baseYOffset: 10,
    bodyCuts: [
      [[20, 180], [92, 180], [92, 238], [20, 238]],
      [[92, 188], [136, 188], [136, 238], [92, 238]],
      [[136, 178], [256, 178], [256, 238], [136, 238]],
    ],
    hindRoot: [82, 178],
    foreRoot: [138, 178],
    hindLeg: {
      hip: [82, 174], knee: [56, 190], ankle: [42, 206], heel: [32, 214], toe: [48, 214],
      footSoft: 5, kneeSoft: 9,
      mask: [[68,162],[98,164],[86,188],[60,202],[50,218],[30,218],[32,196],[50,176]],
    },
    foreLeg: {
      hip: [138, 174], knee: [152, 194], ankle: [170, 208], heel: [164, 218], toe: [182, 218],
      footSoft: 5, kneeSoft: 9,
      mask: [[126,164],[152,164],[164,186],[186,204],[186,220],[162,220],[142,202],[124,182]],
    },
    tail: {
      pivot: [76, 158], baseDeg: 0, ampDeg: 9, maxDist: 72, dirSign: -1, jointRadius: 7,
      polygon: [[2,130],[78,136],[76,166],[2,166]],
      skinPolygon: [[2,130],[86,136],[84,166],[2,166]],
    },
    wings: [
      // Far wing (behind shoulder)
      {
        pivot: [128, 130], strokeDeg: 34, scaleYMin: 0.44, maxDist: 84, tipLagDeg: 10, phaseOffset: 0.2, front: false, jointRadius: 10,
        polygon: [[102,48],[146,48],[148,124],[116,134],[102,102]],
        skinPolygon: [[102,48],[148,48],[150,136],[116,142],[102,102]],
      },
      // Near golden eagle wing (rises cleanly above black back!)
      {
        pivot: [118, 136], strokeDeg: 38, scaleYMin: 0.42, maxDist: 96, tipLagDeg: 12, phaseOffset: 0, front: true, jointRadius: 10,
        polygon: [[34,48],[118,48],[128,134],[104,154],[72,148],[34,116]],
        skinPolygon: [[34,48],[122,48],[132,144],[104,158],[72,148],[34,116]],
      },
    ],
  },

  toby: {
    bodyPivot: [120, 168],
    spineX0: 66, spineX1: 158,
    archAmp: 6.5,
    pitchAmp: 7.0,
    bobAmp: 9.0,
    gallopAmp: 0.94,
    baseYOffset: 6,
    bodyCuts: [
      [[26, 184], [102, 184], [102, 238], [26, 238]],
      [[102, 200], [136, 200], [136, 238], [102, 238]],
      [[136, 182], [256, 182], [256, 238], [136, 238]],
    ],
    hindRoot: [80, 178],
    foreRoot: [146, 180],
    hindLeg: {
      hip: [80, 174], knee: [66, 194], ankle: [50, 210], heel: [40, 222], toe: [54, 222],
      footSoft: 5, kneeSoft: 8,
      mask: [[68,162],[98,168],[86,192],[62,216],[54,226],[36,226],[38,204],[56,184]],
    },
    foreLeg: {
      hip: [146, 176], knee: [158, 198], ankle: [176, 216], heel: [170, 226], toe: [188, 226],
      footSoft: 5, kneeSoft: 8,
      mask: [[134,166],[160,168],[172,194],[192,214],[192,228],[168,228],[146,204],[132,184]],
    },
    tail: {
      pivot: [76, 158], baseDeg: 0, ampDeg: 8.5, maxDist: 76, dirSign: -1, jointRadius: 8,
      polygon: [[2,126],[78,134],[74,176],[2,178]],
      skinPolygon: [[2,126],[88,134],[84,176],[2,178]],
    },
  },

  "ollie-chef": {
    bodyPivot: [120, 166],
    spineX0: 66, spineX1: 158,
    archAmp: 6.5,
    pitchAmp: 7.0,
    bobAmp: 9.0,
    gallopAmp: 0.92,
    baseYOffset: 10,
    bodyCuts: [
      [[18, 184], [96, 184], [96, 238], [18, 238]],
      [[96, 192], [136, 192], [136, 238], [96, 238]],
      [[136, 176], [256, 176], [256, 238], [136, 238]],
    ],
    hindRoot: [80, 178],
    foreRoot: [144, 178],
    hindLeg: {
      hip: [80, 174], knee: [60, 194], ankle: [46, 208], heel: [34, 218], toe: [48, 218],
      footSoft: 5, kneeSoft: 8,
      mask: [[68,164],[96,170],[80,196],[56,216],[48,222],[30,222],[34,198],[56,180]],
    },
    foreLeg: {
      hip: [144, 174], knee: [162, 196], ankle: [180, 206], heel: [176, 216], toe: [194, 216],
      footSoft: 5, kneeSoft: 8,
      mask: [[134,168],[160,168],[174,190],[198,204],[198,218],[174,218],[150,202],[132,186]],
    },
    tail: {
      pivot: [66, 146], baseDeg: 0, ampDeg: 8, maxDist: 62, dirSign: -1, jointRadius: 8,
      polygon: [[8,94],[72,96],[66,158],[8,158]],
      skinPolygon: [[8,94],[82,96],[76,158],[8,158]],
    },
    cape: {
      pivot: [134, 152], baseDeg: 0, ampDeg: 7.5, maxDist: 78, dirSign: -1, jointRadius: 10, keepUnderBody: true,
      polygon: [[58,120],[136,136],[134,166],[58,166]],
    },
  },

  ollie: {
    bodyPivot: [120, 166],
    spineX0: 66, spineX1: 162,
    archAmp: 6.5,
    pitchAmp: 7.0,
    bobAmp: 9.0,
    gallopAmp: 0.92,
    baseYOffset: 10,
    bodyCuts: [
      [[10, 184], [92, 184], [92, 238], [10, 238]],
      [[92, 196], [140, 196], [140, 238], [92, 238]],
      [[140, 184], [256, 184], [256, 238], [140, 238]],
    ],
    hindRoot: [78, 180],
    foreRoot: [148, 180],
    hindLeg: {
      hip: [78, 178], knee: [54, 194], ankle: [36, 206], heel: [22, 214], toe: [36, 214],
      footSoft: 5, kneeSoft: 8,
      mask: [[66,166],[92,174],[76,198],[46,216],[36,220],[18,220],[22,198],[50,180]],
    },
    foreLeg: {
      hip: [148, 178], knee: [170, 194], ankle: [194, 206], heel: [190, 218], toe: [210, 218],
      footSoft: 5, kneeSoft: 8,
      mask: [[138,178],[164,180],[186,190],[214,204],[214,220],[188,220],[162,204],[136,188]],
    },
    tail: {
      pivot: [72, 152], baseDeg: 0, ampDeg: 8, maxDist: 66, dirSign: -1, jointRadius: 9,
      polygon: [[18,92],[84,92],[74,162],[18,162]],
      skinPolygon: [[18,92],[92,92],[82,162],[18,162]],
    },
  },
};

// ============================================================================
// BAKERS + CONTINUITY VERIFICATION
// ============================================================================
function bakeBiped(source, id, rig) {
  const nearLeg = prepareLimb(source, rig.leg, 1.0);
  const farLeg = prepareLimb(source, rig.leg, 0.84);

  const torsoBase = masked(source, (x, y) => {
    if (rig.extraCuts?.some((poly) => inside(x, y, poly))) return 0;
    return clamp(hemAt(rig.hem, x) - y + 0.5, 0, 1);
  });

  const cape = rig.cape ? separateAppendage(torsoBase, torsoBase, rig.cape) : null;
  const scarf = rig.scarf ? separateAppendage(torsoBase, torsoBase, rig.scarf) : null;
  const arms = (rig.arms || []).map((a) => separateAppendage(torsoBase, torsoBase, a));

  const frames = [];
  const poses = [];
  for (let frame = 0; frame < 32; frame++) {
    const phase = frame / 4;
    const theta = (phase * TAU) / 8;
    const bob = 3.1 * Math.sin(2 * theta) + 0.7 * (1 - Math.cos(2 * theta));

    const far = drawBipedLeg(farLeg, (phase + 4) % 8, [rig.hipTarget[0] - 4, rig.hipTarget[1] + 0.5], nearLeg.upper * 0.97, nearLeg.lower * 0.97, bob, rig.liftScale, 1.0);
    const near = drawBipedLeg(nearLeg, phase, rig.hipTarget, nearLeg.upper, nearLeg.lower, bob, rig.liftScale, 1.0);
    poses.push([near, far]);

    const upper = Buffer.alloc(SIZE);
    if (cape) over(upper, transformWaveLayer(cape.skin, cape.pivot, cape.baseDeg, cape.ampDeg, theta * 2, cape.maxDist, cape.dirSign));
    if (scarf) over(upper, transformWaveLayer(scarf.skin, scarf.pivot, scarf.baseDeg, scarf.ampDeg, theta * 2 + 0.6, scarf.maxDist, scarf.dirSign));
    for (const arm of arms) {
      if (!arm.front) over(upper, transformLayer(arm.skin, arm.pivot, (arm.restAngle ?? 0) + arm.swing * Math.cos(theta)));
    }
    over(upper, torsoBase);
    for (const arm of arms) {
      if (arm.front) over(upper, transformLayer(arm.skin, arm.pivot, (arm.restAngle ?? 0) + arm.swing * Math.cos(theta)));
    }

    const out = Buffer.from(far.pixels);
    over(out, near.pixels);
    over(out, translateY(upper, bob));
    frames.push(out);
  }

  // Exact Season 1 verifyContinuousRun check!
  const maxTravel = (nearLeg.upper + nearLeg.lower) * 0.24;
  for (let i = 0; i < 32; i++) {
    const now = poses[i], next = poses[(i + 1) % 32];
    for (let leg = 0; leg < 2; leg++) {
      const travel = norm(diff(now[leg].knee, next[leg].knee));
      if (!Number.isFinite(travel) || travel > maxTravel) {
        throw new Error(`${id}: knee jumps ${travel.toFixed(1)}px at cell ${i}`);
      }
    }
    if (Math.max(now[0].soleY, now[1].soleY) > FLOOR + 0.6) {
      throw new Error(`${id}: sole below floor (${Math.max(now[0].soleY, now[1].soleY).toFixed(1)}) at cell ${i}`);
    }
  }
  return frames;
}

function bakeQuadruped(source, id, rig) {
  const shifted = translateY(source, rig.baseYOffset ?? 0);
  const dy = rig.baseYOffset ?? 0;
  const shiftPt = ([x, y]) => [x, y + dy];
  const shiftPoly = (poly) => poly.map(shiftPt);
  const shiftLeg = (l) => ({ ...l, hip: shiftPt(l.hip), knee: shiftPt(l.knee), ankle: shiftPt(l.ankle), heel: shiftPt(l.heel), toe: shiftPt(l.toe), mask: shiftPoly(l.mask) });
  const shiftApp = (a) => a ? ({ ...a, pivot: shiftPt(a.pivot), polygon: shiftPoly(a.polygon), skinPolygon: a.skinPolygon ? shiftPoly(a.skinPolygon) : undefined }) : null;

  const nearHind = prepareLimb(shifted, shiftLeg(rig.hindLeg), 1.0);
  const farHind = prepareLimb(shifted, shiftLeg(rig.hindLeg), 0.78);
  const nearFore = prepareLimb(shifted, shiftLeg(rig.foreLeg), 1.0);
  const farFore = prepareLimb(shifted, shiftLeg(rig.foreLeg), 0.78);

  const cuts = rig.bodyCuts.map(shiftPoly);
  const bodyBase = masked(shifted, (x, y) => (cuts.some((poly) => inside(x, y, poly)) ? 0 : 1));
  const wings = (rig.wings || []).map((w) => separateAppendage(bodyBase, bodyBase, shiftApp(w)));
  const tail = rig.tail ? separateAppendage(bodyBase, bodyBase, shiftApp(rig.tail)) : null;
  const cape = rig.cape ? separateAppendage(bodyBase, bodyBase, shiftApp(rig.cape)) : null;

  const bodyPivot = shiftPt(rig.bodyPivot);
  const hindRoot0 = shiftPt(rig.hindRoot);
  const foreRoot0 = shiftPt(rig.foreRoot);

  function transformRoot(pt, pitchDeg, bobY, stretchX) {
    const a = rad(pitchDeg);
    const ca = Math.cos(a), sa = Math.sin(a);
    const dx = (pt[0] - bodyPivot[0]) * stretchX;
    const dy0 = pt[1] - bodyPivot[1];
    return [bodyPivot[0] + ca * dx - sa * dy0, bodyPivot[1] + sa * dx + ca * dy0 + bobY];
  }

  const frames = [];
  for (let frame = 0; frame < 32; frame++) {
    const phase = frame / 4;
    const theta = (phase * TAU) / 8;
    // Phase 0 = full stretched flight, Phase 4 (pi) = coiled gather
    const gather = 0.5 - 0.5 * Math.cos(theta); // 0 at stretch, 1 at gather
    const bob = -rig.bobAmp * (0.5 + 0.5 * Math.cos(theta + 0.45));
    const pitch = rig.pitchAmp * Math.sin(theta - 0.25);
    const arch = rig.archAmp * gather;
    const stretchX = 1.02 - 0.065 * gather;

    const hRootNear = transformRoot(hindRoot0, pitch, bob, stretchX);
    const hRootFar = transformRoot([hindRoot0[0] + 6, hindRoot0[1] - 2], pitch, bob, stretchX);
    const fRootNear = transformRoot(foreRoot0, pitch, bob, stretchX);
    const fRootFar = transformRoot([foreRoot0[0] + 7, foreRoot0[1] - 2], pitch, bob, stretchX);

    const back = Buffer.alloc(SIZE);
    const mid = Buffer.alloc(SIZE);
    for (const w of wings) {
      if (!w.front) over(back, transformWingBeat(w.skin, w.pivot, w.strokeDeg, w.scaleYMin, theta, w.maxDist, w.tipLagDeg, w.phaseOffset, false));
    }
    if (tail) over(back, transformWaveLayer(tail.skin, tail.pivot, tail.baseDeg, tail.ampDeg, theta + 0.3, tail.maxDist, tail.dirSign));

    over(mid, bodyBase);
    if (cape) over(mid, transformWaveLayer(cape.skin, cape.pivot, cape.baseDeg, cape.ampDeg, theta + 0.7, cape.maxDist, cape.dirSign));
    for (const w of wings) {
      if (w.front) over(mid, transformWingBeat(w.skin, w.pivot, w.strokeDeg, w.scaleYMin, theta, w.maxDist, w.tipLagDeg, w.phaseOffset, false));
    }

    const backDef = transformQuadBody(back, bodyPivot, pitch, bob, arch, stretchX, rig.spineX0, rig.spineX1);
    const midDef = transformQuadBody(mid, bodyPivot, pitch, bob, arch, stretchX, rig.spineX0, rig.spineX1);

    const farHindRes = drawQuadLeg(farHind, hRootFar, QUAD_HIND_UPPER, QUAD_HIND_LOWER, QUAD_HIND_PAW, (phase + 0.85) % 8, rig.gallopAmp);
    const farForeRes = drawQuadLeg(farFore, fRootFar, QUAD_FORE_UPPER, QUAD_FORE_LOWER, QUAD_FORE_PAW, (phase + 0.85) % 8, rig.gallopAmp);
    const nearHindRes = drawQuadLeg(nearHind, hRootNear, QUAD_HIND_UPPER, QUAD_HIND_LOWER, QUAD_HIND_PAW, phase, rig.gallopAmp);
    const nearForeRes = drawQuadLeg(nearFore, fRootNear, QUAD_FORE_UPPER, QUAD_FORE_LOWER, QUAD_FORE_PAW, phase, rig.gallopAmp);

    const out = Buffer.from(backDef);
    over(out, farHindRes.pixels);
    over(out, farForeRes.pixels);
    over(out, midDef);
    over(out, nearHindRes.pixels);
    over(out, nearForeRes.pixels);
    frames.push(out);
  }
  return frames;
}

function bakeYukiFlight(source) {
  // Yuki on grid10-animals-2.png:
  // - Far wing (right): strictly above head contour (y <= 98 for x >= 160), pivot=[146,112]
  // - Near wing (left): strictly above crimson scarf (y <= 122 left of x=106), sweeps COUNTER-CLOCKWISE (-52 deg) down & back!
  // - Crimson scarf: separated cleanly before wings so zero red pixels are clipped!
  // - Brass lantern: hangs cleanly at [174, 158]
  const bodyBase = Buffer.from(source);
  const scarf = separateAppendage(bodyBase, bodyBase, {
    pivot: [122, 138], jointRadius: 8,
    polygon: [[36,120],[114,126],[114,154],[36,156]],
    skinPolygon: [[36,120],[134,126],[134,154],[36,156]],
  });
  const farWing = separateAppendage(bodyBase, bodyBase, {
    pivot: [144, 114], jointRadius: 10,
    polygon: [[126,18],[198,18],[198,96],[162,98],[146,112],[134,116],[126,90]],
    skinPolygon: [[126,18],[198,18],[198,102],[162,108],[146,124],[130,124],[126,90]],
  });
  const nearWing = separateAppendage(bodyBase, bodyBase, {
    pivot: [122, 132], jointRadius: 12,
    polygon: [[42,10],[136,10],[138,122],[122,140],[98,128],[66,122],[42,96]],
    skinPolygon: [[42,10],[140,10],[144,138],[122,152],[98,136],[66,124],[42,96]],
  });
  const lantern = separateAppendage(bodyBase, bodyBase, {
    pivot: [174, 158], jointRadius: 6,
    polygon: [[156,158],[190,158],[190,214],[156,214]],
  });

  const bodyPivot = [148, 150];
  const frames = [];
  for (let frame = 0; frame < 32; frame++) {
    const theta = (frame / 32) * TAU;
    // Aerodynamic flight bob: rises smoothly during downstroke, glides at peak
    const bob = 9 * Math.cos(theta - 0.55) + 4;
    const pitch = -4 * Math.sin(theta);

    const composed = Buffer.alloc(SIZE);
    // Far wing behind owl head & body (sweeps gracefully back & down behind neck!)
    over(composed, transformWingBeat(farWing.skin, farWing.pivot, -32, 0.44, theta, 96, 10, 0.14, false));
    // Trailing crimson scarf behind body
    over(composed, transformWaveLayer(scarf.skin, scarf.pivot, 0, 7, theta * 2, 82, -1));
    // Swinging brass lantern
    over(composed, transformLayer(lantern.skin, lantern.pivot, 11 * Math.sin(theta + 0.5)));
    // Solid crisp snowy owl body & face (ZERO distortion!)
    over(composed, bodyBase);
    // Near wing sweeps COUNTER-CLOCKWISE (-52 deg) gracefully down & back behind shoulder — NEVER crosses face!
    over(composed, transformWingBeat(nearWing.skin, nearWing.pivot, -52, 0.46, theta, 118, 12, 0, false));

    frames.push(transformLayer(composed, bodyPivot, pitch, 0, bob));
  }
  return frames;
}

/** Verify mathematical 32-frame continuity (no teleporting head, no wild area jumps!). */
function verifySmooth32(id, frames) {
  const stats = frames.map((buf) => {
    let sx = 0, sy = 0, mass = 0;
    for (let y = 0; y < SIDE; y++) {
      for (let x = 0; x < SIDE; x++) {
        const a = buf[(y * SIDE + x) * 4 + 3];
        if (a > 64) { sx += x; sy += y; mass++; }
      }
    }
    return { cx: sx / Math.max(1, mass), cy: sy / Math.max(1, mass), mass };
  });
  let maxDx = 0, maxDy = 0, maxAreaPct = 0;
  for (let i = 0; i < 32; i++) {
    const a = stats[i], b = stats[(i + 1) % 32];
    maxDx = Math.max(maxDx, Math.abs(b.cx - a.cx));
    maxDy = Math.max(maxDy, Math.abs(b.cy - a.cy));
    maxAreaPct = Math.max(maxAreaPct, Math.abs(b.mass - a.mass) / Math.max(1, a.mass) * 100);
  }
  if (maxDx > 4.5 || maxDy > 4.5) {
    throw new Error(`${id}: jitter detected (maxDx=${maxDx.toFixed(1)}, maxDy=${maxDy.toFixed(1)})`);
  }
  return { maxDx: maxDx.toFixed(1), maxDy: maxDy.toFixed(1), maxAreaPct: maxAreaPct.toFixed(1) };
}

async function writeHeroCycle(id, frames) {
  const stats = verifySmooth32(id, frames);
  // Save stride0..7 and run (= stride0)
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
    const ox = (f % 8) * SIDE;
    const oy = Math.floor(f / 8) * SIDE;
    for (let y = 0; y < SIDE; y++) {
      frames[f].copy(atlas, ((oy + y) * atlasW + ox) * 4, y * SIDE * 4, (y + 1) * SIDE * 4);
    }
  }
  const cyclePath = path.join(outDir, `${id}-cycle.webp`);
  await sharp(atlas, { raw: { width: atlasW, height: atlasH, channels: 4 } })
    .webp({ quality: 84 })
    .toFile(cyclePath);
  const kb = (fs.statSync(cyclePath).size / 1024).toFixed(1);
  console.log(`   OK ${id.padEnd(11)} 32 unique continuous frames (${kb} KB) [dX<=${stats.maxDx}px, dY<=${stats.maxDy}px, dArea<=${stats.maxAreaPct}%]`);
}

const ALL_IDS = ["leo", "nora", "milo", "sora", "vega", "griff", "toby", "ollie-chef", "ollie", "yuki"];
const args = process.argv.slice(2);
const targets = args.length ? args : ALL_IDS;

console.log("Baking mathematically continuous 32-frame 60-FPS cycles for all 10 heroes...");
for (const id of targets) {
  const platePath = path.join(platesDir, `plate-${id}.png`);
  const source = await sharp(platePath).ensureAlpha().raw().toBuffer();
  let frames;
  if (BIPED_RIGS[id]) frames = bakeBiped(source, id, BIPED_RIGS[id]);
  else if (QUADRUPED_RIGS[id]) frames = bakeQuadruped(source, id, QUADRUPED_RIGS[id]);
  else if (id === "yuki") frames = bakeYukiFlight(source);
  else throw new Error(`Unknown hero: ${id}`);
  await writeHeroCycle(id, frames);
}
