(() => {
  "use strict";
  const by = id => document.getElementById(id);
  const art = window.RELAY_ART;
  const missions = window.RELAY_MISSIONS;
  const labels = { key:"Key", map:"Map", seeds:"Seeds", lens:"Lens", letter:"Letter", tools:"Tools", tower:"Clock tower", greenhouse:"Greenhouse", radio:"Radio station", workshop:"Workshop" };
  const parcels = ["key","map","seeds","lens","letter","tools"];
  const stops = ["tower","greenhouse","radio","workshop"];
  const levels = ["","A1","A2","A2+","B1","B1+","B2","B2+"];
  const shuffled = arr => { const copy=[...arr]; for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy; };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.style.setProperty("--sky",'url("'+art.sky+'")');
  // A small repeating print layer separates the distant city from the playable roof.
  const trim=document.createElement("canvas");trim.width=672;trim.height=73;
  const tc=trim.getContext("2d");tc.strokeStyle="#384d54";tc.lineWidth=2;tc.fillStyle="#807171";
  function roof(points,fill){tc.beginPath();tc.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)tc.lineTo(points[i],points[i+1]);tc.closePath();tc.fillStyle=fill;tc.fill();tc.stroke();}
  roof([-2,73,-2,59,34,59,35,54,125,54,143,66,224,66,224,73],"#9a7e72");
  roof([57,55,65,36,83,36,91,55],"#8e7774");roof([62,36,73,29,86,36],"#647479");
  roof([264,73,278,55,317,48,337,58,399,56,407,47,454,47,462,64,505,64,506,73],"#927a77");
  roof([365,56,366,30,375,29,375,56],"#86706c");roof([363,29,363,24,378,24,378,29],"#b2927b");
  roof([540,73,540,65,579,65,593,50,626,50,640,64,674,64,674,73],"#90766c");
  tc.beginPath();tc.moveTo(186,70);tc.lineTo(186,24);tc.moveTo(175,29);tc.lineTo(196,25);tc.moveTo(187,40);tc.quadraticCurveTo(230,61,278,46);tc.stroke();
  by("parapets").style.backgroundImage='url("'+trim.toDataURL()+'")';
  by("coverMaya").src=art.cover || art.jump || art.frames[0];
  by("figure").src=art.frames[0];
  art.frames.forEach(url=>{const img=new Image();img.src=url;});
  let progress={};
  try { const saved=JSON.parse(localStorage.getItem("eq-roofline-livraisons-1")||"{}"); if(saved&&typeof saved==="object")progress=saved; } catch {}
  let mission, phase="home", stage=0, paused=false, distance=0, nextStop=0, elapsed=0, height=0, velocity=0, stamps=0, stumble=0, calltime=0, boxWidth=0, boxHeight=0, actorX=0, lastTime=null, frameId=0, sprite="", step=0, assisted=[],entities=[], focusBeforePause=null;
  function nextMission() {
    const pool=missions.filter(m=>m.level===Number(by("level").value));
    const done=Array.isArray(progress[pool[0].level])?progress[pool[0].level]:[];
    const available=pool.filter(m=>!done.includes(m.id));
    return available[0]||pool.find(m=>m.id===done[0])||pool[0];
  }
  function configureHome() {
    mission=nextMission();
    by("objective").textContent=mission.objective;
  }
  function screen(id) {
    for(const name of ["home","play","finish"])by(name).hidden=name!==id;
    document.body.classList.toggle("in-game",id==="play");
  }
  function setPhase(to) {
    phase=to;by("play").dataset.phase=to;by("play").dataset.stage=String(stage);
    const atDesk=["brief","choose","report","ready"].includes(to);
    by("play").classList.toggle("stage-active",atDesk);
    by("runActions").hidden=to!=="run";by("desk").hidden=!atDesk;
    by("field").tabIndex=to==="run"?0:-1;
    by("pause").hidden=to==="home"||to==="finish";
    [...document.querySelectorAll(".route span")].forEach((el,i)=>{
      el.className=i===stage?"current":i<stage?"past":"";
      if(i===stage)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");
    });
    measure();
  }
  function button(text,fn,klass="option") {
    const b=document.createElement("button");b.type="button";b.className=klass;b.textContent=text;b.addEventListener("click",fn);return b;
  }
  function clearDesk(label,heading) {
    by("stageName").textContent=label;by("question").textContent=heading;by("hintText").hidden=true;by("response").textContent="";
    by("options").replaceChildren();by("sentence").hidden=true;by("hint").hidden=true;
  }
  function focusDesk(){by("question").focus({preventScroll:true});}
  function measure(){const rect=by("field").getBoundingClientRect();if(rect.width){boxWidth=rect.width;boxHeight=rect.height;actorX=Math.min(145,Math.max(48,boxWidth*.185));}}
  function start() {
    configureHome();stage=0;distance=0;nextStop=0;height=0;velocity=0;stumble=0;stamps=0;elapsed=0;assisted=[false,false,false];paused=false;lastTime=null;calltime=0;
    removeEntities();by("figure").src=art.frames[0];sprite=art.frames[0];by("stamps").textContent="0";by("callout").hidden=true;by("parcel-tag").hidden=true;
    by("runLevel").textContent=levels[mission.level]+" · Courrier des toits";by("runTitle").textContent=mission.title;by("noteText").textContent=mission.note;
    screen("play");setPhase("brief");clearDesk("BUREAU DES DÉPARTS","Lis la dépêche de Sam");
    by("response").textContent="Pendant la course, saute les cheminées et attrape les timbres. Le message reste à portée de main.";
    by("options").append(button("Partir sur les toits",()=>beginLeg(1),"primary"));by("stationLabel").textContent="Départ";
    drawIcon(by("stationIcon"),"letter");render();focusDesk();window.scrollTo(0,0);
  }
  function removeEntities(){entities.forEach(e=>e.el.remove());entities=[];}
  function addEntity(kind,x,y=0) {
    const el=document.createElement("div");el.className="thing "+kind;el.setAttribute("aria-hidden","true");if(kind==="stamp")el.textContent="★";
    by("things").append(el);entities.push({kind,x,y,el,done:false});
  }
  function beginLeg(target) {
    stage=target-1;setPhase("run");clearDesk("","");by("callout").hidden=true;calltime=0;removeEntities();lastTime=null;stumble=0;
    const base=distance, branch=stops.indexOf(mission.stop), length=[0,610,690,575+branch*44][target], variation=(missions.indexOf(mission)+(target===3?branch:0))%3;
    nextStop=base+length;by("stationLabel").textContent=["",labels[mission.pickup]||"Dépôt","Aiguillage",labels[mission.stop]][target];
    drawIcon(by("stationIcon"),target===3?mission.stop:target===2?"map":mission.pickup||"letter");
    const first=base+178+variation*12;
    addEntity("stamp",first-35,.20);addEntity("vent",first);addEntity("stamp",first+13,.27);
    const second=base+407+variation*16;addEntity("stamp",second-38,.20);addEntity("vent",second);addEntity("stamp",second+13,.28);
    render();by("field").focus({preventScroll:true});schedule();
  }
  function jump() {
    if(phase!=="run"||paused||height>.5||velocity>0)return;
    height=.6;velocity=2.9*jumpPeak()/.54;
  }
  function jumpPeak(){return Math.min(106,Math.max(57,boxHeight*.27));}
  function call(text,time){by("callout").textContent=text;by("callout").hidden=false;calltime=time;}
  function tick(dt) {
    elapsed+=dt;const peak=jumpPeak();
    if(height>0||velocity>0){velocity-=2*Math.pow(2.9/.54,2)*peak*.25*dt;height=Math.max(0,height+velocity*dt);if(!height)velocity=0;}
    const cruising=Math.min(151,Math.max(99,boxWidth*.245))+(mission.level>4?6:0)+stage*3;
    if(stumble>0)stumble-=dt;
    distance+=cruising*(stumble>0?.50:1)*dt;
    for(const e of entities) {
      if(e.done)continue;const gap=e.x-distance;
      if(e.kind==="vent"&&Math.abs(gap)<15&&height<23){
        e.done=true;stumble=.75;call("Oups !",.7);
      }else if(e.kind==="stamp"&&Math.abs(gap)<21&&Math.abs(height+17-e.y*boxHeight)<26){
        e.done=true;e.el.hidden=true;stamps++;by("stamps").textContent=String(stamps);call("+1 timbre",.6);
      }
    }
    if(calltime>0){calltime-=dt;if(calltime<=0)by("callout").hidden=true;}
    if(distance>=nextStop){distance=nextStop;height=0;velocity=0;stage++;arrive();}
  }
  function render(){
    const d=Math.round(distance);
    by("sky").style.backgroundPositionX=(-d*(reduced?.12:.29))+"px";
    by("parapets").style.backgroundPositionX=(-d*.55)+"px";
    by("ground").style.backgroundPositionX=(-d)+"px";
    by("stationmark").style.transform="translateX("+Math.round(actorX+nextStop-distance+28)+"px)";
    const running=phase==="run";const bob=running&&height===0&&!reduced?Math.abs(Math.sin(elapsed*11))*3:0;
    const at=height>4?(art.jump||art.frames[0]):art.frames[running?Math.floor(elapsed*(stumble>0?4:8))%art.frames.length:0];
    if(sprite!==at){sprite=at;by("figure").src=at;}
    const runner=by("runner"),w=runner.offsetWidth;
    runner.style.transform="translate("+Math.round(actorX-w*.5)+"px,"+-Math.round(height+bob)+"px) rotate("+(stumble>0?-7:0)+"deg)";
    by("shadow").style.transform="translateX("+Math.round(actorX-24)+"px) scaleX("+Math.max(.36,1-height/180)+")";
    for(const e of entities)e.el.style.transform="translate("+Math.round(actorX+e.x-distance-(e.kind==="vent"?20:13))+"px,"+-Math.round(e.y*boxHeight)+"px)";
  }
  function schedule(){if(!frameId&&phase==="run"&&!paused)frameId=requestAnimationFrame(frame);}
  function frame(t){
    frameId=0;if(phase!=="run"||paused){lastTime=null;return;}
    const dt=lastTime===null?0:Math.min(.05,(t-lastTime)/1000);lastTime=t;tick(dt);render();schedule();
  }
  function arrive(){
    removeEntities();by("callout").hidden=true;by("stationLabel").textContent=stage===1?(labels[mission.pickup]||"Dépôt"):stage===2?"Aiguillage":labels[mission.stop];
    if(stage===3){report();return;}
    setPhase("choose");clearDesk(stage===1?"AU DÉPÔT":"À L’AIGUILLAGE",stage===1?"Quel colis prends-tu ?":"Où dois-tu le livrer ?");
    by("hint").hidden=false;
    const item=stage===1, ids=item?parcels:stops, answer=item?mission.parcel:mission.stop;
    const lower=mission.note.toLowerCase(), others=shuffled(ids.filter(x=>x!==answer));
    others.sort((a,b)=>Number(lower.includes(labels[b].toLowerCase()))-Number(lower.includes(labels[a].toLowerCase())));
    for(const id of shuffled([answer,...others.slice(0,2)])){
      const b=button("",()=>{if(id!==answer){assisted[stage-1]=true;b.disabled=true;b.dataset.wrong="yes";
        by("response").textContent="Reprends la dépêche de Sam. Tu peux essayer une autre réponse ou ouvrir l’indice.";return;}
        if(item)by("parcel-tag").hidden=false;
        setPhase("ready");clearDesk(item?"COLIS EN SACOCHE":"ITINÉRAIRE CONFIRMÉ",item?"Tu emportes le bon colis.":"Tu as trouvé la bonne adresse.");
        by("response").textContent=item?("En sacoche · "+labels[answer]):("Prochain arrêt · "+labels[answer]);
        by("options").append(button("Reprendre la course ➜",()=>beginLeg(stage+1),"primary"));focusDesk();
      });
      b.dataset.option=id;const icon=document.createElement("canvas");icon.width=116;icon.height=94;icon.setAttribute("aria-hidden","true");drawIcon(icon,id);
      const span=document.createElement("span");span.lang="en";span.textContent=labels[id];b.append(icon,span);by("options").append(b);
    }
    focusDesk();
  }
  function showHint(){
    if(!by("hintText").hidden){by("hintText").hidden=true;return;}
    assisted[stage-1]=true;by("hintText").textContent=stage===1?mission.parcelHint:stage===2?mission.stopHint:mission.modelFr;by("hintText").hidden=false;
  }
  function report(){
    setPhase("report");clearDesk("CHEZ LE DESTINATAIRE","Reconstitue le reçu en anglais");
    by("hint").hidden=false;by("sentence").hidden=false;by("sentence").textContent="…";step=0;
    let order=shuffled([0,1,2]);if(order.every((v,i)=>v===i))order=[1,2,0];
    for(const i of order) {
      const raw=mission.chunks[i].replace(/[.!?]$/,"");
      const caption=/^I(?:\b|’)/.test(raw)?raw:raw[0].toLowerCase()+raw.slice(1);
      const b=button(caption,()=>{
        if(i!==step){assisted[2]=true;by("response").textContent=step===0?"Quel groupe commence la phrase ?":"Relis ce que tu as déjà assemblé.";return;}
        b.disabled=true;step++;by("sentence").textContent=mission.chunks.slice(0,step).join(" ");by("response").textContent="";
        if(step===3){by("hint").hidden=true;by("options").replaceChildren(button("Signer le reçu ➜",finish,"primary"));}
      });b.lang="en";b.dataset.chunk=String(i);by("options").append(b);
    }
    focusDesk();
  }
  function finish(){
    setPhase("finish");screen("finish");
    const list=Array.isArray(progress[mission.level])?progress[mission.level]:[];
    progress[mission.level]=[...new Set([...list.filter(id=>id!==mission.id),mission.id])].slice(-3);
    try{localStorage.setItem("eq-roofline-livraisons-1",JSON.stringify(progress));}catch{}
    by("resultEn").textContent=mission.chunks.join(" ");by("resultFr").textContent=mission.modelFr;
    by("transferFr").textContent=mission.modelFr;by("transferEn").textContent=mission.chunks.join(" ");by("transferEn").hidden=true;by("reveal").hidden=false;by("transfer").open=false;
    by("takeaway").textContent=mission.takeaway;by("results").replaceChildren();
    for(const [i,t] of ["Colis","Adresse","Reçu"].entries()){const s=document.createElement("span");s.textContent=t+" · "+(assisted[i]?"avec aide ou nouvel essai":"du premier coup");by("results").append(s);}
    const s=document.createElement("span");s.textContent="Timbres de parcours · "+stamps;by("results").append(s);
    by("finishTitle").tabIndex=-1;by("finishTitle").focus({preventScroll:true});window.scrollTo(0,0);
  }
  function goHome(){if(frameId)cancelAnimationFrame(frameId);frameId=0;paused=false;by("pauseBox").hidden=true;by("play").inert=false;document.querySelectorAll("#play > [inert]").forEach(n=>n.inert=false);screen("home");setPhase("home");configureHome();by("start").focus({preventScroll:true});window.scrollTo(0,0);}
  function pause(){
    if(phase==="home"||phase==="finish"||paused)return;
    paused=true;focusBeforePause=document.activeElement;if(frameId)cancelAnimationFrame(frameId);frameId=0;lastTime=null;
    [...by("play").children].filter(el=>el!==by("pauseBox")).forEach(el=>el.inert=true);
    by("pauseBox").hidden=false;by("resume").focus();
  }
  function resume(){paused=false;by("pauseBox").hidden=true;[...by("play").children].forEach(el=>el.inert=false);(focusBeforePause?.isConnected?focusBeforePause:by("pause")).focus({preventScroll:true});lastTime=null;schedule();}
  by("start").addEventListener("click",start);by("level").addEventListener("change",configureHome);by("jump").addEventListener("pointerdown",e=>{if(e.button===0){e.preventDefault();jump();}});by("jump").addEventListener("click",jump);
  by("field").addEventListener("pointerdown",e=>{if(e.button===0)jump();});by("pause").addEventListener("click",pause);by("resume").addEventListener("click",resume);by("leave").addEventListener("click",goHome);by("menu").addEventListener("click",goHome);by("again").addEventListener("click",start);by("hint").addEventListener("click",showHint);
  by("reveal").addEventListener("click",()=>{by("transferEn").hidden=false;by("reveal").hidden=true;});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!e.repeat){if(paused)resume();else pause();return;}
    if(paused&&e.key==="Tab"){const a=by("resume"),b=by("leave");if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}return;}
    if(phase==="run"&&!paused&&["Space","ArrowUp","KeyW","KeyZ"].includes(e.code)){
      if(e.code==="Space"&&e.target===by("pause"))return;
      e.preventDefault();if(!e.repeat)jump();
    }
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&phase==="run")pause();});
  new ResizeObserver(()=>{measure();if(phase!=="home"&&phase!=="finish")render();}).observe(by("field"));
  configureHome();
  function drawIcon(canvas,id){
    const c=canvas.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.scale(2,2);c.lineWidth=2.3;c.lineJoin="round";c.lineCap="round";
    const ink="#253e43",cream="#ffdfa1",teal="#74aca7",brick="#c5674b";
    function shape(points,fill){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.stroke();}
    function stroke(points,col=ink){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.strokeStyle=col;c.stroke();}
    function ellipse(x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.stroke();}
    if(id==="key"){shape([16,24,37,11,42,15,39,18,42,21,38,24,34,20,21,30],cream);ellipse(16,30,9,8,"#e3ac52");ellipse(15,30,3,3,"#ffecd0");}
    if(id==="map"){shape([6,12,20,7,33,12,48,6,51,33,37,39,22,33,8,38],cream);stroke([20,8,22,32]);stroke([33,12,37,38]);stroke([10,27,16,22,23,24,28,17,39,22,45,14],brick);}
    if(id==="seeds"){shape([13,7,42,7,45,36,40,41,14,40,10,36],cream);shape([13,8,42,8,43,14,12,14],brick);stroke([27,34,28,23]);ellipse(23,24,5,3,teal);ellipse(32,21,5,3,teal);}
    if(id==="lens"){shape([32,27,37,25,48,36,44,40],brick);ellipse(24,21,13,13,"#e7bc68");ellipse(24,21,9,9,teal);stroke([19,21,23,16,26,16],"#fff4d7");}
    if(id==="letter"){shape([7,12,50,10,51,35,9,37],cream);stroke([8,13,28,27,49,11]);stroke([9,36,22,23]);stroke([50,34,35,23]);ellipse(29,25,3,3,brick);}
    if(id==="tools"){shape([11,24,46,24,46,37,11,37],brick);shape([15,23,20,12,22,15,19,24],cream);shape([32,24,39,10,44,11,42,16,38,17,35,26],teal);stroke([18,29,40,29]);}
    if(id==="tower"){shape([16,39,18,14,37,14,40,39],cream);shape([14,15,27,4,40,15],brick);ellipse(28,22,6,6,"#fff4d7");stroke([28,18,28,22,31,24]);stroke([13,40,42,40]);}
    if(id==="greenhouse"){shape([6,38,6,23,20,10,38,10,51,23,51,38],teal);stroke([6,23,51,23]);stroke([19,11,20,38]);stroke([37,11,37,38]);shape([24,38,24,27,33,27,33,38],cream);}
    if(id==="radio"){shape([12,39,27,15,42,39],cream);stroke([19,30,36,30]);stroke([16,37,33,23]);stroke([38,37,23,23]);stroke([27,15,27,8]);ellipse(27,8,3,3,brick);stroke([18,7,15,11,16,15],teal);stroke([37,7,40,11,39,15],teal);}
    if(id==="workshop"){shape([7,38,7,22,20,13,20,21,33,13,33,21,46,13,49,38],brick);shape([36,17,36,7,42,7,43,15],cream);shape([11,38,11,29,21,29,21,38],cream);stroke([28,28,32,28]);stroke([39,28,43,28]);}
  }
})();
