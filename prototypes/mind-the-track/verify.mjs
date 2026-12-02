import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
import sharp from "sharp";
import {extractBank,here,web,root,output,recordingBytes} from "./build.mjs";
import {ART} from "./art-manifest.mjs";
import {StationAudio} from "./audio.mjs";
import {CAST,ORNAMENTS,wardrobe,heroById} from "./characters.mjs";
import {meaningSets,firstContrasts} from "./teaching-lines.mjs";
import {fold,LEVELS,makeWave,parseCourse,randomFrom,wordFilter,timetables,listeningHistory,listeningDeck} from "./curriculum-bank.mjs";
import {network,drawPlan,onTrack} from "./tracks.mjs";
import {newRun,stepRun,togglePoint,boostTrain,canBoost,endRun,predictedPlatform,signalReady,useSignal,trafficFor,STEP} from "./engine.mjs";
import {replayTrack} from "./replay.mjs";

const bank=extractBank(),random=randomFrom(84613);
assert.equal(bank.courses.length,70);assert.equal(bank.topicCount,118);assert.equal(bank.vocabulary.length,1161);
const blocked=fs.readFileSync(path.join(root,"lib/games/words/inappropriate-words.txt"),"utf8");
const allowed=wordFilter(blocked);
assert.equal(wordFilter("TEST-BLOCK\n# ignore")("TEST-BLOCK"),false);
assert.equal(wordFilter("TEST\n")("contest"),true);
assert.equal(wordFilter("TEST\n")("A test."),false);
const clean=txt=>assert.ok(allowed(txt),"Excluded word: "+txt);
assert.deepEqual(CAST.length,22);
for(const id of Object.keys(ORNAMENTS)){
  const config={mode:"account",heroIds:["maya","ollie","ghost"],ownedOrnaments:[id],equippedOrnamentId:id};
  assert.equal(wardrobe(config).ornament,ORNAMENTS[id]);
  assert.equal(wardrobe({...config,ownedOrnaments:[]}).ornament,null);
  assert.equal(wardrobe({...config,equippedOrnamentId:null}).ornament,null);
  for(const mode of ["guest","classroom"])assert.deepEqual(wardrobe({...config,mode}),{heroIds:CAST.map(h=>h.id),ornament:null});
}
assert.deepEqual(wardrobe({mode:"account",heroIds:["ollie"]}).heroIds,CAST.map(h=>h.id));
assert.equal(wardrobe({mode:"practice"}).heroIds.length,22);
assert.equal(wardrobe({mode:"practice",ownedOrnaments:Object.keys(ORNAMENTS),equippedOrnamentId:Object.keys(ORNAMENTS)[0]}).ornament,null);
assert.equal(new Set(CAST.map(h=>h.signal)).size,3);

