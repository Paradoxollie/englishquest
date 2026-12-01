import {
  campaignStages, createRun, submitWord, redraw, idleAttack, nextBoss,
  availableHints, hitsWeakPoint, previewPower, currentBossThreat,
  BONUS_TYPES, DESK_SLOTS, RACK_MEMORY_LIMIT, BOSS_MEMORY_LIMIT, BOSS_ROSTER,
} from "./battle.mjs";
import { arenaSessionRng } from "./session-rng.mjs";
import { LEXICON_NAME, WORD_COUNT } from "./lexicon.mjs";
import { VOCAB } from "./vocab.mjs";

const $ = id => document.getElementById(id);
const number = new Intl.NumberFormat("fr-FR");
const channel = "englishquest-inkbound-v1";
let mode, storageScope, requestedDifficulty, initial, moves, receipt;
const keyFor = key => storageScope + "." + key;

function post(type, data = {}) {
  window.parent.postMessage({ channel, type, runId, ...data }, location.origin);
}

const rackMemory = { key:"englishquest.inkbound-arena.recent-racks.v2", limit:RACK_MEMORY_LIMIT, pattern:/^[A-Z]{6,8}$/, values:[] };
const discoveryMemory = { key:"englishquest.inkbound-arena.discoveries.v2", limit:96, pattern:/^[A-Z]{2,8}$/, values:[] };
const encounterMemoryKey = "englishquest.inkbound-arena.encounters.v1";
const collectionMemory = { key:"englishquest.inkbound-arena.bestiary.v1", limit:BOSS_ROSTER.length, pattern:/^[a-z]+$/, values:[] };

let recentEncounters = [];
let encounterStorageAvailable = true;
const bossArt = new Map([...$("boss-art").content.querySelectorAll("img")].map(image => [image.dataset.bossId, image.getAttribute("src")]));
const levelNames = { beginner:"Beginner", intermediate:"Intermediate", advanced:"Advanced" };

let game, screen = "setup", selected = [], order = [], review = null, lastMove = null;
let elapsed = 0, activeFrom = null, started = false, lastTick = -1;
let turnRemainingMs = 26_000, lastTurnFrame = null, lastWarnSec = -1, reviewTimer = null;
let runId, savedResult = null, comfort = false, soundEnabled = true, audioCtx = null;
let attackTimer, effectTimer, scoreTimer, shakeTimer, hintWord = "", hintLevel = 0, shownHints = new Set(), missedKey = "";
let keyTyping = false;

// Lightweight procedural Web Audio synthesizer for crisp arcade feedback.
function sfx(kind, step = 0) {
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    const tone = (freq, type, start, dur, gainPeak, endFreq) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    };
    if (kind === "tile") {
      const scale = [330, 370, 415, 494, 554, 659, 740, 880];
      tone(scale[Math.min(7, step)], "triangle", 0, 0.075, 0.07);
    } else if (kind === "remove") {
      tone(300, "sine", 0, 0.06, 0.045, 210);
    } else if (kind === "hit") {
      tone(392, "triangle", 0, 0.11, 0.09, 523);
      tone(523, "triangle", 0.07, 0.15, 0.09, 659);
    } else if (kind === "critical") {
      [440, 554, 659, 880].forEach((f, i) => tone(f, "triangle", i * 0.055, 0.18, 0.095));
    } else if (kind === "boss-hit") {
      tone(155, "sawtooth", 0, 0.22, 0.085, 68);
    } else if (kind === "shield") {
      tone(520, "sine", 0, 0.12, 0.07, 760);
    } else if (kind === "error") {
      tone(210, "sawtooth", 0, 0.14, 0.065, 145);
    } else if (kind === "tick") {
      tone(740, "sine", 0, 0.035, 0.03);
    } else if (kind === "clear") {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, "triangle", i * 0.08, 0.24, 0.095));
    }
  } catch { /* Audio blocked or unsupported */ }
}

function readRecent(memory) {
  try {
    const saved = mode === "classroom" ? null : JSON.parse(localStorage.getItem(keyFor(memory.key)));
    if (Array.isArray(saved)) {
      const keys = saved.slice(-memory.limit).filter(k => typeof k === "string" && memory.pattern.test(k));
      const incoming = new Set(keys);
      memory.values = [...memory.values.filter(key => !incoming.has(key)), ...incoming].slice(-memory.limit);
    }
  } catch { /* Private browsing can use the session's recent draws. */ }
  return memory.values;
}

function remember(memory, keys) {
  const recent = readRecent(memory).filter(previous => !keys.includes(previous));
  memory.values = [...recent, ...keys].slice(-memory.limit);
  try { if (mode !== "classroom") localStorage.setItem(keyFor(memory.key), JSON.stringify(memory.values)); } catch { /* Kept for this session. */ }
}

function encounteredBosses() {
  if (!encounterStorageAvailable || mode === "classroom") return recentEncounters;
  try {
    const stored = JSON.parse(localStorage.getItem(keyFor(encounterMemoryKey)));
    if (Array.isArray(stored)) recentEncounters = stored.slice(-BOSS_MEMORY_LIMIT).filter(id => bossArt.has(id));
  } catch { encounterStorageAvailable = false; }
  return recentEncounters;
}

function rememberEncounter() {
  remember(collectionMemory, [game.boss.id]);
  recentEncounters = [...encounteredBosses(), game.boss.id].slice(-BOSS_MEMORY_LIMIT);
  if (encounterStorageAvailable && mode !== "classroom") {
    try { localStorage.setItem(keyFor(encounterMemoryKey), JSON.stringify(recentEncounters)); } catch { encounterStorageAvailable = false; }
  }
}

function activeTime() {
  return elapsed + (activeFrom === null ? 0 : performance.now() - activeFrom);
}
function clock(ms) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
function syncClock() {
  const now = performance.now();
  if (activeFrom !== null) { elapsed += now - activeFrom; activeFrom = null; }
  const liveBattle = screen === "battle" && !document.hidden && !$("rules-dialog").open && !reviewTimer;
  if (liveBattle && started) activeFrom = now;
  lastTurnFrame = liveBattle ? now : null;
  updateTime();
}
function updateTime() {
  const sec = Math.floor(activeTime() / 1000);
  if (sec !== lastTick) { $("timer").textContent = clock(sec * 1000); lastTick = sec; }
}
function startClock() {
  if (!started) { started = true; syncClock(); }
}

