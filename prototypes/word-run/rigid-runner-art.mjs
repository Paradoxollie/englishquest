import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { bodySize, collectionRigs } from "./bake-collection-strides.mjs";
import { firstLegLandmarks } from "./first-leg-landmarks.mjs";
import { collectionCostumeHems, collectionCostumeCuts } from "./collection-costume-hems.mjs";

const artwork = new URL("../../public/essais/word-run/art/heroes/", import.meta.url);
const side = 256;
const firstHips = {
    maya: [.48, .56], sam: [.48, .54], k7: [.44, .62],
    rowan: [.47, .56], silex: [.48, .60], atlas: [.46, .55],
};
const firstHems = {
    atlas: [[0,143],[72,143],[77,153],[86,160],[94,165],[99,164],[108,160],[115,148],[121,153],[134,158],[142,157],[151,147],[157,139],[169,136],[256,136]],
    silex: [[0,171],[48,171],[63,167],[73,168],[86,171],[96,171],[108,165],[117,164],[126,170],[134,165],[145,155],[150,148],[160,140],[175,132],[256,132]],
};

// Register the official complete run drawing once. The same scale applies on
// both axes, including the face, hair, clothes and any held or worn object.
export async function registerOfficialRunner(id) {
    const original = await sharp(fileURLToPath(new URL(id + "-run.webp", artwork)))
        .trim({ threshold: 4 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width, height } = original.info;
    const collection = collectionRigs[id];
    const pelvis = firstLegLandmarks[id]?.near.hip;
    const hips = collection?.hip || firstHips[id];
    const scale = collection
        ? bodySize(collection, width, height).height / height
        : Math.min((pelvis[1] - 21) / (height * hips[1]), 120 / (width * Math.max(hips[0], 1 - hips[0])));
    const resized = await sharp(original.data, { raw: original.info })
        .resize({ height: Math.round(scale * height) }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const w = resized.info.width, h = resized.info.height;
    // Atlas's extended paw needs clearance through the whole swing.
    const offsetX = id === "atlas" ? -6 : 0;
    const left = Math.round((pelvis?.[0] ?? 128) - w * hips[0]) + offsetX;
    const top = Math.round(collection ? 236 - h : pelvis[1] - h * hips[1]);
    const pixels = Buffer.alloc(side * side * 4);
    for (let y = 0; y < h; y++) {
        if (top + y < 0 || top + y >= side) continue;
        const begin = Math.max(0, -left), end = Math.min(w, side - left);
        resized.data.copy(pixels, ((top + y) * side + left + begin) * 4, (y * w + begin) * 4, (y * w + end) * 4);
    }
    const profile = collectionCostumeHems[id] ?? firstHems[id] ?? firstLegLandmarks[id].hem;
    const hem = profile.map(([x,y]) => [x + offsetX,y]);
    return { pixels, hem, cuts: collectionCostumeCuts[id] ?? [], left, top, width: w, height: h, offsetX };
}