const oracle=new Map(),audioOracle=new Map();
for(const g of bank.grammar){
  assert.ok(g.labels.length>=2,g.title);
  for(const c of g.cards){
    [c.prompt,c.target,c.solution,c.why].forEach(clean);
    const k=g.courseId+":"+fold(c.prompt);
    if(!oracle.has(k))oracle.set(k,new Set());
    oracle.get(k).add(fold(c.target));
  }
}
for(const c of bank.audio.clips){
  [c.text,c.transcript,c.why,c.target].forEach(clean);
  assert.ok(c.duration>.18 && c.duration<12,c.id);
  const k=fold(c.text);if(!audioOracle.has(k))audioOracle.set(k,new Set());
  audioOracle.get(k).add(c.target);
}
assert.equal(new Set(bank.audio.clips.map(c=>c.id)).size,bank.audio.clips.length);
assert.ok(bank.audio.clips.filter(c=>c.voice).length>=220);
const audioTotals=[];
for(let level=1;level<=7;level++){
  const groups=bank.audio.groups.filter(g=>g.min<=level && g.max>=level);
  const topics=new Set(groups.map(g=>g.theme));
  assert.ok(topics.size>=9);
  const width=level<3?2:4,rand=randomFrom(level*719),history=listeningHistory();
  for(let cycle=0;cycle<2;cycle++){
    const drawn=new Set();
    for(let i=0;i<topics.size;i++){
      const previous=history.played.at(-1);
      const wave=makeWave(bank,"audio",level,null,width,rand,cycle*topics.size+i,null,history);
      assert.notEqual(wave.topic,previous);
      assert.ok(!drawn.has(wave.topic));drawn.add(wave.topic);
      const deck=listeningDeck(wave,history,rand);
      assert.equal(new Set(deck.map(c=>c.clip)).size,deck.length);
      assert.equal(new Set(deck.map(c=>c.target)).size,wave.stations.length);
    }
    assert.deepEqual(drawn,topics);
  }
  // Replay the same server seed with the same prior openings, then start again with this opening saved.
  let openings=[],previous=null;
  for(let cycle=0;cycle<3;cycle++){
    const starts=new Set();
    for(let i=0;i<topics.size;i++){
      const settings={mode:"audio",level,openings},s=newRun(bank,settings,82474);
      const replay=newRun(bank,settings,82474);
      assert.deepEqual(s.deck,replay.deck);assert.deepEqual(s.points,replay.points);
      assert.notEqual(s.round.topic,previous);assert.ok(!starts.has(s.round.topic));
      starts.add(s.round.topic);previous=s.round.topic;openings=s.listening.openings;
    }
    assert.deepEqual(starts,topics);
  }
  audioTotals.push(LEVELS[level-1]+" "+topics.size);
  for(let i=1;i<=200;i++){
    const was=trafficFor(level,i-1),now=trafficFor(level,i);
    assert.ok(now.pace>was.pace && now.pace-was.pace<.04 && now.gap<=was.gap && was.gap-now.gap<.25);
    assert.ok(now.capacity>=was.capacity && now.capacity<=4);
  }
}
const a1SceneGroup=bank.audio.groups.find(g=>g.id==="cafe");
const sceneRound={stations:a1SceneGroup.targets.slice(0,2).map(key=>({key})),
  cards:bank.audio.clips.filter(c=>c.group==="cafe" && a1SceneGroup.targets.slice(0,2).includes(c.target))
    .map(c=>({target:c.target,clip:c.id}))};
const openingPatterns=new Set();
for(let i=0;i<80;i++){
  const deck=listeningDeck(sceneRound,listeningHistory(),random,3);
  openingPatterns.add(deck[0].target===deck[1].target);
  assert.equal(new Set(deck.map(c=>c.target)).size,2);
}
assert.equal(openingPatterns.size,2,"Two consecutive services can share a destination without repeating the announcement");
const spoken=[],availability=[];
const speaker=new StationAudio({a:"a.mp3",b:"b.mp3",c:"c.mp3"},(id,ok)=>availability.push([id,ok]),id=>spoken.push(id));
speaker.player={currentTime:0,duration:7,set src(value){this.currentTime=0;},pause(){},
  play(){this.onloadedmetadata?.();this.onplaying?.();return Promise.resolve();}};
