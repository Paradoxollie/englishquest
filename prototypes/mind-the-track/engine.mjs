import { makeWave, randomFrom, shuffled, LEVELS, parseCourse, listeningHistory, listeningDeck } from "./curriculum-bank.mjs";
import { network } from "./tracks.mjs";
import { heroById } from "./characters.mjs";

export const STEP = 1 / 60;
const widths = [2,2,3,3,3,4,4];
const trafficThresholds = [[4,15,32],[3,13,28],[3,11,25],[2,10,22],[2,9,20],[2,8,18],[2,7,16]];
export const MAX_ERRORS=3;

export function trafficFor(level,arrivals) {
  const pressure=arrivals/(arrivals+22);
  const capacity=1+trafficThresholds[level-1].filter(n=>arrivals>=n).length;
  return {capacity,pace:1+(level-1)*0.024+0.8*pressure,
    gap:Math.max(1.48,6.35-(level-1)*0.19-5.48*pressure)};
}

export function newRun(bank, options, seed) {
  const {mode} = options;
  const level = Number(options.level);
  if (!["grammar","vocab","audio"].includes(mode) || !LEVELS[level-1]) throw RangeError("Invalid service");
  const s = {bank,mode,level,course:mode === "grammar" ? parseCourse(options.course) : null,
    random:randomFrom(seed), elapsed:0,ticks:0,lives:MAX_ERRORS,score:0,streak:0,bestStreak:0,correct:0,total:0,wave:0,serial:0,
    feverUntil:0,errors:[],trains:[],events:[],ended:false,points:[],lastArrival:null,
    traffic:trafficFor(level,0),listening:mode==="audio"?listeningHistory(options.openings):null,
    signal:(heroById[options.hero] || heroById.maya).signal,signalUntil:0,signalReadyAt:0,signalUses:0};
  nextWave(s);
  return s;
}

function nextWave(s) {
  s.wave++;
  const growth = Number(s.total>=trafficThresholds[s.level-1][1]) + Number(s.total>=trafficThresholds[s.level-1][2]);
  const width = Math.min(s.level===1 ? 3 : 4,widths[s.level-1]+growth);
  s.round = makeWave(s.bank,s.mode,s.level,s.course,width,s.random,s.wave-1,s.round,s.listening);
  s.routes = network(s.round.stations.length);
  s.points = s.routes.map(() => s.random()<0.5 ? 0 : 1);
  s.switchedAt = s.routes.map(() => -100);
  s.deck = [];
  s.cardHistory = new Map();
  s.spawned = 0;
  s.waveSize = s.level===1 && s.wave===1 ? 4 : Math.min(12,6 + s.wave-1);
  if (s.listening) {
    const limit=s.wave===1 && s.level<=2 ? 3 : 2*s.round.stations.length;
    s.deck=listeningDeck(s.round,s.listening,s.random,limit);
    s.waveSize=s.deck.length;
  }
  s.nextTrain = 0.35;
  s.events.push({type:"wave"});
}

function nextCard(s) {
  if (s.listening) {
    const card=s.deck.shift();
    s.listening.heard.set(card.clip,++s.listening.serial);
    return card;
  }
  // Balanced small decks allow successive trains with the same destination.
  if (!s.deck.length) s.deck = shuffled([...s.round.stations,...s.round.stations],s.random);
  const station = s.deck.pop();
  let bag = s.cardHistory.get(station.key) || [];
  if (!bag.length) bag = shuffled(s.round.cards.filter(c => c.target === station.key),s.random);
  const card = bag.pop();
  s.cardHistory.set(station.key,bag);
  return card;
}

function spawnTrain(s) {
  const card = nextCard(s);
  const entrySeconds=Math.max(5.75/s.traffic.pace,(card.duration || 0)+(s.level<=2 ? 2 : 1.65));
  const train = {id:++s.serial,card,from:"entry",to:"s0",progress:0,born:s.elapsed,boosted:false,
    entrySeconds,swift:true,royal:s.serial % 6 === 0, target:s.round.stations.findIndex(st => st.key === card.target)};
  s.trains.push(train);
  s.spawned++;
  s.nextTrain = Math.max(s.traffic.gap,(card.duration || 0)+0.75);
  s.events.push({type:"spawn",train});
}

