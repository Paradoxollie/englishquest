// node scripts/tests/game-launch-browser.cjs [site URL] [--classroom]
// PLAYWRIGHT_MODULE and PLAYWRIGHT_EXECUTABLE_PATH may select an installed Chromium.
// GAME_LAUNCH_SHOTS is an optional directory for the launch-screen screenshots.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const axePath = require.resolve("axe-core/axe.min.js");
const origin = new URL(process.argv.slice(2).find(arg => !arg.startsWith("--")) || "http://127.0.0.1:3000").origin;
const games = {
  "grammar-rush": "Grammar Rush",
  "enigma-scroll": "Enigma Scroll",
  "echo-signal": "Echo Signal",
  "flash-translation": "Flash Translation",
  flashback: "Flashback",
  "speed-verb-challenge": "Speed Verb Challenge",
  "spell-strike": "Spell Strike",
  wordfall: "Wordfall",
  "space-lex": "Lexicon Blaster",
  "inkbound-arena": "Inkbound Arena",
  "word-run": "Word Run",
  brewmaster: "Brewmaster",
};
const frames = { "word-run": "Word Run", "inkbound-arena": "Inkbound Arena", brewmaster: "Brewmaster" };
const devices = [
  { name: "ordinateur", width: 1280, height: 800, theme: "light", touch: false },
  { name: "telephone", width: 390, height: 844, theme: "dark", touch: true },
];
const failureMessages = [];
const shots = process.env.GAME_LAUNCH_SHOTS;
const filteredGames = Object.keys(games).filter(slug => !process.env.GAME_LAUNCH_FILTER || slug === process.env.GAME_LAUNCH_FILTER);
assert.ok(filteredGames.length, "Unknown GAME_LAUNCH_FILTER");

async function createContext(browser, device) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    hasTouch: device.touch,
    isMobile: device.touch,
    colorScheme: device.theme,
    reducedMotion: "reduce",
    // The project proxy uses this standard header to exclude automated visits.
    extraHTTPHeaders: { purpose: "prefetch" },
  });
  await context.addInitScript(theme => {
    try { localStorage.setItem("eq-theme", theme); } catch {}
  }, device.theme);
  for (const endpoint of ["track-visit", "parties-invitees"]) {
    await context.route("**/api/" + endpoint, route => route.fulfill({ json: { ok: true } }));
  }
  return context;
}

function surface(parent, slug) {
  return frames[slug] ? parent.frameLocator('iframe[title="' + frames[slug] + '"]') : parent;
}

function playScreen(parent, slug) {
  const game = surface(parent, slug);
  if (slug === "brewmaster") return game.locator("#game-canvas");
  if (slug === "word-run") return game.locator("#screen-play");
  if (slug === "inkbound-arena") return game.locator("#battle-controls");
  return game.locator(".eq-game-play");
}

async function catalogue(page, device) {
  await page.goto(origin + "/play");
  const cards = page.locator(".eq-games-grid a.eq-game-card");
  const paths = await cards.evaluateAll(links => links.map(link => new URL(link.href).pathname).sort());
  assert.deepEqual(paths, Object.keys(games).map(slug => "/play/" + slug).sort());
  const arena = cards.filter({ has: page.getByRole("heading", { name: "Inkbound Arena", exact: true }) });
  await arena.scrollIntoViewIfNeeded();
  const cover = async locator => {
    const handle = await locator.elementHandle();
    try {
      await page.waitForFunction(img => img.complete && img.naturalWidth > 0, handle);
      return await handle.evaluate(img => {
        const url = new URL(img.currentSrc);
        return url.searchParams.get("url") || url.pathname;
      });
    } finally { await handle.dispose(); }
  };
  const image = await cover(arena.locator("img"));
  assert.equal(image, "/inkbound-arena/art/arena-cover-ollie.webp");
  const brewmaster = cards.filter({ has: page.getByRole("heading", { name: "Brewmaster", exact: true }) });
  await brewmaster.scrollIntoViewIfNeeded();
  assert.equal(await cover(brewmaster.locator("img")), "/art/bd/heros-jeu-brewmaster-pelage.webp");
  if (shots) await arena.screenshot({ path: path.join(shots, device.name + "-carte-inkbound.png") });
  await arena.click();
  await page.getByRole("heading", { level: 1, name: "Inkbound Arena" }).waitFor();
  assert.equal(await cover(page.locator(".launch-cover img")), image);
}

