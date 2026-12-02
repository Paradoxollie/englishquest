// Run: node prototypes/beat-and-speak/verify-browser.cjs
// Exercises the built web preview and the self-contained file with the same assets a player receives.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

function resolvePlaywright() {
  if (process.env.PLAYWRIGHT_MODULE) return process.env.PLAYWRIGHT_MODULE;
  try {
    return require.resolve("playwright");
  } catch {}
  const candidates = [
    path.join(process.env.USERPROFILE || "", ".codex/skills/develop-web-game/node_modules/playwright"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, "package.json"))) return c;
  }
  throw new Error("Playwright not found. Set PLAYWRIGHT_MODULE.");
}

const playwright = require(resolvePlaywright());
const root = path.resolve(__dirname, "../..");
const webRoot = path.join(root, "public");
const url = "http://soundcaster.test/essais/beat-and-speak/index.html";
const standaloneFile = path.join(root, "output", "beat-and-speak", "Soundcaster.html");
const shotDir = process.env.BS_SHOT_DIR || null;
const songTitles = { rock: "Cool Rock", electro: "Ethernight Club", rap: "Basic Implosion", funk: "Funky Chunk" };

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".txt": "text/plain; charset=utf-8",
};

async function newContext(browser, options) {
  const ctx = await browser.newContext(options);
  // Serve the complete public tree so the preview imports the exact shared launch stylesheet.
  await ctx.route("http://soundcaster.test/**", async route => {
    const file = path.resolve(webRoot, "." + decodeURIComponent(new URL(route.request().url()).pathname));
    if (!file.startsWith(webRoot + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return route.fulfill({ status: 404 });
    }
    const body = fs.readFileSync(file);
    const headers = { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Accept-Ranges": "bytes" };
    const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range || "");
    if (range) {
      const start = Number(range[1]);
      const end = range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      return route.fulfill({ status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${body.length}` }, body: body.subarray(start, end + 1) });
    }
    return route.fulfill({ status: 200, headers, body });
  });
  await ctx.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    window.testSongs = [];
    HTMLMediaElement.prototype.play = function (...args) {
      if (this.loop && !window.testSongs.includes(this)) window.testSongs.push(this);
      return play.apply(this, args);
    };
  });
  return ctx;
}


async function checkNoOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `Horizontal overflow on ${label}: ${overflow}px`);
}

async function checkAllImagesLoaded(page, label) {
  const broken = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll("img")].filter(img => {
      const box = img.getBoundingClientRect();
      return box.width && box.height && (img.loading !== "lazy" || (box.top < innerHeight && box.bottom > 0));
    });
    await Promise.all(imgs.map((img) => (img.complete ? null : img.decode().catch(() => null))));
    return imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src);
  });
  assert.deepEqual(broken, [], `Broken images on ${label}: ${broken.join(", ")}`);
}

async function snap(page, name) {
  if (!shotDir) return;
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({ path: path.join(shotDir, `${name}.png`), fullPage: false });
}

async function waitForStage(page) {
  await page.waitForFunction(() => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 &&
      canvas.width === Math.round(rect.width * devicePixelRatio) &&
      canvas.height === Math.round(rect.height * devicePixelRatio);
  });
}

// Observe the drawing after the real renderer has composited the selected character.
function watchCharacterDrawing() {
  const drawImage = CanvasRenderingContext2D.prototype.drawImage;
  const probe = window.characterDrawing = {};
  function getOpaqueBounds(img) {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    drawImage.call(ctx, img, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let left = canvas.width, top = canvas.height, right = 0, bottom = 0;
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      if (pixels[4 * (y * canvas.width + x) + 3] < 48) continue;
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
    }
    return [left, top, right, bottom];
  }
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
    const result = drawImage.call(this, img, ...args);
    if (this.canvas.id !== "game-canvas" || img.src !== probe.src) return result;
    const [sx, sy, sw, sh, dx, dy, dw, dh] = args.length === 8 ? args :
      [0, 0, img.naturalWidth, img.naturalHeight, ...args];
    const m = this.getTransform();
    const transform = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    const corners = [transform(dx, dy), transform(dx + dw, dy), transform(dx, dy + dh), transform(dx + dw, dy + dh)];
    const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
    probe.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    if (!probe.source) {
      probe.source = { crop: [sx, sy, sx + sw, sy + sh], bounds: getOpaqueBounds(img), width: img.naturalWidth, height: img.naturalHeight };
    }
    if (probe.compareOllie && !probe.colorMatch) {
      const [x0, y0, x1, y1] = probe.box;
      const x = Math.max(0, Math.floor(x0)), y = Math.max(0, Math.floor(y0));
      const width = Math.min(this.canvas.width, Math.ceil(x1)) - x, height = Math.min(this.canvas.height, Math.ceil(y1)) - y;
      const reference = document.createElement("canvas");
      reference.width = width; reference.height = height;
      const ctx = reference.getContext("2d");
      ctx.setTransform(m.a, m.b, m.c, m.d, m.e - x, m.f - y);
      ctx.imageSmoothingEnabled = this.imageSmoothingEnabled;
      ctx.imageSmoothingQuality = this.imageSmoothingQuality;
      drawImage.call(ctx, img, ...args);
      const expected = ctx.getImageData(0, 0, width, height).data;
      const painted = this.getImageData(x, y, width, height).data;
      let total = 0, matching = 0;
      const difference = [0, 0, 0];
      for (let i = 0; i < expected.length; i += 4) {
        // The original WebP stores most of the opaque black coat at alpha 252–253.
        if (expected[i + 3] < 250) continue;
        total++;
        for (let c = 0; c < 3; c++) difference[c] += Math.abs(expected[i + c] - painted[i + c]);
        if (Math.abs(expected[i] - painted[i]) <= 8 && Math.abs(expected[i + 1] - painted[i + 1]) <= 8 &&
            Math.abs(expected[i + 2] - painted[i + 2]) <= 8) matching++;
      }
      probe.colorMatch = { total, matching, difference: difference.map(sum => sum / total), alpha: this.globalAlpha, filter: this.filter || "none" };
    }
    return result;
  };
}

function captureCharacterTile() {
  const game = document.getElementById("game-canvas"), scene = document.getElementById("bs-scenery");
  const [left, top, right, bottom] = window.characterDrawing.box;
  const width = right - left, height = bottom - top;
  const padding = height * 0.1;
  const x = Math.max(0, left - padding), y = Math.max(0, top - padding);
  const w = Math.min(right + padding, game.width) - x, h = Math.min(bottom + padding, game.height) - y;
  const tile = document.createElement("canvas");
  tile.width = 204; tile.height = 160;
  const ctx = tile.getContext("2d"), scale = Math.min(tile.width / w, tile.height / h);
  ctx.fillStyle = "#141d30";
  ctx.fillRect(0, 0, tile.width, tile.height);
  const dest = [(tile.width - w * scale) / 2, (tile.height - h * scale) / 2, w * scale, h * scale];
  ctx.drawImage(scene, x * scene.width / game.width, y * scene.height / game.height,
    w * scene.width / game.width, h * scene.height / game.height, ...dest);
  ctx.drawImage(game, x, y, w, h, ...dest);
  return tile.toDataURL("image/png");
}

async function checkFullFigures(browser) {
  const { HEROES } = await import("../brewmaster/characters.mjs");
  for (const [width, height] of [[390, 844], [844, 390], [1280, 840]]) {
    const mobile = width < 1000;
    const ctx = await newContext(browser, { viewport: { width, height }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: mobile ? 3 : 1 });
    try {
      await ctx.addInitScript(watchCharacterDrawing);
      const page = await ctx.newPage(), tiles = [];
      await page.goto(url);
      for (const hero of HEROES) {
        await page.evaluate(id => {
          document.getElementById("btn-home")?.click();
          document.getElementById("btn-crew").click();
          document.querySelector(`[data-hero="${id}"]`).click();
          Object.assign(window.characterDrawing, { src: new URL(window.__BEAT_AND_SPEAK_ART__["sil-" + id], location.href).href,
            source: null, box: null, compareOllie: id === "ollie", colorMatch: null });
          document.getElementById("btn-start").click();
        }, hero.id);
        await page.waitForFunction(() => window.characterDrawing.box);
        const samples = await page.evaluate(() => {
          const dbg = window.__SOUNDCASTER_DEBUG__, state = dbg.getState(), probe = window.characterDrawing;
          const wave = state.waves.find(w => !w.resolved);
          const boxes = [probe.box];
          dbg.step(0.016, wave.targetTimeSec);
          dbg.slashLane(wave.correctLane);
          for (let n = 1; n <= 24; n++) {
            dbg.step(1 / 60, wave.targetTimeSec + n / 60);
            boxes.push(probe.box);
          }
          const stage = document.getElementById("game-canvas");
          return { id: state.heroId, boxes, source: probe.source, colors: probe.colorMatch, width: stage.width, height: stage.height };
        });
        const label = hero.name + " at " + width + "x" + height;
        assert.equal(samples.id, hero.id, label);
        const { bounds, crop } = samples.source;
        const margin = Math.ceil(Math.max(samples.source.width, samples.source.height) / 128);
        assert.ok(bounds[0] < bounds[2] && bounds[1] < bounds[3], label + " has an opaque figure");
        assert.ok(crop[0] <= bounds[0] + margin && crop[1] <= bounds[1] + margin &&
          crop[2] >= bounds[2] - margin && crop[3] >= bounds[3] - margin, label + " clips the source illustration");
        for (const [x0, y0, x1, y1] of samples.boxes) {
          assert.ok(x0 >= -1 && y0 >= -1 && x1 <= samples.width + 1 && y1 <= samples.height + 1,
            `${label} draws outside the ${samples.width}x${samples.height} canvas: ${[x0, y0, x1, y1].join(",")}`);
        }
        if (hero.id === "ollie") assert.ok(samples.colors.total > 100 && samples.colors.matching / samples.colors.total > 0.98,
          label + " must keep the original coat colours: " + JSON.stringify(samples.colors));
        if (shotDir) tiles.push({ name: hero.name, image: await page.evaluate(captureCharacterTile) });
      }
      if (shotDir) {
        const sheet = await ctx.newPage();
        await sheet.setViewportSize({ width: 1130, height: 980 });
        await sheet.setContent(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
          <style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#eeeae1;color:#17233a;font:18px system-ui}
          h1{font-size:25px;margin:0 0 16px}main{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
          figure{margin:0;background:#fff;border:1px solid #b6b1a8;border-radius:4px;overflow:hidden}
          img{width:100%;display:block}figcaption{padding:5px 8px;font-weight:650}</style>
          <h1>Personnages de Soundcaster · ${width} × ${height}</h1><main>${tiles.map(t =>
            '<figure><img alt="" src="' + t.image + '"><figcaption>' + t.name + '</figcaption></figure>').join("")}</main>`);
        await sheet.screenshot({ path: path.join(shotDir, `personnages-${width}x${height}.png`), fullPage: true, scale: "css" });
      }
    } finally { await ctx.close(); }
  }
  console.log("All 22 characters fit on the three canvas sizes while striking. Ollie's colours match the collection drawing.");
}

async function checkDisplayResolution(browser) {
  const { ROOMS } = await import("./rooms.mjs");
  for (const [i, [id, room]] of Object.entries(ROOMS).entries()) {
    const [width, height, density] = i % 2 === 0 ? [2560, 1440, 1] : [390, 844, 3];
    const expectedFile = "/art/soundcaster/" + room.art + ".webp";
    const ctx = await newContext(browser, { viewport: { width, height }, deviceScaleFactor: density,
      isMobile: width === 390, hasTouch: width === 390 });
    try {
      await ctx.addInitScript(() => {
        window.paintedWorlds = [];
        const drawImage = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
          if (this.canvas.id === "bs-scenery") {
            window.paintedWorlds.push([new URL(img.src).pathname, img.naturalWidth, img.naturalHeight]);
          }
          return drawImage.call(this, img, ...args);
        };
      });
      const page = await ctx.newPage();
      const artRequests = new Set();
      page.on("request", req => {
        const file = new URL(req.url()).pathname;
        if (/^\/art\/soundcaster\/salle-[^/]+\.webp$/.test(file)) artRequests.add(file);
      });
      await page.goto(url);
      for (const [track, details] of Object.entries(ROOMS)) {
        const button = page.locator(`[data-track="${track}"]`);
        assert.equal(await button.locator("strong").textContent(), details.name);
        assert.equal(await button.locator("img").evaluate(img => new URL(img.currentSrc || img.src).pathname), "/art/soundcaster/vignettes/" + details.art + ".webp");
      }
      await page.locator(`[data-track="${id}"]`).click();
      assert.equal(artRequests.size, 0, "Browsing the rooms should fetch thumbnails only");
      if (width === 390) await page.locator("#btn-start").tap();
      else await page.locator("#btn-start").click();
      await waitForStage(page);
      await page.waitForFunction(() => window.paintedWorlds.length > 0);
      assert.deepEqual([...artRequests], [expectedFile]);
      assert.equal(await page.locator("#game-canvas").getAttribute("aria-label"), room.name);
      if (shotDir) {
        await page.evaluate(() => {
          const dbg = window.__SOUNDCASTER_DEBUG__, wave = dbg.getState().waves.find(w => !w.resolved);
          if (wave) dbg.step(0.016, wave.targetTimeSec - 0.32);
        });
        await snap(page, room.art + (width === 390 ? "-mobile" : "-desktop"));
      }
      if (width === 390) {
        // Rotate the same run so the canvas and its touch hitboxes both resize.
        await page.setViewportSize({ width: 844, height: 390 });
        await waitForStage(page);
      }
      const hit = await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__, st = dbg.getState(), wave = st.waves.find(w => !w.resolved);
        dbg.step(0.016, wave.targetTimeSec);
        const canvas = document.getElementById("game-canvas"), rect = canvas.getBoundingClientRect();
        const point = { bubbles: true, clientX: rect.left + rect.width * (wave.correctLane + 0.5) / wave.lanes, clientY: rect.top + rect.height * 0.80 };
        canvas.dispatchEvent(new PointerEvent("pointerdown", point));
        canvas.dispatchEvent(new PointerEvent("pointerup", point));
        return st.perfects;
      });
      assert.equal(hit, 1, "Tapping the displayed lane at the target time must count as a perfect hit");
      await page.click("#btn-pause");
      const lighting = new Set();
      for (const palier of [2, 3, 5, 6]) {
        const previous = await page.evaluate(palier => {
          window.__SOUNDCASTER_DEBUG__.getState().palier = palier;
          return window.paintedWorlds.length;
        }, palier);
        await page.waitForFunction(count => window.paintedWorlds.length > count, previous);
        const sample = await page.evaluate(() => {
          const canvas = document.getElementById("bs-scenery"), ctx = canvas.getContext("2d");
          return [0.30, 0.42, 0.54].flatMap(y =>
            [...ctx.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height * y), 1, 1).data]
          );
        });
        lighting.add(sample.join(","));
      }
      assert.ok(lighting.size > 1, room.name + " should change lighting as stages advance");
      const paintings = await page.evaluate(() => window.paintedWorlds);
      for (const image of paintings) assert.deepEqual(image, [expectedFile, 1672, 941], room.name + " remains on screen at every stage");
      assert.deepEqual([...artRequests], [expectedFile], "Only the selected full-size painting is fetched");
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await page.evaluate(() => window.paintedWorlds.length), paintings.length, "A static panorama must not repaint on every beat");
    } finally {
      await ctx.close();
    }
  }
  console.log("Four HD rooms, thumbnails on the menu, stage lighting, native display resolution, rotation and touch mapping verified.");
}