function resetTurnClock(extraBufferMs = 0) {
  if (!game) return;
  turnRemainingMs = game.turnDurationMs + extraBufferMs;
  lastTurnFrame = (screen === "battle" && !document.hidden && !$("rules-dialog").open && !reviewTimer) ? performance.now() : null;
  lastWarnSec = -1;
  renderTurnClock();
}

function renderTurnClock() {
  if (!game) return;
  const clamped = Math.max(0, Math.min(game.turnDurationMs, turnRemainingMs));
  const sec = Math.ceil(clamped / 1000);
  const pct = (clamped / game.turnDurationMs) * 100;
  $("turn-seconds").textContent = sec + "s";
  $("turn-fill").style.width = pct.toFixed(1) + "%";
  const box = $("turn-clock");
  if (sec <= 4) box.dataset.warn = "danger";
  else if (sec <= 8) box.dataset.warn = "warn";
  else delete box.dataset.warn;
}

function tickTurnClock() {
  if (screen !== "battle" || !game || game.status !== "playing" || document.hidden || $("rules-dialog").open || reviewTimer) {
    lastTurnFrame = null;
    return;
  }
  const now = performance.now();
  if (lastTurnFrame === null) {
    lastTurnFrame = now;
    return;
  }
  const dt = Math.min(500, now - lastTurnFrame);
  lastTurnFrame = now;
  turnRemainingMs -= dt;
  const sec = Math.ceil(Math.max(0, turnRemainingMs) / 1000);
  if (sec > 0 && sec <= 4 && sec !== lastWarnSec) {
    lastWarnSec = sec;
    sfx("tick");
  }
  if (turnRemainingMs <= 0) {
    handleTurnTimeout();
    return;
  }
  renderTurnClock();
}

function handleTurnTimeout() {
  if (screen !== "battle" || !game || game.status !== "playing" || moves.length >= 980) {
    resetTurnClock();
    return;
  }
  startClock();
  const m = idleAttack(game);
  moves.push({ timeout: true });
  lastMove = m;
  updateHud();
  updateTools();
  drawTiles();
  triggerShake();
  sfx("boss-hit");
  const dead = game.status === "lost";
  fx(dead ? "loss" : "counter", m.bossAttackName + "  −" + m.counterDamage + " PV", dead ? 0 : 1050);
  if (dead) {
    clearDraft();
    scheduleReview(m);
    return;
  }
  resetTurnClock(500);
  setMessage("Sablier écoulé ! " + game.boss.name + " lance " + m.bossAttackName + " (−" + m.counterDamage + " PV). Ton combo retombe à zéro !", "error");
}

function triggerShake() {
  const stage = $("stage-frame");
  clearTimeout(shakeTimer);
  stage.removeAttribute("data-shake");
  void stage.offsetWidth;
  stage.dataset.shake = "true";
  shakeTimer = setTimeout(() => stage.removeAttribute("data-shake"), 380);
}

