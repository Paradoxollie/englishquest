"use client";

import { useEffect, useLayoutEffect, useRef, type PointerEvent as ReactPointer, type ReactNode } from "react";
import { patrolArt } from "@/lib/games/blaster-patrol-art";
import { createPatrol, neutralPatrolInput, patrolShipWidth, patrolTargetWidth, placePatrolMarks, startPatrolWave,
  tickPatrol, BONUS_LABELS, type PatrolBonus, type PatrolEvent, type PatrolWorld } from "@/lib/games/blaster-patrol";
import { englishCargos, type SalvoRound } from "@/lib/games/blaster-salvos";

interface Props {
  round: SalvoRound; level: number; sector: number; paused: boolean; shipImage: string | null;
  orders: ReactNode;
  onEvent: (event: PatrolEvent) => void;
}
const ink = ["#ffdb63","#ff7654","#ddab78","#9aeadb"];
const BONUS_ICONS: Record<PatrolBonus,string> = {slow:"❄",triple:"⋔",shield:"⬟"};
const stars = Array.from({length:53},(_,i)=>({
  x: ((i*193+67)%997)/997, y: ((i*331+171)%991)/991, layer: 1+i%3,
}));
function paint(ctx: CanvasRenderingContext2D, w: PatrolWorld, rocks: HTMLImageElement[], reduced: boolean) {
  const W=w.width,H=w.height,t=w.time;
  ctx.clearRect(0,0,W,H);
  if(!reduced) {
    for(const s of stars) {
      const y=((s.y*H+t*(11+16*s.layer))%(H+12))-5;
      const x=s.x*W+(w.shipX-.5)*s.layer*-4;
      ctx.fillStyle=s.layer===3?"#ffe5a0":"#aac2c9";ctx.globalAlpha=.23+s.layer*.16;
      ctx.fillRect(x,y,s.layer===3?1.9:1.25,1+s.layer*1.4);
      if(s.layer===3)ctx.fillRect(x-1.7,y+1.8,5,1);
    }
  }
  ctx.globalAlpha=1;ctx.lineJoin="round";ctx.lineCap="round";
  for(const r of w.rocks) {
    const x=r.x*W,y=r.y*H,d=r.size;
    const trail=r.dx/r.dy*W/H;
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.moveTo(-d*.30,-d*.13);ctx.lineTo(-d*.35-trail*d,-d*1.65);
    ctx.lineTo(-d*.02,-d*.74);ctx.lineTo(d*.02-trail*d*1.04,-d*2.12);ctx.lineTo(d*.31,-d*.08);ctx.closePath();
    ctx.fillStyle="#ec6944";ctx.globalAlpha=.76;ctx.fill();
    ctx.globalAlpha=1;ctx.rotate(r.angle);
    const sprite=rocks[r.variant];
    if(sprite?.naturalWidth)ctx.drawImage(sprite,-d/2,-d/2,d,d);
    else {ctx.fillStyle="#d88c46";ctx.strokeStyle="#301e2a";ctx.lineWidth=2;ctx.beginPath();
      for(let j=0;j<8;j++){const a=j*Math.PI/4,k=d*(j%2?.42:.51);ctx.lineTo(Math.cos(a)*k,Math.sin(a)*k);}
      ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }
  for(const b of w.bolts){
    const x=b.x*W,y=b.y*H;
    ctx.strokeStyle="#6c2b1d";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,y+11);ctx.lineTo(x,y-9);ctx.stroke();
    ctx.strokeStyle="#ffb845";ctx.lineWidth=5.5;ctx.stroke();
    ctx.strokeStyle="#fff8ce";ctx.lineWidth=2.3;ctx.stroke();
  }
  const ship=patrolShipWidth(w);
  ctx.save();ctx.translate(w.shipX*W,w.shipY*H);ctx.rotate(w.bank*.19);
  for(const side of [-1,1]){
    const x=side*ship*.16,y=ship*.27;
    const trail=ship*(.37+(reduced?0:.115*Math.sin(t*35+side)));
    ctx.beginPath();ctx.moveTo(x-ship*.067,y);ctx.lineTo(x-ship*.047,y+trail*.60);
    ctx.lineTo(x-ship*.010-w.bank*3,y+trail);ctx.lineTo(x+ship*.068,y);ctx.closePath();
    ctx.fillStyle="#f47a34";ctx.strokeStyle="#4a2d38";ctx.lineWidth=1.5;ctx.stroke();ctx.fill();
    ctx.fillStyle="#ffef9b";ctx.beginPath();ctx.moveTo(x-ship*.036,y);ctx.lineTo(x,y+trail*.65);ctx.lineTo(x+ship*.033,y);ctx.fill();
  }
  if (w.shield) {
    ctx.beginPath();ctx.ellipse(0,0,ship*.51,ship*.54,0,0,Math.PI*2);
    ctx.strokeStyle="#b6f1e4";ctx.lineWidth=2.7;ctx.stroke();
    ctx.setLineDash([ship*.12,ship*.095]);ctx.lineWidth=1.4;ctx.strokeStyle="#fff3ac";ctx.stroke();ctx.setLineDash([]);
  }
  if(w.cooldown>.125){ctx.fillStyle="#fff4ad";ctx.beginPath();ctx.moveTo(-6,-ship*.43);ctx.lineTo(0,-ship*.72);ctx.lineTo(6,-ship*.43);ctx.fill();}
  ctx.restore();
  for(const b of w.bursts) {
    const phase=b.age/.40, radius=(b.ink===0?30:21)*(reduced?1:.63+phase*.85);
    ctx.save();ctx.translate(b.x*W,b.y*H);ctx.rotate(-.12);ctx.globalAlpha=Math.min(1,(1-phase)*2);
    ctx.beginPath();
    for(let i=0;i<24;i++){const a=i*Math.PI/12,r=radius*(i%2?.65:1+(i%5)*.045);
      ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.69);}
    ctx.closePath();ctx.fillStyle=ink[b.ink];ctx.strokeStyle="#241f2c";ctx.lineWidth=2.2;ctx.fill();ctx.stroke();
    if(b.ink===0){ctx.fillStyle="#243341";ctx.font="italic 900 "+Math.round(radius*.61)+"px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("ZAP!",0,1);}
    ctx.restore();
  }
  for(const s of w.sparks) {
    const life=1-s.age/s.life,x=s.x*W,y=s.y*H;
    ctx.globalAlpha=life;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-s.dx*.044*life,y-s.dy*.044*life);
    ctx.strokeStyle="#29223a";ctx.lineWidth=4.7*life+.7;ctx.stroke();
    ctx.strokeStyle=ink[s.ink];ctx.lineWidth=2.8*life+.5;ctx.stroke();
  }
  ctx.globalAlpha=1;
}

