// Run against a local build to check the published learner entry points without writing to a pupil account.
const assert = require("node:assert/strict");
const bank = require("../../lib/placement/questions.json");
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const target = (path) => new URL(path, base).href;

async function main() {
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
  const engine = require(process.env.PLAYWRIGHT_MODULE || process.env.AUDIT_PLAYWRIGHT_PACKAGE || "playwright").chromium;
  const browser = await engine.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  try {
    await page.goto(target("/tous-les-cours"));
    const filters = page.getByRole("group", { name: "Filtrer par niveau" });
    for (const [level, first] of [["B2",51],["B2+",61]]) {
      await filters.getByRole("button", { name: level, exact: true }).click();
      const lessons = page.locator("section[aria-labelledby^='palier-'] a[href^='/cours/']");
      assert.equal(await lessons.count(),10);
      assert.equal(await lessons.first().getAttribute("href"),`/cours/${first}`);
    }
    await filters.getByRole("button", { name: "Tous les niveaux" }).click();
    assert.equal(await page.locator("section[aria-labelledby^='palier-'] a[href^='/cours/']").count(),70);
    assert.equal(await page.locator("a[href^='/cours/'] [data-course-art]").count(), 70);
    await page.getByRole("button", { name: "Raconter un souvenir" }).click();
    const guide = page.getByRole("region", { name: "Choisir le cours selon mon objectif" });
    await guide.waitFor();
    assert.equal(await guide.getByRole("link").count(),5);
    await guide.getByRole("link", { name: /Planter le décor/ }).click();
    await page.locator("#lecon").waitFor();
    assert.match(page.url(), /\/cours\/12$/);
    await page.locator("#ecoute").getByRole("button", { name: "Lire sans son" }).click();
    let silent = true;
    const silentRequests = [];
    page.on("request", request => {
      if (silent && /\/audio\/.*\.mp3(?:\?|$)/.test(new URL(request.url()).pathname)) silentRequests.push(request.url());
    });
    const recordings = new Set();
    for (let n = 1; n <= 70; n++) {
      const loaded = await page.goto(target(`/cours/${n}`), { waitUntil: "domcontentloaded" });
      assert.equal(loaded.status(),200);
      const listening = page.locator("#ecoute");
      await listening.getByRole("button", {name: "Lire sans son", pressed: true}).waitFor();
      assert.equal(await listening.locator("audio").count(), 0);
      assert.ok(await listening.locator('[aria-label="Texte de l’activité"] [lang="en"]').first().isVisible());
      assert.equal(await page.locator(`[data-course-art="${n}"]`).count(), 1);
      const lesson = page.locator(".eq-lesson-section");
      assert.ok(await lesson.count() >= 4, `lesson ${n}`);
      await page.getByRole("button", { name:"Comparer avec deux modèles" }).click();
      assert.equal(await page.locator("#modele-entrainement p[lang=en]").count(),2);
      assert.ok(await page.locator("#entrainement textarea").isVisible());
      assert.equal(await page.getByTestId("quiz").count(),1);
      assert.ok(await page.locator("#ecoute details").count() > 0, `course ${n} has an accessible transcript`);
      await listening.getByText("Comparer ma réponse", {exact: true}).click();
      assert.ok(await listening.locator("details[open] p").isVisible());
      silent = false;
      await listening.getByRole("button", { name: "Écouter", exact: true }).click();
      const clips = await page.locator("#ecoute audio").evaluateAll(nodes => nodes.map(node => node.src));
      assert.ok(clips.length > 0);
      for (const clip of clips) {
        assert.ok(!recordings.has(clip), `Course ${n} reused ${clip}`);
        const valid = await page.evaluate(async url => {
          const response = await fetch(url);
          const bytes = new Uint8Array(await response.arrayBuffer());
          return response.ok && bytes.length > 1000 && ((bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51) || (bytes[0] === 255 && (bytes[1] & 224) === 224));
        }, clip);
        assert.ok(valid, clip);
        recordings.add(clip);
      }
      await listening.getByRole("button", { name: "Lire sans son" }).click();
      silent = true;
      const dossier = page.locator("#section-le-journal-du-lycee");
      assert.equal(await dossier.count(), 1);
      assert.ok((await dossier.locator("p[lang=en]").innerText()).split(/\s+/).length >= (n > 50 ? 60 : 20));
      await dossier.locator("summary").click();
      assert.ok(await dossier.locator("details p").isVisible());
      const nav = page.getByRole("navigation", { name:"Cours voisins" });
      if ([40,44,43,50,60,70].includes(n)) {
        const next = new Map([[40,44],[44,41],[43,45],[50,51],[60,61]]).get(n);
        if (next) assert.equal(await nav.locator(`[href='/cours/${next}']`).count(),1);
        else assert.equal(await nav.locator("[href='/cours/71']").count(),0);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), `no horizontal overflow in course ${n}`);
    }
    assert.equal(recordings.size, 73);
    assert.deepEqual(silentRequests, []);
    silent = false;
    await page.locator("#ecoute").getByRole("button", {name:"Écouter",exact:true}).click();
    console.log("PASS All 70 illustrated courses, 70 readings, both modes, zero MP3 requests in silent mode and 73 distinct recordings");
    await page.goto(target("/cours/11"));
    const audio = page.locator("#ecoute audio").first();
    try {
      await audio.evaluate(element => element.play());
      await page.waitForFunction(() => document.querySelector("#ecoute audio").currentTime > 0.02);
      await audio.evaluate(element => element.pause());
      console.log("PASS Recorded pronunciation plays through the native audio control");
    } catch (error) {
      if (process.env.EQ_QA_ENGINE !== "webkit" || !process.env.EQ_QA_PIPE || !String(error).includes("NotSupportedError")) throw error;
      // The Windows WebKit media process cannot request the isolated server's named pipe.
      // Check the actual recording and the lesson's accessible transcript through the page.
      const recording = await audio.evaluate(async element => {
        const response = await fetch(element.src);
        const bytes = new Uint8Array(await response.arrayBuffer());
        return { status: response.status, type: response.headers.get("content-type"), size: bytes.length,
          mp3: (bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51) || (bytes[0] === 255 && (bytes[1] & 224) === 224) };
      });
      assert.equal(recording.status, 200);
      assert.match(recording.type, /audio\/mpeg/);
      assert.ok(recording.mp3 && recording.size > 1000);
      await page.locator("#ecoute details").first().locator("summary").click();
      assert.match(await page.locator("#ecoute details").first().innerText(), /helped/i);
      console.log("PASS WebKit reads the MP3 and its transcript; native playback unverified in the named-pipe fixture");
    }
    await page.goto(target("/cours/61"));
    const quiz = page.locator('[data-testid="quiz"][aria-busy="false"]');
    await quiz.waitFor();
    // All formats receive deliberate incorrect answers. Capture the precise review passage.
    for (let i=0;i<5;i++) {
      await quiz.getByText(`Question ${i + 1} sur 10`, { exact: true }).waitFor();
      const gap = quiz.getByRole("textbox");
      const tiles = quiz.getByRole("group", { name:"Mots à placer" });
      if (await gap.isVisible()) {
        await gap.fill("unrelated");
        await quiz.getByRole("button", { name:"Valider" }).click();
      } else if (await tiles.isVisible()) {
        while (await tiles.locator("button:not(:disabled)").count()) await tiles.locator("button:not(:disabled)").first().click();
        await quiz.getByRole("button", { name:"Valider" }).click();
      } else {
        const title=(await quiz.locator(".eq-quiz-question").innerText()).trim();
        const extra=require("../../lib/courses/exercises/course61.json").items;
        const item=[...bank.filter(x => x.course===61), ...extra].find(x => x.question===title);
        assert.ok(item,title);
        const wrong=item.options[(item.correctAnswer+1)%item.options.length];
        await quiz.locator(".eq-quiz-option").filter({has:page.getByText(wrong,{exact:true})}).click();
      }
      const review=quiz.locator("a[href^='#section-']");
      if (await review.count()) {
        const anchor=await review.getAttribute("href");
        assert.equal(await page.locator(anchor).count(),1);
        await review.click();
        await page.goto(target("/tous-les-cours/parcours"));
        const list=page.getByRole("region",{name:"Mes notions à revoir"});
        await list.locator(`a[href='/cours/61${anchor}']`).waitFor();
        await list.getByRole("button",{name:"J’ai refait un exemple"}).click();
        assert.match(await list.innerText(),/Prochain rappel/);
        break;
      }
      await quiz.getByRole("button",{name:"Question suivante"}).click();
    }
    await page.getByRole("navigation",{name:"Aller à un chapitre"}).getByRole("link",{name:/B2\+ /}).click();
    assert.match(page.url(),/#chapitre-7$/);
    assert.equal(await page.locator(".eq-map button [data-course-art]").count(), 70);
    assert.equal(await page.locator(".eq-map-track > img").count(), 7);
    assert.equal(new Set(await page.locator(".eq-map-track > img").evaluateAll(images => images.map(img => img.src))).size, 7);
    await page.getByRole("button", { name: /^Mission 68,/ }).click();
    const panel = page.getByRole("region", { name: "Détail de la mission 68" });
    assert.equal(await panel.getByRole("link", { name: "Lire en révision libre" }).getAttribute("href"), "/cours/68");
    await page.waitForFunction(() => document.activeElement?.id === "detail-mission-68");
    await panel.getByRole("button", { name: "Revenir aux missions" }).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "bouton-mission-68");
    await page.setViewportSize({width:1280,height:800});
    await page.goto(target("/cours/70"));
    assert.ok(await page.locator("#ecoute details").first().isVisible());
    assert.ok(await page.getByRole("heading",{name:"Le journal du lycée"}).isVisible());
    const articleLink = page.getByRole("navigation", { name: "Plan du cours" }).getByRole("link", { name: "Le journal du lycée" });
    await articleLink.click();
    await page.waitForFunction(() => document.querySelector("#section-le-journal-du-lycee").getBoundingClientRect().top >= document.querySelector(".eq-mission-bar").getBoundingClientRect().bottom
      && document.querySelector(".eq-toc [aria-current=true]")?.textContent === "Le journal du lycée");
    await page.goto(target("/test-de-niveau"));
    await page.getByTestId("placement-start").click();
    for (let chapter = 1; chapter < 7; chapter++) {
      for (let i = 0; i < 6; i++) {
        await page.getByText(`Question ${i + 1} / 6`, { exact: true }).waitFor();
        const prompt = (await page.locator(".eq-game-prompt-sub").innerText()).trim();
        const options = await page.getByRole("radio").locator("span").allTextContents();
        const item = bank.find(q => Math.ceil(q.course / 10) === chapter && q.question === prompt
          && q.options.every(option => options.includes(option)));
        assert.ok(item, prompt);
        await page.getByRole("radio").nth(options.indexOf(item.options[item.correctAnswer])).click();
        await page.getByRole("radio", { checked: true }).waitFor();
        await page.getByTestId("placement-confirm").click();
      }
      await page.getByRole("heading", { name: "Ce que tu as su reconnaître" }).waitFor();
      if (chapter < 6) await page.getByTestId("placement-next").click();
    }
    await page.getByTestId("placement-done").getByRole("link", { name: "Ouvrir le cours 61" }).waitFor();
    await page.getByRole("link", { name: "Voir ma carte" }).click();
    assert.match(await page.locator(".eq-quest-progress").innerText(), /60 au test de niveau/);
    await page.goto(target("/cours/70"));
    const solo = page.locator('[data-testid="quiz"][aria-busy="false"]');
    await solo.waitFor();
    await page.locator("#ecoute").getByRole("button", {name:"Lire sans son"}).click();
    await page.reload();
    await page.locator("#ecoute").getByRole("button", {name:"Lire sans son",pressed:true}).waitFor();
    assert.equal(await page.locator("#ecoute audio").count(),0);
    const pool = [...bank.filter(q => q.course === 70), ...require("../../lib/courses/exercises/course70.json").items];
    for (let i = 0; i < 10; i++) {
      await solo.getByText(`Question ${i + 1} sur 10`, { exact: true }).waitFor();
      const gap = solo.getByRole("textbox");
      const tiles = solo.getByRole("group", { name: "Mots à placer" });
      if (await gap.isVisible()) {
        const id = (await gap.getAttribute("id")).replace("quiz-gap-", "");
        await gap.fill(pool.find(q => q.id === id).answers[0]);
        await solo.getByRole("button", { name: "Valider" }).click();
      } else if (await tiles.isVisible()) {
        const translation = await solo.locator(".eq-quiz-question").innerText();
        const item = pool.find(q => q.translation && translation.includes(q.translation));
        for (const word of item.answers[0].replace(/[.?!]+$/, "").split(/\s+/)) {
          const buttons = tiles.locator("button:not(:disabled)");
          const labels = await buttons.allTextContents();
          const index = labels.findIndex(x => x.trim().toLowerCase() === word.toLowerCase());
          assert.ok(index >= 0, word); await buttons.nth(index).click();
        }
        await solo.getByRole("button", { name: "Valider" }).click();
      } else {
        const prompt = await solo.locator(".eq-quiz-question").innerText();
        const item = pool.find(q => q.question === prompt);
        await solo.locator(".eq-quiz-option").filter({has:page.getByText(item.options[item.correctAnswer],{exact:true})}).click();
      }
      await solo.locator(".eq-quiz-verdict.is-right").waitFor();
      await solo.getByRole("button", { name: i === 9 ? "Voir le résultat" : "Question suivante" }).click();
    }
    await page.getByTestId("quiz-result").getByRole("status").filter({ hasText: "Ta réussite est gardée sur cet appareil." }).waitFor();
    assert.ok((await context.cookies()).some(cookie => cookie.name === "eq-mission-70-10"));
    assert.deepEqual(failures,[]);
    console.log("PASS All six placement stages, B2+ entry at 61 and a signed 10/10 guest result for course 70 with sound off");
    console.log("PASS Desktop capstone, textual feedback, review links and delayed reminder");
  } finally { await context.close(); await browser.close(); }
}
module.exports={main};
if(require.main===module) main().catch(error=>{ console.error(error); process.exitCode=1; });