function focusElement(el) {
  if (el.tagName !== "BUTTON") el.tabIndex = -1;
  el.focus({ preventScroll:true });
}
function focusPanel(el) {
  focusElement(el);
  if (el.getBoundingClientRect().top < 0 || el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({ block:"nearest" });
}
function button(text, language) {
  const b = document.createElement("button"); b.type = "button"; b.textContent = text;
  if (language) b.lang = language;
  return b;
}
function setMessage(text, kind = "") {
  $("status").textContent = text; $("status").dataset.kind = kind;
}
function damageLabel(amount) {
  return amount + (amount > 1 ? " dégâts" : " dégât");
}
function showBoss(id) {
  const actor = $("boss-actor");
  if (actor.dataset.bossId !== id) {
    actor.src = bossArt.get(id);
    actor.dataset.bossId = id;
  }
}

function updateHud() {
  $("chapter").textContent = levelNames[game.difficulty] + " · Act " + (game.bossIndex + 1) + " / " + game.bosses.length + " · " + game.boss.arena;
  $("boss-name").textContent = game.boss.name;
  $("player-hp").textContent = game.playerHp + " / " + game.maxPlayerHp;
  $("boss-hp").textContent = game.bossHp + " / " + game.boss.hp;
  $("player-bar").max = game.maxPlayerHp; $("player-bar").value = game.playerHp;
  $("boss-bar").max = game.boss.hp; $("boss-bar").value = game.bossHp;
  $("score").textContent = number.format(game.score);

  const comboChip = $("combo-chip");
  if (game.combo >= 2) {
    comboChip.hidden = false;
    const mult = Math.min(1.5, Number((1 + (game.combo - 1) * 0.12).toFixed(2)));
    $("combo-val").textContent = "×" + mult + " (" + game.combo + ")";
  } else {
    comboChip.hidden = true;
  }

  $("stage-frame").dataset.boss = game.boss.id;
  $("stage-frame").dataset.encounter = game.boss.id;
  showBoss(game.boss.id);
  $("sterne-actor").hidden = game.bossIndex === 0 && game.combo < 2;
  $("ollie-actor").hidden = game.bossIndex < 1 && !lastMove?.shield && !lastMove?.healed;
  $("artboard").setAttribute("aria-label", "Maya et Sam sur la scène face à " + game.boss.name + ". La troupe a " + game.playerHp + " points de vie, l’adversaire " + game.bossHp + ".");

  if (screen === "battle") {
    const threat = currentBossThreat(game);
    const el = $("threat");
    el.dataset.surge = String(threat.surge);
    el.textContent = (threat.surge ? "🔥 Furie imminente : " : "Riposte à son tour : ")
      + threat.attackName + " · " + damageLabel(threat.damage);
  } else {
    delete $("threat").dataset.surge;
  }
}

function currentWord() {
  return selected.map(id => game.tiles[id].letter).join("");
}

function updatePreview() {
  const el = $("power-preview");
  if (selected.length < 2 || screen !== "battle") {
    el.hidden = true;
    el.textContent = "";
    delete el.dataset.jackpot;
    return;
  }
  const p = previewPower(game, selected);
  if (!p) { el.hidden = true; return; }
  const tags = ["Puissance estimée : " + p.power + " dég."];
  if (p.wordMultiplier > 1) tags.push("MOT ×" + p.wordMultiplier + " !");
  if (p.comboMultiplier > 1) tags.push("Combo ×" + p.comboMultiplier);
  for (const b of p.activeBonuses) {
    if (!b.startsWith("Case 6") && !b.startsWith("Encre")) tags.push(b);
  }
  if (p.shieldReady && !p.stunned) tags.push("🛡️ Bouclier prêt");
  el.hidden = false;
  el.dataset.jackpot = String(p.wordMultiplier > 1 || p.hasFire || p.stunned);
  el.textContent = tags.join(" · ");
}

function drawTiles(refocus = false) {
  const used = new Set(selected);
  $("tiles").replaceChildren(...order.map(id => {
    const t = game.tiles[id], b = button("", "en"), face = document.createElement("span"), value = document.createElement("small");
    face.textContent = t.letter; value.textContent = t.value;
    if (t.bonus && BONUS_TYPES[t.bonus]) {
      const badge = document.createElement("em");
      badge.className = "tile-badge";
      badge.textContent = t.bonus === "dl" ? "L×2" : t.bonus === "dw" ? "M×2" : t.bonus === "fire" ? "🔥" : t.bonus === "heal" ? "♥+3" : "⚡";
      b.dataset.bonus = t.bonus;
      b.append(badge);
    }
    b.append(face, value);
    b.dataset.letter = t.letter; b.dataset.tile = String(id); b.disabled = used.has(id);
    const weak = t.letter === game.weakLetter;
    if (weak) b.dataset.weak = "true";
    const bonusInfo = t.bonus && BONUS_TYPES[t.bonus] ? ", bonus " + BONUS_TYPES[t.bonus].label : "";
    b.setAttribute("aria-label", t.letter + ", " + t.value + (t.value > 1 ? " points" : " point") + bonusInfo + (weak ? (game.clueWord ? ", initiale du mot à traduire" : ", point faible") : ""));
    return b;
  }));

  const word = $("word");
  word.replaceChildren();
  selected.forEach((id, i) => {
    const ch = game.tiles[id].letter, b = button(ch, "en");
    b.dataset.at = String(i);
    if (DESK_SLOTS[i] === "dl") b.dataset.slot = "dl";
    else if (DESK_SLOTS[i] === "dw") b.dataset.slot = "dw";
    b.setAttribute("aria-label", "Retirer " + ch + " en position " + (i + 1));
    word.append(b);
  });

  // Render remaining Scrabble desk slots up to the 6th (MOT×2) square so the player sees targets.
  for (let slot = selected.length; slot < 6; slot++) {
    const ghost = document.createElement("span");
    ghost.className = "slot-ghost" + (slot === 3 ? " slot-dl" : slot === 5 ? " slot-dw" : "");
    ghost.setAttribute("aria-hidden", "true");
    ghost.textContent = slot === 3 ? "L×2" : slot === 5 ? "M×2" : String(slot + 1);
    word.append(ghost);
  }

  $("attack").disabled = selected.length < 2;
  $("erase").disabled = !selected.length;
  updatePreview();
  if (refocus) ($("tiles").querySelector("button:not(:disabled)") ?? $("attack")).focus({ preventScroll:true });
}

function showCast() {
  const entries = game.history.slice().reverse();
  $("word-count").textContent = "(" + entries.length + ")";
  $("words").replaceChildren(...entries.map(h => {
    const item = document.createElement("li");
    item.textContent = h.word;
    item.lang = "en";
    item.title = (h.fr ? h.fr + " · " : "") + "+" + h.points + " pts";
    return item;
  }));
}

function updateTools() {
  const threat = currentBossThreat(game);
  $("instruction").textContent = game.bossHp === 1 ? "Il reste 1 PV au boss : porte le coup final !" : "Compose un mot anglais avant l’assaut ennemi.";
  $("finisher-rule").textContent = (game.weakLetter ? "Coup final : " : "Coup final : ") + game.boss.finishLength + " lettres minimum.";
  $("finisher-rule").classList.toggle("last-hp", game.bossHp === 1);
  const weak = $("weak-rule");
  weak.hidden = !game.weakLetter;
  if (game.clueWord) {
    weak.textContent = "🔥 Furie ennemie ! Traduis « " + VOCAB[game.clueWord] + " » (" + game.clueWord.length + " lettres, initiale ◆ " + game.weakLetter + ") pour parer totalement ou finir le boss.";
  } else {
    weak.textContent = game.weakLetter ? "🔥 Furie ennemie ! Dès 3 lettres avec ◆ " + game.weakLetter + ", tu pares toute l’attaque ou peux finir le boss." : "";
  }
  $("bonus").textContent = "Dès " + game.boss.goalLength + " lettres : +2 en attaque et bouclier d’Ollie contre la riposte.";
  $("draw").textContent = "Renouveler (−" + threat.damage + " PV)";
  $("hint").textContent = hintLevel === 0 ? "Indice" : hintLevel === 1 ? "Première lettre" : "Autre indice";
}

function clearDraft() { selected = []; missedKey = ""; keyTyping = false; }
function resetHints() { hintWord = ""; hintLevel = 0; shownHints = new Set(); $("hint-text").textContent = ""; }

function enterBattle(message = "") {
  clearTimeout(reviewTimer); reviewTimer = null;
  screen = "battle"; review = null; lastMove = null;
  $("setup").hidden = true; $("battle-controls").hidden = false; $("ending").hidden = true; $("review").hidden = true;
  clearDraft(); resetHints(); order = game.tiles.map(t => t.id);
  remember(rackMemory, [[...game.rack].sort().join("")]);
  resetTurnClock();
  updateHud(); drawTiles(); showCast(); updateTools(); setMessage(message);
  $("stage-frame").removeAttribute("data-fx"); $("impact").textContent = ""; syncClock();
  sendHeight();
}

function showSelectedChallenge() {
  const input = document.querySelector('input[name="difficulty"]:checked');
  const stages = campaignStages(input.value);
  $("run-difficulty").textContent = input.closest("label").querySelector("strong").textContent;
  $("run-challenge").textContent = `${stages.length} boss à affronter. Pour vaincre le premier, termine avec un mot d’au moins ${stages[0].finishLength} lettres.`;
}

function setup() {
  clearTimeout(attackTimer); clearTimeout(effectTimer); clearTimeout(reviewTimer); reviewTimer = null;
  screen = "setup";
  for (const option of document.querySelectorAll(".difficulty-option")) {
    const stages = campaignStages(option.querySelector("input").value);
    option.querySelector(".boss-count").textContent = stages.length + " boss";
    option.querySelector(".finish-range").textContent = "De " + stages[0].finishLength + " à " + stages[stages.length - 1].finishLength + " lettres minimum";
  }
  showSelectedChallenge();
  $("setup").hidden = false;
  for (const id of ["battle-controls", "ending", "review"]) $(id).hidden = true;
  const frame = $("stage-frame");
  for (const name of ["fx", "boss", "encounter", "shake"]) delete frame.dataset[name];
  frame.dataset.boss = "moth";
  $("impact").textContent = ""; $("chapter").textContent = "";
  $("artboard").setAttribute("aria-label", "Maya et Sam accueillent la troupe sur la scène du théâtre.");
  for (const id of ["sterne-actor", "ollie-actor"]) $(id).hidden = true;
  showBoss("moth");
  syncClock();
}

function requestStart(difficulty) {
  if (requestedDifficulty || !mode) return;
  if (screen === "ending") {
    setup();
    document.querySelector('input[name="difficulty"][value="' + difficulty + '"]').checked = true;
    showSelectedChallenge();
  }
  requestedDifficulty = difficulty;
  runId = crypto.randomUUID();
  $("start-run").disabled = true;
  $("start-status").textContent = mode === "account" ? "Ouverture de ta partie…" : "";
  post("begin", { difficulty });
}

function begin(sessionId) {
  const difficulty = requestedDifficulty;
  requestedDifficulty = null;
  clearTimeout(attackTimer); clearTimeout(effectTimer); clearTimeout(reviewTimer); reviewTimer = null;
  initial = {
    recentRackKeys: [...readRecent(rackMemory)],
    recentSuggestions: [...readRecent(discoveryMemory)],
    recentBossIds: [...encounteredBosses()],
  };
  game = createRun({ ...initial, difficulty, rng: sessionId ? arenaSessionRng(sessionId) : Math.random });
  moves = []; receipt = null;
  $("start-run").disabled = false; $("start-status").textContent = "";
  $("played").open = false;
  rememberEncounter();
  elapsed = 0; started = false; activeFrom = null; lastTick = -1; savedResult = null;
  enterBattle();
  focusElement($("instruction"));
}

function put(id, keyboard = false) {
  if (screen !== "battle" || reviewTimer || selected.includes(id)) return;
  if ($("status").dataset.kind === "error") setMessage("");
  startClock(); selected.push(id); missedKey = "";
  sfx("tile", selected.length - 1);
  drawTiles(keyboard);
}

function remove(at) {
  if (screen !== "battle" || reviewTimer) return;
  if ($("status").dataset.kind === "error") setMessage("");
  selected.splice(at, 1); missedKey = "";
  sfx("remove");
  drawTiles();
}

function shuffle() {
  if (screen !== "battle" || reviewTimer) return;
  startClock();
  const original = [...order], before = order.map(i => game.tiles[i].letter).join("");
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.map(i => game.tiles[i].letter).join("") === before) order = original.slice(1).concat(original[0]);
  sfx("remove");
  drawTiles(); setMessage("Les mêmes lettres, dans un autre ordre.");
}

