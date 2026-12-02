/**
 * 60 FPS Canvas 2D "English Quest Comic-Ink & Arcane Powers" Renderer V4 for Soundcaster.
 *
 * Zero Beat Saber clone tropes (no lightsabers, no laser bar, no synth cubes):
 *   - Travels across 5 official English Quest comic-book Worlds (Archives, Studio, Rooftops, Observatory, Citadel)
 *   - Renders official Season 2 Magical Wings & Auras behind your Hero (flapping/rotating at 60 FPS!)
 *   - Astral Ink Bridge & Runic Invocation Circle ("Le Cercle d'Incantation")
 *   - Comic-Ink Runic Medallions / Grimoire Seals shattered by Superhero Ink-Power Bolts!
 */

import { getEqBands, isMuted } from "./audio.mjs";
import {
  CHARACTER_ORNAMENT_ANCHORS,
  DEFAULT_HERO_ID,
  HEROES_BY_ID,
  SHOP_ORNAMENTS_BY_ID,
} from "./characters.mjs";
import { getActiveWave, getStageForPalier, PERFECT_WINDOW_SEC } from "./engine.mjs";
import { TRACKS_BY_ID } from "./phonology-bank.mjs";

const INK = "#0b1020";
const SHARED_IMAGES = new Map();
const MAX_SURFACE_PIXELS = 16_000_000;
const MAX_SURFACE_EDGE = 8192;

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawStarCrest(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function computeOpaqueBounds(img) {
  try {
    const maxDim = 128;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d", { willReadFrequently: true });
    octx.drawImage(img, 0, 0, w, h);
    const data = octx.getImageData(0, 0, w, h).data;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    let found = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }
    if (!found) return null;
    return {
      sx: Math.max(0, Math.floor(minX / scale)),
      sy: Math.max(0, Math.floor(minY / scale)),
      sw: Math.min(img.naturalWidth, Math.ceil((maxX - minX + 1) / scale)),
      sh: Math.min(img.naturalHeight, Math.ceil((maxY - minY + 1) / scale)),
    };
  } catch {
    return null;
  }
}