const announcements=["a","b","c"].map((clip,id)=>({id:id+1,card:{clip}}));
speaker.announce(announcements[0]);speaker.announce(announcements[0],true);speaker.announce(announcements[1]);
assert.deepEqual(spoken,[1]);const staleError=speaker.player.onerror;
speaker.player.onended();assert.deepEqual(spoken,[1,2]);
staleError();assert.deepEqual(availability,[[1,true],[2,true]]);
speaker.player.onended();assert.deepEqual(spoken,[1,2,1]);
speaker.announce(announcements[2]);assert.deepEqual(spoken,[1,2,1,3]);
speaker.player.currentTime=2.25;speaker.suspend();assert.equal(speaker.current,null);
speaker.resume();assert.equal(speaker.current.train.id,3);assert.equal(speaker.player.currentTime,2.25);
speaker.stop();
const absent={id:4,card:{clip:"absent"}};
speaker.announce(absent);assert.deepEqual(availability.at(-1),[4,false]);assert.equal(speaker.current,null);
speaker.files.absent="recovered.mp3";
speaker.player.play=()=>Promise.reject(new Error("Playback refused"));
speaker.announce(absent,true);await Promise.resolve();
assert.deepEqual(availability.at(-1),[4,false]);assert.equal(speaker.current,null);
speaker.player.play=function(){this.onplaying();return Promise.resolve();};
speaker.announce(absent,true);assert.deepEqual(availability.at(-1),[4,true]);speaker.stop();
for(const row of bank.vocabulary) {clean(row.word);clean(row.fr);}
const lexicalOracle=new Map();
for(const sets of [...Object.values(meaningSets),firstContrasts])for(const [,rows] of sets)for(const [word,gloss,context] of rows){
  [word,gloss,context].forEach(clean);
  assert.ok(fold(context).includes(fold(word)),context);
  lexicalOracle.set(context,{word,gloss});
}
const a1Pair=makeWave(bank,"vocab",1,null,3,random,1);
assert.equal(a1Pair.stations.length,2);
assert.ok(firstContrasts.some(([topic])=>topic===a1Pair.topic));
assert.ok(a1Pair.cards.every(c=>c.context && c.why));
for(const level of [6,7]){
  assert.equal(meaningSets[level].flatMap(([,rows])=>rows).length,48);
  let previous=null;
  for(let i=0;i<20;i++){
    const next=makeWave(bank,"vocab",level,null,4,random,i,previous);
    assert.notEqual(next.topic,previous?.topic);previous=next;
  }
}
const allTargets=new Map(),modes=["grammar","vocab","audio"];
let waves=0,cases=0;
function check(wave,mode){
  waves++;const labels=wave.stations.map(s=>s.key);assert.ok(labels.length>=2 && labels.length<=4);
  assert.equal(new Set(labels.map(fold)).size,labels.length);
  for(const key of labels)assert.ok(wave.cards.some(c=>c.target===key),"Empty station "+key);
  if(wave.task==="sort")assert.ok(timetables.some(route=>labels.every(t=>route.includes(t))));
  assert.equal(new Set(wave.stations.map(s=>fold(s.label))).size,labels.length);
  for(const c of wave.cards){
    if(wave.task==="meaning"){
      const expected=lexicalOracle.get(c.context);
      assert.equal(c.prompt,expected.word);
      assert.equal(wave.stations.find(s=>s.key===c.target).label,expected.gloss);
    }
    if(wave.task==="translate"){
      const display=wave.stations.find(s=>s.key===c.target).label;
      assert.ok(bank.vocabulary.some(row=>row.word===c.prompt && row.fr===display));
    }
    const valid=mode==="grammar"?labels.filter(key=>oracle.get(wave.lesson.id+":"+fold(c.prompt))?.has(fold(key))):
      mode==="audio"?labels.filter(key=>audioOracle.get(fold(c.spoken))?.has(key)):labels.filter(key=>c.senses.includes(key));
    assert.deepEqual(valid,[c.target],mode+" ambiguous: "+c.prompt);
    cases++;
    if(mode==="vocab")allTargets.set(c.prompt,c.target);
  }
}
for(let level=1;level<=7;level++){
  for(const mode of modes){
    for(let i=0;i<580;i++){
      const wave=makeWave(bank,mode,level,null,2+i%3,random,i);
      if(mode==="grammar")assert.equal(wave.lesson.chapter,level);
      if(mode==="vocab" && level>=6){
        assert.equal(wave.task,"meaning");
        assert.ok(meaningSets[level].some(([name])=>name===wave.topic));
      }
      check(wave,mode);
    }
  }
}
for(let id=1;id<=70;id++){
  assert.equal(parseCourse(new URL("https://test.invalid/?cours="+id).searchParams.get("cours")),id);
  for(let i=0;i<15;i++){
    const wave=makeWave(bank,"grammar",1+i%7,id,2+i%3,random,i);
    assert.equal(wave.lesson.id,id);assert.equal(wave.lesson.title,bank.courses[id-1].title);check(wave,"grammar");
  }
}
for(const bad of ["","0","71","-2","1.5","2x",null])assert.equal(parseCourse(bad),null);
for(const i of [1,11,23,37,44,47,50])assert.ok([...oracle.keys()].some(k=>k.startsWith(i+":")));
assert.deepEqual([...oracle.get("23:"+fold("The bell has been silent ___ three days."))],["for"]);
assert.deepEqual([...oracle.get("23:"+fold("We've used this room ___ January."))],["since"]);
assert.deepEqual([...audioOracle.get("put your bag over there.")],["THERE"]);
assert.ok(bank.vocabulary.find(c=>c.word==="orange").senses.includes("FOOD"));
assert.ok(bank.vocabulary.find(c=>c.word==="forecast").senses.includes("WEATHER"));
for(const word of ["bootlace","drill bit","groundsheet","ear defenders"])assert.ok(bank.vocabulary.find(c=>c.word===word).level>1);
for(const id of ["maya","sam","juno"]){
  const options={hero:id,level:7,mode:"vocab"};
  const s=newRun(bank,options,135),control=newRun(bank,options,135);
  const stepBoth=n=>{for(let i=0;i<n;i++){stepRun(s);stepRun(control);}};
  assert.equal(signalReady(s),false);stepBoth(45);
  const destination=predictedPlatform(s,s.trains[0]);
  assert.ok(useSignal(s));assert.equal(s.signal,heroById[id].signal);assert.equal(useSignal(s),false);
  if(s.signal==="scout"){
    togglePoint(s,0);assert.notEqual(predictedPlatform(s,s.trains[0]),destination);
    togglePoint(s,0);assert.equal(predictedPlatform(s,s.trains[0]),destination);
  }
  stepBoth(150);
  if(s.signal==="brake")assert.ok(s.trains[0].progress<control.trains[0].progress);
  else assert.equal(s.trains[0].progress,control.trains[0].progress);
  if(s.signal==="hold")assert.ok(s.nextTrain-control.nextTrain>2.4);
  stepBoth(200);assert.equal(signalReady(s),false);
  s.correct+=3;assert.equal(signalReady(s),true);
}
const firstService=newRun(bank,{level:1,mode:"vocab"},471);
while(firstService.total<2 && !firstService.ended){stepRun(firstService);assert.ok(firstService.trains.length<=1);assert.equal(firstService.round.stations.length,2);}
for(let n=2;n<=4;n++){
  for(const [w,h] of [[312,320],[382,530],[1240,450],[1510,600]]){
    const p=drawPlan(w,h,n);
    for(const [from,to] of p.edges){for(const t of [0,.25,.5,.75,1]){
      const pos=onTrack(p,from,to,t);assert.ok(Number.isFinite(pos.angle)&&pos.x>=0&&pos.x<=w&&pos.y>=0&&pos.y<=h);
    }}
    assert.equal(network(n).length,n-1);
  }
}

