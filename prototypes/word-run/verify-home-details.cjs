const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const filename = path.resolve(process.argv[2] || "output/word-run/Word-Run.html");

async function verify(browserType, viewport) {
  const { BIOMES, CHARACTERS, CEFR_LABELS, languageSupport, speedForTime } = await import("./engine.mjs");
  const { WORLD_WORDS } = await import("./world-words.mjs");
  const { WORD_RUN_BANK } = await import("./bank-data.mjs");
  const browser = await browserType.launch(browserType === chromium ? {args:["--disable-webgl"]} : {});
  try {
    const page = await browser.newPage({ viewport, reducedMotion:"reduce" });
    const failures = [];
    page.on("pageerror", e => failures.push(e.message));
    await page.route(/^https?:/, route => { failures.push(route.request().url()); return route.abort(); });
    await page.goto(pathToFileURL(filename).href);
    await page.locator("#btn-start").waitFor();
    const guide = page.locator("#level-guide"), open = page.locator("#compare-levels");
    for (let tier = 1; tier <= 7; tier++) {
      const place = BIOMES[(tier - 1) % BIOMES.length];
      await page.locator('[data-level="' + tier + '"]').click();
      assert.ok((await page.locator("#level-summary").innerText()).includes(languageSupport(tier).lettersPerRow + " lettres"));
      await open.click();
      assert.equal(await guide.isVisible(), true);
      assert.equal(await page.locator("#level-examples tr").count(), 7);
      assert.equal(await page.locator("#level-examples [aria-current] th").textContent(), CEFR_LABELS[tier]);
      assert.ok((await page.locator("#level-place").textContent()).includes(place.name));
      const examples = await page.locator("#level-examples tr").evaluateAll(rows => rows.map(r => [
        r.cells[1].querySelector("[lang=en]").textContent, r.cells[2].querySelector("[lang=en]").textContent
      ]));
      for (let i = 1; i <= 7; i++) {
        const row = WORD_RUN_BANK.gates[i].find(r => r[0] === "grammar" && r[6]?.example);
        assert.deepEqual(examples[i-1], [WORLD_WORDS[place.id][i-1][0].word, row[1].replace("___",row[3])]);
      }
      const progression = await page.locator("#level-progression").textContent();
      assert.ok(progression.includes("niveau " + CEFR_LABELS[tier] + " ") && progression.includes("dans tous les mondes"));
      assert.ok(await guide.evaluate(d => d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().top >= 0));
      if (tier % 2) await page.keyboard.press("Escape");
      else await guide.getByRole("button",{name:"Fermer"}).click();
      await guide.waitFor({state:"hidden"});
      await page.locator("#place-next").click();
    }
    const modes = page.locator("details").filter({ has:page.locator("#mode-grid") });
    await modes.locator("summary").click();
    for (const [mode, expected] of [["letters", "3 lettres par rangée"], ["words","Traductions de mémoire"], ["riddles","3 passages au choix"], ["adventure","3 lettres par rangée"]]) {
      await page.locator('[data-mode="' + mode + '"]').click();
      assert.ok((await page.locator("#level-summary").innerText()).includes(expected));
    }
    await modes.locator("summary").click();
    await page.locator("#crew-next").click();
    await page.locator('[data-char="basile"]').click();
    await page.locator("#open-hero-review").click();
    const review = page.locator("#hero-review");
    assert.equal(await page.locator("#review-roster").inputValue(), "basile");
    assert.equal(await page.locator("#review-motion").textContent(), "Animer");
    for (const { id } of CHARACTERS) {
      await page.locator("#review-roster").selectOption(id);
      for (const phase of [0, 8, 16, 24, 31]) {
        await page.locator("#review-phase").fill(String(phase));
        await page.waitForFunction(async ([id, phase]) => {
          const ref = document.getElementById("review-original"), url = window.wordRunMedia["art/heroes/" + id + "-run.webp"];
          if (!ref.complete || !ref.naturalWidth || ref.currentSrc !== url) return false;
          const decoded = window.reviewTestImage ??= {};
          if (!decoded[id]) {
            const img = new Image();
            img.src = window.wordRunMedia["art/heroes/" + id + "-cycle.webp"];
            decoded[id] = img; await img.decode();
          }
          if (!decoded[id].naturalWidth) return false;
          const sample = document.createElement("canvas");
          sample.width=sample.height=256;
          const ctx=sample.getContext("2d",{willReadFrequently:true});
          ctx.drawImage(decoded[id],phase%8*256,Math.floor(phase/8)*256,256,256,0,0,256,256);
          const produced=document.getElementById("review-runner").getContext("2d").getImageData(0,0,256,256).data;
          const expected=ctx.getImageData(0,0,256,256).data;
          // The proof must present the exact in-game pixels next to the original art.
          for(let i=0;i<expected.length;i++) if(Math.abs(expected[i]-produced[i])>1) return false;
          return true;
        }, [id,phase], { timeout: 5000 });
      }
    }
    await page.locator("#review-speed").selectOption("0.33");
    await page.locator("#review-motion").click();
    await page.waitForFunction(() => Number(document.getElementById("review-phase").value) < 30);
    await page.locator("#review-motion").click();
    const paused=await page.locator("#review-phase").inputValue();
    await page.waitForTimeout(140);
    assert.equal(await page.locator("#review-phase").inputValue(), paused);
    await review.getByRole("button",{name:"Fermer"}).click();
    assert.equal(await page.locator('[aria-pressed=true][data-char]').getAttribute("data-char"), "basile");
    const firstScreen = await page.locator("#btn-start").evaluate(button => ({
      bottom: button.getBoundingClientRect().bottom, overflow: document.documentElement.scrollWidth-innerWidth,
    }));
    assert.ok(firstScreen.bottom<=viewport.height+1 && firstScreen.overflow<=1,"Start should fit " + JSON.stringify(firstScreen));
    await page.locator('[data-level="1"]').click();
    await page.addInitScript(() => {
      let seed = 43;
      Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    });
    const openings = new Set();
    for (let start = 0; start < 4; start++) {
      await page.reload();
      await page.locator("#btn-start").click();
      await page.waitForFunction(() => !!window.__WORD_RUN_DEBUG__?.getState()?.challenge?.word);
      openings.add(await page.evaluate(() => window.__WORD_RUN_DEBUG__.getState().challenge.word));
      await page.locator("#btn-pause").click();
      assert.match(await page.locator("#pause-summary").textContent(), /min \d\d s · Vitesse de piste ×/);
    }
    assert.equal(openings.size, 4, "Reloading the game should give a fresh opening even with the same random seed");
    for (const elapsed of [300, 360, 420]) {
      await page.evaluate(seconds => { window.__WORD_RUN_DEBUG__.getState().t = seconds; }, elapsed);
      await page.locator("#btn-resume").click();
      await page.waitForFunction(seconds => window.__WORD_RUN_DEBUG__.getState().t > seconds + 0.05, elapsed);
      await page.locator("#btn-pause").click();
      const frozenTime = await page.evaluate(() => window.__WORD_RUN_DEBUG__.getState().t);
      const pace = (speedForTime(frozenTime) / speedForTime(0)).toLocaleString("fr-FR", { maximumFractionDigits: 2 });
      assert.ok((await page.locator("#pause-summary").textContent()).includes("Vitesse de piste ×" + pace));
      assert.equal(await page.locator("#hud-cefr").textContent(), "A1");
    }
    assert.deepEqual(failures,[]);
    console.log(browserType.name(),viewport.width+"x"+viewport.height,"7 level selections, 4 settings, official art + 5 exact runner poses for all 12 heroes, slow motion, focus and close");
  } finally { await browser.close(); }
}
(async()=>{
  await verify(chromium,{width:1280,height:820});
  await verify(webkit,{width:320,height:568});
})().catch(error=>{console.error(error);process.exitCode=1;});
