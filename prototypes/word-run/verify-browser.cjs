// Build first with node prototypes/word-run/build.mjs. PLAYWRIGHT_MODULE may point to an installed Playwright.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const root = path.resolve(__dirname, "../../public");
const output = path.resolve(__dirname, "../../output/word-run/qa");
const origin = "https://word-run.test";
const heroIds = ["maya", "sam", "k7", "rowan", "silex", "atlas"];
const secondCrew = ["ollie", "alma", "basile", "brune", "juno", "iona"];
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".mjs": "text/javascript", ".webp": "image/webp", ".jpg": "image/jpeg",
  ".png": "image/png", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".svg": "image/svg+xml",
};

async function checkPromptLayout(page) {
  const bounds = await page.evaluate(() => {
    const box = id => document.querySelector(id).getBoundingClientRect();
    const view = window.__WORD_RUN_DEBUG__.getView();
    return {
      promptTop: box("#hero-bubble").top, promptBottom: box("#hero-bubble").bottom,
      promptRight: box("#hero-bubble").right,
      side: document.querySelector("#hero-bubble").hasAttribute("data-side"),
      trail: document.querySelector("#hero-bubble").hasAttribute("data-trail"),
      headX: box("#game-canvas").left + view.heroX, headY: box("#game-canvas").top + view.heroY,
      heroLeft: box("#game-canvas").left + view.heroLeft, heroTop: box("#game-canvas").top + view.heroTop,
      promptWidth: box("#hero-bubble").width, promptLeft: box("#hero-bubble").left,
      laneTop: box("#game-canvas").top + view.upperLaneY,
      hudBottom: box(".hud-bar").bottom, stageTop: box("#stage").top, trackTop: box("#game-canvas").top,
      trackHeight: box("#game-canvas").height, trackBottom: box("#game-canvas").bottom,
      hudControlsOnScreen: ["#btn-pause", "#btn-music"].every(id => {
        const r = box(id);
        return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1;
      }),
      viewport: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth,
      controlsFit: [...document.querySelectorAll("#route-map li")].filter(item => item.offsetWidth).every(item => {
        const r = item.getBoundingClientRect(), card = box("#hero-bubble");
        return r.left >= card.left && r.right <= card.right && r.bottom <= card.bottom;
      }),
    };
  });
  assert.ok(bounds.overflow <= 1, "no horizontal game overflow");
  assert.ok(bounds.hudControlsOnScreen, "both HUD controls fit in the viewport");
  assert.ok(bounds.promptTop >= bounds.stageTop && bounds.promptBottom <= bounds.trackBottom);
  if (bounds.side) {
    assert.ok(bounds.promptWidth <= 350 && bounds.promptRight < bounds.headX &&
      bounds.promptBottom <= bounds.heroTop - 6 && bounds.heroTop - bounds.promptBottom < 85,
      "Speech above the runner's left shoulder " + JSON.stringify(bounds));
  } else {
    const ceiling = bounds.trail ? bounds.heroTop : Math.min(bounds.laneTop, bounds.heroTop);
    assert.ok(bounds.promptLeft >= 0 && bounds.promptBottom <= ceiling - 6 && ceiling - bounds.promptBottom < 145,
      "Speech close to the upper lane, with room for the targets " + JSON.stringify(bounds));
  }
  assert.ok(bounds.trackBottom <= bounds.viewport + 1);
  assert.ok(bounds.controlsFit, "The route legend fits inside the field note");
}

async function longGrammarReview() {
  const { WORD_RUN_BANK } = await import("./bank-data.mjs");
  const [longest] = WORD_RUN_BANK.gates[7].filter(q => q[0] === "grammar")
    .sort((left, right) => right[1].length - left[1].length);
  assert.ok(longest && longest[1].length >= 45, "a long B2+ grammar prompt exists");
  return "grammar:" + longest[1];
}

