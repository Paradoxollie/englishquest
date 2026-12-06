/**
 * 60 FPS Canvas 2D 3/4 Bande Dessinée renderer for Word Survivor.
 * Clean, uncluttered Brawl Stars x Comic-Book aesthetic:
 *  - Atmospheric radial-lit stone/stage/astrolabe floor (zero noisy chessboard or center rings)
 *  - Detailed 3/4 comic props (port oak crates, studio road-cases, brass pedestals)
 *  - Cel-shaded arcade bots with dome highlights, dark rim shading & specular visors
 *  - Crisp 3D comic-sticker word pills (zero spoiler colors, zero duplicate banners)
 */

import { ARENAS_BY_ID, DEFAULT_ARENA_ID } from "./arenas.mjs";
import { DEFAULT_HERO_ID, HEROES_BY_ID } from "./characters.mjs";
import {
  ARENA_MAX_X,
  ARENA_MAX_Y,
  ARENA_MIN_X,
  ARENA_MIN_Y,
  getArenaCovers,
  getHeroOrbitalPositions,
  VIEW_H,
  VIEW_W,
  WORLD_H,
  WORLD_W,
} from "./engine.mjs";

const INK = "#141d2f";
const SURFACE_PIXEL_LIMIT = 3840 * 2160;
const BACKDROP_TILE_SIZE = 2048;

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

// The score simulation advances at fixed intervals. These views only feed the canvas.
export function createMotionView() {
  const history = new WeakMap();
  const groups = ["enemies", "projectiles", "enemyShots", "gems", "particles", "floatTexts", "superEffects"];
  let view, cameraX, cameraY, elapsed, viewW, viewH;

  function remember(entity) {
    if (!entity) return;
    let last = history.get(entity);
    if (!last) {
      last = { view: Object.create(entity) };
      history.set(entity, last);
    }
    last.x = entity.x;
    last.y = entity.y;
    last.walkCycle = entity.walkCycle;
    last.wobblePhase = entity.wobblePhase;
    last.age = entity.age;
    last.radius = entity.radius;
  }

  function capture(state) {
    if (!view) {
      view = Object.create(state);
      for (const key of groups) view[key] = [];
    }
    cameraX = state.cameraX;
    cameraY = state.cameraY;
    viewW = state.viewW;
    viewH = state.viewH;
    elapsed = state.elapsedSec;
    remember(state.player);
    remember(state.boss);
    remember(state.holoClone);
    for (const key of groups) for (const entity of state[key]) remember(entity);
  }

  const mix = (from, to, alpha) => from + (to - from) * alpha;

  function position(entity, alpha) {
    const last = entity && history.get(entity);
    if (!last) return entity;
    const out = last.view;
    out.x = mix(last.x, entity.x, alpha);
    out.y = mix(last.y, entity.y, alpha);
    if (last.walkCycle !== undefined) out.walkCycle = mix(last.walkCycle, entity.walkCycle, alpha);
    if (last.wobblePhase !== undefined) out.wobblePhase = mix(last.wobblePhase, entity.wobblePhase, alpha);
    if (last.age !== undefined) out.age = mix(last.age, entity.age, alpha);
    if (last.radius !== undefined) out.radius = mix(last.radius, entity.radius, alpha);
    return out;
  }

  function sample(state, alpha) {
    if (!view || alpha >= 1 || state.viewW !== viewW || state.viewH !== viewH) return state;
    view.cameraX = mix(cameraX, state.cameraX, alpha);
    view.cameraY = mix(cameraY, state.cameraY, alpha);
    view.elapsedSec = mix(elapsed, state.elapsedSec, alpha);
    view.player = position(state.player, alpha);
    view.boss = position(state.boss, alpha);
    view.holoClone = position(state.holoClone, alpha);
    for (const key of groups) {
      const current = state[key], out = view[key];
      out.length = current.length;
      for (let i = 0; i < current.length; i++) out[i] = position(current[i], alpha);
    }
    return view;
  }
  return { capture, sample };
}