async function checkFit(root, panel) {
  assert.ok(await root.locator("html").evaluate(html => html.scrollWidth <= html.clientWidth + 1),
    "The document fits the viewport");
  const outside = await panel.evaluate(node => {
    const width = node.ownerDocument.documentElement.clientWidth;
    return [...node.querySelectorAll("button,select,summary,label,legend")]
      .filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1 &&
          (r.left < -1 || r.right > width + 1 || (el.matches("button,summary,.difficulty-option") && el.scrollWidth > el.clientWidth + 1));
      }).map(el => (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 60));
  });
  assert.deepEqual(outside, [], "Visible choices and labels fit horizontally");
}

async function checkReadability(frame, panel) {
  await frame.addScriptTag({ path: axePath });
  const violations = await frame.evaluate(async () => {
    const result = await window.axe.run(".launch-panel, #comfort, #btn-home-music", {
      runOnly: { type: "rule", values: ["color-contrast", "button-name", "label", "aria-valid-attr-value"] },
      resultTypes: ["violations"],
    });
    return result.violations.flatMap(issue => issue.nodes.map(node =>
      issue.id + " " + node.target.join(" ") + " " + (node.any[0]?.message || "")));
  });
  assert.deepEqual(violations, [], "Text contrast and accessible controls");
  const metrics = await panel.evaluate(node => {
    const rules = node.querySelector(".launch-rules > summary");
    const intro = node.querySelector(".launch-intro");
    const play = node.querySelector(".launch-play");
    const settings = node.querySelector(".launch-settings");
    const before = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return {
      order: before(intro, rules) && before(rules, play) && (!settings || (before(intro, settings) && before(settings, play))),
      text: [intro, rules, play].map(el => parseFloat(getComputedStyle(el).fontSize)),
      playHeight: play.getBoundingClientRect().height,
    };
  });
  assert.ok(metrics.order, "Aims, instructions and options precede Play in reading order");
  assert.ok(metrics.text[0] >= 15 && metrics.text[1] >= 14 && metrics.text[2] >= 14, "Readable type on the main controls: " + metrics.text);
  assert.ok(metrics.playHeight >= 44, "Play has a 44px touch target: " + metrics.playHeight);
}

async function reveal(control) {
  // Exercise the actual disclosure control, including settings hidden at this screen size.
  while (!await control.isVisible()) {
    const closed = control.locator("xpath=ancestor::details[not(@open)]").first();
    if (!await closed.count()) break;
    await closed.locator(":scope > summary").click();
  }
}

async function checkDrawers(settings) {
  for (const drawer of await settings.locator("details").all()) {
    const summary = drawer.locator(":scope > summary");
    await reveal(summary);
    const initiallyOpen = await drawer.evaluate(el => el.open);
    await summary.press("Enter");
    assert.equal(await drawer.evaluate(el => el.open), !initiallyOpen, await summary.innerText());
    await summary.press("Enter");
    assert.equal(await drawer.evaluate(el => el.open), initiallyOpen, "The setting can be reopened");
  }
}

