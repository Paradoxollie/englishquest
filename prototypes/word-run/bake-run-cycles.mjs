// From the project root: node prototypes/word-run/bake-run-cycles.mjs [hero ...]
// Each WebP is 8 by 4, ordered left to right. Its 32 transparent 256px
// cells describe one complete run; cells 0 and 16 are opposite heel strikes.
import sharp from "sharp";
import { fileURLToPath, pathToFileURL } from "node:url";
import { firstCrewCycleArt } from "./bake-first-crew.mjs";
import { registerOfficialRunner } from "./rigid-runner-art.mjs";
import { firstLegLandmarks } from "./first-leg-landmarks.mjs";
import { collectionLegLandmarks } from "./collection-leg-landmarks.mjs";
import { separateArms, paintRigidUpper, drawTriangle } from "./animate-runner-upper-body.mjs";
const art = new URL("../../public/essais/word-run/art/heroes/", import.meta.url);
const sources = new URL("./animation-art/collection/", import.meta.url);
const side = 256, floor = 236, tau = 2 * Math.PI;
const size = side * side * 4;
const rad = degrees => degrees * Math.PI / 180;
const difference = (a, b) => [a[0] - b[0], a[1] - b[1]];
const norm = ([x, y]) => Math.hypot(x, y);
const unit = pair => { const d = norm(pair); return [pair[0] / d, pair[1] / d]; };
const arg = ([x, y]) => Math.atan2(y, x);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
function smooth(x) { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); }
// Periodic cubic Hermite samples. Match speed as well as position at 31→0
// and at the exchange of the support foot. Monotone tangents maintain the
// floor plateau while the shoe rolls from heel to toe.
function periodic(keys, phase) {
    const n = keys.length, i = Math.floor(phase) % n, t = phase - Math.floor(phase);
    const slope = k => {
        const a = keys[k] - keys[(k + n - 1) % n], b = keys[(k + 1) % n] - keys[k];
        return a * b > 0 ? 2 * a * b / (a + b) : 0;
    };
    const j = (i + 1) % n;
    return (2 * t ** 3 - 3 * t * t + 1) * keys[i] + (t ** 3 - 2 * t * t + t) * slope(i) + (-2 * t ** 3 + 3 * t * t) * keys[j] + (t ** 3 - t * t) * slope(j);
}
function inside(x, y, polygon) {
    let yes = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [u, v] = polygon[i], [u0, v0] = polygon[j];
        if ((v > y) !== (v0 > y) && x < (u0 - u) * (y - v) / (v0 - v) + u)
            yes = !yes;
    }
    return yes;
}
function hemAt(hem, x) {
    let i = 1;
    while (i < hem.length - 1 && hem[i][0] < x)
        i++;
    const [x0, y0] = hem[i - 1], [x1, y1] = hem[i];
    return y0 + (x - x0) * (y1 - y0) / (x1 - x0);
}
function masked(data, test) {
    const layer = Buffer.from(data);
    for (let y = 0; y < side; y++)
        for (let x = 0; x < side; x++) {
            const i = (y * side + x) * 4 + 3;
            if (layer[i])
                layer[i] = Math.round(layer[i] * test(x + .5, y + .5));
        }
    return layer;
}
function over(below, above) {
    for (let k = 0; k < size; k += 4) {
        const a = above[k + 3];
        if (!a)
            continue;
        const old = below[k + 3] * (1 - a / 255), sum = old + a;
        for (let c = 0; c < 3; c++)
            below[k + c] = Math.round((below[k + c] * old + above[k + c] * a) / sum);
        below[k + 3] = Math.round(sum);
    }
}
function axial(x, y, origin, target, sourceDirection, targetDirection, scale) {
    const dx = x - origin[0], dy = y - origin[1];
    const along = (dx * sourceDirection[0] + dy * sourceDirection[1]) * scale;
    const across = -dx * sourceDirection[1] + dy * sourceDirection[0];
    return [target[0] + along * targetDirection[0] - across * targetDirection[1],
        target[1] + along * targetDirection[1] + across * targetDirection[0]];
}
function prepareLeg(source, rig) {
    const skin = masked(source, (x, y) => +inside(x, y, rig.mask));
    const upper = difference(rig.knee, rig.hip), lower = difference(rig.ankle, rig.knee);
    const a = unit(upper), b = unit(lower), sole = unit(difference(rig.toe, rig.heel));
    const bisector = (a, b) => unit([a[0] + b[0], a[1] + b[1]]);
    const kneeAxis = bisector(a, b), ankleAxis = bisector(b, unit(difference(rig.toe, rig.ankle)));
    const footWeight = (x, y) => smooth(.5 + ((x - rig.ankle[0]) * ankleAxis[0] + (y - rig.ankle[1]) * ankleAxis[1]) / 8);
    const solePoints = [];
    for (let y = 0; y < side; y++)
        for (let x = 0; x < side; x++) {
            if (skin[(y * side + x) * 4 + 3] > 95 && footWeight(x, y) > .93)
                solePoints.push([x - rig.ankle[0], y - rig.ankle[1]]);
        }
    if (!solePoints.length)
        throw Error("Missing sole");
    const gridStep = 3, columns = Math.ceil(side / gridStep) + 1;
    const xMin = Math.min(...rig.mask.map(p => p[0])), xMax = Math.max(...rig.mask.map(p => p[0]));
    const yMin = Math.min(...rig.mask.map(p => p[1])), yMax = Math.max(...rig.mask.map(p => p[1]));
    const cells = [];
    for (let y = Math.max(0, Math.floor((yMin - 2) / gridStep)); y < Math.ceil((yMax + 2) / gridStep); y++) {
        for (let x = Math.max(0, Math.floor((xMin - 2) / gridStep)); x < Math.ceil((xMax + 2) / gridStep); x++)
            cells.push(y * columns + x);
    }
    const nodes = Array.from(new Set(cells.flatMap(k => [k, k + 1, k + columns, k + columns + 1]))).map(k => {
        const x = (k % columns) * gridStep, y = Math.floor(k / columns) * gridStep;
        const thigh = smooth(.5 + ((x - rig.knee[0]) * kneeAxis[0] + (y - rig.knee[1]) * kneeAxis[1]) / 12);
        return { k, x, y, thigh, shoe: thigh * footWeight(x, y) };
    });
    return { rig, skin, solePoints, a, b, sole, upper: norm(upper), lower: norm(lower), cells, nodes, columns, gridStep };
}
function solveKnee(hip, ankle, upper, lower) {
    const [dx, dy] = difference(ankle, hip), d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    // Grow at most to the reach of the far shoe. Scaling only along the leg
    // restores its length when the source shin was drawn foreshortened.
    const extension = d / (.975 * (upper + lower));
    const scale = .5 * (1 + extension + Math.hypot(extension - 1, .025));
    const a = upper * scale, b = lower * scale;
    const along = (a * a - b * b + d * d) / (2 * d), bend = Math.sqrt(Math.max(0, a * a - along * along));
    return [hip[0] + ux * along + uy * bend, hip[1] + uy * along - ux * bend];
}
const ankleX = [.46, -.02, -.49, -.60, -.49, -.27, .15, .43];
const soleLift = [0, 0, 0, .16, .42, .53, .42, .15];
const shoeDegrees = [-14, 0, 39, 75, 89, 58, 17, -11];
const thighDegrees = [36, 15, -12, -14, 3, 30, 57, 49];
const shinDegrees = [14, -25, -65, -92, -128, -148, -101, -33];
function extendBone(origin, length, degrees) {
    const angle = rad(degrees);
    return [origin[0] + length * Math.sin(angle), origin[1] + length * Math.cos(angle)];
}
function blendPoint(a, b, weight) {
    return [a[0] + (b[0] - a[0]) * weight, a[1] + (b[1] - a[1]) * weight];
}
function drawLeg(leg, phase, torso, upper, lower, bob, liftScale, footRoll) {
    const { rig, a, b, sole, solePoints, cells, nodes, columns, gridStep } = leg;
    const hip = [torso[0], torso[1] + bob];
    const length = upper + lower, shoeAngle = rad(periodic(shoeDegrees, phase) * footRoll);
    const angle = shoeAngle - arg(sole), sc = Math.cos(angle), ss = Math.sin(angle);
    let soleBelow = 0;
    for (const [x, y] of solePoints)
        soleBelow = Math.max(soleBelow, ss * x + sc * y);
    const targetY = floor - periodic(soleLift, phase) * length * liftScale;
    const footTarget = [hip[0] + periodic(ankleX, phase) * length, targetY - soleBelow];
    // During support the ground controls the sole. Once the toes leave it,
    // the thigh drives the shin around the knee. This remains well defined
    // even when a recovered ankle passes directly under the pelvis.
    const swing = smooth((phase - 2) / 1.3) * smooth((8 - phase) / 1.65);
    const liftAngle = periodic(thighDegrees, phase) * (.5 + .5 * liftScale);
    const swingKnee = extendBone(hip, upper, liftAngle);
    const clearance = Math.min(.16, periodic(soleLift, phase)) * length * liftScale;
    const freeHeight = floor - clearance - soleBelow - swingKnee[1];
    const minFlex = -Math.acos(clamp(freeHeight / lower, -1, 1)) * 180 / Math.PI;
    const swingAnkle = extendBone(swingKnee, lower, Math.min(periodic(shinDegrees, phase), minFlex));
    const knee = swing === 1 ? swingKnee : blendPoint(solveKnee(hip, footTarget, upper, lower), swingKnee, swing);
    const ankle = blendPoint(footTarget, swingAnkle, swing);
    const soleY = ankle[1] + soleBelow;
    const upperV = difference(knee, hip), lowerV = difference(ankle, knee), upperD = unit(upperV), lowerD = unit(lowerV);
    const upperScale = norm(upperV) / leg.upper, lowerScale = norm(lowerV) / leg.lower;
    const grid = new Float32Array(2 * columns * columns);
    for (const { k, x, y, thigh, shoe } of nodes) {
        const t = 1 - thigh, s = thigh - shoe;
        const p0 = axial(x, y, rig.hip, hip, a, upperD, upperScale);
        const p1 = axial(x, y, rig.knee, knee, b, lowerD, lowerScale);
        const dx = x - rig.ankle[0], dy = y - rig.ankle[1];
        grid[2 * k] = t * p0[0] + s * p1[0] + shoe * (ankle[0] + sc * dx - ss * dy);
        grid[2 * k + 1] = t * p0[1] + s * p1[1] + shoe * (ankle[1] + ss * dx + sc * dy);
    }
    const out = Buffer.alloc(size), sample = [0, 0, 0, 0];
    for (const k of cells) {
        drawTriangle(leg.skin, out, grid, k, k + 1, k + columns, columns, gridStep, sample);
        drawTriangle(leg.skin, out, grid, k + 1, k + columns + 1, k + columns, columns, gridStep, sample);
    }
    return { pixels: out, hip, knee, ankle, soleY };
}
async function heroParts(id, firstArt) {
    const first = firstLegLandmarks[id], rig = first || collectionLegLandmarks[id];
    const reference = await registerOfficialRunner(id);
    const torso = masked(reference.pixels, (x, y) => reference.cuts.some(polygon => inside(x, y, polygon))
        ? 0 : clamp(hemAt(reference.hem, x) - y + .5, 0, 1));
    let contact, rear;
    if (first) {
        ({contact, rear} = firstArt[id]);
    } else {
        const plate = fileURLToPath(new URL(id + ".webp", sources));
        const cel = phase => sharp(plate).extract({left: phase % 4 * side, top: Math.floor(phase / 4) * side, width: side, height: side})
            .ensureAlpha().raw().toBuffer();
        [contact, rear] = await Promise.all([cel(rig.nearFrame), cel(rig.farFrame)]);
    }
    return { rig, offsetX: reference.offsetX, upper: separateArms(torso, id, reference.offsetX), near: prepareLeg(contact, rig.near), far: prepareLeg(rear, rig.far) };
}
function verifyContinuousRun(id, poses, maxKneeTravel) {
    for (let i = 0; i < poses.length; i++) {
        const now = poses[i], next = poses[(i + 1) % poses.length];
        for (let leg = 0; leg < 2; leg++) {
            // A broken inverse-kinematics solution can leave eight good keys
            // around a flipped intermediate knee. Check both limbs and the wrap.
            const travel = norm(difference(now[leg].knee, next[leg].knee));
            if (!Number.isFinite(travel) || travel > maxKneeTravel)
                throw Error(id + ": knee jumps at cell " + i);
        }
        if (Math.max(now[0].soleY, now[1].soleY) > floor + .5)
            throw Error(id + ": sole below the floor at cell " + i);
    }
}
export async function bakeRunCycles(ids, observePose) {
    const firstArt = await firstCrewCycleArt();
    for (const id of ids ?? [...Object.keys(firstLegLandmarks), ...Object.keys(collectionLegLandmarks)]) {
        const { rig, offsetX, upper, near, far } = await heroParts(id, firstArt);
        const atlas = Buffer.alloc(32 * size);
        const poses = [];
        for (let frame = 0; frame < 32; frame++) {
            const phase = frame / 4, theta = phase * tau / 8;
            const bob = 3.1 * Math.sin(2 * theta) + .7 * (1 - Math.cos(2 * theta));
            // Basile's long padded paw rolls less than a rigid boot. His
            // pelvis sits above the visible trouser cuff under the long coat.
            const hound = id === "basile";
            const hip = [rig.near.hip[0] + offsetX, rig.near.hip[1] - (hound ? 6 : 0)];
            const liftScale = id === "iona" || id === "zenith" ? .78 : 1;
            const footRoll = hound ? .62 : 1;
            const front = drawLeg(near, phase, hip, near.upper, near.lower, bob, liftScale, footRoll);
            const hidden = drawLeg(far, (phase + 4) % 8, [hip[0] - 4, hip[1] + .5], near.upper * .97, near.lower * .97, bob, liftScale, footRoll);
            poses.push([front, hidden].map(({ knee, soleY }) => ({ knee, soleY })));
            if (observePose)
                observePose(id, frame, front, hidden);
            const pixels = hidden.pixels;
            over(pixels, front.pixels);
            over(pixels, paintRigidUpper(upper, theta, bob));
            if (frame % 4 === 0) {
                await sharp(pixels, {raw: {width: side, height: side, channels: 4}})
                    .webp({lossless: true, effort: 4})
                    .toFile(fileURLToPath(new URL(id + "-stride" + frame / 4 + ".webp", art)));
            }
            for (let y = 0; y < side; y++) {
                const at = ((Math.floor(frame / 8) * side + y) * 8 * side + (frame % 8) * side) * 4;
                pixels.copy(atlas, at, y * side * 4, (y + 1) * side * 4);
            }
        }
        verifyContinuousRun(id, poses, (near.upper + near.lower) * .24);
        await sharp(atlas, { raw: { width: 8 * side, height: 4 * side, channels: 4 } }).webp({ lossless: true, effort: 4 })
            .toFile(fileURLToPath(new URL(id + "-cycle.webp", art)));
        console.log("Baked 32-frame run cycle:", id);
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await bakeRunCycles(process.argv.length > 2 ? process.argv.slice(2) : undefined);
}
