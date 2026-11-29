// Coordinates are fractions of the current playfield. Speeds, hit areas and
// the ship's turn rate use CSS pixels, including after a phone rotates.
export interface PatrolInput { dx: number; dy: number; aim: {x: number; y: number} | null; firing: boolean }
export interface PatrolBolt { x: number; y: number; wave: number; drift?: number }
export interface PatrolRock { x: number; y: number; dx: number; dy: number; size: number; angle: number; spin: number; variant: number }
export interface PatrolSpark { x: number; y: number; dx: number; dy: number; age: number; life: number; ink: number }
export interface PatrolMark { x: number; y: number; width: number; height: number; gone: boolean }
export type PatrolBonus = "slow" | "triple" | "shield";
export const BONUS_LABELS: Record<PatrolBonus,string> = {slow:"Ralenti", triple:"Tir triple", shield:"Bouclier"};
const supplyOrder: PatrolBonus[] = ["slow", "triple", "shield"];
interface Capsule { kind: PatrolBonus; x: number; y: number }
export type PatrolEvent = {kind: "shot" | "damage"} | {kind: "hit" | "escape"; slot: number};
export interface PatrolWorld {
  width: number; height: number; level: number; sector: number; shipX: number; shipY: number; bank: number;
  time: number; age: number; cooldown: number; immunity: number; rockIn: number; rockIndex: number; serial: number;
  correct: number; wanted: number[]; stacked: boolean; settled: boolean; departure: number; marks: PatrolMark[];
  bolts: PatrolBolt[]; rocks: PatrolRock[]; sparks: PatrolSpark[];
  energy: number; recharging: boolean; slow: number; triple: number; shield: boolean;
  hitsToDrop: number; deliveries: number; dropsDue: number; capsule: Capsule | null;
  bursts: {x:number; y:number; age:number; ink:number}[]; random: () => number;
}
const bounded = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));
export const neutralPatrolInput = (): PatrolInput => ({dx: 0, dy: 0, aim: null, firing: false});
export function createPatrol(level: number, sector: number, random: () => number = Math.random): PatrolWorld {
  return {width: 360, height: 480, level, sector, shipX: .5, shipY: .83, bank: 0,
    time: 0, age: 0, cooldown: 0, immunity: 0, rockIn: level <= 2 ? 2.6 : 1.9, rockIndex: 0, serial: 0,
    energy:100, recharging:false, slow:0, triple:0, shield:false, hitsToDrop:2, deliveries:0, dropsDue:0, capsule:null,
    correct: 0, wanted: [], stacked: false, settled: false, departure: 0, marks: [], bolts: [], rocks: [], sparks: [], bursts:[], random};
}
export function patrolShipWidth(w: PatrolWorld) {
  return Math.min(94, Math.max(57, w.width * .159), w.height * .255);
}
export function patrolTargetWidth(w: PatrolWorld, long: boolean, picture: boolean) {
  if (picture) return Math.min(115, w.width * .244, Math.max(53, w.height * .235));
  return Math.min(long ? 218 : 162, w.width * (long && w.width < 540 ? .444 : .282));
}
export function placePatrolMarks(w: PatrolWorld) {
  if (!w.marks.length) return;
  const maxH = Math.max(...w.marks.map(m => m.height));
  const stagger = w.stacked ? (maxH + Math.max(12, w.height * .02)) / w.height : Math.min(.105, 45 / w.height);
  // The lowest row gets its reading time even when long labels need two rows in landscape.
  const seconds = (w.level <= 2 ? 20 : w.level >= 6 ? 21 : 18.5) - (w.sector - 1) * 1.6;
  const descent = Math.max(.22, 1 - stagger - .018) / seconds;
  w.marks.forEach((m,i) => {
    // With long labels the outer ships are abreast. The centre ship stays one row behind them.
    const delay = w.stacked ? (i === 1 ? .34 : .04) : ((i + w.serial) % 3) * .19;
    const age = Math.max(0, w.age - delay);
    const entering = Math.max(0, 1 - age / .84);
    const entryOffset = entering * entering * (maxH / w.height + stagger + .12);
    const travel = age - .48 * Math.min(age,1.5);
    const base = maxH * .5 / w.height + .018 + travel * descent - entryOffset;
    const drift = Math.sin(w.age * 1.12 + w.serial * .72) * (w.stacked ? .014 : .027);
    m.x = (w.stacked ? [.253, .5, .747] : [.174, .5, .826])[i] + drift;
    m.y = base + (i === 1 ? 0 : stagger);
  });
}
export function startPatrolWave(w: PatrolWorld, targets: number | number[], stacked: boolean) {
  w.wanted = typeof targets === "number" ? [targets] : targets;
  w.serial++; w.correct = w.wanted[0]; w.stacked = stacked; w.age = 0; w.settled = false; w.departure = 0;
  w.marks = Array.from({length:3}, () => ({x:0, y:0, width:60, height:55, gone:false}));
  placePatrolMarks(w);
}
export function patrolBurst(w: PatrolWorld, x: number, y: number, ink: number, count: number) {
  w.bursts.push({x,y,age:0,ink});
  for (let i = 0; i < count; i++) {
    const angle = Math.PI * 2 * i / count + w.random() * .45;
    const speed = 45 + w.random() * 120;
    w.sparks.push({x,y,dx: Math.cos(angle)*speed, dy: Math.sin(angle)*speed, age:0, life:.24+w.random()*.34, ink});
  }
  if (w.sparks.length > 65) w.sparks.splice(0, w.sparks.length - 65);
}
function addRock(w: PatrolWorld) {
  const beginner = w.level <= 2;
  const aimed = w.rockIndex % (beginner ? 5 : 3) === 1;
  const dest = aimed ? w.shipX : .075 + w.random()*.85;
  const source = bounded(dest + (w.random()-.5)*.52,.045,.955);
  const speed = .155 + w.level * .009 + Math.min(.07, w.sector*.004);
  w.rocks.push({x:source,y:-.10,dx:(dest-source)*speed/.92,dy:speed,size:Math.min(45, Math.max(24,w.width*.063)),
    angle:w.random()*6.28,spin:(w.random()-.5)*3.3,variant:w.rockIndex++%2});
  w.rockIn = Math.max(1.45, (beginner ? 4 : 3.1) - w.level * .085 - w.sector*.055) + w.random()*.55;
}
function moveShip(w: PatrolWorld, input: PatrolInput, dt: number) {
  const speed = bounded(w.width*.97,280,670);
  let dx = input.dx, dy = input.dy;
  if (input.aim) {
    const px = (input.aim.x - w.shipX)*w.width, py = (input.aim.y - w.shipY)*w.height;
    const distance = Math.hypot(px,py), travel = Math.max(distance, speed*dt, .0001);
    dx = px/travel; dy = py/travel;
  }
  const norm = Math.max(1, Math.hypot(dx, dy));
  const edge = patrolShipWidth(w)*.5/w.width;
  const bottom = 1 - (patrolShipWidth(w)*.53+4)/w.height;
  w.shipX = bounded(w.shipX + dx*speed*dt/(norm*w.width),edge,1-edge);
  w.shipY = bounded(w.shipY + dy*speed*dt/(norm*w.height),.34,bottom);
  w.bank += (dx/norm - w.bank)*Math.min(1,dt*10);
}
function moveBolts(w: PatrolWorld, dt: number, events: PatrolEvent[]) {
  const formationVisible = w.marks.every(m => m.y * w.height >= m.height * .5);
  for (let i = w.bolts.length-1; i >= 0; i--) {
    const b = w.bolts[i], previous = b.y;
    if (b.drift) b.x += b.drift * dt / w.width;
    b.y -= dt * Math.max(585, w.height*1.65)/w.height;
    let first = -Infinity, slot = -1, stone = -1;
    w.marks.forEach((m,j) => {
      const half = m.height*.5/w.height;
      if (!formationVisible || b.drift || m.gone || w.settled || b.wave !== w.serial || Math.abs(b.x-m.x)*w.width > m.width*.5+2 || previous<m.y-half || b.y>m.y+half) return;
      if (m.y+half>first) {first=m.y+half;slot=j;}
    });
    w.rocks.forEach((r,j) => {
      const radius = r.size*.43;
      const horizontal = Math.abs(b.x-r.x)*w.width;
      if (horizontal>radius) return;
      const half = Math.sqrt(radius*radius-horizontal*horizontal)/w.height;
      if (previous>=r.y-half && b.y<=r.y+half && r.y+half>first) {first=r.y+half;stone=j;}
    });
    if (stone>=0) {
      const [rock] = w.rocks.splice(stone,1); patrolBurst(w,rock.x,rock.y,2,10);
    } else if (slot>=0) {
      const m=w.marks[slot]; m.gone=true;
      const good=w.wanted.includes(slot);
      w.settled=w.wanted.every(i=>w.marks[i].gone);
      if (good && --w.hitsToDrop === 0) {
        w.hitsToDrop = 3;
        w.dropsDue++;
      }
      patrolBurst(w,m.x,m.y,good?0:1,good?22:12); events.push({kind:"hit",slot});
    } else if (b.y>-.05) continue;
    w.bolts.splice(i,1);
  }
}
function fireCannon(w: PatrolWorld, dt: number, firing: boolean, events: PatrolEvent[]) {
  w.energy = Math.min(100, w.energy + dt * 31);
  if (w.recharging && w.energy >= 45) w.recharging = false;
  if (!firing || w.cooldown > 0 || w.recharging) return;
  if (w.energy < 15) { w.recharging = true; return; }
  const width = patrolShipWidth(w);
  const y = w.shipY - width * .54 / w.height;
  w.bolts.push({x:w.shipX, y, wave:w.serial});
  if (w.triple > 0) {
    for (const side of [-1, 1]) w.bolts.push({x:w.shipX + side * width * .27 / w.width, y, wave:w.serial, drift:side * 125});
  }
  w.energy -= 15;
  w.cooldown = .19;
  events.push({kind:"shot"});
}
function moveCapsule(w: PatrolWorld, dt: number) {
  if (!w.capsule && w.dropsDue > 0) {
    const kind = supplyOrder[w.deliveries % supplyOrder.length];
    const side = w.shipX >= .5 ? -1 : 1;
    w.capsule = {kind, x:bounded(w.shipX + side * Math.min(.15, 76 / w.width), .11, .89), y:.38};
    w.deliveries++;
    w.dropsDue--;
  }
  const capsule = w.capsule;
  if (!capsule) return;
  capsule.y += .125 * dt;
  const distance = Math.hypot((capsule.x - w.shipX) * w.width, (capsule.y - w.shipY) * w.height);
  if (distance <= patrolShipWidth(w) * .34 + 13) {
    if (capsule.kind === "slow") w.slow = 8;
    else if (capsule.kind === "triple") w.triple = 8;
    else w.shield = true;
    patrolBurst(w, capsule.x, capsule.y, 3, 10);
    w.capsule = null;
  } else if (capsule.y > 1.08) w.capsule = null;
}
export function tickPatrol(w: PatrolWorld, input: PatrolInput, seconds: number): PatrolEvent[] {
  const dt = bounded(seconds,0,.05), events: PatrolEvent[]=[];
  if (!dt) return events;
  const trafficTime = dt * (w.slow > 0 ? .50 : 1);
  w.time+=dt; w.age+=trafficTime; w.cooldown-=dt; w.immunity=Math.max(0,w.immunity-dt);
  w.slow=Math.max(0,w.slow-dt); w.triple=Math.max(0,w.triple-dt);
  if (w.settled) w.departure += dt;
  moveShip(w,input,dt); placePatrolMarks(w);
  fireCannon(w,dt,input.firing,events);
  w.rockIn-=trafficTime; if (w.rockIn<=0 && !w.settled) addRock(w);
  for (const r of w.rocks) {r.x+=r.dx*trafficTime;r.y+=r.dy*trafficTime;r.angle+=r.spin*trafficTime;}
  moveBolts(w,dt,events);
  moveCapsule(w,dt);
  for (let i=w.rocks.length-1;i>=0;i--) {
    const r=w.rocks[i];
    const contact=Math.hypot((r.x-w.shipX)*w.width,(r.y-w.shipY)*w.height) < r.size*.40+patrolShipWidth(w)*.21;
    if (contact && w.immunity===0 && !w.settled) {
      w.rocks.splice(i,1);w.immunity=1.7;
      patrolBurst(w,w.shipX,w.shipY,w.shield?3:1,20);
      if (w.shield) w.shield = false;
      else events.push({kind:"damage"});
    } else if (r.y>1.14 || r.x<-.12 || r.x>1.12) w.rocks.splice(i,1);
  }
  if (!w.settled && w.marks.length) {
    for (const slot of w.wanted) {
      const mark=w.marks[slot];
      if (!mark.gone && mark.y-mark.height*.5/w.height>1) {
        mark.gone=true; events.push({kind:"escape",slot});
      }
    }
    w.settled=w.wanted.every(i=>w.marks[i].gone);
  }
  for(let i=w.sparks.length-1;i>=0;i--) {
    const s=w.sparks[i];s.age+=dt;s.x+=s.dx*dt/w.width;s.y+=s.dy*dt/w.height;
    if(s.age>=s.life)w.sparks.splice(i,1);
  }
  for(let i=w.bursts.length-1;i>=0;i--){w.bursts[i].age+=dt;if(w.bursts[i].age>.40)w.bursts.splice(i,1);}
  return events;
}
