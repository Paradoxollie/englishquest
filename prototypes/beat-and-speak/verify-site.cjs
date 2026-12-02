// Run after build.mjs. The same-origin parent supplies the normal site messages to the released iframe.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { homedir } = require("node:os");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../..");
const publicRoot = path.join(root, "public");
const origin = "https://soundcaster.test";
const channel = "englishquest-soundcaster-v1";
const sessionId = "452cc7fb-633d-4432-8751-94fd1bf2e318";
const fixedDate = new Date("2030-01-03T11:00:00Z");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "application/javascript",
  ".mp3": "audio/mpeg", ".json": "application/json", ".woff2": "font/woff2", ".webp": "image/webp" };

function playwright() {
  if (process.env.PLAYWRIGHT_MODULE) return require(process.env.PLAYWRIGHT_MODULE);
  try { return require("playwright"); } catch {}
  return require(path.join(homedir(), ".codex/skills/develop-web-game/node_modules/playwright"));
}

function loadTypescript(relativePath, imports = {}) {
  const file = path.join(root, relativePath);
  const output = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const compiled = new Module(file, module);
  compiled.require = id => {
    assert.ok(Object.hasOwn(imports, id), "Unexpected fixture dependency " + id);
    return imports[id];
  };
  compiled._compile(output, file);
  return compiled.exports;
}

function scoreAction(replay, economy, savedRows) {
  return loadTypescript("app/play/soundcaster/actions.ts", {
    "@/lib/supabase/server": { createSupabaseServerClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: "fixture-pupil" } } }) } }) },
    "@/lib/games/game-session-rules": loadTypescript("lib/games/game-session-rules.ts"),
    "@/prototypes/beat-and-speak/replay.mjs": replay,
    "@/lib/profile/economy": economy,
    "@/lib/profile/daily-challenge": { checkAndGrantDailyBonus: async () => ({}) },
    "@/lib/profile/badges-server": { syncBadgesSafely: async () => [] },
    "@/lib/games/score-settlement": { async saveGameScore(row) {
      savedRows.push(row);
      const rewards = economy.computeGameRewards({ performance: row.performance, difficulty: row.difficulty,
        playsToday: 0, isNewPersonalBest: false, isNewGlobalBest: false });
      return { ok: true, receipt: { rewards, playsToday: 0, previousBest: null, level: 1, previousLevel: 1 } };
    } },
  }).submitSoundcasterScore;
}

async function checkCharacterScores(engine, replay, economy, heroes) {
  const rows = [], submit = scoreAction(replay, economy, rows);
  for (const [i, { id: heroId }] of heroes.entries()) {
    const id = sessionId.slice(0, -4) + i.toString(16).padStart(4, "0");
    const trackId = "ed-beatbox";
    const state = engine.createGameState({ trackId, heroId, seed: replay.seedFromSession(id) });
    const first = engine.getActiveWave(state);
    const ms = replay.advanceSoundcaster(state, first.targetTimeSec);
    replay.applySoundcasterCommand(state, "tap", first.correctLane, ms);
    engine.endRunVoluntarily(state);
    const result = await submit({ sessionId: id, heroId, trackId, songId: null, offsetMs: 0, ms, playedMs: ms,
      endReason: "cashout", score: state.score, events: [[ms, "tap", first.correctLane]] });
    assert.ok(result.success && result.personalBest > 0, "Record the first correct answer with " + heroId);
  }
  assert.equal(rows.length, 22);
}

