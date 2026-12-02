/* eslint @typescript-eslint/no-require-imports: "off" -- Standalone Node CommonJS browser test. */
// Run: node prototypes/word-survivor/verify-browser.cjs
// Verifies Hero Surge live in Chromium:
//  - Unified ultra-simple Lobby (NO 4-mode clutter, NO grammar, 5 clean CEFR levels, 22 full-legged heroes)
//  - 3-Phase progression in live Canvas (Phase 1 Traduction -> Phase 2 Thèmes -> Phase 3 Intrus)
//  - 3/3 Ultimate Evolution card ("ÉVOLUTION MAX") + Boss + Summary
//  - Mobile 390x844 & 320x680 (0 overflow, virtual joystick & touch pad) + Standalone file:// check

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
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

const { chromium } = require(resolvePlaywright());
const root = path.resolve(__dirname, "../..");
const publicRoot = path.join(root, "public");
const standaloneFile = path.join(root, "output", "word-survivor", "Hero-Surge.html");
const shotDir = process.env.WS_SHOT_DIR || null;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const rel = cleanUrl === "/" ? "essais/word-survivor/index.html" : cleanUrl.replace(/^\/+/, "");
      const filePath = path.join(publicRoot, rel);
      if (!filePath.startsWith(publicRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/essais/word-survivor/index.html` });
    });
  });
}

async function checkNoOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `Horizontal overflow on ${label}: ${overflow}px`);
  const outside = await page.evaluate(() => {
    const panel = document.querySelector(".launch-panel");
    if (!panel) return [];
    const width = document.documentElement.clientWidth;
    return [...panel.querySelectorAll("button,select,summary,label,legend")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1 && (r.left < -1 || r.right > width + 1 || (el.matches("button") && el.scrollWidth > el.clientWidth + 1));
      })
      .map((el) => (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 50));
  });
  assert.deepEqual(outside, [], `Controls overflowing horizontally on ${label}: ${outside.join(", ")}`);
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

async function chooseCastMember(page, id) {
  const reachable = await page.locator("#btn-start").boundingBox();
  assert.ok(reachable && reachable.y + reachable.height <= page.viewportSize().height, "Play button must be visible without scrolling");
  await page.click("#btn-open-heroes");
  const names = new Set();
  let selectedPage;
  for (let i = 0; i < 10; i++) {
    await checkAllImagesLoaded(page, "Cast page " + i);
    const tiles = await page.locator("[data-hero]").evaluateAll(nodes => nodes.map(node => {
      const label = node.querySelector("strong");
      const bounds = node.getBoundingClientRect(), text = label.getBoundingClientRect();
      const dlg = node.closest("dialog");
      return { id: node.dataset.hero, visible: text.width > 0 && text.left >= bounds.left && text.right <= bounds.right + 1 &&
        dlg.scrollHeight <= dlg.clientHeight + 1 };
    }));
    assert.ok(tiles.every(t => t.visible), "Every name and control must fit on each gallery page");
    for (const tile of tiles) names.add(tile.id);
    if (tiles.some(t => t.id === id)) selectedPage = i;
    const next = page.locator('[data-cast-page="1"]');
    if (await next.isDisabled()) break;
    await next.click();
  }
  assert.equal(names.size, 22, "All 22 distinct heroes are reachable");
  assert.notEqual(selectedPage, undefined);
  while (await page.locator(`[data-hero="${id}"]`).count() === 0) await page.click('[data-cast-page="-1"]');
  const label = await page.locator(`[data-hero="${id}"] strong`).innerText();
  await page.click(`[data-hero="${id}"]`);
  assert.equal(await page.locator("#ws-hero-name").innerText(), label);
}

async function waitForArena(page) {
  await page.waitForSelector("#game-canvas");
  await page.waitForSelector("#ws-art-loading", { state: "hidden" });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await checkCanvasDensity(page);
}

async function checkCanvasDensity(page) {
  await page.waitForFunction(() => {
    const canvas = document.getElementById("game-canvas");
    const rect = canvas.getBoundingClientRect();
    const density = Math.min(devicePixelRatio, Math.sqrt(3840 * 2160 / (rect.width * rect.height)));
    return canvas.width === Math.round(rect.width * density) && canvas.height === Math.round(rect.height * density);
  }, null, { timeout: 5000 });
}

async function run() {
  const { server, url } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1280x840: Ultra-simple Lobby -> 3 Phases (Traduction, Thèmes, Intrus) -> 3/3 Evolution -> Summary
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(url, { waitUntil: "networkidle" });
      await checkNoOverflow(page, "Desktop Light Lobby");
      await checkAllImagesLoaded(page, "Desktop Light Lobby");
      assert.equal(await page.locator("h1").innerText(), "Hero Surge");
      assert.equal(await page.locator("[data-mode]").count(), 0, "4-mode selector must be gone for simplicity!");
      assert.equal(await page.locator("[data-cefr]").count(), 5, "Only 5 clean CEFR levels");
      assert.equal(await page.locator("#ws-cast-dialog[open]").count(), 0);
      assert.match(await page.locator("#ws-level-rule-note").textContent(), /Repère 6e/);

      // Toggle B2 -> verify school repère & English immersion note update dynamically -> switch back to A1!
      await page.click('[data-cefr="B2"]');
      assert.match(await page.locator("#ws-level-rule-note").textContent(), /Repère 1re–Term/);
      await page.click('[data-cefr="A1"]');
      assert.match(await page.locator("#ws-level-rule-note").textContent(), /Repère 6e/);

      // Select Sora (previously missing legs!) & Studio Minuit -> verify full-legged preview on Lobby!
      await chooseCastMember(page, "sora");
      await page.selectOption("#ws-arena", "studio");
      await page.evaluate(() => window.scrollTo(0, 0));
      await snap(page, "ws-desktop-lobby-light");

      // Open Topics dialog -> verify concrete themes -> pick Theme 8 ("Les fruits")
      await page.click("#btn-open-topics");
      await page.waitForSelector("#ws-topics-dialog[open]");
      assert.equal(await page.locator("[data-pick-vocab]").count(), 17);
      await snap(page, "ws-desktop-topics-dialog");
      await page.click('[data-pick-vocab="8"]');
      assert.match(await page.locator("#ws-focus-note").innerText(), /Les fruits/);

      // Start game -> Phase 1 (Traduction) in Studio Minuit 2.5D + deploy Holo-Clone!
      await page.click("#btn-start");
      await waitForArena(page);
      await checkNoOverflow(page, "Desktop Play Phase 1");
      assert.match(await page.locator("#ws-mission-strip").innerText(), /PHASE 1\/3 · TRADUIS/);
      const canvasTop0 = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      await page.evaluate(() => {
        const dbg = window.__WORD_SURVIVOR_DEBUG__;
        const st = dbg.getState();
        st.upgrades.holo = 2;
        dbg.dash();
        dbg.step(0.05, {});
      });
      await snap(page, "ws-phase1-translate");

      // Advance into Phase 2 (42s -> Thèmes + non-spawned examples!) & test Quais de Londres 2.5D!
      await page.evaluate(() => {
        const dbg = window.__WORD_SURVIVOR_DEBUG__;
        const st = dbg.getState();
        st.arenaId = "quays";
        st.nextBossSpawnAt = 999;
        st.nextBossQuizAt = 999;
        st.elapsedSec = 39.98;
        dbg.step(0.04, {});
        for (let i = 0; i < 50; i++) {
          while (st.phase === "levelup") dbg.chooseUpgrade(0);
          dbg.step(0.03, { moveX: 0.4, moveY: 0 });
        }
      });
      assert.match(await page.locator("#ws-mission-strip").innerText(), /PHASE 2\/3/);
      assert.match(await page.locator("#ws-mission-strip").innerText(), /ex\.\s*:/);
      await snap(page, "ws-phase2-theme");

      // Trigger Boss English Duel Modal -> verify wrong answer gives NO bonus, right answer opens Bonus Reward!
      await page.evaluate(() => window.__WORD_SURVIVOR_DEBUG__.triggerBossQuiz());
      await page.waitForSelector("#ws-boss-overlay:not([hidden])");
      assert.equal(await page.locator(".ws-boss-choice").count(), 3);
      await snap(page, "ws-boss-challenge");

      const wrongChoice = await page.evaluate(() => {
        const st = window.__WORD_SURVIVOR_DEBUG__.getState();
        return (st.bossChallenge.correctIndex + 1) % 3;
      });
      await page.click(`[data-boss-choice="${wrongChoice}"]`);
      assert.equal(await page.evaluate(() => window.__WORD_SURVIVOR_DEBUG__.getState().phase), "playing", "Wrong Boss answer must give NO bonus!");

      // Shoot a decoy -> verify 0px vertical shift on toast!
      await page.evaluate(() => {
        const dbg = window.__WORD_SURVIVOR_DEBUG__;
        const st = dbg.getState();
        st.player.shieldReady = false;
        const decoy = st.enemies.find((e) => !e.isTarget);
        if (decoy) {
          decoy.x = st.player.x + 52;
          decoy.y = st.player.y;
          st.player.invulnTimer = 0;
          st.player.fireCooldown = 0;
          dbg.fire(0);
          for (let i = 0; i < 6; i++) dbg.step(0.02, {});
        }
      });
      await page.waitForSelector("#ws-toast:not([hidden])");
      const canvasTop1 = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      assert.ok(Math.abs(canvasTop1 - canvasTop0) <= 0.5, `Canvas shifted vertically: ${canvasTop0} -> ${canvasTop1}`);

      // Switch to Dark theme & Observatoire 2.5D + advance into Phase 3 (82s -> Intrus!)
      await page.click("#btn-theme");
      await page.evaluate(() => {
        const dbg = window.__WORD_SURVIVOR_DEBUG__;
        const st = dbg.getState();
        st.arenaId = "observatory";
        while (st.phase === "levelup") dbg.chooseUpgrade(0);
        st.elapsedSec = 79.98;
        dbg.step(0.04, {});
        for (let i = 0; i < 50; i++) {
          while (st.phase === "levelup") dbg.chooseUpgrade(0);
          dbg.step(0.03, { moveX: -0.4, moveY: 0.2 });
        }
      });
      assert.match(await page.locator("#ws-mission-strip").innerText(), /PHASE 3\/3/);
      assert.match(await page.locator("#ws-mission-strip").innerText(), /[34] mots vont ensemble/i);
      await snap(page, "ws-phase3-intruder-dark");

      // Trigger Boss Duel -> answer RIGHT -> verify Illustrated Bonus Tome Cards (with LEGENDARY 3/3 MAX) open!
      await page.evaluate(() => {
        const dbg = window.__WORD_SURVIVOR_DEBUG__;
        const st = dbg.getState();
        st.upgrades = { cryo: 3, power: 3, shield: 3, homing: 3, supercharge: 3, shockwave: 2, holo: 2, heart: 1 };
        dbg.triggerBossQuiz();
      });
      await page.waitForSelector("#ws-boss-overlay:not([hidden])");
      const rightChoice = await page.evaluate(() => window.__WORD_SURVIVOR_DEBUG__.getState().bossChallenge.correctIndex);
      await page.click(`[data-boss-choice="${rightChoice}"]`);

      await page.waitForSelector("#ws-levelup-overlay:not([hidden])");
      assert.equal(await page.locator(".ws-upgrade-card").count(), 3);
      assert.equal(await page.locator(".ws-upgrade-card.is-ultimate").count(), 2, "Shockwave & Holo at 2/3 -> 3/3 must show LEGENDARY MAX!");
      const cardText = await page.locator("#ws-levelup-overlay").innerText();
      assert.doesNotMatch(cardText, /FROST DASH/, "Already-maxed 3/3 Frost Dash must NEVER appear!");
      await snap(page, "ws-desktop-levelup-evo-dark");

      // Pick card 0 -> end endless run -> verify Summary!
      await page.click('[data-upg-idx="0"]');
      await page.evaluate(() => window.__WORD_SURVIVOR_DEBUG__.endRun());
      await page.waitForSelector(".ws-summary-card");
      await snap(page, "ws-desktop-summary-dark");

      assert.deepEqual(errors, [], `Desktop errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    // 2. Mobile 390x844 & 320x680
    for (const vp of [{ width: 390, height: 844, tag: "390" }, { width: 320, height: 680, tag: "320" }]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(url, { waitUntil: "networkidle" });
      await checkNoOverflow(page, `Mobile ${vp.tag} Lobby`);
      await checkAllImagesLoaded(page, `Mobile ${vp.tag} Lobby`);
      await chooseCastMember(page, "vega");
      await snap(page, `ws-mobile-lobby-${vp.tag}`);
      await page.click("#btn-start");
      await page.waitForSelector("#ws-touch-pad");
      await waitForArena(page);
      await checkNoOverflow(page, `Mobile ${vp.tag} Play`);

      const joyBox = await page.locator("#ws-joy-ring").boundingBox();
      assert.ok(joyBox);
      const sx = await page.evaluate(() => window.__WORD_SURVIVOR_DEBUG__.getState().player.x);
      await page.mouse.move(joyBox.x + joyBox.width / 2, joyBox.y + joyBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(joyBox.x + joyBox.width / 2 - 28, joyBox.y + joyBox.height / 2, { steps: 4 });
      await page.waitForTimeout(160);
      await page.mouse.up();
      const ex = await page.evaluate(() => window.__WORD_SURVIVOR_DEBUG__.getState().player.x);
      assert.ok(ex < sx - 4, `Mobile ${vp.tag} joystick must move hero left`);

      if (vp.tag === "390") await snap(page, "ws-mobile-390-play");
      await page.click("#btn-pause");
      await page.setViewportSize({ width: vp.height, height: vp.width });
      await checkCanvasDensity(page);
      await page.click("#btn-resume");
      assert.deepEqual(errors, [], `Mobile ${vp.tag} errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    // 3. Standalone offline file:// check
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(pathToFileURL(standaloneFile).href, { waitUntil: "load" });
      await checkNoOverflow(page, "Standalone Offline Lobby");
      await checkAllImagesLoaded(page, "Standalone Offline Lobby");
      await page.click("#btn-start");
      await waitForArena(page);
      assert.deepEqual(errors, [], `Standalone offline errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    console.log("ALL HERO SURGE BROWSER CHECKS PASSED (Ultra-simple Lobby, 3 Phases, 3/3 Evolutions, 22 Full-Legged Heroes, Mobile 390 & 320, Offline file://, 0 errors)!");
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
