import {startSkate,advanceSkate,steerSkate,jumpSkate,slideSkate,nextHazard} from "./skate-engine.mjs";
import {stencilLabels} from "./consignes.mjs";
import {makeSkateView} from "./illustrated.mjs";
import {stencil} from "./stencils.mjs";

const el=id=>document.getElementById(id),lanes=[...document.querySelectorAll("[data-lane]")];
const ranks=["","A1","A2","A2+","B1","B1+","B2","B2+"];
const traffic={crate:["↑","Jump over the crate","Saute la caisse"],arch:["↓","Duck under the bar","Glisse sous la barre"],barrier:["⇄","Switch lanes","Change de voie"],rail:["✧","Grind the rail","Glisse sur le rail"]};
const fmt=sec=>Math.floor(sec/60)+":"+String(Math.floor(sec%60)).padStart(2,"0");
const memoryKey="eq-ligne-libre-roller-v1";let stats={};try{const saved=JSON.parse(localStorage.getItem(memoryKey)||"{}");if(saved&&typeof saved==="object"&&!Array.isArray(saved))stats=saved;}catch{}
let state,view,frame=0,last=null,paused=false,currentGate=0,lastHUD="",origin=null;
function screen(id){for(const name of ["home","play","end"])el(name).hidden=id!==name;document.body.classList.toggle("in-run",id==="play");}
function start(){
  const level=Number(el("level").value),prev=stats[level]??{};state=startSkate(level,Math.random,Array.isArray(prev.review)?prev.review:[]);
  paused=false;currentGate=0;lastHUD="";last=null;el("play").inert=false;el("pauseBox").hidden=true;screen("play");
  if(!view)view=makeSkateView(el("scene"));el("field").dataset.renderer=view.mode;
  el("runLevel").textContent=ranks[level];window.scrollTo(0,0);el("field").focus({preventScroll:true});render();schedule();
}
function schedule(){if(!frame && !paused && state?.phase==="run")frame=requestAnimationFrame(loop);}
function loop(now){
  frame=0;if(paused||state?.phase!=="run")return;
  const dt=last===null?0:(now-last)/1000;last=now;advanceSkate(state,dt);
  render();if(state.phase==="over"){finish(false);return;}schedule();
}
function render(){
  if(!state||el("play").hidden)return;
  view.draw(state);el("sky").style.backgroundPositionX=String(48-state.d*.16)+"%";
  const gate=state.readGate, hazard=nextHazard(state), hud=[Math.floor(state.t*4),state.lane,gate?.id,gate?.hint,state.feedback?.until,state.shield,state.phase].join("/");
  if(lastHUD===hud)return;lastHUD=hud;
  el("time").textContent=fmt(state.t);el("distance").textContent=Math.floor(state.d)+" m";el("speed").textContent=Math.round(state.speed*3.6)+" km/h";
  el("guard").textContent=state.shield?"◈ Protection":"◇ Sans protection";el("guard").dataset.ready=state.shield?"yes":"no";el("pigment").hidden=state.pigment<=0;
  el("drops").textContent="◆ "+state.drops%6+" / 6";
  const cue=hazard?traffic[hazard.type]:gate?["✦","Paint the wall","Choisis ton motif"]:["→","Free ride","Piste libre"];
  for(const [i,id] of ["trafficIcon","trafficEn","trafficFr"].entries())el(id).textContent=cue[i];
  const f=state.feedback;el("flair").hidden=!f;if(f)el("flair").textContent=f.en;
  el("mission").hidden=!gate;el("cruise").hidden=!!gate;
  el("laneText").textContent=state.lane?"Voie de l’atelier":"Voie du quai";
  el("riderNote").textContent=f?f.fr:state.grinds?state.grinds+" grind"+(state.grinds>1?"s":"")+" · "+state.correct+" fresque"+(state.correct>1?"s":""):state.t<5?"Un premier choc est protégé.":"Tiens le plus longtemps possible.";
  if(!gate)return;
  if(currentGate!==gate.id){
    currentGate=gate.id;el("order").textContent=gate.order.en;el("gloss").textContent=gate.order.fr;
    for(const [i,button] of lanes.entries()){
      const id=gate.choices[i];button.querySelector("b").textContent=stencilLabels[id].en;
      const g=button.querySelector("canvas").getContext("2d");g.clearRect(0,0,58,58);stencil(g,id,29,29,24,i?"#9c4533":"#215e64");
    }
  }
  el("gloss").hidden=!gate.showHint;el("hint").setAttribute("aria-expanded",String(!!gate.showHint));
  lanes.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===state.lane)));
}
function action(type){
  if(!state||state.phase!=="run"||paused)return;
  if(type==="jump")jumpSkate(state);else if(type==="slide")slideSkate(state);
  else steerSkate(state,type==="switch"?1-state.lane:Number(type));lastHUD="";render();
}
function pause(){
  if(!state||paused||state.phase!=="run")return;paused=true;cancelAnimationFrame(frame);frame=0;last=null;
  for(const child of el("play").children)if(child!==el("pauseBox"))child.inert=true;el("pauseBox").hidden=false;el("resume").focus({preventScroll:true});
}
function resume(){if(!paused)return;for(const c of el("play").children)c.inert=false;paused=false;el("pauseBox").hidden=true;last=null;el("field").focus({preventScroll:true});schedule();}
function finish(manual){
  if(!state||el("play").hidden)return;cancelAnimationFrame(frame);frame=0;paused=false;
  for(const c of el("play").children)c.inert=false;el("pauseBox").hidden=true;state.phase="over";
  const old=stats[state.level]??{},record=Number(old.best)||0,best=Math.max(record,state.t);
  const review=new Set(Array.isArray(old.review)?old.review:[]);for(const e of state.history){if(e.correct && !e.hint)review.delete(e.order.id);else review.add(e.order.id);}
  stats[state.level]={best,review:[...review],paint:(Number(old.paint)||0)+state.paint};
  try{localStorage.setItem(memoryKey,JSON.stringify(stats));}catch{}
  screen("end");el("endTitle").textContent=manual?"Retour à l’atelier":"Fin du run";
  el("cause").textContent=manual?"Tu as rejoint l’atelier.":state.reason;
  el("record").textContent=(state.t>record && state.t>=1?"Nouveau record · ":"Record sur cet appareil · ")+fmt(best)+" en "+ranks[state.level];
  el("results").replaceChildren();for(const t of ["Survie "+fmt(state.t),Math.floor(state.d)+" m",Math.round(state.speed*3.6)+" km/h",state.grinds+" grind"+(state.grinds>1?"s":""),state.correct+" / "+state.walls+" fresques réussies",state.paint+" pigments"]){
    const b=document.createElement("span");b.textContent=t;el("results").append(b);}
  el("words").hidden=!state.history.length;el("recall").replaceChildren();
  for(const entry of state.history.slice(-6).reverse()){
    const d=document.createElement("details"),q=document.createElement("summary");q.lang="en";q.textContent=entry.order.en;
    const fr=document.createElement("p");fr.textContent=entry.order.fr;
    const key=document.createElement("p");key.textContent="Motif attendu · "+stencilLabels[entry.order.answer].en+" ("+stencilLabels[entry.order.answer].fr+"). "+entry.order.explanationFr;
    const result=document.createElement("p");result.textContent=(entry.correct?"✓ Peint":"À revoir")+" · "+stencilLabels[entry.selected].en+(entry.hint?" · avec aide":"");
    d.append(q,result,fr,key);el("recall").append(d);
  }
  el("endTitle").focus({preventScroll:true});window.scrollTo(0,0);
}
function bindPress(button,type){
  button.addEventListener("pointerdown",e=>{if(e.button===0){e.preventDefault();action(type);}});
  button.addEventListener("click",e=>{if(e.detail===0)action(type);});
}
for(const id of ["jump","slide","switch"])bindPress(el(id),id);
for(const [i,b] of lanes.entries())bindPress(b,String(i));
el("start").onclick=start;el("again").onclick=start;el("menu").onclick=()=>{screen("home");el("start").focus({preventScroll:true});};el("pause").onclick=pause;el("resume").onclick=resume;el("quit").onclick=()=>finish(true);
el("hint").onclick=()=>{const g=state?.readGate;if(g){g.showHint=!g.showHint;if(g.showHint)g.hint=true;lastHUD="";render();}};
el("field").addEventListener("pointerdown",e=>{if(!origin&&e.button===0){origin={x:e.clientX,y:e.clientY,id:e.pointerId};el("field").setPointerCapture(e.pointerId);}});
el("field").addEventListener("pointerup",e=>{if(!origin||origin.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<16)action("jump");else if(Math.abs(dx)>Math.abs(dy))action(dx<0?"0":"1");else action(dy<0?"jump":"slide");
});el("field").addEventListener("pointercancel",()=>{origin=null;});
const keys={ArrowUp:"jump",Space:"jump",KeyW:"jump",KeyZ:"jump",ArrowDown:"slide",KeyS:"slide",ArrowLeft:"0",KeyQ:"0",KeyA:"0",ArrowRight:"1",KeyD:"1",KeyC:"switch"};
document.addEventListener("keydown",e=>{
  if(el("play").hidden)return;
  if(e.key==="Escape"&&!e.repeat){e.preventDefault();if(paused)resume();else pause();return;}
  if(paused){if(e.key==="Tab"){const first=el("resume"),lastButton=el("quit");if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastButton.focus();}else if(!e.shiftKey&&document.activeElement===lastButton){e.preventDefault();first.focus();}}return;}
  if(keys[e.code]){if(e.code==="Space"&&e.target?.tagName==="BUTTON")return;e.preventDefault();if(!e.repeat)action(keys[e.code]);}
});
document.addEventListener("visibilitychange",()=>{if(document.hidden && !el("play").hidden)pause();});
new ResizeObserver(()=>{if(view&&state)render();}).observe(el("field"));
