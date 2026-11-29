import * as T from "three";
import { createCourier } from "./maya-model.mjs";
import { createQuarter } from "./quartier.mjs";

// Batch the continuous zinc roof into reusable sections with just one material each.
function shapeBatch() {
  const coordinates=[], colours=[], normals=[];
  const box=new T.BoxGeometry(), bar=new T.CylinderGeometry(1,1,1,12);
  const dummy=new T.Object3D(), v=new T.Vector3(), normalMatrix=new T.Matrix3();
  function add(geometry,x,y,z,w,h,d,color,rz=0,rx=0) {
    const values=new T.Color(color);
    dummy.position.set(x,y,z); dummy.scale.set(w,h,d); dummy.rotation.set(rx,0,rz);
    dummy.updateMatrix(); normalMatrix.getNormalMatrix(dummy.matrix);
    const {position,normal}=geometry.attributes, ids=geometry.index.array;
    for(const i of ids) {
      v.fromBufferAttribute(position,i).applyMatrix4(dummy.matrix);coordinates.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);normals.push(v.x,v.y,v.z);
      colours.push(values.r,values.g,values.b);
    }
  }
  return {box:(...p)=>add(box,...p), cyl:(...p)=>add(bar,...p), build(){
    box.dispose();bar.dispose();
    const g=new T.BufferGeometry();
    for(const [key,value] of [["position",coordinates],["normal",normals],["color",colours]]) g.setAttribute(key,new T.Float32BufferAttribute(value,3));
    g.computeBoundingSphere();
    return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  }};
}
function makeRoof() {
  const b=shapeBatch(), length=12;
  b.box(0,-4.0,0,length,7.96,1.8,"#a67557");
  b.box(0,-.025,.02,length,.05,1.85,"#74a5a3");
  b.box(0,-.12,.94,length,.16,.14,"#ce8750");
  b.box(0,-.058,1.00,length,.052,.05,"#ffd690");
  b.box(0,-.24,.88,length,.075,.11,"#253f4b");
  b.box(0,-.70,.92,length,.83,.05,"#537b80");
  b.box(0,-1.19,.94,length,.08,.07,"#db9c67");
  for(let i=0;i<12;i++){
    const x=i-5.5;
    b.box(x,.009,.02,.024,.026,1.83,"#abd2c1");
    b.box(x+.024,.003,.02,.020,.016,1.82,"#446e74");
    b.box(x,-.66,.956,.036,.82,.043,"#7b9792");
  }
  b.box(0,-.45,-2.48,length,.12,3.18,"#559097",0,-.26);
  for(let i=0;i<16;i++) b.box(-5.67+i*.75,-.38,-2.48,.038,.046,3.18,"#8abbb6",0,-.26);
  // The windows extend below the copper cornice when a portrait phone sees more façade.
  for(const x of [-4.45,-1.50,1.48,4.43]) {
    b.box(x,-2.09,.93,1.04,1.25,.09,"#daae87");
    b.box(x,-2.04,.987,.84,1.03,.05,"#284a56");
    b.box(x-.20,-1.89,1.018,.25,.54,.01,"#8bb9b5");
    b.box(x,-2.04,1.024,.042,1.02,.025,"#e7cc98");
    b.box(x,-2.06,1.026,.85,.045,.026,"#e7cc98");
    b.box(x,-2.76,.95,1.17,.10,.18,"#f2c698");
  }
  for(const x of [-3,3]){
    b.box(x,-.58,.98,.14,.51,.15,"#30515a");
    b.box(x-.01,-.45,1.06,.19,.08,.045,"#d4aa7d");
  }
  return b.build();
}
function vent() {
  const b=shapeBatch();
  b.box(0,.041,0,.72,.082,.63,"#334952");
  b.box(0,.117,0,.60,.10,.53,"#ce885a");
  b.box(0,.286,0,.53,.31,.43,"#9a5142");
  for(const y of [.18,.28,.38]) {
    b.box(0,y,.219,.54,.015,.012,"#e8a777");
    b.box((y===.28?-.13:.10),y+.04,.221,.014,.07,.012,"#d5916a");
  }
  b.box(0,.462,0,.68,.088,.54,"#e7ac76");
  b.box(0,.521,0,.51,.047,.39,"#884c41");
  b.box(0,.549,0,.41,.011,.29,"#393c3a");
  return b.build();
}
function stamp() {
  const b=shapeBatch();
  b.cyl(0,0,0,.24,.085,.24,"#a86425",0,Math.PI/2);
  b.cyl(0,0,.046,.217,.018,.217,"#ffdc63",0,Math.PI/2);
  b.cyl(0,0,.059,.171,.008,.171,"#e39a36",0,Math.PI/2);
  b.box(0,0,.073,.236,.141,.019,"#ffefaf");
  b.box(-.060,.026,.086,.137,.015,.012,"#9a5d32",-.44);
  b.box(.060,.026,.086,.137,.015,.012,"#9a5d32",.44);
  return b.build();
}
function contactShadow() {
  const c=document.createElement("canvas");c.width=c.height=96;
  const ctx=c.getContext("2d"),grad=ctx.createRadialGradient(48,48,0,48,48,47);
  grad.addColorStop(0,"rgba(31,39,49,.76)");grad.addColorStop(.48,"rgba(32,50,55,.41)");grad.addColorStop(1,"rgba(32,50,55,0)");
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(1.35,.74),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  mesh.rotation.x=-Math.PI/2;return mesh;
}
function etched(material) {
  material.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 eqSurface;\n"+shader.vertexShader.replace("#include <worldpos_vertex>",
      "#include <worldpos_vertex>\neqSurface=(modelMatrix*vec4(transformed,1.0)).xyz;");
    shader.fragmentShader="varying vec3 eqSurface;\n"+shader.fragmentShader.replace("#include <color_fragment>",
      "#include <color_fragment>\nvec2 p=vec2(eqSurface.x,eqSurface.z*.60+eqSurface.y); float g=fract(sin(dot(floor(p*55.),vec2(127.1,311.7)))*43758.5453); float ink=smoothstep(.87,.99,fract(p.x*13.8+p.y*22.3)); diffuseColor.rgb*=1.0+(g-.5)*.063-ink*.047;");
  };
}
function stopSignal(){
  const b=shapeBatch();b.cyl(0,.77,0,.044,1.54,.044,"#24575b");
  b.box(0,1.44,.01,.88,.50,.075,"#32494b");b.box(0,1.44,.064,.82,.441,.038,"#f1bf65");
  b.box(0,1.44,.093,.715,.347,.022,"#ad513c");b.box(0,1.44,.116,.49,.253,.018,"#ffe5a3");
  b.box(-.122,1.478,.131,.268,.025,.018,"#a7613d",-.43);b.box(.122,1.478,.131,.268,.025,.018,"#a7613d",.43);
  b.cyl(0,.047,0,.12,.09,.12,"#ba8754");return b.build();
}
export function makeView(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene();scene.fog=new T.FogExp2(0xf7dcb4,.021);
  const camera=new T.PerspectiveCamera(34,1,.08,80);
  scene.add(new T.HemisphereLight(0xfff1d5,0xc1b4a4,1.66));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const sun=new T.DirectionalLight(0xffe9ce,2.32);sun.castShadow=true;
  sun.shadow.mapSize.set(512,512);sun.shadow.bias=-.0006;sun.shadow.normalBias=.016;
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:5,bottom:-5,near:.1,far:24});
  scene.add(sun,sun.target);
  const rim=new T.DirectionalLight(0xafd8da,.74);rim.position.set(4.5,3,-3.1);scene.add(rim);
  const town=createQuarter(T);scene.add(town.root);
  const courier=createCourier(T);scene.add(courier.root);
  const contour=new T.MeshBasicMaterial({color:0x54362d,side:T.BackSide,depthWrite:false});
  contour.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*.0048;");};
  const body=[];courier.root.traverse(o=>{if(o.isMesh)body.push(o);});
  for(const part of body){part.castShadow=true;part.add(new T.Mesh(part.geometry,contour));}
  const roof=makeRoof();roof.receiveShadow=true;etched(roof.material);
  const sections=Array.from({length:5},()=>roof.clone());
  scene.add(...sections);
  const shade=contactShadow();scene.add(shade);
  const chimney=vent(),seal=stamp();chimney.castShadow=true;seal.castShadow=true;
  const chimneys=Array.from({length:2},()=>chimney.clone()),seals=Array.from({length:4},()=>seal.clone());
  scene.add(...chimneys,...seals);
  const postal=stopSignal();postal.castShadow=true;scene.add(postal);
  const output={mode:"webgl",draw(data) {
    const {distance,height,time,state,entities}=data;
    const width=canvas.clientWidth,heightPx=canvas.clientHeight;
    if(!width||!heightPx)return;
    const dpr=Math.min(window.devicePixelRatio||1,1.65);
    if(width!==output.width || heightPx!==output.height || dpr!==output.dpr) {
      output.width=width;output.height=heightPx;output.dpr=dpr;
      renderer.setPixelRatio(dpr);renderer.setSize(width,heightPx,false);
    }
    const aspect=width/heightPx;
    camera.aspect=aspect;
    const distanceZ=Math.max(5.92,6.68/(aspect*2*Math.tan(34*Math.PI/360)));
    const planeWidth=2*distanceZ*Math.tan(34*Math.PI/360)*aspect;
    const focus=distance+planeWidth*(aspect<1.4?.26:.225);
    camera.position.set(focus+.58,1.94+Math.min(.72,(distanceZ-5.92)*.06),distanceZ);
    camera.lookAt(focus,1.34,-.15);camera.updateProjectionMatrix();
    courier.root.position.set(distance,height,0);courier.pose(time,Math.min(1,height/1.51),state);
    shade.position.set(distance,.033,0);shade.scale.setScalar(1-height*.19);shade.material.opacity=.88-height*.25;
    const idx=Math.floor(distance/12);
    sections.forEach((part,i)=>part.position.x=(idx+i-1)*12);
    town.update(distance);
    sun.position.set(distance-3.2,6,4.5);sun.target.position.set(distance+1,0,-.5);
    postal.position.set(data.stop+1.24,-.03,-.72);
    let vi=0,si=0;
    for(const item of entities) {
      const solid=item.kind==="vent",mesh=solid?chimneys[vi++]:seals[si++];
      if(!mesh)continue;
      mesh.visible=solid||!item.done;
      mesh.position.set(item.x,solid?0:item.y+Math.sin(time*3+item.x)*.035,0);
      if(!solid){mesh.rotation.y=Math.sin(time*2.1+item.x)*.72;mesh.rotation.z=Math.sin(time*1.7+item.x)*.10;}
    }
    for(let i=vi;i<chimneys.length;i++)chimneys[i].visible=false;
    for(let i=si;i<seals.length;i++)seals[i].visible=false;
    renderer.render(scene,camera);
  }};
  return output;
}