async function pickAlternative(settings, slug, device) {
  if (slug === "brewmaster") {
    assert.deepEqual(await settings.locator("[data-hero]").evaluateAll(buttons => buttons.map(button => button.dataset.hero)), ["maya", "sam"]);
    for (const selector of ['[data-mode="lab"]', '[data-cefr="A2"]', '[data-hero="sam"]']) {
      const option = settings.locator(selector);
      await option.press("Enter");
      assert.equal(await option.getAttribute("aria-pressed"), "true");
    }
    return "Sam";
  }
  if (slug === "word-run") {
    const level = settings.locator('[data-level="3"]');
    await reveal(level);
    await level.click();
    assert.equal(await level.getAttribute("aria-pressed"), "true");
    const mode = settings.locator('[data-mode="letters"]');
    await reveal(mode);
    await mode.click();
    assert.equal(await mode.getAttribute("aria-pressed"), "true");
    const heroes = settings.locator("#crew-page");
    await reveal(heroes);
    const firstPage = await heroes.innerText();
    await settings.locator("#crew-next").click();
    assert.notEqual(await heroes.innerText(), firstPage, "The second page of characters is reachable");
    await settings.locator("#crew-prev").click();
    assert.equal(await heroes.innerText(), firstPage);
    const teammate = settings.locator('[data-char]:not([data-locked])[aria-pressed="false"]').first();
    const name = await teammate.getAttribute("aria-label");
    await teammate.click();
    assert.ok((await settings.locator("#crew-choice").innerText()).includes(name), "The chosen hero is named on the closed drawer");
    const place = await settings.locator("#place-name").innerText();
    await settings.locator("#place-next").click();
    const newPlace = await settings.locator("#place-name").innerText();
    assert.notEqual(newPlace, place);
    const openDrawer = settings.locator("details[open]").first();
    while (await openDrawer.count()) await openDrawer.locator(":scope > summary").click();
    assert.equal(await settings.locator("#crew-choice").innerText(), name + " · " + newPlace);
    assert.equal(await mode.getAttribute("aria-pressed"), "true", "A chosen mode survives closing its drawer");
    return name;
  }
  if (slug === "inkbound-arena") {
    const difficulty = settings.locator('input[value="intermediate"]');
    await reveal(difficulty);
    await difficulty.check();
    assert.ok(await difficulty.isChecked());
    return;
  }
  if (slug === "space-lex") {
    const hangar = settings.locator(".ship-hangar");
    const ship = hangar.locator("select");
    await reveal(ship);
    await ship.selectOption({ label: "Comète" });
    const preview = hangar.locator("summary img");
    assert.equal(await preview.getAttribute("src"), "/art/collection/vaisseau-comete.webp");
    await hangar.locator("summary").click();
    await settings.getByLabel("Niveau de la sortie", { exact: true }).selectOption("7");
    const extra = settings.locator(".launch-extra");
    const training = extra.getByLabel("Entraînement", { exact: true });
    await reveal(training);
    await training.selectOption("connector");
    const group = extra.getByLabel("Premier groupe", { exact: true });
    await group.selectOption({ index: 1 });
    assert.ok(await group.inputValue(), "The first vocabulary group can be chosen");
    await extra.locator("summary").click();
    if (device.touch) return;
    const arcade = settings.getByRole("button", { name: /Arcade classique/ });
    await arcade.click();
    assert.equal(await arcade.getAttribute("aria-pressed"), "true");
  }
  for (const radio of await settings.getByRole("radio", { includeHidden: true }).all()) {
    if (await radio.isChecked()) continue;
    await reveal(radio);
    await radio.click();
    await radio.evaluate(el => new Promise(resolve => requestAnimationFrame(resolve)));
    assert.ok(await radio.isChecked(), "The selected difficulty or mode is exposed to assistive technology");
    return;
  }
  const select = settings.locator("select:enabled").first();
  if (await select.count()) {
    await reveal(select);
    const next = await select.locator("option:enabled").evaluateAll(options =>
      options.find(option => !option.selected)?.value);
    assert.notEqual(next, undefined, "The selector offers an alternative");
    await select.selectOption(next);
    assert.equal(await select.inputValue(), next);
    return;
  }
  assert.equal(slug, "grammar-rush", "A configurable game offers its real settings");
}

