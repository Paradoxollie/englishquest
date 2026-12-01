// Guest by default. --disposable checks real account balances and cleans up its own test user.
// Usage: node scripts/tests/inkbound-site-browser.cjs <site URL> [--disposable]
const assert = require("node:assert/strict");
const { randomBytes, randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { createClient } = require("@supabase/supabase-js");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const root = path.resolve(__dirname, "../..");
const url = new URL(process.argv[2] || "http://127.0.0.1:3000");
const gamePath = "/play/inkbound-arena";
const acts = { beginner:5, intermediate:6, advanced:7 };
const buckets = { beginner:"easy", intermediate:"medium", advanced:"hard" };
const displayedNumber = value => Number(value.replace(/[^0-9]/g,""));

function canSpell(word, rack) {
  let available = rack;
  for (const ch of word) {
    if (!available.includes(ch)) return false;
    available = available.replace(ch, "");
  }
  return true;
}

async function openGame(page) {
  const response = await page.goto(new URL(gamePath,url).href);
  assert.equal(response.status(),200);
  const game = page.frameLocator('iframe[title="Inkbound Arena"]');
  await game.locator("#start-run").waitFor();
  return game;
}

async function play(page, vocabulary, mode, { connected = false, win = true, retry = false } = {}) {
  const game = await openGame(page);
  if (!connected) {
    for (const surface of [page.locator("html"), game.locator("html")]) {
      assert.ok(await surface.evaluate(root => root.scrollWidth <= root.clientWidth + 1),"mobile game fits screen");
    }
  }
  await game.locator(`input[value="${mode}"]`).check();
  await game.locator("#start-run").click();
  const used = new Set(), seenActs = new Set();
  let lostReplies = 0;
  if (retry) {
    // Let the normal action commit, then model a lost response at the client.
    // The normal client retries against exactly the same account and session.
    await page.route("**" + gamePath,async route => {
      const request = route.request();
      if (request.method() === "POST" && request.headers()["next-action"] &&
          request.postData()?.includes('"moves"') && lostReplies < 2) {
        const result = await route.fetch();
        assert.equal(result.status(),200);
        lostReplies++;
        await route.abort("connectionreset");
      } else {
        await route.continue();
      }
    });
  }
  for (let turn = 0; turn < 140; turn++) {
    if (await game.locator("#review").isVisible()) {
      const allCount = await game.locator("#review-all-count").innerText();
      assert.match(allCount, /\(\d+ mots traduits\)/);
      const next = game.locator("#continue");
      const done = /résultat/.test(await next.innerText());
      await next.click();
      if (done) break;
      continue;
    }
    await game.locator("#battle-controls").waitFor();
    const rack = (await game.locator("#tiles button").evaluateAll(nodes=>nodes.map(n=>n.dataset.letter))).join("");
    assert.equal(rack.length,8);
    const chapter = await game.locator("#chapter").innerText();
    const match = chapter.match(/Act (\d+) \/ (\d+)/);
    assert.ok(match, chapter);
    assert.equal(Number(match[2]),acts[mode]);
    seenActs.add(Number(match[1]));
    if (win || !used.size) {
      const word = vocabulary.find(w=>!used.has(w) && canSpell(w,rack));
      assert.ok(word,"the rack must contain a fresh classroom word");
      used.add(word);
      for (const ch of word) {
        await game.locator(`#tiles [data-letter="${ch}"]:enabled`).first().click();
      }
      await game.locator("#attack").click();
    } else {
      await game.locator("#draw").click();
    }
  }
  await game.locator("#ending").waitFor();
  const finished = /Parcours terminé/.test(await game.locator("#end-progress").innerText());
  assert.equal(finished,win);
  if (win) assert.equal(seenActs.size,acts[mode]);
  if (retry) {
    await game.locator('#wallet[data-state="error"]').waitFor({timeout:45000});
    await game.locator("#retry-save").click();
  }
  await game.locator(`#wallet[data-state="${connected ? "saved" : "guest"}"]`).waitFor({timeout:45000});
  const read = async id=>displayedNumber(await game.locator("#"+id).innerText());
  const reward = {score:await read("end-score"),xp:await read("end-xp"),gold:await read("end-gold")};
  assert.ok(reward.score > 0);
  const ranking = game.locator("#ranking-link");
  if (connected) {
    assert.ok(await ranking.isVisible());
    assert.equal(await ranking.getAttribute("href"),"/leaderboard?game=inkbound-arena&difficulty="+buckets[mode]);
    const record = await game.locator("#record").innerText();
    assert.match(record,/Meilleur score/);
    assert.match(record,new RegExp("/ " + acts[mode] + " boss"));
    assert.equal(record.includes("Victoire la plus rapide"),win);
  } else {
    assert.deepEqual([reward.xp,reward.gold],[0,0]);
    assert.equal(await ranking.isVisible(),false);
    assert.equal(await game.locator("#record").innerText(),"");
  }
  if (retry) {
    assert.equal(lostReplies,2,"both the first acknowledgment and the automatic retry were lost");
    await page.unroute("**" + gamePath);
  }
  console.log("PASS",connected?"account":"guest",mode,win?"win":"partial",used.size,"words",reward);
  return reward;
}

async function openPage(browser, viewport) {
  const context = await browser.newContext({viewport,reducedMotion:"reduce"});
  for (const endpoint of ["parties-invitees","track-visit"]) {
    await context.route("**/api/"+endpoint,route=>route.fulfill({status:200,json:{ok:true}}));
  }
  return context.newPage();
}

async function inspectRank(page, rewards) {
  const ranking = page.frameLocator('iframe[title="Inkbound Arena"]').locator("#ranking-link");
  await ranking.click();
  const panel = page.locator(".eq-board-panel");
  await panel.getByRole("heading",{name:"Inkbound Arena"}).waitFor();
  assert.equal(await panel.getByRole("tab",{name:"Advanced"}).getAttribute("aria-selected"),"true");
  for (const mode of Object.keys(acts)) {
    await panel.getByRole("tab",{name:mode,exact:false}).click();
    const record = panel.locator(".eq-game-board-me .eq-num");
    if (rewards[mode]) {
      assert.equal(displayedNumber(await record.innerText()),rewards[mode].score);
      assert.match(await panel.locator(".eq-game-board-me").innerText(),/place sur/);
    } else {
      assert.equal(await record.count(),0);
    }
  }
}

async function accountTest(browser,vocabulary) {
  process.loadEnvFile(path.join(root,".env.local"));
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const nonce = randomUUID().replaceAll("-","");
  const email = "arena-qa-" + nonce + "@example.invalid";
  const password = randomBytes(24).toString("base64url") + "!Q7";
  const created = await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{username:"arena_"+nonce.slice(0,12)}});
  assert.equal(created.error,null,"could not create the disposable test account");
  const id = created.data.user.id;
  const recoveryDir = path.join(root,"output","inkbound-site-qa");
  const recovery = path.join(recoveryDir,id+".json");
  const scores = () => admin.from("game_scores").select("score,difficulty").eq("user_id",id);
  const balance = async () => {
    const result = await admin.from("profiles").select("xp,gold").eq("id",id).single();
    assert.equal(result.error,null);
    return result.data;
  };
  try {
    fs.mkdirSync(recoveryDir,{recursive:true});
    fs.writeFileSync(recovery, JSON.stringify({createdBy:"inkbound-site-browser",userId:id}));
    const page = await openPage(browser,{width:1200,height:840});
    await page.goto(new URL("/auth/login",url).href);
    await page.locator("#login-identifier").fill(email);
    await page.locator("#login-password").fill(password);
    await Promise.all([page.waitForURL(u=>!u.pathname.startsWith("/auth/")),
      page.getByRole("button",{name:"Se connecter",exact:true}).click()]);
    const before = await balance();
    const beginner = await play(page,vocabulary,"beginner",{connected:true,retry:true});
    assert.deepEqual([beginner.xp,beginner.gold],[15,1]);
    const advanced = await play(page,vocabulary,"advanced",{connected:true,win:false});
    const persisted = await scores();
    assert.equal(persisted.error,null);
    assert.deepEqual(persisted.data.sort((a,b)=>a.difficulty.localeCompare(b.difficulty)),[
      {difficulty:"easy",score:beginner.score},{difficulty:"hard",score:advanced.score}
    ]);
    const after = await balance();
    assert.deepEqual(after,{xp:before.xp+beginner.xp+advanced.xp,gold:before.gold+beginner.gold+advanced.gold});
    await inspectRank(page,{beginner,advanced});
    console.log("PASS distinct standings, personal rank, two receipts and exact account balance after retry");
  } finally {
    const deleted = await admin.auth.admin.deleteUser(id);
    assert.equal(deleted.error,null,"dispose only the newly created test account");
    const rows = await scores();
    assert.equal(rows.error,null); assert.deepEqual(rows.data,[]);
    const profile = await admin.from("profiles").select("id",{count:"exact",head:true}).eq("id",id);
    assert.equal(profile.error,null); assert.equal(profile.count,0);
    const sessions = await admin.from("game_sessions").select("id",{count:"exact",head:true}).eq("user_id",id);
    assert.equal(sessions.error,null); assert.equal(sessions.count,0);
    const account = await admin.auth.admin.getUserById(id);
    assert.ok(account.error && !account.data.user);
    fs.rmSync(recovery,{force:true});
    console.log("PASS disposable account, profile, sessions and scores removed");
  }
}

(async()=>{
  const { VOCAB } = await import("../../public/inkbound-arena/vocab.mjs");
  const { isWord } = await import("../../public/inkbound-arena/lexicon.mjs");
  const { tileValue } = await import("../../public/inkbound-arena/battle.mjs");
  const power = w=>[...w].reduce((n,ch)=>n+tileValue(ch),2)+2*Math.max(0,w.length-4);
  const vocabulary = Object.keys(VOCAB).filter(isWord).sort((a,b)=>b.length-a.length || power(b)-power(a));
  const browser = await chromium.launch({ executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
  try {
    const guest = await openPage(browser,{width:390,height:844});
    await guest.goto(new URL("/play",url).href);
    assert.ok(await guest.locator(`a[href="${gamePath}"]`).count(),"discoverable from game catalogue");
    await play(guest,vocabulary,"beginner");
    assert.equal(await guest.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,"mobile width");
    await guest.context().close();
    if (process.argv.includes("--disposable")) await accountTest(browser,vocabulary);
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error.message);process.exitCode=1;});