// Drive actual switches immediately before passage, then let trains run to their platforms.
function leads(routes,node,platform){
  if(node.startsWith("p"))return node===platform;
  return routes[Number(node.slice(1))].some(to=>leads(routes,to,platform));
}
const serverBank=JSON.parse(fs.readFileSync(path.join(here,"replay-bank.json"),"utf8"));
for(const mode of ["grammar","vocab","audio"]){
  const options={mode,level:1,course:mode==="grammar"?1:null,heroId:"sam",openings:[]};
  const seed=471;
  const session=newRun(bank,{...options,hero:options.heroId},seed);
  const events=[];
  while(session.correct<3 && session.ticks<5000){
    if(!session.signalUses && useSignal(session))events.push([session.ticks,"signal",0]);
    for(const train of session.trains){
      if(train.to.startsWith("s") && train.progress>.975){
        const index=Number(train.to.slice(1));
        const side=session.routes[index].findIndex(node=>leads(session.routes,node,"p"+train.target));
        if(side>=0 && session.points[index]!==side && togglePoint(session,index))events.push([session.ticks,"point",index]);
      }
      if(canBoost(train) && boostTrain(session,train.id))events.push([session.ticks,"boost",train.id]);
    }
    stepRun(session);
    session.events.length=0;
  }
  assert.equal(session.correct,3);
  const input={...options,ticks:session.ticks,ms:Math.round(session.ticks*STEP*1000),score:session.score,events};
  assert.deepEqual(replayTrack(serverBank,input,seed),{score:session.score,correct:3,recordEligible:true});
  assert.equal(replayTrack(serverBank,{...input,score:input.score+1},seed),null);
  assert.equal(replayTrack(serverBank,{...input,events:[[0,"boost",999],...events]},seed),null);
}
function ride(level,correct,boost,mode="grammar",hero=null){
  const s=newRun(bank,{mode,level,hero},8391);let busiest=0,royal=0,fever=0,expectedScore=0,arrivals=0,finishes=0;
  const good=id=>typeof correct==="function"?correct(id):correct;
  let priorTrain=null,mistakes=0;
  let sameBranchAfterCommit=false;
  for(let i=0;i<60*450 && !s.ended;i++){
    if(hero && signalReady(s))assert.ok(useSignal(s));
    for(const t of s.trains){
      if(t.to.startsWith("s") && t.progress>.975){
        const index=Number(t.to.slice(1));
        const destination="p"+(good(t.id)?t.target:(t.target+1)%s.round.stations.length);
        const dir=s.routes[index].findIndex(node=>leads(s.routes,node,destination));
        if(dir>=0 && s.points[index]!==dir)togglePoint(s,index);
      }
      if(t.from.startsWith("s") && t.progress<.05){
        const committed=t.to;const index=Number(t.from.slice(1));
        togglePoint(s,index);togglePoint(s,index);assert.equal(t.to,committed);sameBranchAfterCommit=true;
      }
      if(boost && canBoost(t))assert.equal(boostTrain(s,t.id),true);
    }
    stepRun(s);busiest=Math.max(busiest,s.trains.length);
    for(const e of s.events.splice(0)){
      if(e.type==="spawn"){
        assert.equal(e.train.royal,e.train.id%6===0);
        if(mode==="audio"){
          assert.ok(e.train.entrySeconds>=e.train.card.duration+1.64);
          if(priorTrain)assert.ok(e.train.born-priorTrain.born>=priorTrain.card.duration+.70);
        }
        priorTrain=e.train;
      }
      if(e.type==="arrival"){arrivals++;if(e.royal)royal++;if(s.feverUntil>s.elapsed)fever++;
        assert.equal(e.ok,good(e.id));
        if(e.ok)assert.ok(e.gain>0);else{mistakes++;assert.equal(e.gain,0);}
        expectedScore+=e.gain;}
      if(e.type==="finish")finishes++;
    }
    assert.equal(s.score,expectedScore);assert.equal(s.lives,3-mistakes);assert.equal(s.ended,mistakes===3);
  }
  assert.ok(arrivals>=3 && sameBranchAfterCommit);
  if(correct===true){
    assert.ok(!s.ended && s.elapsed>=450 && s.wave>4);
    assert.ok(s.bestStreak>=5 && royal && fever);assert.equal(s.total,s.correct);assert.equal(s.lives,3);
    endRun(s);assert.equal(s.endReason,"manual");
  } else {
    assert.equal(s.endReason,"errors");assert.equal(finishes,1);assert.equal(s.errors.length,3);assert.equal(s.lives,0);
    const ticks=s.ticks;endRun(s);stepRun(s);assert.equal(s.events.length,0);assert.equal(s.ticks,ticks);
    if(correct===false)assert.equal(s.score,0);
  }
  return {s,busiest};
}
assert.equal(ride(7,true,false,"vocab").busiest,4);
assert.ok(ride(1,true,false,"grammar").busiest>=3);
for(const hero of ["maya","sam","juno"]){
  const {s}=ride(4,true,true,"grammar",hero);
  assert.ok(s.signalUses>=2 && (s.signalUses-1)*3<=s.correct);
}
for(const mode of modes)for(let level=1;level<=7;level++){
  const {busiest}=ride(level,true,true,mode);
  assert.ok(busiest>=2);
  ride(level,false,false,mode);
}
for(const mode of modes)ride(1,id=>![2,5,8].includes(id),false,mode);