export function togglePoint(s, index) {
  if (s.ended || !Number.isInteger(index) || index < 0 || index >= s.points.length) return false;
  s.points[index] = 1-s.points[index];
  s.switchedAt[index] = s.elapsed;
  return true;
}

export function canBoost(train) {
  return train && !train.boosted && train.to === "p"+train.target;
}
export function predictedPlatform(s, train) {
  let node=train.to;
  while (node.startsWith("s")) {
    const point=Number(node.slice(1));
    node=s.routes[point][s.points[point]];
  }
  return Number(node.slice(1));
}
export function signalReady(s) {
  return !s.ended && s.trains.length>0 && s.elapsed>=s.signalUntil && s.correct>=s.signalReadyAt &&
    (s.signal!=="hold" || s.spawned<s.waveSize);
}
export function useSignal(s) {
  if (!signalReady(s)) return false;
  s.signalUntil=s.elapsed+(s.signal==="brake"?4:5);
  s.signalReadyAt=s.correct+3;
  s.signalUses++;
  return true;
}
export function boostTrain(s, id) {
  const t = s.trains.find(train => train.id === id);
  if (s.ended || !canBoost(t)) return false;
  t.boosted = true;
  return true;
}
export function multiplier(streak) { return Math.min(4,1+Math.floor(streak/3)); }

function arrival(s,t) {
  const station = Number(t.to.slice(1));
  const ok = station === t.target;
  s.total++;
  s.traffic=trafficFor(s.level,s.total);
  let gain=0;
  if (ok) {
    s.correct++;
    s.streak++;
    s.bestStreak = Math.max(s.bestStreak,s.streak);
    if (s.streak%5 === 0) s.feverUntil = s.elapsed+11;
    gain = (100 + (t.swift ? 20 : 0) + (t.boosted ? 45 : 0)) * multiplier(s.streak)
      * (t.royal ? 2 : 1) * (s.feverUntil > s.elapsed ? 2 : 1);
    s.score += gain;
  } else {
    s.streak=0; s.feverUntil=0;
    s.lives--;
    s.errors.push({id:t.id,prompt:t.card.spoken || t.card.prompt,solution:t.card.solution,why:t.card.why,
      wrong:s.round.stations[station].label,right:s.round.stations[t.target].label,course:s.round.lesson?.id || null});
  }
  s.lastArrival = {type:"arrival",id:t.id,at:s.elapsed,station,ok,gain,royal:t.royal,boosted:t.boosted,
    right:s.round.stations[t.target].label,expectedStation:t.target,why:t.card.why,solution:t.card.solution,lesson:s.round.lesson};
  s.events.push(s.lastArrival);
  if (s.lives===0) endRun(s,"errors");
}

export function endRun(s,reason="manual") {
  if (s.ended) return;
  s.ended=true;s.endReason=reason;
  s.events.push({type:"finish"});
}
export function stepRun(s) {
  if (s.ended) return;
  s.elapsed=++s.ticks*STEP;
  if (!s.trains.length && s.spawned===s.waveSize) nextWave(s);
  const activeSignal=s.signalUntil>s.elapsed ? s.signal : null;
  if (activeSignal!=="hold") s.nextTrain-=STEP;
  if (activeSignal!=="hold" && s.nextTrain<=0 && s.spawned<s.waveSize && s.trains.length<s.traffic.capacity) spawnTrain(s);
  // Walk the dispatch order so simultaneous arrivals retain their actual train numbers.
  for (const t of s.trains) {
    const duration = t.from==="entry" ? t.entrySeconds : (t.to.startsWith("s") ? 3.35 : 4.2)/s.traffic.pace;
    const movement=activeSignal==="brake" ? 0.42 : 1;
    t.progress += STEP*(t.boosted ? 3.9 : 1)*movement/duration;
    if (t.progress<1) continue;
    if (t.to.startsWith("s")) {
      const n = Number(t.to.slice(1));
      t.swift = t.swift && s.elapsed-s.switchedAt[n] >= 0.65;
      t.from=t.to; t.to=s.routes[n][s.points[n]]; t.progress=0;
    } else {
      t.arrived=true;
      arrival(s,t);
      if (s.ended) break;
    }
  }
  if (s.trains.some(t=>t.arrived)) s.trains=s.trains.filter(t=>!t.arrived);
}
