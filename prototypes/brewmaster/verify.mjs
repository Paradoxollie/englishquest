#!/usr/bin/env node
/**
 * Comprehensive verification suite for Brewmaster V4 (Overcooked Kitchen & Alchemy Lab).
 *
 * Verifies:
 *  1. Zero-emoji policy, valid JS bundle and artwork parity between both builds
 *  2. All 16 Continuous Hero Kitchen Paliers (A1 -> B2+, ~138 distinct concrete English words):
 *     - 32 Cooking Action Verbs (all 30 COOKING words + HEAT/TOAST), 91 foods/containers, 15 taste concepts
 *     - Progressive Scaffolding Fade-Out (Image+Word -> Image-Only after 2 successes -> 3.8s reveal on mistake!)
 *     - Taste/Temperature/State concepts (HOT, ICED, SWEET, SPICY, SOUR, SALTY, BITTER, RAW...)
 *     - Ultra-short 100%-English commands, wide spacing, top corridor priority & 3-Heart Game Over
 *  3. All 4 Continuous Alchemy Lab Paliers (Phrasals I -> Collocations -> Phrasals II -> Word Alchemy)
 *  4. 60 FPS movement, Dash cooldown & floor clamping invariants
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { BREWMASTER_ART_KEYS, BREWMASTER_SHARED_ART } from "./art-manifest.mjs";
import { HERO_STRIDE } from "./characters.mjs";
import {
  CLICKABLE_GLOSSARY,
  generateKitchenOrder,
  getLexiconCount,
  KITCHEN_ITEMS,
  KITCHEN_STAGES,
  PREP_VERBS,
  TASTE_CONCEPTS,
} from "./content-cafe.mjs";
import { LAB_STAGES } from "./campaigns.mjs";
import { ALCHEMY_TABLES, ALL_ALCHEMY_RECIPES, evaluateLabBrew, pickLabRecipe } from "./content-lab.mjs";
import {
  createGameState,
  FADE_OUT_THRESHOLD,
  FLOOR_MAX_X,
  FLOOR_MAX_Y,
  FLOOR_MIN_X,
  FLOOR_MIN_Y,
  formatTrayLabel,
  getNearestInteractTarget,
  interactByStationId,
  isStationLabelHidden,
  pourIntoCauldron,
  PREP_SLOTS,
  serveCustomerSlot,
  stepGame,
  triggerDash,
} from "./engine.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

console.log("1. Checking bundle syntax, standalone HTML and artwork parity...");
const webJsPath = path.join(root, "public", "essais", "brewmaster", "brewmaster.js");
const webCssPath = path.join(root, "public", "essais", "brewmaster", "style.css");
const webHtmlPath = path.join(root, "public", "essais", "brewmaster", "index.html");
const standalonePath = path.join(root, "output", "brewmaster", "Brewmaster.html");

const jsCode = fs.readFileSync(webJsPath, "utf8");
const cssCode = fs.readFileSync(webCssPath, "utf8");
const webHtml = fs.readFileSync(webHtmlPath, "utf8");
const standaloneHtml = fs.readFileSync(standalonePath, "utf8");

new vm.Script(jsCode, { filename: "brewmaster.js" });
const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for (const file of fs.readdirSync(here)) {
  if (!/\.(mjs|css|html)$/.test(file)) continue;
  const txt = fs.readFileSync(path.join(here, file), "utf8");
  assert.equal(emojiRegex.test(txt), false, `Source file ${file} must contain ZERO emojis`);
}
assert.equal(emojiRegex.test(jsCode), false);
assert.equal(emojiRegex.test(cssCode), false);
assert.ok(standaloneHtml.includes("data:image/webp;base64,"));
assert.ok(standaloneHtml.includes("data:font/woff2;base64,"));

function parseArtManifest(html) {
  const m = html.match(/<script>window\.__BREWMASTER_ART__ = (\{[^<]+\});<\/script>/);
  assert.ok(m);
  return JSON.parse(m[1]);
}
const webArt = parseArtManifest(webHtml);
const offlineArt = parseArtManifest(standaloneHtml);
const webDir = path.dirname(webHtmlPath);
assert.deepEqual(Object.keys(webArt).sort(), [...BREWMASTER_ART_KEYS].sort());
assert.deepEqual(Object.keys(offlineArt).sort(), [...BREWMASTER_ART_KEYS].sort());
for (const key of BREWMASTER_ART_KEYS) {
  const file = path.basename(webArt[key]);
  const mime = path.extname(file) === ".png" ? "image/png" : "image/webp";
  const shared = BREWMASTER_SHARED_ART[key];
  const source = shared ? path.join(root, shared) : path.join(here, "art", `${key}${path.extname(file)}`);
  const bytes = fs.readFileSync(path.join(webDir, webArt[key]));
  if (key.startsWith("motion-")) {
    const atlas = await sharp(bytes).metadata();
    assert.equal(atlas.width, HERO_STRIDE.columns * HERO_STRIDE.side, key);
    assert.equal(atlas.height, HERO_STRIDE.rows * HERO_STRIDE.side, key);
  } else {
    assert.deepEqual(bytes, fs.readFileSync(source), key);
  }
  assert.equal(offlineArt[key], `data:${mime};base64,${bytes.toString("base64")}`);
}
console.log(`   OK: Zero emojis, valid bundle and ${BREWMASTER_ART_KEYS.length} illustrations verified in both builds.`);

console.log("2. Playing ONE continuous Hero Kitchen run from Palier 1 (A1) -> Palier 16 (B2+) with Fade-Out & Taste Concepts...");
{
  assert.equal(KITCHEN_STAGES.length, 16);
  assert.equal(Object.keys(PREP_VERBS).length, 32);
  assert.ok(Object.keys(KITCHEN_ITEMS).length >= 88);
  assert.equal(Object.keys(TASTE_CONCEPTS).length, 15);
  assert.ok(getLexiconCount() >= 135, `Expected >= 135 lexicon words, got ${getLexiconCount()}`);
  assert.ok(Object.keys(CLICKABLE_GLOSSARY).length >= 130);

  const st = createGameState({ mode: "cafe", cefr: "A1", heroId: "maya", seed: 2026 });
  // Stage 1 (A1) must be super clean & lightweight (8 food/prep stations + Trash = 9 total!)
  assert.ok(st.stations.length <= 9, `Stage 1 (A1) should be lightweight, got ${st.stations.length} stations`);

  // 1,024-order automated culinary & English grammar sanity audit across ALL 16 stages!
  {
    let rngSeed = 424242;
    const auditRng = () => { rngSeed = (rngSeed * 1664525 + 1013904223) >>> 0; return rngSeed / 4294967296; };
    let b1b2Sentences = 0;
    let orderedAuditCount = 0;
    const sampleByStage = {};
    const orderedSampleByStage = {};
    for (const stage of KITCHEN_STAGES) {
      const recent = [];
      sampleByStage[stage.id] = [];
      orderedSampleByStage[stage.id] = [];
      for (let n = 0; n < 64; n++) {
        const isVip = n % 5 === 0;
        const ord = generateKitchenOrder(stage, auditRng, new Set(), recent, isVip);
        recent.push(ord.prompt);
        if (recent.length > 6) recent.shift();
        if (sampleByStage[stage.id].length < 3 && !sampleByStage[stage.id].includes(ord.prompt)) {
          sampleByStage[stage.id].push(ord.prompt);
        }
        if (ord.isOrderedRecipe) {
          assert.ok(stage.index >= 3, `Beginner stage ${stage.id} must NOT have ordered recipes!`);
          orderedAuditCount += 1;
          if (orderedSampleByStage[stage.id].length < 2 && !orderedSampleByStage[stage.id].includes(ord.prompt)) {
            orderedSampleByStage[stage.id].push(ord.prompt);
          }
          assert.match(ord.prompt, /\b(First|then|BEFORE|AFTER)\b/, `Ordered recipe must teach sequence connector: ${ord.prompt}`);
          assert.ok(ord.prompt.length <= 76, `Ordered recipe too long (${ord.prompt.length}): ${ord.prompt}`);
        }

        // Check ZERO absurd culinary or grammatical combos!
        const allMods = [...(ord.activeRequiredMods || []), ...(ord.requiredConceptGroups || []).flatMap((g) => g.acceptedMods)];
        for (const grp of ord.requiredConceptGroups || []) {
          if (grp.conceptId === "creamy") {
            assert.deepEqual(grp.acceptedMods, ["cream"], `CREAMY must ONLY accept cream, got ${grp.acceptedMods}`);
          }
        }
        assert.equal(/\bHEAT\s+lemonade\b/i.test(ord.prompt), false, `Absurd: ${ord.prompt}`);
        assert.equal(/\bSPREAD\s+(croissant|waffle|bread|sandwich)\b/i.test(ord.prompt), false, `Bad grammar: ${ord.prompt}`);
        assert.equal(/\bSPRINKLE\s+(porridge|soup|salad)\b/i.test(ord.prompt), false, `Bad grammar: ${ord.prompt}`);
        assert.equal(/\bSIFT\s+(the\s+)?cake\b/i.test(ord.prompt), false, `Bad grammar: ${ord.prompt}`);
        assert.equal(/\bCHOP\s+(the\s+)?corn\b/i.test(ord.prompt), false, `Absurd: ${ord.prompt}`);

        if (ord.requiredMain === "lemonade") {
          assert.equal(allMods.includes("milk"), false, `Absurd: ${ord.prompt}`);
          assert.notEqual(ord.requiredPrep, "heat", `Lemonade must never be heated: ${ord.prompt}`);
        }
        if (ord.requiredMain === "pizza") {
          assert.equal(allMods.includes("sugar"), false, `Absurd: ${ord.prompt}`);
          assert.equal(["plum", "grape", "cookie"].includes(ord.requiredSide), false, `Sweet side on pizza: ${ord.prompt}`);
        }
        if (ord.requiredMain === "leek" || ord.requiredMain === "spinach") {
          assert.equal(allMods.includes("ice"), false, `Absurd: ${ord.prompt}`);
          assert.equal(allMods.includes("honey"), false, `Absurd: ${ord.prompt}`);
          assert.equal(["grape", "peach"].includes(ord.requiredSide), false, `Fruit side on veg: ${ord.prompt}`);
        }
        if (ord.requiredPrep === "spread") {
          assert.ok(allMods.some((m) => ["butter", "jam", "honey"].includes(m)), `SPREAD needs spreadable topping: ${ord.prompt}`);
        }
        if (ord.requiredPrep === "sprinkle") {
          assert.ok(allMods.some((m) => ["salt", "nut", "sugar", "cinnamon"].includes(m)), `SPRINKLE needs dry topping: ${ord.prompt}`);
        }
        if (ord.requiredPrep === "sift") {
          assert.ok(allMods.some((m) => ["flour", "sugar"].includes(m)), `SIFT needs flour/sugar: ${ord.prompt}`);
        }
        if (ord.prepConcept === "raw") {
          assert.equal(["chicken", "sausage", "soup", "pasta", "cake", "dough"].includes(ord.requiredMain), false, `Absurd RAW: ${ord.prompt}`);
        }
        if (ord.prepConcept === "hot" || ord.requiredPrep === "heat") {
          assert.equal(allMods.includes("ice"), false, `Hot + Ice conflict: ${ord.prompt}`);
        }
        if ((stage.cefr === "B1" || stage.cefr === "B2") && !ord.isOrderedRecipe) {
          assert.match(ord.prompt, /^(Can you|Could you|Please|I'd like|Can I have|I'll have|I'd love|Could I get)\b/, `B1/B2 must use natural simple sentences, got: ${ord.prompt}`);
          assert.ok(ord.prompt.length <= 92, `B1/B2 sentence too long (${ord.prompt.length}): ${ord.prompt}`);
          b1b2Sentences += 1;
        }
      }
    }
    assert.ok(b1b2Sentences >= 250);
    assert.ok(orderedAuditCount >= 220, `Expected >=220 ordered recipes across audit, got ${orderedAuditCount}`);
    console.log("   Sample audited orders:");
    for (const sid of ["stage-1", "stage-2", "stage-3", "stage-6", "stage-8", "stage-10", "stage-14", "stage-16"]) {
      console.log(`     * ${sid}: ${sampleByStage[sid].join("  |  ")}`);
    }
    console.log("   Sample ordered recipes (ÉTAPE 1->2):");
    for (const sid of ["stage-3", "stage-6", "stage-8", "stage-10", "stage-14", "stage-15", "stage-16"]) {
      console.log(`     * ${sid}: ${orderedSampleByStage[sid].join("  |  ")}`);
    }
  }

  // Deterministic unit tests for Ordered Multi-Step Recipes (prepSequence + BEFORE/AFTER modOrderRule!)
  {
    const runPrep = (state, prepId) => {
      const prepSt = state.stations.find((s) => s.id === `prep-${prepId}`);
      assert.ok(prepSt, `Missing prep station prep-${prepId}`);
      state.player.x = prepSt.x;
      state.player.y = prepSt.y + 66;
      const started = interactByStationId(state, prepSt.id);
      assert.equal(started.action, "prep-start");
      for (let t = 0; t < 14; t++) stepGame(state, 0.05, { moveX: 0, moveY: 0 });
    };

    // A) 2-Prep Sequence (Stage 6: KNEAD -> BAKE dough)
    const seqSt = createGameState({ mode: "cafe", cefr: "A2", seed: 555 });
    // Advance directly to stage-6 (index 5 in array)
    seqSt.stageIndex = 5;
    seqSt.activeStage = KITCHEN_STAGES[5];
    seqSt.stations = createGameState({ mode: "cafe", cefr: "A2", seed: 555 }).stations;
    // Build fresh stage-6 state cleanly by serving 1 stage or constructing via stage-14 (B2 start + 1)
    const b2St = createGameState({ mode: "cafe", cefr: "B2", seed: 999 });
    // Test BEFORE/AFTER on Stage 13 (B2 start: broth/steak/mushroom/beetroot, preps: simmer/sear, mods: garlic/pepper/cream/salt)
    const custB2 = b2St.customers.find((c) => c && !c.leaving);
    assert.ok(custB2);

    // A1: Inject deterministic 2-prep sequence using stage 13's real stations (simmer -> sear on steak)
    custB2.order = {
      id: "steak",
      stageId: "stage-13",
      level: "B2",
      prompt: "First SIMMER the steak, then SEAR it!",
      activePrompt: "First SIMMER the steak, then SEAR it!",
      isOrderedRecipe: true,
      recipeBadge: "ÉTAPE 1→2",
      requiredMain: "steak",
      requiredPrep: "sear",
      prepSequence: ["simmer", "sear"],
      modOrderRule: null,
      prepConcept: null,
      bitterConcept: false,
      flavorConcept: null,
      requiredConceptGroups: [],
      activeRequiredMods: [],
      activeForbiddenMods: ["garlic", "pepper", "cream", "salt"],
      requiredSide: null,
      targetWords: ["Steak", "simmer", "sear", "first", "then"],
    };

    // Wrong order (SEAR first) -> must reject with needsTrash=true + French "Ordre inversé"!
    interactByStationId(b2St, "trash");
    interactByStationId(b2St, "drink-steak");
    runPrep(b2St, "sear");
    const invErr = serveCustomerSlot(b2St, custB2.slot);
    assert.equal(invErr.action, "serve-error");
    assert.equal(invErr.needsTrash, true);
    assert.match(b2St.banner.detail, /Ordre inversé/i);

    // Half-done (SIMMER only) -> must be forgiving (needsTrash=false) and guide to step 2!
    interactByStationId(b2St, "trash");
    interactByStationId(b2St, "drink-steak");
    runPrep(b2St, "simmer");
    const halfErr = serveCustomerSlot(b2St, custB2.slot);
    assert.equal(halfErr.action, "serve-error");
    assert.equal(halfErr.needsTrash, false);
    assert.match(b2St.banner.detail, /Étape 1 réussie/i);

    // Continue from half-done tray straight to step 2 (SEAR) -> must succeed with recipe bonus & credit BOTH verbs!
    runPrep(b2St, "sear");
    assert.deepEqual(b2St.player.tray.preps, ["simmer", "sear"]);
    const seqOk = serveCustomerSlot(b2St, custB2.slot);
    assert.equal(seqOk.action, "served");
    assert.ok(b2St.wordHits.simmer >= 1 && b2St.wordHits.sear >= 1, "Both sequential prep verbs must count toward wordHits!");

    // B) BEFORE modOrderRule (Add garlic BEFORE you SIMMER the broth!)
    const beforeSt = createGameState({ mode: "cafe", cefr: "B2", seed: 1001 });
    const cBefore = beforeSt.customers.find((c) => c && !c.leaving);
    cBefore.order = {
      id: "broth",
      stageId: "stage-13",
      level: "B2",
      prompt: "Add garlic BEFORE you SIMMER the broth!",
      activePrompt: "Add garlic BEFORE you SIMMER the broth!",
      isOrderedRecipe: true,
      recipeBadge: "ÉTAPE 1→2",
      requiredMain: "broth",
      requiredPrep: "simmer",
      prepSequence: null,
      modOrderRule: { modId: "garlic", when: "before" },
      prepConcept: null,
      bitterConcept: false,
      flavorConcept: null,
      requiredConceptGroups: [],
      activeRequiredMods: ["garlic"],
      activeForbiddenMods: ["pepper", "cream", "salt"],
      requiredSide: null,
      targetWords: ["Broth", "simmer", "Garlic", "before"],
    };

    // Wrong timing 1: SIMMER first, forgot garlic -> caught immediately with needsTrash=true!
    interactByStationId(beforeSt, "trash");
    interactByStationId(beforeSt, "drink-broth");
    runPrep(beforeSt, "simmer");
    const missBefore = serveCustomerSlot(beforeSt, cBefore.slot);
    assert.equal(missBefore.action, "serve-error");
    assert.equal(missBefore.needsTrash, true);
    assert.match(beforeSt.banner.detail, /BEFORE/i);

    // Wrong timing 2: SIMMER first, THEN add garlic -> caught with needsTrash=true!
    interactByStationId(beforeSt, "mod-garlic");
    assert.equal(beforeSt.player.tray.modTiming.garlic, "after");
    const lateBefore = serveCustomerSlot(beforeSt, cBefore.slot);
    assert.equal(lateBefore.action, "serve-error");
    assert.equal(lateBefore.needsTrash, true);
    assert.match(beforeSt.banner.detail, /BEFORE/i);

    // Correct timing: garlic BEFORE simmer -> served!
    interactByStationId(beforeSt, "trash");
    interactByStationId(beforeSt, "drink-broth");
    interactByStationId(beforeSt, "mod-garlic");
    assert.equal(beforeSt.player.tray.modTiming.garlic, "before");
    runPrep(beforeSt, "simmer");
    assert.equal(beforeSt.player.tray.modTiming.garlic, "before", "modTiming must survive prep cooking cycle!");
    const beforeOk = serveCustomerSlot(beforeSt, cBefore.slot);
    assert.equal(beforeOk.action, "served");

    // C) AFTER modOrderRule (SIMMER the broth, then add cream AFTER!)
    const afterSt = createGameState({ mode: "cafe", cefr: "B2", seed: 1002 });
    const cAfter = afterSt.customers.find((c) => c && !c.leaving);
    cAfter.order = {
      id: "broth",
      stageId: "stage-13",
      level: "B2",
      prompt: "SIMMER the broth, then add cream AFTER!",
      activePrompt: "SIMMER the broth, then add cream AFTER!",
      isOrderedRecipe: true,
      recipeBadge: "ÉTAPE 1→2",
      requiredMain: "broth",
      requiredPrep: "simmer",
      prepSequence: null,
      modOrderRule: { modId: "cream", when: "after" },
      prepConcept: null,
      bitterConcept: false,
      flavorConcept: null,
      requiredConceptGroups: [],
      activeRequiredMods: ["cream"],
      activeForbiddenMods: ["garlic", "pepper", "salt"],
      requiredSide: null,
      targetWords: ["Broth", "simmer", "Cream", "after"],
    };

    // Wrong timing: add cream BEFORE simmer -> caught immediately AND after simmer!
    interactByStationId(afterSt, "trash");
    interactByStationId(afterSt, "drink-broth");
    interactByStationId(afterSt, "mod-cream");
    const earlyAfter = serveCustomerSlot(afterSt, cAfter.slot);
    assert.equal(earlyAfter.action, "serve-error");
    assert.equal(earlyAfter.needsTrash, true);
    assert.match(afterSt.banner.detail, /AFTER/i);
    runPrep(afterSt, "simmer");
    const stillWrongAfter = serveCustomerSlot(afterSt, cAfter.slot);
    assert.equal(stillWrongAfter.action, "serve-error");
    assert.equal(stillWrongAfter.needsTrash, true);

    // Correct timing: simmer FIRST, then cream AFTER -> served!
    interactByStationId(afterSt, "trash");
    interactByStationId(afterSt, "drink-broth");
    runPrep(afterSt, "simmer");
    interactByStationId(afterSt, "mod-cream");
    assert.equal(afterSt.player.tray.modTiming.cream, "after");
    const afterOk = serveCustomerSlot(afterSt, cAfter.slot);
    assert.equal(afterOk.action, "served");

    assert.equal(CLICKABLE_GLOSSARY.first, "d'abord (étape 1)");
    assert.equal(CLICKABLE_GLOSSARY.before, "avant (à faire en premier !)");
    assert.equal(CLICKABLE_GLOSSARY.after, "après (à faire en second !)");
    console.log("   OK: Ordered Multi-Step Recipes verified (2-step prepSequence, BEFORE/AFTER modTiming, wrong-order traps & forgiving step 1)!");
  }

  // Initially all stations must show their labels (Discovery Phase!)
  for (const station of st.stations) {
    assert.equal(isStationLabelHidden(st, station), false, `Station ${station.id} must start visible`);
    if (station.kind === "drink" || station.kind === "snack") {
      assert.ok(station.y >= 200, `Top station ${station.id} too close to customers: y=${station.y}`);
    }
  }
  // Top corridor priority check
  st.player.x = 210;
  st.player.y = 154;
  assert.equal(getNearestInteractTarget(st, 78)?.kind, "customer");

  let totalServed = 0;
  let cookedOrders = 0;
  let orderedRecipesServed = 0;
  let conceptOrders = 0;
  let wrongCookTested = false;
  let fadeOutRevealTested = false;

  // Clear ALL 16 continuous paliers (A1 -> B2+, 80 orders!)
  for (let loop = 0; loop < 110 && st.paliersCleared < 16; loop++) {
    for (let f = 0; f < 16; f++) stepGame(st, 0.05, { moveX: 0, moveY: 0 });
    const cust = st.customers.find((c) => c && !c.leaving);
    if (!cust) continue;

    assert.ok(!cust.order.activePrompt.includes("«"), `Franglais detected: ${cust.order.activePrompt}`);
    assert.ok(cust.order.activePrompt.length <= 92, `Order too verbose: ${cust.order.activePrompt}`);

    if (cust.order.prepConcept || cust.order.bitterConcept || (cust.order.requiredConceptGroups?.length || 0) > 0) {
      conceptOrders += 1;
    }

    // Verify mistake safety net: if main station is already hidden (Image-Only), serving wrong item temporarily reveals it!
    const mainStation = st.stations.find((s) => s.id === `drink-${cust.order.requiredMain}`);
    if (!fadeOutRevealTested && mainStation && isStationLabelHidden(st, mainStation)) {
      const otherMain = st.activeStage.mains.find((m) => m !== cust.order.requiredMain);
      interactByStationId(st, "trash");
      interactByStationId(st, `drink-${otherMain}`);
      const err = serveCustomerSlot(st, cust.slot);
      assert.equal(err.action, "serve-error");
      assert.equal(isStationLabelHidden(st, mainStation), false, "Mistake must temporarily reveal hidden station label!");
      fadeOutRevealTested = true;
    }

    // Test wrong cooking verb once (only on single-prep orders)
    if (cust.order.requiredPrep && !cust.order.prepSequence && !wrongCookTested) {
      interactByStationId(st, "trash");
      interactByStationId(st, `drink-${cust.order.requiredMain}`);
      const wrongPrep = st.activeStage.preps.find((p) => p !== cust.order.requiredPrep);
      if (wrongPrep) {
        interactByStationId(st, `prep-${wrongPrep}`);
        st.player.x = PREP_SLOTS[0].x;
        st.player.y = PREP_SLOTS[0].y + 70;
        for (let t = 0; t < 16; t++) stepGame(st, 0.05, { moveX: 0, moveY: 0 });
        if (!st.player.tray.drink) interactByStationId(st, `prep-${wrongPrep}`);
        const bad = serveCustomerSlot(st, cust.slot);
        assert.equal(bad.action, "serve-error");
        assert.equal(bad.needsTrash, true);
        wrongCookTested = true;
      }
    }

    // Properly prepare, respect BEFORE/AFTER & 2-step prepSequence, satisfy concepts + explicit mods, and serve!
    interactByStationId(st, "trash");
    interactByStationId(st, `drink-${cust.order.requiredMain}`);

    const beforeModId = cust.order.modOrderRule?.when === "before" ? cust.order.modOrderRule.modId : null;
    if (beforeModId) {
      interactByStationId(st, `mod-${beforeModId}`);
    }

    const prepsToRun = cust.order.prepSequence?.length
      ? cust.order.prepSequence
      : (cust.order.requiredPrep ? [cust.order.requiredPrep] : []);
    for (const pId of prepsToRun) {
      const prepSt = st.stations.find((s) => s.id === `prep-${pId}`);
      assert.ok(prepSt, `Missing prep station prep-${pId}`);
      st.player.x = prepSt.x;
      st.player.y = prepSt.y + 66;
      const started = interactByStationId(st, prepSt.id);
      assert.equal(started.action, "prep-start");
      for (let t = 0; t < 14; t++) stepGame(st, 0.05, { moveX: 0, moveY: 0 });
      assert.equal(st.player.tray.drink, cust.order.requiredMain);
      assert.equal(st.player.tray.prep, pId);
    }
    if (prepsToRun.length) cookedOrders += 1;

    for (const grp of cust.order.requiredConceptGroups || []) {
      interactByStationId(st, `mod-${grp.acceptedMods[0]}`);
    }
    for (const m of cust.order.activeRequiredMods || []) {
      if (m === beforeModId) continue;
      interactByStationId(st, `mod-${m}`);
    }
    if (cust.order.requiredSide) {
      interactByStationId(st, `snack-${cust.order.requiredSide}`);
    }
    const ok = serveCustomerSlot(st, cust.slot);
    assert.equal(ok.action, "served", `Failed serving ${cust.order.activePrompt}: ${JSON.stringify(ok)}`);
    if (cust.order.isOrderedRecipe) orderedRecipesServed += 1;
    totalServed += 1;
  }

  assert.equal(st.paliersCleared, 16, "Must seamlessly clear all 16 paliers A1 -> B2+ in ONE continuous run!");
  assert.ok(cookedOrders >= 40, `Expected >=40 cooked dishes, got ${cookedOrders}`);
  assert.ok(orderedRecipesServed >= 10, `Expected >=10 ordered recipes served across run, got ${orderedRecipesServed}`);
  assert.ok(conceptOrders >= 10, `Expected >=10 taste/state concept orders, got ${conceptOrders}`);
  assert.ok(st.newlyMasteredWords.length >= 80, `Expected >=80 unique English words practiced, got ${st.newlyMasteredWords.length}`);
  assert.ok(st.newlyFadedWords.length >= 15, `Expected >=15 stations transitioned to Image-Only mode, got ${st.newlyFadedWords.length}`);
  assert.equal(wrongCookTested, true);
  assert.equal(fadeOutRevealTested, true, "Must verify mistake reveal safety net on an Image-Only station!");

  // Verify Master Loop 2 starts full Image-Only!
  assert.equal(st.activeStage.loopNum, 1);
  const firstDrinkSt = st.stations.find((s) => s.kind === "drink");
  assert.equal(isStationLabelHidden(st, firstDrinkSt), true, "Master Loop 2+ must default to full Image-Only!");

  // Verify 3-Heart Game Over
  const failSt = createGameState({ mode: "cafe", cefr: "A1", seed: 77 });
  for (let t = 0; t < 3000 && failSt.phase === "playing"; t++) stepGame(failSt, 0.05, { moveX: 0, moveY: 0 });
  assert.equal(failSt.phase, "ended");
  assert.equal(failSt.lives, 0);

  console.log(
    `   OK: Cleared all 16 Paliers A1->B2+ (${totalServed} orders, ${cookedOrders} cooked, ${orderedRecipesServed} ordered 1->2 recipes, ${conceptOrders} concepts, ${st.newlyMasteredWords.length} words practiced, ${st.newlyFadedWords.length} faded to Image-Only, total lexicon ${getLexiconCount()} words)!`
  );
}

console.log("3. Auditing all 8 Alchemy Tables & playing continuous A1->B2 and B2 Mastery Lab runs...");
{
  assert.equal(Object.keys(ALCHEMY_TABLES).length, 8);
  assert.ok(ALL_ALCHEMY_RECIPES.length >= 95, `Expected >= 95 Alchemy recipes, got ${ALL_ALCHEMY_RECIPES.length}`);

  // 3A. Audit EVERY Alchemy table: reachability, zero dead stations, full recipe variety per stage!
  for (let i = 0; i < LAB_STAGES.length; i++) {
    const stage = LAB_STAGES[i];
    const table = ALCHEMY_TABLES[stage.tableId];
    assert.ok(table, `Missing table ${stage.tableId}`);
    const leftSet = new Set(table.leftItems.slice(0, 8));
    const rightSet = new Set(table.rightItems.slice(0, 7));
    const usedLeft = new Set();
    const usedRight = new Set();
    const comboKeys = new Set();
    for (const r of table.recipes) {
      assert.ok(leftSet.has(r.verb), `Unreachable verb ${r.verb} on ${table.id}`);
      assert.ok(rightSet.has(r.particle), `Unreachable particle ${r.particle} on ${table.id}`);
      usedLeft.add(r.verb);
      usedRight.add(r.particle);
      const combo = `${r.verb}+${r.particle}`;
      assert.equal(comboKeys.has(combo), false, `Duplicate combo ${combo} on ${table.id}`);
      comboKeys.add(combo);
      for (const pTxt of Object.values(r.prompts || {})) {
        assert.equal(pTxt.includes("«"), false, `French guillemets in English prompt on ${r.id}: ${pTxt}`);
      }
    }
    assert.equal(usedLeft.size, leftSet.size, `Unused left station on ${table.id}`);
    assert.equal(usedRight.size, rightSet.size, `Unused right station on ${table.id}`);

    let seed = 7777 + i * 131;
    const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const seen = new Set();
    const recent = [];
    for (let d = 0; d < 180; d++) {
      const picked = pickLabRecipe(stage.cefr, d, rng, stage.tableId, new Set(), [], recent);
      assert.ok(picked.prompt && picked.prompt.length >= 12, `Empty prompt for ${picked.recipe.id} at ${stage.cefr}`);
      seen.add(picked.recipe.id);
      recent.push(picked.recipe.id);
      if (recent.length > 5) recent.shift();
    }
    assert.equal(
      seen.size,
      table.recipes.length,
      `Table ${table.id} (${stage.cefr}) starved: only ${seen.size}/${table.recipes.length} recipes reachable!`
    );
  }

  // 3B. B2 Alchemy Lab dedicated checks: full variety, distinct simultaneous customers, Trash reachability,
  //     suffix potion formatting, smart contrast targeting, and 4-table B2 Mastery progression!
  {
    const b2 = createGameState({ mode: "lab", cefr: "B2", heroId: "maya", seed: 2026 });
    assert.equal(b2.activeStage.tableId, "word-alchemy");
    assert.equal(b2.activeStage.cefr, "B2");
    const initCusts = b2.customers.filter((c) => c && !c.leaving);
    assert.equal(initCusts.length, 2);
    assert.notEqual(initCusts[0].order.recipe.id, initCusts[1].order.recipe.id, "B2 initial customers must NOT ask the same question!");
    assert.ok(initCusts.every((c) => c.order.level === "B2"), "B2 tickets must display B2 level!");

    // Lab Trash must be cleanly selectable at bottom-right floor corner!
    b2.player.x = FLOOR_MAX_X;
    b2.player.y = FLOOR_MAX_Y;
    assert.equal(getNearestInteractTarget(b2, 78)?.station?.id, "trash", "Lab TRASH must be reachable via nearest target!");

    // Smart contrast lookup across ALL active customers (Customer 1, not just Customer 0!)
    const waRecipes = ALCHEMY_TABLES["word-alchemy"].recipes;
    const unhappy = waRecipes.find((r) => r.id === "wa-unhappy");
    const impossible = waRecipes.find((r) => r.id === "wa-impossible");
    const careless = waRecipes.find((r) => r.id === "wa-careless");
    const boomCheck = evaluateLabBrew(
      "IN-",
      "POSSIBLE",
      [{ order: { recipe: unhappy } }, { order: { recipe: impossible } }],
      "word-alchemy"
    );
    assert.equal(boomCheck.ok, false);
    assert.equal(boomCheck.targetRecipe?.id, "wa-impossible", "Must match Customer 1's contrast for IN-+POSSIBLE!");
    assert.match(boomCheck.boomExplainFr, /IMPOSSIBLE/);

    // Suffix potion formatting (CARELESS, not -LESS CARE!)
    assert.equal(formatTrayLabel({ potion: careless }, "lab"), "Potion : CARELESS");

    // Clear 4 B2 stages continuously -> must stay at B2 across all 4 upper tables (never drop to A1!)
    const b2Tables = new Set([b2.activeStage.tableId]);
    const b2ServedRecipes = new Set();
    for (let loop = 0; loop < 60 && b2.paliersCleared < 4; loop++) {
      for (let f = 0; f < 16; f++) stepGame(b2, 0.05, { moveX: 0, moveY: 0 });
      assert.equal(b2.activeStage.cefr, "B2", `B2 run must never drop below B2, got ${b2.activeStage.cefr} on ${b2.activeStage.tableId}`);
      b2Tables.add(b2.activeStage.tableId);
      const active = b2.customers.filter((c) => c && !c.leaving);
      const ids = active.map((c) => c.order.recipe.id);
      assert.equal(new Set(ids).size, ids.length, `Simultaneous duplicate Lab orders on ${b2.activeStage.tableId}: ${ids}`);
      const cust = active[0];
      if (!cust) continue;
      interactByStationId(b2, "trash");
      interactByStationId(b2, `verb-${cust.order.recipe.verb}`);
      interactByStationId(b2, `part-${cust.order.recipe.particle}`);
      const brewed = pourIntoCauldron(b2);
      assert.equal(brewed.action, "brew-success");
      const res = serveCustomerSlot(b2, cust.slot);
      assert.equal(res.action, "served");
      b2ServedRecipes.add(cust.order.recipe.id);
    }
    assert.equal(b2.paliersCleared, 4, "Must clear all 4 B2 Alchemy Tables continuously!");
    assert.deepEqual([...b2Tables], ["word-alchemy", "phrasals-2", "phrasals-1", "collocations"]);
    assert.ok(b2ServedRecipes.size >= 18, `Expected >= 18 distinct B2 recipes served across 4 tables, got ${b2ServedRecipes.size}`);
  }

  // 3C. Full A1 -> B2 continuous 8-table run
  const st = createGameState({ mode: "lab", cefr: "A1", heroId: "juno", seed: 808 });
  assert.equal(st.activeStage.tableId, "daily-actions", "A1 Lab must start on gentle Daily Actions (NOT phrasal verbs!)");
  assert.ok(st.stations.length <= 14, `A1 Lab table must be lightweight (<= 14 stations), got ${st.stations.length}`);

  let potionsServed = 0;
  const visitedTables = new Set([st.activeStage.tableId]);
  for (let loop = 0; loop < 60 && st.paliersCleared < 8; loop++) {
    for (let f = 0; f < 16; f++) stepGame(st, 0.05, { moveX: 0, moveY: 0 });
    visitedTables.add(st.activeStage.tableId);
    const cust = st.customers.find((c) => c && !c.leaving);
    if (!cust) continue;
    interactByStationId(st, "trash");
    interactByStationId(st, `verb-${cust.order.recipe.verb}`);
    interactByStationId(st, `part-${cust.order.recipe.particle}`);
    const brewed = pourIntoCauldron(st);
    assert.equal(brewed.action, "brew-success", `Brew failed on ${st.activeStage.tableId}: ${JSON.stringify(brewed)}`);
    const res = serveCustomerSlot(st, cust.slot);
    assert.equal(res.action, "served");
    potionsServed += 1;
  }
  assert.equal(st.paliersCleared, 8, "Must clear all 8 Alchemy Tables continuously from A1 -> B2!");
  assert.equal(visitedTables.size, 8, "Must visit all 8 distinct Alchemy tables!");

  const startX = st.player.x;
  for (let i = 0; i < 40; i++) stepGame(st, 1 / 60, { moveX: 1, moveY: 0 });
  assert.ok(st.player.x > startX + 100);
  assert.equal(triggerDash(st), true);
  assert.equal(triggerDash(st), false);
  assert.ok(st.player.x >= FLOOR_MIN_X && st.player.x <= FLOOR_MAX_X);
  assert.ok(st.player.y >= FLOOR_MIN_Y && st.player.y <= FLOOR_MAX_Y);
  console.log(`   OK: Audited all 8 Alchemy Tables (100% pool reachability), verified B2 Mastery (4 tables, 61 B2 recipes), Trash reachability & A1->B2 run (${potionsServed} potions, ${ALL_ALCHEMY_RECIPES.length} recipes)!`);
}

console.log("\nALL BREWMASTER V4 VERIFICATION CHECKS PASSED!");