async function checkMusicPlayback(browser) {
  const ctx = await newContext(browser, { viewport: { width: 1024, height: 768 } });
  try {
    const page = await ctx.newPage();
    await page.goto(url);
    const opening = await page.locator("#bs-song-title").innerText();
    await page.click("#btn-start");
    await waitForStage(page);
    await page.waitForFunction(() => window.testSongs.some(el => el.currentTime > 0.15 || el.error), undefined, { timeout: 8000 });
    const song = await page.evaluate(() => {
      const el = window.testSongs.at(-1);
      return { file: el.src.split("/").pop(), error: el.error?.code, rate: el.playbackRate };
    });
    const openingStyle = song.file.match(/^song-(.+)\.mp3$/)?.[1];
    assert.equal(songTitles[openingStyle], opening);
    if (song.error) {
      const control = await page.evaluate(async () => {
        const el = new Audio("./studio-sfx/song-rock.mp3");
        try { await el.play(); } catch {}
        return el.error?.code;
      });
      assert.equal(control, 4, "Only an independently confirmed missing MP3 decoder may skip the playback checks");
      await page.waitForFunction(() => window.__SOUNDCASTER_DEBUG__.getState().songTimeSec > 0.25);
      console.log("The independent MP3 control could not decode on this engine. Verified the fallback game clock instead.");
      return false;
    }

    assert.equal(song.rate, 1);
    const position = () => page.evaluate(() => {
      const el = window.testSongs.at(-1);
      const st = window.__SOUNDCASTER_DEBUG__.getState();
      return { media: el.currentTime, game: st.songTimeSec, paused: el.paused, muted: el.muted };
    });
    const aligned = await position();
    assert.ok(!aligned.paused && Math.abs(aligned.media - aligned.game) < 0.12, "Opening audio and stage should share the same position");
    await page.click("#btn-pause");
    const pausedAt = await position();
    assert.ok(pausedAt.paused);
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 200)));
    assert.deepEqual(await position(), pausedAt);
    await page.click("#btn-resume");
    await page.waitForFunction(t => window.testSongs.at(-1).currentTime > t + 0.15, pausedAt.media);

    await page.click("#btn-options");
    const replacement = openingStyle === "rock" ? "funk" : "rock";
    await page.click('[data-music="' + replacement + '"]');
    await page.locator("#opt-music-vol").fill("0");
    await page.click("#btn-close-options");
    await page.waitForFunction(style => {
      const el = window.testSongs.at(-1);
      return el.src.endsWith("song-" + style + ".mp3") && !el.paused && el.currentTime > 0.4;
    }, replacement);
    const muted = await position();
    assert.ok(muted.muted && Math.abs(muted.game - muted.media) < 0.12, "Volume zero must keep the new recording and stage in sync");
    const otherStyles = Object.keys(songTitles).filter(style => style !== replacement);
    for (const style of [replacement, ...otherStyles]) {
      if (style !== replacement) {
        await page.goto(url);
        await page.click("#btn-options");
        await page.click('[data-music="' + style + '"]');
        await page.click("#btn-close-options");
        await page.click("#btn-start");
        await waitForStage(page);
      }
      await page.waitForFunction(style => {
        const el = window.testSongs.at(-1);
        return el?.src.endsWith("song-" + style + ".mp3") && !el.paused && !el.seeking && el.currentTime > 0.15;
      }, style);
      const { period, duration, bpm, gameBpm } = await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__, meta = dbg.getSong();
        const el = window.testSongs.at(-1);
        // This seek skips a whole performance without tapping; keep the run alive to test the real media wrap.
        dbg.getState().hearts = 120;
        el.currentTime = el.duration - 0.55;
        return { period: meta.bars * 4 * 60 / meta.bpm, duration: el.duration, bpm: meta.bpm, gameBpm: dbg.getState().songBpm };
      });
      assert.equal(gameBpm, bpm, style + " targets must follow the recording tempo");
      assert.ok(Math.abs(duration - period) < 0.06, style + " duration must match the specified measures within MP3 padding");
      await page.waitForFunction(period => {
        const st = window.__SOUNDCASTER_DEBUG__.getState();
        return st.songTimeSec > period + 0.1 && window.testSongs.at(-1).currentTime < 2;
      }, period, { timeout: 5500 });
      const looped = await position();
      assert.ok(Math.abs(looped.game - period - looped.media) < 0.12, style + " playback and game clock must stay aligned after a real loop");
    }
    console.log("All four MP3s played and wrapped on their musical grid. Opening draw, pause/resume, style changes and muting verified.");
    return true;
  } finally {
    await ctx.close();
  }
}

