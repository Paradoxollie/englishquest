import { drawPlan, onTrack } from "./tracks.mjs";
import { canBoost, predictedPlatform } from "./engine.mjs";

const inks = {
  light:{border:"#4a5363",bed:"#776655",steel:"#354857",glint:"#faf4df",active:"#ffcf53",sleeper:"#554237"},
  dark:{border:"#9baabd",bed:"#525363",steel:"#1a2e47",glint:"#e0dccc",active:"#ffd35f",sleeper:"#202738"},
};
function curve(ctx, points) {
  const [a,b,c,d]=points;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(b.x,b.y,c.x,c.y,d.x,d.y);
}
function track(ctx,points,color,width) {
  curve(ctx,points);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function polygon(ctx,points,fill,stroke) {
  ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();
  ctx.fillStyle=fill;ctx.fill();if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
}
function arrow(ctx,position,hot) {
  ctx.save();ctx.translate(position.x,position.y);ctx.rotate(position.angle);ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(-4,-3.6);ctx.lineTo(1.5,0);ctx.lineTo(-4,3.6);
  ctx.strokeStyle=hot?"#704923":"#263751";ctx.lineWidth=2.1;ctx.stroke();ctx.restore();
}
function sleepers(ctx,plan,from,to,p) {
  const a=plan.nodes[from],d=plan.nodes[to],n=Math.max(2,Math.ceil(Math.hypot(a.x-d.x,a.y-d.y)/10));
  ctx.strokeStyle=p.sleeper;ctx.lineWidth=2.2;
  for(let k=1;k<n;k++){
    const {x,y,angle}=onTrack(plan,from,to,k/n),dx=-Math.sin(angle)*7.5,dy=Math.cos(angle)*7.5;
    ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+dx,y+dy);ctx.stroke();
  }
}
function tunnel(ctx,plan,p) {
  const {x,y}=plan.nodes.entry;ctx.save();ctx.translate(x,y);
  if (!plan.vertical) ctx.rotate(-Math.PI/2);
  ctx.fillStyle=p.sleeper;ctx.strokeStyle=p.border;ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-22,5);ctx.lineTo(-22,-7);ctx.quadraticCurveTo(0,-29,22,-7);ctx.lineTo(22,5);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#14252a";ctx.beginPath();ctx.arc(0,3,14,Math.PI,0);ctx.lineTo(14,6);ctx.lineTo(-14,6);ctx.fill();
  for(const a of [-1,1]){ctx.fillStyle="#ffd88a";ctx.fillRect(a*18-1,-5,3,5);}
  ctx.restore();
}

function stationBuilding(ctx,plan,i,p) {
  const {x,y}=plan.nodes["p"+i];const mobile=plan.vertical;
  const w=Math.min(mobile ? (plan.width/plan.count)*.71 : 58,62), h=mobile?13:18;
  ctx.save();ctx.translate(x+(mobile?0:32),y-(mobile?0:17));
  const wall="#dac9ab",trim="#655e4c",top=["#42716b","#755e54","#596b77","#817147"][i];
  polygon(ctx,[[-w*.53,0],[w*.45,-3],[w*.56,1],[-w*.43,5]],p.bed,trim);
  polygon(ctx,[[-w*.44,0],[-w*.44,-h],[w*.39,-h-2],[w*.39,-2]],wall,trim);
  for(let k=0;k<4;k++){
    const wx=-w*.35+k*w*.18;
    ctx.fillStyle="#394b4b";ctx.fillRect(wx,-h+3,w*.095,h-4);
    ctx.fillStyle="#f8d68e";ctx.fillRect(wx+1,-h+4,2,4);
  }
  polygon(ctx,[[-w*.52,-h+1],[-w*.34,-h-9],[w*.30,-h-11],[w*.47,-h-2]],top,"#394a45");
  ctx.strokeStyle="#dcc692";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-w*.5,-h+1);ctx.lineTo(w*.47,-h-2);ctx.stroke();
  ctx.fillStyle="#e9ddbd";ctx.strokeStyle="#514b3d";ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(0,-h-9,4,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-h-12);ctx.lineTo(0,-h-9);ctx.lineTo(2,-h-8);ctx.stroke();ctx.restore();
}

