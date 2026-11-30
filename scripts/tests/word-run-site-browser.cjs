// node scripts/tests/word-run-site-browser.cjs <site URL> [--disposable] [--classroom]
// The guest exercise has no account. --disposable plays through the website with
// a newly created user and removes that user and its records in the finally block.
const assert = require("node:assert/strict");
const { randomBytes, randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { createClient } = require("@supabase/supabase-js");

const root = path.resolve(__dirname, "../..");
const gamePath = "/play/word-run";
const frameSelector = 'iframe[title="Word Run"]';
const levels = ["", "A1", "A2", "A2+", "B1", "B1+", "B2", "B2+"];
const modes = { adventure:"Aventure", letters:"Lettres", words:"Mots et grammaire", riddles:"Énigmes" };
const bucket = level => levels[level].toLowerCase().replace("+", "plus");
const asNumber = value => Number(value.replace(/[^0-9]/g, ""));

async function openContext(browser, mobile) {
  const context = await browser.newContext({
    viewport: mobile ? { width:390, height:844 } : { width:1280, height:860 },
    hasTouch: mobile, isMobile: mobile, reducedMotion:"reduce",
  });
  // An acceptance run should not inflate the site's visitor or guest statistics.
  for (const endpoint of ["track-visit", "parties-invitees"]) {
    await context.route("**/api/" + endpoint, route => route.fulfill({ status:200, json:{ ok:true } }));
  }
  return context;
}

async function openGame(page, origin, fromCatalogue) {
  const response = await page.goto(origin + (fromCatalogue ? "/play" : gamePath));
  assert.ok(response?.ok(), "Word Run and its catalogue must be publicly reachable");
  if (fromCatalogue) {
    const entry = page.locator('a.eq-game-card[href="' + gamePath + '"]');
    await entry.waitFor();
    await entry.scrollIntoViewIfNeeded();
    await entry.getByRole("heading",{name:"Word Run",exact:true}).waitFor();
    const cover = entry.locator(".eq-game-poster img");
    await cover.waitFor();
    assert.ok(await cover.evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }),"Catalogue artwork loads");
    await Promise.all([page.waitForURL(u => u.pathname === gamePath), entry.click()]);
  }
  const gameShell = page.locator('.eq-game[data-game="word-run"]');
  await gameShell.getByRole("heading",{name:"Word Run",exact:true,level:1}).waitFor();
  assert.ok(await gameShell.locator(".eq-game-head-vignette img").evaluate(async img => {
    await img.decode(); return img.naturalWidth > 0;
  }),"The game uses its illustrated shared header");
  const game = page.frameLocator(frameSelector);
  await game.locator("html.word-run-embedded #btn-start").waitFor();
  return game;
}

function buildAnswerBook(bank, level, mode) {
  const book = new Map();
  const deck = mode === "riddles" ? bank.riddles[level] : bank.gates[level];
  for (const row of deck) {
    const [prompt, answer] = mode === "riddles" ? [row[0],row[2]] : [row[1],row[3]];
    if (!book.has(prompt)) book.set(prompt, new Set());
    book.get(prompt).add(answer);
  }
  return book;
}

