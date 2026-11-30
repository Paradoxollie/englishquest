import { campaignStages, createRun, submitWord, redraw, nextBoss, availableHints, hitsWeakPoint, RACK_MEMORY_LIMIT, BOSS_MEMORY_LIMIT, BOSS_ROSTER } from "./battle.mjs";
import { arenaSessionRng } from "./session-rng.mjs";
import { LEXICON_NAME, WORD_COUNT } from "./lexicon.mjs";
import { VOCAB } from "./vocab.mjs";

const $ = id => document.getElementById(id);
const number = new Intl.NumberFormat("fr-FR");
const channel = "englishquest-inkbound-v1";
let mode, storageScope, requestedDifficulty, initial, moves, receipt;
const keyFor = key => storageScope + "." + key;
function post(type, data = {}) {
  window.parent.postMessage({channel, type, runId, ...data},location.origin);
}
const rackMemory = {key:"englishquest.inkbound-arena.recent-racks.v2", limit:RACK_MEMORY_LIMIT, pattern:/^[A-Z]{6,8}$/, values:[]};
const discoveryMemory = {key:"englishquest.inkbound-arena.discoveries.v2", limit:96, pattern:/^[A-Z]{2,8}$/, values:[]};
const encounterMemoryKey = "englishquest.inkbound-arena.encounters.v1";
const collectionMemory = {key:"englishquest.inkbound-arena.bestiary.v1", limit:BOSS_ROSTER.length, pattern:/^[a-z]+$/, values:[]};
let recentEncounters = [];
let encounterStorageAvailable = true;
const bossArt = new Map([...$("boss-art").content.querySelectorAll("img")].map(image => [image.dataset.bossId,image.getAttribute("src")]));
const levelNames = {beginner:"Beginner",intermediate:"Intermediate",advanced:"Advanced"};
let game, screen = "setup", selected = [], order = [], review = null, lastMove = null;
let elapsed = 0, activeFrom = null, started = false, lastTick = -1;
let runId, savedResult = null, comfort = false;
let attackTimer, effectTimer, scoreTimer, hintWord = "", hintLevel = 0, shownHints = new Set(), missedKey = "";
let keyTyping = false;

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
  try { if (mode !== "classroom") localStorage.setItem(keyFor(memory.key),JSON.stringify(memory.values)); } catch { /* Kept for this session. */ }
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
  remember(collectionMemory,[game.boss.id]);
  recentEncounters = [...encounteredBosses(), game.boss.id].slice(-BOSS_MEMORY_LIMIT);
  if (encounterStorageAvailable && mode !== "classroom") {
    try { localStorage.setItem(keyFor(encounterMemoryKey),JSON.stringify(recentEncounters)); } catch { encounterStorageAvailable = false; }
  }
}