function locomotive(ctx,pos,t,scale,now,prefs) {
  ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.angle);ctx.scale(scale,scale);
  const gold=t.royal;
  if(!prefs.reduced){
    for(let i=0;i<3;i++){
      const age=((now*.85+i/3)%1);
      ctx.fillStyle="rgba(251,241,211,"+(.48*(1-age))+")";
      ctx.beginPath();ctx.ellipse(10-age*32,-3-age*10,2+age*3.2,2+age*2.7,0,0,7);ctx.fill();
    }
  }
  ctx.lineWidth=1.6;ctx.strokeStyle="#152c30";ctx.lineJoin="round";
  ctx.fillStyle="rgba(21,32,31,.32)";ctx.beginPath();ctx.ellipse(-6,4,33,9,0,0,2*Math.PI);ctx.fill();
  ctx.fillStyle="#294042";ctx.fillRect(-28,-1,12,3);
  ctx.fillStyle=gold?"#c38f38":"#84493f";ctx.beginPath();ctx.roundRect(-41,-6,19,12,2);ctx.fill();ctx.stroke();
  ctx.fillStyle="#e1c995";ctx.fillRect(-39,-5,15,2);
  for(let j=0;j<3;j++){ctx.fillStyle="#21383b";ctx.fillRect(-38+j*5,-1,3,5);ctx.fillStyle="#a4c4ae";ctx.fillRect(-38+j*5,0,2,2);}
  for(const x of [-13,-3,10]){
    for(const y of [-7,6]){ctx.fillStyle="#27383b";ctx.beginPath();ctx.ellipse(x,y,4.2,2.7,0,0,7);ctx.fill();ctx.fillStyle="#d0aa60";ctx.fillRect(x-1,y-1,2,2);}
  }
  ctx.fillStyle=gold?"#e1ac3b":prefs.livery;
  ctx.beginPath();ctx.roundRect(-20,-7.5,38,15,4);ctx.fill();ctx.stroke();
  ctx.fillStyle=gold?"#fbe08d":prefs.trim;ctx.fillRect(-18,-6,32,3);
  ctx.fillStyle="#1b363a";ctx.fillRect(-17,-5,10,10);
  ctx.fillStyle="#b4d7c8";ctx.fillRect(-15,-4,4,3);
  ctx.fillStyle="#b99b62";ctx.fillRect(-6,-7,2,14);ctx.fillRect(6,-6,2,12);
  ctx.fillStyle="#986d38";ctx.beginPath();ctx.ellipse(1,0,3.8,3,0,0,7);ctx.fill();
  ctx.fillStyle="#ded199";ctx.fillRect(0,-2,2,1.5);
  ctx.fillStyle="#1d3639";ctx.beginPath();ctx.ellipse(11,0,4,4.5,0,0,7);ctx.fill();
  ctx.strokeStyle="#b39766";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="#fff0ae";ctx.fillRect(17,-2,3,4);
  if (t.boosted) {ctx.strokeStyle="#f1c45f";ctx.lineWidth=1.8;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-22,-5+5*i);ctx.lineTo(-29-i*3,-5+5*i);ctx.stroke();}}
  ctx.restore();
}

