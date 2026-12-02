// Run from the repository root. --serve opens the same web build on loopback.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const http=require("node:http");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const root=path.resolve(__dirname,"../..");
const web=path.join(root,"public/essais/mind-the-track");
const out=path.join(root,"output/mind-the-track");
const shots=path.join(out,"captures");
const base="/essais/mind-the-track/";
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8",".webp":"image/webp",".woff2":"font/woff2",".mp3":"audio/mpeg"};
async function server(port=0,harness=""){
  const app=http.createServer((req,res)=>{
    const url=new URL(req.url,"http://127.0.0.1");
    if(url.pathname==="/" && req.url!=="/favicon.ico"){res.writeHead(302,{Location:base+"index.html"+url.search});res.end();return;}
    if(harness && url.pathname==="/test-host"){res.writeHead(200,{"Content-Type":mime[".html"]});res.end(harness);return;}
    if(/^\/cours\/(?:[1-9]|[1-6]\d|70)$/.test(url.pathname)){res.writeHead(302,{Location:"https://englishquest-omega.vercel.app"+url.pathname});res.end();return;}
    const file=path.resolve(web,"."+url.pathname.slice(base.length-1));
    if(!url.pathname.startsWith(base) || !file.startsWith(web+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){
      res.writeHead(404);res.end();return;
    }
    res.writeHead(200,{"Content-Type":mime[path.extname(file)] || "application/octet-stream"});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((ok,no)=>{app.once("error",no);app.listen(port,"127.0.0.1",ok);});
  return {app,origin:"http://127.0.0.1:"+app.address().port};
}
function playwright(){
  if(!process.env.PLAYWRIGHT_BROWSERS_PATH && process.platform==="win32"){
    const cache=path.join(process.env.USERPROFILE,"AppData/Local/ms-playwright");
    if(fs.existsSync(cache))process.env.PLAYWRIGHT_BROWSERS_PATH=cache;
  }
  if(process.env.PLAYWRIGHT_MODULE)return require(process.env.PLAYWRIGHT_MODULE);
  try{return require("playwright");}catch{return require(path.join(process.env.USERPROFILE || process.env.HOME,".codex/skills/develop-web-game/node_modules/playwright"));}
}
function hostHtml(){
  // Exercise the real recordClassAnswer observer with a fictitious class, without writing any records.
  const ts=require("typescript");
  const source=fs.readFileSync(path.join(root,"components/classes/live-activity-events.ts"),"utf8");
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  return `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0"><iframe id="game" title="Game" style="border:0;width:100vw;height:99vh" allow="autoplay"></iframe>
    <script>const exports={};${js}
    const log=[],answers=[];window.testLog=log;window.testAnswers=answers;
    const mode=new URLSearchParams(location.search).get("mode")||"guest",channel="englishquest-mind-the-track-v1";
    const game=document.getElementById("game"); const send=(type,fields)=>game.contentWindow.postMessage({channel,type,...fields},location.origin);
    exports.observeClassAnswers(correct=>answers.push(correct));
    window.configure=(extra={})=>send("configure",{mode,storageScope:mode,heroIds:mode==="account"?["ollie"]:["ollie","maya"],ownedOrnaments:["ailes-plume-encre"],equippedOrnamentId:"ailes-plume-encre",...extra});
    window.hostSend=send;
    window.addEventListener("message",e=>{const m=e.data;if(e.source!==game.contentWindow || e.origin!==location.origin || m?.channel!==channel)return;
    log.push(m);if(m.type==="ready")window.configure();
    if(m.type==="begin")send("started",{runId:m.runId,seed:45678});
    if(m.type==="answer" && mode==="classroom")exports.recordClassAnswer(m.correct);
    if(m.type==="finish")send("receipt",{runId:m.runId,state:mode==="account"?"saved":mode,personalBest:m.score,rewards:{xpEarned:9,goldEarned:1}});
    });game.src="${base}index.html?embed=1&cours=11";</script>`;
}
async function decodeRecordings(){
  const context=new OfflineAudioContext(1,1,24000),pack=window.TRACK_PACK;
  for(const clip of pack.bank.audio.clips){
    const response=await fetch(pack.audio[clip.id]);
    if(!response.ok)throw Error("Missing recording "+clip.id);
    const sound=await context.decodeAudioData(await response.arrayBuffer());
    if(sound.numberOfChannels!==1 || Math.abs(sound.duration-clip.duration)>.15)
      throw Error("Unexpected audio format or duration for "+clip.id);
  }
  return pack.bank.audio.clips.length;
}
async function browserChecks(){
  fs.mkdirSync(shots,{recursive:true});
  const harness=hostHtml();
  const {app,origin}=await server(0,harness);
  let useFileTransport=false;
  let browser;
  const failures=[];
  const expectedClips=JSON.parse(fs.readFileSync(path.join(__dirname,"audio-manifest.json"),"utf8")).clips.length;
  try{
    browser=await playwright().chromium.launch({headless:true,
      ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
    async function open(viewport,url,options={},virtual=true){
      const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:viewport.width<=400,...options});
      const p=await ctx.newPage();p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(30000);
      p.on("pageerror",err=>failures.push("page "+err.message));
      p.on("console",msg=>{if(msg.type()==="error")failures.push("console "+msg.text());});
      p.on("response",response=>{if(response.status()>=400)failures.push(response.status()+" "+response.url());});
      if(virtual){
        await p.clock.install({time:new Date("2030-01-01T10:00:00Z")});
        await p.clock.pauseAt(new Date("2030-01-01T10:00:02Z"));
      }
      const localFiles=async()=>ctx.route(origin+"/**",async route=>{
        const pathname=new URL(route.request().url()).pathname;
        if(pathname==="/test-host")return route.fulfill({body:harness,contentType:mime[".html"]});
        const file=path.resolve(web,"."+pathname.slice(base.length-1));
        if(!pathname.startsWith(base) || !file.startsWith(web+path.sep) || !fs.existsSync(file))
          return route.fulfill({status:404,body:"Missing fixture"});
        return route.fulfill({path:file,contentType:mime[path.extname(file)]});
      });
      if(useFileTransport && url.startsWith(origin))await localFiles();
      try{await p.goto(url);}catch(error){
        if(!url.startsWith(origin) || useFileTransport || !String(error).includes("ERR_NETWORK_ACCESS_DENIED"))throw error;
        // Environments which isolate browser loopback can still load the exact same
        // static files and host adapter through Playwright's local resource transport.
        useFileTransport=true;await localFiles();await p.goto(url);
        console.log("Loopback isolé : Chromium lit les fichiers de l’aperçu via Playwright.");
      }
      await p.evaluate(()=>document.fonts.ready);return {p,ctx};
    }
    async function layout(l){
      const result=await l.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,
        scrollH:document.documentElement.scrollHeight,h:innerHeight,
        badImages:[...document.images].filter(img=>img.complete && !img.naturalWidth).map(img=>img.alt)}));
      assert.ok(result.scroll<=result.w,"Horizontal overflow "+JSON.stringify(result));assert.deepEqual(result.badImages,[]);
      if(await l.locator(".stage").count())assert.ok(result.scrollH<=result.h+1,"Game does not fit "+JSON.stringify(result));
    }
    const log=(msg)=>console.log(msg);
    async function button(locator,touch=false){if(touch)await locator.tap();else await locator.click();}
    async function frozenBoard(p,frame,milliseconds){
      const snapshot=()=>frame.evaluate(()=>[document.getElementById("lives").textContent,document.getElementById("score").textContent,
        ...[...document.querySelectorAll(".train-flag")].map(flag=>flag.style.cssText)]);
      const before=await snapshot();await p.clock.runFor(milliseconds);assert.deepEqual(await snapshot(),before);
    }
    async function level(page,n){
      await page.locator("[data-dialog=levels-dialog]").click();
      await page.locator("[data-level='"+n+"']").click();
    }
    async function firstTrain(p,frame=p,touch=false,correct=true){
      await p.clock.runFor(720);
      const flag=frame.locator(".train-flag").first();
      const prompt=await flag.getAttribute("title");
      const target=await frame.evaluate(prompt=>window.TRACK_PACK.bank.grammar.filter(g=>g.courseId===11)
        .flatMap(g=>g.cards).find(c=>c.prompt===prompt)?.target,prompt);
      assert.ok(target,"Unknown clue "+prompt);
      const platforms=await frame.locator(".platform").evaluateAll(els=>els.map(el=>el.dataset.key));
      let wanted=platforms.indexOf(target);assert.ok(wanted>=0 && platforms.length===2);
      if(!correct)wanted=1-wanted;
      const point=frame.locator("[data-point='0']");
      const bounds=await point.boundingBox();assert.ok(bounds.width>=48 && bounds.height>=48);
      const before=await point.getAttribute("data-side");await button(point,touch);
      assert.notEqual(await point.getAttribute("data-side"),before,"A real tap changes the selected rail");
      if(Number(await point.getAttribute("data-side"))!==wanted)await button(point,touch);
      await p.clock.runFor(5650);
      if(correct){const boost=frame.locator("[data-action=boost]");assert.equal(await boost.isEnabled(),true);
        await button(boost,touch);await p.clock.runFor(1450);
        const score=Number((await frame.locator("#score").innerText()).replace(/\D/g,""));
        assert.ok(score>=145,"Real train did not arrive at the matching station");
        assert.match(await frame.locator("#streak").innerText(),/^1/);
        return score;
      }
      await p.clock.runFor(4580);
      assert.match(await frame.locator("#feedback").innerText(),/Quai attendu/);
      await frame.locator("[data-action=why]").click();
      assert.equal(await frame.locator("#explanation a").getAttribute("href"),"/cours/11");
      assert.equal(await frame.locator("#lives .full").count(),2);await frozenBoard(p,frame,2800);
      await frame.locator("#explanation [data-action=resume]").click();
      assert.equal(await frame.locator("#score").innerText(),"0");return 0;
    }
    async function summary(p,frame=p){
      await frame.locator("[data-action=pause]").click();
      await frozenBoard(p,frame,5200);
      await frame.locator("[data-action=finish]").click();await frame.locator(".result").waitFor();
    }
    for(const viewport of [{width:1280,height:800},{width:390,height:844},{width:320,height:640}]){
      for(const theme of ["light","dark"]){
        const {p,ctx}=await open(viewport,origin+base+"index.html?cours=11&theme="+theme);
        try{
          await layout(p);assert.equal(await p.locator("#course").inputValue(),"11");
          assert.equal(await p.locator("html").getAttribute("data-theme"),theme);
          assert.equal(await p.locator("#format").count(),0);
          assert.equal(await p.locator("[data-level='1']").isVisible(),false);
          const name=viewport.width+"-"+theme;
          if(viewport.width===320){
            const firstLook=await p.evaluate(()=>({
              cta:document.querySelector("[data-action=start]").getBoundingClientRect().bottom,
              choices:[...document.querySelectorAll(".mode strong")].map(el=>[el.clientWidth,el.scrollWidth])
            }));
            assert.ok(firstLook.cta<=viewport.height,"Jouer below the first screen: "+firstLook.cta);
            assert.ok(firstLook.choices.every(([width,scroll])=>scroll<=width+1),"Truncated skill name");
          }
          await p.screenshot({path:path.join(shots,"accueil-"+name+".png")});
          await p.locator("[data-dialog=heroes]").click();assert.equal(await p.locator("[data-hero]").count(),22);
          assert.equal(await p.locator(".ornament").count(),0);await p.locator("[data-close]:visible").click();
          await p.locator("[data-action=start]").click();await p.clock.runFor(400);
          await layout(p);const correct=viewport.width!==320 || theme!=="dark";
          await firstTrain(p,p,viewport.width<=390,correct);
          await p.screenshot({path:path.join(shots,"jeu-"+name+".png")});
          await summary(p);
          if(!correct){assert.match(await p.locator(".review").innerText(),/Quai attendu/);
            assert.equal(await p.locator(".review a").getAttribute("href"),"/cours/11");}
          await layout(p);
          if(viewport.width===320)await p.screenshot({path:path.join(shots,"bilan-"+name+".png")});
          await p.locator("[data-action=leave]").click();assert.equal(await p.locator("#course").inputValue(),"11");
          log(name+" · accueil, aiguillage, arrivée, pause et bilan");
        }finally{await ctx.close();}
      }
    }
    const {p,ctx}=await open({width:1600,height:900},origin+base+"index.html");
    try{
      for(let id=1;id<=70;id++){
        await p.goto(origin+base+"index.html?cours="+id);
        assert.equal(await p.locator("#course").inputValue(),String(id));
      }
      await level(p,1);assert.equal(await p.locator("#course").inputValue(),"");
      await p.locator("[data-mode=vocab]").click();await level(p,7);
      await p.locator("[data-dialog=heroes]").click();await p.locator("[data-hero=sam]").click();
      assert.match(await p.locator(".hero-pick").innerText(),/Sam/);
      assert.equal(await p.locator(".options summary").count(),0);await p.locator("[data-action=start]").click();
      await p.clock.runFor(1300);assert.equal(await p.locator(".point").count(),3);assert.equal(await p.locator(".platform").count(),4);
      assert.equal(await p.locator(".skill-tag").innerText(),"Vocabulaire");assert.ok(await p.locator(".context").isVisible());
      await p.keyboard.press("h");await p.clock.runFor(120);assert.ok(await p.locator(".forecast").isVisible());
      assert.equal(await p.locator("[data-action=signal]").isDisabled(),true);
      const switch2=p.locator("[data-point='1']"),before=await switch2.getAttribute("data-side");
      await p.keyboard.press("2");assert.notEqual(await switch2.getAttribute("data-side"),before);
      await p.keyboard.press("ArrowRight");assert.equal(await p.locator(".point:focus").count(),1);
      const focused=p.locator(".point:focus"),left=await focused.getAttribute("data-side");
      await p.keyboard.press("Space");assert.notEqual(await focused.getAttribute("data-side"),left);
      await p.clock.runFor(5500);await layout(p);await p.screenshot({path:path.join(shots,"reseau-quatre-gares.png")});
      await p.setViewportSize({width:320,height:640});await p.clock.runFor(120);await layout(p);
      assert.equal(await p.locator(".destination:visible").count(),4);
      const docks=await p.locator(".destination").evaluateAll(els=>els.map(el=>({
        text:el.innerText,width:el.clientWidth,scroll:el.scrollWidth,font:parseFloat(getComputedStyle(el.querySelector("strong")).fontSize)})));
      assert.ok(docks.every(d=>d.text.length>1 && d.width>=100 && d.scroll<=d.width && d.font>=13));
      await p.screenshot({path:path.join(shots,"vocabulaire-b2plus-320.png")});
      await p.setViewportSize({width:844,height:390});await p.clock.runFor(100);await layout(p);
      await p.locator("[data-action=pause]").click();await p.locator("[data-action=leave]").click();
      await p.locator("[data-mode=audio]").click();await level(p,1);
      await p.locator("[data-action=start]").click();await p.clock.runFor(1200);
      assert.ok(await p.locator("[data-listen]").isVisible());await p.locator("[data-listen]").click();
      await p.locator("[data-tool=sound]").click();assert.equal(await p.locator("[data-action=text]").getAttribute("aria-pressed"),"true");
      assert.doesNotMatch(await p.locator(".train-text").innerText(),/Annonce en cours/);
      assert.equal(await p.evaluate(decodeRecordings),expectedClips);
      assert.equal(await p.evaluate(async()=>{
        const artwork=Object.values(window.TRACK_PACK.art);
        for(const url of artwork){const img=new Image();img.src=url;await img.decode();}
        return artwork.length;
      }),57);
      log("70 liens de cours, 4 quais lisibles à 320 px, pouvoir de Sam, clavier, paysage, "+expectedClips+" MP3 et 57 illustrations décodés");
      await p.locator("[data-action=pause]").click();await p.locator("[data-action=leave]").click();
      await p.locator("[data-tool=sound]").click();
      await p.evaluate(()=>{
        const probe=window.voiceProbe={urls:[],deviceVoices:0};
        Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class{constructor(text){this.text=text;}}});
        Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>[],cancel(){},speak(){probe.deviceVoices++;}}});
        HTMLMediaElement.prototype.play=function(){
          probe.urls.push(this.getAttribute("src"));probe.player=this;
          return Promise.resolve();
        };
      });
      await p.locator("[data-action=start]").click();await p.clock.runFor(950);
      const transcript=await p.evaluate(()=>{
        const pack=window.TRACK_PACK;
        return pack.bank.audio.clips.find(c=>pack.audio[c.id]===window.voiceProbe.urls[0]).transcript;
      });
      assert.equal(await p.locator(".prompt").getAttribute("lang"),"fr");
      await p.locator("[data-listen]").click();
      await p.clock.runFor(1000);
      assert.equal(await p.locator(".context").innerText(),"Transcription de l’annonce");
      assert.equal(await p.locator(".prompt").innerText(),transcript);
      await p.evaluate(()=>window.voiceProbe.player.dispatchEvent(new Event("playing")));
      assert.equal(await p.locator(".prompt").getAttribute("lang"),"fr");
      await p.evaluate(()=>window.voiceProbe.player.dispatchEvent(new Event("error")));
      assert.equal(await p.locator(".prompt").innerText(),transcript);
      await p.locator("[data-listen]").click();await p.clock.runFor(1250);
      assert.equal(await p.locator(".prompt").innerText(),transcript);
      await p.locator("[data-listen]").click();
      const attempts=await p.evaluate(()=>window.voiceProbe.urls);
      assert.equal(attempts.length,3);assert.equal(new Set(attempts).size,1);
      await p.evaluate(()=>window.voiceProbe.player.dispatchEvent(new Event("playing")));
      assert.equal(await p.locator(".context").count(),0);
      await p.locator("[data-action=pause]").click();await p.locator("[data-action=leave]").click();
      await p.evaluate(()=>{
        const files=window.TRACK_PACK.audio;
        for(const id of Object.keys(files))Object.defineProperty(files,id,{configurable:true,get(){
          window.voiceProbe.missing=id;return undefined;
        }});
      });
      await p.locator("[data-action=start]").click();await p.clock.runFor(950);
      assert.equal(await p.locator(".context").innerText(),"Transcription de l’annonce");
      assert.equal(await p.locator(".prompt").innerText(),await p.evaluate(()=>
        window.TRACK_PACK.bank.audio.clips.find(c=>c.id===window.voiceProbe.missing).transcript));
      assert.equal(await p.evaluate(()=>window.voiceProbe.deviceVoices),0);
      log("MP3 lent, illisible ou absent · transcription exacte, reprise de la prise d’origine et aucun appel à la voix de l’appareil");
    }finally{await ctx.close();}

    const trial=await open({width:320,height:640},origin+base+"index.html?cours=11");
    try {
      const {p}=trial;
      await p.locator("[data-action=start]").click();await p.clock.runFor(550);
      for(let missed=1;missed<=3;missed++){
        const prompt=await p.locator(".train-flag").first().getAttribute("title");
        const target=await p.evaluate(text=>window.TRACK_PACK.bank.grammar.filter(g=>g.courseId===11).flatMap(g=>g.cards).find(c=>c.prompt===text).target,prompt);
        const keys=await p.locator(".platform").evaluateAll(els=>els.map(el=>el.dataset.key));
        const wrong=1-keys.indexOf(target),point=p.locator("[data-point='0']");
        assert.ok([0,1].includes(wrong));
        if(Number(await point.getAttribute("data-side"))!==wrong)await point.tap();
        await p.clock.runFor(10100);
        if(missed<3)assert.equal(await p.locator("#lives .full").count(),3-missed);
      }
      assert.match(await p.locator(".result").innerText(),/Troisième erreur/);
      assert.equal(await p.locator(".review li").count(),3);
      await p.locator("[data-action=leave]").click();await level(p,1);await p.locator("[data-mode=audio]").click();
      const themeCount=await p.evaluate(()=>new Set(window.TRACK_PACK.bank.audio.groups.filter(g=>g.min===1).map(g=>g.theme)).size);
      const starts=new Set();
      for(let i=0;i<themeCount;i++){
        if(i===5){await p.reload();await p.locator("[data-mode=audio]").click();await level(p,1);}
        await p.locator("[data-action=start]").click();await p.clock.runFor(450);
        const theme=await p.evaluate(()=>JSON.parse(localStorage.getItem("eq:mind-the-track:1:guest")).openings[1].at(-1));
        assert.ok(!starts.has(theme));starts.add(theme);
        assert.ok((await p.locator("#line-name").innerText()).includes("?"));
        await p.locator("[data-action=pause]").click();await p.locator("[data-action=leave]").click();
      }
      await level(p,7);await p.locator(".options summary").click();await p.locator("#transcript").check();
      await p.locator("[data-action=start]").click();await p.clock.runFor(550);
      await layout(p);assert.ok((await p.locator(".prompt").innerText()).split(" ").length>=5);
      assert.ok(await p.locator("[data-action=signal]").isVisible());
      await p.screenshot({path:path.join(shots,"ecoute-avancee-320.png")});
      log("Trois erreurs jouées jusqu’au bilan, "+starts.size+" ouvertures A1 distinctes avec rechargement, transcription avancée à 320 px.");
    } finally {await trial.ctx.close();}

    for(const mode of ["guest","account","classroom"]){
      const {p,ctx}=await open({width:900,height:750},origin+"/test-host?mode="+mode);
      try{
        const frame=p.frames().find(f=>f.url().includes("index.html"));assert.ok(frame);
        {
          await frame.locator("[data-dialog=heroes]").click();
          assert.equal(await frame.locator("[data-hero]").count(),22);
          assert.equal(await frame.locator("#heroes .ornament").count(),mode==="account"?22:0);
          await frame.locator("[data-close]:visible").click();
          if(mode==="account"){
            await p.evaluate(()=>window.configure({ownedOrnaments:[]}));
            await frame.locator("[data-dialog=heroes]").click();assert.equal(await frame.locator(".ornament").count(),0);
            await frame.locator("[data-close]:visible").click();
            await p.evaluate(()=>window.configure());
          }
          await frame.locator("[data-action=start]").click();
        }
        await frame.locator(".stage").waitFor();await firstTrain(p,frame);
        if(mode==="account"){
          await frame.locator("[data-action=signal]").click();
          await p.clock.runFor(100);assert.match(await frame.locator("#power-state").innerText(),/ralenti/);
        }
        await summary(p,frame);
        await p.waitForFunction(()=>window.testLog.some(m=>m.type==="finish"));
        if(mode==="classroom")assert.deepEqual(await p.evaluate(()=>window.testAnswers),[true]);
        if(mode==="account"){
          assert.match(await frame.locator(".receipt").innerText(),/9 XP · \+1 or/);
          assert.ok(await p.evaluate(()=>window.testLog.find(m=>m.type==="finish").events.some(e=>e[1]==="signal")));
        }
        const events=await p.evaluate(()=>window.testLog.map(m=>m.type));
        for(const type of ["ready","configured","begin","layout","answer","finish"])assert.ok(events.includes(type));
        if(mode==="guest"){
          await frame.locator("[data-action=again]").click();await frame.locator(".stage").waitFor();
          await p.evaluate(()=>window.hostSend("return-to-setup",{}));
          await frame.locator(".ticket").waitFor();assert.ok(await p.evaluate(()=>window.testLog.some(m=>m.type==="abandon")));
        }
        log("Pont "+mode+" · collection et événements vérifiés");
      }finally{await ctx.close();}
    }
    const file=pathToFileURL(path.join(out,"Mind-The-Track.html")).href;
    const local=await open({width:390,height:844},file,{offline:true});
    try{
      await local.p.locator("[data-dialog=heroes]").click();
      await local.p.locator("[data-hero=juno]").tap();assert.match(await local.p.locator(".hero-pick").innerText(),/Espace-trains/);
      await local.p.locator("[data-mode=audio]").click();await local.p.locator("[data-action=start]").click();
      await local.p.clock.runFor(1200);await layout(local.p);
      assert.equal(await local.p.locator(".train-flag").first().getAttribute("title"),"Réécouter l’annonce");
      await local.p.locator("[data-action=signal]").tap();await local.p.clock.runFor(100);
      assert.match(await local.p.locator("#power-state").innerText(),/Départ retenu/);
      const src=await local.p.evaluate(()=>Object.values(window.TRACK_PACK.audio)[0]);assert.ok(src.startsWith("data:audio/mpeg"));
      assert.ok(await local.p.locator("[data-listen]").isVisible());
      assert.equal(await local.p.evaluate(()=>performance.getEntriesByType("resource").some(r=>/^https?:/.test(r.name))),false);
      assert.equal(await local.p.evaluate(decodeRecordings),expectedClips);
      log("HTML autonome joué en file://, réseau désactivé et "+expectedClips+" MP3 intégrés décodés");
    }finally{await local.ctx.close();}
    const benchmark=await open({width:320,height:640},origin+base+"index.html",{},false);
    try{
      await benchmark.p.locator("[data-mode=vocab]").click();await level(benchmark.p,7);
      await benchmark.p.locator("[data-action=start]").click();await benchmark.p.locator(".train-flag").first().waitFor();
      const sample=await benchmark.p.evaluate(()=>new Promise(resolve=>{
        let last=0;const frames=[];
        function frame(time){
          if(last)frames.push(time-last);last=time;
          if(frames.length<150){requestAnimationFrame(frame);return;}
          frames.sort((a,b)=>a-b);
          resolve({median:frames[75].toFixed(1),p95:frames[142].toFixed(1)});
        }
        requestAnimationFrame(frame);
      }));
      log("Animation en temps réel à 320 px sur ce poste, 150 images : médiane "+sample.median+" ms, 95e centile "+sample.p95+" ms.");
    }finally{await benchmark.ctx.close();}
    assert.deepEqual(failures,[]);log("Aucune erreur console, page ou HTTP.");
  }finally{await browser?.close();app.close();}
}
if(process.argv.includes("--serve")){
  const index=process.argv.indexOf("--port");
  server(index===-1?4187:Number(process.argv[index+1])).then(({origin})=>console.log("Mind the Track! "+origin+base+"index.html")).catch(e=>{console.error(e);process.exitCode=1;});
}else browserChecks().catch(e=>{console.error(e);process.exitCode=1;});