export function createSurvivorRenderer(canvas, artMap, ornament = null) {
  const ctx = canvas.getContext("2d");
  const motion = createMotionView();
  const images = new Map();
  const backdrop = canvas.parentElement.querySelector(".ws-arena-backdrop");
  const tiles = [];
  let backdropKey = "";
  let cameraLeft = NaN, cameraTop = NaN;
  let scaleX = 1, scaleY = 1, artworkScale = 1;
  let viewWidth = 0, viewHeight = 0, pixelRatio = 0;
  let cssSize = canvas.getBoundingClientRect();
  let sizeChanged = true;
  const observer = new ResizeObserver(([entry]) => {
    const next = entry.contentRect;
    if (next.width > 0 && next.height > 0 && (next.width !== cssSize.width || next.height !== cssSize.height)) {
      cssSize = next;
      sizeChanged = true;
    }
  });
  observer.observe(canvas);

  function needsResize() {
    return sizeChanged || pixelRatio !== (window.devicePixelRatio || 1);
  }

  function clearTiles() {
    for (const tile of tiles) tile.canvas.width = 0;
    tiles.length = 0;
    backdrop.replaceChildren();
    backdropKey = "";
  }

  function sizeSurface(vw, vh) {
    pixelRatio = window.devicePixelRatio || 1;
    viewWidth = vw;
    viewHeight = vh;
    sizeChanged = false;
    const cssW = cssSize.width || vw, cssH = cssSize.height || vh;
    const density = Math.min(pixelRatio, Math.sqrt(SURFACE_PIXEL_LIMIT / (cssW * cssH)));
    const width = Math.max(1, Math.round(cssW * density)), height = Math.max(1, Math.round(cssH * density));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    scaleX = width / vw;
    scaleY = height / vh;
    artworkScale = Math.max(1, Math.ceil(Math.max(scaleX, scaleY) * 4) / 4);
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    // Keep the illustrated floor on its own composited layer. Camera movement only
    // translates it; small, overlapping native-resolution tiles also fit mobile GPUs.
    clearTiles();
    const worldWidth = Math.ceil(WORLD_W * scaleX), worldHeight = Math.ceil(WORLD_H * scaleY);
    const toCssX = cssW / width, toCssY = cssH / height;
    backdrop.style.width = worldWidth * toCssX + "px";
    backdrop.style.height = worldHeight * toCssY + "px";
    for (let top = 0; top < worldHeight; top += BACKDROP_TILE_SIZE) {
      for (let left = 0; left < worldWidth; left += BACKDROP_TILE_SIZE) {
        const tile = document.createElement("canvas");
        tile.width = Math.min(BACKDROP_TILE_SIZE + 1, worldWidth - left);
        tile.height = Math.min(BACKDROP_TILE_SIZE + 1, worldHeight - top);
        tile.style.left = left * toCssX + "px";
        tile.style.top = top * toCssY + "px";
        tile.style.width = tile.width * toCssX + "px";
        tile.style.height = tile.height * toCssY + "px";
        backdrop.append(tile);
        const paint = tile.getContext("2d", { alpha: false });
        paint.setTransform(scaleX, 0, 0, scaleY, -left, -top);
        tiles.push(paint);
      }
    }
  }
  const wordCards = new Map();
  let labelStyle = "";
  let displayedState = null;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let lastFacingSign = 1;

  function getImg(key) {
    if (!key) return null;
    if (images.has(key)) return images.get(key);
    const src = key === "ornament-" + ornament && ornament ? "/art/ornements/" + ornament + ".webp" : artMap?.[key];
    if (!src) {
      images.set(key, null);
      return null;
    }
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    const entry = {
      img,
      ready: false,
      crop: null,
      loaded: img.decode().then(
        () => {
          entry.ready = true;
          if (key.startsWith("hero-")) {
            const frame = window.__WORD_SURVIVOR_FRAMES__?.["sil-" + key.slice(5)];
            if (frame) entry.crop = { sx: frame[2], sy: frame[3], sw: frame[4], sh: frame[5] };
          }
        },
        () => {}
      ),
    };
    images.set(key, entry);
    return entry;
  }

  function preload(state) {
    const keys = [
      `hero-${state.heroId}`,
      ornament ? "ornament-" + ornament : null,
      `world-${state.arenaId}`,
    ];
    return Promise.all(keys.map((k) => getImg(k)?.loaded));
  }

  function drawWorldFloorMotif(ctx, arenaId, cx, cy, floorW, floorH, pal, dark) {
    ctx.save();
    if (arenaId === "studio") {
      // Studio Minuit: Rich acoustic velvet stage rug with double gold trim in center
      const rw = 520;
      const rh = 260;
      const rx = cx - rw / 2;
      const ry = cy - rh / 2 + 8;
      ctx.fillStyle = dark ? "rgba(127, 29, 29, 0.36)" : "rgba(153, 27, 27, 0.16)";
      roundRect(ctx, rx, ry, rw, rh, 18);
      ctx.fill();

      ctx.strokeStyle = dark ? "rgba(251, 191, 36, 0.34)" : "rgba(180, 83, 9, 0.28)";
      ctx.lineWidth = 2.5;
      roundRect(ctx, rx + 8, ry + 8, rw - 16, rh - 16, 13);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      roundRect(ctx, rx + 15, ry + 15, rw - 30, rh - 30, 9);
      ctx.stroke();

      // Subtle vinyl soundwave medallion at center
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 22, 0, Math.PI * 2);
      ctx.stroke();
    } else if (arenaId === "observatory") {
      // Observatoire: Engraved golden brass astrolabe & celestial rings
      ctx.strokeStyle = pal.inlay;
      ctx.lineWidth = 2.2;
      for (const rad of [62, 118, 176]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy + 6, rad * 1.18, rad * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 26, cy + 6 + Math.sin(a) * 18);
        ctx.lineTo(cx + Math.cos(a) * 208, cy + 6 + Math.sin(a) * 144);
        ctx.stroke();
      }
      ctx.fillStyle = pal.inlay;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 140, cy + 6 + Math.sin(a) * 97, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Quais de Londres: Engraved Thames nautical compass rose & dock curbing
      ctx.strokeStyle = pal.inlay;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 112, 78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 88, 61, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 8-point compass star
      ctx.fillStyle = pal.inlay;
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8 - Math.PI / 2;
        const r = k % 2 === 0 ? (k % 4 === 0 ? 84 : 56) : 20;
        const px = cx + Math.cos(a) * r * 1.12;
        const py = cy + 6 + Math.sin(a) * r * 0.78;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParapetPillarsAndLights(ctx, arenaId, pal) {
    const lampXs = [230, 505, 775, 1050];
    for (const lx of lampXs) {
      // Warm atmospheric light cone cast onto upper arena floor
      const cone = ctx.createRadialGradient(lx, ARENA_MIN_Y + 6, 6, lx, ARENA_MIN_Y + 38, 92);
      cone.addColorStop(0, pal.lampGlow || "rgba(251, 191, 36, 0.24)");
      cone.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.ellipse(lx, ARENA_MIN_Y + 34, 92, 54, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2.5D Balustrade pillar + glowing lantern / spotlight cap
      ctx.fillStyle = pal.wallFront || "#7c5832";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundRect(ctx, lx - 10, ARENA_MIN_Y - 22, 20, 22, 4);
      ctx.fill();
      ctx.stroke();

      const bulbCol = arenaId === "observatory" ? "#38bdf8" : "#fde047";
      ctx.fillStyle = bulbCol;
      ctx.beginPath();
      ctx.arc(lx, ARENA_MIN_Y - 24, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(lx - 2, ARENA_MIN_Y - 26, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawArena(ctx, state, theme) {
    const arena = ARENAS_BY_ID[state.arenaId] || ARENAS_BY_ID[DEFAULT_ARENA_ID];
    const pal = theme === "dark" ? arena.dark : arena.light;
    const dark = theme === "dark";

    ctx.fillStyle = pal.trim;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Illustrated comic panorama along top horizon
    const worldEntry = getImg(arena.artKey);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WORLD_W, ARENA_MIN_Y);
    ctx.clip();
    if (worldEntry?.ready) {
      const img = worldEntry.img;
      const scale = Math.max(WORLD_W / img.naturalWidth, (ARENA_MIN_Y + 96) / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (WORLD_W - dw) / 2, (ARENA_MIN_Y - dh) * 0.52, dw, dh);
      if (dark) {
        ctx.fillStyle = "rgba(8, 13, 24, 0.30)";
        ctx.fillRect(0, 0, WORLD_W, ARENA_MIN_Y);
      }
    } else {
      ctx.fillStyle = pal.trim;
      ctx.fillRect(0, 0, WORLD_W, ARENA_MIN_Y);
    }
    ctx.restore();

    const floorW = ARENA_MAX_X - ARENA_MIN_X;
    const floorH = ARENA_MAX_Y - ARENA_MIN_Y;
    const cx = (ARENA_MIN_X + ARENA_MAX_X) / 2;
    const cy = (ARENA_MIN_Y + ARENA_MAX_Y) / 2;

    // 2.5D Outer Curb / Plinth Shadow under the entire arena stage
    ctx.fillStyle = "rgba(6, 10, 20, 0.42)";
    roundRect(ctx, ARENA_MIN_X - 4, ARENA_MIN_Y + 6, floorW + 8, floorH + 8, 16);
    ctx.fill();

    ctx.save();
    roundRect(ctx, ARENA_MIN_X, ARENA_MIN_Y, floorW, floorH, 14);
    ctx.clip();

    // Rich sunlit / spotlight radial base gradient
    const floorGrad = ctx.createRadialGradient(cx, cy - 28, 36, cx, cy + 20, floorW * 0.64);
    floorGrad.addColorStop(0, pal.floorA);
    floorGrad.addColorStop(1, pal.floorB);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(ARENA_MIN_X, ARENA_MIN_Y, floorW, floorH);

    // Hand-painted varied stone slabs / wood planks (deterministic, subtle & warm)
    const rowH = state.arenaId === "studio" ? 42 : 58;
    const colW = state.arenaId === "studio" ? 148 : 116;
    let rowIdx = 0;
    for (let y = ARENA_MIN_Y; y <= ARENA_MAX_Y; y += rowH) {
      const offset = (rowIdx % 2) * (colW / 2);
      let colIdx = 0;
      for (let x = ARENA_MIN_X - colW + offset; x <= ARENA_MAX_X; x += colW) {
        const hash = (rowIdx * 17 + colIdx * 31) % 7;
        if (hash === 0 || hash === 3) {
          ctx.fillStyle = pal.tileAlt || "rgba(120, 100, 70, 0.08)";
          ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
        }
        colIdx++;
      }
      rowIdx++;
    }

    // Crisp comic stone/plank mortar lines
    ctx.strokeStyle = dark ? "rgba(255, 255, 255, 0.055)" : "rgba(20, 29, 47, 0.085)";
    ctx.lineWidth = 1.5;
    rowIdx = 0;
    for (let y = ARENA_MIN_Y; y <= ARENA_MAX_Y; y += rowH) {
      ctx.beginPath();
      ctx.moveTo(ARENA_MIN_X, y);
      ctx.lineTo(ARENA_MAX_X, y);
      ctx.stroke();
      const offset = (rowIdx % 2) * (colW / 2);
      for (let x = ARENA_MIN_X + offset; x <= ARENA_MAX_X; x += colW) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, Math.min(ARENA_MAX_Y, y + rowH));
        ctx.stroke();
      }
      rowIdx++;
    }

    // Centerpiece world floor inlay (Compass Rose / Studio Velvet Rug / Brass Astrolabe)
    drawWorldFloorMotif(ctx, state.arenaId, cx, cy, floorW, floorH, pal, dark);

    // Inner stone border curbing
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.09)" : "rgba(20, 29, 47, 0.12)";
    ctx.lineWidth = 6;
    roundRect(ctx, ARENA_MIN_X + 6, ARENA_MIN_Y + 6, floorW - 12, floorH - 12, 10);
    ctx.stroke();

    // Soft top-wall cast shadow
    const topShade = ctx.createLinearGradient(0, ARENA_MIN_Y, 0, ARENA_MIN_Y + 34);
    topShade.addColorStop(0, dark ? "rgba(2, 6, 23, 0.52)" : "rgba(20, 29, 47, 0.20)");
    topShade.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = topShade;
    ctx.fillRect(ARENA_MIN_X, ARENA_MIN_Y, floorW, 34);

    if (state.cryoTimer > 0) {
      ctx.fillStyle = dark ? "rgba(56, 189, 248, 0.12)" : "rgba(186, 230, 253, 0.30)";
      ctx.fillRect(ARENA_MIN_X, ARENA_MIN_Y, floorW, floorH);
    }

    ctx.restore();

    // 2.5D Stone / Brass Parapet Wall separating horizon art from combat stage
    ctx.fillStyle = pal.wallFront || "#7c5832";
    roundRect(ctx, ARENA_MIN_X - 8, ARENA_MIN_Y - 10, floorW + 16, 13, 4);
    ctx.fill();
    ctx.fillStyle = pal.wallTop || pal.border;
    roundRect(ctx, ARENA_MIN_X - 10, ARENA_MIN_Y - 19, floorW + 20, 11, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(ARENA_MIN_X - 6, ARENA_MIN_Y - 17, floorW + 12, 3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    roundRect(ctx, ARENA_MIN_X - 10, ARENA_MIN_Y - 19, floorW + 20, 22, 5);
    ctx.stroke();

    drawParapetPillarsAndLights(ctx, state.arenaId, pal);

    // Outer stage frame ink outline
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundRect(ctx, ARENA_MIN_X, ARENA_MIN_Y, floorW, floorH, 14);
    ctx.stroke();

    drawArenaCovers(ctx, state.arenaId, dark);
  }

  function drawArenaCovers(ctx, arenaId, dark) {
    for (const cov of getArenaCovers(arenaId)) {
      const w = cov.rx * 2;
      const h = cov.ry * 2;
      const x = cov.x - cov.rx;
      const y = cov.y - cov.ry;

      ctx.save();
      // Ground cast shadow
      ctx.fillStyle = "rgba(10, 15, 28, 0.32)";
      roundRect(ctx, x + 4, y + 10, w, h, 10);
      ctx.fill();

      if (arenaId === "studio") {
        // Vintage Tube Amplifier / Studio Flight-Case
        ctx.fillStyle = "#1e293b";
        roundRect(ctx, x, y + 5, w, h, 8);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Speaker grille mesh on front face
        ctx.fillStyle = "#0f172a";
        roundRect(ctx, x + 6, y + h - 14, w - 12, 13, 4);
        ctx.fill();

        // Warm mahogany / slate top cabinet
        ctx.fillStyle = dark ? "#475569" : "#64748b";
        roundRect(ctx, x, y - 6, w, h - 6, 8);
        ctx.fill();
        ctx.stroke();

        // Golden brass amp control plate + 3 dials
        ctx.fillStyle = "#fbbf24";
        roundRect(ctx, x + 8, y - 1, w - 16, 9, 3);
        ctx.fill();
        ctx.fillStyle = INK;
        for (const kx of [x + w * 0.3, x + w * 0.5, x + w * 0.7]) {
          ctx.beginPath();
          ctx.arc(kx, y + 3.5, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (arenaId === "observatory") {
        // Marble & Brass Astrolabe Pedestal with Glowing Azure Crystal
        ctx.fillStyle = "#1e3a8a";
        roundRect(ctx, x, y + 5, w, h, 9);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.fillStyle = dark ? "#2563eb" : "#60a5fa";
        roundRect(ctx, x, y - 6, w, h - 6, 9);
        ctx.fill();
        ctx.stroke();

        // Brass ring + glowing crystal core
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cov.x, cov.y - 3, Math.min(16, cov.rx * 0.55), Math.min(11, cov.ry * 0.5), 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(cov.x, cov.y - 3, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cov.x - 2, cov.y - 5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Quais de Londres: Hand-Crafted 3D Oak Port Crate with Brass Corner Plates & Diagonal Brace
        ctx.fillStyle = "#78350f";
        roundRect(ctx, x, y + 6, w, h - 1, 8);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.fillStyle = dark ? "#b45309" : "#d97706";
        roundRect(ctx, x, y - 6, w, h - 6, 8);
        ctx.fill();
        ctx.stroke();

        // Inner wood plank seams + diagonal brace
        ctx.strokeStyle = "rgba(69, 26, 3, 0.45)";
        ctx.lineWidth = 1.8;
        roundRect(ctx, x + 6, y - 1, w - 12, h - 16, 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 1);
        ctx.lineTo(x + w - 8, y + h - 19);
        ctx.stroke();

        // Brass corner plates
        ctx.fillStyle = "#fde68a";
        for (const [rx, ry] of [
          [x + 6, y - 1],
          [x + w - 6, y - 1],
          [x + 6, y + h - 17],
          [x + w - 6, y + h - 17],
        ]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  function drawGems(state) {
    for (const g of state.gems) {
      const pulse = reduceMotion ? 1 : 1 + Math.sin(state.elapsedSec * 7 + g.id) * 0.1;
      const r = (g.value > 1 ? 9.5 : 7.5) * pulse;
      ctx.save();
      ctx.translate(g.x, g.y);

      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 9, r * 0.75, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = g.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68);
      ctx.lineTo(r * 0.36, -r * 0.08);
      ctx.lineTo(0, 0);
      ctx.lineTo(-r * 0.36, -r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Scale the large collection drawing once. Holographic colour is baked into its
  // own small surface so a dash never applies a canvas filter to the whole frame.
  function drawHeroSprite(entry, targetH, squashX = 1, squashY = 1, hologram = false) {
    if (!hologram) {
      const h3 = typeof window !== "undefined" && window.Heros3D && window.Heros3D.vignette;
      if (h3 && h3.prete) {
        const s = targetH / h3.hauteur;
        ctx.drawImage(h3.toile, -h3.axe * s * squashX, -h3.sol * s * squashY, h3.toile.width * s * squashX, h3.toile.height * s * squashY);
        return true;
      }
    }
    if (!entry?.ready) return false;
    const key = hologram ? "hologram" : "sprite";
    const { img } = entry;
    const crop = entry.crop || { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
    // Size the cached cel for this display, including the stretch during a stride.
    const height = Math.min(crop.sh, Math.ceil(targetH * artworkScale * 1.06));
    if (entry[key]?.height !== height) {
      const sprite = document.createElement("canvas");
      sprite.height = height;
      sprite.width = Math.max(1, Math.round(sprite.height * crop.sw / crop.sh));
      const paint = sprite.getContext("2d");
      paint.imageSmoothingQuality = "high";
      if (hologram) paint.filter = "hue-rotate(155deg) saturate(240%) brightness(1.25)";
      paint.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, sprite.width, sprite.height);
      entry[key] = sprite;
    }
    const sprite = entry[key];
    const h = targetH * squashY, w = targetH * sprite.width / sprite.height * squashX;
    ctx.drawImage(sprite, -w / 2, -h, w, h);
    return true;
  }

  const herosAnime = () => Boolean(typeof window !== "undefined" && window.Heros3D && window.Heros3D.vignette && window.Heros3D.vignette.prete);
  const heros360 = () => Boolean(typeof window !== "undefined" && window.Heros3D && window.Heros3D.vignette && window.Heros3D.vignette.prete && window.Heros3D.vignette.orientation360);

  function drawHero(state, aimState) {
    if (typeof window !== "undefined" && window.Heros3D && window.Heros3D.surge) {
      window.Heros3D.surge(state, aimState, ornament);
    }
    const p = state.player;
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const moving = Math.hypot(p.vx, p.vy) > 22;
    const sprite = getImg(`hero-${hero.id}`);

    if (p.facingX > 0.12) lastFacingSign = 1;
    else if (p.facingX < -0.12) lastFacingSign = -1;

    const targetH =
      hero.id === "ollie" ? 54 : hero.id === "atlas" || hero.id === "griff" ? 80 : 74;
    const bounce = moving && !reduceMotion && !herosAnime() ? Math.abs(Math.sin(p.walkCycle)) * 5.5 : 0;
    const squashX = moving && !reduceMotion && !herosAnime() ? 1 + Math.cos(p.walkCycle * 2) * 0.032 : 1;
    const squashY = moving && !reduceMotion && !herosAnime() ? 1 - Math.cos(p.walkCycle * 2) * 0.032 : 1;
    let lean = 0;
    if (!reduceMotion) {
      if (p.dashTimer > 0) lean = lastFacingSign * 0.22;
      else if (moving) lean = Math.max(-0.14, Math.min(0.14, (p.vx / 280) * 0.12));
    }

    if (!reduceMotion) {
      for (const ghost of state.afterimages) {
        ctx.save();
        ctx.globalAlpha = 0.24 * (ghost.life / ghost.maxLife);
        ctx.translate(ghost.x, ghost.y + 18);
        if (!heros360()) ctx.scale(ghost.facingX < -0.1 ? -1 : 1, 1);
        drawHeroSprite(sprite, targetH);
        ctx.restore();
      }
    }

    // Subtle aim line ONLY when player actively aims with mouse or twin-stick drag
    const aimAngle = p.aimAngle || 0;
    if (aimState?.active) {
      ctx.save();
      ctx.translate(p.x, p.y + 8);
      ctx.rotate(aimAngle);
      const grad = ctx.createLinearGradient(22, 0, 115, 0);
      grad.addColorStop(0, "rgba(246, 195, 50, 0.42)");
      grad.addColorStop(1, "rgba(246, 195, 50, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(22, -4);
      ctx.lineTo(115, -10);
      ctx.lineTo(115, 10);
      ctx.lineTo(22, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const shadowScale = 1 - Math.min(0.18, bounce * 0.025);
    const superReady = p.superCharge >= 100;
    ctx.save();
    if (superReady) {
      const pulse = reduceMotion ? 1 : 1 + Math.sin(state.elapsedSec * 8) * 0.1;
      ctx.strokeStyle = hero.superColor || "#f6c332";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 18, 32 * pulse, 14 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (p.shieldReady) {
      ctx.strokeStyle = "#60a5fa";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 18, 29, 12.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = p.shadowStrikeReady
      ? "#f43f5e"
      : p.dashTimer > 0 || p.turboTimer > 0
        ? "#3ec6e8"
        : hero.ring;
    ctx.lineWidth = p.shadowStrikeReady ? 3.8 : 3.2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 24, 10.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Compact aim pointer dot on ground ring
    const ax = p.x + Math.cos(aimAngle) * 26;
    const ay = p.y + 18 + Math.sin(aimAngle) * 11.5;
    ctx.fillStyle = superReady ? "#f6c332" : hero.ring;
    ctx.beginPath();
    ctx.arc(ax, ay, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 20 * shadowScale, 8.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const hurtPulse = p.hurtTimer > 0 && Math.floor(state.elapsedSec * 18) % 2 === 1;
    ctx.save();
    if (hurtPulse) ctx.globalAlpha = 0.52;
    ctx.translate(p.x, p.y + 18 - bounce);
    if (!heros360()) {
      ctx.rotate(lean);
      ctx.scale(lastFacingSign, 1);
    }
    const decoration = ornament && !heros360() && getImg("ornament-" + ornament);
    if (decoration?.ready) {
      const width = targetH * 1.27;
      const height = width * decoration.img.naturalHeight / decoration.img.naturalWidth;
      ctx.drawImage(decoration.img, -width / 2, -targetH * 0.60 - height / 2, width, height);
    }
    if (!drawHeroSprite(sprite, targetH, squashX, squashY)) {
      ctx.fillStyle = hero.accent;
      ctx.beginPath();
      ctx.arc(0, -34, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Vampire Survivors Star Orbitals (Zénith) & Guardian Orbs (Onde Défensive 3/3)!
    const orbitals = getHeroOrbitalPositions(state);
    if (orbitals.length) {
      for (const orb of orbitals) {
        ctx.save();
        ctx.translate(orb.x, orb.y);
        if (orb.isGuardian) {
          ctx.fillStyle = "#2dd4bf";
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(-2.2, -2.2, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(state.elapsedSec * 3.5);
          ctx.fillStyle = "#34d399";
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const r = k % 2 === 0 ? 10 : 4.2;
            const a = (k * Math.PI) / 4;
            const ox = Math.cos(a) * r;
            const oy = Math.sin(a) * r;
            if (k === 0) ctx.moveTo(ox, oy);
            else ctx.lineTo(ox, oy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawHoloClone(state) {
    const clone = state.holoClone;
    if (!clone) return;
    const hero = HEROES_BY_ID[state.heroId] || HEROES_BY_ID[DEFAULT_HERO_ID];
    const sprite = getImg(`hero-${hero.id}`);
    const targetH =
      hero.id === "ollie" ? 54 : hero.id === "atlas" || hero.id === "griff" ? 80 : 74;
    const ratio = Math.max(0, clone.life / clone.maxLife);
    const pulse = reduceMotion ? 1 : 1 + Math.sin(state.elapsedSec * 9) * 0.08;

    ctx.save();
    // Glowing cyan holo projector pad + remaining duration arc
    ctx.fillStyle = "rgba(34, 211, 238, 0.20)";
    ctx.beginPath();
    ctx.ellipse(clone.x, clone.y + 18, 28 * pulse, 12 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(clone.x, clone.y + 18, 26, 11, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.stroke();

    // Holographic hero silhouette + scan aura
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.translate(clone.x, clone.y + 18);
    ctx.scale(clone.facingX < -0.1 ? -1 : 1, 1);
    drawHeroSprite(sprite, targetH, 1, 1, true);
    ctx.restore();

    // Crisp "DECOY" hologram badge
    ctx.font = "900 10px QuestDisplay, system-ui, sans-serif";
    ctx.fillStyle = INK;
    roundRect(ctx, clone.x - 24, clone.y + 23, 48, 15, 5);
    ctx.fill();
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 1.5;
    roundRect(ctx, clone.x - 24, clone.y + 23, 48, 15, 5);
    ctx.stroke();
    ctx.fillStyle = "#67e8f9";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DECOY", clone.x, clone.y + 30.5);
    ctx.restore();
  }

  function drawCelOrb(ctx, ex, ey, r, baseCol, darkRimCol) {
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.fill();

    // Bottom cel-shaded shadow crescent
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = darkRimCol;
    ctx.beginPath();
    ctx.arc(ex + 2, ey + r * 0.55, r * 1.05, 0, Math.PI * 2);
    ctx.fill();

    // Top-left glossy comic highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.beginPath();
    ctx.ellipse(ex - r * 0.3, ey - r * 0.36, r * 0.42, r * 0.22, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawVisor(ctx, ex, ey, rx, ry, lensCol) {
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx + 2.5, ry + 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = lensCol;
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp white specular glint
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - rx * 0.35, ey - ry * 0.3, Math.max(1.6, ry * 0.34), 0, Math.PI * 2);
    ctx.fill();
  }

  function drawEnemyArchetype(ctx, e, ex, ey, elapsed, noMotion, isCryo) {
    const r = e.radius;
    const flash = e.flashTimer > 0;
    const charging = e.chargeTimer > 0;
    const lensCol = charging ? "#fb923c" : isCryo ? "#bae6fd" : "#38bdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    if (e.variant === "jet") {
      // Stage 2: Cel-shaded Crimson Falcon Jet
      const ang = Math.hypot(e.vx, e.vy) > 8 ? Math.atan2(e.vy, e.vx) : 0;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      if (!noMotion && !isCryo) {
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.moveTo(-r + 2, -5.5);
        ctx.lineTo(-r - 10 - Math.sin(elapsed * 28 + e.id) * 4, 0);
        ctx.lineTo(-r + 2, 5.5);
        ctx.closePath();
        ctx.fill();
      }
      // Silver side thrusters
      ctx.fillStyle = "#94a3b8";
      roundRect(ctx, -r + 1, -11, 10, 22, 3);
      ctx.fill();
      ctx.stroke();

      // Swept crimson hull
      ctx.fillStyle = flash ? "#fde047" : isCryo ? "#0284c7" : "#e11d48";
      ctx.beginPath();
      ctx.moveTo(r + 4, 0);
      ctx.lineTo(-r + 3, -r * 0.94);
      ctx.lineTo(-r * 0.42, 0);
      ctx.lineTo(-r + 3, r * 0.94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wing highlight
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(-r + 6, -r * 0.68);
      ctx.lineTo(-r + 6, -r * 0.25);
      ctx.closePath();
      ctx.fill();

      drawVisor(ctx, 3, 0, 6.5, 4, lensCol);
      ctx.restore();
      return;
    }

    if (e.variant === "prism") {
      // Stage 2: Faceted Two-Tone Amethyst Crystal Bot
      const spin = noMotion ? 0.3 : elapsed * 2.2 + e.id;
      for (let k = 0; k < 2; k++) {
        const a = spin + k * Math.PI;
        const mx = ex + Math.cos(a) * (r + 5);
        const my = ey + Math.sin(a) * (r * 0.65);
        ctx.fillStyle = "#e879f9";
        ctx.beginPath();
        ctx.arc(mx, my, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Left light facet + right deep facet
      ctx.fillStyle = flash ? "#fde047" : isCryo ? "#38bdf8" : "#9333ea";
      ctx.beginPath();
      ctx.moveTo(ex, ey - r - 1);
      ctx.lineTo(ex + r, ey);
      ctx.lineTo(ex, ey + r + 1);
      ctx.lineTo(ex - r, ey);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.26)";
      ctx.beginPath();
      ctx.moveTo(ex, ey - r - 1);
      ctx.lineTo(ex, ey + r + 1);
      ctx.lineTo(ex - r, ey);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex, ey - r - 1);
      ctx.lineTo(ex + r, ey);
      ctx.lineTo(ex, ey + r + 1);
      ctx.lineTo(ex - r, ey);
      ctx.closePath();
      ctx.stroke();

      drawVisor(ctx, ex, ey, 6, 6, lensCol);
      return;
    }

    if (e.variant === "ufo") {
      // Stage 3: Retro-Comic Saucer with glass bubble & rim lights
      ctx.fillStyle = "#6ee7b7";
      ctx.beginPath();
      ctx.arc(ex, ey - 2, r * 0.58, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc(ex - 4, ey - 7, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = flash ? "#fde047" : isCryo ? "#0284c7" : "#059669";
      ctx.beginPath();
      ctx.ellipse(ex, ey + 3, r + 4, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      for (let k = -1; k <= 1; k++) {
        ctx.fillStyle = Math.floor(elapsed * 5 + k + e.id) % 2 === 0 ? "#fde047" : "#a7f3d0";
        ctx.beginPath();
        ctx.arc(ex + k * 10, ey + 3.5, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      return;
    }

    if (e.variant === "goliath") {
      // Stage 3 Armored Bastion: Royal-Cobalt Knight Bot + Golden Side Shields
      const cracked = e.maxHp > 1 && e.hp === 1;
      if (!cracked) {
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        roundRect(ctx, ex - r - 6, ey - 12, 8, 24, 3);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      roundRect(ctx, ex + r - 2, ey - 12, 8, 24, 3);
      ctx.fill();
      ctx.stroke();

      drawCelOrb(
        ctx,
        ex,
        ey,
        r - 1,
        flash ? "#fde047" : isCryo ? "#0284c7" : "#2563eb",
        "rgba(15, 23, 42, 0.30)"
      );
      drawVisor(ctx, ex, ey + 1, 8.5, 4.2, "#fde047");
      return;
    }

    if (e.variant === "gyro") {
      // Stage 1: Shaded Copper-Brass Automaton Sphere + Tilted Ring
      drawCelOrb(
        ctx,
        ex,
        ey,
        r - 2.5,
        flash ? "#fde047" : isCryo ? "#0284c7" : "#d97706",
        "rgba(69, 26, 3, 0.34)"
      );

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(noMotion ? 0.32 : Math.sin(elapsed * 2.8 + e.id) * 0.4);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 3, r * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      drawVisor(ctx, ex, ey, 5.8, 5.8, lensCol);
      return;
    }

    // Stage 1 ("rotor"): Cel-shaded Teal Hover-Bot with twin side pods & spinning blades
    const bladeW = noMotion ? 9 : 5 + Math.abs(Math.sin(elapsed * 22 + e.id)) * 7;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.9)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex - r - 3 - bladeW, ey - 11);
    ctx.lineTo(ex - r - 3 + bladeW, ey - 11);
    ctx.moveTo(ex + r + 3 - bladeW, ey - 11);
    ctx.lineTo(ex + r + 3 + bladeW, ey - 11);
    ctx.stroke();

    ctx.fillStyle = "#64748b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    roundRect(ctx, ex - r - 5, ey - 9, 6, 12, 2.5);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, ex + r - 1, ey - 9, 6, 12, 2.5);
    ctx.fill();
    ctx.stroke();

    drawCelOrb(
      ctx,
      ex,
      ey,
      r - 2,
      flash ? "#fde047" : isCryo ? "#0284c7" : "#0d9488",
      "rgba(19, 78, 74, 0.36)"
    );
    drawVisor(ctx, ex, ey, 7.5, 4.8, lensCol);
  }

  function drawEnemies(state) {
    const isCryo = state.cryoTimer > 0;

    for (const e of state.enemies) {
      const bob = reduceMotion ? 0 : Math.sin(e.wobblePhase) * 3;
      const ex = e.x;
      const ey = e.y + bob;
      if (ex < state.cameraX - 55 || ex > state.cameraX + state.viewW + 55 || ey < state.cameraY - 55 || ey > state.cameraY + state.viewH + 55) continue;

      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 20, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Telegraphed orange plasma charge ring
      if (e.chargeTimer > 0) {
        const ratio = e.chargeTimer / 0.8;
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ex, ey, e.radius + 4 + ratio * 12, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Armored 2-HP steel ring
      if (e.armored) {
        const cracked = e.maxHp > 1 && e.hp === 1;
        ctx.strokeStyle = cracked ? "#fbbf24" : "#e2e8f0";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        if (cracked) {
          ctx.arc(ex, ey, e.radius + 3, -Math.PI * 0.65, Math.PI * 0.65);
        } else {
          ctx.arc(ex, ey, e.radius + 3, 0, Math.PI * 2);
        }
        ctx.stroke();
      }

      // Squash & stretch when hit by Megabonk Shockwave!
      if ((e.squashTimer || 0) > 0 && !reduceMotion) {
        const t = e.squashTimer / 0.28;
        ctx.translate(ex, ey);
        ctx.scale(1 + 0.18 * t, 1 - 0.14 * t);
        ctx.translate(-ex, -ey);
      }

      drawEnemyArchetype(ctx, e, ex, ey, state.elapsedSec, reduceMotion, isCryo);

      // Dizzy stun stars above stunned drones
      if ((e.stunTimer || 0) > 0) {
        for (let k = 0; k < 2; k++) {
          const sa = state.elapsedSec * 7 + k * Math.PI;
          const sx = ex + Math.cos(sa) * 14;
          const sy = ey - e.radius - 2 + Math.sin(sa) * 4;
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  function wordCard(word, isCompact, dark, font) {
    if (wordCards.has(word)) return wordCards.get(word);
    ctx.font = font;
    const w = Math.ceil(Math.max(isCompact ? 68 : 62, ctx.measureText(word).width + (isCompact ? 24 : 22)));
    const h = isCompact ? 32 : 28;
    const image = document.createElement("canvas");
    image.width = Math.ceil((w + 4) * artworkScale);
    image.height = Math.ceil((h + 7) * artworkScale);
    const label = image.getContext("2d");
    label.scale(image.width / (w + 4), image.height / (h + 7));
    label.fillStyle = INK;
    roundRect(label, 2, 4.5, w, h, 9);
    label.fill();
    label.fillStyle = dark ? "#141f35" : "#fffdf8";
    roundRect(label, 2, 2, w, h, 9);
    label.fill();
    label.strokeStyle = dark ? "#94a3b8" : INK;
    label.lineWidth = 2.2;
    label.stroke();
    label.font = font;
    label.fillStyle = dark ? "#f8fafc" : INK;
    label.textAlign = "center";
    label.textBaseline = "middle";
    label.fillText(word, 2 + w / 2, 2.5 + h / 2);
    const card = { image, w, h };
    if (wordCards.size >= 96) wordCards.delete(wordCards.keys().next().value);
    wordCards.set(word, card);
    return card;
  }

  function drawEnemyWordCards(state, theme) {
    const dark = theme === "dark", compact = state.isCompact;
    const font = compact ? "800 18px QuestDisplay, system-ui, sans-serif" : "800 16px QuestDisplay, system-ui, sans-serif";
    const style = theme + font + document.fonts.status + artworkScale;
    if (style !== labelStyle) { wordCards.clear(); labelStyle = style; }
    for (const e of state.enemies) {
      const card = wordCard(e.word, compact, dark, font);
      const ey = e.y + (reduceMotion ? 0 : Math.sin(e.wobblePhase) * 3);
      const x = Math.max(ARENA_MIN_X + 4, Math.min(ARENA_MAX_X - card.w - 4, e.x - card.w / 2));
      let y = ey - e.radius - card.h - 7;
      const sy = y - state.cameraY;
      if (sy < 6 || (state.boss && sy < 48 && Math.abs(x + card.w / 2 - state.cameraX - state.viewW / 2) < 175)) y = ey + e.radius + 8;
      if (x + card.w < state.cameraX - 4 || x > state.cameraX + state.viewW + 4 || y + card.h < state.cameraY - 6 || y > state.cameraY + state.viewH + 6) continue;
      ctx.drawImage(card.image, x - 2, y - 2, card.w + 4, card.h + 7);
    }
  }

  function drawBoss(state) {
    const boss = state.boss;
    if (!boss) return;
    const hover = reduceMotion ? 0 : Math.sin(boss.age * 4) * 5;
    const bx = boss.x;
    const by = boss.y + hover;
    const tier = boss.tier || 1;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    ctx.beginPath();
    ctx.ellipse(boss.x, boss.y + 34, 40, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    const auraCol = tier === 3 ? "#f43f5e" : tier === 2 ? "#c084fc" : "#f6c332";
    const hullCol = boss.flashTimer > 0 ? "#fca5a5" : tier === 3 ? "#1e1b4b" : tier === 2 ? "#581c87" : "#9a3412";

    ctx.strokeStyle = boss.flashTimer > 0 ? "#ffffff" : auraCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(bx, by, boss.radius + 8, 0, Math.PI * 2);
    ctx.stroke();

    if (tier >= 2) {
      for (let k = 0; k < 3; k++) {
        const a = boss.age * 1.8 + (k * Math.PI * 2) / 3;
        const ox = bx + Math.cos(a) * (boss.radius + 13);
        const oy = by + Math.sin(a) * (boss.radius * 0.7);
        ctx.fillStyle = auraCol;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.fillStyle = hullCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    const sides = tier === 3 ? 10 : tier === 2 ? 6 : 8;
    ctx.beginPath();
    for (let k = 0; k < sides; k++) {
      const a = (k * Math.PI * 2) / sides + boss.age * 0.4;
      const rad = tier === 3 && k % 2 === 1 ? boss.radius * 0.78 : boss.radius;
      const px = bx + Math.cos(a) * rad;
      const py = by + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawVisor(ctx, bx, by, 13, 9, tier === 2 ? "#38bdf8" : "#fbbf24");

    ctx.font = "900 11px QuestDisplay, system-ui, sans-serif";
    const tw = ctx.measureText(boss.title).width + 16;
    ctx.fillStyle = INK;
    roundRect(ctx, bx - tw / 2, by + boss.radius + 8, tw, 18, 6);
    ctx.fill();
    ctx.fillStyle = auraCol;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(boss.title, bx, by + boss.radius + 17.5);
    ctx.restore();
  }

  function drawProjectilesAndEffects(state) {
    for (const s of state.superEffects) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.78;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.style === "shockwave" ? 7 : s.style === "pulse" ? 6 : 12;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      if (s.style === "shockwave" && s.radius > 34) {
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.78, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const shot of state.enemyShots) {
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.fillStyle = "rgba(249, 115, 22, 0.25)";
      ctx.beginPath();
      ctx.arc(0, 0, shot.radius + 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fb923c";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, shot.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(-2, -2, shot.radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of state.projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.style === "sonic" || p.style === "crest") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.evolved ? 6.5 : 5;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, -0.95, 0.95);
        ctx.stroke();
      } else if (p.style === "laser") {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        roundRect(ctx, -p.radius * 2.1, -4, p.radius * 4.2, 8, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        roundRect(ctx, -p.radius * 1.25, -p.radius * 0.55, p.radius * 2.5, p.radius * 1.1, p.radius * 0.5);
        ctx.fill();
        ctx.stroke();
        if (p.evolved) {
          ctx.fillStyle = "#ffffff";
          roundRect(ctx, -p.radius * 0.6, -p.radius * 0.22, p.radius * 1.2, p.radius * 0.44, 3);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    for (const b of state.bossBolts) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo((b.x1 + b.x2) / 2 + 8, (b.y1 + b.y2) / 2 - 10);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const f of state.floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.4));
      ctx.font = "900 13px QuestDisplay, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function drawIntruderBorder(state) {
    if (state.mode === "grammar" || state.activeVocab?.rule !== "intruder") return;
    const vw = state.viewW || VIEW_W;
    const vh = state.viewH || VIEW_H;
    ctx.save();
    ctx.strokeStyle = "rgba(219, 39, 119, 0.85)";
    ctx.lineWidth = 4;
    roundRect(ctx, 2, 2, vw - 4, vh - 4, 11);
    ctx.stroke();
    ctx.restore();
  }

  function drawBossTopBar(state, theme) {
    const boss = state.boss;
    if (!boss) return;
    const dark = theme === "dark";
    const vw = state.viewW || VIEW_W;
    const barW = Math.min(310, vw - 24);
    const barH = 34;
    const x = vw / 2 - barW / 2;
    const y = 8;

    ctx.save();
    ctx.fillStyle = dark ? "rgba(19, 28, 48, 0.94)" : "rgba(255, 253, 248, 0.96)";
    roundRect(ctx, x, y, barW, barH, 10);
    ctx.fill();
    ctx.strokeStyle = "#c92a25";
    ctx.lineWidth = 2.5;
    roundRect(ctx, x, y, barW, barH, 10);
    ctx.stroke();

    ctx.font = "800 11px QuestDisplay, system-ui, sans-serif";
    ctx.fillStyle = dark ? "#f8fafc" : INK;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`MINI-BOSS : ${boss.title.toUpperCase()}`, x + 10, y + 4);

    ctx.textAlign = "right";
    ctx.fillStyle = dark ? "#fde047" : "#b45309";
    ctx.fillText(`${boss.hp} / ${boss.maxHp} cibles`, x + barW - 10, y + 4);

    const segGap = 6;
    const innerW = barW - 20;
    const segW = (innerW - segGap * (boss.maxHp - 1)) / boss.maxHp;
    for (let i = 0; i < boss.maxHp; i++) {
      const sx = x + 10 + i * (segW + segGap);
      ctx.fillStyle = i < boss.hp ? "#ef4444" : dark ? "#1e293b" : "#e2e8f0";
      roundRect(ctx, sx, y + 19, segW, 8, 4);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      roundRect(ctx, sx, y + 19, segW, 8, 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  return {
    preload,
    needsResize,
    dispose() {
      observer.disconnect();
      clearTiles();
      images.clear();
      wordCards.clear();
    },
    capture: motion.capture,
    getDisplayedState: () => displayedState,
    draw(simulation, theme = "light", aimState = null, alpha = 1) {
      const state = motion.sample(simulation, alpha);
      displayedState = state;
      const vw = state.viewW || VIEW_W;
      const vh = state.viewH || VIEW_H;
      if (needsResize() || vw !== viewWidth || vh !== viewHeight) sizeSurface(vw, vh);

      ctx.save();
      ctx.clearRect(0, 0, vw, vh);

      const shakeAmp = !reduceMotion && state.cameraShake > 0 ? state.cameraShake * 16 : 0;
      const sx = shakeAmp ? (Math.random() - 0.5) * shakeAmp : 0;
      const sy = shakeAmp ? (Math.random() - 0.5) * shakeAmp : 0;

      const dx = sx - state.cameraX, dy = sy - state.cameraY;
      ctx.translate(dx, dy);
      const key = state.arenaId + theme + (state.cryoTimer > 0) + Boolean(getImg("world-" + state.arenaId)?.ready);
      if (key !== backdropKey) {
        for (const paint of tiles) drawArena(paint, state, theme);
        backdropKey = key;
      }
      const left = dx * cssSize.width / vw, top = dy * cssSize.height / vh;
      if (left !== cameraLeft || top !== cameraTop) {
        backdrop.style.transform = "translate3d(" + left + "px," + top + "px,0)";
        cameraLeft = left;
        cameraTop = top;
      }
      drawGems(state);
      drawHoloClone(state);
      drawBoss(state);
      drawHero(state, aimState);
      drawEnemies(state);
      drawProjectilesAndEffects(state);
      drawEnemyWordCards(state, theme);
      ctx.restore();

      drawIntruderBorder(state);
      drawBossTopBar(state, theme);
    },
  };
}
