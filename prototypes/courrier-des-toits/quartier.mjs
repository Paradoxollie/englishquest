// A hand-built harbour in miniature. All architecture is drawn in local metres.
// A sector shares one geometry and material, including its windows and ironwork.
export function createQuarter(THREE) {
  const root = new THREE.Group()
  root.name = 'Les toits du port'
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })
  const sectors = []
  const palette = new Map()
  const tau = Math.PI * 2
  const period = 144
  const sectionWidth = 18
  const sectorCount = period / sectionWidth
  let active

  function pigment(key) {
    if (!palette.has(key)) {
      const color = new THREE.Color(key)
      palette.set(key, [color.r, color.g, color.b])
    }
    return palette.get(key)
  }

  function face(a, b, c, color) {
    active.xyz.push(...a, ...b, ...c)
    const rgb = pigment(color)
    active.colors.push(...rgb, ...rgb, ...rgb)
  }

  function panel(a, b, c, d, color) {
    face(a, b, d, color)
    face(b, c, d, color)
  }

  function block(x,y,z,w,h,d,color) {
    const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2, f=z+d/2, k=z-d/2
    panel([l,b,f],[r,b,f],[r,t,f],[l,t,f],color)
    panel([r,b,f],[r,b,k],[r,t,k],[r,t,f],color)
    panel([r,b,k],[l,b,k],[l,t,k],[r,t,k],color)
    panel([l,b,k],[l,b,f],[l,t,f],[l,t,k],color)
    panel([l,t,f],[r,t,f],[r,t,k],[l,t,k],color)
    panel([l,b,k],[r,b,k],[r,b,f],[l,b,f],color)
  }

  function rod(a,b,radius,color,sides=4,endRadius=radius) {
    let dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2]
    const length=Math.hypot(dx,dy,dz)
    if (!length) return
    dx/=length; dy/=length; dz/=length
    // Perpendicular frame with consistent winding for vertical and horizontal shafts.
    const helper=Math.abs(dy)>.9 ? [0,0,1] : [0,1,0]
    let ux=dy*helper[2]-dz*helper[1], uy=dz*helper[0]-dx*helper[2], uz=dx*helper[1]-dy*helper[0]
    const ul=Math.hypot(ux,uy,uz)
    ux/=ul; uy/=ul; uz/=ul
    const vx=dy*uz-dz*uy, vy=dz*ux-dx*uz, vz=dx*uy-dy*ux
    const start=[], end=[]
    for (let i=0;i<sides;i++) {
      const co=Math.cos(i*tau/sides), si=Math.sin(i*tau/sides)
      const v=[ux*co+vx*si,uy*co+vy*si,uz*co+vz*si]
      start.push(a.map((n,k)=>n+radius*v[k]))
      end.push(b.map((n,k)=>n+endRadius*v[k]))
    }
    for (let i=0;i<sides;i++) {
      const j=(i+1)%sides
      if (endRadius) panel(start[i],start[j],end[j],end[i],color)
      else face(start[i],start[j],b,color)
      if(i>0 && i<sides-1) {
        face(start[0],start[j],start[i],color)
        if (endRadius) face(end[0],end[i],end[j],color)
      }
    }
  }

  function shaft(x,z,y0,y1,r0,r1,color,sides=8) {
    rod([x,y0,z],[x,y1,z],r0,color,sides,r1)
  }

  // Extrude a convex front profile towards the back of a building.
  function section(profile,front,back,color,edges=color) {
    const a=profile.map(([x,y])=>[x,y,front])
    const b=profile.map(([x,y])=>[x,y,back])
    for (let i=1;i<a.length-1;i++) { face(a[0],a[i],a[i+1],color); face(b[0],b[i+1],b[i],color) }
    for (let i=0;i<a.length;i++) {
      const j=(i+1)%a.length
      panel(a[i],b[i],b[j],a[j],edges)
    }
  }

  const cream=0xf0d6a4, lightStone=0xe0be8f, darkStone=0x967565
  const ink=0x293e52, iron=0x405965, copper=0xce8051, glint=0xf0c88b
  const slate=0x526b82, darkRoof=0x354d67, lightRoof=0x71899a
  const glass=0x56848c, paleGlass=0x89bbbc
  const homes=[
    {wall:0xdca77b,trim:0xf2cf99,roof:0x54718a,shade:0x375467,shutter:0x507d7d},
    {wall:0xcf9074,trim:0xedd09c,roof:0x49647b,shade:0x394f68,shutter:0x785652},
    {wall:0xe0bc8e,trim:0xf0d9ac,roof:0xa66653,shade:0x81554f,shutter:0x447678},
    {wall:0xc18a78,trim:0xe6ba91,roof:0x587580,shade:0x3c5669,shutter:0x6b8890},
    {wall:0xd2ab86,trim:0xefd2a0,roof:0x687791,shade:0x495d75,shutter:0x51716e}
  ]

  function awning(x,y,z,w,color) {
    const stripe=w/7
    for(let i=0;i<7;i++) {
      const l=x-w/2+i*stripe, r=l+stripe, cloth=i%2?0xe6c59c:color
      panel([l,y-.25,z+.55],[r,y-.25,z+.55],[r,y,z],[l,y,z],cloth)
      section([[l,y-.29],[l+stripe*.21,y-.35],[r-stripe*.21,y-.35],[r,y-.29],[r,y-.23],[l,y-.23]],
        z+.565,z+.535,cloth)
    }
    for(const side of [-1,1]) {
      const xx=x+side*(w*.5-.04)
      rod([xx,y-.61,z],[xx,y-.25,z+.55],.023,iron)
    }
  }

  function plinth(x,y,z,w,trim) {
    block(x,y,z,w,.15,.17,trim)
    block(x,y-.105,z-.005,w,.075,.19,darkStone)
  }

  function masonry(x,y,z,w,seed,trim) {
    // Short runs of old brick show through the render at different heights.
    for(let i=0;i<4;i++) {
      const xx=x+((i*3+seed)%7-3)*w*.11, yy=y-((i*5+seed)%4)*.32
      block(xx,yy,z,.20,.055,.018,trim)
      if(i%2===0) block(xx+.16,yy+.067,z,.13,.050,.018,trim)
    }
  }

  function tree(x,y,z,size) {
    const foliage=[0x5d867b,0x689687,0x82a68e,0x88a88e]
    rod([x,y,z],[x-.04*size,y+1.70*size,z],.095*size,0x837262,6,.064*size)
    rod([x,y+.75*size,z],[x-.49*size,y+1.39*size,z],.055*size,0x837262,5)
    rod([x,y+1.11*size,z],[x+.42*size,y+1.62*size,z],.045*size,0x837262,5)
    function crown(cx,cy,cz,rx,ry,rz,offset) {
      const rings=[[-.78,.52],[-.31,.92],[.34,1],[.78,.64]]
      const loops=rings.map(([h,r],j)=>Array.from({length:8},(_,i)=>{
        const a=(i+(j%2)*.19)*tau/8+offset
        return [cx+Math.cos(a)*rx*r,cy+h*ry,cz+Math.sin(a)*rz*r]
      }))
      for(let i=0;i<8;i++) {
        const k=(i+1)%8
        face([cx,cy-ry,cz],loops[0][i],loops[0][k],foliage[0])
        for(let j=0;j<3;j++) panel(loops[j][i],loops[j+1][i],loops[j+1][k],loops[j][k],foliage[j])
        face(loops[3][k],loops[3][i],[cx+.06*rx,cy+ry,cz],foliage[3])
      }
    }
    crown(x-.36*size,y+1.55*size,z,.55*size,.65*size,.48*size,0)
    crown(x+.25*size,y+1.90*size,z-.06,.64*size,.81*size,.56*size,.24)
  }

  function chimney(x,y,z,h=0.8,color=0xb4755e) {
    block(x,y+h*.45,z,.28,h,.29,color)
    block(x,y+h-.04,z,.36,.13,.35,darkStone)
    block(x,y+h+.035,z,.32,.05,.32,lightStone)
    shaft(x-.071,z,y+h+.05,y+h+.22,.066,.075,0xa3614c,7)
    shaft(x-.071,z,y+h+.20,y+h+.23,.08,.08,0x784e45,7)
  }

  function windowPane(x,y,z,w,h,trim,shutter,arch=false) {
    const top=y+h/2, b=y-h/2, edge=w*.075
    block(x,y,z,w+.12,h+.12,.115,trim)
    block(x,y,z+.079,w,h,.042,ink)
    const col=(Math.floor(x*9)%3===0) ? 0x87acaf : glass
    block(x,y+.015,z+.106,w-edge*2,h-edge*2,.024,col)
    block(x,y,z+.126,edge*.7,h-.03,.025,trim)
    block(x,y+h*.10,z+.13,w-.02,.04,.03,trim)
    block(x,b-.055,z+.055,w+.24,.08,.22,trim)
    if (shutter) {
      for (const side of [-1,1]) {
        const sx=x+side*(w/2+w*.19+.08)
        block(sx,y,z+.010,w*.33,h-.015,.065,shutter)
        for(let j=1;j<4;j++) {
          block(sx,b+h*j*.22,z+.05,w*.25,.027,.017,ink)
        }
      }
    }
    if (arch) {
      const r=w*.55, spring=top-.03
      for (let i=0;i<7;i++) {
        const a=i*Math.PI/7, d=(i+1)*Math.PI/7
        panel([x+r*Math.cos(a),spring+r*Math.sin(a),z+.09],[x+(r+.10)*Math.cos(a),spring+(r+.10)*Math.sin(a),z+.09],
          [x+(r+.10)*Math.cos(d),spring+(r+.10)*Math.sin(d),z+.09],[x+r*Math.cos(d),spring+r*Math.sin(d),z+.09],trim)
        face([x,spring,z+.02],[x+r*Math.cos(a),spring+r*Math.sin(a),z+.02],[x+r*Math.cos(d),spring+r*Math.sin(d),z+.02],col)
      }
    }
  }

  function hippedRoof(x,y,z,w,d,h,roof,seam,hip=.66) {
    const l=x-w/2, r=x+w/2, f=z+d/2, k=z-d/2, ridge=w*hip/2
    panel([l,y,f],[r,y,f],[x+ridge,y+h,z],[x-ridge,y+h,z],roof)
    panel([r,y,k],[l,y,k],[x-ridge,y+h,z],[x+ridge,y+h,z],roof)
    face([l,y,k],[l,y,f],[x-ridge,y+h,z],seam)
    face([r,y,f],[r,y,k],[x+ridge,y+h,z],seam)
    rod([x-ridge,y+h,z],[x+ridge,y+h,z],.046,seam,5)
    rod([l,y,f],[x-ridge,y+h,z],.035,seam)
    rod([r,y,f],[x+ridge,y+h,z],.035,seam)
    for(let row=1;row<4;row++) {
      const v=row/4
      const xl=l+(x-ridge-l)*v, xr=r+(x+ridge-r)*v
      const yy=y+v*h+.004, zz=f+(z-f)*v+.009
      panel([xl,yy,zz],[xr,yy,zz],[xr-.008,yy+.013,zz-.015],[xl+.008,yy+.013,zz-.015],seam)
    }
  }

  function dormer(x,y,z,w=.72) {
    block(x,y+.30,z,w,.60,.42,lightStone)
    section([[x-w*.61,y+.58],[x+w*.61,y+.58],[x,y+.98]],z+.26,z-.34,cream,slate)
    rod([x-w*.61,y+.58,z+.265],[x,y+.98,z+.265],.048,darkRoof)
    rod([x,y+.98,z+.265],[x+w*.61,y+.58,z+.265],.048,darkRoof)
    windowPane(x,y+.31,z+.23,w*.52,.35,cream,0)
  }

  function house(x,z,w,h,p,variant=0) {
    const d=2.55+(variant%3)*.33, base=-4.65, y=base+h, f=z+d/2
    block(x,base+h/2,z,w,h,d,p.wall)
    for (const side of [-1,1]) {
      for(let row=0;row<4;row++) {
        const yy=y-.37-row*.52
        block(x+side*(w/2-.14),yy,f+.035,row%2?.25:.38,.21,.13,p.trim)
      }
    }
    block(x,y-.97,f+.01,w,.08,.15,p.trim)
    block(x,y-.19,f+.017,w,.16,.064,0xa08069)
    block(x,y-.07,z,w+.21,.15,d+.19,p.trim)
    block(x,y+.035,z,w+.35,.10,d+.30,p.shade)
    const cols=w>3.95?3:2
    for(let i=0;i<cols;i++) {
      const dx=(i-(cols-1)/2)*(w/(cols+.40))
      windowPane(x+dx,y-.59,f+.045,Math.min(.46,w*.14),.57,p.trim,p.shutter)
      windowPane(x+dx,y-1.64,f+.02,.48,.61,p.trim,0)
    }
    plinth(x,y-2.15,f+.036,w+.07,p.trim)
    const shop=w*.53, offset=variant%2?w*.12:-w*.12
    block(x+offset,y-2.84,f+.04,shop,1.22,.13,p.shutter)
    block(x+offset,y-2.81,f+.13,shop-.17,.97,.044,glass)
    for(let j=-1;j<2;j++) block(x+offset+j*(shop*.27),y-2.82,f+.163,.048,.99,.032,p.trim)
    block(x+offset,y-3.06,f+.16,shop-.09,.055,.027,p.trim)
    awning(x+offset,y-2.17,f+.13,shop+.32,variant%2?0x5a8a87:0xb56d57)
    masonry(x,y-2.35,f+.046,w,variant,p.trim)
    // The east return is visible ahead of the runner.
    for(const s of [-1,1]) {
      const sx=x+s*(w/2+.015)
      block(sx,y-.67,z+.12,.06,.61,.40,darkStone)
      block(sx+s*.035,y-.65,z+.12,.036,.49,.29,glass)
      block(sx+s*.044,y-.66,z+.12,.042,.043,.32,p.trim)
    }
    hippedRoof(x,y+.07,z,w+.35,d+.32,.91+(variant%4)*.16,p.roof,p.shade,variant%3===0?.42:.73)
    if(variant%4!==1) dormer(x-.12,y+.24,z+d*.29,.62)
    chimney(x+w*(variant%2===0?.28:-.30),y+.62,z-.32,.66+(variant%3)*.10)
    if(variant%3===1) {
      rod([x+w*.34,y+.77,z-.09],[x+w*.34,y+1.74,z-.09],.025,iron)
      rod([x+w*.34-.26,y+1.68,z-.09],[x+w*.34+.26,y+1.68,z-.09],.018,iron)
    }
  }

  function disc(x,y,z,r,color,sides) {
    for(let i=0;i<sides;i++) {
      const a=i*tau/sides, b=(i+1)*tau/sides
      face([x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],color)
    }
  }

  function clock(x,y,z,r) {
    disc(x,y,z,r,ink,32)
    disc(x,y,z+.011,r*.935,copper,32)
    disc(x,y,z+.02,r*.857,cream,32)
    for(let i=0;i<12;i++) {
      const a=i*tau/12
      const dx=Math.sin(a), dy=Math.cos(a), bold=i%3===0
      rod([x+r*(bold?.62:.69)*dx,y+r*(bold?.62:.69)*dy,z+.038],
        [x+r*.79*dx,y+r*.79*dy,z+.038],r*(bold?.037:.024),ink)
    }
    rod([x+r*.085,y-r*.045,z+.064],[x-r*.40,y+r*.26,z+.064],r*.055,ink,5)
    rod([x-r*.08,y-r*.055,z+.078],[x+r*.50,y+r*.38,z+.078],r*.035,ink,5)
    disc(x,y,z+.105,r*.083,0xb76a44,10)
  }

  function lantern(x,y,z,scale) {
    shaft(x,z,y,y+.10*scale,.35*scale,.35*scale,copper)
    shaft(x,z,y+.10*scale,y+.70*scale,.25*scale,.26*scale,0x8bb6b4)
    for(let i=0;i<6;i++) {
      const a=i*tau/6
      rod([x+.27*scale*Math.cos(a),y+.10*scale,z+.27*scale*Math.sin(a)],
        [x+.27*scale*Math.cos(a),y+.70*scale,z+.27*scale*Math.sin(a)],.027*scale,iron)
    }
    shaft(x,z,y+.70*scale,y+.84*scale,.36*scale,.26*scale,iron)
    shaft(x,z,y+.84*scale,y+1.14*scale,.26*scale,.015*scale,copper)
    shaft(x,z,y+1.1*scale,y+1.37*scale,.045*scale,.006*scale,glint,6)
  }

  function tower(x,z) {
    const w=2.70, d=2.10, f=z+d/2
    block(x,-.20,z,w,7.05,d,0xb68a77)
    for(const s of [-1,1]) {
      block(x+s*(w/2-.11),-.15,f+.005,.23,7.0,.22,lightStone)
      for(let j=0;j<10;j++) {
        block(x+s*(w/2-.12),-2.85+j*.61,f+.098,.34,.19,.105,cream)
      }
    }
    for(const yy of [1.15,-.56,-2.03]) {
      windowPane(x,yy,f+.06,.52,.79,lightStone,0,true)
      for(const s of [-1,1]) {
        block(x+s*.69,yy-.07,f+.032,.13,.68,.08,0xaa806c)
        block(x+s*.69,yy+.30,f+.075,.23,.092,.13,lightStone)
      }
      plinth(x,yy-.65,f+.022,w+.08,lightStone)
    }
    block(x,2.18,z,w+.32,.18,d+.34,darkStone)
    block(x,2.34,z,w+.20,.18,d+.25,cream)
    block(x,3.65,z,w,2.53,d,0xc67352)
    for(const s of [-1,1]) block(x+s*(w/2-.13),3.57,f+.095,.25,2.52,.19,cream)
    clock(x,3.76,f+.14,1.02)
    for(let i=-3;i<=3;i++) block(x+i*.38,4.84,f+.10,.13,.14,.20,cream)
    block(x,4.98,z,w+.38,.17,d+.34,darkRoof)
    block(x,5.12,z,w+.48,.14,d+.43,cream)
    const cap=[ [x-w*.51,5.18],[x+w*.51,5.18],[x+w*.29,5.65],[x-w*.29,5.65] ]
    section(cap,f+.14,z-d/2-.14,0x426d78,0x497780)
    block(x,5.83,z,1.22,.49,1.10,0xab785e)
    for(const s of [-1,1]) {
      windowPane(x+s*.29,5.79,z+.575,.22,.35,cream,0,true)
    }
    shaft(x,z,6.05,6.20,1.04,.96,0x477c82,8)
    shaft(x,z,6.20,6.70,.96,.70,0x4e8787)
    shaft(x,z,6.70,7.19,.70,.24,0x669796)
    shaft(x,z,7.19,7.28,.24,.22,copper)
    lantern(x,7.24,z,.66)
    for(const s of [-1,1]) {
      shaft(x+s*1.34,z+.89,5.18,5.42,.12,.14,cream)
      shaft(x+s*1.34,z+.89,5.42,5.70,.14,0,copper)
    }
  }

  function greenhouse(x,z) {
    const w=8.5, d=3.60, f=z+d/2, k=z-d/2, y=.24, rise=1.80, spans=9
    block(x,-1.5,z,w+.24,3.32,d+.22,0xbf947a)
    block(x,-.03,z,w+.35,.17,d+.34,cream)
    plinth(x,-1.29,f+.035,w+.25,lightStone)
    for(let i=-3;i<=3;i++) {
      const xx=x+i*w/8
      block(xx,-1.75,f+.01,.14,3.01,.18,lightStone)
      block(xx,-.49,f+.075,.25,.12,.16,cream)
      if (i<3) {
        windowPane(xx+w/16,-.67,f+.014,.42,.42,lightStone,0,true)
        const cellarX=xx+w/16
        block(cellarX,-2.0,f+.025,.63,.89,.12,0xa27f68)
        block(cellarX,-1.97,f+.095,.48,.65,.05,0x75928b)
        for(const side of [-1,1]) block(cellarX+side*.12,-1.97,f+.13,.031,.64,.04,iron)
      }
    }
    const glassColors=[0x83b4ae,0x71a7a6,0x97c2b7,0x73a6a8]
    for(let i=0;i<spans;i++) {
      const l=x-w/2+i*w/spans, r=l+w/spans
      block((l+r)/2,y+.44,f,w/spans-.03,.89,.09,glassColors[i%4])
      panel([l+.10,y+.08,f+.053],[l+.23,y+.08,f+.053],[r-.18,y+.78,f+.053],[r-.31,y+.78,f+.053],0xb8d6c4)
      block(l,y+.42,f+.045,.087,.97,.14,iron)
      for(let j=0;j<8;j++) {
        const a=j*Math.PI/8, b=(j+1)*Math.PI/8
        const ay=y+.88+rise*Math.sin(a), by=y+.88+rise*Math.sin(b)
        const az=z+d/2*Math.cos(a), bz=z+d/2*Math.cos(b)
        panel([l,ay,az],[r,ay,az],[r,by,bz],[l,by,bz],glassColors[(i+Math.floor(j*.6))%4])
        if((i+j)%3===0 && j<3) {
          const p=[l+.12,ay+.010,az+.010], q=[l+.26,ay+.010,az+.010]
          const u=[l+.56,by+.010,bz+.010], v=[l+.42,by+.010,bz+.010]
          panel(p,q,u,v,0xa1c6bc)
        }
        rod([l,ay+.014,az],[l,by+.014,bz],.046,iron,4)
        if(i===spans-1) rod([r,ay+.014,az],[r,by+.014,bz],.045,iron)
        if(i===0||i===spans-1) {
          const end=i===0 ? l:r
          face([end,y+.87,z],[end,ay,az],[end,by,bz],paleGlass)
        }
      }
    }
    block(x,y+.42,f+.085,w,.052,.075,iron)
    block(x,y+.90,f,w+.26,.12,.23,cream)
    for (const a of [Math.PI/8,Math.PI/4,Math.PI*.50,Math.PI*.75]) {
      const yy=y+.9+rise*Math.sin(a), zz=z+d/2*Math.cos(a)
      rod([x-w/2,yy,zz],[x+w/2,yy,zz],a===Math.PI*.5?.065:.034,iron)
    }
    for(let i=0;i<12;i++) {
      const xx=x-w*.47+i*w*.94/11
      shaft(xx,z,y+.90+rise,y+1.16+rise,.035,.01,copper,4)
    }
    // A copper entrance pavilion breaks the long repeating glass frontage.
    const doorX=x-.92
    block(doorX,.15,f+.34,1.45,2.0,.82,0x4f8383)
    windowPane(doorX,.38,f+.79,.78,1.22,cream,0,true)
    shaft(doorX,f+.30,1.12,1.28,1.06,.92,0x4f777c,6)
    shaft(doorX,f+.30,1.28,1.86,.92,.49,0x739a91,6)
    shaft(doorX,f+.30,1.86,2.16,.49,.10,0x588780,6)
    shaft(doorX,f+.30,2.13,2.53,.055,0,copper,6)
    // The central glazed rotunda rises above the barrel-vaulted side aisles.
    const cx=doorX, cz=z-.07, base=2.54
    shaft(cx,cz,base,base+.16,1.26,1.21,iron,12)
    shaft(cx,cz,base+.16,base+.88,1.13,1.14,0x8ebbb0,12)
    for(let i=0;i<12;i++) {
      const a=i*tau/12, dx=Math.cos(a)*1.14, dz=Math.sin(a)*1.14
      rod([cx+dx,base+.12,cz+dz],[cx+dx,base+.88,cz+dz],.038,iron)
    }
    shaft(cx,cz,base+.84,base+.95,1.23,1.21,cream,12)
    shaft(cx,cz,base+.95,base+1.23,1.27,1.10,0x588785,12)
    shaft(cx,cz,base+1.23,base+1.53,1.10,.72,0x79a099,12)
    shaft(cx,cz,base+1.53,base+1.78,.72,.26,0x639393,12)
    shaft(cx,cz,base+1.78,base+1.84,.27,.22,copper,8)
    lantern(cx,base+1.82,cz,.45)
    for(const dx of [-1,1]) {
      block(x+dx*w*.5,y+.46,f,.17,.98,.18,cream)
      block(x+dx*w*.5,y+.26,k,.17,.78,.18,cream)
    }
  }

  function arch(x,z,w,height,color,trim) {
    const y=-3.6, spring=-1.52, top=y+height
    const r=w*.38, segments=9, f=z+.42, k=z-.42
    for(const s of [-1,1]) {
      const edge=x+s*(r+(w/2-r)*.5)
      block(edge,(y+spring)/2,z,w/2-r,spring-y,.84,color)
      block(edge,spring-.08,z,w/2-r+.13,.19,1.03,trim)
      section(s<0 ? [[x-w/2,spring],[x-r,spring],[x-r,top],[x-w/2,top]] :
        [[x+r,spring],[x+w/2,spring],[x+w/2,top],[x+r,top]],f,k,color)
    }
    for(let i=0;i<segments;i++) {
      const a=i*Math.PI/segments, b=(i+1)*Math.PI/segments
      const ax=x+r*Math.cos(a), ay=spring+r*Math.sin(a), bx=x+r*Math.cos(b), by=spring+r*Math.sin(b)
      section([[bx,by],[ax,ay],[ax,top],[bx,top]],f,k,color)
      panel([ax,ay,f+.014],[x+(r+.15)*Math.cos(a),spring+(r+.15)*Math.sin(a),f+.014],
        [x+(r+.15)*Math.cos(b),spring+(r+.15)*Math.sin(b),f+.014],[bx,by,f+.014],i%2===0?trim:lightStone)
    }
    block(x,top+.08,z,w,.16,1.1,trim)
    block(x,top+.23,z,w,.13,.90,0x78817d)
    for(const s of [-.46,-.15,.15,.46]) {
      rod([x+w*s,top+.29,z+.30],[x+w*s,top+.64,z+.30],.029,iron)
    }
    rod([x-w/2,top+.62,z+.30],[x+w/2,top+.62,z+.30],.036,iron)
  }

  function warehouse(x,z,w,y,style=0) {
    const d=3.15, f=z+d/2, h=1.02, roofColor=style?0x577b81:0x60768b
    block(x,(y-4.55)/2,z,w,y+4.55,d,style?0xb88670:0xb97e68)
    section([[x-w*.5,y],[x+w*.5,y],[x,y+h]],f,z-d/2,style?0xb88670:0xc79777,roofColor)
    for (const s of [-1,1]) {
      rod([x+s*w*.52,y-.04,f+.08],[x,y+h+.045,f+.08],.072,cream,5)
      rod([x+s*w*.52,y-.04,z-d/2-.08],[x,y+h+.045,z-d/2-.08],.065,iron)
    }
    windowPane(x,y-.05,f+.07,.78,.57,cream,0,true)
    for(const s of [-1,1]) windowPane(x+s*w*.32,y-.77,f+.07,.45,.63,lightStone,0,true)
    for(const s of [-1,1]) {
      block(x+s*(w/2-.12),y-.77,f+.055,.22,1.37,.16,lightStone)
    }
    block(x,y-1.22,f+.04,w+.1,.12,.20,lightStone)
    const door=w*.40, doorY=y-2.23
    block(x,doorY,f+.04,door+.19,1.84,.16,lightStone)
    block(x,doorY,f+.143,door,1.71,.09,style?0x597c79:0x6c777f)
    for(const s of [-1,1]) {
      const xx=x+s*door*.25, ff=f+.207
      block(xx,doorY+.40,ff,door*.39,.31,.034,ink)
      block(xx,doorY+.40,ff+.02,.05,.29,.022,lightStone)
      rod([xx-door*.195,doorY-.68,ff],[xx+door*.195,doorY+.13,ff],.035,lightStone)
      rod([xx+door*.195,doorY-.68,ff],[xx-door*.195,doorY+.13,ff],.035,lightStone)
      windowPane(x+s*w*.34,y-2.12,f+.06,.39,.60,lightStone,0)
    }
    block(x,doorY,f+.20,.058,1.69,.04,iron)
    masonry(x,y-.52,f+.027,w,style+Math.round(Math.abs(x)),lightStone)
    const beamX=x+w*.27
    rod([beamX,y-.15,f],[beamX,y-.15,f+.64],.051,iron)
    rod([beamX,y-.48,f],[beamX,y-.15,f+.53],.038,iron)
    rod([beamX,y-.16,f+.57],[beamX,y-.77,f+.57],.014,iron)
    chimney(x+w*.26,y+.34,z-.64,.84)
  }

  function crane(x,z,y,scale=1) {
    const p=(a,b,c=0)=>[x+a*scale,y+b*scale,z+c*scale]
    const foot=p(0,0), head=p(0,3.12)
    for(const s of [-1,1]) {
      rod(p(s*.42,0,s*.24),p(s*.15,3.04,s*.12),.084*scale,iron)
      rod(p(-s*.40,.04,s*.24),p(s*.22,2.14,s*.14),.043*scale,iron)
    }
    rod(p(-.67,2.76),p(2.62,3.72),.12*scale,0xb17c59)
    rod(head,p(2.62,3.72),.041*scale,iron)
    rod(p(0,1.27),p(1.68,3.47),.055*scale,iron)
    rod(p(2.60,3.70),p(2.60,1.41),.022*scale,iron)
    block(...p(2.60,1.28),.48*scale,.25*scale,.36*scale,0xbc966d)
    block(...p(-.48,2.66),.40*scale,.39*scale,.40*scale,0xaa7960)
    rod(foot,head,.062*scale,iron)
  }

  function radio(x,z) {
    warehouse(x,z,4.8,.61,1)
    const base=1.11, h=4.31
    for(const s of [-1,1]) {
      rod([x+s*.51,base,z],[x+s*.065,base+h,z],.055,iron,5)
      for(let i=0;i<4;i++) {
        const t=i/4, u=(i+1)/4
        rod([x+s*(.50-.435*t),base+h*t,z],[x-s*(.50-.435*u),base+h*u,z],.027,i%2?copper:iron)
      }
      rod([x+s*.48,base,z],[x+s*1.64,base-.57,z-.42],.025,iron)
    }
    for (let i=0;i<3;i++) {
      const y=base+2.75+i*.54
      rod([x-.61+i*.12,y,z],[x+.61-i*.12,y,z],.041,iron)
    }
    shaft(x,z,base+h,base+h+.37,.065,.051,copper)
    shaft(x,z,base+h+.36,base+h+.63,.055,.004,glint)
  }

  function waterTower(x,z) {
    for (const s of [-1,1]) {
      rod([x+s*.78,-2.4,z+.36],[x+s*.50,1.19,z+.36],.10,iron)
      rod([x+s*.75,-1.87,z+.38],[x-s*.50,1.12,z+.38],.065,iron)
    }
    shaft(x,z,1.04,1.27,.72,.81,iron,12)
    shaft(x,z,1.27,2.48,.80,.80,0xa47859,12)
    for(const y of [1.40,2.30,2.48]) shaft(x,z,y,y+.095,.835,.835,iron,12)
    shaft(x,z,2.55,3.06,.95,.15,0x65858a,12)
    shaft(x,z,3.06,3.31,.055,.005,copper)
  }

  function boat(x,z,size,variant) {
    const yy=-1.68, hull=variant?0x716f75:0x697b82
    section([[x-size*1.27,yy+.39],[x-size*.99,yy],[x+size*.87,yy],[x+size*1.32,yy+.45]],z+.27*size,z-.27*size,hull)
    block(x,yy+.40*size,z,1.8*size,.095,.56*size,0xd7b79b)
    const a=[x-size*.04,yy+.39*size,z], b=[a[0],yy+2.73*size,z]
    rod(a,b,.039*size,0x8d7263)
    if(variant) {
      face([a[0]+.10,yy+.62*size,z],[x+size*.97,yy+.64*size,z],[a[0]+.09,yy+2.56*size,z],0xe4c6a6)
      face([x-size*.83,yy+.70*size,z],[a[0]-.12,yy+.67*size,z],[a[0]-.12,yy+2.26*size,z],0xc5927e)
    } else {
      block(x-.45*size,yy+.66*size,z,.68*size,.40*size,.46*size,0xd3b69b)
      rod(b,[x-1.10*size,yy+.49*size,z],.016,0x919097)
      rod(b,[x+1.11*size,yy+.48*size,z],.016,0x919097)
    }
  }

  function farTown(x,index) {
    const bodyColors=[0xa4aaad,0x9a9da6,0xaab2ae,0xa0acac,0xb3afa6]
    const roofs=[0x8496a4,0x858b9c,0x86999e,0x9395a1,0x8392a4]
    const w=3.8+((index*17)%8)*.31, z=-23-((index*7)%5)*.68
    const h=.62+((index*11)%9)*.19
    block(x,(h-3.1)/2,z,w,h+3.1,2.6,bodyColors[index%5])
    hippedRoof(x,h,z,w+.13,2.68,.70+(index%3)*.24,roofs[index%5],roofs[(index+1)%5],.55)
    if(index%3!==0) {
      block(x-w*.22,h+.73,z,.29,.95,.33,bodyColors[(index+2)%5])
      block(x-w*.22,h+1.20,z,.35,.09,.36,roofs[index%5])
    }
    for(let i=0;i<3;i++) block(x+(i-1)*w*.25,h-.52,z+1.31,.32,.45,.05,roofs[(index+3)%5])
    if(index%8===2) {
      shaft(x+w*.40,z,0,3.45,.37,.31,bodyColors[index%5])
      shaft(x+w*.40,z,3.42,4.45,.44,.04,roofs[index%5])
    }
    if(index%9===6) {
      shaft(x,z,h+.28,h+1.81,.65,.63,bodyColors[(index+2)%5],10)
      shaft(x,z,h+1.81,h+1.97,.76,.74,roofs[index%5],10)
      shaft(x,z,h+1.97,h+2.58,.74,.37,roofs[(index+1)%5],10)
      shaft(x,z,h+2.58,h+3.15,.37,.035,roofs[index%5],8)
    }
  }

  // Distinct gaps between the buildings keep cranes, sails and the elevated
  // railway visible, especially in the narrow portrait camera.
  const buildings=[
    [-16,'home',0,5.0,4.8,-8.4],[-10.5,'home',1,4.2,4.3,-9.8],[-5.6,'dock',0,4.6,.26,-10.7],
    [1,'home',2,4.4,4.7,-9.1],[6.8,'tower',0,0,0,-15.6],[11.2,'home',3,3.35,4.1,-10.9],
    [16,'home',0,3.65,4.6,-13.1],[23,'glass',0,0,0,-10.4],[30.1,'home',4,3.85,4.2,-12.6],
    [36,'dock',0,4.8,.17,-12.0],[40.6,'crane',0,0,0,-10.8],[45,'dock',1,4.6,.30,-11.4],
    [50.8,'radio',0,0,0,-10.5],[56.1,'home',3,3.8,4.56,-9.1],[60.5,'home',0,3.8,4.13,-8.9],
    [66.2,'water',0,0,0,-12],[71,'dock',1,4.8,.39,-9.3],[77.2,'crane',0,0,0,-11.6],
    [83,'home',1,4.8,4.64,-11.2],[88.3,'home',2,3.8,4.25,-9.2],[93.5,'home',0,4.0,5.13,-11.4],
    [100,'glass',0,0,0,-13.6],[107,'home',3,3.6,4.77,-9.4],[112,'dock',0,4.3,.40,-10.2],
    [117,'water',0,0,0,-11.4],[122.5,'home',4,4.2,4.51,-10.1]
  ]

  // Canonical interval [-18,126); its eight independent sectors can loop in
  // either direction. All stored positions stay local to the port.
  for(let i=0;i<sectorCount;i++) sectors.push({xyz:[],colors:[],origin:-18+i*sectionWidth})
  const locate=x=>sectors[Math.max(0,Math.min(sectorCount-1,Math.floor((x+18)/sectionWidth)))]
  for(let i=0;i<sectorCount;i++) {
    active=sectors[i]
    const origin=active.origin
    block(origin+9,-2.20,-17.50,18,.16,9.1,0x91b3ad)
    block(origin+9,-3.66,-13.56,18,2.92,.89,0x83938b)
    block(origin+9,-2.30,-13.52,18,.18,.99,0xa9aea1)
    block(origin+9,-3.83,-9.66,18,.85,8.40,0xb6a08b)
    block(origin+9,-3.47,-9.66,18,.15,8.48,0xd2b999)
    block(origin+9,-3.42,-5.41,18,.16,.19,lightStone)
    for(let j=0;j<3;j++) {
      const xx=origin+2.7+j*5.7
      block(xx,-3.88,-5.39,.36,.81,.21,0xaa927f)
    }
    for(let j=0;j<7;j++) {
      const xx=origin+1.2+j*2.35, zz=-14.4-((i+j)*7%8)*.66
      block(xx,-2.107,zz,.67+(j%3)*.27,.008,.051,j%2?0xc7cec0:0x769d9d)
    }
    for(let j=0;j<4;j++) farTown(origin+2.21+j*4.50,i*4+j)
    tree(origin+2.0,-2.05,-18.6,1.16+(i%3)*.12)
    tree(origin+14.7,-2.04,-16.1,1.25+(i%2)*.19)
    if(i===0||i===2||i===4||i===5||i===7) {
      for(let j=0;j<4;j++) arch(origin+2.25+j*4.5,-16.9,4.50,4.25,0xb49886,0xd8b99a)
    } else {
      boat(origin+5.1,-14.8,1.20,i%2)
      boat(origin+12.4,-17.9,1.45,(i+1)%2)
    }
  }
  for (const [x,type,style,w,h,z] of buildings) {
    active=locate(x)
    const start=active.xyz.length
    if(type==='home') house(x,z,w,h,homes[style],Math.abs(Math.round(x)))
    if(type==='dock') warehouse(x,z,w,h,style)
    if(type==='tower') tower(x,z)
    if(type==='glass') greenhouse(x,z)
    if(type==='radio') radio(x,z)
    if(type==='water') waterTower(x,z)
    if(type==='crane') crane(x,z,-1.30,1.19)
    // Place the spires inside the actual wide camera's top edge. The clock
    // still subtends about fifty pixels on a typical desktop playfield.
    const scale=type==='tower'?.80:type==='glass'?.90:type==='radio'?.86:1
    if(scale<1) {
      for(let i=start;i<active.xyz.length;i+=3) {
        active.xyz[i]=x+(active.xyz[i]-x)*scale
        active.xyz[i+1]=-3.8+(active.xyz[i+1]+3.8)*scale
        active.xyz[i+2]=z+(active.xyz[i+2]-z)*scale
      }
    }
  }
  for(const [x,z,s] of [[-7.3,-7.9,.98],[3.8,-8.2,1.15],[13.7,-9,1.05],[29,-8.9,.99],[33.1,-9.4,1.15],[53.6,-9.5,1.20],
    [63,-9.7,1.08],[80.3,-9.0,1.20],[90.8,-9.1,1.04],[104.1,-9.3,1.16],[119.7,-9.1,1.15]]) {
    active=locate(x)
    tree(x,-3.35,z,s*1.50)
  }
  for(const sector of sectors) {
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(sector.xyz,3))
    geometry.setAttribute('color',new THREE.Uint8BufferAttribute(sector.colors.map(v=>Math.round(255*v)),3,true))
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    geometry.computeBoundingBox()
    sector.mesh=new THREE.Mesh(geometry,material)
    sector.mesh.name='Quai '+(sectors.indexOf(sector)+1)
    root.add(sector.mesh)
    delete sector.xyz
    delete sector.colors
  }

  function update(distanceWorld) {
    if(!Number.isFinite(distanceWorld)) return
    for(const sector of sectors) {
      sector.mesh.position.x=Math.round((distanceWorld-sector.origin-sectionWidth/2)/period)*period
    }
  }
  update(0)
  return {root,update}
}
