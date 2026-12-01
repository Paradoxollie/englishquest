/**
 * 60 FPS Canvas 2D 3/4 top-down renderer for Brewmaster: The Quest Kitchen & Lab.
 * Renders real central Overcooked Cooking/Prep islands (board, stove, pot, oven, blender),
 * 65+ food/seasoning comic icons, 4 Alchemy tables, and real English Quest heroes.
 */

import { HEROES_BY_ID, HERO_STRIDE } from "./characters.mjs";
import { KITCHEN_ITEMS, PREP_VERBS } from "./content-cafe.mjs";
import { getStageForRun } from "./campaigns.mjs";
import {
  CAULDRON_POS,
  CUSTOMER_SLOTS,
  formatTrayLabel,
  getNearestInteractTarget,
  getStationsForState,
  isStationLabelHidden,
  isStationTemporarilyRevealed,
  PREP_SLOTS,
  WORLD_H,
  WORLD_W,
} from "./engine.mjs";

const INK = "#172033";
const SHARED_IMAGES = new Map();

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

function wrapLines(ctx, text, maxW, maxLines = 2) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(" ");
    if (joined.length < text.length && lines[maxLines - 1].length > 3) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + "...";
    }
  }
  return lines;
}

export function createBrewRenderer(canvas, artMap) {
  const ctx = canvas.getContext("2d");
  const images = SHARED_IMAGES;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let lastFacingSign = 1;
  let cameraX = WORLD_W / 2;
  let cameraY = WORLD_H / 2;
  let preloadedStage = -1;

  function getImg(key) {
    if (!key) return null;
    if (images.has(key)) return images.get(key);
    const src = artMap?.[key];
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
      loaded: img.decode().then(() => { entry.ready = true; }, () => {}),
    };
    images.set(key, entry);
    return entry;
  }

  function getStride(id) {
    if (reduceMotion || HEROES_BY_ID[id]?.isQuadruped) return null;
    return getImg(`motion-${id}`);
  }

  function drawCharacter(sprite, stride, height, cycle) {
    if (stride?.ready) {
      const { columns, rows, side, ground } = HERO_STRIDE;
      const count = columns * rows;
      const frame = Math.floor(cycle * count) % count;
      const x = (frame % columns) * side;
      const y = Math.floor(frame / columns) * side;
      ctx.drawImage(stride.img, x, y, side, side, -height / 2, -height * ground, height, height);
      return true;
    }

    if (!sprite?.ready) return false;
    const width = height * (sprite.img.naturalWidth / sprite.img.naturalHeight);
    ctx.drawImage(sprite.img, -width / 2, -height, width, height);
    return true;
  }

  function kitchenArt(stage) {
    return [
      ...[...stage.mains, ...stage.mods, ...stage.sides].flatMap((id) => [`item-${id}`, `station-${id}`]),
      ...stage.preps.flatMap((id) => [`action-${id}`, `prep-${PREP_VERBS[id].kind}`]),
    ];
  }

  function preload(state) {
    const isLab = state.mode === "lab";
    const keys = [
      `hero-${state.heroId}`,
      ...state.customers.flatMap((customer) => customer ? [`face-${customer.char.id}`] : []),
      `floor-${state.mode}`, `counter-${state.mode}-top`, `counter-${state.mode}-front`,
      "station-trash", "prop-bell", "prop-tray",
      ...(isLab
        ? ["bg-lab", "station-cauldron", "item-verb-flask", "item-particle-crystal", "item-potion-ready", "prop-potion-puddle"]
        : ["bg-quays", "prop-cloche", "item-togo", "prop-puddle", ...kitchenArt(state.activeStage)]),
    ];
    return Promise.all([...keys.map((key) => getImg(key)?.loaded), getStride(state.heroId)?.loaded]);
  }

  function drawSprite(key, cx, cy, width, height = width) {
    const entry = getImg(key);
    if (!entry?.ready) return false;
    const { naturalWidth, naturalHeight } = entry.img;
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    const w = naturalWidth * scale;
    const h = naturalHeight * scale;
    ctx.drawImage(entry.img, cx - w / 2, cy - h / 2, w, h);
    return true;
  }

  function drawCoverImage(entry, x, y, width, height) {
    const { naturalWidth, naturalHeight } = entry.img;
    const scale = Math.max(width / naturalWidth, height / naturalHeight);
    const cropW = width / scale;
    const cropH = height / scale;
    ctx.drawImage(entry.img, (naturalWidth - cropW) / 2, (naturalHeight - cropH) / 2, cropW, cropH, x, y, width, height);
  }

  function fillSurface(key, x, y, width, height, radius, color) {
    const entry = getImg(key);
    roundRect(ctx, x, y, width, height, radius);
    if (!entry?.ready) {
      ctx.fillStyle = color;
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.clip();
    drawCoverImage(entry, x, y, width, height);
    ctx.restore();
  }

  function computeCamera(cssW, cssH, state) {
    const isNarrow = cssW < 620;
    const baseScale = Math.min(cssW / WORLD_W, cssH / WORLD_H);
    const zoom = isNarrow ? 1.5 : 1.0;
    const scale = baseScale * zoom;
    const visibleW = cssW / scale;
    const visibleH = cssH / scale;

    if (!isNarrow) {
      cameraX = WORLD_W / 2;
      cameraY = WORLD_H / 2;
    } else {
      const targetX = state.player.x;
      const targetY = state.player.y - 34;
      cameraX += (targetX - cameraX) * 0.16;
      cameraY += (targetY - cameraY) * 0.16;

      const halfW = visibleW / 2;
      const halfH = visibleH / 2;
      cameraX = visibleW < WORLD_W ? Math.max(halfW, Math.min(WORLD_W - halfW, cameraX)) : WORLD_W / 2;
      cameraY = visibleH < WORLD_H ? Math.max(halfH, Math.min(WORLD_H - halfH, cameraY)) : WORLD_H / 2;
    }

    const offsetX = cssW / 2 - cameraX * scale;
    const offsetY = cssH / 2 - cameraY * scale;
    return { scale, offsetX, offsetY, isNarrow, visibleW, visibleH };
  }

  function screenToWorld(clientX, clientY, state) {
    const rect = canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    const cam = computeCamera(rect.width, rect.height, state);
    return {
      x: (cssX - cam.offsetX) / cam.scale,
      y: (cssY - cam.offsetY) / cam.scale,
    };
  }

  function drawCounterBlock(mode, x, y, w, h, topCol, apronCol) {
    fillSurface(`counter-${mode}-front`, x, y + 6, w, h - 6, 8, apronCol);
    fillSurface(`counter-${mode}-top`, x, y, w, h - 14, 8, topCol);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h - 4, 8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 216, 145, .38)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 3, y + 3, w - 6, h - 20, 5);
    ctx.stroke();
  }

  function drawArenaFloor(state, dark) {
    const isLab = state.mode === "lab";
    const floorImg = getImg(isLab ? "floor-lab" : "floor-cafe");

    ctx.fillStyle = isLab ? (dark ? "#13182b" : "#222944") : (dark ? "#1b1614" : "#3a2920");
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Back windows overlooking London Quays / Royal Archives
    const bgEntry = getImg(isLab ? "bg-lab" : "bg-quays");
    const winXs = [13, 332, 651];
    winXs.forEach((wx, index) => {
      const winW = 296;
      ctx.save();
      roundRect(ctx, wx, 5, winW, 58, 7);
      ctx.clip();
      if (bgEntry?.ready) {
        const { naturalWidth, naturalHeight } = bgEntry.img;
        const span = naturalWidth / winXs.length;
        const viewH = Math.min(naturalHeight, span * 58 / winW);
        ctx.drawImage(bgEntry.img, span * index, (naturalHeight - viewH) / 2, span, viewH, wx, 5, winW, 58);
        ctx.fillStyle = dark ? "rgba(10, 16, 34, .18)" : "rgba(255, 248, 225, .04)";
        ctx.fillRect(wx, 5, winW, 58);
      } else {
        ctx.fillStyle = isLab ? "#1d2b4f" : "#38bdf8";
        ctx.fillRect(wx, 5, winW, 58);
      }
      ctx.restore();
      ctx.strokeStyle = isLab ? "#7c633f" : "#785131";
      ctx.lineWidth = 2;
      roundRect(ctx, wx, 5, winW, 58, 7);
      ctx.stroke();
    });

    // Playable floor
    if (floorImg?.ready) {
      ctx.save();
      roundRect(ctx, 118, 124, 724, 326, 12);
      ctx.clip();
      drawCoverImage(floorImg, 118, 124, 724, 326);
      if (dark) {
        ctx.fillStyle = "rgba(12, 21, 37, .22)";
        ctx.fillRect(118, 124, 724, 326);
      }
      ctx.restore();
    } else {
      ctx.save();
      roundRect(ctx, 118, 124, 724, 326, 12);
      ctx.clip();
      if (isLab) {
        const tileSize = 44;
        for (let y = 124; y < 450; y += tileSize) {
          for (let x = 118; x < 842; x += tileSize) {
            const alt = ((Math.floor((x - 118) / tileSize) + Math.floor((y - 124) / tileSize)) % 2) === 0;
            ctx.fillStyle = dark ? (alt ? "#1a2238" : "#151c30") : (alt ? "#e4e8f3" : "#d3daec");
            ctx.fillRect(x, y, tileSize, tileSize);
          }
        }
        ctx.strokeStyle = dark ? "rgba(246, 195, 50, 0.25)" : "rgba(180, 123, 4, 0.24)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(CAULDRON_POS.x, CAULDRON_POS.y + 4, 92, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const plankH = 34;
        const stageMod = state.stageIndex % 4;
        for (let y = 124; y < 450; y += plankH) {
          const row = Math.floor((y - 124) / plankH);
          const c1 = dark
            ? (stageMod === 1 ? "#1f2a22" : stageMod === 2 ? "#28211b" : "#241d18")
            : (stageMod === 1 ? "#eef5e7" : stageMod === 2 ? "#f6e7cb" : "#f3dec0");
          const c2 = dark
            ? (stageMod === 1 ? "#1a241d" : stageMod === 2 ? "#221c16" : "#1f1814")
            : (stageMod === 1 ? "#e2ecd9" : stageMod === 2 ? "#edd9b5" : "#ebd1ad");
          ctx.fillStyle = row % 2 === 0 ? c1 : c2;
          ctx.fillRect(118, y, 724, plankH);
          ctx.strokeStyle = dark ? "rgba(0,0,0,0.28)" : "rgba(115, 84, 56, 0.18)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(118, y);
          ctx.lineTo(842, y);
          ctx.stroke();
        }
        // Subtle kitchen runner mat under the central cooking islands
        ctx.fillStyle = dark ? "rgba(246, 195, 50, 0.08)" : "rgba(180, 123, 4, 0.09)";
        roundRect(ctx, 290, 232, 380, 118, 16);
        ctx.fill();
        ctx.strokeStyle = dark ? "rgba(246, 195, 50, 0.28)" : "rgba(180, 123, 4, 0.25)";
        ctx.lineWidth = 2;
        roundRect(ctx, 290, 232, 380, 118, 16);
        ctx.stroke();
      }
      ctx.restore();
    }

    const topSurf = isLab ? (dark ? "#263252" : "#64748b") : (dark ? "#593d28" : "#c79660");
    const frontApron = isLab ? (dark ? "#171f36" : "#475569") : (dark ? "#3b2719" : "#8c6138");

    drawCounterBlock(state.mode, 0, 56, WORLD_W, 74, topSurf, frontApron);
    drawCounterBlock(state.mode, 0, 152, 124, 388, topSurf, frontApron);
    drawCounterBlock(state.mode, 836, 152, 124, 388, topSurf, frontApron);
    drawCounterBlock(state.mode, 114, 442, 732, 98, topSurf, frontApron);

    if (!isLab) {
      drawSprite("prop-cloche", 68, 87, 60, 35);
      drawSprite("item-togo", 894, 87, 34, 36);
    }

    if (state.isFever) {
      const pulse = 0.45 + 0.35 * Math.sin(state.elapsedSec * 9);
      ctx.save();
      ctx.strokeStyle = `rgba(246, 195, 50, ${pulse})`;
      ctx.lineWidth = 5;
      roundRect(ctx, 122, 128, 716, 316, 10);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFoodShape(cx, cy, itemMeta, scale = 1) {
    if (!itemMeta) return;
    if (drawSprite(`item-${itemMeta.id}`, cx, cy, 40 * scale)) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const ic = itemMeta.icon || itemMeta.id;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // --- DRINKS ---
    if (ic === "tea" || ic === "coffee" || ic === "cocoa") {
      ctx.fillStyle = ic === "tea" ? "#ecfdf5" : "#fff8e7";
      roundRect(ctx, -12, -9, 21, 19, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, 0, 5, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.ellipse(-1.5, -6, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (ic === "tea") {
        ctx.strokeStyle = "#16a34a";
        ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(3, 5); ctx.stroke();
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(1, 3, 5, 5);
      } else if (ic === "cocoa") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(-4, -6, 2.6, 0, Math.PI * 2); ctx.arc(2, -6, 2.3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = "#cbd5e1";
        ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(-2, -16, -4, -18); ctx.moveTo(2, -12); ctx.quadraticCurveTo(4, -16, 2, -18); ctx.stroke();
      }
    } else if (ic === "lemonade" || ic === "juice" || ic === "water" || ic === "smoothie") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.moveTo(-10, -11); ctx.lineTo(10, -11); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (ic === "smoothie" || ic === "lemonade" || ic === "juice") {
        ctx.strokeStyle = ic === "smoothie" ? "#ffffff" : "#ef4444";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(7, -18); ctx.stroke();
      }
      if (ic === "lemonade") {
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(-8, -11, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (ic === "water") {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath(); ctx.ellipse(-3, -2, 2.5, 6, 0, 0, Math.PI * 2); ctx.fill();
      }
    // --- BAKERY ---
    } else if (ic === "bread" || ic === "dough") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ic === "bread") {
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-2, 4); ctx.moveTo(1, -7); ctx.lineTo(5, 4); ctx.moveTo(7, -5); ctx.lineTo(10, 2); ctx.stroke();
      } else {
        ctx.strokeStyle = "#d97706";
        ctx.beginPath(); ctx.arc(0, 1, 6, 0.2, Math.PI * 1.4); ctx.stroke();
      }
    } else if (ic === "toast") {
      ctx.fillStyle = "#b45309";
      roundRect(ctx, -12, -11, 24, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde68a";
      roundRect(ctx, -9, -8, 18, 16, 4); ctx.fill();
    } else if (ic === "croissant") {
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(0, 6, 15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.quadraticCurveTo(0, -1, -14, 1);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(-4, 0); ctx.moveTo(5, -8); ctx.lineTo(4, 0); ctx.stroke();
    } else if (ic === "brownie") {
      ctx.fillStyle = "#5c260d";
      roundRect(ctx, -12, -9, 24, 18, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(-6, -4, 4, 4); ctx.fillRect(2, 1, 4, 4);
    } else if (ic === "pancake") {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.ellipse(0, 6, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(-4, -5, 8, 5); ctx.strokeRect(-4, -5, 8, 5);
    } else if (ic === "waffle") {
      ctx.fillStyle = "#eab308";
      roundRect(ctx, -13, -10, 26, 20, 5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5, -10); ctx.lineTo(-5, 10); ctx.moveTo(5, -10); ctx.lineTo(5, 10);
      ctx.moveTo(-13, -3); ctx.lineTo(13, -3); ctx.moveTo(-13, 4); ctx.lineTo(13, 4);
      ctx.stroke();
    } else if (ic === "cake") {
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.moveTo(-13, 10); ctx.lineTo(13, 10); ctx.lineTo(13, -4); ctx.lineTo(-13, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, -4); ctx.lineTo(10, -10); ctx.lineTo(-10, -6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(2, -10, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "pie") {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.ellipse(0, 2, 15, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fef3c7"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(9, 7); ctx.moveTo(9, -3); ctx.lineTo(-9, 7); ctx.stroke();
    } else if (ic === "cookie") {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#451a03";
      [[-5, -4], [4, -5], [-3, 5], [5, 3], [0, 0]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (ic === "sandwich") {
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(14, 9); ctx.lineTo(0, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(10, 4); ctx.stroke();
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
    // --- PROTEINS & MAINS ---
    } else if (ic === "egg") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(0, 1, 14, 11, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.arc(-1, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "omelette") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(0, 6, 15, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(-5, -2, 3, 3); ctx.fillRect(3, 0, 3, 3);
    } else if (ic === "cheese") {
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath(); ctx.moveTo(-14, 9); ctx.lineTo(14, 9); ctx.lineTo(14, -7); ctx.lineTo(-14, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.arc(-3, 5, 2.5, 0, Math.PI * 2); ctx.arc(7, 3, 3, 0, Math.PI * 2); ctx.arc(4, -2, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "sausage") {
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 6.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fca5a5";
      ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(-2, 3); ctx.moveTo(2, -3); ctx.lineTo(6, 1); ctx.stroke();
    } else if (ic === "chicken") {
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, 4, -2, 12, 5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#c2410c";
      ctx.beginPath(); ctx.ellipse(-4, 0, 11, 8, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "steak") {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 10, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fecaca"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(4, 3); ctx.moveTo(0, -5); ctx.lineTo(8, 1); ctx.stroke();
    } else if (ic === "fish" || ic === "salmon") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.ellipse(-2, 0, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-8, -2, 1.8, 0, Math.PI * 2); ctx.fill();
      if (ic === "salmon") {
        ctx.strokeStyle = "#fff1f2"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(-1, 5); ctx.moveTo(3, -5); ctx.lineTo(5, 5); ctx.stroke();
      }
    } else if (ic === "shrimp") {
      ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 1, 8, -0.3, Math.PI * 1.45); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 1, 11, -0.3, Math.PI * 1.45); ctx.stroke();
    } else if (ic === "soup" || ic === "porridge" || ic === "pasta" || ic === "rice" || ic === "salad" || ic === "sauce") {
      ctx.fillStyle = "#fff8e7";
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ic === "rice") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0, false); ctx.fill(); ctx.stroke();
      } else if (ic === "salad") {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(-5, -1, 2.5, 0, Math.PI * 2); ctx.arc(5, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (ic === "pasta") {
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-3, -1, 5, 0, Math.PI); ctx.arc(3, -1, 5, 0, Math.PI); ctx.stroke();
      }
    } else if (ic === "pizza") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, 10); ctx.lineTo(-13, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b45309";
      roundRect(ctx, -13, 7, 26, 4, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(0, -3, 2.8, 0, Math.PI * 2); ctx.arc(-4, 4, 2.4, 0, Math.PI * 2); ctx.arc(5, 3, 2.4, 0, Math.PI * 2); ctx.fill();
    // --- VEGETABLES ---
    } else if (ic === "carrot") {
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(6, -10); ctx.lineTo(11, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(8, -7); ctx.lineTo(14, -13); ctx.moveTo(9, -7); ctx.lineTo(14, -6); ctx.stroke();
    } else if (ic === "potato") {
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.ellipse(0, 1, 14, 9.5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-6, -2, 2.5, 2.5); ctx.fillRect(4, 2, 2.5, 2.5); ctx.fillRect(1, -4, 2, 2);
    } else if (ic === "tomato") {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-6, -6); ctx.lineTo(6, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "onion" || ic === "beetroot" || ic === "radish") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.arc(0, 3, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (ic === "radish") {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 8, 5, 0, Math.PI, false); ctx.fill();
      }
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(-4, -14); ctx.moveTo(0, -7); ctx.lineTo(4, -14); ctx.stroke();
    } else if (ic === "mushroom") {
      ctx.fillStyle = "#fef3c7";
      roundRect(ctx, -5, 0, 10, 11, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.beginPath(); ctx.arc(0, 1, 13, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath(); ctx.arc(-5, -5, 2, 0, Math.PI * 2); ctx.arc(4, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "cucumber" || ic === "leek") {
      ctx.fillStyle = ic === "leek" ? "#f8fafc" : "#15803d";
      roundRect(ctx, -14, -5, 28, 10, 5); ctx.fill(); ctx.stroke();
      if (ic === "leek") {
        ctx.fillStyle = "#22c55e";
        roundRect(ctx, 2, -6, 13, 12, 4); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = "#bbf7d0";
        ctx.beginPath(); ctx.arc(-11, 0, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (ic === "lettuce" || ic === "cabbage" || ic === "spinach") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath();
      ctx.arc(-5, 1, 8, 0, Math.PI * 2); ctx.arc(5, 1, 8, 0, Math.PI * 2); ctx.arc(0, -4, 8, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#dcfce7"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 6, 0.3, Math.PI * 1.2); ctx.stroke();
    } else if (ic === "corn") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(0, -1, 7, 13, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(-10, -2); ctx.lineTo(-2, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(10, -2); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "pea") {
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.ellipse(0, 1, 15, 7, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#86efac";
      [-7, 0, 7].forEach((dx) => { ctx.beginPath(); ctx.arc(dx, 1 - dx * 0.18, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    } else if (ic === "bean") {
      ctx.fillStyle = "#78350f";
      [[-6, -3], [6, -2], [0, 6]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.ellipse(dx, dy, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (ic === "avocado") {
      ctx.fillStyle = "#15803d";
      ctx.beginPath(); ctx.ellipse(0, 1, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#bef264";
      ctx.beginPath(); ctx.ellipse(0, 1, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.arc(0, 4, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // --- FRUITS ---
    } else if (ic === "banana") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-13, 5); ctx.quadraticCurveTo(0, 14, 13, -6); ctx.quadraticCurveTo(3, 3, -13, 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "pear") {
      ctx.fillStyle = "#84cc16";
      ctx.beginPath(); ctx.arc(0, 5, 9, 0, Math.PI * 2); ctx.arc(0, -4, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(2, -14); ctx.stroke();
    } else if (ic === "lemon") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 8.5, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath(); ctx.arc(-4, -3, 2, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "cherry") {
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(0, -11); ctx.lineTo(6, 4); ctx.stroke();
      ctx.strokeStyle = INK; ctx.fillStyle = "#be123c";
      ctx.beginPath(); ctx.arc(-6, 6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(6, 6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "grape") {
      ctx.strokeStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, -7); ctx.stroke();
      ctx.strokeStyle = INK; ctx.fillStyle = "#9333ea";
      [[-5, -4], [0, -4], [5, -4], [-3, 2], [3, 2], [0, 8]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (ic === "strawberry") {
      ctx.fillStyle = "#e11d48";
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(0, -11, 10, -4); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, -6); ctx.lineTo(0, -11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(-3, -1, 1.8, 2); ctx.fillRect(2, 0, 1.8, 2); ctx.fillRect(-1, 5, 1.8, 2);
    } else if (ic === "kiwi") {
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#84cc16";
      ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ecfccb";
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      for (let a = 0; a < 6; a++) {
        ctx.beginPath(); ctx.arc(Math.cos(a * 1.05) * 6, Math.sin(a * 1.05) * 6, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (ic === "melon") {
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.arc(0, -2, 14, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(0, -2, 10.5, 0, Math.PI, false); ctx.closePath(); ctx.fill();
    // --- MODIFIERS, HERBS, SPICES ---
    } else if (ic === "milk") {
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, -9, -8, 18, 20, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(0, -14); ctx.lineTo(9, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-8, -1, 16, 6);
    } else if (ic === "cream") {
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath(); ctx.moveTo(-11, 10); ctx.quadraticCurveTo(-12, -2, 0, -12); ctx.quadraticCurveTo(12, -2, 11, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "honey" || ic === "jam") {
      ctx.fillStyle = ic === "honey" ? "#f59e0b" : "#e11d48";
      roundRect(ctx, -10, -7, 20, 19, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ic === "honey" ? "#fef08a" : "#fda4af";
      roundRect(ctx, -11, -12, 22, 6, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-6, 0, 12, 6);
    } else if (ic === "sugar") {
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, -11, -3, 11, 11, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, 1, -1, 11, 11, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, -5, -12, 11, 11, 2); ctx.fill(); ctx.stroke();
    } else if (ic === "ice") {
      ctx.fillStyle = "#7dd3fc"; ctx.strokeStyle = "#0369a1";
      roundRect(ctx, -12, -10, 12, 12, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, 0, -4, 12, 12, 2); ctx.fill(); ctx.stroke();
    } else if (ic === "butter") {
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.ellipse(0, 7, 15, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      roundRect(ctx, -11, -5, 22, 11, 2); ctx.fill(); ctx.stroke();
    } else if (ic === "salt" || ic === "pepper") {
      ctx.fillStyle = ic === "salt" ? "#f8fafc" : "#334155";
      roundRect(ctx, -8, -5, 16, 17, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath(); ctx.arc(0, -6, 7, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "garlic") {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(13, -3, 10, 9); ctx.quadraticCurveTo(0, 13, -10, 9); ctx.quadraticCurveTo(-13, -3, 0, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(-4, 0, -3, 10); ctx.moveTo(0, -11); ctx.quadraticCurveTo(4, 0, 3, 10); ctx.stroke();
    } else if (ic === "oil" || ic === "vinegar" || ic === "bottle") {
      ctx.fillStyle = itemMeta.color;
      roundRect(ctx, -8, -4, 16, 16, 5); ctx.fill(); ctx.stroke();
      roundRect(ctx, -3.5, -13, 7, 10, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b45309";
      ctx.fillRect(-3.5, -15, 7, 3);
    } else if (ic === "olive") {
      ctx.fillStyle = "#65a30d";
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 8.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(-6, -2, 3, 0, Math.PI * 2); ctx.fill();
    } else if (ic === "flour") {
      ctx.fillStyle = "#fef3c7";
      roundRect(ctx, -10, -7, 20, 19, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(-9, -13); ctx.lineTo(9, -13); ctx.lineTo(7, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "chili") {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.moveTo(-10, -8); ctx.quadraticCurveTo(2, -6, 11, 10); ctx.quadraticCurveTo(-5, 10, -10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-13, -13); ctx.stroke();
    } else if (ic === "ginger") {
      ctx.fillStyle = "#ca8a04";
      ctx.beginPath(); ctx.ellipse(-4, 2, 8, 6, 0.2, 0, Math.PI * 2); ctx.ellipse(5, -2, 7, 5, -0.4, 0, Math.PI * 2); ctx.ellipse(4, 6, 6, 4, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "mint" || ic === "basil") {
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.ellipse(-5, 1, 7, 10, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(6, 1, 7, 10, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "cinnamon") {
      ctx.fillStyle = "#92400e";
      ctx.save(); ctx.rotate(-0.35); roundRect(ctx, -13, -5, 26, 5, 2); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(0.2); roundRect(ctx, -13, 1, 26, 5, 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (ic === "mustard") {
      ctx.fillStyle = "#eab308";
      roundRect(ctx, -7, -5, 14, 17, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(0, -14); ctx.lineTo(5, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (ic === "nut") {
      ctx.fillStyle = "#92400e";
      ctx.beginPath(); ctx.ellipse(-5, 2, 7, 5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(6, -2, 7, 5, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // --- CONTAINERS (HOUSE & HOME) ---
    } else if (ic === "teacup") {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.ellipse(0, 9, 14, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      roundRect(ctx, -10, -7, 19, 15, 5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, 0, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    } else if (ic === "glass") {
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.lineTo(7, 12); ctx.lineTo(-7, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.fillRect(-4, -8, 3, 16);
    } else if (ic === "bowl_item") {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(0, -2, 14, 0, Math.PI, false); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffedd5";
      ctx.beginPath(); ctx.ellipse(0, -2, 14, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (ic === "plate_item") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
    } else if (ic === "jug_item") {
      ctx.fillStyle = "#2563eb";
      roundRect(ctx, -9, -8, 17, 20, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-14, -11); ctx.lineTo(-8, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 1, 5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    } else {
      // Apple / peach / plum / apricot round fruit fallback
      ctx.fillStyle = itemMeta.color;
      ctx.beginPath(); ctx.arc(0, 1, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.ellipse(4, -10, 5, 3, -0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawStationIcon(st, hidden) {
    const cx = st.x;
    const cy = hidden ? st.y + 2 : st.y - 8;

    if (st.kind === "trash") {
      if (drawSprite("station-trash", cx, cy - 3, 43, 42)) return;
      ctx.fillStyle = "#64748b";
      roundRect(ctx, cx - 18, cy - 16, 36, 30, 6);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - 18, cy - 16, 36, 30, 6);
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      roundRect(ctx, cx - 21, cy - 21, 42, 8, 4);
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (st.kind === "verb") {
      if (drawSprite("item-verb-flask", cx, cy - 4, 51, 42)) return;
      ctx.fillStyle = "#94a3b8";
      roundRect(ctx, cx - 10, cy - 27, 20, 10, 3);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, cx - 10, cy - 27, 20, 10, 3);
      ctx.stroke();
      ctx.fillStyle = "#b45309";
      roundRect(ctx, cx - 7, cy - 31, 14, 5, 2);
      ctx.fill();
      ctx.fillStyle = st.color || "#1d4ed8";
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 12);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 12);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      roundRect(ctx, cx - 25, cy - 13, 50, 8, 4);
      ctx.fill();
      return;
    }

    if (st.kind === "particle") {
      if (drawSprite("item-particle-crystal", cx, cy - 4, 50, 42)) return;
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 29);
      ctx.lineTo(cx + 12, cy - 18);
      ctx.lineTo(cx - 12, cy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = st.color || "#a21caf";
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 8);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - 32, cy - 18, 64, 34, 8);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      roundRect(ctx, cx - 25, cy - 13, 50, 8, 4);
      ctx.fill();
      return;
    }

    // Kitchen stations (drink, snack, mod) — bigger clean tile when Image-Only mastery is active!
    const tileW = hidden ? 64 : 56;
    const tileH = hidden ? 54 : 42;
    const tileY = hidden ? st.y - 26 : cy - 23;
    ctx.fillStyle = hidden ? "#fffdf5" : "#fff8e7";
    roundRect(ctx, cx - tileW / 2, tileY, tileW, tileH, 11);
    ctx.fill();
    ctx.strokeStyle = hidden ? "#d97706" : INK;
    ctx.lineWidth = hidden ? 3 : 2.5;
    roundRect(ctx, cx - tileW / 2, tileY, tileW, tileH, 11);
    ctx.stroke();
    const centerY = tileY + tileH / 2;
    if (hidden || !drawSprite(`station-${st.value}`, cx, centerY, 51, 37)) {
      drawFoodShape(cx, centerY, KITCHEN_ITEMS[st.value], hidden ? 1.21 : 0.94);
    }
  }

  function drawPrepApparatus(st, active) {
    const { x, y, prepKind: kind, color } = st;
    if (drawSprite(`action-${st.value}`, x, y - 6, 62, 46) ||
        drawSprite(`prep-${kind}`, x, y - 6, 62, 46)) return;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    if (kind === "board" || kind === "knife" || kind === "peeler") {
      ctx.fillStyle = "#fef3c7";
      roundRect(ctx, x - 24, y - 16, 48, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(x - 14, y - 2); ctx.lineTo(x + 12, y - 12); ctx.lineTo(x + 15, y - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (kind === "peeler") {
        ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x - 8, y - 8, 5, 0, Math.PI * 1.3); ctx.stroke();
      }
    } else if (kind === "oven" || kind === "toaster") {
      ctx.fillStyle = kind === "toaster" ? "#cbd5e1" : "#f97316";
      roundRect(ctx, x - 22, y - 15, 44, 20, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = kind === "toaster" ? "#d97706" : "#fde047";
      roundRect(ctx, x - 14, y - 11, 28, 11, 3); ctx.fill(); ctx.stroke();
    } else if (kind === "kettle" || kind === "jug") {
      ctx.fillStyle = kind === "kettle" ? "#ef4444" : "#0284c7";
      roundRect(ctx, x - 15, y - 16, 28, 22, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 13, y - 5, 6, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 15, y - 13); ctx.lineTo(x - 22, y - 17); ctx.lineTo(x - 15, y - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === "blender" || kind === "jar") {
      ctx.fillStyle = "#e0f2fe";
      roundRect(ctx, x - 12, y - 20, 24, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      roundRect(ctx, x - 10, y - 10, 20, 12, 3); ctx.fill();
    } else if (kind === "colander" || kind === "sieve" || kind === "grater") {
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.arc(x, y - 5, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      for (let gx = -8; gx <= 8; gx += 8) {
        for (let gy = -9; gy <= 1; gy += 6) {
          ctx.beginPath(); ctx.arc(x + gx, y + gy, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (kind === "shaker" || kind === "brush" || kind === "roller" || kind === "whisk" || kind === "mortar") {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(x, y - 5, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      roundRect(ctx, x - 11, y - 10, 22, 10, 4); ctx.fill(); ctx.stroke();
    } else {
      // pot / pan / steamer / bowl / plate
      ctx.fillStyle = kind === "pan" ? "#1e293b" : "#f59e0b";
      ctx.beginPath(); ctx.arc(x, y - 6, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (kind === "pan") {
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x + 15, y - 6); ctx.lineTo(x + 28, y - 11); ctx.stroke();
      }
      ctx.fillStyle = active ? "#f97316" : color;
      ctx.beginPath(); ctx.arc(x, y - 6, 11, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPrepStation(st, state, nearest) {
    const slot = state.prepSlots[st.prepIdx];
    const isHighlighted = nearest?.kind === "station" && nearest.station.id === st.id;
    const hidden = isStationLabelHidden(state, st);
    const revealed = isStationTemporarilyRevealed(state, st);
    const { x, y } = st;

    // Ground shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
    ctx.beginPath();
    ctx.ellipse(x, y + 24, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHighlighted || revealed) {
      ctx.strokeStyle = revealed ? "#38bdf8" : "#f6c332";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 44, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    fillSurface("counter-cafe-front", x - 34, y - 16, 68, 40, 10, "#895e3e");
    fillSurface("counter-cafe-top", x - 34, y - 22, 68, 34, 10, "#e9c496");
    ctx.strokeStyle = hidden ? "#f59e0b" : INK;
    ctx.lineWidth = 3;
    roundRect(ctx, x - 34, y - 22, 68, 46, 10);
    ctx.stroke();

    drawPrepApparatus(st, Boolean(slot?.itemId));

    // Active food cooking / ready on the island!
    if (slot?.itemId) {
      drawFoodShape(x, y - 10, KITCHEN_ITEMS[slot.itemId], 0.85);
      if (!slot.ready) {
        ctx.fillStyle = "#0f172a";
        roundRect(ctx, x - 28, y - 38, 56, 9, 4);
        ctx.fill();
        ctx.fillStyle = "#f6c332";
        roundRect(ctx, x - 26, y - 36, 52 * slot.progress, 5, 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#22c55e";
        roundRect(ctx, x - 28, y - 42, 56, 16, 6);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        roundRect(ctx, x - 28, y - 42, 56, 16, 6);
        ctx.stroke();
        ctx.font = "800 9.5px QuestDisplay, system-ui, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("READY!", x, y - 34);
      }
    }

    // Progressive Fade-Out: hide text pill once mastered (wordHits >= 2)!
    if (!hidden) {
      ctx.save();
      ctx.font = "900 11px QuestDisplay, system-ui, sans-serif";
      const tw = Math.max(66, ctx.measureText(st.label).width + 16);
      ctx.fillStyle = revealed ? "#bdeaff" : (isHighlighted ? "#f6c332" : "#fff3d4");
      roundRect(ctx, x - tw / 2, y + 13, tw, 20, 7);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, x - tw / 2, y + 13, tw, 20, 7);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(st.label, x, y + 23.5);
      ctx.restore();
    }
  }

  function drawStations(state, nearest) {
    const stations = getStationsForState(state);
    for (const st of stations) {
      if (st.id === "cauldron" || st.kind === "prep") continue;
      const isHighlighted = nearest?.kind === "station" && nearest.station.id === st.id;
      const hidden = isStationLabelHidden(state, st);
      const revealed = isStationTemporarilyRevealed(state, st);

      if (isHighlighted || revealed) {
        ctx.save();
        ctx.strokeStyle = revealed ? "#38bdf8" : "#f6c332";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 35 + Math.sin(state.elapsedSec * 10) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      drawStationIcon(st, hidden);

      if (!hidden) {
        ctx.save();
        const label = st.label;
        const fontSize = label.length > 9 ? 9.5 : label.length > 7 ? 10.5 : 11.5;
        ctx.font = `800 ${fontSize}px QuestDisplay, system-ui, sans-serif`;
        const textW = Math.min(102, Math.max(58, ctx.measureText(label).width + 14));
        ctx.fillStyle = revealed ? "#0284c7" : (isHighlighted ? "#f6c332" : "#172033");
        roundRect(ctx, st.x - textW / 2, st.y + 10, textW, 19, 6);
        ctx.fill();
        ctx.strokeStyle = isHighlighted ? INK : (revealed ? "#bae6fd" : "#475569");
        ctx.lineWidth = 1.5;
        roundRect(ctx, st.x - textW / 2, st.y + 10, textW, 19, 6);
        ctx.stroke();
        ctx.fillStyle = isHighlighted && !revealed ? INK : "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, st.x, st.y + 19.5, textW - 8);
        ctx.restore();
      }
    }
  }

  function drawCauldron(state, nearest) {
    if (state.mode !== "lab") return;
    const { x, y } = CAULDRON_POS;
    const isHighlighted = nearest?.kind === "station" && nearest.station.id === "cauldron";

    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 44, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHighlighted || state.cauldron.boomFlash > 0 || state.cauldron.brewFlash > 0) {
      ctx.strokeStyle = state.cauldron.boomFlash > 0 ? "#ee5e4d" : state.cauldron.brewFlash > 0 ? "#f6c332" : "#5bd39a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 52, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!drawSprite("station-cauldron", x, y, 100, 92)) {
      ctx.fillStyle = state.cauldron.boomFlash > 0 ? "#dc2626" : "#1e293b";
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 38, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 35, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const liquidColor = state.cauldron.boomFlash > 0
        ? "#ef4444"
        : state.cauldron.brewFlash > 0
          ? "#fde047"
          : (state.cauldron.verb || state.cauldron.particle)
            ? "#34d399"
            : "#10b981";
      ctx.fillStyle = liquidColor;
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let b = 0; b < 3; b++) {
        const phase = (state.elapsedSec * 2 + b * 0.33) % 1;
        const bx = x - 14 + b * 14 + Math.sin(state.elapsedSec * 4 + b) * 4;
        const by = y - 14 - phase * 24;
        ctx.fillStyle = `rgba(167, 243, 208, ${0.8 - phase * 0.7})`;
        ctx.beginPath();
        ctx.arc(bx, by, 4.5 - phase * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.save();
    const vTxt = state.cauldron.verb || "?";
    const pTxt = state.cauldron.particle || "?";
    const pillW = 148;
    const py = y - 48;
    ctx.fillStyle = "rgba(19, 28, 48, 0.94)";
    roundRect(ctx, x - pillW / 2, py, pillW, 24, 8);
    ctx.fill();
    ctx.strokeStyle = state.cauldron.verb || state.cauldron.particle ? "#5bd39a" : "#475569";
    ctx.lineWidth = 2;
    roundRect(ctx, x - pillW / 2, py, pillW, 24, 8);
    ctx.stroke();
    ctx.font = "800 10.5px QuestDisplay, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = state.cauldron.verb ? "#60a5fa" : "#94a3b8";
    ctx.fillText(vTxt, x - 40, py + 12.5, 56);
    ctx.fillStyle = "#f6c332";
    ctx.fillText("+", x, py + 12.5);
    ctx.fillStyle = state.cauldron.particle ? "#f0abfc" : "#94a3b8";
    ctx.fillText(pTxt, x + 40, py + 12.5, 56);
    ctx.restore();
  }

  function drawPuddles(state) {
    for (const pd of state.puddles) {
      const alpha = Math.min(1, pd.life / 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (drawSprite(pd.kind === "potion" ? "prop-potion-puddle" : "prop-puddle", pd.x, pd.y, pd.radius * 2.2, pd.radius * 1.38)) {
        ctx.restore();
        continue;
      }
      ctx.fillStyle = pd.kind === "potion" ? "#a855f7" : "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.radius + 3, pd.radius * 0.62, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(pd.x - 6, pd.y - 4, 9, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.radius + 3, pd.radius * 0.62, 0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "800 9px QuestDisplay, system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText("SLIP!", pd.x, pd.y + 3);
      ctx.restore();
    }
  }

  function drawRoamer(state) {
    const r = state.roamer;
    if (!r) return;
    const stride = getStride(r.charId);
    if (r.warnTimer > 0) {
      const blink = Math.sin(state.elapsedSec * 16) > 0;
      ctx.save();
      ctx.strokeStyle = blink ? "#f6c332" : "#ef4444";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(138, r.y);
      ctx.lineTo(822, r.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const badgeX = r.dir > 0 ? 168 : 792;
      ctx.fillStyle = "#f6c332";
      roundRect(ctx, badgeX - 44, r.y - 12, 88, 24, 7);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, badgeX - 44, r.y - 12, 88, 24, 7);
      ctx.stroke();
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(r.dir > 0 ? `${r.charId.toUpperCase()} >>` : `<< ${r.charId.toUpperCase()}`, badgeX, r.y + 0.5);
      ctx.restore();
      return;
    }

    const entry = getImg(`hero-${r.charId}`);
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 18, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    const bob = reduceMotion || stride?.ready ? 0 : Math.abs(Math.sin(state.elapsedSec * 14)) * 4;
    const height = HEROES_BY_ID[r.charId]?.isQuadruped ? 48 : 80;
    const cycle = state.elapsedSec * r.speed * 13.5 / (330 * Math.PI * 2);
    ctx.translate(r.x, r.y + 16 - bob);
    ctx.scale(r.dir, 1);
    drawCharacter(entry, stride, height, cycle);
    ctx.restore();
  }

  function drawCustomers(state, nearest, dark) {
    for (const slot of CUSTOMER_SLOTS) {
      const c = state.customers[slot.slot];
      const isTargeted = nearest?.kind === "customer" && nearest.slot === slot.slot;
      ctx.save();
      ctx.fillStyle = isTargeted ? "#f6c332" : (dark ? "#2e3c59" : "#fff8e7");
      roundRect(ctx, slot.x - 30, 114, 60, 12, 5);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, slot.x - 30, 114, 60, 12, 5);
      ctx.stroke();
      ctx.restore();
      const bellLift = state.bellBounce?.[slot.slot] > 0
        ? Math.sin((state.bellBounce[slot.slot] / 0.55) * Math.PI) * 9
        : 0;
      const bellScale = state.bellBounce?.[slot.slot] > 0 ? 1.2 : 1.0;
      drawSprite("prop-bell", slot.x + 44, 104 - bellLift, 22 * bellScale, 19 * bellScale);
      if (c?.isVip) {
        drawSprite("prop-cloche", slot.x - 46, 103, 28, 17);
      }

      if (!c) continue;
      const slideIn = c.leaving ? 1 - (1 - c.leaveTimer / 0.65) : c.enterAnim;
      const bob = Math.sin(state.elapsedSec * 4 + slot.slot) * 2;
      const cx = slot.x;
      const cy = 88 + (1 - slideIn) * -18 + bob;

      ctx.save();
      ctx.globalAlpha = c.leaving ? Math.max(0.15, slideIn) : Math.min(1, 0.65 + slideIn * 0.35);

      const faceImg = getImg(`face-${c.char.id}`);
      const rad = 24;
      ctx.fillStyle = c.isVip ? "#fef08a" : "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      if (faceImg?.ready) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(faceImg.img, cx - (rad - 2), cy - (rad - 2), (rad - 2) * 2, (rad - 2) * 2);
        ctx.restore();
      }
      ctx.strokeStyle = c.isVip ? "#f6c332" : (isTargeted ? "#3ec6e8" : INK);
      ctx.lineWidth = c.isVip || isTargeted ? 4 : 3;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = c.isVip ? "#f6c332" : "#172033";
      roundRect(ctx, cx - 34, cy + 16, 68, 16, 5);
      ctx.fill();
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      ctx.fillStyle = c.isVip ? INK : "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c.isVip ? `VIP ${c.char.name}` : c.char.name, cx, cy + 24.5);

      const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
      const barW = 72;
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, cx - barW / 2, cy + 35, barW, 7, 3);
      ctx.fill();
      ctx.fillStyle = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#f59e0b" : "#ef4444";
      if (ratio > 0.02) {
        roundRect(ctx, cx - barW / 2 + 1, cy + 36, (barW - 2) * ratio, 5, 2);
        ctx.fill();
      }

      const displayMsg = c.reactTimer > 0 && c.reactText ? c.reactText : c.order.activePrompt;
      const bubbleW = 244;
      const isLongMsg = displayMsg.length > 34;
      ctx.font = isLongMsg ? "800 10px QuestText, system-ui, sans-serif" : "800 11px QuestText, system-ui, sans-serif";
      const lineH = isLongMsg ? 12 : 14;
      const lines = wrapLines(ctx, displayMsg, bubbleW - 16, 3);
      const bubbleH = 12 + lines.length * lineH;
      const bx = cx - bubbleW / 2;
      const by = Math.max(4, cy - rad - bubbleH - 4);

      ctx.fillStyle =
        c.reactTimer > 0 && c.reactTone === "bad"
          ? "#fef2f2"
          : c.reactTimer > 0 && c.reactTone === "ok"
            ? "#ecfdf5"
            : c.order.hasTwisted
              ? "#fef9c3"
              : c.order.isOrderedRecipe && !c.isVip
                ? "#eff6ff"
                : "#ffffff";
      roundRect(ctx, bx, by, bubbleW, bubbleH, 9);
      ctx.fill();
      ctx.strokeStyle =
        c.reactTimer > 0 && c.reactTone === "bad"
          ? "#dc2626"
          : c.isVip
            ? "#d97706"
            : c.order.isOrderedRecipe
              ? "#2563eb"
              : INK;
      ctx.lineWidth = 2.5;
      roundRect(ctx, bx, by, bubbleW, bubbleH, 9);
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, cx, by + 6 + idx * lineH);
      });

      ctx.restore();
    }
  }

  function drawHeldItem(state, hx, hy, facingSign) {
    const tray = state.player.tray;
    const hasAnything =
      state.mode === "lab"
        ? Boolean(tray.verb || tray.particle || tray.potion)
        : Boolean(tray.drink || tray.snack);
    if (!hasAnything) return;

    const tx = hx + facingSign * 26;
    const ty = hy - 14;

    ctx.save();
    if (!drawSprite("prop-tray", tx, ty + 7, 48, 23)) {
      ctx.fillStyle = state.mode === "lab" ? "#1e293b" : "#987145";
      ctx.beginPath();
      ctx.ellipse(tx, ty + 8, 23, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (state.mode === "cafe") {
      if (tray.drink) {
        drawFoodShape(tray.snack ? tx - 7 : tx, ty - 4, KITCHEN_ITEMS[tray.drink], 0.72);
        if (tray.prep || (tray.preps && tray.preps.length)) {
          const stepsDone = tray.preps?.length || 1;
          const ringX = tray.snack ? tx - 7 : tx;
          const ringY = ty - 4;
          // Golden sparkle ring (double emerald+gold halo when 2 sequential recipe steps are completed!)
          if (stepsDone >= 2) {
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(ringX, ringY, 14.5, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ringX, ringY, 11.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (tray.snack) {
        drawFoodShape(tray.drink ? tx + 11 : tx, ty - 3, KITCHEN_ITEMS[tray.snack], 0.62);
      }
      const mods = Object.keys(tray.mods).filter((id) => tray.mods[id]);
      mods.slice(0, 3).forEach((id, i) => {
        drawFoodShape(tx + 14 - 14 * i, ty + 6, KITCHEN_ITEMS[id], 0.39);
      });
    } else if (tray.potion) {
      if (!drawSprite("item-potion-ready", tx, ty - 5, 28)) {
        ctx.fillStyle = tray.potion.color;
        ctx.beginPath();
        ctx.arc(tx, ty - 6, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    } else {
      if (tray.verb && !drawSprite("item-verb-flask", tray.particle ? tx - 9 : tx, ty - 5, 22)) {
        ctx.fillStyle = "#2563eb";
        roundRect(ctx, tx - 14, ty - 14, 14, 18, 4);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (tray.particle && !drawSprite("item-particle-crystal", tray.verb ? tx + 9 : tx, ty - 5, 22)) {
        ctx.fillStyle = "#c026d3";
        roundRect(ctx, tx + 1, ty - 14, 14, 18, 4);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    const tag = formatTrayLabel(tray, state.mode);
    ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
    const tw = Math.min(190, ctx.measureText(tag).width + 12);
    ctx.fillStyle = "#172033";
    roundRect(ctx, tx - tw / 2, ty + 14, tw, 16, 5);
    ctx.fill();
    ctx.fillStyle = "#f6c332";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tag, tx, ty + 22.5, tw - 6);
    ctx.restore();
  }

  function drawHero(state) {
    const p = state.player;
    const heroMeta = HEROES_BY_ID[state.heroId] || { ring: "#f6c332" };
    const sprite = getImg(`hero-${state.heroId}`);
    const stride = getStride(state.heroId);
    const targetH = heroMeta.isQuadruped ? 52 : 92;

    if (p.facingX > 0.18) lastFacingSign = 1;
    else if (p.facingX < -0.18) lastFacingSign = -1;

    const speed = Math.hypot(p.vx, p.vy);
    const moving = speed > 25 && p.slipTimer <= 0 && p.knockTimer <= 0;
    const cycle = moving ? p.walkCycle / (Math.PI * 2) : 0;
    const bounce = !stride?.ready && moving && !reduceMotion ? Math.abs(Math.sin(p.walkCycle)) * 4 : 0;
    let lean = 0;
    if (!reduceMotion) {
      if (p.slipTimer > 0) lean = Math.sin(state.elapsedSec * 28) * 0.45;
      else if (p.dashTimer > 0) lean = lastFacingSign * 0.19;
      else lean = Math.max(-0.14, Math.min(0.14, (p.vx / 340) * 0.11));
    }

    if (!reduceMotion) {
      for (const imgGhost of state.afterimages) {
        ctx.save();
        ctx.globalAlpha = 0.25 * (imgGhost.life / imgGhost.maxLife);
        ctx.translate(imgGhost.x, imgGhost.y + 18);
        ctx.scale(imgGhost.facingX < -0.1 ? -1 : 1, 1);
        drawCharacter(sprite, stride, targetH, cycle);
        ctx.restore();
      }
    }

    const shadowScale = 1 - Math.min(0.18, bounce * 0.02);
    ctx.save();
    ctx.strokeStyle = p.dashTimer > 0 || p.turboTimer > 0 ? "#3ec6e8" : (state.isFever ? "#f6c332" : heroMeta.ring);
    ctx.lineWidth = p.turboTimer > 0 || state.isFever ? 4 : 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 25 + (p.turboTimer > 0 ? Math.sin(state.elapsedSec * 16) * 3 : 0), 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 20 * shadowScale, 8.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(p.x, p.y + 18 - bounce);
    ctx.rotate(lean);
    ctx.scale(lastFacingSign, 1);

    if (!drawCharacter(sprite, stride, targetH, cycle)) {
      ctx.fillStyle = heroMeta.accent || "#e11d48";
      ctx.beginPath();
      ctx.arc(0, -34, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawHeldItem(state, p.x, p.y - bounce, lastFacingSign);

    if (p.bubbleTimer > 0 && p.bubbleText) {
      ctx.save();
      ctx.font = "800 11px QuestDisplay, system-ui, sans-serif";
      const bw = Math.max(74, ctx.measureText(p.bubbleText).width + 18);
      const bx = Math.max(12, Math.min(WORLD_W - bw - 12, p.x - bw / 2));
      const by = Math.max(128, p.y - 96);
      ctx.fillStyle = p.bubbleTone === "bad" ? "#fee2e2" : p.bubbleTone === "warn" ? "#fef3c7" : "#ecfdf5";
      roundRect(ctx, bx, by, bw, 22, 8);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, 22, 8);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.bubbleText, bx + bw / 2, by + 11.5);
      ctx.restore();
    }
  }

  function drawNearestPrompt(state, nearest) {
    if (!nearest) return;
    let label = "";
    if (nearest.kind === "station") {
      const st = nearest.station;
      const hidden = isStationLabelHidden(state, st);
      if (st.id === "cauldron") {
        label = (state.player.tray.verb || state.player.tray.particle) ? "[E] Verser" : "Chaudron";
      } else if (st.kind === "prep") {
        const slot = state.prepSlots[st.prepIdx];
        if (slot?.ready) label = "[E] Prendre";
        else if (slot?.itemId) label = hidden ? "..." : `${st.label}...`;
        else label = hidden ? "[E]" : `[E] ${st.label}`;
      } else if (st.kind === "trash") {
        label = "[E] Poubelle";
      } else {
        label = hidden ? "[E]" : `[E] ${st.label}`;
      }
    } else if (nearest.kind === "customer") {
      label = `[E] Servir ${nearest.customer.char.name}`;
    }
    if (!label) return;

    ctx.save();
    ctx.font = "800 11px QuestDisplay, system-ui, sans-serif";
    const pw = ctx.measureText(label).width + 16;
    const px = Math.max(16, Math.min(WORLD_W - pw - 16, nearest.x - pw / 2));
    const py = Math.max(126, nearest.y - 44);
    ctx.fillStyle = "#f6c332";
    roundRect(ctx, px, py, pw, 22, 7);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundRect(ctx, px, py, pw, 22, 7);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + pw / 2, py + 11.5);
    ctx.restore();
  }

  function drawParticlesAndText(state) {
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const ft of state.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
      ctx.font = `800 ${ft.size}px QuestDisplay, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function draw(state, theme = "light") {
    if (preloadedStage < 0) {
      for (const id of Object.keys(HEROES_BY_ID)) {
        getImg(`hero-${id}`);
        getImg(`face-${id}`);
      }
    }
    if (state.mode === "cafe" && preloadedStage !== state.stageIndex) {
      const next = getStageForRun(state.mode, state.stageIndex + 1);
      for (const key of kitchenArt(next)) getImg(key);
    }
    preloadedStage = state.stageIndex;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, rect.width || canvas.clientWidth || 640);
    const cssH = Math.max(180, rect.height || canvas.clientHeight || 360);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const dark = theme === "dark";
    const cam = computeCamera(cssW, cssH, state);
    const nearest = getNearestInteractTarget(state, 78);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = dark ? "#080d18" : "#3a2920";
    ctx.fillRect(0, 0, cssW, cssH);

    let sx = 0;
    let sy = 0;
    if (state.shakeTimer > 0) {
      const amp = state.shakeStrength * (state.shakeTimer / 0.35);
      sx = (Math.random() - 0.5) * 2 * amp;
      sy = (Math.random() - 0.5) * 2 * amp;
    }

    ctx.translate(cam.offsetX + sx, cam.offsetY + sy);
    ctx.scale(cam.scale, cam.scale);

    drawArenaFloor(state, dark);
    drawPuddles(state);
    drawStations(state, nearest);

    const depthDrawables = [];
    if (state.mode === "lab") {
      depthDrawables.push({ y: CAULDRON_POS.y, draw: () => drawCauldron(state, nearest) });
    } else {
      for (const st of state.stations) {
        if (st.kind === "prep") {
          depthDrawables.push({ y: st.y, draw: () => drawPrepStation(st, state, nearest) });
        }
      }
    }
    if (state.roamer) {
      depthDrawables.push({ y: state.roamer.y, draw: () => drawRoamer(state) });
    }
    depthDrawables.push({ y: state.player.y, draw: () => drawHero(state) });
    depthDrawables.sort((a, b) => a.y - b.y);
    for (const d of depthDrawables) d.draw();

    drawCustomers(state, nearest, dark);
    drawNearestPrompt(state, nearest);
    drawParticlesAndText(state);

    ctx.restore();

    // Keep the bottom row of station labels visible when the mobile camera is zoomed in.
    if (!cam.isNarrow && state.activeStage?.titleFr) {
      ctx.save();
      ctx.scale(dpr, dpr);
      const badgeText = state.activeStage.titleFr;
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      const bw = Math.min(cssW - 16, ctx.measureText(badgeText).width + 16);
      ctx.fillStyle = "rgba(23, 32, 51, 0.88)";
      roundRect(ctx, 8, cssH - 26, bw, 20, 6);
      ctx.fill();
      ctx.fillStyle = "#f6c332";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, 16, cssH - 15.5, bw - 14);
      ctx.restore();
    }

    // Off-screen customer arrows on narrow mobile
    if (cam.isNarrow) {
      const viewLeft = cameraX - cam.visibleW / 2;
      const viewRight = cameraX + cam.visibleW / 2;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.font = "800 10px QuestDisplay, system-ui, sans-serif";
      for (const slot of CUSTOMER_SLOTS) {
        const c = state.customers[slot.slot];
        if (!c || c.leaving) continue;
        if (slot.x < viewLeft + 24) {
          ctx.fillStyle = c.isVip ? "#f6c332" : "#172033";
          roundRect(ctx, 6, 10 + slot.slot * 24, 68, 20, 6);
          ctx.fill();
          ctx.fillStyle = c.isVip ? INK : "#ffffff";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(`< ${c.char.name}`, 12, 20.5 + slot.slot * 24);
        } else if (slot.x > viewRight - 24) {
          ctx.fillStyle = c.isVip ? "#f6c332" : "#172033";
          roundRect(ctx, cssW - 74, 10 + slot.slot * 24, 68, 20, 6);
          ctx.fill();
          ctx.fillStyle = c.isVip ? INK : "#ffffff";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText(`${c.char.name} >`, cssW - 12, 20.5 + slot.slot * 24);
        }
      }
      ctx.restore();
    }

    return { cam, nearest };
  }

  return { draw, preload, screenToWorld };
}
