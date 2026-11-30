// Bake hand-drawn animation cels into the runtime's shared 256 × 256 registration.
// Run from any directory after updating the paired plates in animation-art/first-crew.
import sharp from "sharp";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdir } from "node:fs/promises";


const source = new URL("./animation-art/first-crew/", import.meta.url);

const plates = [["maya", "sam"], ["k7", "rowan"], ["silex", "atlas"]];
const side = 256;
const ground = 236;

// Pelvis coordinates within the ink bounds, marked on each drawing. The same
// point is attached to the runner in every pose, including the airborne ones.
const registration = {
  maya:  {torso:119, hips:[[.48,.56],[.51,.55],[.55,.56],[.56,.57],[.48,.55],[.53,.56],[.55,.52],[.56,.59]]},
  sam:   {torso:115, hips:[[.48,.54],[.51,.54],[.56,.53],[.55,.58],[.46,.54],[.53,.54],[.56,.54],[.55,.58]]},
  k7:    {torso:133, hips:[[.44,.62],[.43,.62],[.47,.60],[.48,.68],[.44,.61],[.46,.61],[.52,.59],[.45,.65]]},
  rowan: {torso:119, hips:[[.47,.56],[.49,.53],[.50,.54],[.48,.63],[.43,.56],[.45,.53],[.54,.53],[.46,.64]]},
  silex: {torso:121, hips:[[.48,.60],[.55,.59],[.54,.58],[.51,.65],[.48,.59],[.54,.58],[.58,.58],[.50,.65]]},
  atlas: {torso:113, hips:[[.46,.55],[.46,.52],[.54,.51],[.49,.62],[.46,.53],[.49,.53],[.55,.50],[.49,.59]]},
};
function smooth(value) {
  const t = Math.max(0, Math.min(1, value));
  return t*t*(3 - 2*t);
}