function safeHint(word) {
  const translate = (VOCAB[word] ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  return translate && !translate.split(/[^A-Z]+/).includes(word);
}

function hint() {
  if (screen !== "battle" || reviewTimer) return;
  startClock();
  if (game.clueWord && hintLevel === 0) {
    hintLevel = 2; shownHints.add(game.clueWord);
    $("hint-text").textContent = "Le mot pour « " + VOCAB[game.clueWord] + " » commence par " + game.clueWord.slice(0, 2) + ".";
    updateTools(); return;
  }
  if (hintLevel === 1 && !game.usedWords.has(hintWord)) {
    hintLevel = 2;
    $("hint-text").textContent = "Une possibilité de " + hintWord.length + " lettres commence par " + hintWord[0] + " et signifie « " + VOCAB[hintWord] + " ».";
  } else {
    const possible = availableHints(game).filter(w => w.length >= 3 && (game.bossHp !== 1 ||
      w.length >= game.boss.finishLength || hitsWeakPoint(w, game)));
    const all = possible.filter(safeHint);
    if (!all.length) {
      const word = possible[0];
      $("hint-text").textContent = word ? "Une possibilité de " + word.length + " lettres commence par " + word[0] + "." : "Cherche une voyelle, puis ajoute les consonnes autour.";
      return;
    }
    hintWord = all.find(w => !shownHints.has(w) && w.length === game.boss.goalLength)
      ?? all.find(w => !shownHints.has(w)) ?? all[0];
    hintLevel = 1; shownHints.add(hintWord);
    $("hint-text").textContent = "Une possibilité de " + hintWord.length + " lettres signifie « " + VOCAB[hintWord] + " ».";
  }
  updateTools();
}

function fx(type, label, duration = 0) {
  const stage = $("stage-frame"); clearTimeout(effectTimer);
  stage.removeAttribute("data-fx"); void stage.offsetWidth;
  $("impact").textContent = label; stage.dataset.fx = type;
  if (duration) effectTimer = setTimeout(() => { stage.removeAttribute("data-fx"); $("impact").textContent = ""; }, duration);
}

function castEffect(move) {
  clearTimeout(attackTimer);
  if (move.kind === "hit") {
    const isCrit = move.weakHit || move.wordMultiplier > 1 || move.hasFire || move.word.length >= Math.max(5, game.boss.goalLength) || move.rareBonus >= 5;
    const kind = move.bossDefeated ? "clear" : !move.damage ? "guard" : isCrit ? "critical" : "hit";
    const prefix = move.wordMultiplier > 1 ? "MOT×" + move.wordMultiplier + " " : move.weakHit ? "◆ " : "";
    const label = !move.damage ? "Dernier PV protégé" : prefix + move.word + "  −" + move.damage;
    fx(kind, label, move.bossDefeated ? 0 : 880);
    sfx(move.bossDefeated ? "clear" : isCrit ? "critical" : "hit");
  }
  if (!move.bossDefeated && (move.counterDamage || move.shield || move.stunned)) {
    const counter = () => {
      const dead = game.status === "lost";
      if (move.stunned) {
        fx("stun", "⚡ Boss étourdi !", 860);
        sfx("shield");
      } else if (move.shield && move.counterDamage === 0) {
        fx("counter", "🛡️ Bloqué par Ollie !", 840);
        sfx("shield");
      } else {
        triggerShake();
        sfx("boss-hit");
        const shieldNote = move.shield ? "Bouclier · " : "";
        fx(dead ? "loss" : "counter", shieldNote + move.bossAttackName + "  −" + move.counterDamage + " PV", dead ? 0 : 920);
      }
    };
    if (move.kind === "hit") attackTimer = setTimeout(counter, 500);
    else counter();
  }
}

function scheduleReview(move) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches || comfort;
  const delay = reduced ? 0 : 620;
  if (delay === 0) {
    showReview(move);
  } else {
    syncClock();
    reviewTimer = setTimeout(() => {
      reviewTimer = null;
      showReview(move);
    }, delay);
  }
}