async function checkDelayedMusic(browser) {
  const ctx = await newContext(browser, { viewport: { width: 900, height: 650 } });
  let release;
  const delayed = new Promise(resolve => { release = resolve; });
  try {
    await ctx.route("**/studio-sfx/song-*.mp3", async route => {
      await delayed;
      return route.fallback();
    });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.click("#btn-start");
    await page.waitForFunction(() => window.testSongs[0]?.paused &&
      window.testSongs[0].currentTime === 0 && window.__SOUNDCASTER_DEBUG__.getState().songTimeSec > 0.25, undefined, { timeout: 8000 });
    release();
    await page.waitForFunction(() => {
      const el = window.testSongs[0];
      const t = window.__SOUNDCASTER_DEBUG__.getState().songTimeSec;
      return !el.paused && !el.seeking && el.currentTime > 0.6 && Math.abs(el.currentTime - t) < 0.12;
    }, undefined, { timeout: 6000 });
    console.log("The stage continued through a stalled request and re-synchronized when the recording arrived.");
  } finally {
    release();
    await ctx.close();
  }
}

async function run() {
  const browser = await playwright[process.env.BS_TEST_BROWSER || "chromium"].launch({ headless: true, channel: process.env.BS_BROWSER_CHANNEL });

  try {
    await checkDisplayResolution(browser);
    await checkFullFigures(browser);
    const playsMp3 = await checkMusicPlayback(browser);
    if (playsMp3) await checkDelayedMusic(browser);
    // Test the launch flow, both themes, the stage and the collection.
    {
      const ctx = await newContext(browser, { viewport: { width: 1280, height: 840 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(url, { waitUntil: "networkidle" });
      await checkNoOverflow(page, "Desktop Light Lobby");
      await checkAllImagesLoaded(page, "Desktop Light Lobby");
      assert.equal(await page.locator("h1").innerText(), "Soundcaster");
      assert.equal(await page.locator("[data-track]").count(), 4, "All 4 powers must appear");
      assert.equal(await page.locator("[data-tempo]").count(), 0, "No obsolete level selector");
      const { HEROES } = await import("../brewmaster/characters.mjs");
      assert.deepEqual((await page.locator("[data-hero]").evaluateAll(buttons => buttons.map(button => button.dataset.hero))).sort(), HEROES.map(hero => hero.id).sort());
      assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
      const firstSong = await page.locator("#bs-song-title").innerText();
      const rules = page.locator("#btn-rules");
      await rules.focus();
      await page.keyboard.press("Enter");
      assert.ok(await page.locator("#bs-rules-modal").isVisible());
      await page.keyboard.press("Escape");
      assert.ok(await rules.evaluate(el => el === document.activeElement));
      await page.click("#btn-options");
      assert.equal(await page.locator("dialog[open] [data-music]").count(), 6);
      assert.equal(await page.locator("#opt-music-vol").inputValue(), "52");
      await page.locator("#opt-music-vol").fill("68");
      assert.equal(await page.evaluate(() => window.__SOUNDCASTER_DEBUG__.getMusicVolume()), 68);
      await page.locator("#opt-music-vol").fill("52");
      for (const [mode, title] of [...Object.entries(songTitles), ["minimal", "Voix seule"], ["auto", firstSong]]) {
        await page.click(`[data-music="${mode}"]`);
        assert.equal(await page.locator("#bs-song-title").textContent(), title);
        assert.equal(await page.locator(`[data-music="${mode}"]`).getAttribute("aria-pressed"), "true");
      }
      await page.click("#btn-close-options");
      assert.ok(await page.locator("#btn-options").evaluate(el => el === document.activeElement));
      await page.click('[data-track="stress-tap"]');
      await page.click('[data-track="ed-beatbox"]');
      assert.equal(await page.locator("#bs-song-title").textContent(), firstSong);
      assert.equal(await page.locator(".bs-showcase-wings").count(), 0);
      assert.equal(await page.locator(".bs-ornament-block").count(), 0);
      await page.click("#btn-crew");
      await page.click('[data-hero="maya"]');
      assert.ok(await page.locator("#btn-crew").evaluate(el => el === document.activeElement));
      await snap(page, "sc-desktop-lobby-light");
      await page.click("#btn-theme");
      assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
      await snap(page, "sc-desktop-lobby-dark");


      // Switch to Juno (8-hit Surpuissance x2) and launch ascension!
      await page.click("#btn-crew");
      await page.click('[data-hero="juno"]');
      assert.equal(await page.locator(".bs-showcase-wings").count(), 0, "Juno must NEVER show wings by default!");
      await page.click("#btn-start");
      await waitForStage(page);
      await checkNoOverflow(page, "Desktop Play Dark");
      assert.equal(
        await page.evaluate(() => window.__SOUNDCASTER_DEBUG__.getState().equippedOrnamentId),
        null,
        "Default gameplay must have ZERO equipped wings/ornaments!"
      );
      assert.equal(await page.locator("#hud-song").textContent(), firstSong);
      assert.equal(await page.evaluate(() => window.__SOUNDCASTER_DEBUG__.getState().songBpm === window.__SOUNDCASTER_DEBUG__.getSong().bpm), true);
      const canvasTop0 = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);

      await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__;
        for (let i = 0; i < 12; i++) {
          const st = dbg.getState();
          const w = st.waves.find((x) => !x.resolved);
          if (!w) break;
          dbg.step(0.04, w.targetTimeSec);
          dbg.slashLane(w.correctLane);
          dbg.step(0.03, w.targetTimeSec + 0.03);
          if (i < 11) {
            dbg.step(0.04, w.targetTimeSec + st.beatSec * 2.8);
          }
        }
        const st = dbg.getState();
        const justHit = [...st.waves].reverse().find((x) => x.resolved);
        if (justHit) {
          dbg.step(0.04, justHit.targetTimeSec + 0.14);
        }
      });

      const comboTxt = await page.locator("#hud-combo").innerText();
      assert.match(comboTxt, /SURPUISSANCE x2/i);
      assert.equal(
        await page.evaluate(() => window.__SOUNDCASTER_DEBUG__.getState().equippedOrnamentId),
        null,
        "Even during Surpuissance x2, unowned wings must NEVER appear!"
      );
      const trackHudTxt = await page.locator("#hud-track").innerText();
      assert.match(trackHudTxt, /Palier 2/i);

      const canvasTop1 = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      assert.ok(Math.abs(canvasTop1 - canvasTop0) <= 0.5, `Canvas shifted vertically: ${canvasTop0} -> ${canvasTop1}`);
      const padsFitDesktop = await page.evaluate(() => document.getElementById("bs-pads").getBoundingClientRect().bottom <= window.innerHeight + 2);
      assert.equal(padsFitDesktop, true, "Desktop 1280x840 must keep pads inside viewport");
      await snap(page, "sc-desktop-play-dark-powers");

      // Verify BPM never drops when player makes an error live in browser!
      const bpmCheck = await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__;
        const st = dbg.getState();
        const before = st.bpm;
        const nextW = st.waves.find((x) => !x.resolved);
        dbg.step(0.03, nextW.targetTimeSec);
        dbg.slashLane((nextW.correctLane + 1) % nextW.lanes);
        return { before, after: st.bpm };
      });
      assert.ok(bpmCheck.after >= bpmCheck.before, `Browser BPM slowed down on error: ${bpmCheck.before} -> ${bpmCheck.after}`);

      // Pause -> Cash-out -> Summary -> Back to Lobby
      await page.click("#btn-pause");
      await page.waitForSelector("#bs-pause-overlay:not([hidden])");
      await page.click("#btn-cashout");
      await page.waitForSelector(".bs-summary-card");
      assert.match(await page.locator("#bs-rewards").innerText(), /10 XP et 1 pièce d’or[\s\S]*6ᵉ partie[\s\S]*3 XP et aucune pièce d’or/);
      await page.click("#btn-back-lobby");
      await page.waitForSelector(".bs-track-rec");
      assert.notEqual(await page.locator("#bs-song-title").textContent(), firstSong);

      // Verify Shop Collection Ownership Rules:
      // (a) Unowned ornament ID is strictly rejected!
      await page.evaluate(() => {
        window.__SOUNDCASTER_DEBUG__.setCollection({
          mode: "account",
          ownedOrnaments: ["ailes-phenix-solaire"],
          equippedOrnament: "ailes-halo-astral", // NOT owned!
        });
      });
      assert.equal(await page.locator(".bs-showcase-wings").count(), 0, "Unowned ornament must be rejected!");
      assert.equal(await page.locator(".bs-ornament-block").count(), 1, "Ornament selector appears when player owns >= 1 ornament");

      // (b) Player explicitly chooses their owned ornament -> wings appear!
      await page.click("#btn-crew");
      await page.click('[data-ornament="ailes-phenix-solaire"]');
      assert.equal(await page.locator(".bs-showcase-wings").count(), 1, "Owned & chosen wings appear in Lobby!");
      await checkAllImagesLoaded(page, "Desktop Owned Wings Lobby");
      await snap(page, "sc-desktop-lobby-owned-wings");

      // (c) Player un-equips ("Sans ornement") or returns to guest -> wings disappear immediately!
      await page.click("#btn-crew");
      await page.click('[data-ornament=""]');
      assert.equal(await page.locator(".bs-showcase-wings").count(), 0, "Choosing 'Sans ornement' removes wings!");
      await page.evaluate(() => {
        window.__SOUNDCASTER_DEBUG__.setCollection({ mode: "guest", ownedOrnaments: [], equippedOrnament: null });
      });

      // Switch to Light theme + Minimal Pairs with Grimoire IPA ON (?track=minimal-pairs&silent=1&hero=vega)
      await page.click("#btn-theme");
      await page.goto(`${url}?track=minimal-pairs&silent=1&hero=vega`, { waitUntil: "networkidle" });
      await checkAllImagesLoaded(page, "Desktop Light Lobby");
      await snap(page, "sc-desktop-lobby-light-minimal");

      await page.click("#btn-start");
      await waitForStage(page);
      await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__;
        const st = dbg.getState();
        const w = st.waves.find((x) => !x.resolved);
        dbg.step(0.04, w.targetTimeSec - 0.15);
      });
      await snap(page, "sc-desktop-play-light-minimal");

      await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__;
        const st = dbg.getState();
        const w = st.waves.find((x) => !x.resolved);
        if (w) {
          dbg.step(0.02, w.targetTimeSec);
          dbg.slashLane((w.correctLane + 1) % w.lanes);
        }
        dbg.endRunNow();
      });
      await page.waitForSelector(".bs-summary-card");
      assert.match(await page.locator("#bs-rewards").innerText(), /0 XP et aucune pièce d’or/);
      await snap(page, "sc-desktop-summary-light");

      assert.deepEqual(errors, [], `Desktop errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    // Choose a character and play in the Salle des accents on a phone in either orientation.
    for (const vp of [{ width: 390, height: 844, tag: "390" }, { width: 320, height: 680, tag: "320" }, { width: 844, height: 390, tag: "landscape" }]) {
      const ctx = await newContext(browser, { viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(`${url}?track=stress-tap&hero=sora`, { waitUntil: "networkidle" });
      await checkNoOverflow(page, `Mobile ${vp.tag} Lobby`);
      await checkAllImagesLoaded(page, `Mobile ${vp.tag} Lobby`);
      await page.locator("#btn-crew").tap();
      const crew = page.getByRole("dialog", { name: "Choisis ton personnage" });
      assert.equal(await crew.locator("[data-hero]").count(), 22);
      await crew.locator('[data-hero="griff"]').scrollIntoViewIfNeeded();
      await crew.locator('[data-hero="milo"]').tap();
      assert.match(await page.locator(".bs-ready-face").getAttribute("src"), /milo-visage\.webp$/);
      await snap(page, `sc-lobby-${vp.tag}`);
      if (vp.width === 390) {
        const cta = await page.locator("#btn-start").boundingBox();
        assert.ok(cta.y + cta.height <= vp.height, "Play button visible in mobile portrait");
      }

      await page.click("#btn-start");
      await waitForStage(page);
      await checkNoOverflow(page, `Mobile ${vp.tag} Play`);

      const tapRes = await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__;
        const st = dbg.getState();
        const w = st.waves.find((x) => !x.resolved);
        dbg.step(0.02, w.targetTimeSec);
        return { lane: w.correctLane };
      });
      await page.locator(`#bs-pads [data-lane="${tapRes.lane}"]`).dispatchEvent("pointerdown");
      const afterScore = await page.evaluate(() => window.__SOUNDCASTER_DEBUG__.getState().score);
      assert.ok(afterScore >= 100, `Touch seal must register hit on ${vp.tag}`);

      await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__;
        const st = dbg.getState();
        const justHit = [...st.waves].reverse().find((x) => x.resolved);
        if (justHit) {
          dbg.step(0.04, justHit.targetTimeSec + 0.20);
        }
      });
      const padsFitMobile = await page.evaluate(() => document.getElementById("bs-pads").getBoundingClientRect().bottom <= window.innerHeight + 2);
      assert.equal(padsFitMobile, true, `Mobile ${vp.tag} must keep touch seals above the fold!`);
      await snap(page, `sc-mobile-${vp.tag}`);

      assert.deepEqual(errors, [], `Mobile ${vp.tag} errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    // 3. Standalone file:// offline check (Soundcaster.html)
    {
      const ctx = await newContext(browser, { viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      const errors = [];
      const external = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      const offlineUrl = pathToFileURL(standaloneFile).href;
      page.on("request", req => {
        const address = req.url();
        if (/^(https?|file):/.test(address) && address !== offlineUrl) external.push(address);
      });
      await page.goto(offlineUrl, { waitUntil: "load" });
      await checkAllImagesLoaded(page, "Standalone file:// Lobby");
      assert.equal(await page.locator(".bs-showcase-wings").count(), 0, "Standalone file:// must have ZERO wings by default!");
      await page.click("#btn-crew");
      assert.equal(await page.locator("[data-hero]").count(), 22);
      await page.locator('[data-hero="ollie-chef"]').click();
      const offlineFace = await page.locator(".bs-ready-face").getAttribute("src");
      assert.ok(offlineFace.startsWith("data:image/webp;base64,"));
      assert.ok(await page.evaluate(src => src === window.__BEAT_AND_SPEAK_ART__["face-ollie-chef"] && src !== window.__BEAT_AND_SPEAK_ART__["face-ollie"], offlineFace));
      await page.click("#btn-start");
      await waitForStage(page);
      await page.waitForFunction(playsMp3 => window.testSongs.some(el =>
        el.src.startsWith("data:audio/mpeg;base64,") &&
        (playsMp3 ? el.currentTime > 0.12 : window.__SOUNDCASTER_DEBUG__.getState().songTimeSec > 0.2)
      ), playsMp3, { timeout: 8000 });
      assert.ok(await page.evaluate(() => Object.values(window.__BEAT_AND_SPEAK_ART__).every(src => src.startsWith("data:image/webp;base64,"))));
      assert.equal(await page.evaluate(() => Object.keys(window.__BEAT_AND_SPEAK_VOICE_DATA__ || {}).length), 700);
      assert.equal(await page.evaluate(() => Object.keys(window.__BEAT_AND_SPEAK_STUDIO_SFX__ || {}).length), 13);
      await page.evaluate(() => {
        const dbg = window.__SOUNDCASTER_DEBUG__, st = dbg.getState();
        for (let i = 0; i < 50; i++) {
          const wave = st.waves.find(w => !w.resolved);
          dbg.step(0.03, wave.targetTimeSec);
          dbg.slashLane(wave.correctLane);
          dbg.step(0.03, wave.targetTimeSec + 0.03);
        }
        dbg.endRunNow();
      });
      assert.match(await page.locator("#bs-rewards").innerText(), /38 XP et 3 pièces d’or[\s\S]*10 XP et aucune pièce d’or/);
      assert.deepEqual(external, [], "The standalone uses no external files or network");
      assert.deepEqual(errors, [], `Standalone file:// errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    console.log("Soundcaster launch, gameplay, collection, mobile, summary and offline checks passed.");
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
