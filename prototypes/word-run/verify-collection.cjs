const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "../..");
let user = null, unavailable = false;
const calls = [];
function item(id, gold, level, extra = {}) {
  return { id, item_key: id, item_type: "avatar", image_url: "/art/personnages/"+id+"-visage.webp",
    price_gold:gold, required_level:level, is_active:true, is_public:true, ...extra };
}
const items = [
  item("maya",0,1),item("sam",0,1),item("basile",40,3),item("k7",65,6),item("silex",100,10),
  item("old",0,1,{item_key:"avatar_default",image_url:null}),
  item("title",30,1,{item_type:"title"}),item("private",20,3,{is_public:false}),
];
const doubles = {
  "@/lib/supabase/auth-cache":{ getServerUser:async()=>user },
  "@/app/(protected)/profile/shop/collection-data":{loadProfileCollection:async id=>{
    calls.push(id);
    return { items, ownedIds:["basile"], equipment:{avatar:"k7"}, unavailable };
  }},
  "@/lib/supabase/admin":{createSupabaseAdminClient:()=>({
    from:()=>({select:()=>({eq:(field,id)=>{calls.push(id);return {single:async()=>({data:{level:6,xp:0}})};}})})
  })},
  "server-only":{},
};
const compiled = new Map();
function load(file) {
  if(compiled.has(file)) return compiled.get(file);
  const out = ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
  const mod = {exports:{}};
  new Function("module","exports","require",out.outputText)(mod,mod.exports,id=>{
    if(id in doubles) return doubles[id];
    if(id.startsWith("@/")) return load(path.join(root,id.slice(2)+".ts"));
    if(id.startsWith(".")) return load(path.resolve(path.dirname(file),id+".ts"));
    return require(id);
  });
  compiled.set(file,mod.exports);
  return mod.exports;
}

(async()=>{
  const { GET }=load(path.join(root,"app/api/word-run/collection/route.ts"));
  const guest=await GET();
  assert.deepEqual(await guest.json(),{member:false});
  assert.deepEqual(calls,[]);
  user={id:"test-member"};
  const response=await GET(), body=await response.json();
  assert.equal(response.status,200);
  assert.match(response.headers.get("Cache-Control"),/private, no-store/);
  assert.deepEqual(calls,["test-member","test-member"]);
  const roster=new Map(body.characters.map(c=>[c.id,c]));
  assert.ok(roster.get("maya").playable && roster.get("sam").playable);
  assert.ok(roster.get("basile").playable && roster.get("k7").equipped);
  assert.equal(roster.get("silex").playable,false);
  assert.ok(!roster.has("private") && !roster.has("title"));
  unavailable=true;
  assert.equal((await GET()).status,503);
  console.log("PASS collection endpoint for guests, entitled characters, equipped avatars, starters, locks and unavailable inventory.");
})().catch(error=>{console.error(error);process.exitCode=1;});
