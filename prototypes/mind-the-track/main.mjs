import { CAST, wardrobe, heroById, SIGNALS } from "./characters.mjs";
import { DISTRICTS } from "./art-manifest.mjs";
import { LEVELS, MODES, parseCourse, makeWave, randomFrom, listeningHistory } from "./curriculum-bank.mjs";
import { newRun, stepRun, endRun, togglePoint, boostTrain, canBoost, multiplier, predictedPlatform, signalReady, useSignal, STEP } from "./engine.mjs";
import { DispatchMap } from "./renderer.mjs";
import { StationAudio } from "./audio.mjs";

const {bank,art,audio:recordings,offline}=window.TRACK_PACK;
const root=document.getElementById("signal-box"), html=document.documentElement;
const $=id=>document.getElementById(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const params=new URLSearchParams(location.search);
const embedded=window.parent!==window && params.get("embed")==="1" && location.protocol!=="file:";
const channel="englishquest-mind-the-track-v1";
const modeInfo={
  grammar:["Compléter une phrase","La phrase donne la consigne. Les quais proposent les formes possibles."],
  vocab:["Comprendre un mot","Repère le sens d’un mot anglais. Chaque quai propose une réponse."],
  audio:["Reconnaître un message","Écoute l’annonce du train et retrouve ce que tu as entendu."],
};
const levelNotes=["Mots du quotidien et phrases très courtes","Situations familières et repères simples","Précisions dans un échange courant","Sens en contexte et récit d’événements","Point de vue et liens entre les idées","Paraphrases et arguments nuancés","Implicite, réserves et précision du sens"];
const letters="ABCD";
const trainCode=t=>(t.royal?"R":"T")+t.id;
const icon=name=>{
  const paths={sound:'<path d="M3 9h4l5-4v14l-5-4H3z M15 8q5 4 0 8 M18 5q8 7 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6"/>',
    theme:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 1 1 0 16z" fill="currentColor"/>',
    go:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    back:'<path d="M20 12H5m7-7-7 7 7 7"/>',bolt:'<path d="m14 2-9 12h6l-1 8 9-13h-6z"/>'};
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
};
const deepCourse=parseCourse(params.get("cours"));
const prefs={theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",sound:true,transcript:false,hint:false};
const requestedMode=params.get("mode");
const selection={mode:!deepCourse && Object.hasOwn(MODES,requestedMode)?requestedMode:"grammar",level:deepCourse?bank.courses[deepCourse-1].chapter:1,course:deepCourse,
  hero:"maya"};
let site=embedded?null:{mode:"practice"}, kit=wardrobe(site), scope=embedded?null:"guest";
let screen="lobby", state=null, map=null, runId=null, pending=null, receipt=null, paused=false;
let raf=0,last=0,carry=0,detailId=null,missing=new Set(),records={},eventLog=[],overflow=false,feedback=null;
let hudSignature="",dispatchSignature="",lastLayout="",startError="";
let optionsOpen=false,rankingUrl=null;
html.dataset.embedded=String(embedded);
let openingsByLevel={},runOpenings=[];
const previews=new Map();
const freshSeed=()=>globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] ?? Math.floor(Math.random()*4294967296);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const audio=new StationAudio(recordings,(id,available)=>{
  if(available)missing.delete(id);else missing.add(id);
  refreshDispatch();
},id=>{
  if(screen==="play"){detailId=id;refreshDispatch();}
});
function storage(action,key,value) { try {return action==="read"?JSON.parse(localStorage.getItem(key) || "null"):localStorage.setItem(key,JSON.stringify(value));}catch{return null;} }
function loadProfile() {
  records={};openingsByLevel={};previews.clear();if (!scope) return;
  const data=storage("read","eq:mind-the-track:1:"+scope) || {};
  records=data.records || {};
  if(data.openings && typeof data.openings==="object")openingsByLevel=data.openings;
  if (typeof data.sound==="boolean") prefs.sound=data.sound;
  if (["light","dark"].includes(data.theme)) prefs.theme=data.theme;
  if (typeof data.transcript==="boolean") prefs.transcript=data.transcript;
  if (typeof data.hint==="boolean") prefs.hint=data.hint;
  if (kit.heroIds.includes(data.hero)) selection.hero=data.hero;
}
function save() {if (scope) storage("write","eq:mind-the-track:1:"+scope,{...prefs,hero:selection.hero,records,openings:openingsByLevel});}
function post(type,fields={}) {if (embedded) window.parent.postMessage({channel,type,...fields},location.origin);}
function reportLayout() {
  const height=Math.ceil(root.getBoundingClientRect().height);
  const sig=screen+":"+height;
  if (lastLayout!==sig) {lastLayout=sig;post("layout",{screen,height});}
}
function setScreen(next) {screen=next;html.dataset.screen=next;hudSignature=dispatchSignature="";requestAnimationFrame(reportLayout);}
function applyPreferences() {
  if (!embedded) html.dataset.theme=prefs.theme;
  audio.enabled=prefs.sound;
  if (params.get("theme")==="dark" || params.get("theme")==="light") {
    if (!embedded && !html.dataset.changedTheme) html.dataset.theme=params.get("theme");
  }
}
function toolbar() {
  const playing=screen==="play";
  const gauges=playing?`<div class="gauges" aria-label="Tableau de bord"><div class="eq-game-stat"><small>Score</small><b id="score">0</b></div><div class="eq-game-stat streak-stat"><small>Série</small><b id="streak">0</b></div><div class="eq-game-stat"><small>Vies</small><span class="hearts" role="img" id="lives"></span></div></div>`:"";
  return `<header class="mast"><div class="brand"><span class="brand-mark" aria-hidden="true">EQ</span><span>${playing?"Mind the Track!":"English Quest"}</span></div>${gauges}
    <div class="tools">${embedded?"":'<button type="button" class="icon" data-tool="theme" aria-label="Changer le thème" title="Changer le thème">'+icon("theme")+'</button>'}
    <button type="button" class="icon" data-tool="sound" aria-label="Son" aria-pressed="${prefs.sound}" title="Son activé ou coupé">${icon(prefs.sound?"sound":"mute")}</button>
    ${playing?'<button type="button" class="small pause" data-action="pause" aria-label="Pause">'+icon("pause")+'<span>Pause</span></button>':'<button type="button" class="small" data-dialog="rules">Règles</button>'}</div></header>`;
}
function portrait(id,ornament=false) {
  const key=ornament && kit.ornament, anchor=bank.anchors[id];
  const wing=key && key!=="power-electric";
  let layer="";
  if (key && anchor) {
    const x=wing?anchor.wingX:anchor.auraX, y=wing?anchor.wingY:anchor.auraY, size=wing?anchor.wingSize:anchor.auraSize;
    layer=`<img class="ornament" alt="" src="${art[key]}" style="left:${x}%;top:${y}%;height:${size}%">`;
  }
  return `<span class="chief" style="--ratio:${anchor?.ratio || .8}">${layer}<img class="chief-art" alt="${esc(CAST.find(h=>h.id===id)?.name)}" src="${art["sil-"+id]}"></span>`;
}
function rules() {
  return `<dialog id="rules" class="launch-dialog" aria-labelledby="track-rules-title"><header class="launch-dialog-head"><h2 id="track-rules-title">Règles du jeu</h2><form method="dialog"><button class="launch-action" autofocus>Fermer</button></form></header><div class="launch-dialog-body">
  <ol><li>Lis la question ou écoute l’annonce. Repère la lettre du quai qui porte ta réponse.</li><li>Touche l’aiguillage rond avant que le train ne le franchisse. Les flèches sur la voie indiquent la direction ouverte.</li><li>Appuie sur le portrait de ton personnage pour utiliser son pouvoir. Il revient après trois bonnes arrivées. Une fois la bonne voie engagée, <strong>Boost Express</strong> accélère le train.</li></ol>
  <p>Au clavier, 1, 2 et 3 basculent les aiguillages. Les flèches choisissent le levier, Espace le bascule. H déclenche le pouvoir, B le boost et P la pause.</p>
  <p>Le premier train arrive seul. Au fil des arrivées, les départs se rapprochent et les trains accélèrent. Chaque erreur coûte une vie. La troisième termine le service.</p>
  <p>Toutes les cinq bonnes arrivées de suite, les points doublent pendant onze secondes. Chaque sixième train est royal et rapporte le double.</p>
  </div></dialog>`;
}
function example() {
  if(selection.mode==="audio"){
    if(!previews.has(selection.level)){
      const random=randomFrom(freshSeed());
      const wave=makeWave(bank,"audio",selection.level,null,2,random,0,null,listeningHistory(openingsByLevel[selection.level]));
      const card=wave.cards[Math.floor(random()*wave.cards.length)];
      previews.set(selection.level,[card.spoken,card.target,wave.instruction]);
    }
    return previews.get(selection.level);
  }
  if(selection.mode==="vocab"){
    const words=[["mother","mère"],["suitcase","valise"],["fare","prix du trajet"],["refund","remboursement"],["byline","signature du journaliste"],["waive a fee","drop a requirement"],["qualify a conclusion","limit a statement"]];
    return words[selection.level-1];
  }
  const course=selection.course || bank.courses.find(c=>c.chapter===selection.level).id;
  const card=bank.grammar.find(g=>g.courseId===course).cards[0];
  return [card.prompt,card.target==="no article"?"Sans article":card.target];
}
function markGap(text) {
  return esc(text).replace(/___/g,'<mark class="word-gap" aria-label="mot manquant">…</mark>');
}
function highlightWord(sentence,word) {
  const index=sentence.toLowerCase().indexOf(word.toLowerCase());
  if(index<0)return esc(sentence);
  return esc(sentence.slice(0,index))+"<b>"+esc(sentence.slice(index,index+word.length))+"</b>"+esc(sentence.slice(index+word.length));
}
function crewDialog() {
  const rows=CAST.filter(h=>kit.heroIds.includes(h.id));
  return `<div class="dialog-body"><div class="dialog-heading"><h2>Choisis ton personnage</h2><button class="small" data-close>Fermer</button></div>
    <p>Chaque pouvoir se recharge après trois bonnes arrivées.</p>
    <div class="roster">${rows.map(h=>`<button data-hero="${h.id}" aria-pressed="${selection.hero===h.id}"><span class="crew-art" style="--crew:${h.accent}">${portrait(h.id,true)}</span><strong>${esc(h.name)}</strong><small>${SIGNALS[h.signal].name}</small><span class="crew-desc">${SIGNALS[h.signal].description}</span></button>`).join("")}</div></div>`;
}
function lobby() {
  cancelAnimationFrame(raf);map?.destroy();map=null;audio.stop();setScreen("lobby");paused=false;
  const chosen=kit.heroIds.includes(selection.hero)?heroById[selection.hero]:null;
  const [clue,answer,question]=example();
  const courses=bank.courses.filter(c=>c.chapter===selection.level);
  const courseSelect='<option value="">Tous les cours du niveau</option>'+courses.map(c=>'<option value="'+c.id+'" '+(selection.course===c.id?"selected":"")+'>'+String(c.id).padStart(2,"0")+' · '+esc(c.title)+'</option>').join("");
  root.innerHTML=`<div class="wrap eq-game" data-game="mind-the-track">${embedded?"":toolbar()}
    <header class="eq-game-head"><div class="launch-cover">
      <div class="launch-cover-copy"><h1 class="eq-game-title">Mind the Track!</h1><p class="eq-game-sub"><b>Aiguillage Express</b><span>Lis ou écoute. Envoie le train au bon quai.</span></p></div>
      <div class="eq-game-head-vignette"><img class="cover-world" src="${art.cover}" alt=""><div class="cover-crew">${chosen?portrait(chosen.id,true):""}</div></div>
    </div></header>
    <section class="setup launch-panel launch-layout" aria-label="Préparer la partie"><div class="launch-brief service">
      ${embedded?'<div class="launch-intro"><h2>But du jeu</h2><p>Lis la question ou écoute l’annonce. Repère ta réponse sur un quai, puis actionne l’aiguillage avant le passage du train.</p></div>':""}
      <fieldset class="launch-field"><legend class="launch-label">Que veux-tu travailler ?</legend><div class="mode-list">
      ${Object.entries(modeInfo).map(([m,[task]])=>`<button type="button" class="mode launch-choice" data-mode="${m}" aria-pressed="${m===selection.mode}">
        <img class="launch-choice-image" src="${art["mode-"+m]}" alt=""><span class="launch-choice-copy"><strong>${MODES[m]}</strong><small>${task}</small></span></button>`).join("")}</div></fieldset>
      <div class="example"><div><b>Exemple${question?" · "+esc(question):""}</b><span lang="en">${markGap(clue)}</span></div><span class="example-answer"><span class="example-arrow" aria-hidden="true">→</span>${esc(answer)}</span></div>
      ${embedded?'<div class="launch-tools"><button type="button" class="launch-action" data-dialog="rules" aria-haspopup="dialog" aria-controls="rules">Règles du jeu</button></div>':""}
      </div><section class="ticket launch-ready" aria-label="Ta partie"><h2>Ta partie</h2>
        <button class="setting-row" data-dialog="levels-dialog" aria-haspopup="dialog"><span><small>Niveau d’anglais</small><strong>${LEVELS[selection.level-1]}</strong></span><b>Changer</b></button>
        ${chosen?`<button class="hero-pick setting-row" data-dialog="heroes" aria-label="Changer de personnage, ${esc(chosen.name)}" aria-haspopup="dialog"><img src="${art["face-"+chosen.id]}" alt=""><span><small>Personnage</small><strong>${esc(chosen.name)} <i>· ${SIGNALS[chosen.signal].name}</i></strong></span><b>Changer</b></button><p class="perk-note">${SIGNALS[chosen.signal].description}</p>`:""}
        <button class="primary launch-play" data-action="start" ${!chosen || pending || !site?"disabled":""}>${pending?"Ouverture…":"Jouer"}${icon("go")}</button>
        <p class="perk-note">Tu as 3 vies. À chaque erreur, tu en perds une.</p>
        ${selection.mode!=="vocab" || selection.level<=2 ? `<details class="options" ${optionsOpen?"open":""}><summary>${selection.mode==="grammar"?"Cours ciblé":selection.mode==="audio"?"Transcription":"Indice de vocabulaire"}${selection.mode==="grammar"?'<span>'+ (selection.course?"Cours "+selection.course:"Tous les cours")+'</span>':""}</summary>
        <div class="more-options">
        ${selection.mode==="grammar"?'<label>Cours ciblé · '+LEVELS[selection.level-1]+'<select id="course">'+courseSelect+'</select></label>':""}
        ${selection.mode==="audio"?'<label class="check"><input id="transcript" type="checkbox" '+(prefs.transcript?"checked":"")+'> Afficher la transcription</label>':""}
        ${selection.mode==="vocab" && selection.level<=2?'<label class="check"><input id="hint" type="checkbox" '+(prefs.hint?"checked":"")+'> Afficher un indice en français</label>':""}
        </div></details>`:""}<p class="status" role="status">${esc(startError || (!chosen && site?.mode==="account"?"La collection de personnages est indisponible.":""))}</p>
      </section></section></div>${rules()}
    <dialog id="levels-dialog" class="launch-dialog"><div class="dialog-body"><div class="dialog-heading"><h2>Niveau d’anglais</h2><button class="small" data-close>Fermer</button></div><div class="levels">${LEVELS.map((l,i)=>`<button data-level="${i+1}" aria-pressed="${selection.level===i+1}"><b>${l}</b><span>${levelNotes[i]}</span></button>`).join("")}</div></div></dialog>
    <dialog id="heroes" class="launch-dialog"></dialog>`;
  root.querySelector(".options")?.addEventListener("toggle",e=>{if(e.target.isConnected)optionsOpen=e.target.open;});
}
function recordKey(){return [state.mode,state.level,"survival",state.course || "mix"].join("/");}
function courseLink(lesson) {
  const prefix=offline || location.protocol==="file:" ? "https://englishquest-omega.vercel.app":"";
  return `<a href="${prefix}/cours/${lesson.id}" target="_blank" rel="noopener">Cours ${lesson.id} · ${esc(lesson.title)}</a>`;
}
function start() {
  if (pending || !site || !kit.heroIds.includes(selection.hero)) return;
  audio.unlock();startError="";receipt=null;
  runOpenings=selection.mode==="audio" && site.mode!=="classroom" ? listeningHistory(openingsByLevel[selection.level]).openings : [];
  if (!embedded) {openRun(freshSeed());return;}
  runId="track-"+(globalThis.crypto?.randomUUID?.() || Date.now()+"-"+Math.random().toString(36).slice(2));
  pending=setTimeout(()=>{post("abandon",{runId});runId=null;pending=null;startError="Le départ a expiré. Tu peux relancer le service.";lobby();},14000);
  const button=root.querySelector("[data-action=start]");if(button){button.disabled=true;button.textContent="Ouverture…";}
  post("begin",{runId,mode:selection.mode,cefr:LEVELS[selection.level-1],course:selection.mode==="grammar"?selection.course:null,format:"survival",heroId:selection.hero,openings:runOpenings});
}
function openRun(seed) {
  state=newRun(bank,{...selection,openings:runOpenings},seed);eventLog=[];overflow=false;missing=new Set();feedback=null;paused=false;detailId=null;
  if(state.listening && site.mode!=="classroom"){
    openingsByLevel[selection.level]=state.listening.openings;previews.delete(selection.level);save();
  }
  setScreen("play");const area=DISTRICTS[Math.min(2,Math.floor((state.level-1)/2.5))];
  const hero=heroById[selection.hero];
  root.innerHTML=`<div class="play-wrap" data-mode="${state.mode}">${toolbar()}
    <section class="board"><div class="board-head"><b class="skill-tag">${MODES[state.mode]}</b><strong id="line-name"></strong><small id="wave-title"></small></div>
      <div id="dispatch" class="dispatch" aria-live="polite"></div></section>
    <div id="stage" class="stage" style="--district:url('${art[area.art]}')"><span class="map-caption">${esc(area.name)}</span><canvas aria-label="Réseau ferroviaire et trains en mouvement"></canvas><div class="map-items"></div></div>
    <div class="destinations" aria-label="Réponses des quais"></div>
    <section class="desk"><button class="hero-action" data-action="signal" title="${SIGNALS[hero.signal].description} (H)" aria-describedby="power-state" aria-label="${esc(hero.name)} · ${SIGNALS[hero.signal].name}">
      <span class="hero-bust">${portrait(hero.id,true)}</span><span class="power-copy"><small>${esc(hero.name)}</small><b>${SIGNALS[hero.signal].name}</b><span id="power-state"></span></span></button>
      <div class="feedback" id="feedback" role="status"></div><div class="desk-actions">${state.mode==="audio"?'<button class="small" data-action="text" aria-pressed="'+(prefs.transcript || !prefs.sound)+'">Transcription</button>':""}<button class="boost" data-action="boost" disabled>${icon("bolt")}Boost Express</button></div></section></div>
    <dialog id="pause-dialog" class="launch-dialog"><div class="dialog-body"><h2>Service en pause</h2><button class="primary" data-action="resume">Reprendre</button>
    ${document.fullscreenEnabled?'<button class="small" data-action="fullscreen">Plein écran</button>':""}
    <button class="small" data-action="finish">Terminer et voir le bilan</button>${site.mode==="classroom"?"":'<button class="small" data-action="leave">Retour au menu</button>'}</div></dialog>
    <dialog id="explanation" class="launch-dialog" aria-label="Correction du train"></dialog>`;
  map=new DispatchMap($("stage"),{toggle:changePoint,train:touchTrain,
    body:t=>canBoost(t)?boost(t.id):touchTrain(t.id)});last=performance.now();carry=0;
  refreshHud();map.paint(state,viewPrefs());raf=requestAnimationFrame(animate);
}
function selectedTrain() {
  return state.trains.find(t=>t.id===detailId) || state.trains.find(t=>t.to.startsWith("s")) || state.trains[0];
}
function viewPrefs(){
  const hero=heroById[selection.hero];
  return {face:art["face-"+hero.id],livery:hero.accent,trim:hero.ring,focus:selectedTrain()?.id,
    transcript:prefs.transcript || !prefs.sound,missing,reduced:reduced.matches};
}
function activateSignal() {
  if(screen!=="play" || paused || !useSignal(state))return;
  log("signal",0);audio.tone("point");hudSignature=dispatchSignature="";refreshHud();map.paint(state,viewPrefs());
}
function log(action,index) {
  if (!embedded) return;
  if (eventLog.length<30000) eventLog.push([state.ticks,action,index]);else overflow=true;
}
function changePoint(i) {
  if(screen!=="play" || paused || !togglePoint(state,i))return;
  log("point",i);audio.tone("point");map.paint(state,viewPrefs());
}
function boost(id) {
  if (screen!=="play" || paused) return;
  const train=id?state.trains.find(t=>t.id===id):state.trains.find(canBoost);
  if(train && boostTrain(state,train.id)){log("boost",train.id);audio.tone("boost");dispatchSignature="";refreshHud();}
}
function touchTrain(id) {
  const t=state.trains.find(train=>train.id===id);if(!t || paused)return;
  detailId=id;
  if(t.card.clip && prefs.sound) audio.announce(t,true);
  else if(canBoost(t))boost(id);
  dispatchSignature="";refreshDispatch();
}
function handleEvents() {
  for (const e of state.events.splice(0)){
    if(e.type==="wave"){if(feedback?.ok)feedback=null;detailId=null;dispatchSignature="";}
    if(e.type==="spawn"){
      if(e.train.card.clip) audio.announce(e.train);
      else if(e.train.royal) audio.tone("whistle");
    }
    if(e.type==="arrival"){feedback=e;audio.tone(e.ok?"arrival":"steam");audio.remove(e.id);missing.delete(e.id);
      if(embedded)post("answer",{runId,correct:e.ok,trainId:e.id});}
    if(e.type==="finish"){finish();return;}
  }
}
function animate(now) {
  if(screen!=="play" || paused)return;
  carry+=Math.min(.2,Math.max(0,(now-last)/1000));last=now;
  while(carry>=STEP && !state.ended){stepRun(state);carry-=STEP;}
  handleEvents();if(screen!=="play")return;
  map.paint(state,viewPrefs());refreshHud();raf=requestAnimationFrame(animate);
}
function refreshDispatch() {
  if(screen!=="play" || !state)return;
  const list=state.trains,chosen=selectedTrain();
  const scout=state.signal==="scout" && state.signalUntil>state.elapsed;
  const sig=[state.wave,...list.map(t=>t.id),chosen?.id,prefs.sound,prefs.transcript,prefs.hint,...missing,scout?state.points.join(""):""].join(":");
  if(dispatchSignature===sig)return;dispatchSignature=sig;
  $("line-name").textContent=state.round.instruction;
  $("wave-title").textContent=LEVELS[state.level-1]+" · Vague "+state.wave;
  if(!chosen){$("dispatch").innerHTML='<div class="empty-board">Prochain train en approche…</div>';return;}
  const c=chosen.card;
  const audible=c.clip && prefs.sound && !prefs.transcript && !missing.has(chosen.id);
  const cue=state.mode==="grammar"?c.prompt.match(/^([^.!?_:]{2,44})\s*:\s+(.+)$/):null;
  const prompt=audible?state.round.topic:cue?cue[2]:c.prompt;
  const hint=state.mode==="vocab" && prefs.hint && state.level<=2 ? c.hint:"";
  const contextLine=c.context ? highlightWord(c.context,c.prompt)+(hint?" · "+esc(hint):"") :
    esc(c.clip && prefs.sound && missing.has(chosen.id)?"Transcription de l’annonce":cue?cue[1]:hint || (state.round.task==="translate"?state.round.topic:""));
  const forecast=scout?'<span class="forecast">Voie ouverte vers '+letters[predictedPlatform(state,chosen)]+'</span>':"";
  const tabs=list.length>1 ? list.map(t=>'<button aria-label="Voir le train '+t.id+'" data-select="'+t.id+'" aria-pressed="'+(t===chosen)+'">'+trainCode(t)+'</button>').join(""):"";
  $("dispatch").innerHTML=`<div class="train-text"><strong class="train-no">${trainCode(chosen)}</strong><div><span class="prompt" lang="${audible?"fr":"en"}">${markGap(prompt)}</span>
    ${contextLine?'<small class="context">'+contextLine+'</small>':""}</div></div><div class="train-tabs">${forecast}${tabs}${c.clip && prefs.sound?'<button class="listen" aria-label="Réécouter le train '+chosen.id+'" data-listen="'+chosen.id+'">'+icon("sound")+'<span>Réécouter</span></button>':""}</div>`;
}
function refreshHud() {
  if(screen!=="play")return;
  refreshDispatch();
  const heat=state.feverUntil>state.elapsed;
  const candidate=state.trains.find(t=>t.id===detailId && canBoost(t)) || state.trains.find(canBoost);
  const ready=signalReady(state), active=Math.max(0,Math.ceil(state.signalUntil-state.elapsed));
  const charge=Math.max(0,state.signalReadyAt-state.correct);
  const sig=[state.score,state.streak,state.lives,heat,candidate?.id,feedback?.id,state.wave,ready,active,charge].join("|");
  if(hudSignature===sig)return;hudSignature=sig;
  $("score").textContent=state.score.toLocaleString("fr-FR");
  $("streak").textContent=state.streak+" · ×"+multiplier(state.streak);
  const lives=$("lives");
  lives.setAttribute("aria-label",state.lives+" vies sur 3");
  lives.innerHTML=[1,2,3].map(n=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="'+(n<=state.lives?"full":"empty")+'"><path d="M12 21s-7-4.35-9.33-8.36C.7 9.25 2.4 5 6.3 5c2.1 0 3.6 1.15 4.7 2.5C12.1 6.15 13.6 5 15.7 5c3.9 0 5.6 4.25 3.63 7.64C19 16.65 12 21 12 21z"/></svg>').join("");
  const button=root.querySelector("[data-action=boost]");button.disabled=!candidate;button.dataset.target=candidate?.id || "";
  const shell=root.querySelector(".play-wrap");
  shell.classList.toggle("fever",heat);
  const signal=shell.querySelector("[data-action=signal]");
  signal.disabled=!ready;signal.dataset.active=String(active>0);
  $("power-state").textContent=active?SIGNALS[state.signal].active+" · "+active+" s":charge?"Recharge · "+(3-charge)+"/3":ready?"Pouvoir prêt":"En attente";
  if(!feedback)$("feedback").innerHTML='<b>À toi d’aiguiller.</b> Suis les flèches sur la voie ouverte.';
  else if(feedback.ok)$("feedback").innerHTML='<b>'+ (heat?"Heure de pointe ×2":feedback.boosted?"Éclair !":feedback.royal?"Train royal":"Bonne gare")+
    '</b> T'+feedback.id+' · +'+feedback.gain+' pts';
  else $("feedback").innerHTML='<b>T'+feedback.id+' · Quai attendu '+letters[feedback.expectedStation]+'</b> '+esc(feedback.right)+' <button class="why" data-action="why">Pourquoi ?</button>';
}
function showExplanation() {
  if(!feedback || feedback.ok || paused)return;
  $("explanation").innerHTML='<div class="dialog-body"><h2>Pourquoi le quai '+letters[feedback.expectedStation]+' ?</h2><p><strong>'+
    esc(feedback.solution)+'</strong></p><p>'+esc(feedback.why)+'</p>'+(feedback.lesson?courseLink(feedback.lesson):"")+
    '<button class="primary" data-action="resume">Reprendre la partie</button></div>';
  pause("explanation");
}
function pause(dialog="pause-dialog") {
  if(screen!=="play" || paused)return;paused=true;cancelAnimationFrame(raf);audio.suspend();
  const fullscreen=$("pause-dialog").querySelector("[data-action=fullscreen]");
  if(fullscreen)fullscreen.textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";
  $(dialog).showModal();$(dialog).querySelector("button").focus();
}
function resume() {
  if(!paused || screen!=="play")return;paused=false;root.querySelector("dialog[open]")?.close();last=performance.now();carry=0;audio.unlock();
  audio.resume();
  raf=requestAnimationFrame(animate);
}
function exitFullScreen() {if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}
function leave() {
  exitFullScreen();
  if(embedded && (pending || screen==="play"))post("abandon",{runId});
  clearTimeout(pending);pending=null;runId=null;state=null;startError="";lobby();
}
function finish() {
  if(screen!=="play")return;
  cancelAnimationFrame(raf);map?.destroy();map=null;audio.stop();audio.tone("finish");paused=false;
  exitFullScreen();
  const key=recordKey();records[key]=Math.max(Number(records[key])||0,state.score);save();
  summary();
  post("finish",{runId,score:state.score,ticks:state.ticks,ms:Math.round(state.elapsed*1000),
    events:eventLog,overflow,correct:state.correct,total:state.total});
}
function summary() {
  setScreen("summary");
  const record=receipt?.state==="saved" && Number.isFinite(receipt.personalBest)?receipt.personalBest:records[recordKey()] || 0;
  let receiptText="";
  if(site?.mode==="account") receiptText=receipt?.state==="saved" ? "+"+(Number(receipt.rewards?.xpEarned)||0)+" XP · +"+(Number(receipt.rewards?.goldEarned)||0)+" or":
    receipt?.state==="error"?String(receipt.error || "Enregistrement interrompu."):"Enregistrement du service…";
  const accuracy=state.total?Math.round(100*state.correct/state.total)+" %":"—";
  root.innerHTML=`<div class="wrap">${toolbar()}<section class="result"><div class="result-art" style="--district:url('${art.london}')">${portrait(selection.hero,true)}</div><div class="result-copy">
    <div class="route-title"><i></i>${state.endReason==="errors"?"Troisième erreur · Fin du service":"Service terminé"}</div><h1>Bilan de ligne</h1><p>${esc(MODES[state.mode])} · ${LEVELS[state.level-1]} · Vague ${state.wave}</p>
    <div class="result-score">${state.score.toLocaleString("fr-FR")} <small>points</small></div><p>Record personnel · <b>${esc(record)}</b></p></div></section>
    <div class="result-stats"><div><small>Précision</small><b>${accuracy}</b></div><div><small>Bonnes gares</small><b>${state.correct} / ${state.total}</b></div><div><small>Meilleure série</small><b>${state.bestStreak}</b></div></div>
    ${receiptText?'<p role="status" class="receipt">'+esc(receiptText)+(receipt?.retryable?' <button class="small" data-action="retry">Renvoyer le score</button>':"")+'</p>':""}
    <section class="review"><h2>${state.errors.length?"Les trains à revoir":"Journal des arrivées"}</h2>${state.errors.length?'<ol>'+state.errors.map(e=>`<li><strong>T${e.id} · ${esc(e.prompt)}</strong><p>Quai choisi : ${esc(e.wrong)}. Quai attendu : <b>${esc(e.right)}</b>.</p><p>${esc(e.solution)} · ${esc(e.why)}</p>${e.course?courseLink(bank.courses[e.course-1]):""}</li>`).join("")+'</ol>':'<p>'+(state.total?"Tous tes trains sont arrivés au bon quai.":"Aucun train n’est encore entré en gare.")+'</p>'}</section>
    ${site.mode==="classroom"?"":'<div class="end-actions"><button class="primary" data-action="again">Rejouer'+icon("go")+'</button><button class="small" data-action="leave">Retour au menu</button>'+(rankingUrl?'<a class="small" target="_top" href="'+esc(rankingUrl)+'">Classement</a>':'')+'</div>'}
    </div>${rules()}`;
}
root.addEventListener("change",e=>{
  if(pending)return;
  if (e.target.id==="course"){selection.course=parseCourse(e.target.value);optionsOpen=true;lobby();$("course").focus();}
  if (e.target.id==="hint")prefs.hint=e.target.checked;
  if (e.target.id==="transcript")prefs.transcript=e.target.checked;
  save();
});
root.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b || b.disabled)return;
  const d=b.dataset;
  if(pending && (d.mode || d.level || d.hero || d.action==="again"))return;
  if(d.dialog){if(d.dialog==="heroes")$("heroes").innerHTML=crewDialog();$(d.dialog)?.showModal();return;}
  if(Object.hasOwn(d,"close")){b.closest("dialog").close();return;}
  if(d.mode || d.level || d.hero){
    if(d.mode)selection.mode=d.mode;
    if(d.level){selection.level=Number(d.level);if(selection.course && bank.courses[selection.course-1].chapter!==selection.level)selection.course=null;}
    if(d.hero && kit.heroIds.includes(d.hero))selection.hero=d.hero;
    startError="";save();lobby();
    root.querySelector(d.mode?'[data-mode="'+d.mode+'"]':d.level?'[data-dialog="levels-dialog"]':'[data-dialog="heroes"]')?.focus();return;
  }
  if(d.tool==="theme"){prefs.theme=html.dataset.theme==="dark"?"light":"dark";html.dataset.changedTheme="true";applyPreferences();save();return;}
  if(d.tool==="sound"){
    prefs.sound=!prefs.sound;audio.setEnabled(prefs.sound);save();b.innerHTML=icon(prefs.sound?"sound":"mute");b.setAttribute("aria-pressed",String(prefs.sound));
    if(screen==="play"){root.querySelector("[data-action=text]")?.setAttribute("aria-pressed",String(prefs.transcript || !prefs.sound));
      if(prefs.sound && state.mode==="audio" && !paused)state.trains.filter(t=>t.to.startsWith("s")).forEach(t=>audio.announce(t));refreshDispatch();}return;
  }
  if(d.select){detailId=Number(d.select);refreshDispatch();return;}
  if(d.listen){const t=state.trains.find(t=>t.id===Number(d.listen));if(t)audio.announce(t,true);return;}
  switch(d.action){
    case "start":case "again":start();break;
    case "pause":pause();break;
    case "fullscreen":
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
        .then(()=>{b.textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";})
        .catch(()=>{b.textContent="Plein écran indisponible";});
      break;
    case "resume":resume();break;
    case "finish":endRun(state);handleEvents();break;
    case "leave":leave();break;
    case "boost":boost(Number(b.dataset.target));break;
    case "signal":activateSignal();break;
    case "why":showExplanation();break;
    case "text":prefs.transcript=!prefs.transcript;b.setAttribute("aria-pressed",String(prefs.transcript || !prefs.sound));save();refreshDispatch();break;
    case "retry":post("retry",{runId});break;
  }
});
root.addEventListener("cancel",e=>{if(["pause-dialog","explanation"].includes(e.target.id)){e.preventDefault();resume();}},true);
let keyboardPoint=0;
window.addEventListener("keydown",e=>{
  if(screen!=="play" || e.altKey || e.ctrlKey || e.metaKey || e.repeat)return;
  if(e.code==="KeyP" || e.code==="Escape" && !paused){e.preventDefault();paused?resume():pause();return;}
  if(paused)return;
  if (/^[123]$/.test(e.key)){e.preventDefault();keyboardPoint=Number(e.key)-1;changePoint(keyboardPoint);return;}
  if(["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"].includes(e.key)){
    e.preventDefault();keyboardPoint=(keyboardPoint+(["ArrowUp","ArrowLeft"].includes(e.key)?-1:1)+state.points.length)%state.points.length;
    root.querySelector('[data-point="'+keyboardPoint+'"]')?.focus();return;
  }
  if(e.code==="Space" && (!e.target.closest("button,a") || e.target.closest(".point"))){e.preventDefault();changePoint(Number(e.target.closest(".point")?.dataset.point??Math.min(keyboardPoint,state.points.length-1)));}
  if(e.code==="KeyB"){e.preventDefault();boost();}
  if(e.code==="KeyH"){e.preventDefault();activateSignal();}
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
if(embedded) {
  new ResizeObserver(reportLayout).observe(root);
  window.addEventListener("message",e=>{
    const m=e.data;if(e.origin!==location.origin || e.source!==window.parent || m?.channel!==channel)return;
    if(m.type==="configure" && ["guest","account","classroom"].includes(m.mode)){
      const nextScope=m.mode!=="classroom" && /^[a-z0-9-]{1,70}$/i.test(m.storageScope || "")?m.storageScope:null;
      const first=!site,changed=site && (site.mode!==m.mode || scope!==nextScope);
      const old=kit;site={mode:m.mode};kit=wardrobe(m);
      if(changed || (screen==="play" && !kit.heroIds.includes(selection.hero)))leave();
      if(first || changed){scope=nextScope;selection.hero=kit.heroIds.includes(m.equippedHero)?m.equippedHero:"maya";loadProfile();applyPreferences();}
      if(!kit.heroIds.includes(selection.hero))selection.hero=kit.heroIds[0] || "";
      if(old.ornament!==kit.ornament && (screen==="play" || screen==="summary")){
        const chief=root.querySelector(".chief");if(chief)chief.outerHTML=portrait(selection.hero,true);
      }
      if(screen==="lobby" && (first || changed || old.heroIds.join()!==kit.heroIds.join() || old.ornament!==kit.ornament))lobby();
      post("configured");reportLayout();
      return;
    }
    if(m.type==="return-to-setup" && site?.mode!=="classroom"){leave();return;}
    if(!runId || m.runId!==runId)return;
    if(pending && ["started","start-failed"].includes(m.type)){
      clearTimeout(pending);pending=null;
      if(m.type==="started" && Number.isSafeInteger(m.seed)){
        const key=LEVELS[selection.level-1].toLowerCase().replace("+","plus");
        rankingUrl=site.mode==="classroom"?null:"/leaderboard?"+new URLSearchParams({game:"mind-the-track",difficulty:key,mode:selection.mode});
        openRun(m.seed);
      }
      else{runId=null;startError=String(m.error || "Le service n’a pas pu démarrer.");lobby();}
    }else if(m.type==="receipt" && screen==="summary"){receipt=m;summary();}
  });
}
loadProfile();applyPreferences();lobby();post("ready");
