// Chromium and WebKit exercise the same audio controls that learners use.
const assert = require("node:assert/strict");
const { createHmac } = require("node:crypto");
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const recordings = require("../../public/audio/recordings.json");
const words = require("../../public/audio/mots/index.json");
const { wordAudioSlug } = require("../../lib/games/word-audio.ts");
const { scenes } = require("../../lib/adventure/scenes.ts");

function observeAudio() {
  // An installed voice or enabled sound effects must not be required for a recording.
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: undefined });
  localStorage.setItem("eq-sound-muted", "1");
  window.playedRecordings = [];
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    const sample = { url: this.currentSrc || this.src, elapsed: 0, started: false, error: "" };
    window.playedRecordings.push(sample);
    this.addEventListener("playing", () => { sample.started = true; }, { once: true });
    this.addEventListener("timeupdate", () => { sample.elapsed = Math.max(sample.elapsed, this.currentTime); });
    this.addEventListener("error", () => { sample.error = this.error?.message || String(this.error?.code); });
    const promise = play.apply(this, args);
    promise?.then(() => { sample.started = true; }, error => { sample.error = error.message; });
    return promise;
  };
}

async function played(page, path) {
  const url = new URL(path, page.url()).href;
  try {
    await page.waitForFunction(url => window.playedRecordings.some(recording =>
      recording.url === url && recording.started && recording.elapsed > 0.02), url, { timeout: 9000 });
  } catch (error) {
    throw new Error(`No native playback for ${path}: ${JSON.stringify(await page.evaluate(() => window.playedRecordings))}`, { cause: error });
  }
}

async function pronunciation(page, slow) {
  const button = page.locator(".eq-speak-btn").first();
  await button.waitFor();
  const word = (await button.getAttribute("aria-label")).split("anglaise de ")[1];
  const slug = wordAudioSlug(word);
  assert.ok((slow ? words.lent : words.normal).includes(slug), word);
  const path = `/audio/mots/${slow ? "lent/" : ""}${slug}.mp3?v=${words.revision}`;
  await button.click();
  await played(page, path);
  return path;
}

async function flash(page, origin) {
  await page.goto(origin + "/play/flash-translation");
  await page.getByRole("checkbox", { name: /hors classement/ }).check();
  await page.getByTestId("game-start").click();
  await page.getByTestId("game-choice").first().click();
  const slow = await pronunciation(page, true);
  for (let round = 1; round < 10; round++) {
    await page.getByTestId("game-choice").nth(round % 2).click();
  }
  await page.locator(".is-hard .eq-speak-btn").first().waitFor();
  return [slow, await pronunciation(page, false)];
}

async function spell(page, origin) {
  await page.goto(origin + "/play/spell-strike");
  await page.getByTestId("game-start").click();
  await page.getByTestId("spell-play-word").click();
  await page.waitForFunction(() => window.playedRecordings.some(r => r.url.includes("/audio/spell-strike/")));
  const url = new URL(await page.evaluate(() => window.playedRecordings.find(r => r.url.includes("/audio/spell-strike/")).url));
  const id = url.pathname.split("/").pop().replace(/\.mp3$/, "");
  assert.ok(recordings.words.includes(id) && recordings.sentences.includes(id), id);
  const base = `/audio/spell-strike/${id}`;
  const word = `${base}.mp3?v=${recordings.revision}`;
  const sentence = `${base}-sentence.mp3?v=${recordings.revision}`;
  await played(page, word);
  await page.getByRole("button", { name: /dans la phrase/i }).click();
  await played(page, sentence);
  return [word, sentence];
}

async function echo(page, origin) {
  await page.goto(origin + "/play/echo-signal");
  // Select a real level-one mission with two actors through the normal draw.
  await page.evaluate(() => { Math.random = () => 0.3; });
  await page.getByTestId("game-start").click();
  const path = `/audio/echo-signal/l1-museum-ticket.mp3?v=${recordings.revision}`;
  const speaker = page.locator(".eq-echo-speaker b");
  await speaker.filter({ hasText: /^Sam$/ }).waitFor();
  await played(page, path);
  await speaker.filter({ hasText: /^Guide$/ }).waitFor();
  const seconds = await page.evaluate(() => window.playedRecordings.find(r => r.url.includes("l1-museum-ticket")).elapsed);
  const cue = recordings.dialogues["l1-museum-ticket"][1];
  assert.ok(seconds >= cue - 0.4 && seconds < cue + 1.5, `speaker changed at ${seconds}s (cue ${cue}s)`);
  return [path];
}