export class DispatchMap {
  constructor(stage, actions) {
    this.stage=stage;this.actions=actions;this.canvas=stage.querySelector("canvas");
    this.context=this.canvas.getContext("2d");this.overlay=stage.querySelector(".map-items");
    this.trainNodes=new Map();this.stationNodes=[];this.pointNodes=[];this.lastKey="";
    this.positions=[];
    this.pressTrain=e=>{
      const bounds=this.canvas.getBoundingClientRect();
      const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
      const nearby=this.positions.map(item=>({...item,distance:Math.hypot(x-item.x,y-item.y)}))
        .filter(item=>item.distance<=27).sort((a,b)=>a.distance-b.distance)[0];
      if(nearby)this.actions.body(nearby.train);
    };
    this.canvas.addEventListener("pointerdown",this.pressTrain);
    this.resize=new ResizeObserver(()=>{this.lastKey="";});this.resize.observe(stage);
  }
  destroy() {this.resize.disconnect();this.canvas.removeEventListener("pointerdown",this.pressTrain);}
  makeBoard(s) {
    const {clientWidth:w,clientHeight:h}=this.stage;
    if (!w || !h) return;
    const dark=document.documentElement.dataset.theme==="dark";
    const dpr=Math.min(3,window.devicePixelRatio || 1);
    const vertical=matchMedia("(max-width:500px),(orientation:portrait)").matches;
    const key=[w,h,s.wave,s.round.stations.length,dark,dpr,vertical].join("-");
    if (key===this.lastKey) return;
    this.lastKey=key;this.plan=drawPlan(w,h,s.round.stations.length,vertical);
    this.stage.style.setProperty("--dock-width",Math.min(212,Math.max(131,w*.17-10))+"px");
    const plan=this.plan,p=inks[dark?"dark":"light"];
    this.palette=p;this.scale=dpr;
    this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
    this.base=document.createElement("canvas");this.base.width=this.canvas.width;this.base.height=this.canvas.height;
    const base=this.base.getContext("2d");base.scale(dpr,dpr);base.lineCap="round";
    for(const [from,to] of plan.edges){
      const shape=plan.curves.get(from+"-"+to);
      track(base,shape,"rgba(16,28,39,.32)",24);
      track(base,shape,dark?"#3e4c59":"#eadcbd",20);
      sleepers(base,plan,from,to,p);
      track(base,shape,p.steel,11);track(base,shape,p.glint,8);track(base,shape,p.bed,5.3);
    }
    for(let i=0;i<plan.count;i++)stationBuilding(base,plan,i,p);
    tunnel(base,plan,p);
    this.overlay.replaceChildren();this.trainNodes.clear();
    this.stage.dataset.vertical=String(plan.vertical);
    this.pointNodes=s.routes.map((_,i)=>{
      const b=document.createElement("button");b.type="button";b.className="point";b.dataset.point=i;
      const node=plan.nodes["s"+i];b.style.left=node.x+"px";b.style.top=node.y+"px";
      b.innerHTML='<span class="lever"><i></i><b>'+(i+1)+'</b></span>';b.onclick=()=>this.actions.toggle(i);
      this.overlay.append(b);return b;
    });
    const legend=this.stage.parentElement.querySelector(".destinations");
    // Reserve fixed space in CSS for the narrow layout. Resizing the map must not
    // change the condition which decides whether that space is visible.
    legend.replaceChildren();
    this.stationNodes=s.round.stations.map((station,i)=>{
      const letter=String.fromCharCode(65+i);
      const el=document.createElement("div");el.className="platform";el.dataset.platform=i;el.dataset.key=station.key;
      const node=plan.nodes["p"+i];el.style.left=node.x+"px";el.style.top=node.y+"px";
      const code=document.createElement("span");code.className="port-code";code.textContent=letter;
      code.setAttribute("aria-label","Quai "+letter);
      const label=document.createElement("strong");label.textContent=station.label;el.append(code,label);
      const tile=document.createElement("div");tile.className="destination";tile.dataset.dock=i;
      tile.append(code.cloneNode(true),label.cloneNode(true));legend.append(tile);
      this.overlay.append(el);return el;
    });
  }
  paint(s,prefs) {
    this.makeBoard(s);const plan=this.plan;if (!plan) return;
    const ctx=this.context;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(this.base,0,0);
    ctx.setTransform(this.scale,0,0,this.scale,0,0);
    const hot=s.feverUntil>s.elapsed;
    for (let i=0;i<s.points.length;i++){
      const side=s.points[i],next=s.routes[i][side],curvePoints=plan.curves.get("s"+i+"-"+next);
      track(ctx,curvePoints,"#493c32",8);
      track(ctx,curvePoints,hot?"#fff0a0":this.palette.active,5.4);
      for(const at of [.3,.64])arrow(ctx,onTrack(plan,"s"+i,next,at),hot);
      const b=this.pointNodes[i];if (b.dataset.side!==String(side)){
        b.dataset.side=side;b.setAttribute("aria-pressed",String(Boolean(side)));
        b.setAttribute("aria-label","Aiguillage "+(i+1)+" vers "+(next.startsWith("p")?"le quai "+String.fromCharCode(65+Number(next.slice(1))):"l’aiguillage "+(Number(next.slice(1))+1))+". Basculer.");
      }
    }
    const arrived=s.lastArrival;
    this.stationNodes.forEach((platform,i)=>{
      const lit=arrived && s.elapsed-arrived.at<1.45 && arrived.station===i;
      const reaction=lit?(arrived.ok?"ok":"wrong"):"";
      if ((platform.dataset.reaction || "")!==reaction) {
        platform.dataset.reaction=reaction;platform.querySelector("img")?.remove();
        if (reaction){const img=document.createElement("img");img.src=prefs.face;img.alt="";platform.append(img);}
      }
      if (lit && !arrived.ok && !prefs.reduced) {
        const pos=plan.nodes["p"+i],age=s.elapsed-arrived.at;ctx.fillStyle="rgba(247,237,208,"+Math.max(0,.64-age*.45)+")";
        for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(pos.x+(k-1.5)*(5+age*7),pos.y-7-age*(13+k*5),4+age*5,0,7);ctx.fill();}
      }
    });
    for(const [id,b] of this.trainNodes){if (!s.trains.some(t=>t.id===id)){b.remove();this.trainNodes.delete(id);}}
    this.positions.length=0;
    for(const t of s.trains) {
      const pos=onTrack(plan,t.from,t.to,Math.min(1,t.progress));
      this.positions.push({x:pos.x,y:pos.y,train:t});
      const selected=t.id===prefs.focus;
      if(selected){
        ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.angle);
        ctx.strokeStyle="#fff5c8";ctx.lineWidth=2;
        ctx.beginPath();ctx.roundRect(plan.vertical?-38:-54,plan.vertical?-12:-17,plan.vertical?65:90,plan.vertical?24:34,12);ctx.stroke();ctx.restore();
      }
      locomotive(ctx,pos,t,plan.vertical?1.13:1.55,s.elapsed,prefs);
      let b=this.trainNodes.get(t.id);
      if(!b){
        b=document.createElement("button");b.type="button";b.className="train-flag";b.dataset.train=t.id;
        b.dataset.royal=String(t.royal);b.dataset.audio=String(Boolean(t.card.clip));b.setAttribute("aria-label",t.card.clip?"Réécouter ou lire le train "+t.id:"Train "+t.id+" · "+t.card.prompt);
        b.onclick=()=>this.actions.train(t.id);this.overlay.append(b);this.trainNodes.set(t.id,b);
      }
      const forecast=s.signal==="scout" && s.signalUntil>s.elapsed ? " → "+String.fromCharCode(65+predictedPlatform(s,t)):"";
      const label=(t.royal?"R":"T")+t.id+forecast;
      if(b.textContent!==label)b.textContent=label;
      const title=t.card.clip && !prefs.transcript && !prefs.missing.has(t.id) ? "Réécouter l’annonce" : t.card.prompt;
      if(b.title!==title)b.title=title;
      b.dataset.focus=String(selected);b.dataset.boost=String(canBoost(t));
      const cap=forecast?39:19;
      const flagX=Math.max(cap+3,Math.min(plan.width-cap-3,pos.x+(plan.vertical?25:0)));
      const flagY=Math.max(2,Math.min(plan.height-25,pos.y-(plan.vertical?1:34)));
      b.style.transform="translate("+Math.round(flagX)+"px,"+Math.round(flagY)+"px) translateX(-50%)";
    }
  }
}
