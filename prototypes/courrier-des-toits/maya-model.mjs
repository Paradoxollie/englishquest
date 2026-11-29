// Maya's feet rest on the XY stage at Y = 0. X is the direction of travel.
// Rigid details sharing a joint are baked into one vertex-coloured draw call.
export function createCourier(THREE) {
  const T = THREE;
  const root = new T.Group();
  root.name = "Maya";
  const tau = 2 * Math.PI;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ink = "#322936", softInk = "#493145", skin = "#ae674b", skinLight = "#cf805a";
  const carmine = "#c82d34", scarlet = "#ed4440", rust = "#9e3434", cherry = "#ac2734";
  const yellow = "#ffd056", honey = "#e9a333", brass = "#bc7630", cream = "#ffedbd";
  const leather = "#985434", darkLeather = "#673a32", hair = "#262735";
  const batches = new Map(), palette = new Map();
  const paint = new T.MeshStandardMaterial({vertexColors: true, roughness: .81, metalness: .035});
  function joint(parent, name, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    node.name = name;
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  const vector = p => new T.Vector3(p[0], p[1], p[2]);
  function colour(hex) {
    if (!palette.has(hex)) palette.set(hex, new T.Color(hex));
    return palette.get(hex);
  }
  function bake(node, geo, hex, position = [0,0,0], scale = [1,1,1], rotation = [0,0,0], edge = 0) {
    const matrix = new T.Matrix4().compose(vector(position),
      new T.Quaternion().setFromEuler(new T.Euler(...rotation)), vector(scale));
    geo.applyMatrix4(matrix);
    const verts = geo.getAttribute("position"), norms = geo.getAttribute("normal"), index = geo.index;
    let parts = batches.get(node);
    if (!parts) { parts = {positions: [], normals: [], colors: [], indices: []}; batches.set(node, parts); }
    function add(partColour, outline) {
      const offset = parts.positions.length / 3, c = colour(partColour);
      for (let i = 0; i < verts.count; i++) {
        const nx = norms.getX(i), ny = norms.getY(i), nz = norms.getZ(i);
        const inflate = outline ? edge : 0, sign = outline ? -1 : 1;
        parts.positions.push(verts.getX(i)+nx*inflate, verts.getY(i)+ny*inflate, verts.getZ(i)+nz*inflate);
        parts.normals.push(nx*sign, ny*sign, nz*sign); parts.colors.push(c.r,c.g,c.b);
      }
      const n = index ? index.count : verts.count;
      for (let i = 0; i < n; i+=3) {
        const a = index ? index.getX(i) : i, b = index ? index.getX(i+1) : i+1, c = index ? index.getX(i+2) : i+2;
        parts.indices.push(offset+a, offset+(outline?c:b), offset+(outline?b:c));
      }
    }
    add(hex, false);
    if (edge) add(ink, true);
    geo.dispose();
  }
  function egg(node, p, radii, hex, rot = [0,0,0], edge = 0, detail = 12) {
    bake(node,new T.SphereGeometry(1,detail,Math.max(6,Math.ceil(detail*.58))),hex,p,radii,rot,edge);
  }
  function stroke(node, points, width, hex, segments = 9) {
    const curve = new T.CatmullRomCurve3(points.map(vector));
    bake(node, new T.TubeGeometry(curve,segments,width,5,false),hex);
  }
  function geometry(positions, indices) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  // Each ring is [height, X radius, Z radius, X centre, Z centre].
  function loft(rows, segments = 16) {
    const pos=[],ind=[];
    for (const [y,rx,rz,x=0,z=0] of rows) {
      for(let i=0;i<segments;i++) {
        const a=tau*i/segments;
        pos.push(x+rx*Math.cos(a),y,z+rz*Math.sin(a));
      }
    }
    for(let j=0;j<rows.length-1;j++) for(let i=0;i<segments;i++) {
      const a=j*segments+i, d=j*segments+(i+1)%segments;
      ind.push(a,a+segments,d+segments,a,d+segments,d);
    }
    for(const row of [0,rows.length-1]) {
      const [y,,,x=0,z=0]=rows[row],centre=pos.length/3;pos.push(x,y,z);
      for(let i=0;i<segments;i++){
        const a=row*segments+i,b=row*segments+(i+1)%segments;
        if(row===0)ind.push(centre,a,b);else ind.push(centre,b,a);
      }
    }
    return geometry(pos,ind);
  }
  function body(node, rows, hex, edge = 0, segments = 16) {
    bake(node,loft(rows,segments),hex,[0,0,0],[1,1,1],[0,0,0],edge);
  }
  function badgePath(w, h, r) {
    const s=new T.Shape();
    s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
    s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
    s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
    s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    return s;
  }
  function patch(node, shape, p, hex, depth=0, rot=[0,0,0]) {
    const geo=depth ? new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:1,curveSegments:3})
      : new T.ShapeGeometry(shape,5);
    bake(node,geo,hex,p,[1,1,1],rot);
  }
  const pelvis=joint(root,"Bassin"),torso=joint(pelvis,"Buste",.005,.035,0);
  body(pelvis,[[-.095,.045,.062],[-.081,.085,.114],[-.035,.117,.143],[.025,.126,.14],[.082,.106,.12]],carmine,.004);
  body(torso,[[-.035,.107,.12],[-.006,.12,.135],[.06,.103,.121],[.129,.091,.109,.002],
    [.194,.101,.116,.011],[.254,.13,.142,.023],[.31,.135,.158,.024],[.355,.122,.163,.015],
    [.396,.098,.136,.012],[.423,.055,.076,.014]],scarlet,.004,20);
  body(torso,[[.004,.119,.133],[.012,.121,.137],[.045,.115,.132],[.051,.111,.127]],honey,.0025);
  egg(torso,[.117,.027,.011],[.013,.023,.026],yellow);
  // In the reference costume the chest emblem is an ivory speech balloon.
  const balloon = new T.Shape();
  balloon.moveTo(-.049,.016);balloon.bezierCurveTo(-.047,.055,.038,.058,.053,.022);
  balloon.bezierCurveTo(.069,-.007,.040,-.029,.009,-.026);balloon.lineTo(-.013,-.049);
  balloon.lineTo(-.007,-.025);balloon.bezierCurveTo(-.039,-.022,-.057,-.010,-.049,.016);
  patch(torso,balloon,[.150,.299,.017],cream,.002,[0,1.36,0]);
  for(const side of [-1,1]){
    egg(torso,[.088,.402,side*.098],[.018,.025,.023],yellow,[0,0,-.18],.0017);
    stroke(torso,[[.016,.392,side*.125],[.037,.342,side*.153],[.027,.288,side*.143]],.004,cherry);
  }
  body(torso,[[.392,.057,.06,.019],[.42,.047,.053,.023],[.501,.055,.059,.035]],skin);
  body(torso,[[.396,.067,.069,.018],[.408,.063,.068,.020],[.421,.053,.058,.021]],yellow,.002);
  const head=joint(torso,"Visage",.043,.482,0), bun=joint(head,"Chignon",-.016,.211,-.088);
  body(head,[[-.046,.026,.027,0,.046],[-.03,.064,.067,0,.032],[.001,.09,.09,0,.020],
    [.033,.109,.11,0,.005],[.065,.123,.119,0,.003],[.11,.128,.125],[.151,.124,.12],
    [.182,.11,.109,0,-.005],[.208,.077,.079,0,-.01],[.221,.030,.032,0,-.012]],skinLight,.0028,22);
  for(const side of [-1,1]) {
    egg(head,[side*.12,.077,-.006],[.030,.041,.023],skin,[0,0,side*.14],.0015);
    egg(head,[side*.138,.079,.002],[.014,.024,.014],"#9f584a");
    egg(head,[side*.136,.053,.003],[.011,.010,.009],yellow);
  }
  // Domed scalp ending high on the forehead and low around the nape.
  const hairPos=[],hairInd=[],slices=24,rows=8;
  for(let j=0;j<=rows;j++)for(let i=0;i<slices;i++){
    const a=tau*i/slices,lower=.52+.34*Math.sin(a);
    const elev=lower+(Math.PI*.5-lower)*(j/rows);
    hairPos.push(.14*Math.cos(elev)*Math.cos(a),.055+.183*Math.sin(elev),-.017+.143*Math.cos(elev)*Math.sin(a));
    if(j<rows){const ix=j*slices+i,adj=j*slices+(i+1)%slices;hairInd.push(ix,ix+slices,adj+slices,ix,adj+slices,adj);}
  }
  bake(head,geometry(hairPos,hairInd),hair);
  for(let i=0;i<16;i++){
    const a=tau*i/16;const y=.122+.042*Math.sin(a)+.007*Math.cos(a*3);
    egg(head,[.112*Math.cos(a),y,-.021+.119*Math.sin(a)],[.033,.046,.033],i%3===0?"#40303b":hair,[0,0,-.31*Math.cos(a)],0,9);
  }
  const band=[];
  for(let i=0;i<=34;i++){const a=tau*i/34;band.push([.123*Math.cos(a),.151+.032*Math.sin(a),-.016+.12*Math.sin(a)]);}
  stroke(head,band,.019,ink,34);stroke(head,band.map(p=>[p[0],p[1]+.002,p[2]+.0005]),.0156,yellow,34);
  egg(bun,[0,.023,-.011],[.125,.116,.112],hair,[0,0,-.18],.003,14);
  for(let i=0;i<19;i++){
    const a=i*2.39996, ny=1-2*(i+.5)/19, k=Math.sqrt(1-ny*ny);
    egg(bun,[.095*k*Math.cos(a),.021+.081*ny,-.013+.083*k*Math.sin(a)],[.041,.041,.040],
      ["#332b36","#44313a","#302c38","#362d35"][i%4],[0,0,0],0,9);
  }
  stroke(bun,[[-.110,.057,.016],[-.1,.081,.016],[-.083,.086,.02]],.0039,"#846247",7);
  stroke(bun,[[-.056,.121,-.008],[-.041,.13,-.003],[-.022,.126,.001]],.0034,"#846247",7);
  // Curved almond whites and actual glasses rims are separate raised features.
  function almond(w,h){
    const s=new T.Shape();s.moveTo(-w,0);s.quadraticCurveTo(-w*.15,h*1.45,w,.001);
    s.quadraticCurveTo(.08*w,-h*.89,-w,0);return s;
  }
  for(const side of [-1,1]){
    const eye=joint(head,"Œil",side*.050,.105,.115);
    eye.rotation.y=side*.30;
    patch(eye,almond(.030,.023),[0,0,.006],softInk);
    patch(eye,almond(.026,.018),[0,-.001,.0073],"#f2e8d1");
    egg(eye,[.001,.001,.011],[.011,.014,.0038],"#684632");
    egg(eye,[.002,.002,.014],[.0066,.010,.003],ink);
    egg(eye,[.0045,.008,.017],[.004,.004,.0018],"#ffefd2");
    bake(eye,new T.TorusGeometry(.038,.0048,6,24),ink,[0,-.001,.018],[1.05,.965,1]);
    stroke(head,[[side*.022,.137,.119],[side*.051,.147,.116],[side*.081,.138,.101]],.0057,ink);
    stroke(head,[[side*.088,.112,.112],[side*.108,.105,.063],[side*.132,.087,.012]],.0048,ink);
    stroke(head,[[side*.095,.130,.089],[side*.103,.132,.073],[side*.109,.128,.062]],.0039,"#8b594f");
  }
  stroke(head,[[-.019,.111,.144],[0,.12,.152],[.019,.111,.144]],.0044,ink);
  body(head,[[.055,.009,.012,0,.125],[.064,.024,.022,0,.134],[.078,.025,.026,0,.141],
    [.097,.013,.016,0,.125],[.122,.009,.012,0,.118]],"#c57954",0,13);
  const smile = new T.Shape();
  smile.moveTo(-.038,.004);smile.quadraticCurveTo(-.004,-.010,.033,.011);
  smile.quadraticCurveTo(.026,-.015,.004,-.014);smile.quadraticCurveTo(-.022,-.014,-.038,.004);
  patch(head,smile,[.000,.032,.119],"#733e3b");
  const teeth = new T.Shape();teeth.moveTo(-.026,.001);teeth.quadraticCurveTo(.003,-.005,.025,.007);teeth.quadraticCurveTo(.005,-.007,-.026,.001);
  patch(head,teeth,[0,.0325,.120],"#f7d9b9");
  stroke(head,[[-.007,.014,.112],[.004,.0125,.113],[.017,.016,.113]],.0026,"#aa604d",5);
  const satchel=joint(pelvis,"Sacoche",-.09,.037,.141);
  satchel.rotation.y=-.14;
  patch(satchel,badgePath(.182,.140,.024),[0,-.015,.00],darkLeather,.044);
  patch(satchel,badgePath(.175,.133,.023),[.001,-.012,.036],leather,.015);
  const flap=new T.Shape();flap.moveTo(-.092,.059);flap.lineTo(.090,.063);flap.lineTo(.086,.013);
  flap.quadraticCurveTo(.063,-.012,.016,-.026);flap.quadraticCurveTo(-.074,-.016,-.090,.010);flap.closePath();
  patch(satchel,flap,[0,0,.050],"#b87743",.006);
  patch(satchel,badgePath(.024,.030,.005),[.008,-.014,.062],yellow,.004);
  for(let i=0;i<6;i++)stroke(satchel,[[-.076+i*.024,-.066,.055],[-.065+i*.024,-.065,.055]],.0016,"#dec08a",2);
  stroke(torso,[[.028,.41,-.12],[.114,.365,-.096],[.151,.306,-.016],[.130,.234,.090],[.060,.123,.141],[-.048,.040,.150]],.0154,darkLeather,15);
  stroke(torso,[[.032,.410,-.119],[.119,.365,-.094],[.155,.306,-.015],[.134,.234,.091],[.065,.123,.142],[-.045,.041,.153]],.0093,"#b77648",15);

  const thighLength=.393, shinLength=.376, arms=[], legs=[];
  function footForm(stations) {
    const p=[], idx=[], segs=14;
    for (const [x, floor, roof, width] of stations) {
      for(let i=0;i<segs;i++) {
        const a=tau*i/segs, cy=Math.cos(a), cz=Math.sin(a);
        p.push(x,(floor+roof)*.5+(roof-floor)*.5*Math.sign(cy)*Math.pow(Math.abs(cy),.68),
          width*Math.sign(cz)*Math.pow(Math.abs(cz),.81));
      }
    }
    for(let r=0;r<stations.length-1;r++)for(let i=0;i<segs;i++){
      const a=r*segs+i,b=r*segs+(i+1)%segs;
      idx.push(a,b,b+segs,a,b+segs,a+segs);
    }
    for(const row of [0,stations.length-1]) {
      const [x,f,r]=stations[row],ctr=p.length/3;p.push(x,(f+r)*.5,0);
      for(let i=0;i<segs;i++){
        const a=row*segs+i,b=row*segs+(i+1)%segs;
        if(row===0)idx.push(ctr,b,a);else idx.push(ctr,a,b);
      }
    }
    return geometry(p,idx);
  }
  for(const side of [-1,1]) {
    const thigh=joint(pelvis,side>0?"Cuisse droite":"Cuisse gauche",0,-.010,side*.076);
    const shin=joint(thigh,"Tibia",0,-thighLength,0), foot=joint(shin,"Bottine",0,-shinLength,0);
    const legRed=side>0?carmine:"#b42d36", legGold=side>0?yellow:"#f0b043";
    body(thigh,[[-thighLength-.004,.039,.043,.009],[-.349,.057,.057,.006],[-.255,.065,.060,.004],
      [-.163,.08,.074,.006],[-.080,.085,.080,.009],[-.006,.077,.076],[.036,.056,.059]],legRed,.003,14);
    egg(shin,[.005,0,0],[.058,.058,.058],legRed,[0,0,0],0,12);
    body(shin,[[-shinLength-.006,.038,.041],[-.320,.037,.037,-.002],[-.256,.041,.041,-.005],
      [-.177,.058,.053,-.014],[-.109,.062,.055,-.012],[-.054,.052,.051],[.009,.051,.051]],legRed,.0027,14);
    body(shin,[[-shinLength-.009,.043,.045],[-.313,.043,.042,-.001],[-.246,.046,.046,-.005],
      [-.184,.059,.055,-.011],[-.151,.063,.056,-.012]],legGold,.003,14);
    body(shin,[[-.161,.063,.057,-.012],[-.143,.065,.060,-.012],[-.134,.061,.056,-.012]],side>0?honey:brass,.002,14);
    stroke(shin,[[.030,-.164,side*.034],[.032,-.23,side*.028],[.033,-.301,side*.025]],.0027,"#c5883e",6);
    const sole=[[-.066,-.051,-.008,.019],[-.054,-.074,.017,.047],[-.027,-.077,.035,.056],
      [.017,-.076,.033,.057],[.067,-.076,.002,.061],[.119,-.075,-.016,.058],[.150,-.070,-.026,.044],[.167,-.058,-.041,.018]];
    bake(foot,footForm(sole.map(([x,lo,hi,w])=>[x,lo-.006,lo+.009,w*1.025])),darkLeather);
    bake(foot,footForm(sole),legGold,[0,0,0],[1,1,1],[0,0,0],.0027);
    stroke(foot,[[.054,-.004,side*.044],[.074,-.014,side*.052],[.094,-.020,side*.051]],.0033,brass,5);
    legs.push({thigh,shin,foot,side});
    const shoulder=joint(torso,side>0?"Épaule droite":"Épaule gauche",.017,.343,side*.148);
    const upper=.224, lower=.192;
    const elbow=joint(shoulder,"Coude",0,-upper,0), wrist=joint(elbow,"Poing",0,-lower,0);
    egg(shoulder,[.001,-.024,side*.003],[.062,.080,.064],side>0?scarlet:carmine,[0,0,0],.002);
    body(shoulder,[[-upper-.003,.039,.041],[-.166,.043,.041],[-.115,.049,.046,-.004],
      [-.067,.054,.052],[.003,.056,.054]],side>0?scarlet:carmine,.0025,13);
    egg(elbow,[0,-.006,0],[.043,.047,.042],side>0?scarlet:carmine);
    body(elbow,[[-lower,.033,.031,.004],[-.130,.038,.034,.003],[-.066,.046,.039],[-.013,.041,.040]],side>0?scarlet:carmine,.0023,13);
    body(elbow,[[-lower-.004,.035,.034,.004],[-.152,.036,.035,.004],[-.115,.043,.038,.003],[-.087,.045,.041,0]],legGold,.0023,13);
    body(elbow,[[-.097,.046,.040,.001],[-.088,.048,.043],[-.080,.045,.040]],honey,0,13);
    egg(wrist,[.004,-.033,0],[.044,.056,.036],legGold,[0,0,.20],.0028);
    egg(wrist,[.033,-.030,side*.003],[.019,.031,.024],legGold,[0,0,-.33],.0016,10);
    for(let i=0;i<2;i++)stroke(wrist,[[.010-i*.018,-.068,side*.022],[-.001-i*.015,-.052,side*.033]],.0022,brass,3);
    arms.push({shoulder,elbow,wrist,side});
  }

  // A single ruled fabric surface follows the nape. Its pleats open behind the runner.
  const cw=11, ch=13, cp=new Float32Array(cw*ch*3), cc=[], ci=[];
  for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
    const u=i/(cw-1),crease=Math.sin(u*4*Math.PI-.2);
    const tint=colour(j===ch-1?"#cf883c":j===ch-2?"#f1ad40":crease>0?"#ffd764":crease>-.65?"#f7bc4f":"#e9a743");
    cc.push(tint.r,tint.g,tint.b);
    if(j<ch-1 && i<cw-1){const a=j*cw+i;ci.push(a,a+cw,a+1,a+1,a+cw,a+cw+1);}
  }
  const capeGeo=new T.BufferGeometry(), posAttr=new T.BufferAttribute(cp,3);
  posAttr.setUsage(T.DynamicDrawUsage);capeGeo.setAttribute("position",posAttr);
  capeGeo.setAttribute("color",new T.Float32BufferAttribute(cc,3));capeGeo.setIndex(ci);
  const cape=new T.Mesh(capeGeo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92,metalness:0}));
  cape.name="Cape plissée";cape.frustumCulled=false;torso.add(cape);
  for (const [node, a] of batches) {
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(a.positions,3));
    geo.setAttribute("normal",new T.Float32BufferAttribute(a.normals,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(a.colors,3));geo.setIndex(a.indices);
    geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,paint);mesh.name=node.name+" · volumes";node.add(mesh);
  }
  batches.clear();
  function shapeCape(time, speed, jump) {
    const fly=clamp(speed*.94+jump*.46,0,1);
    for(let j=0;j<ch;j++){
      const t=j/(ch-1),bend=t*t*(3-2*t);
      for(let i=0;i<cw;i++){
        const s=i/(cw-1)*2-1,edge=Math.abs(s),fold=Math.cos((s+1)*Math.PI*2.14+.35);
        const wave=Math.sin(time*(4.7+fly*5.1)-t*5.5+s*.8);
        const x=-.047-.060*t-(.205+.49*fly)*bend-.022*t*fold;
        const y=.395-.021*edge-(.63-.305*fly)*t+.041*Math.sin(t*Math.PI)*fly+
          t*t*(.043*fold-.103*edge*edge)+bend*(.014+.054*fly)*wave;
        const z=s*(.112+t*(.104+.022*fly))+.020*fold*t+.018*bend*Math.sin(time*3.8-t*4.5);
        posAttr.setXYZ(j*cw+i,x,y,z);
      }
    }
    posAttr.needsUpdate=true;capeGeo.computeVertexNormals();
  }
  function legTo(leg,x,y,pitch,pelvisY) {
    const down=pelvisY-.010-y;
    const distance=clamp(Math.hypot(x,down),.09,thighLength+shinLength-.0002);
    const hipAngle=Math.atan2(x,down)+Math.acos(clamp((distance*distance+thighLength*thighLength-shinLength*shinLength)/(2*distance*thighLength),-1,1));
    const kneeAngle=-Math.acos(clamp((distance*distance-thighLength*thighLength-shinLength*shinLength)/(2*thighLength*shinLength),-1,1));
    leg.thigh.rotation.set(0,0,hipAngle);leg.shin.rotation.z=kneeAngle;leg.foot.rotation.z=pitch-hipAngle-kneeAngle;
  }
  function pose(timeSec=0,jumpFraction=0,state="stand") {
    const t=Number.isFinite(timeSec)?timeSec:0, j=clamp(Number(jumpFraction)||0,0,1);
    const running=state==="run", stumbled=state==="stumble", airborne=state==="jump"||j>.035;
    const speed=airborne?.80:running?1:stumbled?.63:0;
    const phase=t*(stumbled?1.31:1.65), a=tau*phase;
    const breath=Math.sin(t*2.55),flight=airborne?Math.min(1,.35+.65*j):0;
    const hipY=airborne?.795:running||stumbled?.787+.030*(.5+.5*Math.cos(2*a)):.815+breath*.004;
    pelvis.position.y=hipY;
    pelvis.rotation.y=airborne?-.14:speed*.042*Math.sin(a);
    torso.rotation.z=airborne?-.20+.10*j:stumbled?-.34:running?-.19+.029*Math.cos(a*2):-.030+breath*.012;
    torso.rotation.y=airborne?.09:-pelvis.rotation.y*1.8;
    head.rotation.set(airborne?-.045:-.014+breath*.008,
      (state==="stand"?.70:.91)+.026*Math.sin(a)*speed,
      airborne?.13:running?.14-.020*Math.cos(a*2):stumbled?.21:.016);
    bun.rotation.z=.035*Math.sin(a*2-.58)*speed+breath*.014;
    bun.rotation.x=.026*Math.cos(a-.4)*speed;
    satchel.rotation.z=-.14+Math.sin(a*2-.37)*.075*speed;
    satchel.position.y=.037+.007*Math.cos(a*2-.4)*speed;
    for(const leg of legs) {
      const p=(phase+(leg.side<0?.5:0))%1;
      let x=.045*leg.side, y=.084, pitch=0;
      if(airborne){
        x=leg.side>0?.208+.105*flight:-.181-.136*flight;
        y=leg.side>0?.199+.093*flight:.150+.127*flight;
        pitch=leg.side>0?.055:-.26-.17*flight;
      }else if(running||stumbled){
        if(p<.54){const u=p/.54;x=.265-.52*u;pitch=.10*(1-u)-.4*Math.pow(u,3);y=.084+.075*Math.pow(u,3);}
        else{const u=(p-.54)/.46;x=-.255+.52*u*u*(3-2*u);y=.084+.075*(1-u)+.222*Math.sin(Math.PI*u);
          pitch=-.4*(1-u)+.10*u-.42*Math.sin(Math.PI*2*u)*Math.sin(Math.PI*u);}
        if(stumbled){x*=.71;y+=.032*Math.sin(Math.PI*p);}
      }
      legTo(leg,x,y,pitch,hipY);
    }
    for(const arm of arms){
      const sign=arm.side,swing=-Math.cos(a)*sign;
      arm.shoulder.rotation.x=sign*(airborne?-.22:stumbled?-.28:-.09);
      arm.shoulder.rotation.z=airborne?(sign>0?-.84:.76):stumbled?-.50+sign*.45:running?-.28+.89*swing:-.13+sign*.035+breath*.025;
      arm.elbow.rotation.z=airborne?(sign>0?1.34:1.0):running||stumbled?1.12+.16*swing:.36+(sign>0?.06:0);
      arm.wrist.rotation.z=running?.075*swing:0;
    }
    shapeCape(t,speed,flight);
  }
  pose(0,0,"stand");
  return {root,pose};
}