async function checkReadingAtApex(page) {
  await page.locator("#btn-pause").click();
  const gaps = await page.evaluate(async () => {
    const p = window.__WORD_RUN_DEBUG__.getState().player;
    const saved = { y: p.y, onGround: p.onGround, vy: p.vy };
    try {
      p.y = 40;
      p.onGround = false;
      p.vy = 0;
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const v = window.__WORD_RUN_DEBUG__.getView();
      const card = document.querySelector("#hero-bubble").getBoundingClientRect();
      const track = document.querySelector("#game-canvas").getBoundingClientRect();
      return { above: track.top + v.heroTop - card.bottom, beside: track.left + v.heroLeft - card.right,
        headOnTrack: v.heroTop, laneGap: track.top + v.upperLaneY - card.bottom,
        side: document.querySelector("#hero-bubble").hasAttribute("data-side") };
    } finally {
      Object.assign(p, saved);
    }
  });
  assert.ok(gaps.headOnTrack >= 2 && (gaps.above >= 7 || (gaps.side && gaps.beside >= -1)),
    "The raised runner stays in view and outside the speech bubble " + JSON.stringify(gaps));
  if (!gaps.side) assert.ok(gaps.laneGap >= 7, "All three answers stay outside the speech bubble");
  await page.locator("#btn-resume").click();
}

async function checkLandscape(page) {
  const { BIOMES } = await import("./engine.mjs");
  const prints = await page.evaluate(async urls => {
    const s = window.__WORD_RUN_DEBUG__.getState(), before = [s.biomeIndex,s.player.x];
    const art = document.querySelector("#landscape-canvas"), probe = document.createElement("canvas");
    probe.width = 42; probe.height = 30;
    const ctx = probe.getContext("2d",{willReadFrequently:true});
    const paint = () => window.dispatchEvent(new Event("resize"));
    const sample = () => {
      ctx.drawImage(art,0,0,42,30);
      const bytes = ctx.getImageData(0,0,42,30).data;
      const colors = new Set();
      for(let i=0;i<bytes.length;i+=4) colors.add((bytes[i]<<16)+(bytes[i+1]<<8)+bytes[i+2]);
      return [colors.size, [...bytes].join(",")];
    };
    const result = [];
    try {
      for(const [i,biome] of urls.entries()) {
        const image = new Image(); image.src = biome.backdrop; await image.decode();
        s.biomeIndex = i; s.player.x = 0; paint();
        const until = performance.now()+5000;
        while(art.dataset.place!==biome.id && performance.now()<until) {
          await new Promise(r=>requestAnimationFrame(r)); paint();
        }
        if(art.dataset.place!==biome.id) throw Error("Décor non chargé : "+biome.id);
        const first = sample(), dpr = Math.min(1.5,devicePixelRatio||1);
        const tile = Math.ceil(image.naturalWidth*Math.max(art.width/image.naturalWidth,art.height/image.naturalHeight));
        const travel = tile/(.13*dpr);
        s.player.x = travel*1234.5; paint(); const moved=sample();
        s.player.x = travel*1234; paint(); const wrapped=sample();
        result.push({ colors:first[0], edge:moved[0], distant:wrapped[1]===first[1], scroll:moved[1]!==first[1], id:first[1] });
      }
    } finally { [s.biomeIndex,s.player.x]=before; paint(); }
    return result;
  },BIOMES.map(({id,backdrop})=>({id,backdrop})));
  assert.equal(new Set(prints.map(p=>p.id)).size,4);
  assert.ok(prints.every(p=>p.colors>150 && p.edge>150 && p.scroll && p.distant),"complete art after 617 panorama cycles");
}

