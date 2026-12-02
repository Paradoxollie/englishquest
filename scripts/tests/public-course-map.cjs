const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const jpg = (kind,bytes) => {
  const b64=bytes.toString("base64");
  for(let i=0;i<b64.length;i+=16000)console.log("VIEW_"+kind+"_"+String(i/16000).padStart(3,"0")+" "+b64.slice(i,i+16000));
};
async function run(){
 const app="https://englishquest-omega.vercel.app";
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  let bad=0;
  page.on("pageerror",e=>{bad++; console.error(e.message)});
  await page.goto(app+"/tous-les-cours/parcours",{waitUntil:"domcontentloaded"});
  const map=page.locator(".eq-map");
  await map.waitFor();
  const portraits=map.locator("[data-course-art]");
  assert.equal(await portraits.count(),70);
  for(let i=0;i<70;i++){
    const stamp=portraits.nth(i);
    await stamp.scrollIntoViewIfNeeded();
    await stamp.locator("img").evaluate(async img=>await img.decode());
    const sizes=await stamp.evaluate(s=>{
      const img=s.querySelector("img"),a=s.getBoundingClientRect(),b=img.getBoundingClientRect();
      return {id:Number(s.dataset.courseArt),width:img.naturalWidth,height:img.naturalHeight,
        col:Math.round((a.left-b.left)/a.width),row:Math.round((a.top-b.top)/a.height),
        box:a.width,inside:s.closest("button").getBoundingClientRect().width,src:new URL(img.src).pathname};
    });
    const offset=(sizes.id-1)%10;
    assert.equal(sizes.col,offset%5);assert.equal(sizes.row,Math.floor(offset/5));
    assert.equal(sizes.width,640);assert.equal(sizes.height,256);
    assert.ok(sizes.box>30 && sizes.box <= sizes.inside);
    assert.equal(sizes.src,"/art/parcours/missions-"+Math.ceil(sizes.id/10)+".webp");
  }
  for(const image of await map.locator(".eq-map-track > img").all()){
    await image.scrollIntoViewIfNeeded();await image.evaluate(i=>i.decode());
  }
  for(const [name,w,h] of [["MOBILE",390,844],["DESKTOP",1280,820]]){
    await page.setViewportSize({width:w,height:h});
    await page.locator("#chapitre-1").evaluate(s=>window.scrollTo(0,s.getBoundingClientRect().top+window.scrollY-80));
    await page.waitForTimeout(300);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth+2));
    jpg(name,await page.screenshot({type:"jpeg",quality:67,animations:"disabled"}));
  }
  assert.equal(bad,0);
  console.log("PASS All 70 actual map crops matched their mission, including the reordered chapter. Seven landscapes decoded on the public alias.");
  await page.close();
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