async function checkArenaTurn(page, game, device) {
  const { rejectedWords } = await import("./inkbound-mistakes.mjs");
  const { VOCAB } = await import("../../public/inkbound-arena/vocab.mjs");
  const { isWord } = await import("../../public/inkbound-arena/lexicon.mjs");
  const vocabList = Object.keys(VOCAB).filter(isWord).sort((a, b) => b.length - a.length);
  const canSpell = (word, r) => {
    let pool = r;
    for (const ch of word) {
      if (!pool.includes(ch)) return false;
      pool = pool.replace(ch, "");
    }
    return true;
  };
  const frame = page.locator('iframe[title="Inkbound Arena"][data-screen="battle"]');
  await frame.waitFor();
  const board = game.locator("#artboard");
  const box = await board.boundingBox();
  assert.ok(box.width >= device.width * (device.touch ? 0.84 : 0.48), "The scene fills the play area");
  assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.025, "The stage keeps its painted aspect ratio");
  const rack = () => game.locator("#tiles button").evaluateAll(tiles => tiles.map(tile => tile.dataset.letter).join(""));
  const letters = await rack();
  const [wrong] = rejectedWords(letters, 1);
  const hp = game.locator("#player-bar");
  const lives = await hp.evaluate(el => el.value);
  for (const letter of wrong) await game.locator('#tiles button[data-letter="' + letter + '"]:enabled').first().click();
  await game.locator("#attack").click();
  assert.match(await game.locator("#status").innerText(), /−1 PV/);
  assert.equal(await hp.evaluate(el => el.value), lives - 1);
  assert.equal(await rack(), letters);
  await game.locator("#attack").click();
  assert.equal(await hp.evaluate(el => el.value), lives - 1, "A second submission of the same spelling is free");
  await game.locator("#draw").click();
  assert.ok(await hp.evaluate(el => el.value) < lives - 1, "Redraw triggers a live boss attack");
  const used = new Set();
  for (let step = 0; step < 14; step++) {
    if (await game.locator("#review").isVisible()) break;
    const curRack = await rack();
    const valid = vocabList.find(w => !used.has(w) && canSpell(w, curRack));
    assert.ok(valid, "Rack contains a fresh vocabulary word");
    used.add(valid);
    for (const ch of valid) await game.locator('#tiles button[data-letter="' + ch + '"]:enabled').first().click();
    await game.locator("#attack").click();
  }
  await game.locator("#review").waitFor();
  await game.locator("#continue").click();
  await frame.waitFor();
  const returned = await board.boundingBox();
  assert.ok(Math.abs(returned.width - box.width) <= 2, "The stage stays the same size after the word review");
}

