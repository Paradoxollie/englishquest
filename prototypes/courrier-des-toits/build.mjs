import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const publicDir=new URL("../../public/essais/roofline-relay/",import.meta.url);
await build({entryPoints:[fileURLToPath(new URL("game.mjs",import.meta.url))],bundle:true,minify:true,
  target:"es2020",format:"iife",legalComments:"inline",outfile:fileURLToPath(new URL("courier.js",publicDir))});
await copyFile(new URL("node_modules/three/LICENSE",import.meta.url),new URL("three-LICENSE.txt",publicDir));
