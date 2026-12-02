const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict"),esbuild=require("esbuild"),React=require("react");
const from=require("react-dom/server").renderToStaticMarkup;
const root=process.cwd();
const realResolve=Module._resolveFilename,realLoad=Module._load;
Module._resolveFilename=function(id,...args){return realResolve.call(this,id.startsWith("@/")?path.join(root,id.slice(2)):id,...args)};
Module._load=function(id,...args){
  if(id==="next/link")return function Link({children,...props}){return React.createElement("a",props,children)};
  if(id==="next/image")return function NextImage({fill,unoptimized,priority,quality,...props}){return React.createElement("img",props)};
  return realLoad.call(this,id,...args);
};
for(const ext of [".ts",".tsx"])require.extensions[ext]=function(mod,file){
  const source=fs.readFileSync(file,"utf8");
  mod._compile(esbuild.transformSync(source,{loader:ext.slice(1),jsx:"automatic",format:"cjs",target:"node22"}).code,file);
};
require.extensions[".css"]=function(mod){mod.exports={__esModule:true,default:new Proxy({},{get:(_,k)=>String(k)})}};
const {AdventureMap}=require(path.join(root,"components/quest/adventure-map.tsx"));
const numbers=Array.from({length:70},(_,i)=>i+1);
numbers.splice(40,4,44,41,42,43);
const items=["ailes-plume-encre","ailes-cuivre-steampunk","aura-electrique-studio","ailes-phenix-solaire","ailes-aurore-boreale","ailes-halo-astral"];
const kinds=["ink","copper","electric","phoenix","aurora","astral"];
function show(current,item,logged=true){
  const index=current===null?70:numbers.indexOf(current);
  const chapters=Array.from({length:7},(_,ch)=>({id:ch+1,name:"Chapitre "+(ch+1),level:"A1",artSrc:"/art/parcours/chapitre-"+(ch+1)+".webp",tagline:"",gradient:["#fff","#001"],accent:"#455",completedCount:0,exam:null,nodes:numbers.slice(ch*10,ch*10+10).map((id,j)=>({
    courseId:id,title:"Leçon "+id,shortName:"Cours "+id,objective:"Objectif "+id,status:ch*10+j<index?"completed":ch*10+j===index?"in_progress":"locked",isCurrent:id===current,placed:false,estimatedMinutes:15,rewardXp:2,rewardGold:1,gameName:null,gameSlug:null,challengeCompact:null
  }))}));
  const html=from(React.createElement(AdventureMap,{chapters,mission:null,playerFaceUrl:"/art/personnages/maya.webp",isLoggedIn:logged,playerOrnament:item?{item_key:item,image_url:"/art/ornements/"+item+".webp"}:null}));
  return [...html.matchAll(/<button[^>]*id="bouton-mission-(\d+)"[^>]*>([\s\S]*?)<\/button>/g)].filter(m=>m[2].includes("eq-node-player"));
}
for(let i=0;i<70;i++){
  const id=numbers[i],orn=i%items.length,one=show(id,items[orn]);
  assert.equal(one.length,1);assert.equal(Number(one[0][1]),id);
  assert.ok(one[0][2].includes('data-ornament-kind="'+kinds[orn]+'"'));
  assert.ok(one[0][2].includes("/art/ornements/"+items[orn]+".webp"));
}
assert.equal(Number(show(null,items[5])[0][1]),70);
for(const logged of [true,false]){
  const m=show(1,null,logged);assert.equal(m.length,1);assert.ok(!m[0][2].includes("data-ornament-kind"));
}
console.log("PASS All 70 signed-in positions, completion at 70, all six equipped ornaments, guest and unequipped portraits.");