function attack() {
  if (screen !== "battle" || reviewTimer || selected.length < 2) return;
  if (missedKey) { setMessage("La lettre " + missedKey + " manque au tirage. Retire ou ajoute une lettre pour corriger ton mot."); return; }
  startClock();
  const m = submitWord(game, currentWord());
  if (m.unknownWord) {
    const token = "« " + m.word + " »";
    if (m.repeatedMiss) {
      setMessage(token + " a déjà été essayé sur ce tirage. Corrige tes lettres.", "error");
      return;
    }
    moves.push({ word: m.word });
    if (mode === "classroom") post("answer", { correct: false });
    updateHud();
    sfx("error");
    triggerShake();
    fx(game.status === "lost" ? "loss" : "counter", "−1 PV", game.status === "lost" ? 0 : 1000);
    if (game.status === "lost") {
      lastMove = m;
      clearDraft();
      scheduleReview(m);
      return;
    }
    if (m.scorePenalty > 0) {
      const score = $("score");
      clearTimeout(scoreTimer); score.classList.remove("score-penalty"); void score.offsetWidth;
      score.classList.add("score-penalty"); scoreTimer = setTimeout(() => score.classList.remove("score-penalty"), 900);
    }
    const points = m.scorePenalty ? " et −" + m.scorePenalty + (m.scorePenalty === 1 ? " point" : " points") : "";
    setMessage(token + " est absent du lexique. −1 PV" + points + ". Corrige ton mot avec les mêmes lettres.", "error");
    drawTiles();
    return;
  }
  if (m.kind !== "hit") {
    const messages = {
      duplicate: "Ce mot a déjà servi dans cette aventure. Essaie un autre mot.",
      invalid: "Ce mot ne figure pas dans le lexique du jeu. Tu peux modifier tes lettres.",
      unavailable: "Il manque une des lettres du mot dans ce tirage.",
    };
    sfx("error");
    setMessage(messages[m.kind] ?? "Le tour est terminé.", "error");
    return;
  }
  afterMove(m);
}

function buildTurnSummary(m) {
  if (m.kind === "redraw") {
    return "Nouveau tirage · " + game.boss.name + " lance " + m.bossAttackName + " (−" + m.counterDamage + " PV).";
  }
  const parts = [];
  if (m.finisherBlocked) {
    parts.push("Dernier PV protégé (il faut " + game.boss.finishLength + "+ lettres pour achever le boss)");
  } else {
    parts.push("« " + m.word + " » inflige " + damageLabel(m.damage));
  }
  if (m.healed > 0) parts.push("♥ +" + m.healed + " PV");
  if (m.stunned) parts.push("⚡ Boss étourdi (0 dégât subi !)");
  else if (m.shield && m.counterDamage === 0) parts.push("🛡️ Ollie bloque " + m.bossAttackName);
  else if (m.counterDamage > 0) parts.push(m.bossAttackName + " : −" + m.counterDamage + " PV");
  if (game.pendingBonus === "dw") parts.push("✨ Tuile MOT×2 gagnée !");
  return parts.join(" · ") + ".";
}

function afterMove(m) {
  moves.push({ word: m.kind === "hit" ? m.word : null });
  if (m.kind === "hit" && mode === "classroom") post("answer", { correct: true });
  lastMove = m;
  clearDraft();
  castEffect(m);

  // Only open the full review when the boss fight is over (boss defeated or troupe defeated).
  if (m.bossDefeated || game.status === "lost" || game.status === "won") {
    updateHud();
    scheduleReview(m);
    return;
  }

  // Stay seamlessly in live battle for the next turn!
  resetHints();
  order = game.tiles.map(t => t.id);
  remember(rackMemory, [[...game.rack].sort().join("")]);
  resetTurnClock(650);
  updateHud();
  drawTiles();
  showCast();
  updateTools();
  const warnKind = m.counterDamage > 0 && !m.shield ? "surge" : "";
  setMessage(buildTurnSummary(m), warnKind);
  sendHeight();
}

function wordEntry(word, fr, points) {
  const li = document.createElement("li"), name = document.createElement("b");
  li.dataset.word = word;
  name.lang = "en"; name.textContent = word; li.append(name);
  if (fr) { const meaning = document.createElement("span"); meaning.lang = "fr"; meaning.textContent = fr; li.append(meaning); }
  if (points != null) {
    const pts = document.createElement("small");
    pts.textContent = "+" + points + " pts";
    li.append(pts);
  }
  return li;
}

