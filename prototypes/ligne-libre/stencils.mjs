export function stencil(ctx,kind,x,y,r,ink) {
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.fillStyle=ctx.strokeStyle=ink;
  ctx.lineWidth=.13;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();
  if(kind==="sun"){
    ctx.arc(0,0,.47,0,2*Math.PI);ctx.fill();for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(.65,0);ctx.lineTo(.93,0);ctx.stroke();}
  }else if(kind==="wave"){
    ctx.moveTo(-.95,.44);ctx.bezierCurveTo(-.16,.60,-.23,-.88,.64,-.64);ctx.bezierCurveTo(.12,-.33,.42,.15,.89,.02);
    ctx.bezierCurveTo(.70,.7,.12,.82,-.32,.55);ctx.bezierCurveTo(-.60,.73,-.81,.68,-.95,.67);ctx.closePath();ctx.fill();
  }else if(kind==="leaf"){
    ctx.moveTo(-.68,.63);ctx.bezierCurveTo(-.88,-.15,-.14,-.76,.85,-.78);ctx.bezierCurveTo(.78,.20,.1,.86,-.68,.63);ctx.fill();
    ctx.globalCompositeOperation="destination-out";ctx.lineWidth=.065;ctx.beginPath();ctx.moveTo(-.51,.45);ctx.lineTo(.53,-.50);ctx.stroke();
  }else if(kind==="shell"){
    ctx.moveTo(0,.82);ctx.bezierCurveTo(-.48,.36,-1.24,-.15,-.79,-.43);
    ctx.quadraticCurveTo(-.65,-.75,-.37,-.68);ctx.quadraticCurveTo(0,-1.01,.37,-.68);
    ctx.quadraticCurveTo(.74,-.79,.79,-.43);ctx.bezierCurveTo(1.16,-.17,.54,.36,0,.82);ctx.fill();
    ctx.globalCompositeOperation="destination-out";ctx.lineWidth=.05;for(const dx of [-.5,0,.5]){ctx.beginPath();ctx.moveTo(0,.52);ctx.lineTo(dx,-.54);ctx.stroke();}
  }else if(kind==="star"){
    for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?.40:.92;const xx=k*Math.cos(a),yy=k*Math.sin(a);if(!i)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);}ctx.closePath();ctx.fill();
  }else{
    ctx.moveTo(.15,-.95);ctx.lineTo(-.71,.11);ctx.lineTo(-.14,.11);ctx.lineTo(-.31,.92);ctx.lineTo(.73,-.20);ctx.lineTo(.16,-.20);ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
export function muralDesign(kind,painted=true) {
  const c=document.createElement("canvas");c.width=448;c.height=168;
  const g=c.getContext("2d");g.fillStyle=painted?"#184f57":"#e6d9bd";g.fillRect(0,0,c.width,c.height);
  if(painted){
    for(let i=0;i<8;i++){g.beginPath();g.moveTo(-28+i*80,166);g.bezierCurveTo(48+i*80,102,14+i*80,65,91+i*80,-13);
      g.lineWidth=9+i%3*6;g.strokeStyle=["#eca952","#588e86","#cb614b","#6ab4aa"][i%4];g.stroke();}
    g.fillStyle="#f4dba0";g.beginPath();g.ellipse(220,85,75,69,-.10,0,Math.PI*2);g.fill();
    stencil(g,kind,220,82,53,"#ae4839");
  }else{
    g.fillStyle="#b2aa94";for(let i=0;i<8;i++){g.fillRect(10+i*62,3,1.2,162);}
    g.strokeStyle="#9e9c86";g.setLineDash([4,9]);g.lineWidth=3;g.strokeRect(14,13,420,142);g.setLineDash([]);
    g.fillStyle="#b59a67";g.fillRect(16,6,62,7);g.fillRect(362,153,68,7);
  }
  return c;
}