async function checkPortal(page, name, touch, longPrompt) {
  await page.waitForFunction(() => window.__WORD_RUN_DEBUG__.getState().inFocus, null, { timeout: 60000 });
  await checkPromptLayout(page);
  await checkReadingAtApex(page);
  const portal = await page.evaluate(() => {
    const s = window.__WORD_RUN_DEBUG__.getState(), ch = s.challenge;
    return { x:ch.crestX, start:ch.arenaStartX, id:ch.id, answer:ch.answer, prompt:ch.prompt, choices:ch.choices };
  });
  if (longPrompt) assert.ok(portal.prompt.length >= 45);
  assert.deepEqual(await page.locator("#route-map strong").allTextContents(), portal.choices.map(c=>c.en));
  assert.equal(await page.locator("#route-map button, #answer-options, #confirm-answer").count(),0);
  await page.keyboard.press("1");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(()=>window.__WORD_RUN_DEBUG__.getState().challenge.id),portal.id);
  const correct = name === "desktop" || name === "mobile-3d";
  // Choose the lowest suitable route. Each move is an actual keyboard or touch input.
  const lane = portal.choices.findLastIndex(choice=>choice.correct === correct);
  await page.waitForFunction(start => {
    const p=window.__WORD_RUN_DEBUG__.getState().player; return p.x>start+75 && p.onGround;
  },portal.start);
  const goal = [256,354,450][lane];
  const input = touch ? await page.context().newCDPSession(page) : null;
  const box = await page.locator("#stage").boundingBox();
  for(let moves=0;moves<3;moves++) {
    const y = await page.evaluate(()=>window.__WORD_RUN_DEBUG__.getState().player.y);
    if(Math.abs(goal-y)<12) break;
    const up = y>goal, key=up ? "ArrowUp" : "ArrowDown";
    if (touch) await input.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width*(up ? .8 : .2),y:box.y+box.height*.74}]});
    else await page.keyboard.down(key);
    await page.waitForFunction(lastY => {
      const p=window.__WORD_RUN_DEBUG__.getState().player;
      return p.onGround && Math.abs(p.y-lastY)>60;
    },y, { timeout:10000 });
    if (touch) await input.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    else await page.keyboard.up(key);
  }
  await input?.detach();
  await page.waitForFunction(gateX=>window.__WORD_RUN_DEBUG__.getState().player.x>gateX-205,portal.x);
  await page.screenshot({path:path.join(output,name+"-portal.png"),animations:"disabled"});
  await page.waitForFunction(()=>window.__WORD_RUN_DEBUG__.getState().journal.length>0,null,{timeout:60000});
  const result = await page.evaluate(()=>{
    const s=window.__WORD_RUN_DEBUG__.getState();
    return {phase:s.phase,id:s.challenge.id,entry:s.journal.at(-1),x:s.player.x,t:s.t};
  });
  assert.equal(result.entry.ok,correct);
  assert.equal(result.entry.en,portal.answer);
  if(correct) {
    assert.equal(result.phase,"run");
    assert.notEqual(result.id,portal.id);
    assert.equal(await page.locator("#coach-modal").isVisible(),false);
  } else {
    assert.equal(result.phase,"coach");
    assert.ok((await page.locator("#coach-answer").innerText()).includes(portal.answer));
    assert.ok((await page.locator("#coach-chosen").innerText()).includes(portal.choices[lane].en));
    await page.screenshot({path:path.join(output,name+"-correction.png"),animations:"disabled"});
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(()=>window.__WORD_RUN_DEBUG__.getState().t),result.t);
    await page.locator("#btn-coach-continue").click();
    await page.waitForFunction(old=>window.__WORD_RUN_DEBUG__.getState().challenge.id!==old,portal.id);
  }
  return portal.answer;
}

