import { makeView } from "./scenery.mjs";

function paperView(canvas) {
  const ctx=canvas.getContext("2d"), maya=new Image(), city=new Image();
  let snapshot;
  const repaint=()=>{if(snapshot)draw(snapshot);};
  maya.onload=repaint;city.onload=repaint;
  maya.src=window.RELAY_MEDIA?.maya ?? "art/maya-secours.webp";
  city.src=window.RELAY_MEDIA?.city ?? "art/quartier-secours.webp";
  function draw(data) {
    snapshot=data;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(1.7,window.devicePixelRatio||1),pw=Math.round(w*scale),ph=Math.round(h*scale);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    ctx.setTransform(pw/w,0,0,ph/h,0,0);ctx.clearRect(0,0,w,h);
    const unit=Math.min(w/8.45,h/3.6),x=w*.275,floor=Math.min(h*.84,h*.50+unit*1.30);
    const th=h*.87,tw=city.naturalWidth/Math.max(1,city.naturalHeight)*th;
    if(city.complete&&tw>0) {
      const start=-(data.distance*unit*.51)%(tw*2);
      for(let i=0;i<Math.ceil(w/tw)+2;i++){
        ctx.save();const xx=start+i*tw;ctx.translate(xx+(i%2?tw:0),floor+4-th);
        if(i%2)ctx.scale(-1,1);ctx.drawImage(city,0,0,tw+1,th);ctx.restore();
      }
    }
    const near=floor+.18*unit;
    ctx.fillStyle="#87b6af";ctx.fillRect(0,floor-4,w,near-floor+4);
    ctx.fillStyle="#476871";ctx.fillRect(0,near,w,h-near);ctx.fillStyle="#92a79c";
    for(let i=-(data.distance*unit)%unit;i<w;i+=unit){ctx.fillRect(i,near,2,h-near);ctx.beginPath();ctx.moveTo(i,floor-4);ctx.lineTo(i-7,near);ctx.strokeStyle="#648581";ctx.stroke();}
    ctx.fillStyle="#e5ae74";ctx.fillRect(0,near,w,.06*unit);ctx.fillStyle="#314b55";ctx.fillRect(0,near+.075*unit,w,.045*unit);
    for(const e of data.entities) {
      const xx=x+(e.x-data.distance)*unit,yy=floor-e.y*unit;
      if(e.kind==="vent"){
        const ww=.61*unit,hh=.52*unit;
        ctx.fillStyle="#995c49";ctx.fillRect(xx-ww/2,floor-hh,ww,hh);
        ctx.fillStyle="#ddb18b";ctx.fillRect(xx-ww*.59,floor-hh,ww*1.18,hh*.17);
        ctx.fillStyle="#51453e";ctx.fillRect(xx-ww*.42,floor-hh-2,ww*.84,3);
        ctx.fillStyle="#c38964";ctx.fillRect(xx-ww*.5,floor-hh*.5,ww,2);
      }else if(!e.done){
        ctx.fillStyle="#f2ba4c";ctx.strokeStyle="#895222";ctx.lineWidth=Math.max(1.4,unit*.035);
        ctx.beginPath();ctx.arc(xx,yy,.21*unit,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle="#fff0af";ctx.fillRect(xx-.13*unit,yy-.084*unit,.26*unit,.168*unit);
        ctx.beginPath();ctx.moveTo(xx-.13*unit,yy-.08*unit);ctx.lineTo(xx,yy);ctx.lineTo(xx+.13*unit,yy-.08*unit);ctx.stroke();
      }
    }
    ctx.fillStyle="#29484d55";ctx.beginPath();ctx.ellipse(x,floor+.015*unit,unit*(.39-data.height*.09),unit*.045,0,0,Math.PI*2);ctx.fill();
    const frame=data.state==="stand"?8:data.state==="jump"?(data.height>.8?10:9):data.state==="stumble"?11:Math.floor(data.time*12)%8;
    const height=1.68*unit/.875,width=height*.9;
    if(maya.complete && maya.naturalWidth)ctx.drawImage(maya,frame%4*144,Math.floor(frame/4)*160,144,160,
      x-.5625*width,floor-data.height*unit-.9375*height,width,height);
  }
  return {mode:"illustré",draw};
}
export function createGameView(canvas) {
  let active,previous;
  function usePaper(){
    const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;active=paperView(next);
    canvas.parentElement.dataset.renderer=active.mode;
    if(previous)active.draw(previous);
  }
  if(new URLSearchParams(location.search).get("rendu")==="leger")usePaper();
  else {
    try {active=makeView(canvas);canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();usePaper();},{once:true});}
    catch {usePaper();}
  }
  return {get mode(){return active.mode;},draw(data){previous=data;active.draw(data);}};
}
