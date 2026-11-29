// Evening on the printmakers' quay. Geometry and pigments are shared; moving
// to the next block only relocates an existing section of the promenade.
export function createSkatePark(T) {
  const root = new T.Group()
  root.name = 'La promenade des imprimeurs'
  const material = new T.MeshLambertMaterial({vertexColors:true, flatShading:true, side:T.DoubleSide})
  const palette = new Map()
  const tau = Math.PI * 2
  const p = {
    ink:0x263b50, navy:0x344d63, steel:0x52727e, teal:0x448b8c, mint:0x97c6b2,
    turquoise:0x63afab, jade:0x397979, coral:0xdb6852, red:0xb74742, peach:0xe5916b,
    gold:0xe7ad57, sun:0xf8ce71, ivory:0xf3dbac, plum:0x925d77, grape:0x675675,
    copper:0xc37d55, brick:0xb37762, dusk:0x8b746d, grey:0x899996,
    concrete:0xd6b69a, rearLane:0xabbcc0, frontLane:0xe1c2a0, rim:0xf1ce9e,
    leaves:0x668e77, leafLight:0x94ad83, forest:0x397674
  }
  let vertices=[], colors=[]
  function color(hex) {
    if(!palette.has(hex)) {
      const c = new T.Color(hex)
      palette.set(hex,[c.r,c.g,c.b].map(v=>Math.round(v*255)))
    }
    return palette.get(hex)
  }
  function tri(a,b,c,pigment) {
    vertices.push(...a,...b,...c)
    const rgb=color(pigment); colors.push(...rgb,...rgb,...rgb)
  }
  function quad(a,b,c,d,pigment) { tri(a,b,d,pigment); tri(b,c,d,pigment) }
  function bake(name,draw) {
    vertices=[]; colors=[]
    draw()
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geom.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geom.computeVertexNormals(); geom.computeBoundingSphere(); geom.computeBoundingBox()
    const mesh=new T.Mesh(geom,material)
    mesh.name=name
    vertices=[]; colors=[]
    return mesh
  }

  function box(x,y,z,w,h,d,body,edges=body,top=body) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2
    quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],body)
    quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],edges)
    quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],edges)
    quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],edges)
    quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],top)
    quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],edges)
  }
  function rounded(x,y,w,h,r,n=3) {
    const halfW=w/2,halfH=h/2
    r=Math.min(r,halfW,halfH)
    const centers=[[halfW-r,-halfH+r],[halfW-r,halfH-r],[-halfW+r,halfH-r],[-halfW+r,-halfH+r]]
    const pts=[]
    for(let k=0;k<4;k++) {
      const [dx,dy]=centers[k]
      for(let j=0;j<=n;j++) {
        const a=(-1+k+j/n)*Math.PI/2
        pts.push([x+dx+r*Math.cos(a), y+dy+r*Math.sin(a)])
      }
    }
    return pts
  }
  function plaque(poly,front,back,tint,edge=tint) {
    const a=poly.map(([x,y])=>[x,y,front]), b=poly.map(([x,y])=>[x,y,back])
    let cx=0,cy=0
    for(const v of a) {cx+=v[0];cy+=v[1]}
    cx/=a.length;cy/=a.length
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length
      tri([cx,cy,front],a[i],a[j],tint)
      if(front!==back) {
        tri([cx,cy,back],b[j],b[i],edge)
        quad(a[i],b[i],b[j],a[j],edge)
      }
    }
  }
  function lozenge(x,y,z,w,h,d,r,tint,edge=tint,n=3) {
    plaque(rounded(x,y,w,h,r,n),z+d/2,z-d/2,tint,edge)
  }
  function ink(poly,z,tint) {plaque(poly,z,z,tint)}
  function circle(x,y,z,r,tint,sides=12) {
    for(let i=0;i<sides;i++) {
      const a=tau*i/sides,b=tau*(i+1)/sides
      tri([x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],tint)
    }
  }
  function band(x,y,z,ro,ri,a0,a1,tint,n=12) {
    for(let i=0;i<n;i++){
      const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n
      quad([x+ri*Math.cos(a),y+ri*Math.sin(a),z],[x+ro*Math.cos(a),y+ro*Math.sin(a),z],
        [x+ro*Math.cos(b),y+ro*Math.sin(b),z],[x+ri*Math.cos(b),y+ri*Math.sin(b),z],tint)
    }
  }
  function rod(a,b,r,tint,n=6,r2=r) {
    let vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2]
    const mag=Math.hypot(vx,vy,vz)
    if(!mag)return
    vx/=mag;vy/=mag;vz/=mag
    const ref=Math.abs(vy)>.9?[0,0,1]:[0,1,0]
    let ux=vy*ref[2]-vz*ref[1],uy=vz*ref[0]-vx*ref[2],uz=vx*ref[1]-vy*ref[0]
    const ul=Math.hypot(ux,uy,uz);ux/=ul;uy/=ul;uz/=ul
    const tx=vy*uz-vz*uy,ty=vz*ux-vx*uz,tz=vx*uy-vy*ux,start=[],end=[]
    for(let i=0;i<n;i++){
      const co=Math.cos(i*tau/n),si=Math.sin(i*tau/n),u=[ux*co+tx*si,uy*co+ty*si,uz*co+tz*si]
      start.push(a.map((v,k)=>v+u[k]*r));end.push(b.map((v,k)=>v+u[k]*r2))
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(r2)quad(start[i],start[j],end[j],end[i],tint)
      else tri(start[i],start[j],b,tint)
      if(i>0&&i<n-1){tri(start[0],start[j],start[i],tint);if(r2)tri(end[0],end[i],end[j],tint)}
    }
  }
  function floorShape(points,y,tint) {
    const x=points.reduce((s,v)=>s+v[0],0)/points.length,z=points.reduce((s,v)=>s+v[1],0)/points.length
    for(let i=0;i<points.length;i++) {
      const a=points[i],b=points[(i+1)%points.length]
      tri([x,y,z],[b[0],y,b[1]],[a[0],y,a[1]],tint)
    }
  }
  function splash(x,z,rx,rz,tint,seed,y=.004) {
    const pts=[]
    for(let i=0;i<15;i++) {
      const a=i*tau/15,k=.87+.11*Math.sin(i*2.51+seed)+.08*Math.cos(i*3.32-seed)
      pts.push([x+Math.cos(a)*rx*k,z+Math.sin(a)*rz*k])
    }
    floorShape(pts,y,tint)
  }
  function leaf(a,b,width,tint) {
    const [x,y,z]=a,[ex,ey,ez]=b
    const dx=ex-x,dz=ez-z,mag=Math.hypot(dx,dz)||1,ox=dz*width/mag,oz=-dx*width/mag
    const center=[],left=[],right=[]
    for(let j=0;j<6;j++) {
      const t=j/5,bulge=Math.sin(Math.PI*t),wide=Math.pow(Math.max(0,bulge),.68)
      const m=[x+dx*t,y+(ey-y)*t+.17*bulge,z+dz*t]
      center.push(m)
      left.push([m[0]+ox*wide,m[1]-.052*wide,m[2]+oz*wide])
      right.push([m[0]-ox*wide,m[1]-.052*wide,m[2]-oz*wide])
    }
    for(let j=0;j<5;j++){
      quad(left[j],left[j+1],center[j+1],center[j],tint)
      quad(center[j],center[j+1],right[j+1],right[j],tint)
    }
  }
  function planter(x,z,size) {
    rod([x,-.17,z],[x,.30*size,z],.24*size,p.brick,9,.36*size)
    rod([x,.26*size,z],[x,.34*size,z],.38*size,p.copper,9)
    rod([x,.17*size,z],[x,.200*size,z],.335*size,p.ivory,9)
    rod([x,.34*size,z],[x,.35*size,z],.30*size,p.dusk,9)
    for(let i=0;i<11;i++) {
      const a=i*tau/11,rad=size*(i%2?.30:.52), tip=[x+Math.cos(a)*rad,size*(i%3===0?1.03:.71),z+Math.sin(a)*rad]
      leaf([x,.33*size,z],tip,.105*size,[p.jade,p.leafLight,p.leaves][i%3])
    }
  }
  function bench(x,z) {
    for(const s of [-1,1]) {
      box(x+s*.45,.075,z,.11,.33,.43,p.steel)
      rod([x+s*.45,.10,z-.14],[x+s*.45,.69,z-.23],.035,p.steel)
    }
    for(let i=0;i<3;i++) box(x,.25,z-.14+i*.125,1.36,.07,.105,p.copper,p.brick,p.peach)
    for(let i=0;i<2;i++) lozenge(x,.49+i*.14,z-.23,1.35,.11,.075,.05,p.copper,p.brick)
  }
  function banner(x,y,z,w,h,tint) {
    lozenge(x,y,z,w,h,.08,.07,p.ink)
    lozenge(x,y,z+.045,w-.065,h-.067,.025,.049,tint)
    const ff=z+.060,rr=Math.min(w,h)*.26
    circle(x-.085*w,y+.10*h,ff,rr,p.sun,18)
    band(x+.02*w,y-.13*h,ff+.003,rr*1.25,rr*.99,0,Math.PI,p.ivory)
    band(x+.02*w,y-.13*h,ff+.004,rr*.90,rr*.65,0,Math.PI,p.coral)
    box(x-.16*w,y-.23*h,ff+.008,w*.34,.04,.008,p.ivory)
  }
  function canopy(x,y,z,w) {
    const n=9, d=.53
    for(let i=0;i<n;i++) {
      const l=x-w/2+i*w/n,r=l+w/n,c=i%2?p.ivory:p.coral
      quad([l,y-.19,z+d],[r,y-.19,z+d],[r,y,z],[l,y,z],c)
      lozenge((l+r)/2,y-.216,z+d,(r-l)*1.003,.112,.048,.038,c,c,2)
    }
  }
  function atelier(x,z,style) {
    const w=3.10, f=z+.65, h=2.25, pigment=style?p.plum:p.jade
    box(x,h/2-.30,z,w,h,1.3,style?0xcb936e:0xd0a482,p.brick,p.dusk)
    lozenge(x,1.95,z,w+.22,.17,1.44,.075,p.navy,p.steel)
    lozenge(x,2.065,z,w+.11,.08,1.37,.032,p.ivory)
    const clerestory=x+(style?.40:-.37)
    plaque([[clerestory-.52,2.10],[clerestory+.52,2.10],[clerestory+.40,2.41],[clerestory-.26,2.54]],
      z+.43,z-.43,p.steel,p.navy)
    ink([[clerestory-.37,2.18],[clerestory+.39,2.18],[clerestory+.33,2.35],[clerestory-.20,2.45]],
      z+.435,p.mint)
    box(clerestory+.01,2.30,z+.446,.027,.22,.025,p.ivory)
    for(let i=0;i<3;i++) {
      const sx=x+(i-1)*.9
      lozenge(sx,.94,f+.042,.78,1.10,.11,.065,pigment,p.navy)
      lozenge(sx,.97,f+.11,.66,.90,.045,.05,i===0?p.mint:0x82adac)
      box(sx,1.12,f+.14,.67,.035,.026,p.ivory)
      box(sx,.95,f+.14,.035,.87,.027,p.ivory)
    }
    canopy(x,1.70,f+.05,w*.99)
    banner(x+(style?1:-1)*1.29,1.28,f+.28,.56,.73,style?p.grape:p.teal)
    rod([x+.88,2.09,z],[x+.88,2.45,z],.12,p.brick,8)
    rod([x+.88,2.41,z],[x+.88,2.48,z],.15,p.ink,8)
  }
  function bollard(x,z) {
    rod([x,-.24,z],[x,.29,z],.080,p.navy,7)
    rod([x,.14,z],[x,.22,z],.087,p.ivory,7)
    rod([x,.28,z],[x,.34,z],.10,p.teal,8,.074)
  }
  function lamp(x,z) {
    rod([x,-.27,z],[x,.11,z],.15,p.steel,9,.11)
    rod([x,.09,z],[x,1.92,z],.057,p.steel,8,.043)
    rod([x,1.91,z],[x+.19,2.10,z],.047,p.steel)
    rod([x+.19,2.10,z],[x+.48,2.10,z],.047,p.steel)
    rod([x+.48,2.10,z],[x+.48,1.98,z],.045,p.copper)
    rod([x+.48,1.98,z],[x+.48,1.85,z],.07,p.teal,10,.22)
    rod([x+.48,1.85,z],[x+.48,1.81,z],.21,p.ivory,10,.14)
  }
  function wallArt(x,y,z,variant) {
    const t=[p.turquoise,p.plum,p.coral,p.steel][variant%4]
    // A screen-printed sun and wave mural painted directly on the quay wall.
    circle(x,y+.035,z,.36,t,18)
    circle(x-.15,y+.10,z+.006,.19,p.sun,14)
    band(x+.03,y-.17,z+.012,.47,.36,.02,Math.PI*.90,p.ivory)
    band(x+.10,y-.23,z+.014,.37,.29,.02,Math.PI*.91,p.jade)
    for(let i=0;i<3;i++) lozenge(x+.48+i*.102,y+.11+i*.04,z+.015,.055,.038,.008,.012,p.ivory,p.ivory,2)
  }
  const length=8
  function street(index) {
    // Front masonry extends far below all camera framings; the unbroken road
    // meets the wall at z=1.38 and both lanes have a collision-free y=0 plane.
    box(4,-7.03,.05,8,14,2.66,p.brick,p.dusk,p.concrete)
    box(4,-.038,-.625,8,.076,1.31,p.rearLane,p.rearLane,p.rearLane)
    box(4,-.038,.705,8,.076,1.35,p.frontLane,p.frontLane,p.frontLane)
    box(4,-.120,1.37,8,.19,.08,p.navy)
    box(4,-.052,1.382,8,.059,.102,p.ivory)
    box(4,-.229,1.375,8,.050,.085,p.turquoise)
    box(4,-1.15,1.36,8,.073,.10,p.dusk)
    floorShape([[0,-.032],[8,-.032],[8,.030],[0,.030]],.002,0xb5a693)
    for(const x of [0.6,2.4,4.2,6.0,7.72]) {
      floorShape([[x-.36,-.047],[x+.22,-.047],[x+.35,.054],[x-.23,.054]],.004,p.ivory)
    }
    for(const z of [-1.23,1.26]) {
      floorShape([[0,z-.015],[8,z-.015],[8,z+.015],[0,z+.015]],.003,z<0?p.rim:p.ivory)
    }
    const xx=1.28+(index%4)*1.48, zz=index%2?1.10:-1.13, paint=[p.turquoise,p.peach,p.gold,p.mint][index%4]
    splash(xx,zz,.24,.082,paint,index)
    splash(xx+.37,zz-.029,.058,.028,paint,index+4)
    splash(xx-.32,zz+.036,.072,.022,paint,index+7)
    for(let j=0;j<2;j++) {
      const sx=1.22+j*4.0
      box(sx,-.77,1.386,.075,1.07,.085,p.dusk)
      box(sx,-.74,1.439,.032,.95,.023,p.concrete)
      circle(sx,-.33,1.450,.039,p.ink,8)
    }
    wallArt(3.10+(index%3)*.28,-.69,1.394,index)
    // A faded stencil of lapping water wraps around the lower masonry.
    for(let j=0;j<5;j++){
      const sx=.30+j*.31
      band(sx,-1.245,1.394,.27,.237,.12,Math.PI*.78,index%2?p.copper:0xab806f,7)
    }
    const doorX=6.15
    lozenge(doorX,-1.40,1.389,.91,1.28,.033,.19,p.dusk,p.dusk,4)
    lozenge(doorX,-1.40,1.414,.76,1.11,.024,.15,0x8c8274)
    for(let j=0;j<3;j++)lozenge(doorX,-1.18-j*.10,1.432,.44,.032,.013,.014,p.dusk,p.dusk,2)
    for(let i=0;i<3;i++){
      const sx=6.48+i*.19
      lozenge(sx,-.64+i*.032,1.394,.14,.27,.027,.04,[p.teal,p.ivory,p.peach][(index+i)%3])
    }
    // The park's quieter public side sits wholly behind the two skating lanes.
    box(4,-.37,-2.65,8,.55,2.73,0xb7a48f,p.dusk,0xc4b49a)
    box(4,-.08,-1.35,8,.09,.14,p.rim,p.concrete,p.ivory)
    for(const bx of [.30,7.67]) bollard(bx,-1.69)
    if(index%4===0||index%4===3) {
      atelier(index%4===0?4.78:3.20,-3.58,index%2)
      planter(index%4===0?2.31:5.69,-2.24,1.08)
    } else if(index%4===1) {
      bench(3.02,-2.35);planter(5.49,-2.57,1.28);lamp(6.76,-2.92)
    } else {
      planter(1.52,-2.52,1.08);bench(5.56,-2.68);lamp(.84,-3.27)
    }
    box(4,-.33,-4.13,8,.22,.14,p.navy)
    for(const sx of [.24,2.17,4.10,6.03,7.76]) {
      rod([sx,-.25,-4.14],[sx,.31,-4.14],.038,p.steel)
    }
    rod([0,.30,-4.14],[8,.30,-4.14],.043,p.teal)
  }
  const sections=[]
  for(let i=0;i<8;i++){
    const m=bake('Quai des ateliers '+(i+1),()=>street(i))
    sections.push(m);root.add(m)
  }
  function update(distance){
    if(!Number.isFinite(distance))return
    const period=length*sections.length
    for(let i=0;i<sections.length;i++)sections[i].position.x=i*length+period*Math.round((distance-(i+.5)*length)/period)
  }

  function crate() {
    for(const s of [-1,1]) lozenge(s*.21,.036,0,.145,.072,.43,.025,p.ink)
    lozenge(0,.288,0,.60,.48,.49,.075,p.teal,p.navy,4)
    lozenge(0,.299,.255,.52,.31,.034,.050,p.jade)
    lozenge(0,.547,0,.64,.126,.53,.043,p.gold,p.copper,4)
    lozenge(0,.604,0,.53,.032,.44,.014,p.sun,p.copper,2)
    for(const s of [-1,1]){
      lozenge(s*.238,.306,.267,.061,.43,.041,.016,p.ivory,p.copper,2)
      circle(s*.238,.174,.292,.015,p.ink,7)
      circle(s*.238,.427,.292,.015,p.ink,7)
    }
    ink([[-.14,.263],[0,.394],[.14,.263],[.095,.228],[0,.310],[-.095,.228]],.277,p.ivory)
    lozenge(0,.14,.265,.31,.043,.02,.018,p.navy)
  }
  function arch() {
    const w=1.06
    for(const s of [-1,1]) {
      const x=s*.405,z=-.49
      lozenge(x,.043,z,.19,.086,.23,.045,p.navy)
      rod([x,.071,z],[x,1.22,z],.059,p.teal,8)
      rod([x,.27,z],[x,.42,z],.061,p.ivory,8)
      rod([x,.77,z],[x,1.12,z+.28],.042,p.jade,6)
    }
    // The front of the canopy is cantilevered; neither leg occupies the
    // centreline, and the entire underside begins exactly at y=1.03.
    lozenge(0,1.180,0,w,.30,1.03,.105,p.teal,p.jade,5)
    lozenge(0,1.191,.521,w-.051,.24,.042,.081,p.ink)
    lozenge(0,1.191,.548,w-.13,.178,.024,.065,p.turquoise)
    for(const x of [-.32,0,.32]) {
      ink([[x-.091,1.227],[x,1.174],[x+.091,1.227],[x+.091,1.175],[x,1.119],[x-.091,1.175]],.564,p.ivory)
    }
    for(const s of [-1,1]) rod([s*.39,1.30,-.43],[s*.39,1.30,.46],.029,p.mint,6)
  }
  function barrier() {
    for(const s of [-1,1]) {
      lozenge(s*.23,.056,0,.19,.112,.70,.042,p.navy)
      rod([s*.27,.091,0],[s*.27,1.99,0],.050,p.steel,6)
    }
    lozenge(0,1.071,0,.79,1.91,.437,.11,p.red,p.navy,4)
    lozenge(0,1.104,.225,.702,1.73,.058,.077,p.coral,p.brick)
    lozenge(0,1.142,.263,.54,1.19,.055,.173,p.ink,p.copper,5)
    // Alternating fields remain recognisable at thumbnail size.
    for(const y of [.85,1.15,1.45]) {
      ink([[-.209,y+.015],[.133,y+.179],[.213,y+.136],[-.13,y-.031]],.297,p.sun)
    }
    for(const s of [-1,1]) {
      circle(s*.21,1.82,.262,.057,p.ivory,12)
      circle(s*.21,.321,.262,.046,p.ivory,10)
    }
    lozenge(0,2.036,0,.80,.128,.47,.05,p.gold,p.copper)
  }
  function rail() {
    for(const x of [.32,1.64,2.93]){
      lozenge(x,.039,0,.30,.078,.42,.036,p.navy)
      rod([x,.066,0],[x,.503,0],.049,p.teal,8)
      rod([x,.132,0],[x+.15,.479,0],.028,p.steel,6)
    }
    rod([0,.516,0],[3.25,.516,0],.064,p.turquoise,12)
    rod([.015,.553,.019],[3.235,.553,.019],.014,p.ivory,6)
    for(const x of [.027,3.16])rod([x,.516,0],[x+.06,.516,0],.064,p.gold,12)
  }
  function shield() {
    const outline=[[-.24,.17],[-.12,.23],[0,.205],[.12,.23],[.24,.17],[.214,-.018],[.13,-.15],[0,-.247],[-.13,-.15],[-.214,-.018]]
    plaque(outline,.072,-.072,p.navy,p.teal)
    const rim=outline.map(([x,y])=>[x*.88,y*.87+.003]);ink(rim,.074,p.sun)
    const core=outline.map(([x,y])=>[x*.71,y*.71+.002]);ink(core,.077,p.turquoise)
    for(let i=0;i<4;i++){
      const a=.35+i*tau/4
      const spin=[[.03,-.025],[.102,.012],[.109,.065],[.048,.058]].map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),.018+x*Math.sin(a)+y*Math.cos(a)])
      ink(spin,.084,p.ivory)
    }
    circle(0,.018,.087,.032,p.navy,9)
  }
  function charge() {
    lozenge(0,-.022,0,.308,.418,.238,.069,p.plum,p.grape,5)
    lozenge(0,-.191,0,.292,.056,.24,.020,p.navy)
    rod([0,.142,0],[0,.194,0],.144,p.gold,10,.116)
    rod([0,.194,0],[0,.228,0],.088,p.navy,10,.059)
    lozenge(.013,.246,0,.103,.063,.081,.022,p.coral)
    lozenge(0,-.011,.125,.245,.221,.020,.061,p.ivory)
    ink([[.045,.085],[-.064,.002],[-.010,.002],[-.047,-.080],[.077,.022],[.022,.020]],.140,p.red)
    for(let i=0;i<3;i++)circle(.097+i*.045,.235+i*.020,.060,.018-i*.003,p.turquoise,8)
  }
  function mural() {
    for(const s of [-1,1]){
      box(s*1.51,.44,-.08,.13,.88,.21,p.steel)
      lozenge(s*1.51,.060,-.08,.34,.12,.42,.041,p.navy)
    }
    lozenge(0,1.52,0,3.77,1.76,.22,.14,p.ink,p.navy,5)
    lozenge(0,1.53,.115,3.66,1.66,.042,.10,p.teal)
    lozenge(0,1.53,.141,3.48,1.40,.021,.044,p.ivory)
    for(const s of [-1,1]) for(const t of [-1,1])circle(s*1.775,1.53+t*.73,.145,.026,p.sun,9)
    for(const x of [-1.34,1.34]) {
      rod([x,2.365,0],[x,2.48,.18],.026,p.ink,6)
      lozenge(x,2.447,.224,.30,.09,.15,.037,p.copper,p.navy)
    }
  }
  const builders={crate,arch,barrier,rail,shield,charge,mural}
  const prototypes=new Map()
  function model(type) {
    const draw=builders[type]
    if(typeof draw!=='function')throw new RangeError('Objet de promenade inconnu : '+type)
    if(!prototypes.has(type))prototypes.set(type,bake(type,draw))
    return prototypes.get(type).clone()
  }
  function makeMural() {
    const board=model('mural')
    board.userData.surface={x:0,y:1.53,z:.153,width:3.40,height:1.32}
    return board
  }
  update(0)
  return {root,update,makeObstacle:model,makePickup:model,makeRail:()=>model('rail'),makeMural}
}
