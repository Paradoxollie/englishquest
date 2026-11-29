import assert from "node:assert/strict";
import {startSkate,advanceSkate,jumpSkate,slideSkate,steerSkate,metresAt,speedAt,laneZ} from "./skate-engine.mjs";
import {skateOrders,stencilLabels} from "./consignes.mjs";
const seeded=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function until(s,time,control=()=>{}){while(s.phase==="run"&&s.t<time-1e-7){control(s);advanceSkate(s,Math.min(1/45,time-s.t));}}
assert.equal(skateOrders.length,42);
for(const o of skateOrders){assert.ok(o.en.length<=90&&o.fr&&o.explanationFr&&o.options.includes(o.answer)&&new Set(o.options).size===2);assert.ok(o.options.every(k=>stencilLabels[k].en));}
const coast=startSkate(1,seeded(7));until(coast,3.1);assert.equal(coast.shield,false);until(coast,10);assert.equal(coast.phase,"over");assert.match(coast.reason,/barre/i);
const practise=startSkate(1,seeded(5));
until(practise,2.46);jumpSkate(practise);until(practise,3.25);assert.ok(practise.shield);assert.ok(practise.drops>=2);
const arch=practise.obstacles.find(o=>o.type==="arch");until(practise,arch.time-.30);slideSkate(practise);until(practise,arch.time+.33);assert.ok(practise.shield);
const rail=practise.obstacles.find(o=>o.type==="rail");assert.ok(rail);steerSkate(practise,rail.lane);
until(practise,rail.time-.45);jumpSkate(practise);until(practise,rail.time+.51);assert.ok(practise.rail);assert.equal(practise.grinds,1);assert.equal(practise.h,.58);
const first=practise.readGate;assert.ok(first);steerSkate(practise,first.choices.indexOf(first.order.answer));
until(practise,first.time+.01);assert.equal(practise.correct,1);assert.equal(practise.walls,1);assert.ok(practise.paint>=1);
function pilot(s,wrongFirst=false){
  const gate=s.readGate;
  if(gate && gate.time-s.t<2.2){
    const wanted=gate.choices.indexOf(gate.order.answer);steerSkate(s,wrongFirst&&s.walls===0?1-wanted:wanted);return;
  }
  const impending=s.obstacles.filter(o=>["crate","arch","barrier"].includes(o.type)&&!o.done&&o.time-s.t>-.12&&o.time-s.t<1.10);
  if(!impending.length)return;
  const same=impending.find(o=>o.lane===s.lane);if(!same)return;
  const other=impending.find(o=>o.lane!==s.lane);
  if(!other||same.type==="barrier"){steerSkate(s,1-s.lane);return;}
  if(same.time-s.t<.35&&same.time-s.t>.25){
    if(same.type==="crate"&&s.h<.02)jumpSkate(s);
    if(same.type==="arch"&&s.slide<.1)slideSkate(s);
  }
}
for(let level=1;level<=7;level++){
 const s=startSkate(level,seeded(28+level));until(s,240,t=>pilot(t,true));
 assert.equal(s.phase,"run","survival over four minutes at level "+level);assert.ok(s.walls>=10);assert.equal(s.correct,s.walls-1);
 assert.ok(s.history.slice(2).some(e=>e.order.id===s.history[0].order.id),"missed order returns after an intervening mural");
 assert.ok(speedAt(240)>speedAt(60)&&speedAt(60)>speedAt(15));assert.equal(s.d,metresAt(s.t));
 assert.ok(s.obstacles.length<24&&s.gates.length<4&&s.history.length<=40);assert.ok(laneZ.includes(laneZ[s.lane]));
}
console.log("PASS 42 orders, seven four-minute runs, speed and bounded course generation, real falls, low arch, moving lanes, airborne collection, grind, mural feedback and spaced retry.");