function renderReviewRack(rackIndex) {
  const rackObj = review.racks[rackIndex] ?? review.racks.at(-1);
  if (!rackObj) return;
  const container = $("review-rack");
  container.replaceChildren();
  for (const ch of rackObj.rack) {
    const tile = document.createElement("span");
    tile.dataset.letter = ch;
    tile.textContent = ch;
    if (ch === rackObj.weakLetter) {
      tile.dataset.weak = "true";
      tile.setAttribute("role", "img");
      tile.setAttribute("aria-label", ch + (rackObj.clueWord ? ", initiale du mot à traduire" : ", point faible"));
    }
    container.append(tile, document.createTextNode(" "));
  }
  $("review-rack-caption").textContent = "Tirage n°" + (rackObj.index + 1) + " sur " + review.racks.length
    + (rackObj.playedWord ? " (joué : " + rackObj.playedWord + ")" : "");
}

function traceWordOnReview(word, rackIndex, fr = "") {
  renderReviewRack(rackIndex);
  const rack = [...$("review-rack").querySelectorAll("[data-letter]")];
  for (const tile of rack) delete tile.dataset.step;
  for (const [i, ch] of [...word].entries()) {
    const tile = rack.find(el => el.dataset.letter === ch && !el.dataset.step);
    if (tile) tile.dataset.step = String(i + 1);
  }
  for (const b of $("review").querySelectorAll("[data-trace]")) {
    b.setAttribute("aria-pressed", String(b.dataset.trace === word));
  }
  const gloss = fr || VOCAB[word] || "";
  $("mini-lesson").textContent = word + (gloss ? " · " + gloss : "") + " — Tirage n°" + (rackIndex + 1) + " (les chiffres indiquent l’ordre des lettres).";
}

function previewNextAct() {
  const panel = $("next-act");
  panel.hidden = game.status !== "boss-cleared";
  if (panel.hidden) return;
  const current = game.boss, next = game.bosses[game.bossIndex + 1];
  const act = game.bossIndex + 2;
  $("next-heading").textContent = (act === game.bosses.length ? "Dernier acte" : "Acte " + act) + " · " + next.name;
  const changes = [];
  if (next.finishLength > current.finishLength) changes.push("Le coup final passe à " + next.finishLength + " lettres minimum.");
  if (next.weakness !== current.weakness) {
    changes.push(next.weakness === "translation"
      ? "Lors de ses Furies, traduis l’indice français pour parer intégralement ou finir."
      : "Lors de ses Furies, place la tuile ◆ dans un mot de 3+ lettres pour parer ou finir.");
  }
  changes.push("Attaque de base : " + damageLabel(next.hit) + " · Bouclier d’Ollie dès " + next.goalLength + " lettres.");
  $("next-tactic").textContent = changes.join(" ");
}

function renderAllReviewWords() {
  $("review-all-count").textContent = "(" + review.allVocab.length + " mots traduits)";
  const bandsEl = $("review-all-vocab");
  bandsEl.replaceChildren();

  const groups = [
    { label: "7 à 8 lettres", match: w => w.length >= 7 },
    { label: "6 lettres (MOT ×2)", match: w => w.length === 6 },
    { label: "5 lettres", match: w => w.length === 5 },
    { label: "4 lettres (L ×2)", match: w => w.length === 4 },
    { label: "3 lettres", match: w => w.length === 3 },
    { label: "2 lettres", match: w => w.length === 2 },
  ];

  for (const g of groups) {
    const items = review.allVocab.filter(entry => g.match(entry.word));
    if (!items.length) continue;
    const section = document.createElement("div");
    const heading = document.createElement("p");
    heading.className = "review-band-title";
    heading.textContent = g.label + " (" + items.length + ")";
    const cloud = document.createElement("div");
    cloud.className = "review-chip-cloud";
    for (const entry of items) {
      const chip = button("");
      chip.className = "vocab-chip";
      chip.dataset.trace = entry.word;
      chip.dataset.played = String(entry.played);
      chip.setAttribute("aria-pressed", "false");
      const b = document.createElement("b");
      b.lang = "en";
      b.textContent = (entry.played ? "✓ " : "") + entry.word;
      const span = document.createElement("span");
      span.lang = "fr";
      span.textContent = entry.fr;
      chip.append(b, span);
      chip.onclick = () => traceWordOnReview(entry.word, entry.rackIndex, entry.fr);
      cloud.append(chip);
    }
    section.append(heading, cloud);
    bandsEl.append(section);
  }

  const dictWrap = $("review-dict-wrap");
  dictWrap.open = false;
  dictWrap.hidden = review.otherValidWords.length === 0;
  $("review-dict-count").textContent = "(" + review.otherValidWords.length + ")";
  const dictCloud = $("review-dict-words");
  dictCloud.replaceChildren(...review.otherValidWords.map(entry => {
    const chip = button((entry.played ? "✓ " : "") + entry.word, "en");
    chip.className = "vocab-chip";
    chip.dataset.trace = entry.word;
    chip.dataset.played = String(entry.played);
    chip.setAttribute("aria-pressed", "false");
    chip.onclick = () => traceWordOnReview(entry.word, entry.rackIndex, "");
    return chip;
  }));
}

