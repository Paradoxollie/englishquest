const panoramas = new Map();
const groundTiles = new Map();

// Pan up with a high jump only as it reaches the reserved reading space.
// The short quadratic transition joins both camera speeds without a kink.
export function jumpCameraOffset(heroTop, minimumTop) {
  const missing = minimumTop - heroTop;
  if (missing <= -10) return 0;
  if (missing >= 10) return missing;
  return (missing + 10) ** 2 / 40;
}

// The course continues beyond the next question. Only an authored pit
// interrupts its surface. Keep those edges stable as the viewport changes.
export function visibleTrackFloor(gaps, left, right) {
  const spans = [];
  let start = left;
  for (const gap of gaps) {
    if (gap.end <= left) continue;
    if (gap.start >= right) break;
    if (gap.start > start) spans.push({ x: start, w: gap.start - start });
    start = gap.end;
  }
  if (start < right) spans.push({ x: start, w: right - start });
  return spans;
}

export function getPanorama(biome) {
  if (!panoramas.has(biome.id)) {
    const image = new Image();
    image.src = window.wordRunMedia?.[biome.backdrop] ?? biome.backdrop;
    panoramas.set(biome.id, image);
  }
  return panoramas.get(biome.id);
}

// Paint the artwork in viewport coordinates. The camera and the 3D ground can
// travel indefinitely without ever moving the background out of view.
export function createLandscape(canvas, biomes) {
  const ctx = canvas.getContext("2d", { alpha: false });
  let previous = null;
  let signature = "";
  return function drawLandscape(state) {
    const biome = biomes[state.biomeIndex];
    const image = getPanorama(biome);
    if (state.stageInWorld === 2) getPanorama(biomes[(state.biomeIndex + 1) % biomes.length]);
    if (image.complete && image.naturalWidth) previous = image;
    const art = previous;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    const scale = art ? Math.max(w / art.naturalWidth, h / art.naturalHeight) : 1;
    const tile = art ? Math.ceil(art.naturalWidth * scale) : w;
    const offset = Math.round(state.player.x * 0.13 * dpr) % (2 * tile);
    const key = [w, h, offset, art === image, biome.id].join("|");
    if (key === signature) return;
    signature = key;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (!art) {
      const horizon = ctx.createLinearGradient(0, 0, 0, h);
      horizon.addColorStop(0, biome.skyZenith);
      horizon.addColorStop(.45, biome.skyMid);
      horizon.addColorStop(.73, biome.skyHorizon);
      horizon.addColorStop(1, biome.water);
      ctx.fillStyle = horizon;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (art === image) canvas.dataset.place = biome.id;
    const imageH = Math.ceil(art.naturalHeight * scale);
    const y = Math.round((h - imageH) * 0.48);
    const first = Math.floor(offset / tile);
    for (let i = first; i <= first + 1; i++) {
      const flip = i % 2 === 1;
      ctx.save();
      ctx.translate(i * tile - offset + (flip ? tile : 0), y);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.drawImage(art, 0, 0, tile + 1, imageH);
      ctx.restore();
    }
  };
}

export function getGroundTile(biome) {
  if (groundTiles.has(biome.id)) return groundTiles.get(biome.id);
  const tile = document.createElement("canvas");
  tile.width = 192;
  tile.height = 96;
  const g = tile.getContext("2d");
  g.fillStyle = biome.dirt;
  g.fillRect(0, 0, 192, 96);
  g.lineWidth = 1.5;

  if (biome.id === "quais") {
    for (let row = 0; row < 3; row++) {
      for (let x = (row % 2) * 32 - 64; x < 192; x += 64) {
        const y = row * 32;
        g.fillStyle = row === 1 ? "#a3593b" : "#ae6748";
        g.beginPath();
        g.moveTo(x + 4, y + 1);
        g.lineTo(x + 62, y + 2);
        g.lineTo(x + 62, y + 27);
        g.lineTo(x + 59, y + 30);
        g.lineTo(x + 1, y + 30);
        g.lineTo(x + 1, y + 5);
        g.closePath();
        g.fill();
        g.strokeStyle = "#d2946b";
        g.stroke(new Path2D(`M${x + 5} ${y + 5}h48m-56 7 3-5m43 17 6-3`));
      }
    }
  } else if (biome.id === "archives") {
    for (let x = 0; x < 192; x += 96) {
      for (let y = 0; y < 96; y += 48) {
        g.fillStyle = "#704632";
        g.fillRect(x + 2, y + 2, 92, 43);
        g.strokeStyle = "#98684b";
        g.strokeRect(x + 6, y + 6, 84, 34);
        g.fillStyle = "#b99a60";
        g.fillRect(x + 30, y + 12, 36, 12);
        g.fillStyle = "#ded0ab";
        g.fillRect(x + 34, y + 15, 28, 6);
        g.strokeStyle = "#3c2b26";
        g.beginPath(); g.arc(x + 48, y + 27, 6, 0, Math.PI); g.stroke();
      }
    }
  } else if (biome.id === "studio") {
    g.fillStyle = "#3c4445";
    g.fillRect(2, 2, 188, 92);
    g.fillStyle = "#2b3136";
    g.fillRect(9, 12, 76, 47);
    g.fillStyle = "#ca9e69";
    g.fillRect(14, 17, 66, 32);
    g.strokeStyle = "#654336";
    g.beginPath(); g.arc(47, 55, 30, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    g.stroke(new Path2D("M47 49l16-22"));
    g.fillStyle = "#202e32";
    for (let y = 16; y < 78; y += 8) g.fillRect(101, y, 78, 3);
    g.fillStyle = "#ac9c72";
    for (const x of [7, 185]) for (const y of [7, 89]) g.fillRect(x - 1, y - 1, 3, 3);
  } else {
    g.fillStyle = "#2b4456";
    g.fillRect(2, 2, 188, 92);
    g.strokeStyle = "#435d68";
    for (const radius of [29, 44, 64]) {
      g.beginPath(); g.arc(36, 80, radius, -Math.PI / 2, .1); g.stroke();
    }
    const stars = [[11, 26], [48, 16], [69, 35], [109, 49], [137, 30], [173, 44]];
    g.strokeStyle = "#779c99";
    g.beginPath();
    for (const [x, y] of stars) g.lineTo(x, y);
    g.stroke();
    for (const [x, y] of stars) {
      g.fillStyle = "#dac697";
      g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill();
    }
  }
  groundTiles.set(biome.id, tile);
  return tile;
}