export function PatrolStage({round,level,sector,paused,shipImage,orders,onEvent}:Props) {
  const board=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null), sky=useRef<HTMLImageElement>(null);
  const plane=useRef<HTMLImageElement>(null), stick=useRef<HTMLDivElement>(null);
  const capRef=useRef<HTMLDivElement>(null), gauge=useRef<HTMLDivElement>(null), gaugeName=useRef<HTMLElement>(null);
  const supply=useRef<HTMLOutputElement>(null), activeBonuses=useRef<HTMLSpanElement>(null);
  const contacts=useRef<(HTMLDivElement|null)[]>([]);
  const rockImages=useRef<HTMLImageElement[]|null>(null);
  const world=useRef<PatrolWorld|null>(null);
  const keys=useRef(new Set<string>()), input=useRef(neutralPatrolInput());
  const controls=useRef({ drag:-1, stick:-1, fire:-1, tap:false, fromX:0, fromY:0, shipX:0, shipY:0 });
  const active=useRef(!paused), listener=useRef(onEvent);
  const picture=round.kind==="picture";
  const label=(i:number)=>englishCargos(round)?round.choices[i].en:round.choices[i].fr;
  const long=!picture && round.choices.some((_,i)=>label(i).length>17);

  useLayoutEffect(()=>{listener.current=onEvent;active.current=!paused;},[onEvent,paused]);
  useLayoutEffect(()=>{
    const element=board.current, surface=canvas.current;
    if(!element||!surface)return;
    const w=world.current ?? createPatrol(level,sector);
    world.current=w;
    w.sector=sector;
    startPatrolWave(w,round.choices.indexOf(round.target.word),false);
    function size(){
      if(!element||!surface)return;
      w.width=element.clientWidth||1;w.height=element.clientHeight||1;
      w.stacked=long && w.width<540;
      const scale=Math.min(window.devicePixelRatio||1,1.75);
      const bw=Math.round(w.width*scale),bh=Math.round(w.height*scale);
      if(surface.width!==bw||surface.height!==bh){surface.width=bw;surface.height=bh;}
      surface.getContext("2d")?.setTransform(bw/w.width,0,0,bh/w.height,0,0);
      contacts.current.forEach((el,i)=>{
        if(!el||!w.marks[i])return;
        el.style.width=patrolTargetWidth(w,long,picture)+"px";
        w.marks[i].width=el.offsetWidth;w.marks[i].height=el.offsetHeight;
      });
      if(plane.current)plane.current.style.width=patrolShipWidth(w)+"px";
      placePatrolMarks(w);
      syncSprites(w);
    }
    function syncSprites(sim:PatrolWorld){
      contacts.current.forEach((el,i)=>{
        const m=sim.marks[i];if(!el||!m)return;
        el.style.transform=`translate3d(${m.x*sim.width-m.width*.5}px,${m.y*sim.height-m.height*.5}px,0)`;
        el.style.visibility=m.gone?"hidden":"visible";
        el.style.opacity=String(Math.max(0,1-sim.departure/.46));
      });
      if(plane.current){
        plane.current.style.transform=`translate3d(${sim.shipX*sim.width}px,${sim.shipY*sim.height}px,0) translate(-50%,-50%) rotate(${sim.bank*11}deg) scaleX(${1-Math.abs(sim.bank)*.10})`;
        plane.current.style.opacity=sim.immunity>0?".68":"1";
      }

      const cap=capRef.current, pickup=sim.capsule;
      if (cap) {
        if(cap.hidden!==!pickup)cap.hidden=!pickup;
        if (pickup) {
          if(cap.dataset.kind!==pickup.kind)cap.dataset.kind=pickup.kind;
          cap.style.transform=`translate3d(${pickup.x*sim.width}px,${pickup.y*sim.height}px,0) translate(-50%,-50%)`;
          const name="Capsule "+BONUS_LABELS[pickup.kind];
          if(cap.getAttribute("aria-label")!==name) cap.setAttribute("aria-label",name);
        }
      }
      if (gauge.current) {
        const energy=String(Math.round(sim.energy/5)*5);
        if(gauge.current.getAttribute("aria-valuenow")!==energy) {
          gauge.current.setAttribute("aria-valuenow",energy);
          gauge.current.style.setProperty("--charge",energy+"%");
        }
        if(gaugeName.current) {
          const name=sim.recharging?"Recharge…":"Énergie du tir";
          if(gaugeName.current.textContent!==name) gaugeName.current.textContent=name;
        }
        if(gauge.current.dataset.recharge!==String(sim.recharging)) gauge.current.dataset.recharge=String(sim.recharging);
      }
      const equipped = [sim.slow>0?"Ralenti "+Math.ceil(sim.slow)+" s":"",sim.triple>0?"Tir triple "+Math.ceil(sim.triple)+" s":"",sim.shield?"Bouclier prêt":""].filter(Boolean).join(" · ");
      if (activeBonuses.current && activeBonuses.current.textContent!==equipped) activeBonuses.current.textContent=equipped;
      const legend = pickup ? BONUS_ICONS[pickup.kind]+" "+BONUS_LABELS[pickup.kind]+" à saisir" : equipped ? "" : "Capsule dans "+sim.hitsToDrop+" "+(sim.hitsToDrop===1?"cible":"cibles");
      if(supply.current && supply.current.textContent!==legend) supply.current.textContent=legend;
      if(sky.current)sky.current.style.transform=`translate3d(${(.5-sim.shipX)*13}px,${Math.sin(sim.time*.15)*7}px,0) scale(1.08)`;
    }
    size();
    const observer=new ResizeObserver(size);observer.observe(element);
    for(const el of contacts.current)if(el)observer.observe(el);
    const rocks=rockImages.current ?? patrolArt.rocks.map(src=>{const img=new Image();img.src=src;return img;});
    rockImages.current=rocks;
    const ctx=surface.getContext("2d");
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, last=0;
    function loop(now:number) {
      if(active.current && !document.hidden){
        const delta=last?Math.min((now-last)/1000,.08):0;
        const set=keys.current,v=input.current;
        const dx=v.dx+Number(set.has("right"))-Number(set.has("left"));
        const dy=v.dy+Number(set.has("down"))-Number(set.has("up"));
        const fire=v.firing||controls.current.tap||set.has("fire");
        let remaining=delta;
        while(remaining>.00001){
          const slice=Math.min(.033,remaining);
          const events=tickPatrol(w,{dx,dy,aim:dx||dy?null:v.aim,firing:fire},slice);
          for(const event of events){if(event.kind==="shot")controls.current.tap=false;listener.current(event);}
          if(w.recharging)controls.current.tap=false;
          remaining-=slice;
        }
        syncSprites(w);
        if(ctx)paint(ctx,w,rocks,motion.matches);
      }
      last=now;frame=requestAnimationFrame(loop);
    }
    frame=requestAnimationFrame(loop);
    return()=>{observer.disconnect();cancelAnimationFrame(frame);};
  },[round,level,sector,long,picture]);

  useEffect(()=>{
    const bindings:Record<string,string>={ArrowLeft:"left",KeyA:"left",KeyQ:"left",ArrowRight:"right",KeyD:"right",
      ArrowUp:"up",KeyW:"up",KeyZ:"up",ArrowDown:"down",KeyS:"down",Space:"fire"};
    const reset=()=>{keys.current.clear();input.current=neutralPatrolInput();
      Object.assign(controls.current,{drag:-1,stick:-1,fire:-1,tap:false});stick.current?.style.setProperty("--jx","0px");stick.current?.style.setProperty("--jy","0px");};
    reset();
    const key=(e:KeyboardEvent)=>{
      const binding=bindings[e.code];
      if(!binding||paused||e.altKey||e.metaKey||e.ctrlKey)return;
      if(e.target instanceof HTMLElement && (e.target.closest("input,select,textarea") || (e.code==="Space"&&e.target.closest("button:not(.pt-fire)"))))return;
      e.preventDefault();
      if(e.type==="keydown"){keys.current.add(binding);if(binding!=="fire")input.current.aim=null;else if(!e.repeat)controls.current.tap=true;}
      else keys.current.delete(binding);
    };
    window.addEventListener("keydown",key);window.addEventListener("keyup",key);window.addEventListener("blur",reset);
    return()=>{reset();window.removeEventListener("keydown",key);window.removeEventListener("keyup",key);window.removeEventListener("blur",reset);};
  },[paused]);
  function beginFire(e: ReactPointer<HTMLElement>) {
    const c = controls.current;
    if (paused || e.button !== 0 || c.fire !== -1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    c.fire = e.pointerId;
    c.tap = true;
    input.current.firing = true;
  }
  function pilot(e:ReactPointer<HTMLDivElement>,start:boolean){
    const w=world.current,c=controls.current;if(!w||paused)return;
    if(e.pointerType==="mouse"){
      if(start){
        if(e.button!==0)return;
        e.currentTarget.focus({preventScroll:true});
        beginFire(e);
      }else{
        const bounds=e.currentTarget.getBoundingClientRect();
        input.current.aim={x:(e.clientX-bounds.left)/bounds.width,y:(e.clientY-bounds.top)/bounds.height};
      }
      return;
    }
    if(start){if(c.drag!==-1||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);c.drag=e.pointerId;
      c.fromX=e.clientX;c.fromY=e.clientY;c.shipX=w.shipX;c.shipY=w.shipY;e.currentTarget.focus({preventScroll:true});}
    if(c.drag===e.pointerId)input.current.aim={x:c.shipX+(e.clientX-c.fromX)*1.35/w.width,y:c.shipY+(e.clientY-c.fromY)*1.35/w.height};
  }
  function steer(e:ReactPointer<HTMLDivElement>,start:boolean){
    const c=controls.current;if(paused)return;
    if(start){if(c.stick!==-1||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);c.stick=e.pointerId;input.current.aim=null;}
    if(c.stick!==e.pointerId)return;
    const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36);
    const k=Math.max(1,Math.hypot(x,y));input.current.dx=x/k;input.current.dy=y/k;
    e.currentTarget.style.setProperty("--jx",x/k*14+"px");e.currentTarget.style.setProperty("--jy",y/k*14+"px");
  }
  function release(id:number){
    const c=controls.current;
    if(c.drag===id){c.drag=-1;input.current.aim=null;}
    if(c.stick===id){c.stick=-1;input.current.dx=0;input.current.dy=0;stick.current?.style.setProperty("--jx","0px");stick.current?.style.setProperty("--jy","0px");}
    if(c.fire===id){c.fire=-1;input.current.firing=false;}
  }
  return <>
    <div className="pt-field" ref={board} tabIndex={paused ? -1 : 0} inert={paused} role="region" aria-label="Zone de vol" aria-describedby="pt-order"
      onPointerDown={e=>pilot(e,true)} onPointerMove={e=>pilot(e,false)} onLostPointerCapture={e=>release(e.pointerId)}
      onPointerLeave={e=>{if(e.pointerType==="mouse"&&!e.currentTarget.hasPointerCapture(e.pointerId))input.current.aim=null;}}
      onPointerUp={e=>release(e.pointerId)} onPointerCancel={e=>release(e.pointerId)}>
      <img className="pt-sky" ref={sky} src={patrolArt.sky} alt="" draggable={false}/>
      <canvas className="pt-effects" ref={canvas} aria-hidden="true"/>
      <div className="pt-traffic" role="list" aria-label="Cargaisons en approche">
        {round.choices.map((word,i)=><div role="listitem" key={word.en} data-slot={i} ref={el=>{contacts.current[i]=el;}}
          className={picture?"pt-contact pt-picture":"pt-contact pt-word"} aria-label={picture?word.fr:undefined}>
          <img className="pt-saucer" src={patrolArt.courier} alt="" draggable={false}/>
          {picture?<img className="pt-parcel" src={word.art} alt="" draggable={false}/>:<span lang={englishCargos(round)?"en":"fr"}>{label(i)}</span>}
        </div>)}
      </div>
      <div className="pt-capsule" role="img" ref={capRef} hidden><i aria-hidden="true" className="pt-chip-slow">❄</i><i aria-hidden="true" className="pt-chip-triple">⋔</i><i aria-hidden="true" className="pt-chip-shield">⬟</i></div>
      <img className="pt-plane" ref={plane} src={shipImage || patrolArt.ship} alt="Ton vaisseau" draggable={false}
        onError={e=>{if(e.currentTarget.getAttribute("src")!==patrolArt.ship)e.currentTarget.src=patrolArt.ship;}}/>
    </div>
    {orders}
    <div className="pt-controls">
      <div ref={stick} className="pt-joystick" role="group" aria-label="Manche de pilotage" onPointerDown={e=>steer(e,true)} onPointerMove={e=>steer(e,false)}
        onPointerUp={e=>release(e.pointerId)} onPointerCancel={e=>release(e.pointerId)} onLostPointerCapture={e=>release(e.pointerId)}><span/></div>
      <div className="pt-keyboard"><span><kbd>↔</kbd> Souris ou flèches</span><span><kbd>●</kbd> Clic ou espace</span></div>
      <div className="pt-instruments">
        <div className="pt-capacitor"><b ref={gaugeName}>Énergie du tir</b><div className="pt-charge" ref={gauge} role="meter" aria-label="Énergie du canon" aria-valuemin={0} aria-valuemax={100} aria-valuenow={100}><i/></div></div>
        <div className="pt-supply"><span ref={activeBonuses}/><output ref={supply} aria-live="off">Capsule dans 2 cibles</output></div>
      </div>
      <button type="button" className="pt-fire" aria-label="Tirer" disabled={paused}
        onPointerDown={beginFire}
        onPointerUp={e=>release(e.pointerId)} onPointerCancel={e=>release(e.pointerId)} onLostPointerCapture={e=>release(e.pointerId)}
        onClick={e=>{if(e.detail===0)controls.current.tap=true;}}>Tirer</button>
    </div>
  </>;
}
