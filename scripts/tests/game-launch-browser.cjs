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
  soundcaster: "Soundcaster",
  "mind-the-track": "Mind the Track!",
};
const frames = { "word-run": "Word Run", "inkbound-arena": "Inkbound Arena", brewmaster: "Brewmaster", soundcaster: "Soundcaster", "mind-the-track": "Mind the Track!" };
const catalogueScopes = [
  ["Vocabulaire", "vocabulaire", ["brewmaster", "word-run", "space-lex", "wordfall", "flash-translation", "flashback", "mind-the-track"]],
  ["Grammaire et conjugaison", "grammaire", ["word-run", "speed-verb-challenge", "grammar-rush", "mind-the-track"]],
  ["Compréhension orale", "comprehension-orale", ["echo-signal", "spell-strike", "soundcaster", "mind-the-track"]],
  ["Compréhension écrite", "comprehension-ecrite", ["brewmaster", "word-run"]],
  ["Orthographe et jeux de lettres", "orthographe", ["word-run", "enigma-scroll", "inkbound-arena", "spell-strike", "wordfall", "soundcaster"]],
];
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
  if (slug === "brewmaster" || slug === "soundcaster") return game.locator("#game-canvas");
  if (slug === "word-run") return game.locator("#screen-play");
  if (slug === "inkbound-arena") return game.locator("#battle-controls");
  return game.locator(".eq-game-play");
}

async function catalogue(page, device) {
  await page.goto(origin + "/play");
  await checkCatalogueFilters(page, device);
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
  const soundcaster = cards.filter({ has: page.getByRole("heading", { name: "Soundcaster", exact: true }) });
  await soundcaster.scrollIntoViewIfNeeded();
  assert.equal(await cover(soundcaster.locator("img")), "/art/soundcaster/soundcaster-scene.webp");
  if (shots) await arena.screenshot({ path: path.join(shots, device.name + "-carte-inkbound.png") });
  await arena.click();
  await page.getByRole("heading", { level: 1, name: "Inkbound Arena" }).waitFor();
  assert.equal(await cover(page.locator(".launch-cover img")), image);
  await page.locator(".eq-game-back").click();
  await checkCatalogueModes(page);
  await page.goto(origin + "/tous-les-cours");
  await page.getByRole("searchbox", { name: "Rechercher un cours" }).fill("lettres muettes");
  const searchResults = page.getByRole("region", { name: "S’entraîner en jouant" });
  const soundcasterResult = searchResults.getByRole("link", { name: /Soundcaster/ });
  await soundcasterResult.waitFor();
  assert.equal(await soundcasterResult.getAttribute("href"), "/play/soundcaster");
}