async function launch(page, slug, device) {
  const response = await page.goto(origin + "/play/" + slug);
  assert.ok(response?.ok(), "Public game page is available");
  const title = page.getByRole("heading", { name: games[slug], level: 1, exact: true });
  await title.waitFor();
  const catalogueLink = page.getByRole("link", { name: /Tous les jeux$/ });
  assert.equal(await catalogueLink.getAttribute("href"), "/play");
  assert.equal(await page.locator(".eq-game .eq-board-panel").count(), 0, "Rankings have their own page");
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1, "One visible page title");
  const game = surface(page, slug);
  const panel = game.locator(".launch-panel:visible");
  const button = panel.getByRole("button", { name: "Jouer", exact: true });
  await button.waitFor();
  assert.equal(await button.count(), 1, "One primary launch action");
  await panel.getByText("But du jeu", { exact: true }).waitFor();
  assert.ok((await panel.locator(".launch-intro").innerText()).trim().length > 20);
  if (shots) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(shots, device.name + "-" + slug + ".png"), animations: "disabled" });
  }
  const rule = panel.locator(":scope > details.launch-rules");
  const summary = rule.locator(":scope > summary");
  assert.match(await summary.innerText(), /Règles du jeu/i);
  if (await rule.evaluate(el => el.open)) await summary.click();
  await summary.focus();
  await page.keyboard.press("Enter");
  assert.ok(await rule.evaluate(el => el.open && el.innerText.trim().length > 35), "The instructions open by keyboard");
  const settings = panel.locator(".launch-settings");
  let selectedHero;
  if (await settings.count()) {
    await checkDrawers(settings);
    selectedHero = await pickAlternative(settings, slug, device);
  }
  else assert.equal(slug, "grammar-rush", "The game exposes a settings section");
  await checkFit(page, panel);
  if (frames[slug]) await checkFit(game, panel);
  const handle = await panel.elementHandle();
  const actualFrame = await handle.ownerFrame();
  await handle.dispose();
  assert.equal(await actualFrame.locator("html").getAttribute("data-theme"), device.theme, "The panel follows the site theme");
  if (slug === "word-run") {
    for (const drawer of await settings.locator("details").all()) {
      if (!await drawer.evaluate(el => el.open)) await drawer.locator(":scope > summary").click();
    }
    await checkFit(game, panel);
  }
  await checkReadability(actualFrame, panel);
  if (slug === "word-run") {
    const open = settings.locator("details[open]").first();
    while (await open.count()) await open.locator(":scope > summary").click();
  }
  await summary.focus();
  await page.keyboard.press("Enter");
  assert.ok(!await rule.evaluate(el => el.open), "Rules can be closed again");
  if (device.touch) {
    await page.setViewportSize({ width: 320, height: 568 });
    await checkFit(page, panel);
    if (frames[slug]) await checkFit(game, panel);
    await page.setViewportSize({ width: device.width, height: device.height });
  }
  await button.click();
  await playScreen(page, slug).waitFor();
  assert.equal(await panel.isVisible(), false, "The launch screen gives way to play");
  const fullscreen = page.locator(frames[slug] ? '.eq-game-frame-shell[data-playing]' : '.eq-game-focus .eq-game-main');
  await fullscreen.waitFor();
  const dimensions = await fullscreen.boundingBox();
  assert.ok(dimensions && dimensions.width >= device.width - 2 && dimensions.height >= device.height - 2,
    "The game fills the visible viewport");
  assert.equal(await catalogueLink.isVisible(), false, "Navigation is hidden during play");
  if (slug === "word-run") {
    assert.equal((await game.locator("#hud-cefr").innerText()).trim(), "A2+");
    assert.equal(await game.locator("#stage").getAttribute("aria-label"), "Course avec " + selectedHero);
  }
  if (slug === "space-lex") {
    const ship = game.locator(device.touch ? ".pt-plane" : ".eq-space-ship-img");
    await ship.waitFor();
    assert.equal(await ship.getAttribute("src"), "/art/collection/vaisseau-comete.webp");
    assert.ok(await ship.evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }));
  }
  const menu = page.getByRole("button", { name: "Retour au menu", exact: true });
  assert.ok((await menu.boundingBox())?.height >= 44, "The back button has a comfortable touch target");
  await menu.click();
  await title.waitFor();
  await button.waitFor();
  assert.equal(new URL(page.url()).pathname, "/play/" + slug, "Back returns to this game's setup");
  assert.equal(await playScreen(page, slug).isVisible(), false);
  assert.equal(await catalogueLink.isVisible(), true);
  if (slug === "inkbound-arena" || slug === "brewmaster") {
    await button.click();
    await playScreen(page, slug).waitFor();
  }
  if (slug === "inkbound-arena") {
    assert.match(await game.locator("#chapter").innerText(), /Act 1\s*\/\s*6/);
    await checkArenaTurn(page, game, device);
  }
  if (slug === "brewmaster") {
    assert.match(await game.locator("#game-canvas").getAttribute("aria-label"), /Alambic/);
    await game.locator("#bm-art-loading").waitFor({ state: "hidden" });
    if (device.touch) assert.ok(await game.locator("#bm-touch-pad").isVisible());
    await game.locator("#btn-pause").click();
    await game.locator("#btn-end-now").click();
    assert.equal(await game.getByRole("link", { name: "Voir le classement" }).getAttribute("href"),
      "/leaderboard?game=brewmaster&difficulty=a2&mode=lab");
  }
}

