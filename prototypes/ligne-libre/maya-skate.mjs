// Maya rides towards +X on quad skates. The wheel contact plane is Y = 0.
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
  const lagoon = "#188985", jade = "#50c8b6", navy = "#294353", coral = "#ec6650";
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
  egg(torso,[-.044,.402,.046],[.045,.032,.038],honey,[0,0,-.25],.002);
  const head=joint(torso,"Visage",.043,.482,0), bun=joint(head,"Chignon",-.012,.235,-.119);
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
  // A flared hard shell with a cutaway at the back for her bun.
  const shell=[],faces=[],rim=[];
  const shellWidth=.157, shellHeight=.145, shellDepth=.154;
  const shellAt=(a,e)=>[shellWidth*Math.cos(e)*Math.cos(a),.113+shellHeight*Math.sin(e),-.015+shellDepth*Math.cos(e)*Math.sin(a)];
  for(let j=0;j<=8;j++)for(let i=0;i<32;i++){
    const a=tau*i/32;
    const brow=.15+.22*Math.sin(a)+.39*Math.pow(Math.max(0,-Math.sin(a)),6);
    const e=brow+(Math.PI*.5-brow)*j/8;
    const p=shellAt(a,e);shell.push(...p);if(j===0)rim.push(p);
    if(j<8){const n=32*j+i,m=32*j+(i+1)%32;faces.push(n,n+32,m+32,n,m+32,m);}
  }
  bake(head,geometry(shell,faces),lagoon);
  rim.push(rim[0]);stroke(head,rim,.008,navy,32);
  stroke(head,rim.map(([x,y,z])=>[x*1.003,y+.005,z]),.0046,jade,32);
  for(const side of [-1,1]){
    stroke(head,[[side*.142,.129,.036],[side*.137,.081,.022],[side*.113,.045,.017],[side*.070,-.013,.068],[side*.018,-.029,.073]],.0066,navy,12);
    egg(head,[side*.142,.125,.049],[.008,.009,.008],cream);
    for(let rib=0;rib<3;rib++){
      const x=side*(.033+rib*.032), radius=Math.sqrt(1-(x/shellWidth)**2);
      const points=[];
      for(let k=0;k<10;k++){
        const e=.49+k*2.13/9;
        points.push([x*1.012,.115+(shellHeight+.0015)*radius*Math.sin(e),-.015+(shellDepth+.002)*radius*Math.cos(e)]);
      }
      stroke(head,points,.0049,navy,12);
      stroke(head,points.map(([ex,ey,ez])=>[ex+side*.003,ey+.002,ez]),.0026,jade,12);
    }
  }
  const crest=[];for(let k=0;k<14;k++){const e=.39+k*2.44/13;crest.push([0,.115+.144*Math.sin(e),-.015+.155*Math.cos(e)]);}
  stroke(head,crest,.0084,cream,16);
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
    const eye=joint(head,"Regard",side*.050,.105,.115);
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
  const satchel=joint(pelvis,"Pochette de ceinture",-.093,.052,.134);
  satchel.scale.set(.80,.68,.67);
  satchel.rotation.y=-.14;
  patch(satchel,badgePath(.182,.140,.024),[0,-.015,.00],darkLeather,.044);
  patch(satchel,badgePath(.175,.133,.023),[.001,-.012,.036],leather,.015);
  const flap=new T.Shape();flap.moveTo(-.092,.059);flap.lineTo(.090,.063);flap.lineTo(.086,.013);
  flap.quadraticCurveTo(.063,-.012,.016,-.026);flap.quadraticCurveTo(-.074,-.016,-.090,.010);flap.closePath();
  patch(satchel,flap,[0,0,.050],"#b87743",.006);
  patch(satchel,badgePath(.024,.030,.005),[.008,-.014,.062],yellow,.004);
  for(let i=0;i<6;i++)stroke(satchel,[[-.076+i*.024,-.066,.055],[-.065+i*.024,-.065,.055]],.0016,"#dec08a",2);
  const thighLength=.393, shinLength=.376, arms=[], legs=[], trucks=[];
  const wheelRadius=.046, wheelY=-.134, wheelHalfWidth=.016, wheelOffset=.061;
  const axleX=[-.047,.132];
  function axleDisc(node,x,y,z,r,width,hex){
    bake(node,new T.CylinderGeometry(r,r,width,18,1),hex,[x,y,z],[1,1,1],[Math.PI/2,0,0]);
  }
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
    body(shin,[[-.325,.039,.042],[-.279,.043,.043],[-.191,.061,.055,-.010],[-.159,.063,.059,-.012]],cream,.002,14);
    for(const level of [-.198,-.179])body(shin,[[level-.006,.063,.057,-.011],[level+.006,.063,.058,-.011]],lagoon,0,14);
    body(shin,[[-.047,.054,.053],[.011,.058,.060]],navy,.0016,14);
    egg(shin,[.041,.004,side*.008],[.055,.072,.066],navy,[0,0,-.15],.0025);
    egg(shin,[.060,.006,side*.014],[.043,.060,.059],lagoon,[0,0,-.15],.0023);
    stroke(shin,[[.084,.028,side*.034],[.094,.009,side*.038],[.085,-.020,side*.033]],.004,jade,6);
    // A high-cut leather skate, actual front and rear kingpins, and four rolling wheels.
    body(foot,[[-.052,.058,.057,.001],[.007,.061,.055,-.005],[.069,.052,.050,-.009],[.114,.053,.049,-.009]],lagoon,.0026,15);
    body(foot,[[.085,.055,.053,-.008],[.096,.056,.054,-.008],[.112,.053,.051,-.008]],cream,.002,14);
    const sole=[[-.084,-.052,-.001,.025],[-.069,-.076,.022,.054],[-.033,-.079,.040,.064],
      [.013,-.080,.042,.063],[.074,-.078,.014,.065],[.126,-.074,-.002,.062],[.162,-.067,-.017,.053],[.182,-.052,-.031,.021]];
    bake(foot,footForm(sole.map(([x,lo,hi,w])=>[x,lo-.008,lo+.011,w*1.025])),navy);
    bake(foot,footForm(sole),cream,[0,0,0],[1,1,1],[0,0,0],.0021);
    egg(foot,[-.051,-.026,0],[.027,.047,.058],lagoon,[0,0,.06],.0012);
    for(let k=0;k<4;k++){
      const x=.010+k*.021,y=.040-k*.011;
      stroke(foot,[[x-.012,y,-.036],[x+.007,y+.009,0],[x+.014,y-.004,.039]],.004,coral,6);
    }
    stroke(foot,[[.027,.042,side*.049],[.050,.003,side*.063],[.083,-.023,side*.065],[.127,-.032,side*.055]],.0044,lagoon,7);
    bake(foot,new T.BoxGeometry(.211,.013,.062),navy,[.042,-.088,0],[1,1,1]);
    bake(foot,new T.BoxGeometry(.203,.011,.054),jade,[.044,-.098,0],[1,1,1]);
    for(const [i,x] of axleX.entries()){
      bake(foot,new T.CylinderGeometry(.017,.024,.035,10),navy,[x,-.112,0],[1,1,1],[0,0,(i?1:-1)*.21]);
      axleDisc(foot,x,wheelY,0,.013,.151,"#88b7ad");
      const axle=joint(foot,"Essieu "+(i+1),x,wheelY,0);
      for(const outer of [-1,1]){
        const z=outer*wheelOffset;
        axleDisc(axle,0,0,z,wheelRadius,wheelHalfWidth*2,cream);
        axleDisc(axle,0,0,z+outer*.0157,wheelRadius*.82,.0036,coral);
        axleDisc(axle,0,0,z+outer*.0176,.014,.0033,navy);
        axleDisc(axle,0,0,z+outer*.0199,.0077,.0034,jade);
        for(let k=0;k<3;k++){
          const a=k*tau/3;
          axleDisc(axle,.024*Math.cos(a),.024*Math.sin(a),z+outer*.0185,.0042,.0018,k===0?cream:"#9d4c49");
        }
      }
      trucks.push(axle);
    }
    stroke(foot,[[.149,-.085,0],[.169,-.105,0],[.176,-.119,0]],.012,navy,5);
    egg(foot,[.178,-.122,0],[.021,.019,.033],coral,[0,0,.38],.0013,10);
    legs.push({thigh,shin,foot,side});
    const shoulder=joint(torso,side>0?"Bras droit":"Bras gauche",.017,.343,side*.148);
    const upper=.224, lower=.192;
    const elbow=joint(shoulder,"Coude",0,-upper,0), wrist=joint(elbow,"Poing",0,-lower,0);
    egg(shoulder,[.001,-.024,side*.003],[.062,.080,.064],side>0?scarlet:carmine,[0,0,0],.002);
    body(shoulder,[[-upper-.003,.039,.041],[-.166,.043,.041],[-.115,.049,.046,-.004],
      [-.067,.054,.052],[.003,.056,.054]],side>0?scarlet:carmine,.0025,13);
    egg(elbow,[0,-.006,0],[.043,.047,.042],side>0?scarlet:carmine);
    egg(elbow,[-.026,-.006,side*.012],[.041,.041,.043],navy,[0,0,-.11],.002);
    egg(elbow,[-.035,-.007,side*.022],[.035,.033,.036],lagoon);
    body(elbow,[[-lower,.033,.031,.004],[-.130,.038,.034,.003],[-.066,.046,.039],[-.013,.041,.040]],side>0?scarlet:carmine,.0023,13);
    body(elbow,[[-lower-.004,.035,.034,.004],[-.152,.036,.035,.004],[-.115,.043,.038,.003],[-.087,.045,.041,0]],legGold,.0023,13);
    body(elbow,[[-.097,.046,.040,.001],[-.088,.048,.043],[-.080,.045,.040]],honey,0,13);
    egg(wrist,[.004,-.033,0],[.044,.056,.036],legGold,[0,0,.20],.0028);
    egg(wrist,[.033,-.030,side*.003],[.019,.031,.024],legGold,[0,0,-.33],.0016,10);
    for(let i=0;i<2;i++)stroke(wrist,[[.010-i*.018,-.068,side*.022],[-.001-i*.015,-.052,side*.033]],.0022,brass,3);
    arms.push({shoulder,elbow,wrist,side});
  }

  // The short swallowtail scarf is a single, deformable strip.
  const cw=7, ch=10, cp=new Float32Array(cw*ch*3), cc=[], ci=[];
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
  cape.name="Foulard";cape.frustumCulled=false;torso.add(cape);
  for (const [node, a] of batches) {
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(a.positions,3));
    geo.setAttribute("normal",new T.Float32BufferAttribute(a.normals,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(a.colors,3));geo.setIndex(a.indices);
    geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,paint);mesh.name=node.name;node.add(mesh);
  }
  batches.clear();
  function scarf(time,wind) {
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
      const t=j/(ch-1),s=i/(cw-1)*2-1,ease=t*t*(3-2*t);
      const wave=Math.sin(time*(4.9+wind*3.4)-t*6.1);
      const x=-.041-(.16+.22*wind)*t+.055*Math.pow(t,5)*(1-Math.abs(s));
      const y=.404-(.18-.104*wind)*t+s*(.018+.023*ease)+ease*(.017+.017*wind)*wave;
      const z=.035+.049*t+.008*s+.022*ease*Math.sin(time*4.6-t*4.1);
      posAttr.setXYZ(j*cw+i,x,y,z);
    }
    posAttr.needsUpdate=true;capeGeo.computeVertexNormals();
  }
  const down=new T.Vector3(0,-1,0),hipToAnkle=new T.Vector3(),bend=new T.Vector3(),knee=new T.Vector3(),normal=new T.Vector3();
  const orientation=new T.Euler(0,0,0,'YXZ'),skateQ=new T.Quaternion(),shinQ=new T.Quaternion(),upperQ=new T.Quaternion(),inverse=new T.Quaternion();
  const row=new T.Vector3(),newX=new T.Vector3(),newZ=new T.Vector3();
  const smooth=v=>v*v*(3-2*v);
  function legTo(leg,x,z,lift,pitch,yaw,roll) {
    // The four wheel rims define ankle height even when she sets an outside edge.
    const q=skateQ.setFromEuler(orientation.set(roll,yaw,pitch,'YXZ'));
    const cy=row.set(0,1,0).applyQuaternion(q).y, cx=newX.set(1,0,0).applyQuaternion(q).y, cz=newZ.set(0,0,1).applyQuaternion(q).y;
    const lowerAxle=wheelY*cy+Math.min(axleX[0]*cx,axleX[1]*cx)-wheelOffset*Math.abs(cz);
    const radiusY=wheelRadius*Math.sqrt(Math.max(0,1-cz*cz))+wheelHalfWidth*Math.abs(cz);
    const targetY=lift+radiusY-lowerAxle;
    hipToAnkle.set(x-pelvis.position.x,targetY-(pelvis.position.y-.010),z-pelvis.position.z-leg.side*.076);
    const distance=clamp(hipToAnkle.length(),.09,thighLength+shinLength-.00001);
    normal.copy(hipToAnkle).normalize();
    bend.set(1,0,leg.side*.14);bend.addScaledVector(normal,-bend.dot(normal)).normalize();
    const along=(thighLength*thighLength-shinLength*shinLength+distance*distance)/(2*distance);
    knee.copy(normal).multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,thighLength*thighLength-along*along)));
    leg.thigh.quaternion.setFromUnitVectors(down,row.copy(knee).normalize());
    shinQ.setFromUnitVectors(down,row.copy(hipToAnkle).sub(knee).normalize());
    leg.shin.quaternion.copy(inverse.copy(leg.thigh.quaternion).invert()).multiply(shinQ);
    leg.foot.quaternion.copy(inverse.copy(shinQ).invert()).multiply(q);
  }
  function reach(arm,x,y,z,foreX,foreY,foreZ) {
    upperQ.setFromUnitVectors(down,row.set(x,y,z).normalize());
    arm.shoulder.quaternion.copy(inverse.copy(torso.quaternion).invert()).multiply(upperQ);
    shinQ.setFromUnitVectors(down,row.set(foreX,foreY,foreZ).normalize());
    arm.elbow.quaternion.copy(inverse.copy(upperQ).invert()).multiply(shinQ);
  }
  const strideHz=.85;
  function pose(timeSec=0,heightFraction=0,state="stand"){
    const t=Number.isFinite(timeSec)?timeSec:0,h=clamp(Number(heightFraction)||0,0,1);
    const a=tau*t*strideHz,sway=Math.sin(a),breath=Math.sin(t*2.4);
    const run=state==="run", slide=state==="slide", rail=state==="grind", jump=state==="jump", stumble=state==="stumble";
    pelvis.position.set(0,slide?.302+.006*breath:rail?.610+.007*breath:jump?.693-.035*h:stumble?.685:run?.731+.016*Math.cos(2*a):.789+.003*breath,
      run?.045*Math.sin(a+.63):slide?.040:rail?.018*Math.sin(3*t):0);
    torso.rotation.set(slide?.04:run?.056*Math.cos(a+.55):rail?.028*breath:0,
      rail?-.23:slide?-.17:jump?-.10:stumble?.21:run?.085*sway:0,
      slide?-1.065+.019*breath:rail?-.12:jump?-.36+.10*h:stumble?-.50:run?-.33+.024*Math.cos(2*a):-.085+breath*.014);
    head.rotation.set(slide?-.15:stumble?.14:-.024,slide?.99:rail?1.02:stumble?.72:run?.96+.035*sway:.87,
      slide?.52:rail?.095:jump?.22:stumble?.30:run?.245:.051);
    bun.rotation.z=.026*Math.sin(6.6*t)*(run||jump||stumble?1:.28);
    bun.rotation.x=.024*Math.cos(a-.6)*(run||jump?.9:.35);
    satchel.rotation.z=-.11+(run?.055*Math.sin(2*a):rail?.05*breath:0);
    for(const leg of legs){
      const sign=leg.side,phase=((t*strideHz+(sign<0?.5:0))%1+1)%1;
      let x=sign*.079,spread=.028,lift=0,pitch=0,yaw=-sign*.045,roll=0;
      if(run){
        if(phase<.46){
          const u=smooth(phase/.46);x=.145-.180*u;spread=.022; yaw=-sign*.03;
        }else if(phase<.74){
          const u=smooth((phase-.46)/.28);x=-.035-.255*u;spread=.022+.239*u;
          yaw=-sign*(.03+.29*u);roll=sign*.115*u;pitch=.052*u;
        }else{
          const u=(phase-.74)/.26,e=smooth(u),air=Math.sin(Math.PI*u);
          x=-.290+.435*e;spread=.261-.239*e;lift=.106*air;
          yaw=-sign*(.32-.29*e);roll=sign*.115*(1-e);pitch=.052*(1-u)+.067*air;
        }
      }else if(slide){
        x=sign>0?.414+.031*breath:.007;spread=sign>0?.006:.040;yaw=-sign*.042;
      }else if(rail){
        x=sign*.145;spread=.004;yaw=1.01+sign*.07;roll=sign*.017;
      }else if(jump){
        x=sign>0?.187+.068*h:.030+.028*h;spread=.035;
        lift=(sign>0?.094:.068)+(.118+.019*sign)*h;pitch=(sign>0?.11:.20)*(1-h)-.092*h;yaw=-sign*.05;
      }else if(stumble){
        x=sign>0?.215:-.218;spread=sign>0?.029:.144;
        lift=sign>0?0:.138;pitch=sign>0?.086:-.32;yaw=sign>0?-.14:.42;roll=sign*.12;
      }
      legTo(leg,x,sign*(.076+spread),lift,pitch,yaw,roll);
    }
    for(const arm of arms){
      const s=arm.side,motion=s*Math.sin(a+.75);
      arm.wrist.rotation.set(0,0,0);
      if(rail){
        reach(arm,-s*.91,.022+.065*s*breath,s*.49,-s*.95,.038-.048*s*breath,s*.38);
      }else if(slide){
        if(s>0)reach(arm,.88,-.34+.14*breath,.32,.94,.12+.15*breath,.18);
        else reach(arm,-.86,-.22-.12*breath,-.41,-.94,-.09-.15*breath,-.20);
      }else if(jump){
        reach(arm,-s*.79,-.18+.52*h,s*.55,-s*.66,.62+.32*h,s*.32);
      }else if(stumble){
        reach(arm,-s*.85,s===1?.65:.25,s*.40,-s*.62,s===1?.41:.82,s*.54);
      }else if(run){
        reach(arm,-.26+.59*motion,-.72,s*(.28+.12*motion),
          .73+.13*motion,-.18+.48*motion,s*.25);
      }else{
        reach(arm,.024,-.87,s*.43,.33,-.88,s*.26);
      }
    }
    for(const truck of trucks)truck.rotation.z=-(run||jump||stumble?t*22:rail||slide?t*7:0);
    scarf(t,run?.91:jump?.96:rail?.78:slide?.85:stumble?.72:.09);
  }
  pose(0,0,"stand");
  return {root,pose};
}