const emoji=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const standalone=path.join(output,"Mind-The-Track.html");
for(const file of [...fs.readdirSync(here).filter(n=>/\.(?:mjs|cjs|css)$/.test(n)).map(n=>path.join(here,n)),
  ...["index.html","track.js","style.css"].map(n=>path.join(web,n)),standalone]){
  const txt=fs.readFileSync(file,"utf8");assert.ok(!emoji.test(txt),"Unexpected pictogram: "+file);
  if(/\.(mjs|cjs|js)$/.test(file)){const check=spawnSync(process.execPath,["--check",file],{encoding:"utf8"});assert.equal(check.status,0,check.stderr);}
}
for(const [key,asset] of Object.entries(ART)){
  assert.ok((await sharp(path.join(root,"public",asset)).metadata()).width>0);
  const webAsset = key === "cover" ? path.join(root, "public", asset) : path.join(web, "art", key + ".webp");
  assert.ok((await sharp(webAsset).stats()).channels.length>=3);
}
const inline=fs.readFileSync(standalone,"utf8");assert.ok(inline.includes("data:font/woff2;base64,"));
assert.ok(!/<script[^>]+src=|<link[^>]+rel="stylesheet"/i.test(inline));
function audioMap(html){
  const marker="<script>window.TRACK_PACK=",start=html.indexOf(marker);
  assert.ok(start>=0);
  return JSON.parse(html.slice(start+marker.length,html.indexOf(";</script>",start))).audio;
}
const embedded=audioMap(inline),hosted=audioMap(fs.readFileSync(path.join(web,"index.html"),"utf8"));
const ids=bank.audio.clips.map(c=>c.id).sort();
assert.deepEqual(Object.keys(embedded).sort(),ids);assert.deepEqual(Object.keys(hosted).sort(),ids);
for(const clip of bank.audio.clips){
  const approved=recordingBytes(clip);
  assert.equal(embedded[clip.id],"data:audio/mpeg;base64,"+approved.toString("base64"),"Offline audio differs for "+clip.id);
  assert.equal(hosted[clip.id],"./audio/"+clip.id+".mp3?v="+clip.sha256.slice(0,10));
  assert.ok(approved.equals(fs.readFileSync(path.join(web,"audio",clip.id+".mp3"))),"Web audio differs for "+clip.id);
}
assert.throws(()=>recordingBytes({...bank.audio.clips[0],sha256:"0".repeat(64)}),/checksum/);
console.log(ids.length+" MP3 identiques aux prises validées dans les deux versions.");
console.log(`${waves.toLocaleString("fr-FR")} vagues, ${cases.toLocaleString("fr-FR")} vérifications de destination, ${bank.courses.length} cours, ${bank.audio.clips.length} MP3. Thèmes d’écoute par niveau · ${audioTotals.join(", ")}. 450 secondes sans faute et arrêt à la troisième erreur dans les 21 combinaisons. Trois pouvoirs et quatre trains vérifiés.`);
