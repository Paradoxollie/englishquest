// Node and system tar restore the public files. Only authoring the packs needs Python.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8"));
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

// Partition by path so changing a recording affects just one archive. Keep
// each archive small enough to transport independently of the rest of the set.
function inventory(audio, clipShards) {
  const shards = new Map();
  function add(folder, ids, count) {
    for (const id of ids) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw Error("Invalid recording ID: " + id);
      const file = folder + "/" + id + ".mp3";
      const bucket = parseInt(sha256(file).slice(0, 8), 16) % count;
      const name = folder.replace("/", "-") + "-" + String(bucket).padStart(2, "0") + ".tar.gz";
      if (!shards.has(name)) shards.set(name, []);
      shards.get(name).push(file);
    }
  }
  if (clipShards) {
    const { clips } = readJson(path.join(audio, "audio-manifest.json"));
    add("audio", clips.map(clip => clip.id), clipShards);
  } else {
    const games = readJson(path.join(audio, "recordings.json"));
    const words = readJson(path.join(audio, "mots", "index.json"));
    add("echo-signal", Object.keys(games.dialogues), 1);
    add("spell-strike", [...games.words, ...games.sentences.map(id => id + "-sentence")], 2);
    add("mots", words.normal, 12);
    add("mots/lent", words.lent, 8);
  }
  return Array.from(shards.keys()).sort().map(name => {
    const files = shards.get(name).sort();
    if (new Set(files).size !== files.length) throw Error("Duplicate audio path in " + name);
    return { name, files };
  });
}

function contentDigest(directory, files) {
  const digest = createHash("sha256");
  for (const file of files) {
    const content = fs.readFileSync(path.join(directory, file));
    digest.update(file + "\0").update(sha256(content), "hex");
  }
  return digest.digest("hex");
}

function alreadyRestored(audio, files, expected) {
  try { return contentDigest(audio, files) === expected; }
  catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function withStage(action) {
  const parent = path.join(root, "output");
  fs.mkdirSync(parent, { recursive: true });
  const stage = fs.mkdtempSync(path.join(parent, "voice-packs-"));
  try { return action(stage); }
  finally { fs.rmSync(stage, { recursive: true, force: true }); }
}

function pack(shards, audio, packs) {
  const index = path.join(packs, "index.json");
  const original = fs.existsSync(index) ? readJson(index) : {};
  const manifest = {};
  const pending = [];
  for (const shard of shards) {
    const { name, files } = shard;
    const contents = contentDigest(audio, files);
    const previous = original[name];
    const archive = path.join(packs, name);
    if (previous?.contents === contents && fs.existsSync(archive) && sha256(fs.readFileSync(archive)) === previous.sha256) {
      manifest[name] = previous;
    } else {
      manifest[name] = { sha256: "", contents };
      pending.push(shard);
    }
  }
  if (!pending.length && Object.keys(original).length === shards.length) return;
  withStage(stage => {
    execFileSync(process.platform === "win32" ? "python" : "python3", [
      path.join(__dirname, "write-game-audio-tars.py"), audio, stage,
    ], { input: JSON.stringify(pending), stdio: ["pipe", "inherit", "inherit"] });
    for (const { name } of pending) {
      const archive = fs.readFileSync(path.join(stage, name));
      manifest[name].sha256 = sha256(archive);
    }
    fs.mkdirSync(packs, { recursive: true });
    for (const { name } of pending) fs.renameSync(path.join(stage, name), path.join(packs, name));
    const manifestText = JSON.stringify(manifest, null, 2) + "\n";
    fs.writeFileSync(path.join(stage, "index.json"), manifestText);
    fs.renameSync(path.join(stage, "index.json"), index);
  });
}

function restore(shards, audio, packs) {
  const manifest = readJson(path.join(packs, "index.json"));
  if (Object.keys(manifest).sort().join("\n") !== shards.map(shard => shard.name).join("\n")) {
    throw Error("Audio archives and public recording lists disagree. Regenerate the packs.");
  }
  const pending = shards.filter(({ name, files }) => !alreadyRestored(audio, files, manifest[name].contents));
  if (!pending.length) return;
  withStage(stage => {
    // Validate every pending archive before allowing tar to expand any of them.
    for (const { name } of pending) {
      if (sha256(fs.readFileSync(path.join(packs, name))) !== manifest[name].sha256) {
        throw Error("Audio archive checksum mismatch: " + name);
      }
    }
    for (const { name, files } of pending) {
      execFileSync("tar", ["-xzf", path.join(packs, name), "-C", stage], { stdio: "inherit" });
      if (contentDigest(stage, files) !== manifest[name].contents) throw Error("Incorrect audio content: " + name);
    }
    // Each run has a private stage. Atomic renames also repair an interrupted
    // restoration without exposing a partially written MP3 to another reader.
    for (const { files } of pending) {
      for (const file of files) {
        const dest = path.join(audio, file);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.renameSync(path.join(stage, file), dest);
      }
    }
  });
}

const options = process.argv.slice(2);
if (options.some(arg => !["--pack", "--soundcaster", "--mind-the-track", "--hero-surge"].includes(arg))) {
  throw Error("Usage: node scripts/game-audio-packs.cjs [--pack] [--soundcaster | --mind-the-track | --hero-surge]");
}
const soundcasterSource = path.join(root, "prototypes", "beat-and-speak");
const soundcasterWeb = path.join(root, "public", "essais", "beat-and-speak");
const publicAudio = path.join(root, "public", "audio");
const sets = [
  { archives: "voice-packs", source: publicAudio, destinations: [publicAudio] },
  { archives: "soundcaster-voices", option: "--soundcaster", clipShards: 8, source: soundcasterSource, destinations: [soundcasterSource, soundcasterWeb] },
  { archives: "hero-surge-voices", option: "--hero-surge", clipShards: 24,
    source: path.join(root, "public/essais/word-survivor"), destinations: [path.join(root, "public/essais/word-survivor")] },
  { archives: "mind-the-track-voices", option: "--mind-the-track", clipShards: 24, source: path.join(root, "prototypes/mind-the-track"),
    destinations: [path.join(root, "prototypes/mind-the-track"), path.join(root, "public/essais/mind-the-track")] },
];
let total = 0;
for (const set of sets) {
  const selected = options.find(arg => arg !== "--pack");
  if (selected && selected !== set.option) continue;
  const packs = path.join(root, "media", set.archives);
  const shards = inventory(set.source, set.clipShards);
  if (options.includes("--pack")) pack(shards, set.source, packs);
  else for (const dest of set.destinations) restore(shards, dest, packs);
  total += shards.reduce((sum, shard) => sum + shard.files.length, 0);
}
console.log("Game audio ready:", total, "recordings.");
