import {skateOrders} from "./consignes.mjs";

// The metre and the second are independent of the viewport and the rendering frame rate.
export const laneZ=[-.58,.67];
export const speedAt=t=>3.25+3.32*(1-Math.exp(-t/58));
export const metresAt=t=>6.57*t-3.32*58*(1-Math.exp(-t/58));
const uniform=(a,b,r)=>a+(b-a)*r();
function shuffled(items,rng){
  const out=items.slice();
  for(let i=out.length-1;i>0;i--){const k=Math.floor(rng()*(i+1));[out[i],out[k]]=[out[k],out[i]];}
  return out;
}
export function startSkate(level=1,rng=Math.random,practiceHistory=[]){
  const pool=skateOrders.filter(o=>o.level===level);
  const readingTime=level<=2?7:level<=5?8.1:9.5;
  const priority=new Set(practiceHistory);
  const deck=shuffled(pool,rng).sort((a,b)=>Number(priority.has(b.id))-Number(priority.has(a.id)));
  const s={level,rng,pool,deck,returns:[],t:0,d:0,speed:speedAt(0),lane:1,z:laneZ[1],h:0,vy:0,slide:0,tilt:0,rail:null,
    shield:true,pigment:0,drops:0,immunity:0,stagger:0,combo:0,grinds:0,walls:0,correct:0,paint:0,wallSeries:0,
    obstacles:[],gates:[],history:[],feedback:null,fx:[],phase:"run",reason:"",nextPattern:2.8,nextGate:7+readingTime,readingTime,
    serial:0,gateN:0,patternN:0,lastPattern:"",lastOrder:null,readGate:null};
  schedule(s);return s;
}
function nextOrder(s){
  let order;
  const due=s.returns.findIndex(r=>r.gate<=s.gateN && r.order.id!==s.lastOrder);
  if(due>=0)order=s.returns.splice(due,1)[0].order;
  else {
    if(!s.deck.length)s.deck=shuffled(s.pool,s.rng);
    const idx=s.deck.findIndex(o=>o.id!==s.lastOrder);
    order=s.deck.splice(idx>=0?idx:0,1)[0];
  }
  s.lastOrder=order.id;return order;
}
function specimen(s,type,time,lane) {
  const item={id:++s.serial,type,lane,time,x:metresAt(time),done:false};s.obstacles.push(item);return item;
}
function addGate(s,time){
  const order=nextOrder(s),choices=shuffled(order.options,s.rng);
  s.gates.push({id:++s.serial,time,x:metresAt(time),opens:time-s.readingTime,choices,order,done:false,hint:false,selected:null});
  s.gateN++;
}
function pattern(s,t) {
  const n=s.patternN++, lane=Math.floor(s.rng()*2),other=1-lane;
  function paintLine(l,heights){heights.forEach((y,i)=>{specimen(s,"drop",t-.50+i*.44,l).y=y;});}
  if(n===0){specimen(s,"crate",t,0);specimen(s,"crate",t,1);paintLine(1,[.96,1.91,1.31]);return;}
  if(n===1){specimen(s,"arch",t,0);specimen(s,"arch",t,1);paintLine(s.lane,[.65,.48,.56]);return;}
  let type=n===2?"barrier":shuffled(["crate","arch","barrier","rail","duo","choice"],s.rng).find(p=>p!==s.lastPattern);
  s.lastPattern=type;
  if(type==="duo"){specimen(s,"crate",t,lane);specimen(s,"arch",t,other);}
  else if(type==="choice"){specimen(s,"barrier",t,lane);specimen(s,s.rng()<.5?"arch":"crate",t,other);}
  else if(type==="rail"){specimen(s,"rail",t,lane);specimen(s,"charge",t+.43,lane);}
  else {specimen(s,type,t,n===2?1:lane);if(type==="barrier")specimen(s,n%4?"charge":"shield",t,n===2?0:other);}
  const marked=type==="barrier"?(n===2?0:other):lane;
  paintLine(marked,type==="arch"?[.65,.46,.55]:type==="crate"||type==="duo"?[.94,1.87,1.30]:[.93,1.04,.96]);
}
function schedule(s) {
  // Prepare only the next few seconds. Each English decision has a clear stretch
  // on both lanes; the wording always comes at least seven seconds before the wall.
  while(s.nextGate<s.t+19) {
    addGate(s,s.nextGate);s.nextGate+=uniform(20,24,s.rng);
  }
  while(s.nextPattern<s.t+7.5){
    const t=s.nextPattern,gate=s.gates.find(g=>t>=g.opens-.1&&t<=g.time+1.05);
    if(!gate){pattern(s,t);s.nextPattern+=Math.max(2.2,3.17-s.t*.009)+uniform(0,.31,s.rng);}
    else {
      specimen(s,"rail",Math.max(t,gate.opens+.35),s.rng()<.5?0:1);
      const l=s.obstacles.at(-1).lane;
      specimen(s,"charge",Math.max(t,gate.opens+.35)+.42,l);
      s.nextPattern=gate.time+1.68;
    }
  }
}
function notify(s,en,fr,kind="good",duration=1.5){s.feedback={en,fr,kind,until:s.t+duration};}
export function steerSkate(s,lane){
  if(s.phase!=="run"||lane===s.lane||![0,1].includes(lane))return;
  s.tilt=lane>s.lane?1:-1;s.lane=lane;if(s.rail){s.rail=null;s.vy=.4;}
}
export function jumpSkate(s){
  if(s.phase!=="run"||(s.h>.04&&!s.rail))return;
  s.slide=0;s.rail=null;s.vy=5.85;s.h+=.006;
}
export function slideSkate(s){
  if(s.phase!=="run")return;
  if(s.rail)return;
  if(s.h>.10)s.vy=Math.min(-2.6,s.vy);
  s.slide=1.03;
}
function hit(s,obstacle) {
  if(s.immunity>0)return;
  s.combo=0;s.wallSeries=0;
  if(s.shield){
    s.shield=false;s.immunity=1.9;s.stagger=.51;
    notify(s,"Protection utilisée","Tu continues !","warn",1.2);
  }else{
    s.phase="over";
    s.reason={crate:"Une caisse sur la voie. Saute ou change de voie.",arch:"Une barre basse. Glisse dessous ou change de voie.",barrier:"Une voie barrée. Rejoins l’autre voie."}[obstacle.type];
  }
}
function paintWall(s,gate) {
  gate.done=true;
  const nearest=Math.abs(s.z-laneZ[0])<Math.abs(s.z-laneZ[1])?0:1;
  const selected=gate.choices[nearest],correct=selected===gate.order.answer;
  gate.selected=selected;s.walls++;s.correct+=Number(correct);
  const entry={order:gate.order,selected,correct,hint:gate.hint};s.history.push(entry);
  if(s.history.length>40)s.history.shift();
  if(correct){
    s.paint+=s.pigment>0?2:1;s.wallSeries++;
    const restore=!s.shield && s.wallSeries%2===0;if(restore)s.shield=true;
    s.fx.push({kind:"paint",at:s.t,lane:nearest});
    notify(s,restore?"Protection regagnée":"Fresque réussie",gate.order.fr,"paint",2.4);
  }else{
    s.wallSeries=0;
    if(!s.returns.some(r=>r.order.id===gate.order.id))s.returns.push({order:gate.order,gate:s.gateN+1});
    notify(s,"Motif à revoir",gate.order.explanationFr,"warn",3.3);
  }
}
function tick(s,dt) {
  s.t+=dt;s.d=metresAt(s.t);s.speed=speedAt(s.t);
  s.z+=(laneZ[s.lane]-s.z)*(1-Math.exp(-dt*12));
  s.tilt*=Math.exp(-dt*5.5);s.immunity=Math.max(0,s.immunity-dt);s.stagger=Math.max(0,s.stagger-dt);
  s.slide=Math.max(0,s.slide-dt);s.pigment=Math.max(0,s.pigment-dt);
  const prevH=s.h;
  if(s.rail){
    if(s.d<=s.rail.x+3.25) s.h=.58;
    else {s.rail=null;s.vy=.24;}
  }
  if(!s.rail && (s.h>0||s.vy>0)){s.vy-=13.8*dt;s.h=Math.max(0,s.h+s.vy*dt);if(!s.h)s.vy=0;}
  schedule(s);
  for(const item of s.obstacles) {
    if(item.done)continue;
    const dx=s.d-item.x, dz=Math.abs(s.z-laneZ[item.lane]);
    if(item.type==="rail"){
      if(dx>3.25){item.done=true;continue;}
      if(dz<.4 && dx>=0 && dx<3.05 && !s.rail && ((s.vy<0 && prevH>=.56 && s.h<=.66) || (s.slide>.12 && dx<.75))){
        s.rail=item;s.h=.58;s.vy=0;s.slide=0;s.grinds++;s.combo++;
        s.fx.push({kind:"grind",at:s.t});notify(s,"Grind !",s.combo>1?"Série × "+s.combo:"Sur le rail");
      }
      continue;
    }
    if(item.type==="drop"){
      if(dx>.48){item.done=true;continue;}
      const hand=s.h+(s.slide>0?.60:.99),magnet=s.pigment>0;
      if(Math.abs(dx)<.32&&dz<(magnet?1.48:.53)&&Math.abs(hand-item.y)<(magnet?1.45:.62)){
        item.done=true;s.drops++;s.fx.push({kind:"drop",at:s.t});
        if(s.drops%6===0){s.pigment=8;notify(s,"Peinture vive","Six gouttes de pigment !","paint");}
      }
      continue;
    }
    if(item.type==="charge"||item.type==="shield"){
      if(dx>.7){item.done=true;continue;}
      if(Math.abs(dx)<(s.pigment>0?.65:.42)&&dz<(s.pigment>0?1.5:.56)&&s.h<1.6){
        item.done=true;
        if(item.type==="shield"){s.shield=true;notify(s,"Protection","Le prochain choc est absorbé.");}
        else {s.pigment=8;notify(s,"Peinture vive","Aimant et double pigment · 8 s");}
        s.fx.push({kind:"pickup",at:s.t});
      }
      continue;
    }
    if(dx>.35){item.done=true;continue;}
    if(Math.abs(dx)<.28 && dz<.43){
      const clear=item.type==="crate"?s.h>.48:item.type==="arch"?s.h<.09 && s.slide>0:false;
      if(!clear){item.done=true;hit(s,item);if(s.phase==="over")return;}
    }
  }
  for(const gate of s.gates)if(!gate.done && s.t>=gate.time)paintWall(s,gate);
  s.readGate=s.gates.find(g=>!g.done && s.t>=g.opens)??null;
  s.obstacles=s.obstacles.filter(o=>o.x>s.d-12);
  s.gates=s.gates.filter(g=>g.x>s.d-12);
  s.fx=s.fx.filter(e=>s.t-e.at<1.5);
  if(s.feedback && s.feedback.until<=s.t)s.feedback=null;
}
export function advanceSkate(s,seconds){
  if(!Number.isFinite(seconds)||seconds<=0 || s.phase!=="run")return;
  let rest=Math.min(seconds,.20);
  while(rest>.000001 && s.phase==="run"){const dt=Math.min(1/90,rest);tick(s,dt);rest-=dt;}
}
export function nextHazard(s){
  return s.obstacles.find(o=>!o.done && o.lane===s.lane && ["crate","arch","barrier","rail"].includes(o.type) &&
    o.time>=s.t-.10 && o.time-s.t<2.75);
}
export function skatePose(s){return s.phase==="over"||s.stagger>0?"stumble":s.rail?"grind":s.h>.045?"jump":s.slide>0?"slide":"run";}