function activeTime() {
  return elapsed + (activeFrom === null ? 0 : performance.now() - activeFrom);
}
function clock(ms) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2,"0");
}
function syncClock() {
  const now = performance.now();
  if (activeFrom !== null) { elapsed += now - activeFrom; activeFrom = null; }
  if (screen === "battle" && started && !document.hidden && !$("rules-dialog").open) activeFrom = now;
  updateTime();
}
function updateTime() {
  const sec = Math.floor(activeTime() / 1000);
  if (sec !== lastTick) { $("timer").textContent = clock(sec * 1000); lastTick = sec; }
}
function startClock() {
  if (!started) {started = true;syncClock();}
}
function focusElement(el) {
  if (el.tagName !== "BUTTON") el.tabIndex = -1;
  el.focus({preventScroll:true});
}
function focusPanel(el) {
  focusElement(el);
  if (el.getBoundingClientRect().top < 0 || el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({block:"nearest"});
}
function button(text, language) {
  const b = document.createElement("button"); b.type = "button"; b.textContent = text;
  if (language) b.lang = language;
  return b;
}
function setMessage(text,kind = "") {
  $("status").textContent = text;$("status").dataset.kind = kind;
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
  $("chapter").textContent = levelNames[game.difficulty] + " · Act " + (game.bossIndex+1) + " / " + game.bosses.length + " · " + game.boss.arena;
  $("boss-name").textContent = game.boss.name;
  $("player-hp").textContent = game.playerHp + " / " + game.maxPlayerHp;
  $("boss-hp").textContent = game.bossHp + " / " + game.boss.hp;
  $("player-bar").max = game.maxPlayerHp;$("player-bar").value = game.playerHp;
  $("boss-bar").max = game.boss.hp;$("boss-bar").value = game.bossHp;
  $("score").textContent = number.format(game.score);
  $("stage-frame").dataset.boss = game.boss.id;
  $("stage-frame").dataset.encounter = game.boss.id;
  showBoss(game.boss.id);
  $("sterne-actor").hidden = game.bossIndex === 0;
  $("ollie-actor").hidden = game.bossIndex < 2 && !lastMove?.shield;
  $("artboard").setAttribute("aria-label","Maya et Sam sur la scène face à " + game.boss.name + ". La troupe a " + game.playerHp + " points de vie, l’adversaire " + game.bossHp + ".");
  if (screen === "battle") {
    const left = game.untilCounter;
    $("threat").textContent = game.boss.attack + (left === 1 ? " au prochain mot" : " dans " + left + " mots") + " · " + damageLabel(game.boss.hit);
  }
}
function currentWord() {return selected.map(id => game.tiles[id].letter).join("");}
function drawTiles(refocus = false) {
  const used = new Set(selected);
  $("tiles").replaceChildren(...order.map(id => {
    const t = game.tiles[id], b = button("","en"), face = document.createElement("span"), value = document.createElement("small");
    face.textContent = t.letter; value.textContent = t.value;b.append(face,value);
    b.dataset.letter = t.letter;b.dataset.tile = String(id);b.disabled = used.has(id);
    const weak = t.letter === game.weakLetter;
    if (weak) b.dataset.weak = "true";
    b.setAttribute("aria-label",t.letter + ", " + t.value + (t.value > 1 ? " points" : " point") + (weak ? (game.clueWord ? ", initiale du mot à traduire" : ", point faible") : ""));
    return b;
  }));
  const word = $("word");word.replaceChildren();
  if (selected.length) {
    selected.forEach((id,i) => {
      const ch = game.tiles[id].letter, b = button(ch,"en");
      b.dataset.at = String(i);b.setAttribute("aria-label","Retirer " + ch + " en position " + (i+1));word.append(b);
    });
  }
  $("attack").disabled = selected.length < 2;$("erase").disabled = !selected.length;
  if (refocus) ($("tiles").querySelector("button:not(:disabled)") ?? $("attack")).focus({preventScroll:true});
}
function showCast() {
  const entries = game.history.slice().reverse();
  $("word-count").textContent = "(" + entries.length + ")";
  $("words").replaceChildren(...entries.map(h => {
    const item = document.createElement("li");item.textContent = h.word;item.lang = "en";item.title = h.fr || h.word;return item;
  }));
}
function updateTools() {
  $("instruction").textContent = game.bossHp === 1 ? "Il reste 1 PV au boss." : "Compose un mot anglais.";
  $("finisher-rule").textContent = (game.weakLetter ? "Dernier coup habituel : " : "Dernier coup : ") + game.boss.finishLength + " lettres minimum.";
  $("finisher-rule").classList.toggle("last-hp",game.bossHp === 1);
  const weak = $("weak-rule");
  weak.hidden = !game.weakLetter;
  if (game.clueWord) {
    weak.textContent = "Traduis « " + VOCAB[game.clueWord] + " » (" + game.clueWord.length + " lettres, initiale ◆ " + game.weakLetter + ") pour finir le boss ou bloquer jusqu’à 2 dégâts.";
  } else {
    weak.textContent = game.weakLetter ? "◆ " + game.weakLetter + " · Dès 3 lettres avec " + game.weakLetter + ", tu peux finir le boss ou bloquer jusqu’à 2 dégâts." : "";
  }
  $("bonus").textContent = "Dès " + game.boss.goalLength + " lettres : +2 en attaque" + (game.untilCounter === 1 ? " et bouclier contre la riposte." : ".");
  $("draw").textContent = "Renouveler (−" + game.boss.hit + " PV)";
  $("hint").textContent = hintLevel === 0 ? "Un indice" : hintLevel === 1 ? "Première lettre" : "Un autre indice";
}
function clearDraft() { selected = [];missedKey = "";keyTyping = false; }
function resetHints() {hintWord = "";hintLevel = 0;shownHints = new Set();$("hint-text").textContent = "";}
function enterBattle(message = "") {
  screen = "battle";review = null;lastMove = null;
  $("setup").hidden = true;$("battle-controls").hidden = false;$("ending").hidden = true;$("review").hidden = true;
  clearDraft();resetHints();order = game.tiles.map(t => t.id);
  remember(rackMemory, [[...game.rack].sort().join("")]);
  updateHud();drawTiles();showCast();updateTools();setMessage(message);
  $("stage-frame").removeAttribute("data-fx");$("impact").textContent = "";syncClock();
  sendHeight();
}
function setup() {
  clearTimeout(attackTimer);clearTimeout(effectTimer);
  screen = "setup";
  for (const option of document.querySelectorAll(".difficulty-option")) {
    const stages = campaignStages(option.querySelector("input").value);
    option.querySelector(".boss-count").textContent = stages.length + " boss";
    option.querySelector(".finish-range").textContent = "De " + stages[0].finishLength + " à " + stages[stages.length-1].finishLength + " lettres minimum";
  }
  $("setup").hidden = false;
  for (const id of ["battle-controls","ending","review"]) $(id).hidden = true;
  const frame = $("stage-frame");
  for (const name of ["fx","boss","encounter"]) delete frame.dataset[name];
  frame.dataset.boss = "moth";
  $("impact").textContent = "";$("chapter").textContent = "";
  $("artboard").setAttribute("aria-label","Maya et Sam accueillent la troupe sur la scène du théâtre.");
  for (const id of ["sterne-actor","ollie-actor"]) $(id).hidden = true;
  showBoss("moth");
  syncClock();
}
function requestStart(difficulty) {
  if (requestedDifficulty || !mode) return;
  if (screen === "ending") {
    setup();
    document.querySelector('input[name="difficulty"][value="'+difficulty+'"]').checked = true;
  }
  requestedDifficulty = difficulty;
  runId = crypto.randomUUID();
  $("start-run").disabled = true;
  $("start-status").textContent = mode === "account" ? "Ouverture de ta partie…" : "";
  post("begin",{difficulty});
}
function begin(sessionId) {
  const difficulty = requestedDifficulty;
  requestedDifficulty = null;
  clearTimeout(attackTimer);clearTimeout(effectTimer);
  initial = {recentRackKeys:[...readRecent(rackMemory)], recentSuggestions:[...readRecent(discoveryMemory)], recentBossIds:[...encounteredBosses()]};
  game = createRun({...initial,difficulty,rng:sessionId ? arenaSessionRng(sessionId) : Math.random});
  moves = [];receipt = null;
  $("start-run").disabled = false;$("start-status").textContent = "";
  $("played").open = false;
  rememberEncounter();
  elapsed = 0;started = false;activeFrom = null;lastTick = -1;savedResult = null;enterBattle();
  focusElement($("instruction"));
}
function put(id,keyboard = false) {
  if (screen !== "battle" || selected.includes(id)) return;
  if ($("status").dataset.kind === "error") setMessage("");
  startClock();selected.push(id);missedKey = "";drawTiles(keyboard);
}
function remove(at) {
  if (screen !== "battle") return;
  if ($("status").dataset.kind === "error") setMessage("");
  selected.splice(at,1);missedKey = "";drawTiles();
}
function shuffle() {
  if (screen !== "battle") return;
  startClock();
  const original = [...order], before = order.map(i => game.tiles[i].letter).join("");
  for (let i = order.length-1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));[order[i],order[j]] = [order[j],order[i]];
  }
  if (order.map(i => game.tiles[i].letter).join("") === before) order = original.slice(1).concat(original[0]);
  drawTiles();setMessage("Les mêmes lettres, dans un autre ordre.");
}
function safeHint(word) {
  const translate = (VOCAB[word] ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
  return translate && !translate.split(/[^A-Z]+/).includes(word);
}
function hint() {
  if (screen !== "battle") return;
  startClock();
  if (game.clueWord && hintLevel === 0) {
    hintLevel = 2;shownHints.add(game.clueWord);
    $("hint-text").textContent = "Le mot pour « " + VOCAB[game.clueWord] + " » commence par " + game.clueWord.slice(0,2) + ".";
    updateTools();return;
  }
  if (hintLevel === 1 && !game.usedWords.has(hintWord)) {
    hintLevel = 2;
    $("hint-text").textContent = "Une possibilité de " + hintWord.length + " lettres commence par " + hintWord[0] + " et signifie « " + VOCAB[hintWord] + " ».";
  } else {
    const possible = availableHints(game).filter(w => w.length >= 3 && (game.bossHp !== 1 ||
      w.length >= game.boss.finishLength || hitsWeakPoint(w,game)));
    const all = possible.filter(safeHint);
    if (!all.length) {
      const word = possible[0];
      $("hint-text").textContent = word ? "Une possibilité de " + word.length + " lettres commence par " + word[0] + "." : "Cherche une voyelle, puis ajoute les consonnes autour.";
      return;
    }
    hintWord = all.find(w => !shownHints.has(w) && w.length === game.boss.goalLength)
      ?? all.find(w => !shownHints.has(w)) ?? all[0];
    hintLevel = 1;shownHints.add(hintWord);
    $("hint-text").textContent = "Une possibilité de " + hintWord.length + " lettres signifie « " + VOCAB[hintWord] + " ».";
  }
  updateTools();
}
function fx(type,label,duration = 0) {
  const stage = $("stage-frame");clearTimeout(effectTimer);
  stage.removeAttribute("data-fx");void stage.offsetWidth;
  $("impact").textContent = label;stage.dataset.fx = type;
  if (duration) effectTimer = setTimeout(() => {stage.removeAttribute("data-fx");$("impact").textContent = "";},duration);
}
function castEffect(move) {
  clearTimeout(attackTimer);
  if (move.kind === "hit") {
    const kind = move.bossDefeated ? "clear" : !move.damage ? "guard" : move.weakHit || move.word.length >= Math.max(5,game.boss.goalLength) || move.rareBonus >= 5 ? "critical" : "hit";
    const label = !move.damage ? "Dernier PV" : (move.weakHit ? "◆ " : "") + move.word + "  −" + move.damage;
    fx(kind,label,move.bossDefeated ? 0 : 870);
  }
  if (move.counterDamage || move.shield) {
    const counter = () => {
      const dead = game.status === "lost";
      fx(dead ? "loss" : "counter",move.shield ? "Bouclier · −" + move.counterDamage + " PV" : "−" + move.counterDamage + " PV",dead ? 0 : 840);
    };
    if (move.kind === "hit") attackTimer = setTimeout(counter,540);else counter();
  }
}
function attack() {
  if (screen !== "battle" || selected.length < 2) return;
  if (missedKey) {setMessage("La lettre " + missedKey + " manque au tirage. Retire ou ajoute une lettre pour corriger ton mot.");return;}
  startClock();
  const m = submitWord(game,currentWord());
  if (m.unknownWord) {
    const token = "« " + m.word + " »";
    if (m.repeatedMiss) {
      setMessage(token + " a déjà été essayé sur ce tirage. Corrige tes lettres.","error");
      return;
    }
    moves.push({word:m.word});
    if (mode === "classroom") post("answer",{correct:false});
    updateHud();
    fx(game.status === "lost" ? "loss" : "counter","−1 PV",game.status === "lost" ? 0 : 1000);
    if (game.status === "lost") {
      lastMove = m;
      clearDraft();
      showReview(m);
      return;
    }
    if (m.scorePenalty > 0) {
      const score = $("score");
      clearTimeout(scoreTimer);score.classList.remove("score-penalty");void score.offsetWidth;
      score.classList.add("score-penalty");scoreTimer = setTimeout(() => score.classList.remove("score-penalty"),900);
    }
    const points = m.scorePenalty ? " et −" + m.scorePenalty + (m.scorePenalty === 1 ? " point" : " points") : "";
    setMessage(token + " est absent du lexique. −1 PV" + points + ". Corrige ton mot avec les mêmes lettres.","error");
    return;
  }
  if (m.kind !== "hit") {
    const messages = {duplicate:"Ce mot a déjà servi dans cette aventure. Essaie un autre ordre ou un autre mot.",
      invalid:"Ce mot ne figure pas dans le lexique du jeu. Tu peux modifier tes lettres.",
      unavailable:"Il manque une des lettres du mot dans ce tirage."};
    setMessage(messages[m.kind] ?? "Le tour est terminé.","error");return;
  }
  afterMove(m);
}
function afterMove(m) {
  moves.push({word:m.kind === "hit" ? m.word : null});
  if (m.kind === "hit" && mode === "classroom") post("answer",{correct:true});
  lastMove = m;clearDraft();castEffect(m);
  showReview(m);
}
function wordEntry(word,fr,points) {
  const li = document.createElement("li"), name = document.createElement("b");li.dataset.word = word;
  name.lang = "en";name.textContent = word;li.append(name);
  if (fr) {const meaning = document.createElement("span");meaning.lang = "fr";meaning.textContent = fr;li.append(meaning);}
  if (points != null) li.title = "+" + points + " points";
  return li;
}
function traceSuggestion(word) {
  const rack = [...$("review-rack").querySelectorAll("[data-letter]")];
  for (const tile of rack) delete tile.dataset.step;
  for (const [i,ch] of [...word].entries()) {
    const tile = rack.find(el => el.dataset.letter === ch && !el.dataset.step);
    if (tile) tile.dataset.step = String(i+1);
  }
  for (const b of $("review-suggestions").querySelectorAll("button")) b.setAttribute("aria-pressed",String(b.dataset.trace === word));
  let explanation = "Les chiffres indiquent l’ordre des lettres.";
  if (lastMove.finisherBlocked) {
    const canFinish = word.length >= game.boss.finishLength || hitsWeakPoint(word,lastMove);
    explanation = canFinish ? "Ce mot aurait permis de porter le dernier coup." : "Ce mot aurait laissé le boss à 1 PV.";
  }
  $("mini-lesson").textContent = word + " · " + VOCAB[word] + ". " + explanation;
}
function previewNextAct() {
  const panel = $("next-act");
  panel.hidden = game.status !== "boss-cleared";
  if (panel.hidden) return;
  const current = game.boss, next = game.bosses[game.bossIndex+1];
  const act = game.bossIndex + 2;
  $("next-heading").textContent = (act === game.bosses.length ? "Dernier acte" : "Acte " + act) + " · " + next.name;
  const changes = [];
  if (next.finishLength > current.finishLength) changes.push("Le dernier coup passe à " + next.finishLength + " lettres.");
  if (next.weakness !== current.weakness) {
    changes.push(next.weakness === "translation"
      ? "Avant une riposte, tu pourras aussi traduire l’indice pour parer ou finir."
      : "Avant une riposte, cherche un mot d’au moins 3 lettres avec la tuile ◆ pour parer ou finir.");
  }
  if (!changes.length) {
    changes.push("Première riposte après " + next.interval + (next.interval === 1 ? " mot." : " mots.")
      + " Un mot de " + next.goalLength + " lettres ou plus activera le bouclier à ce moment-là.");
  }
  $("next-tactic").textContent = changes.join(" ");
}
function showReview(move) {
  screen = "review";review = move.review;syncClock();
  remember(discoveryMemory,review.suggestions.map(s => s.word));
  $("battle-controls").hidden = true;$("review").hidden = false;
  updateHud();
  const ended = game.status === "lost" || game.status === "won";
  if (ended) credit();
  $("review-title").textContent = "Word review";
  // Keep the player's last arrangement, including any free shuffle.
  const rack = $("review-rack");rack.replaceChildren();
  for (const id of order) {
    const tile = document.createElement("span");tile.dataset.letter = review.rack[id];tile.textContent = review.rack[id];
    if (review.rack[id] === move.weakLetter) {
      tile.dataset.weak = "true";tile.setAttribute("role","img");tile.setAttribute("aria-label",review.rack[id] + (move.clueWord ? ", initiale du mot à traduire" : ", point faible"));
    }
    rack.append(tile,document.createTextNode(" "));
  }
  const ownWords = review.found.map(w => wordEntry(w,VOCAB[w],game.history.find(h => h.word === w)?.points));
  if (!ownWords.length) {const empty = document.createElement("li");empty.textContent = "Aucun mot joué.";ownWords.push(empty);}
  $("review-words").replaceChildren(...ownWords);
  $("review-suggestions").replaceChildren(...review.suggestions.map(s => {
    const row = wordEntry(s.word,s.fr), name = row.firstElementChild, b = button("");
    b.dataset.trace = s.word;b.setAttribute("aria-pressed","false");b.setAttribute("aria-label","Repérer les lettres de " + s.word);
    name.replaceWith(b);b.append(name);b.onclick = () => traceSuggestion(s.word);
    return row;
  }));
  if (move.clueWord && !move.weakHit) {
    $("mini-lesson").textContent = "« " + VOCAB[move.clueWord] + " » donnait " + move.clueWord + ". Touche le mot pour repérer ses lettres.";
  } else {
    $("mini-lesson").textContent = move.finisherBlocked ? "Touche un mot proposé pour voir s’il aurait pu vaincre le boss." : "Touche un mot proposé pour repérer ses lettres dans le tirage.";
  }
  let outcome;
  if (move.mistakeDamage) outcome = "Mot refusé · la troupe perd son dernier PV.";
  else if (move.bossDefeated) outcome = game.boss.name + " est vaincu !";
  else if (move.shield) outcome = "Ollie bloque " + damageLabel(Math.min(2,game.boss.hit)) + (move.counterDamage ? " · −" + move.counterDamage + " PV." : " · Troupe indemne !");
  else if (move.countered || move.counterDamage) outcome = game.boss.attack + " · −" + move.counterDamage + " PV.";
  else if (move.finisherBlocked) outcome = "Dernier PV protégé.";
  else outcome = "Coup porté · " + game.bossHp + (game.bossHp === 1 ? " PV restant pour " : " PV restants pour ") + game.boss.name + ".";
  $("threat").textContent = outcome;
  let note = move.mistakeDamage ? "« " + move.word + " » est absent du lexique. Voici des mots que tu pouvais former." : "Tirage rendu.";
  if (move.kind === "hit") {
    note = (move.weakHit ? "Point faible touché · " : "") + "+" + move.points + " points · " + damageLabel(move.damage) + ".";
    if (move.finisherBlocked) {
      note = "Mot accepté" + (move.points ? " · +" + move.points + " points" : " · 0 point") + (move.damage ? " · " + damageLabel(move.damage) : "") + ". Le boss reste à 1 PV. "
        + "Pour le dernier coup, il fallait " + game.boss.finishLength + " lettres minimum"
        + (move.clueWord ? " ou la traduction demandée" : move.weakLetter ? ", ou au moins 3 avec ◆ " + move.weakLetter : "") + ".";
    }
  }
  $("review-note").textContent = note;
  $("review-note").classList.toggle("blocked",!!move.finisherBlocked);
  previewNextAct();
  $("continue").hidden = false;$("continue").textContent = ended ? "Voir le résultat" : move.bossDefeated ? "Entrer dans l’acte suivant →" : "Tirage suivant →";
  sendHeight();
  focusPanel($("review-title"));
}
function continueFromReview() {
  if (screen !== "review") return;
  clearTimeout(attackTimer);clearTimeout(effectTimer);
  if (game.status === "won" || game.status === "lost") {end();return;}
  const newAct = game.status === "boss-cleared";
  if (newAct) {nextBoss(game);rememberEncounter();}
  enterBattle(newAct ? "Acte suivant · la troupe récupère jusqu’à " + game.healBetween + " PV." : "");focusElement($("instruction"));
}
function credit() {
  if (savedResult) return;
  const totalBossHp = game.bosses.reduce((total,boss) => total+boss.hp,0);
  const damageDealt = game.bosses.slice(0,game.bossIndex+1).reduce((total,boss) => total+boss.hp,0) - game.bossHp;
  savedResult = {won:game.status === "won", score:game.score, ms:Math.round(activeTime()), wordsFound:game.usedWords.size, damageDealt,totalBossHp};
  post("finish",{score:game.score, ms:savedResult.ms, initial, moves, rulesVersion:2});
}
function showBestiary() {
  const seen = new Set(readRecent(collectionMemory));
  const bosses = BOSS_ROSTER.filter(boss => seen.has(boss.id));
  $("collection-wrap").open = false;
  $("collection-count").textContent = bosses.length + " / " + BOSS_ROSTER.length;
  $("collection-list").replaceChildren(...bosses.map(boss => {
    const row = document.createElement("li");
    const portrait = document.createElement("img");
    portrait.src = bossArt.get(boss.id);portrait.alt = "";portrait.loading = "lazy";
    const name = document.createElement("span");name.textContent = boss.name;name.lang = "en";
    row.append(portrait,name);
    return row;
  }));
}
function end() {
  screen = "ending";syncClock();credit();
  $("review").hidden = true;$("ending").hidden = false;
  $("end-title").textContent = savedResult.won ? "Curtain Call!" : "Encore?";
  const actCount = game.bosses.length;
  $("end-progress").textContent = savedResult.won
    ? "Parcours terminé · " + actCount + " boss vaincus."
    : "Acte " + (game.bossIndex+1) + " sur " + actCount + " atteint · " + game.bossesCleared + (game.bossesCleared > 1 ? " boss vaincus." : " boss vaincu.");
  $("end-score").textContent = number.format(savedResult.score);$("end-time").textContent = clock(savedResult.ms);
  const {wordsFound} = savedResult;
  $("reward-note").textContent = wordsFound + (wordsFound > 1 ? " mots validés · " : " mot validé · ")
    + savedResult.damageDealt + " / " + savedResult.totalBossHp + " PV retirés aux boss.";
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
  $("ranking-link").href = "/leaderboard?game=inkbound-arena&difficulty=" + ({beginner:"easy",intermediate:"medium",advanced:"hard"})[game.difficulty];
  $("again").disabled = state === "saving";
  $("change-level").disabled = state === "saving";
}
$("retry-save").onclick = () => {
  receipt = null;renderReceipt();post("retry");
};
$("tiles").onclick = event => {
  const b = event.target.closest("[data-tile]");if (b && !b.disabled) put(Number(b.dataset.tile),event.detail === 0);
};
$("word").onclick = event => {
  const b = event.target.closest("[data-at]");if (!b) return;const i = Number(b.dataset.at);remove(i);
  if (event.detail === 0) ($("word").querySelector("button") ?? $("tiles").querySelector("button:not(:disabled)"))?.focus();
};
$("erase").onclick = () => {if (selected.length) remove(selected.length-1);};
$("attack").onclick = attack;$("shuffle").onclick = shuffle;$("hint").onclick = hint;
$("draw").onclick = () => {if (screen === "battle") {startClock();afterMove(redraw(game));}};
$("continue").onclick = continueFromReview;
$("start-run").onclick = () => requestStart(document.querySelector('input[name="difficulty"]:checked').value);
$("again").onclick = () => requestStart(game.difficulty);
$("change-level").onclick = () => {setup();focusPanel($("setup-title"));};
$("setup-all-rules").onclick = $("rules").onclick = () => {$("rules-dialog").showModal();syncClock();};
$("close-rules").onclick = () => $("rules-dialog").close();
$("rules-dialog").addEventListener("close",syncClock);
$("comfort").onclick = () => {
  comfort = !comfort;document.body.classList.toggle("comfort",comfort);$("comfort").setAttribute("aria-pressed",String(comfort));
};
document.addEventListener("visibilitychange",syncClock);
document.addEventListener("pointerdown",() => {keyTyping = false;});
document.addEventListener("keydown",event => {
  if (event.ctrlKey || event.metaKey || event.altKey || $("rules-dialog").open) return;
  if (screen === "review" && event.key === "Enter" && !event.target.closest("button")) {
    event.preventDefault();if (!event.repeat) continueFromReview();return;
  }
  if (screen !== "battle") return;
  if (event.key === "Tab") {keyTyping = false;return;}
  if (event.key === "Enter" && (keyTyping || !event.target.closest("button"))) {event.preventDefault();keyTyping = false;attack();return;}
  if (event.key === "Backspace") {event.preventDefault();keyTyping = true;if (selected.length) remove(selected.length-1);return;}
  if (!/^[a-z]$/i.test(event.key) || event.repeat) return;
  const ch = event.key.toUpperCase(), id = order.find(i => game.tiles[i].letter === ch && !selected.includes(i));
  event.preventDefault();keyTyping = true;
  if (id === undefined) {missedKey = ch;setMessage("Aucun " + ch + " disponible. Tu peux retirer une lettre du mot.");return;}
  put(id);
});
$("dictionary-info").textContent = LEXICON_NAME + " · " + number.format(WORD_COUNT) + " mots acceptés de 2 à 8 lettres.";
function sendHeight() {
  post("resize",{screen,height:Math.ceil(document.body.getBoundingClientRect().height)});
}
window.addEventListener("message",event => {
  const message = event.data;
  if (event.origin !== location.origin || event.source !== window.parent || message?.channel !== channel) return;
  if (message.type === "configure") {
    if (!mode) {
      mode = message.mode;
      // The iframe follows the height of its contents. The outer viewport is stable.
      const wide = window.parent.matchMedia("(min-width: 980px), (orientation: landscape) and (max-height: 560px)");
      const fitStage = () => document.documentElement.classList.toggle("wide-stage",wide.matches);
      fitStage();
      wide.addEventListener("change",fitStage);
      storageScope = "englishquest.site.arena." + message.storageScope;
      $("start-run").disabled = false;
      $("collection-scope").textContent = mode === "classroom" ? "Rencontres de ce direct." : "Rencontres conservées sur cet appareil.";
      if (mode === "classroom") requestStart("beginner");
    }
    post("configured");
    sendHeight();return;
  }
  if (message.runId !== runId) return;
  if (message.type === "started" && requestedDifficulty) begin(message.sessionId);
  if (message.type === "start-failed" && requestedDifficulty) {
    requestedDifficulty = null;$("start-run").disabled = false;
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
  setInterval(updateTime,400);setup();
  new ResizeObserver(sendHeight).observe(document.body);
  post("ready");
}