async function trial(page, origin) {
  await page.goto(origin + "/essayer");
  const player = page.locator("audio[controls]");
  const path = `/audio/echo-signal/l1-kings-cross-train.mp3?v=${recordings.revision}`;
  assert.equal(await player.getAttribute("src"), path);
  await page.getByRole("heading", { name: /Comprends une annonce en gare/ }).click();
  await player.evaluate(element => element.play());
  await played(page, path);
  return [path];
}

async function atlas(page, context, origin) {
  // Create progress exclusively for the local fixture. No account is used or modified.
  const expiry = (Math.floor(Date.now() / 1000) + 600).toString(36);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.ok(key, "Atlas requires the signing key of the local test database");
  const cookies = Array.from({ length: 15 }, (_, i) => {
    const name = `eq-atlas2-g${i + 1}-${scenes[i + 1].length}`;
    const signature = createHmac("sha256", key).update(`atlas-v1|${name}|guest|${expiry}`).digest("base64url");
    return { name, value: `${expiry}.${signature}`, url: origin };
  });
  await context.addCookies(cookies);
  await page.goto(origin + "/quest/atlas/16");
  await page.getByRole("button", { name: /Ouvrir la BD/ }).click();
  const audio = page.locator("audio[controls]");
  for (let step = 0; !(await audio.count()) && step < 12; step++) {
    await page.locator("button.comic-next").click();
  }
  await audio.waitFor();
  const path = `/audio/spell-strike/apple.mp3?v=${recordings.revision}`;
  assert.equal(await audio.getAttribute("src"), path);
  await audio.evaluate(player => player.play());
  await played(page, path);
  return [path];
}

async function run(engine, name, origin, options, local) {
  const browser = await engine.launch({ headless: true });
  try {
    const context = await browser.newContext(options);
    await context.addInitScript(observeAudio);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const responses = new Map();
    page.on("response", response => {
      const { pathname, search } = new URL(response.url());
      if (pathname.endsWith(".mp3")) responses.set(pathname + search, response.status());
    });
    const failures = [];
    page.on("pageerror", error => failures.push(`${name}: ${error.message}`));
    const scenarios = local ? { flash, spell, echo, trial, atlas } : { flash, spell, echo, trial };
    for (const [label, scenario] of Object.entries(scenarios)) {
      try {
        console.log(`${name} testing ${label}`);
        const paths = await (label === "atlas" ? scenario(page, context, origin) : scenario(page, origin));
        for (const path of paths) assert.ok([200, 206].includes(responses.get(path)), `${path}: HTTP ${responses.get(path)}`);
        console.log(`${name} ${label}: native playback ${paths.join(", ")}`);
      } catch (error) {
        console.error(`${name} ${label}: ${error.message}`);
        failures.push(`${name} ${label}: ${error.stack}`);
      }
    }
    if (failures.length) throw new Error(failures.join("\n"));
  } finally { await browser.close(); }
}

async function main() {
  const origin = new URL(process.argv[2] || "http://127.0.0.1:3000").origin;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname);
  assert.ok(local || origin === "https://englishquest-omega.vercel.app", "Use a local test build or the public site");
  const runs = [run(chromium, "Chromium desktop", origin, { viewport: { width: 1280, height: 900 } }, local)];
  if (!process.argv.includes("--chromium-only")) {
    runs.push(run(webkit, "WebKit mobile", origin, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }, local));
  }
  const results = await Promise.allSettled(runs);
  const failures = results.filter(result => result.status === "rejected");
  if (failures.length) throw new Error(failures.map(failure => failure.reason.stack).join("\n"));
}

module.exports = { main };
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
