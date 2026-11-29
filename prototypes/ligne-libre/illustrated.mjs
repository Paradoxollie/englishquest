import {webglView} from "./scene.mjs";
import {skatePose,laneZ} from "./skate-engine.mjs";
import {muralDesign,stencil} from "./stencils.mjs";

function illustratedView(canvas){
  const ctx=canvas.getContext("2d"),images={},cache=new Map();let latest=null;
  for(const [name,src] of Object.entries({maya:"art/skate-secours.webp",modules:"art/modules-secours.webp",city:"../roofline-relay/art/quartier-secours.webp"})){
    const img=new Image();images[name]=img;img.onload=()=>{if(latest)draw(latest);};img.src=window.SKATE_MEDIA?.[name]??src;
  }
  const modules={crate:[0,90],arch:[1,90],barrier:[2,90],rail:[3,60],shield:[4,90],charge:[5,90],mural:[6,57]};
  function model(type,x,y,u,pattern){
    if(!images.modules.naturalWidth)return;
    const [i,ppm]=modules[type],k=u/ppm,ax=type==="rail"?30:128,left=x-ax*k,top=y-203*k;
    ctx.drawImage(images.modules,i%4*256,Math.floor(i/4)*240,256,240,left,top,256*k,240*k);
    if(type==="mural"&&pattern){
      if(!cache.has(pattern))cache.set(pattern,muralDesign(pattern));ctx.save();
      ctx.transform(189.18*k/448,13.25*k/448,0,71.4*k/168,left+31.52*k,top+80.59*k);
      ctx.drawImage(cache.get(pattern),0,0);ctx.restore();
    }
  }
  function draw(s){
    latest=s;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(1.6,devicePixelRatio||1),pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    ctx.setTransform(pw/w,0,0,ph/h,0,0);ctx.clearRect(0,0,w,h);
    const unit=Math.min(w/(7.48+.44*(s.speed-3.25)),h/3.7),center=w*.265;
    const floor=Math.min(h*.82,h*.51+unit*.95),fy=z=>floor+z*unit*.32;
    const sx=(x,z)=>center+(x-s.d)*unit-z*.055*unit;
    const img=images.city,th=h*.80,tw=img.naturalWidth/Math.max(1,img.naturalHeight)*th;
    if(tw){const start=-(s.d*unit*.45)%(tw*2);for(let i=0;i<Math.ceil(w/tw)+2;i++){ctx.save();ctx.translate(start+i*tw+(i%2?tw:0),floor-th);if(i%2)ctx.scale(-1,1);ctx.drawImage(img,0,0,tw+1,th);ctx.restore();}}
    const back=fy(-1.3),front=fy(1.4);
    ctx.fillStyle="#abd1c4";ctx.fillRect(0,back,w,front-back);ctx.fillStyle="#d7916c";ctx.fillRect(0,floor+.02*unit,w,front-floor);
    ctx.fillStyle="#b17c56";ctx.fillRect(0,front,w,h-front);ctx.fillStyle="#efbf6f";ctx.fillRect(0,front,w,unit*.09);ctx.fillStyle="#2f5356";ctx.fillRect(0,front+.085*unit,w,unit*.07);
    for(let x=-(s.d*unit)%(2*unit);x<w;x+=2*unit){ctx.fillStyle="#f4dfad";ctx.fillRect(x,floor-.022*unit,unit*.64,unit*.045);ctx.fillStyle="#718980";ctx.fillRect(x,front+.18*unit,2,h-front);}
    const gate=s.gates.find(g=>g.x>s.d-4 && g.x<s.d+(w-center)/unit+2);
    if(gate){model("mural",sx(gate.x+.55,-1.65),fy(-1.65),unit*.85,gate.selected);if(!gate.done)for(const [l,id] of gate.choices.entries()){
      const x=sx(gate.x-.3,laneZ[l]),y=fy(laneZ[l]);ctx.save();ctx.translate(x,y);ctx.scale(1,.47);
      ctx.fillStyle=l?"#924d39":"#205e63";ctx.fillRect(-unit*.45,-unit*.39,unit*.9,unit*.76);stencil(ctx,id,0,0,unit*.29,"#ffe6a5");ctx.restore();
    }}
    const items=s.obstacles.filter(o=>o.x>s.d-4.3 && o.x<s.d+(w-center)/unit+2 && !(o.done&&["shield","charge","drop"].includes(o.type)));
    const figures=[...items.map(o=>({z:laneZ[o.lane],obj:o})),{z:s.z,hero:true}].sort((a,b)=>a.z-b.z||Number(a.hero||false)-Number(b.hero||false));
    for(const fig of figures){const u=unit*(1+fig.z*.058);
      if(!fig.hero){const o=fig.obj,x=sx(o.x,fig.z);if(o.type==="drop"){const y=fy(fig.z)-u*o.y;ctx.fillStyle="#f7b947";ctx.beginPath();ctx.moveTo(x,y-.16*u);ctx.lineTo(x+.13*u,y);ctx.lineTo(x,y+.16*u);ctx.lineTo(x-.13*u,y);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff0b5";ctx.lineWidth=1.6;ctx.stroke();}else model(o.type,x,fy(fig.z)-(["charge","shield"].includes(o.type)?u*(1.04+.08*Math.sin(s.t*3.2+o.x)):0),u);continue;}
      const x=sx(s.d,fig.z),y=fy(fig.z),pose=skatePose(s);
      ctx.fillStyle="#24494c52";ctx.beginPath();ctx.ellipse(x,y,u*.41,u*.07,0,0,Math.PI*2);ctx.fill();
      const twinkle=s.rail||s.pigment>0;if(twinkle){ctx.strokeStyle=s.rail?"#ffdb67":"#e86150";ctx.lineWidth=2.5;for(let i=0;i<7;i++){const t=(s.t*2+i/7)%1;ctx.beginPath();ctx.moveTo(x-u*(.22+t*.86),y-s.h*u+Math.sin(i)*3);ctx.lineTo(x-u*(.34+t*.86),y-s.h*u-2+Math.sin(i)*3);ctx.stroke();}}
      const frame=pose==="stand"?8:pose==="stumble"?11:pose==="jump"?(s.h>.7?10:9):pose==="slide"?12+Math.floor(s.t*5)%2:pose==="grind"?14+Math.floor(s.t*6)%2:Math.floor(s.t*7.5)%8;
      if(images.maya.naturalWidth){const mh=1.686*u/(141/160),mw=mh*.9;ctx.drawImage(images.maya,frame%4*144,Math.floor(frame/4)*160,144,160,x-.5625*mw,y-s.h*u-.9375*mh,mw,mh);}
    }
  }
  return {mode:"illustré",draw};
}
export function makeSkateView(canvas){
  let view,last;
  const fallback=()=>{const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;view=illustratedView(next);next.parentElement.dataset.renderer=view.mode;if(last)view.draw(last);};
  if(new URLSearchParams(location.search).get("rendu")==="leger")fallback();
  else{try{view=webglView(canvas);canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();fallback();},{once:true});}catch{fallback();}}
  return {get mode(){return view.mode;},draw(s){last=s;view.draw(s);}};
}
