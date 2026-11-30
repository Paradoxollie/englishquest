import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { firstArmLayers } from "./first-arm-layers.mjs";
import { collectionArmLayers } from "./collection-arm-layers.mjs";
const art = new URL("../../public/essais/word-run/art/heroes/", import.meta.url);
const side = 256;
// Approved left, top and uniform output height. The oracle reads the original
// file independently of the running artwork and its compositor.
const registrations = {
    maya: [42, 21, 218], sam: [42, 21, 220], k7: [52, 21, 210],
    rowan: [50, 21, 214], silex: [51, 21, 198], atlas: [27, 24, 211, -6],
    alma: [38, 22, 214], basile: [10, 27, 209], brune: [25, 22, 214],
    juno: [52, 21, 215], iona: [27, 23, 213], zenith: [8, 30, 206],
};
const costumePatches = {
    maya: [144, 94, 170, 118], sam: [141, 94, 174, 115], k7: [134, 98, 180, 125],
    rowan: [126, 95, 150, 119], silex: [136, 87, 159, 119], atlas: [127, 87, 162, 112],
    alma: [117, 88, 144, 116], basile: [130, 111, 160, 133], brune: [120, 89, 145, 114],
    juno: [141, 131, 167, 148], iona: [84, 151, 139, 181], zenith: [84, 148, 113, 176],
};
async function readOfficialDrawing(id) {
    const [left, top, height] = registrations[id];
    const original = await sharp(fileURLToPath(new URL(id + "-run.webp", art)))
        .trim({ threshold: 4 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const ink = await sharp(original.data, { raw: original.info }).resize({ height }).ensureAlpha()
        .raw().toBuffer({ resolveWithObject: true });
    const pixels = Buffer.alloc(side * side * 4), stride = ink.info.width * 4;
    for (let y = 0; y < height; y++)
        ink.data.copy(pixels, ((y + top) * side + left) * 4, y * stride, (y + 1) * stride);
    return pixels;
}
// Coordinates in the official drawing after its single, uniform registration.
// The hound's lens and the polar bear's free glove sit beside their noses.
const heads = {
    maya: [[117, 18], [191, 18], [199, 76], [192, 89], [162, 91], [120, 78]],
    sam: [[134, 18], [191, 18], [198, 51], [194, 78], [173, 87], [141, 74]],
    k7: [[117, 19], [208, 19], [213, 76], [200, 89], [151, 92], [118, 78]],
    rowan: [[147, 24], [213, 24], [213, 64], [196, 81], [170, 82], [150, 68]],
    silex: [[126, 17], [197, 17], [204, 59], [193, 77], [170, 84], [128, 77]],
    atlas: [[157, 32], [177, 18], [218, 18], [226, 34], [239, 42], [239, 57], [233, 64], [223, 67], [220, 74], [214, 79], [202, 83], [193, 78], [174, 72], [163, 67]],
    alma: [[122, 19], [185, 19], [189, 60], [180, 73], [155, 79], [133, 68]],
    basile: [[74, 38], [115, 32], [143, 20], [179, 20], [198, 32], [206, 49], [214, 54], [214, 66], [210, 71], [208, 74], [205, 80], [202, 84], [197, 90], [189, 98], [172, 103], [155, 99], [125, 106], [81, 104], [68, 87]],
    brune: [[88, 18], [165, 18], [170, 44], [170, 62], [161, 76], [148, 83], [112, 78], [88, 66]],
    juno: [[98, 18], [167, 18], [169, 47], [169, 68], [153, 77], [134, 76], [105, 73]],
    iona: [[97, 19], [146, 19], [154, 48], [150, 65], [136, 72], [110, 72], [99, 60]],
    zenith: [[79, 18], [164, 18], [169, 54], [168, 75], [150, 82], [124, 78], [105, 61], [83, 51]],
};
function contains(x, y, polygon) {
    let yes = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [u, v] = polygon[i], [p, q] = polygon[j];
        if ((v > y) !== (q > y) && x < (p - u) * (y - v) / (q - v) + u)
            yes = !yes;
    }
    return yes;
}
function samples(pixels, polygon, minAlpha) {
    const pts = [];
    for (let y = 0; y < side; y++)
        for (let x = 0; x < side; x++) {
            const p = (y * side + x) * 4;
            if (pixels[p + 3] >= minAlpha && contains(x + .5, y + .5, polygon))
                pts.push([x, y, p]);
        }
    return pts;
}
function bestAngle(reference, actual, points, pivot) {
    const [cx, cy] = pivot;
    let error = Infinity, best = 0;
    for (let degrees = -25; degrees <= 25; degrees += .5) {
        const angle = degrees * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
        let sum = 0;
        for (const [x, y, p] of points) {
            const dx = x - cx, dy = y - cy;
            const X = cx + c * dx - s * dy, Y = cy + s * dx + c * dy;
            const ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix, fy = Y - iy;
            if (ix < 0 || ix >= 255 || iy < 0 || iy >= 255) {
                sum += 300;
                continue;
            }
            for (let ch = 0; ch < 3; ch++) {
                let measured = 0;
                for (let j = 0; j < 2; j++)
                    for (let i = 0; i < 2; i++) {
                        const q = ((iy + j) * side + ix + i) * 4;
                        measured += (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * actual[q + ch] * actual[q + 3] / 255;
                    }
                sum += Math.abs(measured - reference[p + ch] * reference[p + 3] / 255);
            }
        }
        if (sum < error) {
            error = sum;
            best = degrees;
        }
    }
    return best;
}
for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(heads)) {
    const reference = await readOfficialDrawing(id), offsetX = registrations[id][3] ?? 0;
    const translate = ([x, y]) => [x + offsetX, y];
    const face = samples(reference, heads[id].map(translate), 8);
    const [left, top, right, bottom] = costumePatches[id];
    // Transparent gaps in the drum and skirt must show the passing leg.
    const cloth = samples(reference, [[left, top], [right, top], [right, bottom], [left, bottom]].map(translate), 245);
    if (cloth.length < 50)
        throw Error(id + " costume patch must contain official artwork");
    const file = fileURLToPath(new URL(id + "-cycle.webp", art));
    const cells = await Promise.all(Array.from({ length: 32 }, (_, i) => sharp(file)
        .extract({ left: i % 8 * side, top: Math.floor(i / 8) * side, width: side, height: side }).ensureAlpha().raw().toBuffer()));
    let checked = 0, garmentChecked = 0, maxClothDelta = 0;
    for (const [frame, cell] of cells.entries()) {
        const phase = frame * Math.PI / 16;
        const dy = Math.round(3.1 * Math.sin(2 * phase) + .7 * (1 - Math.cos(2 * phase)));
        for (const [x, y, p] of face) {
            const q = ((y + dy) * side + x) * 4;
            for (let c = 0; c < 4; c++)
                if (reference[p + c] !== cell[q + c])
                    throw Error(id + " official head differs at " + [x, y] + " in cell " + frame);
            checked++;
        }
        for (const [x, y, p] of cloth) {
            const q = ((y + dy) * side + x) * 4;
            const transmittance = 255 - reference[p + 3];
            for (let c = 0; c < 4; c++) {
                const delta = Math.abs(reference[p + c] - cell[q + c]);
                if (delta > transmittance)
                    throw Error(id + " official costume differs at " + [x, y] + " in cell " + frame);
                maxClothDelta = Math.max(maxClothDelta, delta);
            }
            garmentChecked++;
        }
        if (frame % 4)
            continue;
        const backup = await sharp(fileURLToPath(new URL(id + "-stride" + frame / 4 + ".webp", art))).ensureAlpha().raw().toBuffer();
        for (let p = 0; p < backup.length; p += 4) {
            if (!backup[p + 3] && !cell[p + 3])
                continue;
            for (let c = 0; c < 4; c++)
                if (backup[p + c] !== cell[p + c])
                    throw Error(id + " fallback differs from cell " + frame);
        }
    }
    const movements = [];
    for (const arm of firstArmLayers[id] ?? collectionArmLayers[id]) {
        const pivot = translate(arm.pivot), polygon = arm.polygon.map(translate);
        const distance = ([x, y]) => Math.hypot(x - pivot[0], y - pivot[1]);
        const ink = samples(reference, polygon, 245), reach = Math.max(...ink.map(distance));
        const tip = ink.filter(p => distance(p) > .65 * reach);
        const actual = [bestAngle(reference, cells[0], tip, pivot), bestAngle(reference, cells[16], tip, pivot)];
        if (Math.abs((actual[0] - actual[1]) - 2 * arm.swing) > 4)
            throw Error(id + " wrist did not follow the two opposite contacts: " + actual);
        movements.push(actual.join("/"));
    }
    console.log(id, checked + " matching head samples", garmentChecked + " costume samples (maximum channel change " + maxClothDelta + ")", movements.join(", ") || "both hands fixed to the veil");
}