function waitForTrackTime(stage, ms) {
  // The game counts at most 50 ms per rendered frame on slower devices.
  return stage.evaluate((element, duration) => new Promise(resolve => {
    let previous = performance.now(), elapsed = 0;
    function tick(now) {
      elapsed += Math.min(50, Math.max(0, now - previous));
      previous = now;
      if (elapsed >= duration || !element.isConnected) resolve();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }), ms);
}

async function chooseLane(page, game, lane, touch) {
  // The opening in both tested modes starts on ground. Each full jump lands
  // on the next sign platform. A regular press is sufficient to complete it.
  if (lane === 2) return;
  const stage = game.locator("#stage");
  await stage.scrollIntoViewIfNeeded();
  await stage.focus();
  await waitForTrackTime(stage, 950);
  const box = await stage.boundingBox();
  const point = { x:box.x + box.width * 0.82, y:box.y + box.height * 0.69 };
  const input = touch ? await page.context().newCDPSession(page) : null;
  try {
    for (let jumps = 0; jumps < 2 - lane; jumps++) {
      if (input) await input.send("Input.dispatchTouchEvent", {type:"touchStart", touchPoints:[point]});
      else await page.keyboard.down("ArrowUp");
      await waitForTrackTime(stage, 350);
      if (input) await input.send("Input.dispatchTouchEvent", {type:"touchEnd", touchPoints:[]});
      else await page.keyboard.up("ArrowUp");
      await waitForTrackTime(stage, 450);
    }
  } finally { await input?.detach(); }
}

async function play(page, origin, bank, { level, mode, connected = false, mobile = false, retry = false }) {
  const game = await openGame(page, origin, !connected);
  for (const html of [page.locator("html"),game.locator("html")]) {
    assert.ok(await html.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "The page fits the viewport");
  }
  await game.locator('[data-level="' + level + '"]').click();
  await game.locator("#compare-levels").click();
  assert.equal(await game.locator("#level-examples [aria-current] th").innerText(), levels[level]);
  await game.locator("#level-guide").getByRole("button",{name:"Fermer"}).click();
  const drawer = game.locator("details").filter({has:game.locator("#mode-grid")});
  await drawer.locator("summary").click();
  await game.locator('[data-mode="' + mode + '"]').click();
  await drawer.locator("summary").click();
  await game.locator("#btn-start").click();
  await game.locator("#screen-play").waitFor();
  assert.equal(await game.locator("#hud-cefr").innerText(), levels[level]);

  // These are the same prompt and three signs available to a pupil. No test
  // hook moves the runner, changes the answer, advances time or sets its score.
  await game.locator("#hero-bubble.is-focus:not([data-trail])").waitFor({timeout:60000});
  const fits = await game.locator("#stage").evaluate(stage => {
    const field = stage.getBoundingClientRect();
    const canvas = stage.querySelector("#game-canvas").getBoundingClientRect();
    const guide = stage.querySelector("#hero-bubble").getBoundingClientRect();
    return field.width > 250 && Math.abs(canvas.right - field.right) < 2 &&
      guide.left >= field.left - 1 && guide.right <= field.right + 1 &&
      guide.top >= field.top - 1 && guide.bottom <= field.bottom + 1;
  });
  assert.ok(fits, "The entire guide and the right edge of the running track fit the screen");
  const prompt = await game.locator("#bubble-prompt").evaluate(el => el.textContent.replace("…", "___").trim());
  const choices = await game.locator("#route-map li strong").allTextContents();
  const valid = buildAnswerBook(bank, level, mode).get(prompt);
  assert.ok(valid, "The visible question belongs to its selected level: " + prompt);
  const correct = choices.filter(word => valid.has(word));
  assert.equal(choices.length, 3);
  assert.equal(correct.length, 1);
  await chooseLane(page, game, choices.indexOf(correct[0]), mobile);
  await game.locator("#hero-bubble:not(.is-focus), #coach-modal:not([hidden]), #pause-modal:not([hidden])").first().waitFor({timeout:90000});
  assert.equal(await game.locator("#coach-modal").isVisible(), false,
    "The chosen sign was reached. " + await game.locator("#coach-chosen").textContent());
  assert.equal(await game.locator("#pause-modal").isVisible(), false, "The run stayed in the foreground");
  await game.locator("#btn-pause").click();
  assert.match(await game.locator("#pause-summary").innerText(),/min \d\d s/);
  let lostAcknowledgement = false;
  if (retry) {
    // Forward the real finish action, suppress just its acknowledgement,
    // then allow the matching application's automatic retry through.
    await page.route("**" + gamePath, async route => {
      const req = route.request();
      if (lostAcknowledgement || req.method() !== "POST" || !req.headers()["next-action"] ||
          !req.postData()?.includes("sessionId")) return route.continue();
      lostAcknowledgement = true;
      const result = await route.fetch();
      assert.ok(result.ok(), "The first submission reached the server");
      await route.abort("connectionreset");
    });
  }
  await game.locator("#btn-pause-end").click();
  await game.locator("#screen-end").waitFor();
  const state = connected ? "saved" : "guest";
  try {
    await game.locator('#end-rewards[data-state="' + state + '"]').waitFor({timeout:60000});
  } catch {
    const feedback = await game.locator("#end-rewards").innerText();
    throw Error("Expected " + state + " receipt. The result screen shows: " + feedback);
  }
  const journal = game.locator("#journal-box");
  if (!await journal.evaluate(el => el.open)) await journal.locator("summary").click();
  assert.ok((await game.locator("#journal-body").innerText()).toLowerCase().includes(correct[0].toLowerCase()),
    "The notebook names the answer that was actually traversed");
  const stat = label => game.locator("#end-stats .stat-card").filter({has:game.getByText(label,{exact:true})}).locator(".stat-val");
  assert.equal(asNumber(await stat("Défis réussis").innerText()), 1);
  const score = asNumber(await stat("Score").innerText());
  assert.ok(score > 0);
  const receipt = { score };
  if (retry) {
    assert.ok(lostAcknowledgement, "Exercised a committed result with a lost acknowledgement");
    await page.unroute("**" + gamePath);
  }
  if (connected) {
    const wallet = game.locator("#end-rewards");
    const grants = await wallet.evaluate(el => [el.dataset.xp,el.dataset.gold]);
    assert.ok(grants.every(value => /^\d+$/.test(value)), "The on-screen receipt lists both rewards");
    [receipt.xp,receipt.gold] = grants.map(Number);
    assert.ok(receipt.xp > 0 && Number.isInteger(receipt.gold) && receipt.gold >= 0);
    const href = new URL(await game.locator("#run-ranking").getAttribute("href"),origin);
    assert.deepEqual([href.pathname,href.searchParams.get("game"),href.searchParams.get("difficulty"),href.searchParams.get("mode")],
      ["/leaderboard","word-run",bucket(level),mode]);
    await game.locator("#run-ranking").click();
    await page.waitForURL(u => u.pathname === "/leaderboard");
    const panel = page.locator(".eq-board-panel:visible");
    await panel.getByRole("heading",{name:"Word Run",exact:true}).waitFor();
    assert.equal(await panel.getByRole("tab",{name:levels[level],exact:true}).getAttribute("aria-selected"),"true");
    const modeSelect = panel.getByRole("combobox",{name:"Parcours",exact:true});
    assert.equal(await modeSelect.inputValue(),mode);
    const myRecord = panel.getByRole("paragraph").filter({hasText:/Ton record/});
    const myBest = myRecord.locator("b.eq-num");
    await myBest.waitFor();
    assert.equal(asNumber(await myBest.innerText()),score);
    assert.match(await myRecord.innerText(), /place sur/);
    // An untouched level in the same activity must not inherit this player's score.
    const untouched = level === 1 ? 2 : 1;
    await panel.getByRole("tab",{name:levels[untouched],exact:true}).click();
    await myBest.waitFor({state:"hidden"});
    await page.waitForURL(u => u.searchParams.get("difficulty")===bucket(untouched));
    await panel.getByRole("tab",{name:levels[level],exact:true}).click();
    await myBest.waitFor();
    await modeSelect.selectOption("letters");
    await page.waitForURL(u => u.searchParams.get("mode")==="letters" && u.searchParams.get("difficulty")===bucket(level));
    await myBest.waitFor({state:"hidden"});
    await modeSelect.selectOption(mode);
    await myBest.waitFor();
    assert.equal(asNumber(await myBest.innerText()),score);
  }
  console.log("PASS", state, levels[level], modes[mode], "normal controls, journal and final score", score);
  return receipt;
}

async function classroom(page, origin) {
  // The school fixture only supplies the teacher's normal activation message.
  // No class or participant is created. All nested activity code is real.
  const fixture = origin + "/word-run-class-check";
  await page.route(fixture, route => route.fulfill({contentType:"text/html", body:`<!doctype html>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>body{margin:0}iframe{display:block;width:100%;height:100dvh;border:0}</style>
    <script>window.progress=[];addEventListener('message',event=>{
      const f=document.querySelector('iframe'),m=event.data;
      if(event.origin!==location.origin || event.source!==f.contentWindow || m?.channel!=='english-quest-class-activity' || m.path!=='jeu/word-run')return;
      if(m.type==='ready')f.contentWindow.postMessage({channel:m.channel,type:'activate',path:m.path,runKey:'word-run-acceptance',progress:{answered:0,correct:0,score:0}},location.origin);
      if(m.type==='progress')window.progress.push(m.progress);
    });</script><iframe title="Classe" src="/activite-classe/jeu/word-run"></iframe>`}));
  const writes = [];
  page.on("request",request => { if (request.method()==="POST" && request.headers()["next-action"]) writes.push(request); });
  await page.goto(fixture);
  const game = page.frameLocator('iframe[title="Classe"]').frameLocator(frameSelector);
  await game.locator("#screen-play").waitFor({timeout:60000});
  await page.waitForFunction(() => window.progress.some(entry => entry.answered > 0),undefined,{timeout:90000});
  const first = await page.evaluate(() => window.progress.find(entry => entry.answered > 0));
  assert.equal(first.answered,1);
  assert.ok(first.correct===0 || first.correct===1);
  assert.equal(first.score,first.correct*100);
  assert.equal(writes.length,0, "Class progress must not submit a solo session");
  console.log("PASS classroom auto-start and one language decision");
}

async function accountTest(browser, origin, bank) {
  const envFile = path.join(root,".env.local");
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
  assert.ok(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,"The project's test credentials must be available");
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const nonce = randomUUID().replaceAll("-","");
  const email = "wordrun-qa-" + nonce + "@example.invalid";
  const password = randomBytes(24).toString("base64url") + "!Q7";
  const created = await db.auth.admin.createUser({email,password,email_confirm:true,
    user_metadata:{username:"wr_" + nonce.slice(0,14)}});
  assert.ok(!created.error && created.data.user, "Could not open the disposable Word Run account");
  const id = created.data.user.id;
  const recoveryDir = path.join(root,"output","word-run","site-qa");
  const recovery = path.join(recoveryDir,id + ".json");
  let context;
  const profile = () => db.from("profiles").select("xp,gold,last_daily_bonus_date").eq("id",id).single();
  try {
    fs.mkdirSync(recoveryDir,{recursive:true});
    fs.writeFileSync(recovery,JSON.stringify({createdBy:"word-run-site-browser",userId:id}));
    context = await openContext(browser,false);
    const page = await context.newPage();
    try {
      await page.goto(origin + "/auth/login");
      await page.locator("#login-identifier").fill(email);
      await page.locator("#login-password").fill(password);
      await Promise.all([page.waitForURL(u => !u.pathname.startsWith("/auth/")),page.getByRole("button",{name:"Se connecter",exact:true}).click()]);
    } catch { throw Error("The temporary account could not sign in through the site's login form"); }
    const before = await profile();
    assert.ok(!before.error);
    const a2 = await play(page,origin,bank,{level:3,mode:"words",connected:true,retry:true});
    const b2 = await play(page,origin,bank,{level:7,mode:"riddles",connected:true});
    const scores = await db.from("game_scores").select("score,cefr_level,word_run_mode,record_eligible,games!inner(slug)")
      .eq("user_id",id).eq("games.slug","word-run").order("cefr_level");
    assert.ok(!scores.error,"The account's saved category must be readable");
    assert.ok(scores.data.every(row => row.record_eligible === true));
    assert.deepEqual(scores.data.map(row => [row.cefr_level,row.word_run_mode,row.score]),[[3,"words",a2.score],[7,"riddles",b2.score]]);
    const receipts = await db.from("game_sessions").select("used_at,score_receipt").eq("game_slug","word-run").eq("user_id",id).order("started_at");
    assert.ok(!receipts.error);
    assert.equal(receipts.data.length,2);
    const total = {xp:0,gold:0};
    for (const [index,row] of receipts.data.entries()) {
      assert.ok(row.used_at && row.score_receipt?.rewards, "Each real run settled exactly once");
      const {xpEarned,goldEarned} = row.score_receipt.rewards;
      const displayed = [a2,b2][index];
      assert.deepEqual([xpEarned,goldEarned],[displayed.xp,displayed.gold],"The account receives the rewards shown to the pupil");
      total.xp += xpEarned; total.gold += goldEarned;
    }
    const after = await profile();
    assert.ok(!after.error);
    if (before.data.last_daily_bonus_date === after.data.last_daily_bonus_date)
      assert.deepEqual([after.data.xp,after.data.gold],[before.data.xp+total.xp,before.data.gold+total.gold]);
    else assert.ok(after.data.xp > before.data.xp+total.xp && after.data.gold > before.data.gold+total.gold,
      "The daily mission was awarded in addition to both receipts");
    console.log("PASS two separate ranked scores, account wallet and one receipt per session after retry");
  } finally {
    try { await context?.close(); } finally {
      const removed = await db.auth.admin.deleteUser(id);
      assert.ok(!removed.error,"Could not remove this test's disposable account");
      for (const [table,column] of [["profiles","id"],["game_scores","user_id"],["game_sessions","user_id"]]) {
        const result = await db.from(table).select("*",{head:true,count:"exact"}).eq(column,id);
        assert.ok(!result.error && result.count===0, "Disposable rows were not cleaned up in " + table);
      }
      const auth = await db.auth.admin.getUserById(id);
      assert.ok(auth.error && !auth.data?.user,"The disposable Auth user still exists");
      fs.rmSync(recovery,{force:true});
      console.log("PASS disposable user, profile, scores and sessions removed");
    }
  }
}

async function main() {
  const origin = new URL(process.argv.slice(2).find(arg => !arg.startsWith("--")) || "http://127.0.0.1:3000").origin;
  const { WORD_RUN_BANK } = await import("../../prototypes/word-run/bank-data.mjs");
  const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined});
  try {
    const guest = await openContext(browser,true);
    await play(await guest.newPage(),origin,WORD_RUN_BANK,{level:1,mode:"words",mobile:true});
    await guest.close();
    if (process.argv.includes("--classroom")) {
      const live = await openContext(browser,true);
      await classroom(await live.newPage(),origin);
      await live.close();
    }
    if (process.argv.includes("--disposable")) await accountTest(browser,origin,WORD_RUN_BANK);
  } finally { await browser.close(); }
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode=1; });
module.exports = { buildAnswerBook, chooseLane };