async function check({ name, width, height, level = 1, touch = false, noGL = false, noModule = false, loseContext = false }) {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
    args: noGL ? ["--disable-webgl"] : ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch });
    const errors = [];
    const inventory = {member:true,characters: [
      {id:"atlas",key:"eq_aurore_sam",playable:true,equipped:true,gold:120,level:13},
      {id:"k7",key:"eq_studio_sam",playable:false,equipped:false,gold:65,level:6},
      {id:"ollie",key:"eq_depart_ollie",playable:false,equipped:false,gold:35,level:2},
    ]};
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const request = route.request();
      const url = new URL(request.url());
      if(url.pathname==="/api/word-run/collection") return route.fulfill({json:name==="desktop" ? inventory : {member:false}});
      if (url.origin !== origin || request.method() !== "GET") {
        errors.push("Unexpected request: " + request.method() + " " + url.pathname);
        return route.abort();
      }
      if (noModule && url.pathname.endsWith("/vendor/three.module.js")) {
        return route.fulfill({ status: 404, body: "" });
      }
      const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
      assert.ok(file.startsWith(root + path.sep), "outside fixture");
      const body = await fs.readFile(file).catch(() => null);
      if (body === null) errors.push("Missing asset: " + url.pathname);
      return route.fulfill({
        status: body === null ? 404 : 200, body: body ?? "",
        contentType: types[path.extname(file)] || "application/octet-stream",
      });
    });
    const refusedModule = noModule
      ? page.waitForResponse(r => new URL(r.url()).pathname.endsWith("/vendor/three.module.js") && r.status() === 404)
      : null;
    if (level === 7) {
      // A returning player's saved vocabulary review picks a long B2+ grammar item from the real bank.
      await page.addInitScript(key => {
        localStorage.setItem("eq-word-run-v3", JSON.stringify({ reviewKeys: [key] }));
      }, await longGrammarReview());
    }
    await page.goto(origin + "/essais/word-run/index.html");
    const buttons = page.locator("#char-grid [data-char]");
    await buttons.first().waitFor({ state: "attached" });
    assert.deepEqual(await buttons.evaluateAll(items => items.map(b => b.dataset.char)), heroIds);
    const landing = await page.locator("#btn-start").evaluate(button => ({
      bottom: button.getBoundingClientRect().bottom, top: button.getBoundingClientRect().top,
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    assert.ok(landing.top >= 0 && landing.bottom <= height, name + ": start button in first viewport " + JSON.stringify(landing));
    assert.ok(landing.overflow <= 1, name + ": no horizontal scroll");
    await page.screenshot({ path: path.join(output, name + "-home.png"), animations: "disabled" });
    await page.locator("#crew-options > summary").click();
    const next = page.locator("#place-next");
    for (const id of ["archives", "studio", "observatoire", "quais"]) {
      await next.click();
      await page.waitForFunction(place => {
        const bg = document.querySelector("#poster-backdrop");
        return bg.dataset.place === place && bg.complete && bg.naturalWidth > 0;
      }, id);
    }

    for (const id of heroIds) {
      await page.locator('[data-char="' + id + '"]').click();
      await page.waitForFunction(hero => {
        const image = document.querySelector("#hero-preview");
        return image?.complete && image.naturalWidth > 0 && (image.currentSrc.includes("/" + hero + "-stride") || image.currentSrc.endsWith("/" + hero + "-run.webp"));
      }, id);
      assert.equal(await page.locator('[data-char="' + id + '"]').getAttribute("aria-pressed"), "true");
    }
    await page.locator("#crew-next").click();
    assert.deepEqual(await buttons.evaluateAll(items=>items.map(b=>b.dataset.char)),secondCrew);
    await page.locator('[data-char="ollie"]').click();
    assert.equal(await page.locator("#btn-start").isVisible(), false, "Ollie must be recruited before racing");
    await page.locator("#crew-next").click();
    assert.deepEqual(await buttons.evaluateAll(items => items.map(b => b.dataset.char)), ["zenith"]);
    await page.locator("#crew-prev").click();
    await page.locator('[data-char="basile"]').click();
    assert.equal(await page.locator("#btn-start").isVisible(),false);
    assert.ok(await page.locator("#crew-shop").isVisible());
    await page.locator("#crew-prev").click();
    if(name==="desktop") {
      await page.locator('[data-char="k7"]').click();
      assert.match(await page.locator("#crew-shop").getAttribute("href"),/eq_studio_sam/);
      assert.equal(await page.locator("#btn-start").isVisible(),false);
      inventory.characters[1].playable=true;
      await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
      await page.locator("#btn-start").waitFor();
      assert.equal(await page.locator("#btn-start").innerText(), "Jouer");
      assert.match(await page.locator("#crew-choice").innerText(), /K7/);
    }
    const hero = name === "desktop" ? "ollie" : "maya";
    if (hero === "ollie") {
      await page.locator("#crew-next").click();
      await page.locator('[data-char="ollie"]').click();
      assert.match(await page.locator("#crew-shop").getAttribute("href"), /eq_depart_ollie/);
      inventory.characters.find(item => item.id === "ollie").playable = true;
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await page.locator("#btn-start").waitFor();
    }
    await page.locator('[data-char="' + hero + '"]').click();
    await page.locator("#crew-options > summary").click();
    await page.locator('[data-level="' + level + '"]').click();
    const modes = page.locator("details").filter({ has: page.locator("#mode-grid") });
    await modes.locator("summary").click();
    await modes.locator('[data-mode="words"]').click();
    await modes.locator("summary").click();
    const workshop = page.locator("details").filter({ has: page.locator("#boost-grid") });
    await workshop.locator("summary").click();
    await workshop.locator('[data-boost="shield"]').click();
    await workshop.locator("summary").click();
    await page.locator("#btn-start").click();
    const expected = noGL || noModule ? "2d" : "webgl";
    if (refusedModule) await refusedModule;
    await page.locator('#stage[data-renderer="' + expected + '"]').waitFor();
    const state = () => page.evaluate(() => {
      const s = window.__WORD_RUN_DEBUG__.getState();
      return { character: s.character, level: s.startLevel, mode: s.mode, shield: s.shield };
    });
    assert.deepEqual(await state(), { character: hero, level, mode: "words", shield: true });
    assert.equal(await page.locator("#hud-cefr").innerText(), level === 7 ? "B2+" : "A1");
    await checkPromptLayout(page);
    await page.waitForFunction(() => window.__WORD_RUN_DEBUG__.getState().t > 0.02);
    if (touch) {
      const touchSession = await page.context().newCDPSession(page);
      const rect = await page.locator("#stage").boundingBox();
      for (const [held, x] of [["jumpHeld", 0.83], ["diveHeld", 0.16]]) {
        await touchSession.send("Input.dispatchTouchEvent", {
          type: "touchStart", touchPoints: [{ x: rect.x + rect.width * x, y: rect.y + rect.height * 0.7 }],
        });
        await page.waitForFunction(key => window.__WORD_RUN_DEBUG__.getState().input[key], held);
        await touchSession.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.waitForFunction(key => !window.__WORD_RUN_DEBUG__.getState().input[key], held);
      }
      await touchSession.detach();
    } else {
      for (const [key, held] of [["Space", "jumpHeld"], ["ArrowDown", "diveHeld"]]) {
        await page.keyboard.down(key);
        assert.ok(await page.evaluate(input => window.__WORD_RUN_DEBUG__.getState().input[input], held));
        await page.keyboard.up(key);
      }
    }
    await page.screenshot({ path: path.join(output, name + "-play.png"), animations: "disabled" });
    const portalBeforeLoss = loseContext === "paused";
    let recallAnswer;
    if (portalBeforeLoss) {
      recallAnswer = await checkPortal(page, name, touch, level === 7);
      await page.locator("#btn-pause").click();
      await page.locator("#pause-modal").waitFor();
    }
    if (loseContext) {
      const snapshot = await page.evaluateHandle(() => window.__WORD_RUN_DEBUG__.getState());
      const before = await snapshot.evaluate(s => [s.t, s.score, s.hearts, s.coins]);
      await page.evaluate(() => {
        const gl = document.querySelector("#game-canvas").getContext("webgl2");
        gl.getExtension("WEBGL_lose_context").loseContext();
      });
      await page.locator('#stage[data-renderer="2d"]').waitFor();
      assert.ok(await snapshot.evaluate(s => window.__WORD_RUN_DEBUG__.getState() === s), "same run after context loss");
      if (loseContext === "paused") {
        assert.deepEqual(await snapshot.evaluate(s => [s.t, s.score, s.hearts, s.coins]), before);
        assert.ok(await page.locator("#pause-modal").isVisible());
      } else {
        await page.waitForFunction(t => window.__WORD_RUN_DEBUG__.getState().t > t, before[0]);
        assert.equal(await page.locator("#pause-modal").isVisible(), false);
      }
      await snapshot.dispose();
    }
    if (loseContext !== "paused") {
      await page.locator("#btn-pause").click();
      await page.locator("#pause-modal").waitFor();
    }
    assert.match(await page.locator("#pause-summary").innerText(), new RegExp(hero, "i"));
    if(name==="desktop" || name==="landscape-2d") await checkLandscape(page);
    const pausedTime = await page.evaluate(() => window.__WORD_RUN_DEBUG__.getState().t);
    await page.locator("#btn-resume").click();
    await page.waitForFunction(t => window.__WORD_RUN_DEBUG__.getState().t > t, pausedTime);
    if (!portalBeforeLoss) recallAnswer = await checkPortal(page, name, touch, level === 7);
    await page.locator("#btn-pause").click();
    await page.locator("#btn-pause-end").click();
    await page.locator("#screen-end").waitFor();
    assert.match(await page.locator("#end-title").innerText(), new RegExp(hero, "i"));
    await page.locator("#review-box > summary").click();
    const recall = page.locator("#review-response");
    await recall.fill("not my answer");
    await recall.press("Enter");
    assert.match(await page.locator("#review-feedback").innerText(), /essaie encore/i);
    await recall.fill(recallAnswer);
    await recall.press("Enter");
    assert.match(await page.locator("#review-feedback").innerText(), /bonne réponse/i);
    await page.locator("#btn-back-home").click();
    await page.locator("#screen-home").waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS", name, width + "x" + height, expected, "two roster pages, HUD, pause, physical gate, English recall" +
      (loseContext ? ", recovered lost 3D context" : ""));
  } finally {
    await browser.close();
  }
}