async function checkCatalogueModes(page) {
  const filters = page.getByRole("navigation", { name: "Filtrer les jeux par compétence" });
  async function openFromFilter(filter, slug) {
    const link = filters.locator('a[href="/play?competence=' + filter + '"]');
    await link.click();
    await link.and(filters.locator("[aria-current=true]")).waitFor();
    await page.locator("#jeu-" + slug).click();
  }
  for (const [slug, filter] of [
    ["echo-signal", "comprehension-orale"], ["spell-strike", "comprehension-orale"],
    ["spell-strike", "orthographe"],
  ]) {
    const cataloguePath = "/play?competence=" + filter;
    await openFromFilter(filter, slug);
    const option = page.getByRole("checkbox", { name: /Mode (lecture|écrit)/ });
    await option.waitFor();
    assert.equal(await option.isChecked(), false, slug + " opens with audio");
    if (filter === "comprehension-orale") {
      await option.check();
      await page.getByRole("button", { name: "Jouer", exact: true }).click();
      if (slug === "echo-signal") {
        await page.locator(".eq-echo-transcript[lang=en]").waitFor();
        const answer = page.getByTestId("game-choice").first();
        await answer.click();
        await page.getByTestId("echo-continue").click();
        await answer.click();
        await page.getByTestId("echo-continue").waitFor();
      } else {
        await page.getByText(/Phonétique ·/).waitFor();
        await page.getByTestId("game-prompt").waitFor();
      }
      await page.getByRole("button", { name: "Retour au menu", exact: true }).click();
    }
    await page.locator(".eq-game-back").click();
    await page.waitForURL(origin + cataloguePath + "#jeu-" + slug);
  }

  for (const [slug, oldFilter] of [
    ["echo-signal", "comprehension-ecrite"], ["spell-strike", "vocabulaire"],
    ["flashback", "comprehension-orale"], ["speed-verb-challenge", "comprehension-orale"],
  ]) {
    await page.waitForLoadState("networkidle");
    await page.goto(origin + "/play/" + slug + "?competence=" + oldFilter);
    const back = page.locator(".eq-game-back");
    const destination = "/play#jeu-" + slug;
    assert.equal(await back.getAttribute("href"), destination);
    await back.click();
    await page.waitForURL(origin + destination);
  }

  for (const [slug, filter, mode] of [
    ["word-run", "vocabulaire", "adventure"], ["word-run", "grammaire", "words"],
    ["word-run", "comprehension-ecrite", "riddles"], ["word-run", "orthographe", "letters"],
    ["brewmaster", "comprehension-ecrite", "cafe"], ["brewmaster", "vocabulaire", "lab"],
    ["soundcaster", "comprehension-orale", "minimal-pairs"], ["soundcaster", "orthographe", "silent-snipe"],
    ["wordfall", "orthographe", "Mot libre"], ["wordfall", "vocabulaire", "Vocabulaire"],
  ]) {
    await openFromFilter(filter, slug);
    const game = surface(page, slug);
    if (slug === "soundcaster") {
      await game.locator('button[data-track="' + mode + '"][aria-pressed="true"]').waitFor();
    } else if (slug === "wordfall") {
      const option = game.getByRole("radiogroup", { name: "Mode", exact: true })
        .getByRole("radio", { name: new RegExp("^" + mode) });
      await option.check();
      assert.ok(await option.isChecked());
    } else {
      const option = game.locator('button[data-mode="' + mode + '"]');
      await option.click();
      await option.and(game.locator('[aria-pressed="true"]')).waitFor();
    }
    await page.locator(".eq-game-back").click();
    await page.waitForURL(origin + "/play?competence=" + filter + "#jeu-" + slug);
  }
}

