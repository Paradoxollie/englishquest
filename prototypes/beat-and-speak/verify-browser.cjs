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
    const imgs = [...document.querySelectorAll("img")];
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

async function checkDisplayResolution(browser) {
  for (const [width, height, density] of [[2560, 1440, 1], [390, 844, 3]]) {
    const ctx = await newContext(browser, { viewport: { width, height }, deviceScaleFactor: density });
    try {
      await ctx.addInitScript(() => {
        window.paintedWorlds = [];
        const drawImage = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
          if (this.canvas.id === "bs-scenery") {
            window.paintedWorlds.push([img.src.split("/").pop(), img.naturalWidth, img.naturalHeight]);
          }
          return drawImage.call(this, img, ...args);
        };
      });
      const page = await ctx.newPage();
      const artRequests = new Set();
      page.on("request", req => {
        const file = new URL(req.url()).pathname.split("/").pop();
        if (file.startsWith("world-")) artRequests.add(file);
      });
      await page.goto(url);
      assert.equal(artRequests.size, 0, "Opening the menu should fetch thumbnails only");
      await page.click("#btn-start");
      await waitForStage(page);
      await page.waitForFunction(() => window.paintedWorlds.length > 0);
      assert.deepEqual([...artRequests], ["world-archives.webp"]);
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
      if (width > 390) {
        const worlds = ["archives", "studio", "rooftops", "observatory", "citadel"];
        for (const [i, world] of worlds.entries()) {
          await page.evaluate(palier => { window.__SOUNDCASTER_DEBUG__.getState().palier = palier; }, i + 1);
          await page.waitForFunction(file => window.paintedWorlds.at(-1)?.[0] === file, "world-" + world + ".webp");
          const painted = await page.evaluate(() => window.paintedWorlds.at(-1));
          assert.deepEqual(painted.slice(1), [1672, 941], world + " must use the full-size source");
        }
        const paints = await page.evaluate(() => window.paintedWorlds.length);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.equal(await page.evaluate(() => window.paintedWorlds.length), paints, "A static panorama must not repaint on every beat");
      }
    } finally {
      await ctx.close();
    }
  }
  console.log("Native display resolution, rotation, touch mapping, five full-size panoramas and on-demand scenery verified.");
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
      assert.equal(await page.locator("[data-hero]").count(), 12, "All 12 heroes must appear");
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

    // 2. Mobile 390x844 & 320x680: Lobby + Pouvoir Tonique + Touch Seals + Swipe
    for (const vp of [{ width: 390, height: 844, tag: "390" }, { width: 320, height: 680, tag: "320" }, { width: 844, height: 390, tag: "landscape" }]) {
      const ctx = await newContext(browser, { viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(`${url}?track=stress-tap&hero=sora`, { waitUntil: "networkidle" });
      await checkNoOverflow(page, `Mobile ${vp.tag} Lobby`);
      await checkAllImagesLoaded(page, `Mobile ${vp.tag} Lobby`);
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
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(pathToFileURL(standaloneFile).href, { waitUntil: "load" });
      await checkAllImagesLoaded(page, "Standalone file:// Lobby");
      assert.equal(await page.locator(".bs-showcase-wings").count(), 0, "Standalone file:// must have ZERO wings by default!");
      await page.click("#btn-start");
      await waitForStage(page);
      await page.waitForFunction(playsMp3 => window.testSongs.some(el =>
        el.src.startsWith("data:audio/mpeg;base64,") &&
        (playsMp3 ? el.currentTime > 0.12 : window.__SOUNDCASTER_DEBUG__.getState().songTimeSec > 0.2)
      ), playsMp3, { timeout: 8000 });
      assert.equal(await page.evaluate(() => Object.keys(window.__BEAT_AND_SPEAK_ART__ || {}).length), 40);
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
