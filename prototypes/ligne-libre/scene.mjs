import * as T from "three";
import {createCourier} from "./maya-skate.mjs";
import {createSkatePark} from "./piste.mjs";
import {createQuarter} from "../courrier-des-toits/quartier.mjs";
import {laneZ,skatePose} from "./skate-engine.mjs";
import {stencil,muralDesign} from "./stencils.mjs";

function softShadow(){
  const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");
  const grad=g.createRadialGradient(32,32,0,32,32,31);grad.addColorStop(0,"#233e46bf");grad.addColorStop(.6,"#233e4655");grad.addColorStop(1,"#233e4600");
  g.fillStyle=grad;g.fillRect(0,0,64,64);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
  const m=new T.Mesh(new T.PlaneGeometry(1.38,.58),mat);m.rotation.x=-Math.PI/2;return m;
}
function texture(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
function badge(id,lane){
  const c=document.createElement("canvas");c.width=c.height=144;const g=c.getContext("2d");
  g.fillStyle=lane?"#a34c38":"#185c65";g.beginPath();g.roundRect(3,3,138,138,23);g.fill();g.strokeStyle="#f5dfaa";g.lineWidth=7;g.stroke();
  stencil(g,id,72,70,52,"#fff2ba");
  return new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false});
}
export function webglView(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.08,90);
  scene.fog=new T.FogExp2(0xf8dfc4,.023);
  scene.add(new T.HemisphereLight(0xfff0cd,0xa9c4c4,1.73));
  const sun=new T.DirectionalLight(0xffe7be,2.30);sun.castShadow=true;sun.shadow.mapSize.set(512,512);
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:5,bottom:-5,near:.1,far:25});sun.shadow.normalBias=.014;sun.shadow.bias=-.0005;scene.add(sun,sun.target);
  const rim=new T.DirectionalLight(0xc0d9ff,.85);rim.position.set(2,4,-3);scene.add(rim);
  const park=createSkatePark(T),town=createQuarter(T),maya=createCourier(T),shadow=softShadow();scene.add(park.root,town.root,maya.root,shadow);
  park.root.traverse(n=>{if(n.isMesh)n.receiveShadow=true;});
  const ink=new T.MeshBasicMaterial({color:0x4b3837,side:T.BackSide,depthWrite:false});
  ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*.0047;");};
  const limbs=[];maya.root.traverse(n=>{if(n.isMesh)limbs.push(n);});
  for(const part of limbs){part.castShadow=true;part.add(new T.Mesh(part.geometry,ink));}
  const bead=new T.Mesh(new T.OctahedronGeometry(.142),new T.MeshStandardMaterial({color:0xffb949,emissive:0xa34b25,emissiveIntensity:.22,roughness:.43}));
  const halo=new T.Mesh(new T.TorusGeometry(.174,.018,5,16),new T.MeshBasicMaterial({color:0xffe0a1}));bead.add(halo);
  const pool={};for(const type of ["crate","arch","barrier","rail","charge","shield","drop"]){
    pool[type]=Array.from({length:type==="drop"?12:6},()=>{
      const m=type==="drop"?bead.clone():type==="rail"?park.makeRail():type==="charge"||type==="shield"?park.makePickup(type):park.makeObstacle(type);
      m.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});scene.add(m);m.visible=false;return m;
    });
  }
  const mural=park.makeMural(),surface=mural.userData.surface;
  const painted=new Map(),empty=new T.MeshBasicMaterial({map:texture(muralDesign("wave",false))});
  const picture=new T.Mesh(new T.PlaneGeometry(surface.width,surface.height),empty);
  picture.position.set(surface.x,surface.y,surface.z+.012);mural.add(picture);scene.add(mural);
  const plaques=[0,1].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1.05,.82));m.rotation.x=-Math.PI/2;scene.add(m);return m;});
  const icons=new Map();
  const trailGeo=new T.BufferGeometry(),trailPos=new Float32Array(3*2*22),trailCol=new Float32Array(3*2*22);
  trailGeo.setAttribute("position",new T.BufferAttribute(trailPos,3).setUsage(T.DynamicDrawUsage));
  trailGeo.setAttribute("color",new T.BufferAttribute(trailCol,3).setUsage(T.DynamicDrawUsage));
  const trail=new T.LineSegments(trailGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.88,depthWrite:false}));trail.frustumCulled=false;scene.add(trail);
  const colors=["#ffdd78","#ec7053","#69e0cb"].map(c=>new T.Color(c));
  let W=0,H=0;
  return {mode:"3D",draw(s){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(w<1||h<1)return;
    if(w!==W||h!==H){W=w;H=h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.55));renderer.setSize(w,h,false);}
    const aspect=w/h;camera.aspect=aspect;
    const dz=Math.max(5.75,(7.15+.44*(s.speed-3.25))/(aspect*2*Math.tan(34*Math.PI/360)));
    const plane=2*dz*Math.tan(34*Math.PI/360)*aspect,focus=s.d+plane*.227;
    camera.position.set(focus+1.30,3.05+(dz-5.75)*.14,dz);
    camera.lookAt(focus,1.06,-.10);camera.updateProjectionMatrix();
    sun.position.set(s.d-4.4,6.8,4.6);sun.target.position.set(s.d+1,0,-.4);
    park.update(s.d);town.update(s.d);
    maya.root.position.set(s.d,s.h,s.z);maya.root.rotation.set(s.tilt*.13,-s.tilt*.12,s.stagger>0?-.17:0);
    maya.pose(s.t*(.88+s.speed*.045),Math.min(1,s.h/1.22),skatePose(s));
    shadow.position.set(s.d,.041,s.z);shadow.scale.setScalar(1-s.h*.16);shadow.material.opacity=.83-s.h*.18;
    const counts={crate:0,arch:0,barrier:0,rail:0,charge:0,shield:0,drop:0};
    for(const item of s.obstacles){
      const pickup=["shield","charge","drop"].includes(item.type),dx=item.x-s.d;
      if(dx < (item.type==="rail"?-4.4:-2.8)||dx>plane*.87+2||(pickup&&item.done))continue;
      const mesh=pool[item.type][counts[item.type]++];if(!mesh)continue;mesh.visible=true;
      mesh.position.set(item.x,pickup?(item.y??1.04)+.056*Math.sin(s.t*3.2+item.x):0,laneZ[item.lane]);
      if(pickup){mesh.rotation.y=item.type==="drop"?s.t*3.4:.40*Math.sin(s.t*2.8);mesh.rotation.z=.10*Math.sin(s.t*4);}
    }
    for(const type in pool)for(let i=counts[type];i<pool[type].length;i++)pool[type][i].visible=false;
    const gate=s.gates.find(g=>g.x>=s.d-4 && g.x<s.d+plane*.91+2);
    mural.visible=!!gate;plaques.forEach(p=>p.visible=!!gate && !gate.done);
    if(gate){
      mural.position.set(gate.x+.55,0,-1.68);
      const selected=gate.selected;
      if(selected&&!painted.has(selected))painted.set(selected,new T.MeshBasicMaterial({map:texture(muralDesign(selected,true))}));
      picture.material=selected?painted.get(selected):empty;
      for(let l=0;l<2;l++){
        const key=l+gate.choices[l];if(!icons.has(key))icons.set(key,badge(gate.choices[l],l));
        plaques[l].position.set(gate.x-.33,.049,laneZ[l]);plaques[l].material=icons.get(key);
      }
    }
    const effects=s.rail?2:s.pigment>0?1:s.tilt&&Math.abs(s.tilt)>.26?.5:0;
    trail.visible=!!effects;
    if(effects){
      for(let i=0;i<22;i++){const a=(s.t*(s.rail?3.7:1.9)+i*.187)%1,side=i%2?-1:1,spread=Math.sin(i*9.2);
        const len=s.rail?.8:1.35,x=s.d-.24-len*a,y=s.h+.08+(s.rail?Math.sin(Math.PI*a)*(.12+.12*Math.abs(spread)):.008);
        const z=s.z+side*.087+a*spread*.17;
        trailPos.set([x,y,z,x-.07-a*.13,y+.015,z],i*6);
        const col=colors[s.rail?i%2:i%3];trailCol.set([col.r,col.g,col.b,col.r,col.g,col.b],i*6);
      }trailGeo.attributes.position.needsUpdate=true;trailGeo.attributes.color.needsUpdate=true;
    }
    renderer.render(scene,camera);
  }};
}
