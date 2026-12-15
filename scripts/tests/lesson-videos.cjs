// Offline checks for the course catalogue, covers and chapter positions.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const root = path.resolve(__dirname, "../..");

function readModule(name) {
  const file = path.join(root, "lib/courses", name + ".ts");
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const result = new Module(file, module);
  result._compile(outputText, file);
  return result.exports;
}

const { getCourseById, guidedCourseIds } = readModule("data");
const { courseNumberForDisplay } = readModule("number");
const { lessonVideos } = readModule("lesson-videos");
const ids = new Set();
const images = new Set();
assert.ok(lessonVideos[1], "Le cours 1 sert de référence pour les trois formats.");
const continuous = guidedCourseIds[2];
assert.match(getCourseById(continuous).title, /Present Continuous/);
assert.equal(courseNumberForDisplay(continuous), 3);
assert.ok(lessonVideos[continuous], "Les trois formats du présent continu restent sur sa page historique.");
assert.equal(lessonVideos[continuous].lesson.chapters[0][1], "Le présent continu en trois blocs");
assert.notEqual(lessonVideos[guidedCourseIds[1]]?.lesson.id, lessonVideos[continuous].lesson.id);
for (const [number, videos] of Object.entries(lessonVideos)) {
  assert.ok(getCourseById(Number(number)), "Cours absent du catalogue " + number);
  assert.match(videos.playlistId, /^PL[\w-]+$/);
  for (const format of ["lesson", "review", "challenge"]) {
    const video = videos[format];
    const label = "Cours " + courseNumberForDisplay(Number(number)) + " · " + format;
    assert.ok(video, label);
    assert.match(video.id, /^[\w-]{11}$/, label);
    assert.ok(!ids.has(video.id), "Vidéo déjà associée à un autre format " + label);
    ids.add(video.id);
    assert.ok(Number.isInteger(video.duration) && video.duration > 0, label);
    assert.ok(video.objective.trim(), label);
    assert.match(video.poster, /^\/art\/cours\/[a-z0-9-]+\.webp$/, label);
    assert.ok(!images.has(video.poster), "Couverture réutilisée " + label);
    images.add(video.poster);
    const cover = fs.readFileSync(path.join(root, "public", video.poster));
    assert.equal(cover.toString("ascii", 8, 12), "WEBP", label);
    if (format === "challenge") {
      assert.ok(video.duration <= 180, label);
      continue;
    }
    assert.ok(video.chapters?.length >= 3, label);
    assert.equal(video.chapters[0][0], 0, label);
    for (const [i, [at, title]] of video.chapters.entries()) {
      const next = video.chapters[i + 1]?.[0] ?? video.duration;
      assert.ok(Number.isInteger(at) && next - at >= 10 && title.trim(), label + " · " + title);
    }
  }
}

console.log(ids.size + " vidéos de cours · identifiants, chapitres et couvertures vérifiés.");

// Vérification facultative de la publication. Elle n'ouvre aucun lecteur et ne lance aucune vue.
async function checkPublication(number, site = "https://englishquest-omega.vercel.app") {
  const videos = lessonVideos[number];
  assert.ok(videos, "Indique l’identifiant permanent de la page, par exemple --public 2 pour le présent continu.");
  const get = async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    assert.equal(response.status, 200, String(url));
    return response;
  };
  const page = await get(new URL("/cours/" + number, site));
  const html = await page.text();
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<!--.*?-->/g, "");
  assert.ok(visible.includes("Cours " + courseNumberForDisplay(Number(number)) + " ·"), "Le titre doit afficher le numéro du parcours.");
  assert.ok(visible.includes("En vidéo ou à l’écrit ?") && visible.includes("Lire le cours"));
  assert.match(html, /<section id="videos"/);
  assert.match(html, /href="#lecon"/);
  assert.match(html, /id="validation"/);
  assert.ok(html.includes("playlist?list=" + videos.playlistId));
  assert.doesNotMatch(html, /<iframe[^>]+youtube|<(?:link|script|img)[^>]+(?:src|href)="https:\/\/(?:[\w-]+\.)?(?:youtube(?:-nocookie)?\.com|ytimg\.com)/i);
  for (const format of ["lesson", "review", "challenge"]) {
    const { id, poster } = videos[format];
    assert.ok(html.includes(id) && html.includes(poster), format);
    const image = await get(new URL(poster, site));
    assert.match(image.headers.get("content-type") ?? "", /^image\/webp/);
    await image.body.cancel();
    const meta = new URL("https://www.youtube.com/oembed");
    meta.searchParams.set("url", "https://www.youtube.com/watch?v=" + id);
    meta.searchParams.set("format", "json");
    const info = await (await get(meta)).json();
    assert.equal(info.author_url, "https://www.youtube.com/@EnglishQuestFR");
    assert.ok(info.html.includes("/embed/" + id), info.title);
    if (Number(number) === continuous && format !== "challenge") assert.match(info.title, /présent continu/i);
    console.log("OK", format, id, info.title);
  }
  console.log("OK", page.url);
}

if (process.argv[2] === "--public") {
  checkPublication(process.argv[3], process.argv[4]).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