export function createBeatRenderer(canvas, scenery, artMap) {
  const ctx = canvas.getContext("2d");
  const sceneryCtx = scenery.getContext("2d", { alpha: false });
  const reduceMotion = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  let smoothHeroOffset = 0;
  let cssWidth = 0, cssHeight = 0;
  let logicalW = 0, logicalH = 0;
  let screenDensity = 0;
  let paintedStage = null, paintedTheme = null, paintedImage = null;

  function resize(width, height) {
    const density = window.devicePixelRatio || 1;
    if (width <= 0 || height <= 0 || (width === cssWidth && height === cssHeight && density === screenDensity)) return;
    cssWidth = width;
    cssHeight = height;
    screenDensity = density;
    // Keep the framing and touch lanes in game coordinates. Rasterize that drawing
    // at the actual display resolution, including fractional desktop scaling.
    const layoutScale = Math.max(360 / width, 295 / height, Math.min(1, 1100 / width));
    logicalW = Math.round(width * layoutScale);
    logicalH = Math.round(height * layoutScale);
    const pixelScale = Math.min(density, Math.sqrt(MAX_SURFACE_PIXELS / (width * height)), MAX_SURFACE_EDGE / Math.max(width, height));
    const pixelWidth = Math.max(1, Math.round(width * pixelScale));
    const pixelHeight = Math.max(1, Math.round(height * pixelScale));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(pixelWidth / logicalW, 0, 0, pixelHeight / logicalH, 0, 0);
    ctx.imageSmoothingQuality = "high";
    paintedStage = null;
  }

  const rect = canvas.getBoundingClientRect();
  resize(rect.width, rect.height);

  function getImg(key) {
    if (!key) return null;
    if (SHARED_IMAGES.has(key)) return SHARED_IMAGES.get(key);
    const src = artMap?.[key];
    if (!src) {
      SHARED_IMAGES.set(key, null);
      return null;
    }
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    const entry = {
      img,
      ready: false,
      failed: false,
      crop: null,
      loaded: img.decode().then(
        () => {
          entry.ready = true;
          if (key.startsWith("sil-")) {
            entry.crop = computeOpaqueBounds(img);
          }
        },
        () => { entry.failed = true; }
      ),
    };
    SHARED_IMAGES.set(key, entry);
    return entry;
  }

  function preload(heroId, equippedOrnamentId = null) {
    const orn = equippedOrnamentId ? SHOP_ORNAMENTS_BY_ID[equippedOrnamentId] : null;
    return Promise.all([
      getImg("world-archives")?.loaded,
      orn ? getImg(orn.artKey)?.loaded : null,
      getImg(`sil-${heroId}`)?.loaded,
    ]);
  }

  function getMetrics(w, h) {
    const compact = w < 520;
    const vx = w * 0.5;
    const vy = compact ? h * 0.28 : h * 0.25;
    const circleY = compact ? h * 0.74 : h * 0.76;
    const floorBottomY = compact ? h * 0.89 : h * 0.92;
    const farHalfW = compact ? w * 0.14 : w * 0.11;
    const nearHalfW = compact ? w * 0.46 : w * 0.43;
    return { w, h, compact, vx, vy, circleY, floorBottomY, farHalfW, nearHalfW };
  }

  function project(m, laneIdx, lanes, z) {
    const clampedZ = Math.max(-0.22, Math.min(1.06, z));
    const minScale = 1 / 3.5;
    const rawScale = 1 / (1 + clampedZ * 2.5);
    const t = (rawScale - minScale) / (1 - minScale);
    const y = m.vy + (m.circleY - m.vy) * t;
    const halfW = m.farHalfW + (m.nearHalfW - m.farHalfW) * t;
    const scale = 0.28 + 0.72 * t;
    const laneNorm = laneIdx - (lanes - 1) / 2;
    const span = (halfW * 1.84) / Math.max(1.8, lanes);
    const x = m.vx + laneNorm * span;
    return { x, y, halfW, scale, t, span };
  }

  function paintScenery(m, stage, theme) {
    const entry = getImg(stage.worldKey);
    const img = entry?.ready ? entry.img : null;
    if (!img && paintedImage && entry && !entry.failed) return;
    if (paintedStage === stage && paintedTheme === theme && paintedImage === img) return;
    paintedStage = stage;
    paintedTheme = theme;
    paintedImage = img;

    // Scenery contains a single raster illustration. Keep its full detail once
    // and reserve the native-resolution animated surface for text, heroes and seals.
    const imageScale = img ? Math.max(m.w / img.naturalWidth, (m.vy + 135) / img.naturalHeight) : 1;
    const density = Math.min(canvas.width / m.w, canvas.height / m.h, 1 / imageScale);
    const w = Math.max(1, Math.round(m.w * density));
    const h = Math.max(1, Math.round(m.h * density));
    if (scenery.width !== w) scenery.width = w;
    if (scenery.height !== h) scenery.height = h;
    sceneryCtx.setTransform(w / m.w, 0, 0, h / m.h, 0, 0);
    sceneryCtx.imageSmoothingQuality = "high";
    const dark = theme === "dark";
    const bgGrad = sceneryCtx.createLinearGradient(0, 0, 0, m.h);
    bgGrad.addColorStop(0, dark ? "#070c1c" : "#16223d");
    bgGrad.addColorStop(0.45, stage.bgTint);
    bgGrad.addColorStop(1, "#070b18");
    sceneryCtx.fillStyle = bgGrad;
    sceneryCtx.fillRect(0, 0, m.w, m.h);
    if (!img) return;

    const dw = img.naturalWidth * imageScale, dh = img.naturalHeight * imageScale;
    sceneryCtx.save();
    sceneryCtx.globalAlpha = dark ? 0.70 : 0.80;
    sceneryCtx.drawImage(img, (m.w - dw) / 2, -12, dw, dh);
    sceneryCtx.restore();

    // On a tall phone the illustration ends above the hero. Carry the last
    // gradient colour down to the floor so no horizontal image edge is visible.
    const imageBottom = Math.min(m.h, dh - 12);
    const skyVeil = sceneryCtx.createLinearGradient(0, 0, 0, imageBottom);
    skyVeil.addColorStop(0, "rgba(7, 12, 28, 0.12)");
    skyVeil.addColorStop(0.65, "rgba(10, 16, 34, 0.26)");
    skyVeil.addColorStop(1, imageBottom < m.h ? "#0b1120" : "rgba(8, 13, 28, 0.64)");
    sceneryCtx.fillStyle = skyVeil;
    sceneryCtx.fillRect(0, 0, m.w, m.h);
  }

  function drawBridge(m, state, stage, beatFrac, kickPulse, eqBands) {
    const primary = state.overdrive ? "#fbbf24" : stage.primary;
    const secondary = state.overdrive ? "#38bdf8" : stage.secondary;
    const activeWave = getActiveWave(state);
    const lanes = activeWave ? activeWave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);

    // Arcane Astrolabe Halo at the Horizon Portal
    const portalR = (m.compact ? 88 : 132) * (1 + kickPulse * 0.12 + (state.overdrive ? 0.10 : 0));
    const portalGrad = ctx.createRadialGradient(m.vx, m.vy, 4, m.vx, m.vy, portalR);
    portalGrad.addColorStop(0, primary + "cc");
    portalGrad.addColorStop(0.42, secondary + "44");
    portalGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.save();
    ctx.fillStyle = portalGrad;
    ctx.fillRect(0, 0, m.w, m.vy + portalR);

    // Rotating Astrolabe Ring at Horizon
    ctx.translate(m.vx, m.vy);
    if (!reduceMotion) ctx.rotate(state.songTimeSec * 0.35);
    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.36 + kickPulse * 0.2;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, m.compact ? 38 : 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Floating Golden Stardust & Ink Embers rising along the sides
    if (!reduceMotion) {
      const moteCount = state.overdrive ? 16 : 10;
      ctx.save();
      for (let i = 0; i < moteCount; i++) {
        const phase = (state.songTimeSec * 0.28 + i * 0.17) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const mx = m.vx + side * (m.w * (0.16 + ((i * 29) % 30) * 0.01));
        const my = m.h * (0.85 - phase * 0.72);
        const mr = 2.0 + (i % 3) * 1.1;
        ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.65;
        ctx.fillStyle = i % 3 === 0 ? "#fbbf24" : primary;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Astral Stone & Ink Bridge Trapezoid
    const farLeft = m.vx - m.farHalfW;
    const farRight = m.vx + m.farHalfW;
    const botT = (m.floorBottomY - m.vy) / (m.circleY - m.vy);
    const botHalfW = m.farHalfW + (m.nearHalfW - m.farHalfW) * botT;
    const nearLeft = m.vx - botHalfW;
    const nearRight = m.vx + botHalfW;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(farLeft, m.vy);
    ctx.lineTo(farRight, m.vy);
    ctx.lineTo(nearRight, m.floorBottomY);
    ctx.lineTo(nearLeft, m.floorBottomY);
    ctx.closePath();

    const bridgeGrad = ctx.createLinearGradient(0, m.vy, 0, m.floorBottomY);
    bridgeGrad.addColorStop(0, "#101935");
    bridgeGrad.addColorStop(0.55, "#162347");
    bridgeGrad.addColorStop(1, "#0b1228");
    ctx.fillStyle = bridgeGrad;
    ctx.fill();
    ctx.clip();

    // Subtle Runic Ley-Line Streams per lane
    const laneColors = activeWave
      ? activeWave.options.map((o) => o.color)
      : ["#38bdf8", "#ec4899", "#f59e0b", "#a855f7"];
    const laneWFar = (m.farHalfW * 1.84) / Math.max(1.8, lanes);
    const laneWNear = (botHalfW * 1.84) / Math.max(1.8, lanes);

    for (let i = 0; i < lanes; i++) {
      const norm = i - (lanes - 1) / 2;
      const fx = m.vx + norm * laneWFar;
      const nx = m.vx + norm * laneWNear;
      const isCast = state.heroSwingTimer > 0 && state.heroLane === i;
      ctx.fillStyle = laneColors[i % laneColors.length];
      ctx.globalAlpha = isCast ? 0.30 : 0.08;
      ctx.beginPath();
      ctx.moveTo(fx - laneWFar * 0.44, m.vy);
      ctx.lineTo(fx + laneWFar * 0.44, m.vy);
      ctx.lineTo(nx + laneWNear * 0.44, m.floorBottomY);
      ctx.lineTo(nx - laneWNear * 0.44, m.floorBottomY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Scrolling Golden/Cyan Ink Tempo Lines on Bridge
    const rungCount = 7;
    for (let g = 0; g < rungCount; g++) {
      const gz = ((g + (1 - beatFrac)) % rungCount) / rungCount;
      const p = project(m, 0, 1, gz);
      ctx.strokeStyle = g === 0 ? primary + "88" : "rgba(226, 232, 240, 0.14)";
      ctx.lineWidth = g === 0 ? 2.0 : 1.1;
      ctx.beginPath();
      ctx.moveTo(m.vx - p.halfW, p.y);
      ctx.lineTo(m.vx + p.halfW, p.y);
      ctx.stroke();
    }

    // Comic-Ink Lane Engravings
    for (let i = 0; i <= lanes; i++) {
      const norm = i - lanes / 2;
      const farX = m.vx + norm * laneWFar;
      const nearX = m.vx + norm * laneWNear;
      ctx.strokeStyle = i === 0 || i === lanes ? "#fbbf24" : "rgba(255, 255, 255, 0.20)";
      ctx.lineWidth = i === 0 || i === lanes ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(farX, m.vy);
      ctx.lineTo(nearX, m.floorBottomY);
      ctx.stroke();
    }
    ctx.restore();

    // Comic-ink outer bridge border + golden trim
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(farLeft, m.vy);
    ctx.lineTo(nearLeft, m.floorBottomY);
    ctx.moveTo(farRight, m.vy);
    ctx.lineTo(nearRight, m.floorBottomY);
    ctx.stroke();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Resonant Crystal Pillars along Bridge edges (reacting to studio guitars & drums!)
    const pillarPalette = ["#38bdf8", "#fbbf24", "#c084fc", "#34d399"];
    const pillarCount = 8;
    for (let b = 0; b < pillarCount; b++) {
      const bz = 0.10 + (b / pillarCount) * 0.82;
      const p = project(m, 0, 1, bz);
      const band = eqBands[b % eqBands.length] || 0.25;
      const pilH = (10 + band * (m.compact ? 36 : 54)) * p.scale;
      const pilW = Math.max(4, (m.compact ? 7 : 10) * p.scale);
      const col = pillarPalette[b % pillarPalette.length];

      ctx.save();
      ctx.globalAlpha = 0.58 + band * 0.34;
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      const lx = m.vx - p.halfW - pilW - 6 * p.scale;
      const rx = m.vx + p.halfW + 6 * p.scale;
      roundRect(ctx, lx, p.y - pilH, pilW, pilH, 4);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, rx, p.y - pilH, pilW, pilH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // THE RUNIC INVOCATION CIRCLE ("Le Cercle d'Incantation" at z = 0 — replaces laser bar!)
    const ringP = project(m, 0, lanes, 0);
    ctx.save();
    // Subtle golden/cyan ley-arc connecting the invocation seals
    ctx.strokeStyle = primary;
    ctx.globalAlpha = 0.42 + kickPulse * 0.35;
    ctx.lineWidth = 4 + kickPulse * 2;
    ctx.beginPath();
    ctx.moveTo(m.vx - ringP.halfW * 0.96, m.circleY);
    ctx.quadraticCurveTo(m.vx, m.circleY + 8, m.vx + ringP.halfW * 0.96, m.circleY);
    ctx.stroke();

    ctx.globalAlpha = 1;
    // Individual Runic Target Circles on each lane
    for (let i = 0; i < lanes; i++) {
      const lp = project(m, i, lanes, 0);
      const rx = Math.min(lp.span * 0.39, m.compact ? 38 : 58);
      const ry = m.compact ? 11 : 14;
      const col = laneColors[i % laneColors.length];

      ctx.fillStyle = "rgba(11, 16, 32, 0.92)";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(lp.x, m.circleY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(lp.x, m.circleY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner runic ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(lp.x, m.circleY, rx * 0.68, ry * 0.64, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRunicSeals(m, state, wave, isFront = true) {
    if (!wave || wave.z > 1.03 || wave.z < -0.22) return;
    const judgeDt = (state.songTimeSec - (state.audioOffsetMs || 0) / 1000) - wave.targetTimeSec;
    const inPerfect = Math.abs(judgeDt) <= PERFECT_WINDOW_SEC;
    const inGood = Math.abs(judgeDt) <= 0.23;
    const isGold = wave.variant === "gold";
    const isPrism = wave.variant === "prism";

    for (let i = 0; i < wave.lanes; i++) {
      const opt = wave.options[i];
      const crestColor = isGold ? "#fbbf24" : isPrism ? "#34d399" : opt.color;
      const p = project(m, i, wave.lanes, wave.z);
      const maxBoxW = p.span * 0.86;
      const boxW = Math.min(maxBoxW, (m.compact ? 114 : 162) * p.scale);
      const boxH = (m.compact ? 54 : 68) * p.scale;
      const cx = p.x;
      const cy = p.y - boxH * 0.48;
      const x = cx - boxW / 2;
      const y = cy - boxH / 2;

      ctx.save();
      const baseAlpha = wave.z > 0.9 ? Math.max(0.25, (1.03 - wave.z) / 0.13) : 1;
      ctx.globalAlpha = baseAlpha;

      // Arcane shadow / aura on bridge below the floating seal
      ctx.fillStyle = crestColor;
      ctx.globalAlpha = baseAlpha * 0.26;
      ctx.beginPath();
      ctx.ellipse(cx, p.y + 3 * p.scale, boxW * 0.42, 7.5 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = baseAlpha;

      // Golden Invocation Resonance Ring when entering strike window
      if (inGood) {
        ctx.strokeStyle = inPerfect ? "#fbbf24" : "#ffffff";
        ctx.lineWidth = inPerfect ? 3.8 : 2.2;
        roundRect(ctx, x - 5, y - 5, boxW + 10, boxH + 10, 16 * p.scale);
        ctx.stroke();
      }

      // Comic-Ink Medallion / Grimoire Tablet body (thick ink outline + illuminated crest!)
      const rad = Math.max(9, 15 * p.scale);
      ctx.fillStyle = INK;
      roundRect(ctx, x - 2, y + 2.5 * p.scale, boxW + 4, boxH + 2, rad);
      ctx.fill();

      ctx.fillStyle = crestColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2, 3 * p.scale);
      roundRect(ctx, x, y, boxW, boxH, rad);
      ctx.fill();
      ctx.stroke();

      // Deep midnight grimoire inner face
      const pad = Math.max(3.5, 5.2 * p.scale);
      const innerGrad = ctx.createLinearGradient(x, y + pad, x, y + boxH - pad);
      innerGrad.addColorStop(0, "#192648");
      innerGrad.addColorStop(1, "#0d152b");
      ctx.fillStyle = innerGrad;
      roundRect(ctx, x + pad, y + pad, boxW - pad * 2, boxH - pad * 2, Math.max(6, 10 * p.scale));
      ctx.fill();

      // Top Arcane Star Crest (8-point comic star / diamond)
      ctx.fillStyle = isGold ? "#fef08a" : crestColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      drawStarCrest(ctx, cx, y + pad + 4.5 * p.scale, 5.8 * p.scale);
      ctx.fill();
      ctx.stroke();

      // Crisp option text
      const label = opt.label;
      let fontPx = (wave.lanes >= 4 ? 22 : wave.lanes === 3 ? 25 : 28) * p.scale;
      if (label.length >= 6) fontPx *= 0.84;
      fontPx = Math.max(10, Math.round(fontPx));
      ctx.font = `900 ${fontPx}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, cx, cy + 5 * p.scale, boxW - 14 * p.scale);

      ctx.restore();
    }

    if (!isFront) return;

    // Top Comic-Ink Grimoire Banner (Word Prompt + Live Voice Wave + Special Seal Badge)
    const showSilentClue = state.silentMode || isMuted();
    const shortBoard = cssHeight < 250;
    const promptScale = shortBoard ? Math.max(1, m.w / cssWidth) : 1;
    const bannerW = Math.min(m.w / promptScale - 20, shortBoard ? 435 : m.compact ? 368 : 508);
    const bannerH = shortBoard ? 43 : wave.trackId === "minimal-pairs" && showSilentClue ? 76 : 66;
    const bx = m.vx - bannerW / 2;
    const by = shortBoard ? 5 : 8;
    const borderCol =
      wave.variant === "gold"
        ? "#fbbf24"
        : wave.variant === "prism"
        ? "#34d399"
        : wave.variant === "rush"
        ? "#c084fc"
        : inPerfect
        ? "#fbbf24"
        : TRACKS_BY_ID[wave.trackId]?.accent || "#38bdf8";

    ctx.save();
    ctx.translate(m.vx, 0);
    ctx.scale(promptScale, promptScale);
    ctx.translate(-m.vx, 0);
    // Comic drop-shadow
    ctx.fillStyle = INK;
    roundRect(ctx, bx, by + 3, bannerW, bannerH, 14);
    ctx.fill();

    ctx.fillStyle = "rgba(13, 21, 42, 0.95)";
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.8;
    roundRect(ctx, bx, by, bannerW, bannerH, 14);
    ctx.fill();
    ctx.stroke();

    // Animated voice echo bars when word is spoken
    if (!isMuted() && wave.z > 0.35) {
      for (let k = 0; k < 4; k++) {
        const barH = 6 + Math.abs(Math.sin(state.songTimeSec * 14 + k * 1.1)) * 14;
        ctx.fillStyle = borderCol;
        roundRect(ctx, bx + 14 + k * 5, by + (shortBoard ? 15 : 25) - barH / 2, 3, barH, 1.5);
        ctx.fill();
      }
    }

    if (wave.variantBadge) {
      ctx.fillStyle = borderCol;
      const tagW = m.compact ? 98 : 118;
      roundRect(ctx, bx + bannerW - tagW - 8, by + 7, tagW, 19, 9);
      ctx.fill();
      ctx.font = `900 ${m.compact ? 8.5 : 9.5}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      ctx.fillText(wave.variantBadge, bx + bannerW - tagW / 2 - 8, by + 16.5);
    }

    const headTxt =
      wave.trackId === "minimal-pairs"
        ? showSilentClue
          ? wave.silentClueFr
          : "Écoute le mot"
        : wave.headline;
    const headFont = shortBoard ? 17 : wave.trackId === "minimal-pairs" && !showSilentClue ? 19 : m.compact ? 21 : 25;
    ctx.font = `900 ${headFont}px "QuestDisplay", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(headTxt, m.vx, by + (shortBoard ? 15 : 24), bannerW - (wave.variantBadge ? 156 : 48));

    const subTxt =
      wave.trackId === "minimal-pairs" && showSilentClue
        ? `${wave.options[0].label} (${wave.options[0].sub})  vs  ${wave.options[1].label} (${wave.options[1].sub})`
        : wave.subPromptFr;
    ctx.font = `700 ${m.compact ? 11.5 : 13}px "QuestText", system-ui, sans-serif`;
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(subTxt, m.vx, by + bannerH - (shortBoard ? 10 : 16), bannerW - 24);
    ctx.restore();
  }

  function drawInkPowerVfx(m, state, heroX, heroHandY) {
    // 1. Superhero Ink-Power Bolts shooting from Hero's hands to the target Seal!
    for (const bolt of state.powerBolts || []) {
      const lp = project(m, bolt.laneIdx, bolt.lanes, 0);
      const t = Math.max(0, bolt.life / bolt.maxLife);
      const prog = 1 - t;
      ctx.save();
      ctx.lineCap = "round";

      const drawBeam = (sx, sy, col) => {
        const midX = (sx + lp.x) * 0.5 + (sx < lp.x ? -18 : 18) * Math.sin(prog * Math.PI);
        const midY = (sy + m.circleY) * 0.5 - 24;
        ctx.globalAlpha = t * 0.45;
        ctx.strokeStyle = col;
        ctx.lineWidth = 16 * t;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(midX, midY, lp.x, m.circleY - 12);
        ctx.stroke();

        ctx.globalAlpha = t;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4.5 * t;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(midX, midY, lp.x, m.circleY - 12);
        ctx.stroke();
      };

      if (bolt.twin) {
        drawBeam(heroX - 34, heroHandY, "#fbbf24");
        drawBeam(heroX + 34, heroHandY, bolt.color);
      } else {
        const side = bolt.laneIdx < bolt.lanes / 2 ? -1 : 1;
        drawBeam(heroX + side * 30, heroHandY, bolt.color);
      }
      ctx.restore();
    }

    // 2. Expanding Runic Shockwave Rings
    for (const sw of state.shockwaves) {
      const p = project(m, sw.laneIdx, sw.lanes, sw.z);
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4.2 * alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 22, sw.radius * p.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Shattered Runic Tablet Halves flying apart
    for (const frag of state.splitFragments) {
      const p = project(m, frag.laneIdx, frag.lanes, frag.z);
      const halfW = (m.compact ? 50 : 72) * p.scale;
      const boxH = (m.compact ? 50 : 62) * p.scale;
      const cx = p.x + frag.offsetX;
      const cy = p.y - boxH * 0.45 + frag.offsetY;
      const alpha = Math.max(0, Math.min(1, frag.life / frag.maxLife));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(frag.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#131e38";
      ctx.strokeStyle = frag.color;
      ctx.lineWidth = 3;
      if (frag.side < 0) {
        roundRect(ctx, -halfW, -boxH / 2, halfW * 0.92, boxH, 10);
      } else {
        roundRect(ctx, halfW * 0.08, -boxH / 2, halfW * 0.92, boxH, 10);
      }
      ctx.fill();
      ctx.stroke();

      // Glowing golden/white fracture seam
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const cutX = frag.side < 0 ? -halfW * 0.08 : halfW * 0.08;
      ctx.moveTo(cutX, -boxH / 2 + 3);
      ctx.lineTo(cutX, boxH / 2 - 3);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Arcane Sparks & Stardust Motes
    for (const pt of state.particles) {
      const p = project(m, pt.laneIdx, pt.lanes, pt.z);
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      drawStarCrest(ctx, p.x + pt.x, p.y - 24 + pt.y, pt.radius * 1.35 * p.scale);
      ctx.fill();
      ctx.restore();
    }

    // 5. Arcane Crescent Bursts at Impact
    for (const arc of state.slashArcs) {
      const lp = project(m, arc.laneIdx, arc.lanes, 0);
      const t = arc.life / arc.maxLife;
      ctx.save();
      ctx.globalAlpha = t * 0.9;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 8 * t;
      ctx.lineCap = "round";
      ctx.beginPath();
      const r = m.compact ? 36 : 50;
      ctx.arc(lp.x, m.circleY - 18, r * (1.25 - t * 0.25), Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Judgment Popups
    for (const pop of state.popups) {
      const p = project(m, pop.laneIdx, pop.lanes, pop.z);
      const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${m.compact ? 18 : 22}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = INK;
      ctx.strokeText(pop.text, p.x, p.y - 48 + pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, p.x, p.y - 48 + pop.y);
      ctx.restore();
    }
  }

  function drawHeroAndPowers(m, state, dt) {
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const stage = getStageForPalier(state.palier || 1);
    const activeWave = getActiveWave(state);
    const lanes = activeWave ? activeWave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);

    const targetP = project(m, Math.min(lanes - 1, state.heroLane), lanes, 0);
    const targetOffset = state.heroSwingTimer > 0 ? (targetP.x - m.vx) * 0.42 : 0;
    smoothHeroOffset += (targetOffset - smoothHeroOffset) * Math.min(1, dt * 18);

    const hx = m.vx + smoothHeroOffset;
    const heroH = m.compact ? m.h * 0.26 : m.h * 0.285;
    const baseFootY = m.h - 3;
    const bob = reduceMotion ? 0 : Math.sin(state.beatPhase * Math.PI) * 3.2;
    const handY = baseFootY - heroH * 0.52 + bob;

    // Glowing Comic-Ink Power Circle beneath Hero's feet
    ctx.save();
    ctx.fillStyle = state.overdrive ? "rgba(251, 191, 36, 0.36)" : "rgba(56, 189, 248, 0.24)";
    ctx.strokeStyle = state.overdrive ? "#fbbf24" : hero.saberLeft;
    ctx.lineWidth = state.overdrive ? 2.8 : 2;
    ctx.beginPath();
    ctx.ellipse(hx, baseFootY - 4, heroH * 0.62, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (state.overdrive) {
      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(hx, baseFootY - 4, heroH * 0.78, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // STRICT COLLECTION RULE: Wings / Ornaments ONLY appear if the player owns AND equipped one!
    const equippedOrn = state.equippedOrnamentId ? SHOP_ORNAMENTS_BY_ID[state.equippedOrnamentId] : null;
    if (equippedOrn) {
      const ornEntry = getImg(equippedOrn.artKey);
      if (ornEntry?.ready) {
        const anchor = CHARACTER_ORNAMENT_ANCHORS[state.heroId] || CHARACTER_ORNAMENT_ANCHORS.maya;
        const isAura = equippedOrn.kind === "aura";
        const silW = heroH * (anchor.ratio || 0.72);
        const silLeft = hx - silW / 2;
        const silTop = baseFootY - heroH + bob;
        const cx = silLeft + silW * ((isAura ? anchor.auraX : anchor.wingX) / 100);
        const cy = silTop + heroH * ((isAura ? anchor.auraY : anchor.wingY) / 100);
        const ornSize = heroH * ((isAura ? anchor.auraSize : anchor.wingSize) / 100);

        ctx.save();
        ctx.translate(cx, cy);
        if (!reduceMotion) {
          if (isAura) {
            ctx.rotate(state.songTimeSec * 0.65);
          } else {
            const flapX = 1 + Math.sin(state.beatPhase * Math.PI) * (state.overdrive ? 0.075 : 0.045);
            ctx.scale(flapX, 1);
          }
        }
        ctx.globalAlpha = 0.94;
        ctx.drawImage(ornEntry.img, -ornSize / 2, -ornSize / 2, ornSize, ornSize);
        ctx.restore();
      }
    }

    // Floating Arcane Ink Orbs around Hero's hands (replaces Beat Saber sticks!)
    for (const side of [-1, 1]) {
      const orbColor = side < 0 ? hero.saberLeft : hero.saberRight;
      const isCast = state.heroSwingTimer > 0 && (state.heroCrossSlash || state.heroSwingSide === side);
      const ox = hx + side * (heroH * 0.42);
      const oy = handY + (reduceMotion ? 0 : Math.cos(state.songTimeSec * 4.5 + side) * 4) - (isCast ? 10 : 0);
      const orbR = (isCast ? 11 : 7.5) * (m.compact ? 0.85 : 1);

      ctx.save();
      ctx.fillStyle = orbColor;
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      ctx.arc(ox, oy, orbR * 1.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = orbColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Illustrated Hero Silhouette in Foreground
    const sil = getImg(`sil-${state.heroId}`);
    if (sil?.ready) {
      const img = sil.img;
      const crop = sil.crop || { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
      const drawH = heroH;
      const drawW = (crop.sw / crop.sh) * drawH;
      ctx.save();
      ctx.drawImage(
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        hx - drawW / 2,
        baseFootY - drawH + bob,
        drawW,
        drawH
      );
      ctx.restore();
    }

    return { hx, handY };
  }

  function drawHudOverlays(m, state) {
    const beat = state.songTimeSec / (60 / (state.songBpm || state.baseBpm));
    if (beat < 3.6) {
      const label = beat < 1 ? "3" : beat < 2 ? "2" : beat < 3 ? "1" : "INVOQUE !";
      ctx.save();
      ctx.fillStyle = "rgba(11, 16, 32, 0.92)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.8;
      const bw = beat >= 3 ? 176 : 74;
      roundRect(ctx, m.vx - bw / 2, m.vy + 22, bw, 46, 14);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${beat >= 3 ? 22 : 28}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(label, m.vx, m.vy + 45);
      ctx.restore();
    } else if (state.stageBannerTimer > 0) {
      const stage = getStageForPalier(state.palier || 1);
      const alpha = Math.min(1, state.stageBannerTimer / 0.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(11, 16, 32, 0.94)";
      ctx.strokeStyle = stage.primary;
      ctx.lineWidth = 3;
      const bw = Math.min(m.w - 26, m.compact ? 290 : 380);
      roundRect(ctx, m.vx - bw / 2, m.vy + 18, bw, 42, 13);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${m.compact ? 14.5 : 17.5}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = stage.primary;
      ctx.fillText(state.stageBannerText, m.vx, m.vy + 39, bw - 20);
      ctx.restore();
    }

    const stage = getStageForPalier(state.palier || 1);
    if (!m.compact) {
      ctx.save();
      ctx.fillStyle = "rgba(11, 16, 32, 0.9)";
      ctx.strokeStyle = stage.primary;
      ctx.lineWidth = 2;
      roundRect(ctx, 10, 10, 162, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 11px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = stage.primary;
      ctx.fillText(stage.name, 91, 23, 148);
      ctx.restore();
    }

    if (state.overdrive) {
      const ox = m.compact ? m.w - 122 : m.w - 152;
      const oy = m.compact ? 78 : 10;
      const ow = m.compact ? 112 : 142;
      ctx.save();
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      roundRect(ctx, ox, oy, ow, 24, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${m.compact ? 9.5 : 11}px "QuestDisplay", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      ctx.fillText("SURPUISSANCE x2", ox + ow / 2, oy + 12);
      ctx.restore();
    }

    if (state.flashTimer > 0 && !reduceMotion) {
      ctx.save();
      ctx.globalAlpha = (state.flashTimer / 0.22) * 0.20;
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, m.w, m.h);
      ctx.restore();
    }
  }

  function render(state, theme, dt = 0.016) {
    if (!cssWidth || !cssHeight) return;
    if (screenDensity !== (window.devicePixelRatio || 1)) resize(cssWidth, cssHeight);
    const m = getMetrics(logicalW, logicalH);
    const stage = getStageForPalier(state.palier || 1);
    paintScenery(m, stage, theme);

    ctx.clearRect(0, 0, logicalW, logicalH);
    ctx.save();

    if (state.shakeTimer > 0 && !reduceMotion) {
      const mag = state.shakeMag * (state.shakeTimer / 0.22);
      ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag);
    }

    const beatFrac = state.beatPhase % 1;
    const kickPulse = Math.pow(Math.max(0, 1 - beatFrac * 2.4), 2);
    const eqBands = getEqBands(state.songTimeSec, state.bpm, state.combo, state.overdrive);

    drawBridge(m, state, stage, beatFrac, kickPulse, eqBands);

    const frontWave = getActiveWave(state);
    const active = state.waves.filter((w) => !w.resolved).sort((a, b) => b.z - a.z);
    for (const wave of active) {
      drawRunicSeals(m, state, wave, wave === frontWave);
    }

    const { hx, handY } = drawHeroAndPowers(m, state, dt);
    drawInkPowerVfx(m, state, hx, handY);
    drawHudOverlays(m, state);

    ctx.restore();
  }

  function laneFromCanvasPoint(state, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || !logicalW || !logicalH) return 0;
    const lx = ((clientX - rect.left) / rect.width) * logicalW;
    const ly = clientY !== undefined ? ((clientY - rect.top) / rect.height) * logicalH : logicalH * 0.72;
    const m = getMetrics(logicalW, logicalH);
    const activeWave = getActiveWave(state);
    const lanes = activeWave ? activeWave.lanes : (TRACKS_BY_ID[state.trackId]?.lanes || 3);
    const refZ = activeWave && activeWave.z <= 1.0 && ly < m.circleY - 24 ? Math.max(0, Math.min(0.85, activeWave.z)) : 0;

    let bestLane = 0;
    let bestDist = Infinity;
    for (let i = 0; i < lanes; i++) {
      const p = project(m, i, lanes, refZ);
      const d = Math.abs(lx - p.x);
      if (d < bestDist) {
        bestDist = d;
        bestLane = i;
      }
    }
    return bestLane;
  }

  return { preload, resize, render, laneFromCanvasPoint };
}
