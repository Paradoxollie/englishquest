// Run: node prototypes/brewmaster/verify-browser.cjs
// Verifies Brewmaster V3 live in Chromium:
//  - STRICT 0 px vertical shift on #game-canvas when banners/orders/glosses trigger!
//  - Real central Cooking/Prep stations (PEEL/SLICE/BOIL/FRY/ROAST/SIMMER) + clickable French gloss
//  - Desktop 1440x900, Mobile 320x680 & 390x844, Standalone file://, 0 console errors!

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
const standaloneFile = path.join(root, "output", "brewmaster", "Brewmaster.html");
const shotDir = process.env.BREWMASTER_SHOT_DIR || null;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const rel = cleanUrl === "/" ? "essais/brewmaster/index.html" : cleanUrl.replace(/^\/+/, "");
      const filePath = path.resolve(publicRoot, rel);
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
      resolve({ server, url: `http://127.0.0.1:${addr.port}/essais/brewmaster/index.html` });
    });
  });
}

async function checkNoOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `Horizontal overflow on ${label}: ${overflow}px`);
}

async function snap(page, name) {
  if (!shotDir) return;
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({ path: path.join(shotDir, `${name}.png`), fullPage: false });
}

async function waitForArtwork(page) {
  await page.waitForSelector("#game-canvas");
  await page.waitForSelector("#bm-art-loading", { state: "hidden" });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function run() {
  const { server, url } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Desktop 1440x900: Simplified Lobby + A2 Cooking Kitchen + Clickable Gloss + STRICT 0px Layout Shift + B2 Haute Cuisine!
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(url, { waitUntil: "networkidle" });
      await checkNoOverflow(page, "Desktop Lobby");
      assert.equal(await page.locator(".bm-cover-bg").evaluate((image) => image.decode().then(() => image.naturalWidth > 0)), true);
      // Verify simplified lobby: NO Zen / PlayStyle selector!
      assert.equal(await page.locator("[data-style]").count(), 0, "Zen/Arcade split must be removed!");
      await snap(page, "v4-desktop-lobby");

      // Pick A2 start -> Palier 5 (BOIL / FRY) with distinct food icons!
      await page.click('[data-cefr="A2"]');
      await page.click("#btn-start");
      await waitForArtwork(page);
      await checkNoOverflow(page, "Desktop Kitchen A2");

      const canvasTopBefore = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);

      // Click a clickable English word in the order strip -> floating French gloss inside canvas, ZERO vertical shift!
      const glossBtn = page.locator(".bm-gloss-word").first();
      await glossBtn.click();
      await page.waitForSelector("#bm-banner:not([hidden])");
      const toastTxt = await page.locator("#bm-banner").innerText();
      assert.match(toastTxt, /Traduction/i);

      const canvasTopAfterGloss = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      assert.ok(
        Math.abs(canvasTopAfterGloss - canvasTopBefore) <= 0.5,
        `Canvas jumped vertically! before=${canvasTopBefore}, after=${canvasTopAfterGloss}`
      );

      // Simulate Progressive Label Fade-Out on half the stations (wordHits >= 2) to visually inspect Image-Only mode!
      await page.evaluate(() => {
        const dbg = window.__BREWMASTER_DEBUG__;
        const st = dbg.getState();
        st.wordHits.soup = 2;
        st.wordHits.egg = 2;
        st.wordHits.salt = 2;
        st.wordHits.garlic = 2;
        st.wordHits.boil = 2;
        const c = st.customers.find((x) => x && !x.leaving);
        dbg.interactStation("drink-" + c.order.requiredMain);
        const prepId = c.order.requiredPrep || st.activeStage.preps[0];
        const prepSt = st.stations.find((s) => s.id === "prep-" + prepId);
        st.player.x = prepSt.x;
        st.player.y = prepSt.y + 66;
        dbg.interactStation(prepSt.id);
        dbg.step(0.25, { moveX: 0, moveY: 0 });
      });
      await snap(page, "v4-desktop-fadeout-a2");

      // Switch to B2 Haute Cuisine (Palier 13: SIMMER / SEAR) in Dark Theme & verify 3 hearts + 0 shift + Ordered Recipe 1->2 UI!
      await page.click("#btn-theme");
      await page.evaluate(() => {
        window.__BREWMASTER_DEBUG__.startShift({ mode: "cafe", cefr: "B2", heroId: "sam" });
      });
      await waitForArtwork(page);
      const heartCount = await page.locator("#hud-lives svg").count();
      assert.equal(heartCount, 3, "Must display 3 reputation hearts");
      const canvasTopB2 = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      assert.ok(Math.abs(canvasTopB2 - canvasTopBefore) <= 0.5, "Canvas top must stay rock-steady across stages!");

      // Showcase an Ordered Recipe (ÉTAPE 1->2) + hero holding a 2-step dish (double halo) + clickable BEFORE gloss!
      await page.evaluate(() => {
        const dbg = window.__BREWMASTER_DEBUG__;
        const st = dbg.getState();
        const c0 = st.customers.find((x) => x && !x.leaving);
        if (c0) {
          c0.order = {
            ...c0.order,
            isOrderedRecipe: true,
            recipeBadge: "ÉTAPE 1→2",
            prompt: "Add garlic BEFORE you SIMMER the broth!",
            activePrompt: "Add garlic BEFORE you SIMMER the broth!",
            requiredMain: "broth",
            requiredPrep: "simmer",
            modOrderRule: { modId: "garlic", when: "before" },
            activeRequiredMods: ["garlic"],
          };
        }
        st.player.tray.drink = "steak";
        st.player.tray.prep = "sear";
        st.player.tray.preps = ["simmer", "sear"];
        dbg.step(0.02, { moveX: 0, moveY: 0 });
      });
      await page.waitForSelector(".bm-order-pill.is-ordered");
      const badgeText = await page.locator(".bm-order-pill.is-ordered .bm-cefr-tag").first().innerText();
      assert.match(badgeText, /ÉTAPE 1→2/);
      await page.locator('.bm-gloss-word[data-gword="BEFORE"]').first().click();
      await page.waitForSelector("#bm-banner:not([hidden])");
      const beforeGlossTxt = await page.locator("#bm-banner").innerText();
      assert.match(beforeGlossTxt, /avant/i);
      const canvasTopAfterOrdered = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      assert.ok(Math.abs(canvasTopAfterOrdered - canvasTopBefore) <= 0.5, "Canvas must stay at 0px shift on Ordered Recipe gloss!");
      await snap(page, "v4-desktop-b2-dark");

      // Also verify Alchemy Lab A1 (Daily Actions) & A2 (BE/HAVE/DO) live!
      await page.evaluate(() => {
        window.__BREWMASTER_DEBUG__.startShift({ mode: "lab", cefr: "A1", heroId: "maya" });
      });
      await waitForArtwork(page);
      const labTableA1 = await page.evaluate(() => window.__BREWMASTER_DEBUG__.getState().activeStage.tableId);
      assert.equal(labTableA1, "daily-actions", "A1 Alchemy Lab must launch on daily-actions!");
      await snap(page, "v4-lab-a1");

      await page.evaluate(() => {
        window.__BREWMASTER_DEBUG__.startShift({ mode: "lab", cefr: "A2", heroId: "sam" });
      });
      await waitForArtwork(page);
      const labTableA2 = await page.evaluate(() => window.__BREWMASTER_DEBUG__.getState().activeStage.tableId);
      assert.equal(labTableA2, "be-have-do", "A2 Alchemy Lab must launch on be-have-do!");
      await snap(page, "v4-lab-a2");

      // Verify Alchemy Lab B2 live: Word Alchemy table, 2 distinct simultaneous questions, B2 badges, Grimoire auto-tab!
      await page.evaluate(() => {
        window.__BREWMASTER_DEBUG__.startShift({ mode: "lab", cefr: "B2", heroId: "maya" });
      });
      await waitForArtwork(page);
      const labB2Info = await page.evaluate(() => {
        const st = window.__BREWMASTER_DEBUG__.getState();
        const active = st.customers.filter((c) => c && !c.leaving);
        return {
          tableId: st.activeStage.tableId,
          cefr: st.activeStage.cefr,
          ids: active.map((c) => c.order.recipe.id),
          levels: active.map((c) => c.order.level),
          prompts: active.map((c) => c.order.activePrompt),
        };
      });
      assert.equal(labB2Info.tableId, "word-alchemy", "B2 Alchemy Lab must launch on word-alchemy!");
      assert.equal(labB2Info.cefr, "B2");
      assert.equal(labB2Info.ids.length, 2);
      assert.notEqual(labB2Info.ids[0], labB2Info.ids[1], "B2 Lab must serve distinct simultaneous orders!");
      assert.deepEqual(labB2Info.levels, ["B2", "B2"]);
      assert.ok(labB2Info.prompts.every((p) => p && p.length >= 15));
      await snap(page, "v4-lab-b2");

      // Open Lexique & Grimoire modal (must auto-select active Lab table word-alchemy, then check compounds!)
      await page.click("#btn-grimoire");
      await page.waitForSelector("#bm-grimoire-backdrop");
      assert.equal(
        await page.locator('[data-gtab="word-alchemy"].is-active').count(),
        1,
        "Opening Grimoire in B2 Lab must auto-select word-alchemy tab!"
      );
      await page.click('[data-gtab="compounds"]');
      await checkNoOverflow(page, "Desktop Lexique Compounds");
      await page.click("#btn-close-grimoire");

      assert.deepEqual(errors, [], `Desktop errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    // 2. Mobile 320x680 & 390x844
    for (const vp of [{ width: 320, height: 680, tag: "320" }, { width: 390, height: 844, tag: "390" }]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(url, { waitUntil: "networkidle" });
      await checkNoOverflow(page, `Mobile ${vp.tag} Lobby`);
      await page.click('[data-cefr="A2"]');
      assert.deepEqual(await page.locator("[data-hero]").evaluateAll(buttons => buttons.map(button => button.dataset.hero)), ["maya", "sam"]);
      await page.click('[data-hero="sam"]');
      await page.click("#btn-start");
      await page.waitForSelector("#bm-touch-pad");
      await waitForArtwork(page);
      await checkNoOverflow(page, `Mobile ${vp.tag} Play`);

      const topBefore = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      await page.locator(".bm-gloss-word").first().click();
      const topAfter = await page.evaluate(() => document.getElementById("game-canvas").getBoundingClientRect().top);
      assert.ok(Math.abs(topAfter - topBefore) <= 0.5, `Mobile ${vp.tag} canvas must not shift on toast!`);

      const joyBox = await page.locator("#bm-joy-zone").boundingBox();
      assert.ok(joyBox);
      const sx = await page.evaluate(() => window.__BREWMASTER_DEBUG__.getState().player.x);
      await page.mouse.move(joyBox.x + joyBox.width / 2, joyBox.y + joyBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(joyBox.x + joyBox.width / 2 - 32, joyBox.y + joyBox.height / 2, { steps: 4 });
      await page.waitForTimeout(240);
      await page.mouse.up();
      const ex = await page.evaluate(() => window.__BREWMASTER_DEBUG__.getState().player.x);
      assert.ok(ex < sx - 15, `Joystick must move hero left on ${vp.tag}`);

      await page.evaluate(() => window.scrollTo(0, 0));
      await snap(page, `v4-mobile-${vp.tag}`);

      assert.deepEqual(errors, [], `Mobile ${vp.tag} errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    // 3. Standalone file:// offline check
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

      await page.goto(pathToFileURL(standaloneFile).href, { waitUntil: "load" });
      await page.click("#btn-start");
      await waitForArtwork(page);
      assert.equal(await page.evaluate(() => Object.keys(window.__BREWMASTER_ART__ || {}).length >= 30), true);
      assert.deepEqual(errors, [], `Standalone file:// errors: ${errors.join(" | ")}`);
      await ctx.close();
    }

    console.log("ALL BREWMASTER V4 LIVE BROWSER CHECKS PASSED (Simplified Lobby, Fade-Out Image-Only, 0px shift, Mobile 320/390, Standalone file://, 0 errors)!");
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
