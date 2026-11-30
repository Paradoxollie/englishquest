const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const fs = require("node:fs/promises"), path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../../public/essais/word-run");
const origin = "https://word-run.test";
const output = process.env.WORD_RUN_SCENERY_DIR;
const phases = [203, 5833, 38600];
const fixture = `<!doctype html><style>*{box-sizing:border-box}body{margin:0}
#stage{position:relative;height:100vh;width:100vw}canvas{position:absolute;inset:0;width:100%;height:100%}
[hidden]{display:none!important}</style><div id="stage"><canvas id="landscape-canvas"></canvas><canvas id="game-canvas"></canvas><canvas id="fx-canvas"></canvas></div>
<script type="module">import {createRenderer} from "./graphics.mjs";import {createRun,BIOMES} from "./engine.mjs";
import {getPanorama} from "./scenery.mjs";import {WORD_RUN_BANK} from "./bank-data.mjs";
window.game={renderer:createRenderer(document.querySelector("#game-canvas"),document.querySelector("#fx-canvas")),getPanorama,
biomes:BIOMES,run:createRun({character:"maya",bank:WORD_RUN_BANK})};</script>`;

async function render(browser, mode, width, height) {
  const page = await browser.newPage({ viewport:{width,height} });
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route(origin + "/**", async route => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (!name) return route.fulfill({ contentType:"text/html", body:fixture });
    const file = path.join(name.startsWith("art/") || name.startsWith("vendor/") ? root : __dirname, name);
    await route.fulfill({ contentType:name.endsWith("webp")?"image/webp":"text/javascript", body:await fs.readFile(file) });
  });
  await page.goto(origin);
  await page.waitForFunction(mode=>window.game && stage.dataset.renderer===mode,mode);
  const views = [];
  for(let i=0;i<4;i++) {
    for(const x of phases) {
      const current = await page.evaluate(async ({i,x})=>{
        const {run,biomes,renderer,getPanorama}=game;
        run.biomeIndex=i;
        await getPanorama(biomes[i]).decode();
        run.worldBanner=null;
        run.props=[];run.enemies=[];run.items=[];run.trackGaps=[];run.platforms=[];
        run.player.x=x;run.player.y=450;
        for(let j=0;j<8;j++)renderer.draw(run);
        const canvas=document.querySelector("#game-canvas");
        const probe=document.createElement("canvas");probe.width=180;probe.height=200;
        const ctx=probe.getContext("2d",{willReadFrequently:true});
        function pixels(layer) {
          ctx.clearRect(0,0,180,200);ctx.drawImage(layer,0,0,180,200);
          return ctx.getImageData(0,0,180,200).data;
        }
        const foreground=pixels(canvas),panorama=pixels(document.querySelector("#landscape-canvas"));
        const rows=[];
        for(let y=55;y<198;y++) {
          let nonTransparent=0,avg=[0,0,0],background=[0,0,0],min=[255,255,255],max=[0,0,0];
          for(let k=85;k<169;k++) {
            const p=(y*180+k)*4;
            if(foreground[p+3]>64)nonTransparent++;
            for(let c=0;c<3;c++){
              avg[c]+=foreground[p+c];background[c]+=panorama[p+c];
              min[c]=Math.min(min[c],foreground[p+c]);max[c]=Math.max(max[c],foreground[p+c]);
            }
          }
          rows.push({y,covered:nonTransparent/84,rgb:avg.map(n=>Math.round(n/84)),bg:background.map(n=>Math.round(n/84)),span:Math.max(...max.map((v,c)=>v-min[c]))});
        }
        const first=rows.find(r=>r.covered>.95);
        return {id:biomes[i].id,x,first,rows};
      },{i,x});
      assert.ok(current.first, current.id + ": the track is drawn");
      // With no other objects in this span, the first opaque geometry must be
      // the light-colored platform rim. Canvas gives it a thin ink outline.
      const rim = mode === "webgl" ? current.first : current.rows.find(row => row.y === current.first.y + 2);
      assert.ok(Math.max(...rim.rgb) > 125, current.id + ": a dark layer covers the panorama above the rim");
      const behind = current.rows.find(row => row.y === current.first.y - 2);
      assert.ok(behind.covered < .1 && Math.max(...behind.bg) > 30, current.id + ": backdrop visible next to the track");
      views.push(current);
      if(output && x===phases[0])await page.screenshot({path:path.join(output,[mode,width,current.id].join("-")+".jpg")});
    }
  }
  assert.deepEqual(errors,[]);
  if(output)await fs.writeFile(path.join(output,[mode,width].join("-")+".json"),JSON.stringify(views));
  console.log("PASS", mode, width+"x"+height, views.length, "scene intersections along the track");
  await page.close();
}
(async()=>{
  if(output)await fs.mkdir(output,{recursive:true});
  for(const mode of ["2d","webgl"]){
    const browser=await chromium.launch({args:mode==="2d"?["--disable-webgl"]:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
    try{for(const [w,h]of [[390,700],[960,500]])await render(browser,mode,w,h);}finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