async function checkCatalogueFilters(page, device) {
  const nav = page.getByRole("navigation", { name: "Filtrer les jeux par compétence" });
  const grid = page.locator("#jeux-affiches");
  const cards = grid.locator("a.eq-game-card");
  const slugs = () => cards.evaluateAll(links => links.map(link => new URL(link.href).pathname.split("/").pop()));
  const all = await slugs();
  assert.deepEqual([...all].sort(), Object.keys(games).sort());
  if (shots) {
    await page.evaluate(() => document.fonts.ready);
    await cards.first().locator("img").evaluate(img => img.decode());
    await page.screenshot({ path: path.join(shots, device.name + "-catalogue.png") });
  }
  const filterRequests = [];
  const onRequest = request => {
    const url = new URL(request.url());
    if (url.pathname === "/play" && url.searchParams.has("competence")) filterRequests.push(url.search);
  };
  page.on("request", onRequest);
  if (device.touch) await page.setViewportSize({ width: 320, height: 568 });
  for (const [label, filter, expected] of catalogueScopes) {
    const link = nav.getByRole("link", { name: label, exact: true });
    await link.click();
    await link.and(nav.locator("[aria-current=true]")).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("competence"), filter);
    const expectedOrder = all.filter(slug => expected.includes(slug));
    if (filter === "comprehension-orale") {
      await grid.locator("#jeu-echo-signal").getByText("Comprendre un message", { exact: true }).waitFor();
      await grid.locator("#jeu-spell-strike").getByText("Dictée de mots", { exact: true }).waitFor();
      await grid.locator("#jeu-spell-strike").getByText(/mot dicté/).waitFor();
      await grid.locator("#jeu-soundcaster").getByText("Distinguer deux sons", { exact: true }).waitFor();
    }
    assert.deepEqual(await slugs(), expectedOrder, label);
    assert.equal(await page.locator("#catalogue-title + [role=status]").innerText(), expected.length + (expected.length > 1 ? " jeux" : " jeu"));
    for (const href of await cards.evaluateAll(links => links.map(link => link.href))) {
      assert.equal(new URL(href).searchParams.get("competence"), filter);
    }
    if (device.touch) {
      const buttons = await nav.locator("a").evaluateAll(links => links.map(a => ({
        y: Math.round(a.getBoundingClientRect().y), height: a.getBoundingClientRect().height,
        fits: a.scrollWidth <= a.clientWidth + 1,
      })));
      assert.equal(new Set(buttons.map(b => b.y)).size, 2);
      assert.ok(buttons.every(b => b.height >= 44 && b.fits), label);
    }
  }
  page.off("request", onRequest);
  if (device.touch) await page.setViewportSize({ width: device.width, height: device.height });
  assert.deepEqual(filterRequests, [], "Switching skills filters the catalogue locally");
  await page.goBack();
  await grid.locator("#jeu-brewmaster").waitFor();
  assert.deepEqual(await slugs(), all.filter(slug => catalogueScopes[3][2].includes(slug)));
  await page.goForward();
  await grid.locator("#jeu-spell-strike").waitFor();
  await page.reload();
  const dictation = grid.locator("#jeu-spell-strike");
  await dictation.getByText(/dictée de mots/).waitFor();
  await dictation.click();
  await page.getByRole("heading", { name: "Spell Strike", level: 1 }).waitFor();
  await page.locator(".eq-game-back").click();
  await page.waitForURL("**/play?competence=orthographe#jeu-spell-strike");
  await dictation.waitFor();
  assert.deepEqual(await slugs(), all.filter(slug => catalogueScopes[4][2].includes(slug)));
  if (shots) await page.screenshot({ path: path.join(shots, device.name + "-catalogue-filtre.png") });
  const reset = nav.getByRole("link", { name: "Tous les jeux", exact: true });
  await reset.click();
  await reset.and(nav.locator("[aria-current=true]")).waitFor();
  assert.deepEqual(await slugs(), all);
  assert.equal(new URL(page.url()).search, "");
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
    const play = node.querySelector(".launch-play");
    const brief = node.querySelector(".launch-brief");
    const ready = node.querySelector(".launch-ready");
    const intro = brief.querySelector(".launch-intro, [role=radiogroup]");
    const rules = brief.querySelector(".launch-tools button[aria-haspopup=dialog]");
    const briefBox = brief.getBoundingClientRect();
    const readyBox = ready.getBoundingClientRect();
    const stacked = node.ownerDocument.documentElement.clientWidth <= 740;
    return {
      order: Boolean(intro.compareDocumentPosition(rules) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        Boolean(rules.compareDocumentPosition(play) & Node.DOCUMENT_POSITION_FOLLOWING) && ready.contains(play),
      layout: stacked ? readyBox.top >= briefBox.bottom : readyBox.left >= briefBox.right,
      text: [intro, rules, play].map(el => parseFloat(getComputedStyle(el).fontSize)),
      playHeight: play.getBoundingClientRect().height,
    };
  });
  assert.ok(metrics.order, "The goal and rules precede the launch controls");
  assert.ok(metrics.layout, "The two cards are side by side on desktop and stacked on phones");
  assert.ok(metrics.text[0] >= 15 && metrics.text[1] >= 14 && metrics.text[2] >= 14, "Readable type on the main controls: " + metrics.text);
  assert.ok(metrics.playHeight >= 44, "Play has a 44px touch target: " + metrics.playHeight);
}

