export const PAPER_HERO_SIDE = 98;
export const STRIDE_FRAMES = 32;
export const STRIDE_COLUMNS = 8;
export const STRIDE_TILE = 256;
const strideRows = STRIDE_FRAMES / STRIDE_COLUMNS;
const paperHeroes = new Map();
const strideGround = 236 / 256;

const SEASON2_HERO_ART_VERSION = "3";
const SEASON2_HERO_IDS = new Set([
  "leo", "nora", "milo", "sora", "vega",
  "toby", "ollie-chef", "griff", "yuki",
]);

export function heroArtUrl(id, pose) {
  const path = `art/heroes/${id}-${pose}.webp`;
  if (window.wordRunMedia?.[path]) return window.wordRunMedia[path];
  return SEASON2_HERO_IDS.has(id) ? `${path}?v=${SEASON2_HERO_ART_VERSION}` : path;
}

// Read all accessory anchors in one small pass when the image loads. Running
// cells share a ground line even in suspension. Actions use their own soles.
function measurePaperFrames(image, frames, columns, fixedGround) {
  const side = 64;
  const sample = document.createElement("canvas");
  sample.width = side * columns;
  sample.height = side * Math.ceil(frames.length / columns);
  const ctx = sample.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(image, 0, 0, sample.width, sample.height);
  let pixels;
  try {
    pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
  } catch {
    // A local picture can be drawable even when a browser restricts pixel reads.
    return;
  }
  frames.forEach((frame, index) => {
    const left = index % columns * side;
    const start = Math.floor(index / columns) * side;
    let top = side, bottom = 0, headSum = 0, headCount = 0;
    for (let y = 0; y < side; y++) {
      const row = ((start + y) * sample.width + left) * 4;
      for (let x = 0; x < side; x++) {
        if (pixels[row + x * 4 + 3] < 100) continue;
        top = Math.min(top, y);
        bottom = y + 1;
        if (y < top + 6) { headSum += x + .5; headCount++; }
      }
    }
    if (!headCount) return;
    if (!fixedGround) frame.foot = bottom / side;
    frame.height = frame.foot - top / side;
    frame.headX = headSum / headCount / side - 0.5;
  });
}

function singleDrawing(id, pose) {
  const image = new Image();
  image.decoding = "async";
  const fixedGround = pose.startsWith("stride");
  const frame = { image, ready: false, foot: fixedGround ? strideGround : .977,
    height: pose === "slide" ? .5 : .9, headX: 0 };
  image.onload = () => {
    measurePaperFrames(image, [frame], 1, fixedGround);
    frame.ready = true;
  };
  image.src = heroArtUrl(id, pose);
  return frame;
}

export function getPaperHero(id) {
  const cached = paperHeroes.get(id);
  if (cached) return cached;
  const hero = { jump: singleDrawing(id, "jump"), slide: singleDrawing(id, "slide"),
    stride0: singleDrawing(id, "stride0"), fallback: [], cycle: [] };
  const image = new Image();
  image.decoding = "async";
  hero.cycle = Array.from({ length: STRIDE_FRAMES }, (_, index) => ({
    image, index, ready: false, foot: strideGround, height: .85, headX: 0,
    sx: index % STRIDE_COLUMNS * STRIDE_TILE, sy: Math.floor(index / STRIDE_COLUMNS) * STRIDE_TILE,
  }));
  function loadFallback() {
    hero.fallback = Array.from({ length: 8 }, (_, i) => i ? singleDrawing(id, "stride" + i) : hero.stride0);
  }
  image.onload = () => {
    if (image.naturalWidth !== STRIDE_COLUMNS * STRIDE_TILE || image.naturalHeight !== strideRows * STRIDE_TILE) {
      loadFallback();
      return;
    }
    measurePaperFrames(image, hero.cycle, STRIDE_COLUMNS, true);
    for (const frame of hero.cycle) frame.ready = true;
  };
  image.onerror = loadFallback;
  image.src = heroArtUrl(id, "cycle");
  // A decoded atlas is 8 MiB. Browsing the collection must not retain twelve.
  if (paperHeroes.size >= 2) paperHeroes.delete(paperHeroes.keys().next().value);
  paperHeroes.set(id, hero);
  return hero;
}

export function paperPose(player) {
  if (!player.onGround) return "jump";
  if (player.slideTimer > 0) return "slide";
  return "run";
}

export function paperFrame(hero, pose, cycle) {
  if (pose === "run") {
    const index = Math.floor(cycle * STRIDE_FRAMES) % STRIDE_FRAMES;
    if (hero.cycle[index].ready) return hero.cycle[index];
    const fallback = hero.fallback[Math.floor(index / 4)];
    if (fallback?.ready) return fallback;
  } else if (hero[pose].ready) {
    return hero[pose];
  }
  return hero.stride0;
}

export function drawPaperFrame(ctx, frame, x, y, width, height) {
  if (!frame.ready) return;
  if (frame.index == null) ctx.drawImage(frame.image, x, y, width, height);
  else ctx.drawImage(frame.image, frame.sx, frame.sy, STRIDE_TILE, STRIDE_TILE, x, y, width, height);
}

export function hitVisibility(player, time) {
  return 1 - Math.min(1, player.invuln * 4) * .32 * (.5 + .5 * Math.cos(time * 12));
}

// Distance from the physics contact point to the nearest platform underneath it.
export function runnerShadowHeight(state) {
  const { x, y } = state.player;
  let distance = Infinity;
  for (const pl of state.platforms) {
    if (!pl.fallen && x >= pl.x && x <= pl.x + pl.w && pl.y >= y - 2) {
      distance = Math.min(distance, Math.max(0, pl.y - y));
    }
  }
  return distance;
}
