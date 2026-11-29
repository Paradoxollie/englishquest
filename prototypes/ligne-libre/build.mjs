import {build} from "esbuild";
import {fileURLToPath} from "node:url";
await build({entryPoints:[fileURLToPath(new URL("game.mjs",import.meta.url))],bundle:true,minify:true,target:"es2020",format:"iife",legalComments:"inline",outfile:fileURLToPath(new URL("../../public/essais/ligne-libre/skate.js",import.meta.url))});