async function guestShop(page) {
  const response = await page.goto(origin + "/collection?album=depart&personnage=eq_depart_maya");
  assert.ok(response?.ok());
  assert.equal(new URL(page.url()).pathname, "/boutique");
  assert.equal(new URL(page.url()).searchParams.get("album"), "depart");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("heading", { name: /Maya/ }).waitFor();
  const login = await dialog.getByRole("link", { name: "Se connecter" }).getAttribute("href");
  assert.equal(new URL(login, origin).searchParams.get("next"), "/boutique?objet=eq_depart_maya");
  await page.keyboard.press("Escape");
  await page.getByRole("heading", { level: 1, name: "Boutique" }).waitFor();
  assert.equal(await page.getByLabel("Album", { exact: true }).inputValue(), "depart");
  assert.equal(await page.getByRole("button", { name: "Mes objets", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Personnages", exact: true }).click();
  assert.ok(await page.locator(".wardrobe-grid .wardrobe-tile").count());
}

async function classroom(page, slug) {
  const endpoint = origin + "/__launch-classroom-check";
  await page.route(endpoint, route => route.fulfill({
    contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Classe</title><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>body{margin:0}iframe{border:0;width:100%;height:90dvh}</style><main></main><script>
    const path = ${JSON.stringify("jeu/" + slug)}, f = document.createElement('iframe');
    f.title = 'Activité'; f.src = '/activite-classe/' + path;
    window.ready = false;
    window.activate = () => f.contentWindow.postMessage({channel:'english-quest-class-activity',type:'activate',path,runKey:'launch-check',progress:{answered:0,correct:0,score:0}}, location.origin);
    addEventListener('message',e => {if(e.source === f.contentWindow && e.origin === location.origin && e.data?.path === path && e.data?.type === 'ready') window.ready = true;});
    document.querySelector('main').append(f);</script></html>`,
  }));
  await page.goto(endpoint);
  await page.waitForFunction(() => window.ready, undefined, { timeout: 50000 });
  const classroomFrame = page.frameLocator('iframe[title="Activité"]');
  await classroomFrame.locator(".eq-live-preparing").waitFor();
  assert.equal(await classroomFrame.locator(".eq-game-play,iframe[title='Word Run'],iframe[title='Inkbound Arena'],iframe[title='Brewmaster']").count(), 0);
  await page.evaluate(() => window.activate());
  await playScreen(classroomFrame, slug).waitFor();
  assert.equal(await surface(classroomFrame, slug).locator(".launch-play:visible").count(), 0,
    "The teacher starts the game directly");
}

async function memberCharacters(page) {
  const endpoint = origin + "/__launch-character-check";
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route("**/api/word-run/collection", async route => {
    await gate;
    await route.fulfill({ json: { member: true, characters: [
      { id: "rowan", key: "fixture-rowan", playable: true, equipped: true },
      { id: "k7", key: "fixture-k7", playable: true },
      { id: "atlas", key: "fixture-atlas", playable: false, level: 5, gold: 100 },
    ] } });
  });
  await page.route(endpoint, route => route.fulfill({ contentType: "text/html; charset=utf-8",
    body: `<!doctype html><meta charset="utf-8"><iframe title="Word Run" style="width:98%;height:92vh"></iframe>
    <script>const f=document.querySelector('iframe'),channel='englishquest-word-run-v1';
    addEventListener('message',e=>{
      if(e.origin!==location.origin||e.source!==f.contentWindow||e.data?.channel!==channel)return;
      if(e.data.type==='ready')f.contentWindow.postMessage({channel,type:'configure',mode:'account',storageScope:'collection-test'},location.origin);
      if(e.data.type==='begin')f.contentWindow.postMessage({channel,type:'started',runId:e.data.runId},location.origin);
    });f.src='/essais/word-run/index.html?embed=1';</script>` }));
  const request = page.waitForRequest("**/api/word-run/collection");
  await page.goto(endpoint);
  await request;
  const game = surface(page, "word-run");
  const start = game.locator("#btn-start");
  try { assert.ok(await start.isDisabled(), "Play waits for the equipped character"); }
  finally { release(); }
  await game.locator("#crew-choice").filter({ hasText: "Rowan" }).waitFor();
  const locked = game.locator('[data-char="atlas"]');
  await reveal(locked);
  await locked.click();
  assert.ok(await start.isHidden());
  const shop = game.locator("#crew-shop");
  assert.equal(await shop.getAttribute("href"), "/boutique?objet=fixture-atlas");
  assert.equal(await shop.getAttribute("target"), "_top");
  await game.locator('[data-char="k7"]').click();
  assert.ok(await shop.isHidden());
  await start.click();
  await game.locator("#screen-play").waitFor();
  assert.equal(await game.locator("#stage").getAttribute("aria-label"), "Course avec K7");
}

async function brewmasterCharacters(page) {
  const endpoint = origin + "/__launch-brewmaster-collection";
  await page.route(endpoint, route => route.fulfill({ contentType: "text/html; charset=utf-8", body: `
    <!doctype html><meta charset="utf-8"><iframe title="Brewmaster" style="width:98%;height:90vh"></iframe>
    <script>
    const frame = document.querySelector("iframe"), channel = "englishquest-brewmaster-v1";
    localStorage.setItem("eq-brewmaster-profile-v4:fixture", JSON.stringify({heroId:"atlas"}));
    window.fixtureReady = false;
    window.fixtureRoster = heroIds => frame.contentWindow.postMessage({channel,type:"configure",
      mode:"account",storageScope:"fixture",heroIds},location.origin);
    addEventListener("message", event => {
      if(event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.channel !== channel)return;
      if(event.data.type === "ready")window.fixtureReady = true;
      if(event.data.type === "begin")window.fixtureSelection = event.data.heroId;
    });
    frame.src = "/essais/brewmaster/index.html?embed=1";
    </script>` }));
  await page.goto(endpoint);
  await page.waitForFunction(() => window.fixtureReady);
  const game = surface(page, "brewmaster");
  assert.equal(await game.locator("[data-hero]").count(), 0, "The collection is required before showing characters");
  assert.equal(await game.getByRole("button", { name: "Jouer", exact: true }).isEnabled(), false);
  await page.evaluate(() => window.fixtureRoster(["maya", "sam", "ollie"]));
  await game.locator('[data-hero="ollie"]').waitFor();
  assert.deepEqual(await game.locator("[data-hero]").evaluateAll(buttons => buttons.map(button => button.dataset.hero)), ["maya", "sam", "ollie"]);
  assert.equal(await game.locator('[data-hero="maya"]').getAttribute("aria-pressed"), "true");
  await game.locator('[data-hero="ollie"]').press("Enter");
  await game.getByRole("button", { name: "Jouer", exact: true }).press("Enter");
  await page.waitForFunction(() => window.fixtureSelection === "ollie");
}

async function check(context, label, work) {
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.setDefaultNavigationTimeout(60000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await work(page);
    assert.deepEqual(errors, [], "Runtime errors");
    console.log("PASS", label);
  } catch (error) {
    failureMessages.push(label + " — " + error.message);
    console.error("FAIL", label, error.message);
    if (shots) await page.screenshot({ path: path.join(shots, "echec-" + label.replace(/[^a-z0-9-]/gi, "-") + ".png") }).catch(() => {});
  } finally {
    await page.close();
  }
}

async function main() {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
  try {
    for (const device of devices) {
      const context = await createContext(browser, device);
      try {
        if (!process.env.GAME_LAUNCH_FILTER) await check(context, device.name + "-catalogue", page => catalogue(page, device));
        if (!process.env.GAME_LAUNCH_FILTER) await check(context, device.name + "-boutique-invite", guestShop);
        for (const slug of filteredGames) {
          await check(context, device.name + "-" + slug, page => launch(page, slug, device));
        }
        if (!device.touch && filteredGames.includes("word-run")) await check(context, "collection-word-run", memberCharacters);
        if (!device.touch && filteredGames.includes("brewmaster")) await check(context, "collection-brewmaster", brewmasterCharacters);
      } finally { await context.close(); }
    }
    if (process.argv.includes("--classroom")) {
      const context = await createContext(browser, devices[1]);
      try {
        for (const slug of filteredGames) await check(context, "classe-" + slug, page => classroom(page, slug));
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
  assert.equal(failureMessages.length, 0, failureMessages.join("\n"));
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
