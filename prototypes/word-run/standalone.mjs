import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { CHARACTERS } from "./engine.mjs";

// The downloadable rehearsal contains the same game and optional 3D renderer
// as the web page. Import maps let both local Three modules share one core.
export function exportStandalone(siteDir, output) {
  const publicDir = path.resolve(siteDir, "../..");
  const read = name => readFileSync(path.join(siteDir, name), "utf8");
  const types = { ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
  const embedded = new Map();
  function dataUrl(url) {
    if (embedded.has(url)) return embedded.get(url);
    const file = url.startsWith("/") ? path.join(publicDir, url) : path.resolve(siteDir, url);
    const mime = types[path.extname(file)];
    if (!mime) throw Error("Unknown asset type: " + url);
    const data = "data:" + mime + ";base64," + readFileSync(file).toString("base64");
    embedded.set(url, data);
    return data;
  }
  const moduleUrl = source => "data:application/javascript;base64," + Buffer.from(source).toString("base64");
  const imports = {
    "word-run-three-core": moduleUrl(read("vendor/three.core.js")),
    "word-run-three": moduleUrl(read("vendor/three.module.js").replaceAll("./three.core.js", "word-run-three-core")),
  };
  const reviewModule = readFileSync(new URL("./hero-review.mjs", import.meta.url), "utf8");
  const game = (read("word-run.js") + "\n" + reviewModule)
    .replaceAll("./vendor/three.module.js", "word-run-three")
    .replace(/(["'])(\/art\/[\w./-]+\.(?:webp|jpg|png))\1/g, (_, quote, url) => quote + dataUrl(url) + quote);
  const style = read("style.css").replace(/url\(\s*["']?([^"')]+\.(?:webp|jpg|png|woff2))["']?\s*\)/g,
    (_, url) => 'url("' + dataUrl(url) + '")');
  const media = Object.fromEntries(["heroes", "worlds"].flatMap(folder =>
    readdirSync(path.join(siteDir, "art", folder)).filter(file => file.endsWith(".webp")).map(file => {
      const url = "art/" + folder + "/" + file;
      return [url, dataUrl(url)];
    })));
  for (const { id } of CHARACTERS) {
    for (const pose of ["cycle", "run"]) {
      if (!media["art/heroes/" + id + "-" + pose + ".webp"]) throw Error("Missing " + pose + " for " + id);
    }
  }
  const licenses = [read("vendor/LICENSE.three.txt")];
  for (const file of readdirSync(path.join(siteDir, "art"))) {
    if (/^(?:OFL|LICENSE).*\.txt$/i.test(file)) licenses.push(read("art/" + file));
  }
  const gallery = readFileSync(new URL("./cover-preview.html", import.meta.url), "utf8");
  const review = readFileSync(new URL("./hero-review.html", import.meta.url), "utf8");
  const html = read("index.html")
    .replace(/<a class="brand-link" href="\/play">.*?<\/a>/, '<button type="button" class="brand-link" id="open-covers" aria-haspopup="dialog">Voir les couvertures</button>')
    .replace('<div class="place-picker"', '<button type="button" id="open-hero-review" aria-haspopup="dialog" aria-controls="hero-review">Voir la foulée</button><div class="place-picker"')
    .replace("</body>", () => gallery + "\n" + review + "\n</body>")
    .replace(/<link\b[^>]*href="(?:https?:)?\/\/[^"]+"[^>]*>/g, "")
    .replace(/(<img\b[^>]*?\bsrc=")([^"]+\.(?:webp|jpg|png))(")/g, (_, start, url, end) => start + dataUrl(url) + end)
    .replace(/<link rel="stylesheet" href="style\.css[^"]*">/, () => "<style>" + style + "</style>")
    .replace(/<link rel="stylesheet" href="\/game-ui\/launch\.css(?:\?[^"]*)?">/, () =>
      "<style>" + readFileSync(path.join(publicDir, "game-ui/launch.css"), "utf8") + "</style>")
    .replace(/<script type="module" src="word-run\.js[^"]*"><\/script>/, () =>
      '<script type="text/plain" id="asset-licenses">' + licenses.join("\n\n") + "</script>" +
      '<script type="importmap">' + JSON.stringify({ imports }) + "</script>" +
      "<script>window.wordRunMedia=" + JSON.stringify(media) + ";</script>" +
      '<script type="module">' + game.replace(/<\/script/gi, "<\\/script") + "</script>");
  if (!html.includes('type="importmap"') || !html.includes("<style>")) throw Error("Word Run template did not match the export.");
  mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  writeFileSync(output, html);
  console.log("Standalone Word Run:", output, Buffer.byteLength(html), "bytes");
}
