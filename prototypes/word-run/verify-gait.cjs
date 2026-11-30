// Observe the frames actually drawn by the selector, Canvas and the WebGL shader.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const standalone = path.resolve(process.argv[2] || path.join(__dirname, "../../output/word-run/Word-Run.html"));

function observePaint() {
  let assets;
  const labels = new WeakMap();
  const samples = { home: [], game: [] };
  window.gaitAudit = { samples, uploads: {} };
  function label(image) {
    if (!(image instanceof HTMLImageElement)) return;
    if (!assets && window.wordRunMedia) {
      assets = new Map(Object.entries(window.wordRunMedia)
        .filter(([name]) => name.endsWith("-cycle.webp")).map(([name, url]) => [url, name]));
    }
    if (assets && !labels.has(image)) labels.set(image, assets.get(image.currentSrc || image.src));
    return labels.get(image);
  }
  function record(where, asset, phase, anchor) {
    if (!asset || !Number.isInteger(phase)) return;
    const list = samples[where];
    const previous = list.at(-1);
    if (previous?.asset === asset && previous.phase === phase) return;
    const state = where === "game" && window.__WORD_RUN_DEBUG__?.getState();
    if (where === "game" && (!state || state.phase !== "run" || !state.player.onGround)) return;
    list.push({ asset, phase, anchor, t: state?.t, x: state?.player?.x, y: state?.player?.y,
      expected: state ? Math.floor(state.player.strideCycle * 32) : undefined });
    if (list.length > 400) list.shift();
  }
  const drawImage = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
    const result = drawImage.call(this, image, ...args);
    const where = this.canvas.id === "run-preview" ? "home" : this.canvas.id === "game-canvas" ? "game" : null;
    if (where && args.length === 8) {
      const asset = label(image);
      if (asset) {
        const [sx, sy, tileW, tileH, x, y, width, height] = args;
        const point = this.getTransform().transformPoint(new DOMPoint(x + width / 2, y + height * 236 / 256));
        record(where, asset, sy / tileH * 8 + sx / tileW, point.y);
      }
    }
    return result;
  };

  if (typeof WebGL2RenderingContext === "undefined") return;
  const gl = WebGL2RenderingContext.prototype;
  const slots = new WeakMap(), active = new WeakMap(), images = new WeakMap();
  const uniforms = new WeakMap(), phases = new WeakMap(), programs = new WeakMap();
  function after(method, observe) {
    const original = gl[method];
    gl[method] = function(...args) {
      const result = original.apply(this, args);
      observe(this, args, result);
      return result;
    };
  }
  after("activeTexture", (ctx, [unit]) => active.set(ctx, unit));
  after("bindTexture", (ctx, [target, texture]) => {
    if (target !== ctx.TEXTURE_2D) return;
    if (!slots.has(ctx)) slots.set(ctx, new Map());
    slots.get(ctx).set(active.get(ctx) ?? ctx.TEXTURE0, texture);
  });
  for (const method of ["texImage2D", "texSubImage2D"]) {
    after(method, (ctx, args) => {
      const asset = label(args.at(-1));
      const texture = slots.get(ctx)?.get(active.get(ctx) ?? ctx.TEXTURE0);
      if (asset && texture) {
        images.set(texture, asset);
        const counts = window.gaitAudit.uploads;
        counts[asset] = (counts[asset] || 0) + 1;
      }
    });
  }
  after("useProgram", (ctx, [program]) => programs.set(ctx, program));
  after("getUniformLocation", (_, [program, name], location) => {
    if (location && name === "mapTransform") uniforms.set(location, program);
  });
  after("uniformMatrix3fv", (_, [location, , values, offset = 0]) => {
    const program = uniforms.get(location);
    if (!program) return;
    const isSheet = values[offset] === 1 / 8 && values[offset + 4] === 1 / 4;
    phases.set(program, isSheet ? Math.round(3 - values[offset + 7] * 4) * 8 + Math.round(values[offset + 6] * 8) : null);
  });
  for (const method of ["drawArrays", "drawElements"]) {
    after(method, ctx => record("game", images.get(slots.get(ctx)?.get(ctx.TEXTURE0)), phases.get(programs.get(ctx))));
  }
}