async function checkLevelChoices(panel, slug) {
  const ready = panel.getByRole("region", { name: "Ta partie" });
  await ready.getByRole("heading", { name: "Ta partie", exact: true }).waitFor();
  const expected = { "space-lex": 7, "word-run": 7, brewmaster: 4, "echo-signal": 5, "enigma-scroll": 5,
    "flash-translation": 5, flashback: 5, "spell-strike": 5, wordfall: 5 };
  if (!expected[slug]) return;
  if (slug === "wordfall") await panel.getByRole("radio", { name: /Vocabulaire/ }).click();
  await ready.getByText("Choisis ton niveau d’anglais", { exact: true }).waitFor();
  const chips = ready.locator("[data-level], [data-cefr]");
  assert.equal(await chips.count(), expected[slug]);
  const selected = chips.and(ready.locator('[aria-checked="true"], [aria-pressed="true"]'));
  const checkActive = async () => {
    assert.equal(await selected.count(), 1);
    await selected.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok(await selected.evaluate(el => parseFloat(getComputedStyle(el, "::after").borderRightWidth) > 0),
      "The selected level has a visible checkmark independent of color");
  };
  await checkActive();
  for (const chip of await chips.all()) {
    const box = await chip.boundingBox();
    assert.ok(box && box.width >= 43.9 && box.height >= 43.9, "Each level is visible and finger-sized");
  }
  await chips.nth(1).click();
  await checkActive();
  assert.ok(await selected.evaluate(el => el.textContent.trim() === "A2"));
  if (await chips.first().getAttribute("role") === "radio") {
    await selected.press("ArrowLeft");
    assert.ok(await selected.evaluate(el => el.textContent.trim() === "A1"));
  } else {
    await chips.first().click();
  }
}