async function offlineAdventure() {
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true });
    const errors = [], requests = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route(/^https?:/, route => {
      requests.push(route.request().url());
      return route.abort();
    });
    await page.addInitScript(() => Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }));
    await page.goto(pathToFileURL(path.join(output, "../Word-Run.html")).href);
    const covers = page.getByRole("button", { name: "Voir les couvertures" });
    await covers.tap();
    const gallery = page.getByRole("dialog", { name: "Les couvertures des jeux" });
    await gallery.waitFor();
    const pictures = await gallery.locator("img").evaluateAll(async images => {
      await Promise.all(images.map(image => image.decode()));
      return images.map(image => {
        const box = image.getBoundingClientRect();
        return image.naturalWidth >= 400 && image.src.startsWith("data:image/") &&
          box.left >= 0 && box.right <= innerWidth && Math.abs(box.width / box.height - 1.5) < 0.02;
      });
    });
    assert.deepEqual(pictures, [true, true, true, true]);
    await gallery.getByRole("button", { name: "Fermer" }).tap();
    await gallery.waitFor({ state: "hidden" });
    await page.locator("#crew-options > summary").tap();
    await page.locator("#place-next").tap();
    await page.locator("#place-next").tap();
    await page.locator('[data-char="silex"]').tap();
    for (const pose of ["jump", "slide"]) {
      await page.locator("#pose-demo").tap();
      await page.waitForFunction(p => {
        const img = document.querySelector("#hero-preview");
        return img.dataset.pose === p && img.complete && img.naturalWidth > 0;
      }, pose);
    }
    await page.locator("#crew-options > summary").tap();
    const start = page.locator("#btn-start");
    const box = await start.boundingBox();
    assert.ok(box.y + box.height <= 568);
    await start.tap();
    await page.locator('#stage[data-renderer="2d"]').waitFor();
    await page.waitForFunction(() => !window.__WORD_RUN_DEBUG__.getState().trailCue);
    await page.locator(".guide-face img").evaluate(image => image.decode());
    assert.equal(await page.locator("#bubble-kind").innerText(), "À mémoriser");
    const hint = page.locator("#btn-bubble-hint");
    await hint.tap();
    const read = () => page.evaluate(() => {
      const s = window.__WORD_RUN_DEBUG__.getState();
      return [s.phase, s.world, s.biomeIndex, s.t, s.player.x, s.challenge.word.toLowerCase()];
    });
    const before = await read();
    assert.deepEqual(before.slice(0, 3), ["study", 1, 2]);
    assert.ok((await page.locator("#bubble-prompt").innerText()).includes(before[5]));
    await page.waitForTimeout(300);
    assert.deepEqual(await read(), before);
    await page.locator("#btn-pause").tap();
    assert.ok(await page.locator(".graphics-2d").isVisible());
    await page.locator("#btn-resume").tap();
    await hint.tap();
    await page.waitForFunction(t => window.__WORD_RUN_DEBUG__.getState().t > t, before[3]);
    // Isolate the learning sequence by placing the runner at the physical
    // contact line. The five device scenarios exercise the input controls.
    for (let i = 0; i < before[5].length; i++) {
      await page.waitForFunction(() => window.__WORD_RUN_DEBUG__.getState().challenge.rowX != null);
      await page.evaluate(() => {
        const s = window.__WORD_RUN_DEBUG__.getState(), ch = s.challenge;
        const letter = s.items.find(item => item.type === "letter" && item.x === ch.rowX && item.correct);
        Object.assign(s.player, { x: letter.x - .1, y: letter.y + 32, vy: 0, onGround: true });
      });
      await page.waitForFunction(step => {
        const ch = window.__WORD_RUN_DEBUG__.getState().challenge;
        return ch.kind !== "spell" || ch.progress > step;
      }, i);
    }
    await page.waitForFunction(() => {
      const s = window.__WORD_RUN_DEBUG__.getState();
      return s.challenge.subKind === "vocab" && s.trail?.challengeId === s.challenge.id;
    });
    await page.evaluate(() => {
      const s = window.__WORD_RUN_DEBUG__.getState();
      Object.assign(s.player, { x: s.trail.endX + 1, y: 450, vy: 0, onGround: true });
    });
    await page.locator("#hero-bubble[data-model]:not([data-trail])").waitFor();
    const pair = await page.evaluate(() => {
      const ch = window.__WORD_RUN_DEBUG__.getState().challenge;
      return [ch.answer, ch.answerFr];
    });
    assert.equal(await page.locator("#bubble-prompt").textContent(), pair.join(" · "));
    assert.ok(await page.locator("#route-map").isHidden());
    await hint.tap();
    const remembered = await page.evaluate(() => window.__WORD_RUN_DEBUG__.getState().t);
    await page.waitForTimeout(180);
    assert.equal(await page.evaluate(() => window.__WORD_RUN_DEBUG__.getState().t), remembered);
    await hint.tap();
    await page.evaluate(() => {
      const s = window.__WORD_RUN_DEBUG__.getState();
      s.player.x = s.challenge.arenaStartX + 28;
    });
    await page.waitForFunction(() => document.getElementById("bubble-kind").textContent === "Traduis en anglais");
    assert.equal(await page.locator("#bubble-prompt").textContent(), "« " + pair[1] + " »");
    assert.ok(await hint.isHidden());
    assert.equal(await page.locator("#route-map strong").count(), 3);
    const hearts = await page.evaluate(() => {
      const s = window.__WORD_RUN_DEBUG__.getState(), ch = s.challenge;
      const sign = s.items.find(item => item.type === "crest" && item.challengeId === ch.id && !item.correct);
      Object.assign(s.player, { x: sign.x - .1, y: sign.y + 32, vy: 0, onGround: true });
      return s.hearts;
    });
    await page.locator("#coach-modal").waitFor();
    assert.equal(await page.locator("#coach-life").innerText(), "−1 cœur · " + (hearts-1) + "/3");
    assert.ok((await page.locator("#coach-why").innerText()).includes(pair[0]));
    await page.waitForTimeout(340);
    await page.locator("#btn-coach-continue").tap();
    for (let remaining = hearts - 2; remaining >= 0; remaining--) {
      await page.waitForFunction(() => {
        const s = window.__WORD_RUN_DEBUG__.getState();
        return s.phase === "run" && s.trail?.challengeId === s.challenge.id;
      });
      await page.evaluate(() => {
        const s = window.__WORD_RUN_DEBUG__.getState();
        Object.assign(s.player, { x: s.trail.endX + 1, y: 450, vy: 0, onGround: true });
      });
      await page.waitForFunction(() => {
        const ch = window.__WORD_RUN_DEBUG__.getState().challenge;
        return ch.rowX != null || ch.arenaSpawned;
      });
      await page.evaluate(() => {
        const s = window.__WORD_RUN_DEBUG__.getState(), ch = s.challenge;
        Object.assign(s.player, { x: (ch.rowX ?? ch.crestX)-.1, y: 305, vy: 0, onGround: false });
      });
      await page.locator("#coach-modal").waitFor();
      assert.equal(await page.locator("#hud-hearts .is-full").count(), remaining);
      assert.equal(await page.locator("#coach-life").innerText(), "−1 cœur · " + remaining + "/3");
      if (remaining === 0) assert.match(await page.locator("#btn-coach-continue").innerText(), /bilan/);
      await page.waitForTimeout(340);
      await page.locator("#btn-coach-continue").tap();
    }
    await page.locator("#screen-end").waitFor();
    await page.locator("#btn-back-home").tap();
    await page.locator("#screen-home").waitFor();
    assert.match(await page.locator("#crew-choice").innerText(), /studio/i);
    await page.locator("#crew-options > summary").tap();
    assert.match(await page.locator("#place-name").innerText(), /studio/i);
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log("PASS standalone WebKit offline, studio, spelling, translation study and recall, visible heart cost, touch resume and return home.");
  } finally { await browser.close(); }
}

async function main() {
  await fs.mkdir(output, { recursive: true });
  if (process.argv[2] === "offline") return offlineAdventure();
  const cases = [
    { name: "desktop", width: 1280, height: 820, loseContext: "paused" },
    { name: "mobile-3d", width: 390, height: 844, touch: true, loseContext: "playing" },
    { name: "mobile-2d", width: 320, height: 568, level: 7, touch: true, noGL: true },
    { name: "landscape-2d", width: 667, height: 375, level: 7, touch: true, noGL: true },
    { name: "missing-three", width: 390, height: 844, touch: true, noModule: true },
  ];
  const chosen = process.argv[2] ? cases.filter(c => c.name === process.argv[2]) : cases;
  assert.ok(chosen.length, "unknown browser case");
  for (const scenario of chosen) await check(scenario);
  if (!process.argv[2]) await offlineAdventure();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