async function check(browser, mode, ids) {
  const videoDir = process.env.WORD_RUN_CAPTURE_DIR;
  if (videoDir) await fs.mkdir(videoDir, { recursive: true });
  const viewport = mode === "2d" ? { width: 390, height: 844 } : { width: 960, height: 600 };
  const context = await browser.newContext({ viewport, hasTouch: mode === "2d",
    ...(videoDir && { recordVideo: { dir: videoDir, size: viewport } }),
  });
  try {
    await context.addInitScript(observePaint);
    const page = await context.newPage();
    await page.goto(pathToFileURL(standalone).href);
    for (const id of ids) {
      const button = page.locator('[data-char="' + id + '"]');
      if (!(await button.count())) await page.locator("#crew-next").click();
      await page.evaluate(() => { window.gaitAudit.samples.home.length = 0; window.gaitAudit.samples.game.length = 0; });
      await button.click();
      const asset = "art/heroes/" + id + "-cycle.webp";
      await page.waitForFunction(asset => new Set(window.gaitAudit.samples.home.filter(s => s.asset === asset).map(s => s.phase)).size >= 18,
        asset, { timeout: 10000 });
      if (mode === "2d") {
        const soles = await page.evaluate(async asset => {
          const image = new Image();
          image.src = window.wordRunMedia[asset];
          await image.decode();
          const c = new OffscreenCanvas(256, 256).getContext("2d", { willReadFrequently: true });
          return Array.from({ length: 32 }, (_, i) => {
            c.clearRect(0, 0, 256, 256);
            c.drawImage(image, i % 8 * 256, Math.floor(i / 8) * 256, 256, 256, 0, 0, 256, 256);
            const pixels = c.getImageData(0, 0, 256, 256).data;
            for (let y = 255; y >= 0; y--) {
              let count = 0;
              for (let x = 0; x < 256; x++) if (pixels[(y * 256 + x) * 4 + 3] >= 128) count++;
              if (count >= 3) return y;
            }
            return -1;
          });
        }, asset);
        assert.ok(Math.max(...soles) <= 239, id + ": no visible foot breaks through the surface " + soles);
        for (const contact of [0, 16]) {
          assert.ok(Math.abs(soles[contact] - 236) <= 3, id + ": foot on the ground at contact");
          assert.ok(Math.min(...soles.slice(contact + 9, contact + 15)) <= soles[contact] - 3, id + ": both feet leave the ground");
        }
      }
      await page.locator("#btn-start").click();
      await page.locator('#stage[data-renderer="' + mode + '"]').waitFor();
      await page.waitForFunction(asset => window.gaitAudit.samples.game.filter(s => s.asset === asset).length >= 12, asset, { timeout: 16000 });
      await page.locator("#btn-pause").click();
      const trace = await page.evaluate(() => window.gaitAudit.samples.game.slice());
      assert.ok(trace.every(s => s.asset === asset && s.phase === s.expected), id + ": painted frame follows simulation");
      assert.ok(trace.at(-1).x > trace[0].x && trace.at(-1).t > trace[0].t, id + ": running moves forward");
      if (mode === "2d") {
        const anchors = trace.filter(s => Math.abs(s.y - trace[0].y) < .25).map(s => s.anchor);
        assert.ok(anchors.length >= 6 && Math.max(...anchors) - Math.min(...anchors) < 2, id + ": stable contact point on track");
      }
      // Hold the course still and request each phase in turn. Slow software
      // WebGL can legitimately skip a cel at full speed; every UV still matters.
      const painted = await page.evaluate(async () => {
        const state = window.__WORD_RUN_DEBUG__.getState();
        const list = window.gaitAudit.samples.game;
        list.length = 0;
        for (let phase = 0; phase < 32; phase++) {
          state.player.strideCycle = (phase + .25) / 32;
          await new Promise(requestAnimationFrame);
        }
        return list.map(s => [s.phase, s.expected]);
      });
      assert.deepEqual(painted, Array.from({ length: 32 }, (_, phase) => [phase, phase]), id + ": all 32 crops in exact order");
      if (mode === "webgl") assert.equal(await page.evaluate(asset => window.gaitAudit.uploads[asset], asset), 1, id + ": one GPU upload for the run");
      console.log(mode, id, "32 painted phases, selector and live forward movement");
      await page.locator("#btn-pause-end").click();
      await page.locator("#btn-back-home").click();
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator("#hero-preview:visible").waitFor();
    assert.equal(await page.locator("#run-preview").isVisible(), false, "static illustration when reduced motion is requested");
    if (videoDir) {
      const video = page.video();
      await page.close();
      await video.saveAs(path.join(videoDir, mode + ".webm"));
      await video.delete();
    }
  } finally { await context.close(); }
}

async function checkMissingAtlas(browser) {
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => {
      Object.defineProperty(window, "wordRunMedia", {
        configurable: true,
        set(media) {
          media["art/heroes/maya-cycle.webp"] = "data:image/webp;base64,AA==";
          Object.defineProperty(window, "wordRunMedia", { configurable: true, value: media });
          const oldArt = new Set(Object.entries(media).filter(([path]) => /\/maya-stride\d\.webp$/.test(path)).map(([, url]) => url));
          const painted = window.fallbackDrawings = new Set();
          const draw = CanvasRenderingContext2D.prototype.drawImage;
          CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
            const result = draw.call(this, image, ...args);
            if (this.canvas.id === "run-preview" && args.length === 4 && oldArt.has(image.currentSrc)) painted.add(image.currentSrc);
            return result;
          };
        },
      });
    });
    await page.goto(pathToFileURL(standalone).href);
    await page.waitForFunction(() => window.fallbackDrawings?.size === 8);
    console.log("Missing atlas: all eight individual fallback drawings painted");
  } finally { await page.close(); }
}

(async () => {
  const { CHARACTERS } = await import("./engine.mjs");
  const ids = process.argv.length > 3 ? process.argv.slice(3) : CHARACTERS.map(c => c.id);
  for (const mode of ["2d", "webgl"]) {
    const browser = await chromium.launch({ args: mode === "2d" ? ["--disable-webgl"] : ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
    try {
      await check(browser, mode, ids);
      if (mode === "2d") await checkMissingAtlas(browser);
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