async function pickAlternative(game, settings, slug, device) {
  if (slug === "soundcaster") {
    const track = settings.locator('[data-track="stress-tap"]');
    await track.press("Enter");
    assert.equal(await track.getAttribute("aria-pressed"), "true");
    assert.equal(await track.locator("strong").innerText(), "Salle des accents");
    assert.equal(await track.locator("img").evaluate(img => new URL(img.src).pathname), "/art/soundcaster/vignettes/salle-accents.webp");
    await settings.locator("#btn-crew").click();
    const roster = game.getByRole("dialog", { name: "Choisis ton personnage" });
    const { HEROES } = await import("../../prototypes/brewmaster/characters.mjs");
    assert.deepEqual((await roster.locator("[data-hero]").evaluateAll(items => items.map(button => button.dataset.hero))).sort(), HEROES.map(hero => hero.id).sort());
    await roster.getByRole("button", { name: "Ollie Maître-Chef", exact: true }).click();
    assert.equal(await settings.locator(".bs-ready-face").evaluate(img => new URL(img.src).pathname), "/art/personnages/ollie-chef-visage.webp");
    return;
  }
  if (slug === "brewmaster") {
    assert.deepEqual(await settings.locator("[data-hero]").evaluateAll(buttons => buttons.map(button => button.dataset.hero)), ["maya", "sam"]);
    for (const [mode, starts] of [["cafe", [1, 5, 9, 13]], ["lab", [1, 3, 5, 8]]]) {
      await settings.locator('[data-mode="' + mode + '"]').click();
      const levels = settings.locator("[data-cefr]");
      assert.deepEqual(await levels.evaluateAll(buttons => buttons.map(button => button.title)), starts.map(n => "Démarrer au palier " + n));
      await levels.nth(2).click();
      assert.equal(await settings.locator(".launch-level-heading .launch-selection").innerText(), "Palier " + starts[2]);
    }
    for (const selector of ['[data-mode="lab"]', '[data-cefr="A2"]', '[data-hero="sam"]']) {
      const option = settings.locator(selector);
      await option.press("Enter");
      assert.equal(await option.getAttribute("aria-pressed"), "true");
    }
    return "Sam";
  }
  if (slug === "word-run") {
    const level = settings.locator('[data-level="3"]');
    await level.click();
    assert.equal(await level.getAttribute("aria-pressed"), "true");
    await settings.getByRole("button", { name: "Comparer les niveaux" }).click();
    const guide = game.getByRole("dialog", { name: "Les niveaux d’anglais" });
    await guide.getByRole("row", { name: /A2\+/ }).waitFor();
    await guide.getByRole("button", { name: "Fermer" }).click();
    const mode = settings.locator('[data-mode="letters"]');
    await mode.click();
    assert.equal(await mode.getAttribute("aria-pressed"), "true");
    await settings.getByRole("link", { name: "Choisir mon personnage et mon lieu de départ" }).click();
    const galleryTitle = settings.getByRole("heading", { name: "Personnage et lieu de départ" });
    const galleryBounds = await galleryTitle.boundingBox();
    assert.ok(galleryBounds && galleryBounds.y >= 0 && galleryBounds.y < device.height, "The crew link brings the gallery into view");
    const heroes = settings.locator("#crew-page");
    assert.ok(await heroes.isVisible(), "The character choices are visible on the launch page");
    const firstPage = await heroes.innerText();
    await settings.locator("#crew-next").click();
    assert.notEqual(await heroes.innerText(), firstPage, "The second page of characters is reachable");
    await settings.locator("#crew-prev").click();
    assert.equal(await heroes.innerText(), firstPage);
    const teammate = settings.locator('[data-char]:not([data-locked])[aria-pressed="false"]').first();
    const name = await teammate.getAttribute("aria-label");
    await teammate.click();
    assert.equal(await settings.locator("#hero-badge-name").innerText(), name);
    const place = await settings.locator("#place-name").innerText();
    await settings.locator("#place-next").click();
    const newPlace = await settings.locator("#place-name").innerText();
    assert.notEqual(newPlace, place);
    assert.equal(await mode.getAttribute("aria-pressed"), "true", "The selected mode stays active after switching location");
    return name;
  }
  if (slug === "inkbound-arena") {
    const difficulty = settings.locator('input[value="intermediate"]');
    assert.equal(await settings.locator(".arena-choice-art").count(), 3);
    await difficulty.check();
    assert.ok(await difficulty.isChecked());
    assert.equal(await settings.locator("#run-difficulty").innerText(), "Intermédiaire");
    return;
  }
  if (slug === "space-lex") {
    const modes = settings.getByRole("radiogroup", { name: "Choisis ton mode de jeu" });
    const patrol = modes.getByRole("radio", { name: "Patrouille orbitale" });
    const arcade = modes.getByRole("radio", { name: "Arcade classique" });
    for (const radio of [patrol, arcade]) {
      const art = radio.locator("..").locator("img").first();
      assert.ok(await art.evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }));
    }
    const ready = settings.getByRole("region", { name: "Ta partie" });
    const [modeBox, readyBox] = await Promise.all([modes.boundingBox(), ready.boundingBox()]);
    assert.ok(modeBox && readyBox);
    if (device.touch) {
      assert.ok(modeBox.y + modeBox.height < readyBox.y, "On phones, choose a mode then see the launch controls");
    } else {
      assert.ok(modeBox.x + modeBox.width < readyBox.x, "On desktop the launch panel sits next to the modes");
    }
    await patrol.press("ArrowDown");
    assert.ok(await arcade.isChecked());
    await ready.getByRole("button", { name: "Jouer en arcade" }).waitFor();
    assert.equal(await settings.getByRole("button", { name: "Groupes de mots" }).count(), 0);
    await arcade.press("ArrowUp");
    assert.ok(await patrol.isChecked());
    await ready.getByRole("button", { name: /Changer de vaisseau, Patrouilleur/ }).click();
    const hangar = game.getByRole("dialog", { name: "Choisis ton vaisseau" });
    const ship = hangar.getByRole("button", { name: "Comète", exact: true });
    assert.equal(await ship.locator("img").evaluate(image => new URL(image.src).pathname), "/art/collection/vaisseau-comete.webp");
    await ship.press("Enter");
    await hangar.waitFor({ state: "hidden" });
    const chosen = ready.getByRole("button", { name: "Changer de vaisseau, Comète" });
    await chosen.waitFor();
    await chosen.and(ready.locator(":focus")).waitFor();
    const level = ready.getByRole("radiogroup", { name: "Choisis ton niveau d’anglais" });
    await level.locator('[data-level="7"]').click();
    await settings.getByRole("button", { name: "Groupes de mots" }).click();
    const extra = game.getByRole("dialog", { name: "Entraînement de la patrouille" });
    const training = extra.getByRole("group", { name: "Type de vocabulaire" });
    await training.getByRole("button", { name: "Liens logiques", exact: true }).click();
    const group = extra.getByRole("combobox", { name: "Premier groupe" });
    await group.selectOption({ index: 1 });
    const groupName = await group.locator("option:checked").innerText();
    await extra.getByRole("button", { name: "Fermer", exact: true }).click();
    await settings.getByRole("button", { name: "Groupe de départ · " + groupName }).waitFor();
    if (device.touch) return;
    await arcade.check();
    assert.equal(await level.getByRole("radio").count(), 5);
    assert.equal(await level.locator('[aria-checked="true"]').getAttribute("data-level"), "1");
    await level.locator('[data-level="3"]').click();
    return;
  }
  if (slug === "enigma-scroll") {
    const word = settings.getByRole("group", { name: "Longueur du mot" }).getByRole("button", { name: /^6 lettres/ });
    await word.click();
    assert.equal(await word.getAttribute("aria-pressed"), "true");
    assert.equal(await word.locator(".launch-word-preview > span").count(), 6);
    return;
  }
  if (slug === "grammar-rush") {
    const next = settings.getByRole("group", { name: /niveau de grammaire/i }).locator('button[aria-pressed="false"]:enabled').first();
    if (await next.count()) {
      await next.click();
      await settings.getByRole("group", { name: /niveau de grammaire/i }).locator('button[aria-pressed="true"]:enabled').waitFor();
    }
    return;
  }
  for (const radio of await settings.getByRole("radio", { includeHidden: true }).all()) {
    if (await radio.isChecked()) continue;
    await radio.click();
    await radio.evaluate(el => new Promise(resolve => requestAnimationFrame(resolve)));
    assert.ok(await radio.isChecked(), "The selected difficulty or mode is exposed to assistive technology");
    return;
  }
  assert.fail("A configurable game offers its real settings");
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
  const skill = catalogueScopes.find(([, , slugs]) => slugs.includes(slug))[1];
  const query = device.touch ? "?competence=" + skill : "";
  const response = await page.goto(origin + (device.touch ? "/play" + query : "/play/" + slug));
  assert.ok(response?.ok(), "Public game page is available");
  const card = page.locator("#jeu-" + slug);
  if (device.touch) await card.click();
  const title = page.getByRole("heading", { name: games[slug], level: 1, exact: true });
  await title.waitFor();
  const catalogueLink = page.locator(".eq-game-back");
  const returnPath = "/play" + query + "#jeu-" + slug;
  assert.equal(await catalogueLink.getAttribute("href"), returnPath);
  if (device.touch) {
    await catalogueLink.click();
    await page.waitForURL(origin + returnPath);
    await page.waitForFunction(id => {
      const box = document.getElementById(id)?.getBoundingClientRect();
      return box && box.bottom > 72 && box.top < innerHeight;
    }, "jeu-" + slug);
    await card.click();
    await title.waitFor();
  }
  assert.equal(await page.locator(".eq-game .eq-board-panel").count(), 0, "Rankings have their own page");
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1, "One visible page title");
  const game = surface(page, slug);
  const panel = game.locator(".launch-panel:visible");
  if (slug === "mind-the-track") {
    await panel.locator("[data-dialog=heroes]").click();
    assert.equal(await game.locator("[data-hero]").count(),22);
    await game.locator("[data-hero=griff]").click();
    await panel.locator("[data-action=start]").click();
    await game.locator(".stage").waitFor();
    assert.ok(await page.locator("body.eq-game-focus .eq-game-frame-shell[data-playing]").count());
    assert.equal(await game.locator("#lives .full").count(),3);
    await game.locator("[data-action=pause]").click();
    await game.locator("[data-action=finish]").click();
    await game.locator(".result").waitFor();
    assert.ok((await game.getByRole("link",{name:"Classement"}).getAttribute("href")).includes("game=mind-the-track"));
    return;
  }
  const blaster = slug === "space-lex";
  const button = blaster ? panel.getByTestId("game-start") : panel.getByRole("button", { name: "Jouer", exact: true });
  await button.waitFor();
  assert.equal(await button.count(), 1, "One primary launch action");
  if (blaster) {
    await panel.getByRole("heading", { name: "Choisis ton mode de jeu" }).waitFor();
    assert.ok(await panel.getByRole("radio", { name: "Patrouille orbitale" }).isChecked());
    assert.equal(await button.innerText(), "Jouer en patrouille");
    const box = await button.boundingBox();
    assert.ok(box && box.y + box.height <= device.height, "The default departure is visible without scrolling");
  } else {
    await panel.getByText("But du jeu", { exact: true }).waitFor();
    assert.ok((await panel.locator(".launch-intro").innerText()).trim().length > 20);
    assert.equal(await panel.locator("details, select").count(), 0, "Launch choices are buttons and cards");
  }
  if (shots) {
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".launch-cover img").evaluate(image => image.decode());
    await page.screenshot({ path: path.join(shots, device.name + "-" + slug + ".png"), animations: "disabled" });
  }
  const rules = panel.getByRole("button", { name: "Règles du jeu", exact: true });
  await rules.press("Enter");
  const instructions = game.getByRole("dialog", { name: "Règles du jeu", exact: true });
  await instructions.waitFor();
  assert.ok((await instructions.innerText()).trim().length > 35, "The instructions open by keyboard");
  const closeRules = instructions.getByRole("button", { name: "Fermer", exact: true });
  if (frames[slug]) {
    await game.locator("dialog[open][data-frame-viewport]").waitFor();
    const close = await closeRules.boundingBox();
    const header = await page.locator(".eq-header").boundingBox();
    assert.ok(close && header && close.y >= header.y + header.height - 1 && close.y + close.height <= device.height,
      "The close button is visible below the sticky header");
  }
  await closeRules.press("Enter");
  await instructions.waitFor({ state: "hidden" });
  const settings = panel;
  await checkLevelChoices(panel, slug);
  const selectedHero = await pickAlternative(game, settings, slug, device);
  await checkFit(page, panel);
  if (frames[slug]) await checkFit(game, panel);
  const handle = await panel.elementHandle();
  const actualFrame = await handle.ownerFrame();
  await handle.dispose();
  assert.equal(await actualFrame.locator("html").getAttribute("data-theme"), device.theme, "The panel follows the site theme");
  await checkReadability(actualFrame, panel);
  if (device.touch) {
    await page.setViewportSize({ width: 320, height: 568 });
    await checkFit(page, panel);
    if (frames[slug]) await checkFit(game, panel);
    if (slug === "space-lex") {
      await settings.getByRole("button", { name: /Changer de vaisseau/ }).click();
      const hangar = game.getByRole("dialog", { name: "Choisis ton vaisseau" });
      const shipNames = hangar.locator("form button strong");
      assert.equal(await shipNames.count(), 2);
      assert.equal(await shipNames.evaluateAll(names => names.every(name => {
        const text = document.createRange();
        text.selectNodeContents(name);
        return text.getClientRects().length === 1;
      })), true, "The starter ships' names fit on one line at 320px");
      await hangar.getByRole("button", { name: "Fermer" }).click();
    }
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
  if (slug === "space-lex") {
    await settings.getByRole("button", { name: "Changer de vaisseau, Comète" }).waitFor();
    const level = settings.getByRole("radiogroup", { name: "Choisis ton niveau d’anglais" });
    assert.equal(await level.locator('[aria-checked="true"]').getAttribute("data-level"), device.touch ? "7" : "3");
    assert.ok(await settings.getByRole("radio", { name: device.touch ? "Patrouille orbitale" : "Arcade classique" }).isChecked());
    await settings.getByRole("radio", { name: device.touch ? "Arcade classique" : "Patrouille orbitale" }).check();
    assert.equal(await level.locator('[aria-checked="true"]').getAttribute("data-level"), device.touch ? "1" : "7");
    await button.click();
    const ship = game.locator(device.touch ? ".eq-space-ship-img" : ".pt-plane");
    await ship.waitFor();
    assert.equal(await ship.getAttribute("src"), "/art/collection/vaisseau-comete.webp");
    await menu.click();
    await button.waitFor();
  }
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

async function guestRewards(page) {
  const legacy = await page.request.get(origin + "/boutique?categorie=vaisseaux&vue=mes-objets", { maxRedirects: 0 });
  assert.equal(legacy.status(), 308);
  const destination = new URL(legacy.headers().location, origin);
  assert.equal(destination.pathname, "/recompenses");
  assert.equal(destination.searchParams.get("categorie"), "vaisseaux");
  assert.equal(destination.searchParams.get("vue"), "mes-objets");
  const response = await page.goto(origin + "/collection?album=depart&personnage=eq_depart_maya");
  assert.ok(response?.ok());
  assert.equal(new URL(page.url()).pathname, "/recompenses");
  assert.equal(new URL(page.url()).searchParams.get("album"), "depart");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("heading", { name: /Maya/ }).waitFor();
  const login = await dialog.getByRole("link", { name: "Se connecter" }).getAttribute("href");
  assert.equal(new URL(login, origin).searchParams.get("next"), "/recompenses?objet=eq_depart_maya");
  await page.keyboard.press("Escape");
  await page.getByRole("heading", { level: 1, name: "Récompenses" }).waitFor();
  const navigation = page.getByRole("navigation", { name: "Navigation principale" });
  const rewards = navigation.getByRole("link", { name: "Récompenses", exact: true });
  assert.equal(await rewards.getAttribute("aria-current"), "page");
  assert.equal(await rewards.getAttribute("href"), "/recompenses");
  assert.equal(await page.getByRole("combobox", { name: "Album", exact: true }).inputValue(), "depart");
  assert.equal(await page.getByRole("button", { name: "Mes objets", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Personnages", exact: true }).click();
  assert.ok(await page.locator(".wardrobe-grid .wardrobe-tile").count());
  const viewport = page.viewportSize();
  if (viewport.width < 420) {
    for (const width of [320, 360, 420]) {
      await page.setViewportSize({ width, height: 568 });
      await page.waitForFunction(size => matchMedia(`(width: ${size}px)`).matches, width);
      await page.evaluate(() => document.fonts.ready);
      const clipped = await navigation.locator("a:visible").evaluateAll(links => links.filter(link => {
        const bounds = link.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(link);
        const label = range.getBoundingClientRect();
        return bounds.left < -1 || bounds.right > innerWidth + 1 ||
          label.left < bounds.left - 1 || label.right > bounds.right + 1;
      }).map(link => link.textContent));
      assert.deepEqual(clipped, [], `The longer rewards label fits in the navigation bar at ${width}px`);
    }
    await page.setViewportSize(viewport);
  }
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
  const gameSurfaces = [".eq-game-play", ...Object.values(frames).map(title => 'iframe[title="' + title + '"]')];
  assert.equal(await classroomFrame.locator(gameSurfaces.join(",")).count(), 0);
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
  await game.locator("#hero-badge-name").filter({ hasText: "Rowan" }).waitFor();
  const locked = game.locator('[data-char="atlas"]');
  await locked.click();
  assert.ok(await start.isHidden());
  const shop = game.locator("#crew-shop");
  assert.equal(await shop.getAttribute("href"), "/recompenses?objet=fixture-atlas");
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
        if (!process.env.GAME_LAUNCH_FILTER) await check(context, device.name + "-recompenses-invite", guestRewards);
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