function showReview(move) {
  screen = "review"; review = move.review; syncClock();
  remember(discoveryMemory, review.suggestions.map(s => s.word));
  $("battle-controls").hidden = true; $("review").hidden = false;
  $("review-all-wrap").open = false;
  updateHud();
  const ended = game.status === "lost" || game.status === "won";
  if (ended) credit();

  $("review-title").textContent = move.bossDefeated
    ? "Bilan du combat · " + game.boss.name + " vaincu !"
    : "Bilan du combat";

  renderReviewRack(review.defaultRackIndex);

  const ownWords = review.played.map(p => {
    const row = wordEntry(p.word, p.fr, p.points);
    const name = row.firstElementChild, b = button("");
    b.dataset.trace = p.word; b.setAttribute("aria-pressed", "false");
    name.replaceWith(b); b.append(name);
    b.onclick = () => traceWordOnReview(p.word, p.rackIndex, p.fr);
    return row;
  });
  if (!ownWords.length) {
    const empty = document.createElement("li");
    empty.textContent = "Aucun mot validé sur ce combat.";
    ownWords.push(empty);
  }
  $("review-words").replaceChildren(...ownWords);

  $("review-suggestions").replaceChildren(...review.suggestions.map(s => {
    const row = wordEntry(s.word, s.fr, s.score);
    const name = row.firstElementChild, b = button("");
    b.dataset.trace = s.word; b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", "Repérer les lettres de " + s.word);
    name.replaceWith(b); b.append(name);
    b.onclick = () => traceWordOnReview(s.word, s.rackIndex, s.fr);
    return row;
  }));

  renderAllReviewWords();

  $("mini-lesson").textContent = "Touche un mot ci-dessus ou ouvre la liste complète (" + review.totalPossibleCount + " mots possibles sur ce combat) pour inspecter son tirage.";

  let outcome;
  if (move.mistakeDamage && game.status === "lost") outcome = "Mot refusé · la troupe perd son dernier PV.";
  else if (move.kind === "timeout" && game.status === "lost") outcome = "Sablier écoulé · " + game.boss.name + " terrasse la troupe.";
  else if (move.bossDefeated) outcome = game.boss.name + " est vaincu en " + review.racks.length + (review.racks.length > 1 ? " tours !" : " tour !");
  else outcome = game.boss.name + " l’emporte · il lui restait " + game.bossHp + " PV.";
  $("threat").textContent = outcome;

  $("review-note").textContent = move.bossDefeated
    ? "Bravo ! Découvre les meilleurs mots que tu aurais pu former sur ces " + review.racks.length + " tirages avant de passer à la suite."
    : "La troupe est tombée au combat. Voici les meilleurs mots faisables sur les tirages de cet acte.";
  $("review-note").classList.remove("blocked");

  previewNextAct();
  $("continue").hidden = false;
  $("continue").textContent = ended ? "Voir le résultat" : "Entrer dans l’acte suivant →";
  sendHeight();
  focusPanel($("review-title"));
}

function continueFromReview() {
  if (screen !== "review") return;
  clearTimeout(attackTimer); clearTimeout(effectTimer);
  if (game.status === "won" || game.status === "lost") { end(); return; }
  const newAct = game.status === "boss-cleared";
  if (newAct) { nextBoss(game); rememberEncounter(); }
  enterBattle(newAct ? "Acte suivant · la troupe récupère jusqu’à " + game.healBetween + " PV." : "");
  focusElement($("instruction"));
}

function credit() {
  if (savedResult) return;
  const totalBossHp = game.bosses.reduce((total, boss) => total + boss.hp, 0);
  const damageDealt = game.bosses.slice(0, game.bossIndex + 1).reduce((total, boss) => total + boss.hp, 0) - game.bossHp;
  savedResult = { won: game.status === "won", score: game.score, ms: Math.round(activeTime()), wordsFound: game.usedWords.size, damageDealt, totalBossHp };
  post("finish", { score: game.score, ms: savedResult.ms, initial, moves, rulesVersion: 3 });
}

function showBestiary() {
  const seen = new Set(readRecent(collectionMemory));
  const bosses = BOSS_ROSTER.filter(boss => seen.has(boss.id));
  $("collection-wrap").open = false;
  $("collection-count").textContent = bosses.length + " / " + BOSS_ROSTER.length;
  $("collection-list").replaceChildren(...bosses.map(boss => {
    const row = document.createElement("li");
    const portrait = document.createElement("img");
    portrait.src = bossArt.get(boss.id); portrait.alt = ""; portrait.loading = "lazy";
    const name = document.createElement("span"); name.textContent = boss.name; name.lang = "en";
    row.append(portrait, name);
    return row;
  }));
}

function end() {
  screen = "ending"; syncClock(); credit();
  $("review").hidden = true; $("ending").hidden = false;
  $("end-title").textContent = savedResult.won ? "Curtain Call!" : "Encore?";
  const actCount = game.bosses.length;
  $("end-progress").textContent = savedResult.won
    ? "Parcours terminé · " + actCount + " boss vaincus."
    : "Acte " + (game.bossIndex + 1) + " sur " + actCount + " atteint · " + game.bossesCleared + (game.bossesCleared > 1 ? " boss vaincus." : " boss vaincu.");
  $("end-score").textContent = number.format(savedResult.score); $("end-time").textContent = clock(savedResult.ms);
  const { wordsFound } = savedResult;
  $("reward-note").textContent = wordsFound + (wordsFound > 1 ? " mots validés · " : " mot validé · ")
    + savedResult.damageDealt + " / " + savedResult.totalBossHp + " PV retirés aux boss"
    + (game.maxCombo >= 2 ? " · Série max : " + game.maxCombo : "") + ".";
  renderReceipt();
  showBestiary();
  focusPanel($("end-title"));
}

function renderReceipt() {
  const state = receipt?.state ?? (mode === "account" ? "saving" : mode);
  const saved = state === "saved", privateGame = state === "guest" || state === "classroom";
  $("end-gold").textContent = saved ? number.format(receipt.rewards.goldEarned) : privateGame ? "0" : "—";
  $("end-xp").textContent = saved ? number.format(receipt.rewards.xpEarned) : privateGame ? "0" : "—";
  $("wallet").dataset.state = state;
  let note;
  if (saved) {
    note = receipt.rewards.reduced ? "Score enregistré. Quota du jour atteint, XP au quart et 0 pièce." : "Score enregistré sur ton compte.";
    if (receipt.isNewGlobalBest) note += " Nouveau record du classement !";
    else if (receipt.isNewPersonalBest) note += " Nouveau record personnel !";
    if (receipt.dailyChallenge?.bonusGranted) note += " Défi du jour réussi · bonus de " + receipt.dailyChallenge.goldBonus + " pièces et " + receipt.dailyChallenge.xpBonus + " XP.";
  } else if (state === "guest") note = "Partie en invité. Connecte-toi avant de jouer pour gagner de l’or et de l’expérience et entrer au classement.";
  else if (state === "classroom") note = "Partie de classe. Tes réponses comptent pour le direct.";
  else if (state === "error") note = receipt.error;
  else note = "Enregistrement du score…";
  $("wallet").textContent = note;
  const records = [];
  if (saved && Number.isInteger(receipt.personalBest)) records.push("Meilleur score " + number.format(receipt.personalBest));
  if (saved && Number.isInteger(receipt.bestBosses)) records.push(receipt.bestBosses + " / " + game.bosses.length + " boss");
  if (saved && Number.isFinite(receipt.fastestWinMs)) records.push("Victoire la plus rapide " + clock(receipt.fastestWinMs));
  $("record").textContent = records.length ? levelNames[game.difficulty] + " · " + records.join(" · ") : "";
  $("retry-save").hidden = !(state === "error" && receipt.retryable);
  $("ranking-link").hidden = !saved;
  $("ranking-link").href = "/leaderboard?game=inkbound-arena&difficulty=" + ({ beginner:"easy", intermediate:"medium", advanced:"hard" })[game.difficulty];
  $("again").disabled = state === "saving";
  $("change-level").disabled = state === "saving";
}