async function register(cel, id, phase) {
  const {data,info:{width,height}} = await sharp(cel).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {torso,hips} = registration[id];
  const [pivotX,pivotY] = hips[phase];
  const nearAhead = [true,true,false,false,false,false,true,true][phase];
  // A cool shadow follows the *far* thigh and shoe throughout the full cycle.
  // On the second contact the lit boot is behind, emerging from the hip.
  for (let y=0;y<height;y++) {
    const below = smooth((y/height - pivotY + .045)/.15);
    if (!below) continue;
    for (let x=0;x<width;x++) {
      const offset=(y*width+x)*4;
      if (!data[offset+3]) continue;
      if (id==="silex" && data[offset] > data[offset+1]*1.65 && data[offset+1]>data[offset+2]*1.7 && y/height < pivotY+.19) continue;
      const front = smooth((x/width-pivotX+.05)/.12);
      const far = nearAhead ? 1-front : front;
      const factor = 1 + below * ((1-far)*.065 - far*.29);
      const tint = below * far;
      data[offset]=Math.min(255,data[offset]*factor + 4*tint);
      data[offset+1]=Math.min(255,data[offset+1]*factor + 5*tint);
      data[offset+2]=Math.min(255,data[offset+2]*factor + 12*tint);
    }
  }
  const upperScale = Math.min(torso/(height*pivotY), 120/(width*pivotX), 120/(width*(1-pivotX)));
  const headY = [21,28,18,14][phase%4];
  const planted = phase%4!==3;
  const last = planted ? ground : ground-13;
  const pelvisY=headY+height*pivotY*upperScale;
  const targetWidth=Math.round(width*upperScale);
  const targetHeight=last-headY+1;
  const hipSource=Math.round(height*pivotY);
  const hipOutput=Math.round(pelvisY-headY);
  // Preserve the proportions of the face, shoulders, and costume. Registration
  // below the belt absorbs small differences in the hand-drawn limb length.
  const chunks=await Promise.all([
    sharp(data,{raw:{width,height,channels:4}}).extract({left:0,top:0,width,height:hipSource})
      .resize(targetWidth,hipOutput,{fit:"fill"}).png().toBuffer(),
    sharp(data,{raw:{width,height,channels:4}}).extract({left:0,top:hipSource,width,height:height-hipSource})
      .resize(targetWidth,targetHeight-hipOutput,{fit:"fill"}).png().toBuffer(),
  ]);
  const left=Math.round(128-targetWidth*pivotX);
  const registered = await sharp({create:{width:side,height:side,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
    .composite([{input:chunks[0],left,top:headY},{input:chunks[1],left,top:headY+hipOutput}])
    .raw().toBuffer();
  return registered;
}

export async function firstCrewCycleArt() {
  const heroes = {};
  for (const pair of plates) {
    const cels = await celsFromPlate(pair);
    for (const [i,id] of pair.entries()) {
      heroes[id] = {
        contact: await register(cels[i*8], id, 0),
        rear: await register(cels[i*8+4], id, 4),
      };
    }
  }
  return heroes;
}

export async function bakeFirstCrew() {
  const { bakeRunCycles } = await import("./bake-run-cycles.mjs");
  await bakeRunCycles(plates.flat());
}

// The original cels use the complete character. Find the connected silhouette so
// a cape in the neighbouring cel cannot leave antialiasing specks on this one.
function silhouette(input, width, height) {
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let biggest = [];
  for (let seed = 0; seed < visited.length; seed++) {
    if (visited[seed] || input[seed * 4 + 3] <= 5) continue;
    let count = 1, head = 0;
    queue[0] = seed;
    visited[seed] = 1;
    while (head < count) {
      const at = queue[head++];
      const x = at % width, y = Math.floor(at / width);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, next = ny * width + nx;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height || visited[next] || input[next * 4 + 3] <= 5) continue;
        visited[next] = 1;
        queue[count++] = next;
      }
    }
    if (count > biggest.length) biggest = queue.slice(0, count);
  }
  if (biggest.length < width * height * .05) throw Error("Missing character silhouette");
  const clean = Buffer.alloc(input.length);
  let left = width, top = height, right = 0, bottom = 0;
  for (const at of biggest) {
    input.copy(clean, at * 4, at * 4, at * 4 + 4);
    const x = at % width, y = Math.floor(at / width);
    left = Math.min(x, left); top = Math.min(y, top);
    right = Math.max(x, right); bottom = Math.max(y, bottom);
  }
  return sharp(clean, {raw: {width, height, channels: 4}}).extract({
    left, top, width: right-left+1, height: bottom-top+1,
  }).png().toBuffer();
}

async function celsFromPlate(pair) {
  const file = fileURLToPath(new URL(pair.join("-") + ".webp", source));
  const metadata = await sharp(file).metadata();
  const cels = [];
  for (let i = 0; i < 16; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const left = Math.round(col * metadata.width / 4), top = Math.round(row * metadata.height / 4);
    const width = Math.round((col+1) * metadata.width / 4) - left;
    const height = Math.round((row+1) * metadata.height / 4) - top;
    const artwork = await sharp(file).extract({left,top,width,height}).ensureAlpha().raw().toBuffer();
    cels.push(await silhouette(artwork,width,height));
  }
  return cels;
}

if (process.argv.includes("--review-grid")) {
  const folder = new URL("../../output/word-run/qa/", import.meta.url);
  await mkdir(folder,{recursive:true});
  for (const pair of plates) {
    const cels = await celsFromPlate(pair);
    for (let hero = 0; hero < 2; hero++) {
      const tiles = [];
      for (let i = 0; i < 8; i++) {
        const {width,height} = await sharp(cels[hero*8+i]).metadata();
        const lines = [];
        for (let n = 1; n < 10; n++) {
          lines.push(`<path d="M${n*20} 0v200M0 ${n*20}h200" stroke="${n===5?'black':'#1e81a8'}" opacity=".42" stroke-width=".7"/>`);
        }
        const png = await sharp(cels[hero*8+i]).resize(200,200,{fit:"fill"}).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">${lines.join("")}</svg>`)}]).png().toBuffer();
        tiles.push({input:png,left:(i%4)*202,top:Math.floor(i/4)*202});
        console.log(pair[hero],i,width,height);
      }
      await sharp({create:{width:808,height:404,channels:3,background:"#f5f0e8"}}).composite(tiles).png().toFile(fileURLToPath(new URL("registration-"+pair[hero]+".png",folder)));
    }
  }
}
else if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await bakeFirstCrew();
}