function hostPage(mode, power, heroIds) {
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Essai Soundcaster</title>
  <style>body{margin:0}iframe{display:block;border:0;width:100%;height:100vh}</style>
  <body><script>
  window.messages = [];
  window.reply = (type, fields = {}) => document.querySelector("iframe").contentWindow.postMessage(
    {channel: "${channel}", type, ...fields}, location.origin);
  addEventListener("message", e => {
    const m = e.data;
    if (e.origin !== location.origin || e.source !== document.querySelector("iframe").contentWindow || m?.channel !== "${channel}") return;
    window.messages.push(m);
    if (m.type === "ready") window.reply("configure", { mode: "${mode}", storageScope: "fixture-${mode}",
      heroIds: ${JSON.stringify(heroIds)}, equippedHero: ${mode === "account" ? '"milo"' : 'null'}, ownedOrnaments: [], equippedOrnament: null });
  });
  </script><iframe title="Soundcaster" src="/essais/beat-and-speak/index.html?embed=1&amp;track=${power}"
    allow="autoplay"></iframe></body></html>`;
}

async function serve(route, host) {
  const pathname = new URL(route.request().url()).pathname;
  if (pathname === "/host") return route.fulfill({ contentType: types[".html"], body: host });
  const file = path.resolve(publicRoot, "." + decodeURIComponent(pathname));
  if (!file.startsWith(publicRoot + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return route.fulfill({ status: 404 });
  }
  const contentType = types[path.extname(file)] || "application/octet-stream";
  const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range || "");
  if (!range) return route.fulfill({ path: file, contentType });
  const body = fs.readFileSync(file);
  const start = Number(range[1]), end = range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
  return route.fulfill({ status: 206, headers: { "Content-Type": contentType, "Accept-Ranges": "bytes",
    "Content-Range": `bytes ${start}-${end}/${body.length}` }, body: body.subarray(start, end + 1) });
}

async function message(page, type) {
  const handle = await page.waitForFunction(t => window.messages.find(m => m.type === t), type);
  return handle.jsonValue();
}

async function reply(page, type, fields) {
  await page.evaluate(([t, f]) => window.reply(t, f), [type, fields]);
}

async function scenario(browser, mode, power, hero, engine, replay, economy, heroIds) {
  const ctx = await browser.newContext({ viewport: mode === "guest" ? { width: 390, height: 844 } : { width: 1280, height: 820 },
    hasTouch: mode === "guest", isMobile: mode === "guest" });
  try {
    if (mode === "classroom") await ctx.addInitScript(heroId => {
      localStorage.setItem("eq-soundcaster-profile-v7:fixture-classroom", JSON.stringify({ musicStyle: "minimal", heroId }));
    }, hero);
    const html = hostPage(mode, power, heroIds);
    await ctx.route(origin + "/**", route => serve(route, html));
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(origin + "/host");
    await message(page, "configured");
    const frame = page.frames().find(f => f.url().includes("?embed=1"));
    assert.ok(frame);
    assert.equal(await frame.evaluate(() => Boolean(window.__SOUNDCASTER_DEBUG__ || window.__BEAT_AND_SPEAK_DEBUG__)), false);
    if (mode === "classroom") {
      await reply(page, "configure", { mode, storageScope: "fixture-classroom", heroIds });
    } else {
      await frame.locator("#btn-crew").click();
      const roster = frame.locator("dialog[open] [data-hero]");
      assert.deepEqual((await roster.evaluateAll(buttons => buttons.map(button => button.dataset.hero))).sort(), [...heroIds].sort());
      assert.equal(await frame.locator(".bs-ornament-block").count(), 0);
      const choice = frame.locator(`[data-hero="${hero}"]`);
      if (mode === "guest") await choice.tap();
      else await choice.click();
      const cover = frame.locator(".eq-game-head-vignette");
      assert.equal(await cover.locator(".bs-cover-world").evaluate(img => new URL(img.src).pathname), "/art/soundcaster/studio.webp");
      const mascot = cover.locator(".bs-cover-mascot");
      if (hero === "ollie" || hero === "ollie-chef") assert.equal(await mascot.count(), 0);
      else assert.equal(await mascot.evaluate(img => new URL(img.src).pathname), "/art/personnages/ollie-silhouette.webp");
      assert.equal(await cover.locator(".bs-cover-hero").count(), 1);
      await frame.locator("#btn-options").click();
      await frame.locator('[data-music="minimal"]').click();
      await frame.locator("#btn-close-options").click();
      await frame.locator("#btn-start").click();
    }
    const begin = await message(page, "begin");
    assert.equal(begin.trackId, power);
    assert.equal(begin.heroId, hero);
    assert.equal(begin.songId, null);
    assert.equal(begin.offsetMs, 0);

    // Keep the first strike reproducible even when frame rendering slows down in CI.
    // Guest/classroom draws use Date.now(); the account uses the issued server session ID.
    await page.clock.install({ time: new Date(fixedDate.getTime() - 3_000) });
    await page.clock.pauseAt(fixedDate);
    const seed = mode === "account" ? replay.seedFromSession(sessionId) : fixedDate.getTime();
    const state = engine.createGameState({ trackId: power, heroId: begin.heroId, seed });
    const first = engine.getActiveWave(state);
    await reply(page, "started", { runId: begin.runId, sessionId: mode === "account" ? sessionId : null });
    await frame.locator("#bs-pads").waitFor();
    const pad = frame.locator(`#bs-pads [data-lane="${first.correctLane}"]`);
    const box = mode === "guest" && await pad.boundingBox();
    await page.clock.fastForward(Math.round(first.targetTimeSec * 1000));
    // The pointerdown handler replaces its button immediately. Send the actual touch once at its coordinates.
    if (mode === "guest") await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    else await pad.press("Digit" + (first.correctLane + 1));
    const score = parseInt(await frame.locator("#hud-score").innerText(), 10);
    assert.ok(score > 0, `${mode} missed ${first.displayWord} on lane ${first.correctLane}: ${await frame.locator("#bs-feedback").innerText()}`);
    assert.equal(await frame.locator("#hud-words").innerText(), "1 mot");
    if (mode === "classroom") {
      assert.equal((await message(page, "answer")).correct, true);
      replay.advanceSoundcaster(state, first.targetTimeSec);
      replay.applySoundcasterCommand(state, "tap", first.correctLane, Math.round(first.targetTimeSec * 1000));
      const following = engine.getActiveWave(state);
      await page.clock.fastForward(Math.round((following.targetTimeSec - first.targetTimeSec + 0.4) * 1000));
      await page.waitForFunction(() => window.messages.some(m => m.type === "answer" && m.correct === false));
    }

    if (mode === "account") {
      await frame.locator("#btn-options").click();
      await frame.locator('[data-music="funk"]').click();
      await frame.locator("#opt-offset-range").press("ArrowRight");
      await frame.locator("#btn-close-options").click();
    }
    await frame.locator("#btn-pause").click();
    assert.ok(await frame.locator("#bs-pause-overlay").isVisible());
    await page.clock.fastForward(450);
    assert.equal(parseInt(await frame.locator("#hud-score").innerText(), 10), score);
    await frame.locator("#btn-cashout").click();
    const finish = await message(page, "finish");
    assert.equal(finish.runId, begin.runId);
    assert.equal(finish.score, score);
    assert.equal(finish.endReason, "cashout");
    assert.equal(finish.overflow, false);
    assert.ok(finish.ms - finish.playedMs >= 300, "The pause counts as elapsed time and freezes musical time");
    if (mode === "account") {
      assert.deepEqual(finish.events.map(e => e[1]), ["tap", "song", "offset"]);
      assert.equal(finish.events[1][2], "song-funk");
      assert.equal(finish.events[2][2], 10);
      const input = { ...begin, ...finish, sessionId };
      const rebuilt = replay.replaySoundcaster(input);
      assert.deepEqual(rebuilt, { score, correct: 1, encountered: 1, recordEligible: true });
      const rows = [];
      const submit = scoreAction(replay, economy, rows);
      assert.equal((await submit({ ...input, heroId: "unknown-character" })).success, false);
      assert.equal(rows.length, 0);
      const settled = await submit(input);
      assert.equal(settled.success, true);
      assert.equal(settled.rewards.xpEarned, 2);
      assert.equal(settled.rewards.goldEarned, 0);
      assert.equal(settled.personalBest, score);
      assert.deepEqual(rows.map(row => [row.userId, row.sessionId, row.slug, row.soundcasterPower, row.score, row.recordEligible]),
        [["fixture-pupil", sessionId, "soundcaster", power, score, true]]);
      await reply(page, "receipt", { runId: begin.runId, state: "error", error: "Connexion interrompue.", retryable: true });
      await frame.locator("#bs-retry").click();
      assert.equal((await message(page, "retry")).runId, begin.runId);
      await reply(page, "receipt", { runId: begin.runId, state: "saved", rewards: settled.rewards, personalBest: settled.personalBest });
      await frame.waitForFunction(() => document.getElementById("bs-rewards").textContent.includes("crédités"));
      assert.match(await frame.locator("#bs-rewards").innerText(), new RegExp("2 XP et aucune pièce d’or crédités.*" + score + " points"));
      assert.equal(await frame.locator("#bs-retry").count(), 0);
    } else {
      assert.deepEqual(finish.events, []);
      await reply(page, "receipt", { runId: begin.runId, state: mode });
      const expected = mode === "classroom" ? "transmises à la classe" : "Avec un compte";
      await frame.waitForFunction(text => document.getElementById("bs-rewards").textContent.includes(text), expected);
    }
    const ranking = frame.locator("#bs-ranking");
    if (mode === "classroom") assert.equal(await ranking.count(), 0);
    else {
      assert.equal(await ranking.getAttribute("href"), "/leaderboard?game=soundcaster&mode=" + power);
      assert.equal(await ranking.getAttribute("target"), "_top");
      assert.equal(await ranking.textContent(), "Classement de cette salle");
    }
    const log = await page.evaluate(() => window.messages);
    assert.equal(log.filter(m => m.type === "begin").length, 1);
    assert.equal(log.filter(m => m.type === "finish").length, 1);
    assert.deepEqual(log.filter(m => m.type === "answer").map(m => m.correct), mode === "classroom" ? [true, false] : []);
    assert.deepEqual(errors, []);
    console.log(`Verified ${mode}: ${hero}, ${power}, ${score} arcade points, real player input, pause and end receipt.`);
  } finally { await ctx.close(); }
}

async function run() {
  const engine = await import("./engine.mjs");
  const replay = await import("./replay.mjs");
  const { HEROES } = await import("../brewmaster/characters.mjs");
  const browser = await playwright()[process.env.BS_TEST_BROWSER || "chromium"].launch({
    headless: true, channel: process.env.BS_BROWSER_CHANNEL,
  });
  try {
    const economy = loadTypescript("lib/profile/economy.ts");
    await checkCharacterScores(engine, replay, economy, HEROES);
    for (const [mode, power, hero] of [["account", "ed-beatbox", "ollie-chef"], ["guest", "stress-tap", "milo"],
      ["account", "silent-snipe", "basile"], ["guest", "minimal-pairs", "ollie"], ["classroom", "minimal-pairs", "toby"]]) {
      await scenario(browser, mode, power, hero, engine, replay, economy, HEROES.map(item => item.id));
    }
  } finally { await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
