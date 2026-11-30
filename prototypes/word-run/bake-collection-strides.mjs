import { pathToFileURL } from "node:url";

export const collectionRigs = {
  alma:   { hip: [.46, .57], height: 214 },
  basile: { hip: [.52, .68], height: 209 },
  brune:  { hip: [.53, .61], height: 214 },
  juno:   { hip: [.43, .55], height: 215 },
  iona:   { hip: [.51, .50], height: 213 },
  zenith: { hip: [.64, .52], height: 210 },
};

export function bodySize(rig, width, height) {
  const scale=Math.min(rig.height/height,120/(width*Math.max(rig.hip[0],1-rig.hip[0])));
  return {width:width*scale,height:height*scale};
}

export async function bakeCollection() {
  const { bakeRunCycles } = await import("./bake-run-cycles.mjs");
  await bakeRunCycles(Object.keys(collectionRigs));
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await bakeCollection();