$("retry-save").onclick = () => {
  receipt = null; renderReceipt(); post("retry");
};
$("tiles").onclick = event => {
  const b = event.target.closest("[data-tile]");
  if (b && !b.disabled) put(Number(b.dataset.tile), event.detail === 0);
};
$("word").onclick = event => {
  const b = event.target.closest("[data-at]");
  if (!b) return;
  const i = Number(b.dataset.at);
  remove(i);
  if (event.detail === 0) ($("word").querySelector("button") ?? $("tiles").querySelector("button:not(:disabled)"))?.focus();
};
$("erase").onclick = () => { if (selected.length) remove(selected.length - 1); };
$("attack").onclick = attack; $("shuffle").onclick = shuffle; $("hint").onclick = hint;
$("draw").onclick = () => { if (screen === "battle" && !reviewTimer) { startClock(); afterMove(redraw(game)); } };
$("continue").onclick = continueFromReview;
document.querySelector(".difficulty-picker").addEventListener("change", showSelectedChallenge);
$("start-run").onclick = () => requestStart(document.querySelector('input[name="difficulty"]:checked').value);
$("again").onclick = () => requestStart(game.difficulty);
$("change-level").onclick = () => { setup(); focusPanel($("setup-title")); };
$("setup-all-rules").onclick = $("rules").onclick = () => { $("rules-dialog").showModal(); syncClock(); };
$("close-rules").onclick = () => $("rules-dialog").close();
$("rules-dialog").addEventListener("close", syncClock);
$("comfort").onclick = () => {
  comfort = !comfort;
  document.body.classList.toggle("comfort", comfort);
  $("comfort").setAttribute("aria-pressed", String(comfort));
};
$("sound").onclick = () => {
  soundEnabled = !soundEnabled;
  $("sound").setAttribute("aria-pressed", String(soundEnabled));
  $("sound").textContent = soundEnabled ? "Son" : "Muet";
  if (soundEnabled) sfx("tile", 3);
};

document.addEventListener("visibilitychange", syncClock);
document.addEventListener("pointerdown", () => { keyTyping = false; });
document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey || $("rules-dialog").open) return;
  if (screen === "review" && event.key === "Enter" && !event.target.closest("button,summary")) {
    event.preventDefault(); if (!event.repeat) continueFromReview(); return;
  }
  if (screen !== "battle" || reviewTimer) return;
  if (event.key === "Tab") { keyTyping = false; return; }
  if (event.key === "Enter" && (keyTyping || !event.target.closest("button,summary"))) { event.preventDefault(); keyTyping = false; attack(); return; }
  if (event.key === "Backspace") { event.preventDefault(); keyTyping = true; if (selected.length) remove(selected.length - 1); return; }
  if (!/^[a-z]$/i.test(event.key) || event.repeat) return;
  const ch = event.key.toUpperCase();
  // Prefer available tile with highest arcade bonus when typing on keyboard!
  const candidates = order.filter(i => game.tiles[i].letter === ch && !selected.includes(i));
  candidates.sort((a, b) => Boolean(game.tiles[b].bonus) - Boolean(game.tiles[a].bonus));
  const id = candidates[0];
  event.preventDefault(); keyTyping = true;
  if (id === undefined) { missedKey = ch; setMessage("Aucun " + ch + " disponible. Tu peux retirer une lettre du mot."); return; }
  put(id);
});

$("dictionary-info").textContent = LEXICON_NAME + " · " + number.format(WORD_COUNT) + " vrais mots anglais acceptés (2 à 8 lettres).";

function sendHeight() {
  post("resize", { screen, height: Math.ceil(document.body.getBoundingClientRect().height) });
}

window.addEventListener("message", event => {
  const message = event.data;
  if (event.origin !== location.origin || event.source !== window.parent || message?.channel !== channel) return;
  if (message.type === "configure") {
    if (!mode) {
      mode = message.mode;
      const wide = window.parent.matchMedia("(min-width: 980px), (orientation: landscape) and (max-height: 560px)");
      const fitStage = () => document.documentElement.classList.toggle("wide-stage", wide.matches);
      fitStage();
      wide.addEventListener("change", fitStage);
      storageScope = "englishquest.site.arena." + message.storageScope;
      $("start-run").disabled = false;
      $("collection-scope").textContent = mode === "classroom" ? "Rencontres de ce direct." : "Rencontres conservées sur cet appareil.";
      if (mode === "classroom") requestStart("beginner");
    }
    post("configured");
    sendHeight(); return;
  }
  if (message.type === "return-to-setup" && mode !== "classroom" && (screen === "battle" || screen === "review")) {
    post("abandon");
    runId = null;
    setup();
    sendHeight();
    focusPanel($("setup-title"));
    return;
  }
  if (message.runId !== runId) return;
  if (message.type === "started" && requestedDifficulty) begin(message.sessionId);
  if (message.type === "start-failed" && requestedDifficulty) {
    requestedDifficulty = null; $("start-run").disabled = false;
    $("start-status").textContent = "Impossible d’ouvrir la partie sur ton compte. Réessaie ou actualise la page si tu as changé de compte.";
  }
  if (message.type === "receipt") {
    receipt = message;
    if (screen === "ending") renderReceipt();
  }
});

if (window.parent === window) {
  location.replace("/play/inkbound-arena");
} else {
  setInterval(() => { updateTime(); tickTurnClock(); }, 150);
  setup();
  new ResizeObserver(sendHeight).observe(document.body);
  post("ready");
}
