import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { ART } from "./art-manifest.mjs";
import { compileGrammar, compileVocabulary, wordFilter } from "./curriculum-bank.mjs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
export const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here,"../..");
export const web = path.join(root,"public/essais/mind-the-track");
export const output = path.join(root,"output/mind-the-track");
const read = p => fs.readFileSync(p,"utf8");
const modules = new Map();

// Execute the same pure course and game data modules as the site, including its @/ alias.
function projectModule(file) {
  const full = path.resolve(root,file.endsWith(".ts") ? file : file+".ts");
  if (modules.has(full)) return modules.get(full);
  const compiled = ts.transpileModule(read(full),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  const mod={exports:{}};
  const resolve = id => id.startsWith("@/") ? projectModule(id.slice(2)) :
    id.startsWith(".") ? projectModule(path.resolve(path.dirname(full),id)) : require(id);
  new Function("require","module","exports",compiled.outputText)(resolve,mod,mod.exports);
  modules.set(full,mod.exports);
  return mod.exports;
}

export function extractBank() {
  const {paliers}=projectModule("lib/courses/data");
  const {getCourseMetadata}=projectModule("lib/courses/metadata");
  const {grammarDrills}=projectModule("lib/games/words/grammar-drills");
  const {vocabularyTopics}=projectModule("lib/games/words/vocabulary-topics");
  const allowed=wordFilter(read(path.join(root,"lib/games/words/inappropriate-words.txt")));
  const courses=paliers.flatMap(p=>p.courses.filter(c=>c.id<=70).map(c=>({
    id:c.id,title:c.title,chapter:p.id,summary:getCourseMetadata(c.id).summary,
  }))).sort((a,b)=>a.id-b.id);
  const audio=JSON.parse(read(path.join(here,"audio-manifest.json")));
  const takes=JSON.parse(read(path.join(here,"audio/takes.json")));
  audio.clips=audio.clips.filter(c=>[c.text,c.transcript,c.why,c.target].every(allowed));
  for (const clip of audio.clips) {
    const take=takes[clip.id];
    if (Boolean(clip.master)===Boolean(clip.voice) || take?.text!==clip.text ||
        take.source!==(clip.master || "fishaudio-drama-3") || take.voice!==clip.voice ||
        !/^[0-9a-f]{64}$/.test(take.sha256) || !Number.isFinite(take.duration) || take.duration<=0.18 || take.duration>=12)
      throw Error("Recording source, voice, text or duration differs for "+clip.id);
    clip.duration=take.duration;
    clip.sha256=take.sha256;
  }
  audio.groups=audio.groups.map(g=>({...g,targets:g.targets.filter(t=>audio.clips.some(c=>c.group===g.id && c.target===t))}))
    .filter(g=>g.targets.length>=2);
  return {courses,grammar:compileGrammar(grammarDrills,courses,allowed),
    vocabulary:compileVocabulary(vocabularyTopics,allowed),topicCount:vocabularyTopics.length,audio,
    anchors:projectModule("lib/shop/ornament-anchors").CHARACTER_ORNAMENT_ANCHORS};
}

async function bundle() {
  const {webpack}=require("next/dist/compiled/webpack/webpack");
  const compiler=webpack({mode:"production",context:here,entry:"./main.mjs",target:["web","es2020"],
    output:{path:web,filename:"track.js"},devtool:false,optimization:{minimize:false},
    performance:{hints:false},cache:false});
  await new Promise((resolve,reject)=>compiler.run((err,stats)=>compiler.close(closeError=>{
    if (err || closeError || stats?.hasErrors()) reject(err || closeError || Error(stats.toString({all:false,errors:true})));
    else resolve();
  })));
  return read(path.join(web,"track.js"));
}

const url=(buffer,mime)=>"data:"+mime+";base64,"+buffer.toString("base64");
const safe=value=>JSON.stringify(value).replace(/</g,"\\u003c");
const hash=text=>createHash("sha256").update(text).digest("hex").slice(0,10);

export function recordingBytes(clip) {
  const bytes=fs.readFileSync(path.join(here,"audio",clip.id+".mp3"));
  if (createHash("sha256").update(bytes).digest("hex")!==clip.sha256)
    throw Error("Recording checksum differs for "+clip.id);
  return bytes;
}

async function build() {
  fs.mkdirSync(web,{recursive:true}); fs.mkdirSync(output,{recursive:true});
  const audioDir=path.join(web,"audio"); fs.mkdirSync(audioDir,{recursive:true});
  const bank=extractBank();
  const clips=bank.audio.clips.map(clip=>({clip,bytes:recordingBytes(clip)}));
  // Publish the exact card selection and recording durations used for server replay.
  const {courses,grammar,vocabulary,audio}=bank;
  fs.writeFileSync(path.join(here,"replay-bank.json"),JSON.stringify({courses,grammar,vocabulary,audio})+"\n");
  const webArt={},inlineArt={},webAudio={},inlineAudio={};
  for (const [key,asset] of Object.entries(ART)) {
    const source=path.join(root,"public",asset);
    if (key === "cover") {
      webArt[key] = "../../" + asset;
      inlineArt[key] = url(fs.readFileSync(source), "image/webp");
      continue;
    }
    const bound=key.startsWith("face-") ? 144 : key.startsWith("sil-") || key.startsWith("power-") ? 290 :
      key.startsWith("mode-") ? 550 : 1440;
    const optimized=await sharp(source).resize({width:bound,height:bound,fit:"inside",withoutEnlargement:true})
      .webp({quality:79}).toBuffer();
    const artDir=path.join(web,"art");
    fs.mkdirSync(artDir,{recursive:true});
    fs.writeFileSync(path.join(artDir,key+".webp"),optimized);
    webArt[key]="./art/"+key+".webp?v="+hash(optimized);
    inlineArt[key]=url(optimized,"image/webp");
  }
  for (const {clip:{id,sha256},bytes} of clips) {
    fs.writeFileSync(path.join(audioDir,id+".mp3"),bytes);
    webAudio[id]="./audio/"+id+".mp3?v="+sha256.slice(0,10);
    inlineAudio[id]=url(bytes,"audio/mpeg");
  }
  const css=read(path.join(root,"public/game-ui/launch.css"))+"\n"+read(path.join(here,"style.css"));
  let standaloneCss=css;
  for (const font of ["display","text"]) {
    const src=path.join(root,"public/essais/word-run/art",font+".woff2");
    fs.copyFileSync(src,path.join(web,"art",font+".woff2"));
    standaloneCss=standaloneCss.replace("./art/"+font+".woff2",url(fs.readFileSync(src),"font/woff2"));
  }
  const license=read(path.join(root,"public/essais/word-run/art/OFL.txt"));
  fs.writeFileSync(path.join(web,"art/OFL.txt"),license);
  fs.writeFileSync(path.join(web,"style.css"),css);
  const js=await bundle();
  function html(offline) {
    const setup={bank,art:offline?inlineArt:webArt,audio:offline?inlineAudio:webAudio,offline};
    return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark"><link rel="icon" href="data:,">
<title>Mind the Track! · Aiguillage Express · English Quest</title>
${offline ? "<style>"+standaloneCss+"</style>" : '<link rel="stylesheet" href="./style.css?v='+hash(css)+'">'}
</head><body><main id="signal-box"></main><script>window.TRACK_PACK=${safe(setup)};</script>
${offline ? "<script>"+js.replace(/<\/script/gi,"<\\/script")+"</script>" : '<script defer src="./track.js?v='+hash(js)+'"></script>'}
${offline ? '<script type="text/plain" id="font-licence">'+license+'</script>' : ""}
</body></html>`;
  }
  fs.writeFileSync(path.join(web,"index.html"),html(false));
  const file=path.join(output,"Mind-The-Track.html");
  fs.writeFileSync(file,html(true));
  console.log(`Mind the Track! · ${bank.courses.length} cours · ${bank.topicCount} groupes / ${bank.vocabulary.length} entrées · ${Object.keys(webAudio).length}/${bank.audio.clips.length} MP3 · ${Object.keys(webArt).length} WebP · HTML autonome ${(fs.statSync(file).size/1e6).toFixed(2)} Mo`);
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await build();
