// Offline rasterization shared by the leg skin and the rigid arm cutouts.
import { firstArmLayers } from "./first-arm-layers.mjs";
import { collectionArmLayers } from "./collection-arm-layers.mjs";
const side = 256;
function inside(x, y, outline) {
    let selected = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
        const [a, b] = outline[i], [c, d] = outline[j];
        if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a)
            selected = !selected;
    }
    return selected;
}
function extent(polygon) {
    return {
        left: Math.min(...polygon.map(p => p[0])), right: Math.max(...polygon.map(p => p[0])),
        top: Math.min(...polygon.map(p => p[1])), bottom: Math.max(...polygon.map(p => p[1]))
    };
}
// The original cape can be occluded behind a free glove. Only the newly
// exposed area inside the artist's outline can receive ink from the cape edge.
function restoreUnderpaint(body, area, source, skin) {
    if (!area)
        return;
    const { left, right, top, bottom } = extent(area);
    const seeds = [];
    for (let y = Math.max(0, top - 3); y <= Math.min(255, bottom + 3); y++) {
        for (let x = Math.max(0, left - 3); x <= Math.min(255, right + 3); x++) {
            const p = (y * side + x) * 4;
            if (body[p + 3] > 192 && !skin[p + 3] && inside(x, y, area))
                seeds.push({ x, y, p });
        }
    }
    if (!seeds.length)
        return;
    for (let y = top; y <= bottom; y++)
        for (let x = left; x <= right; x++) {
            const p = (y * side + x) * 4;
            if (!skin[p + 3] || body[p + 3] || !inside(x, y, area))
                continue;
            let nearest = null, distance = Infinity;
            for (const seed of seeds) {
                const d = (seed.x - x) ** 2 + (seed.y - y) ** 2;
                if (d < distance) {
                    nearest = seed;
                    distance = d;
                }
            }
            source.copy(body, p, nearest.p, nearest.p + 4);
        }
}
export function separateArms(source, id, offsetX) {
    const body = Buffer.from(source);
    const translate = ([x, y]) => [x + offsetX, y];
    const arms = (firstArmLayers[id] ?? collectionArmLayers[id]).map(annotation => {
        const layer = {
            ...annotation, pivot: translate(annotation.pivot), polygon: annotation.polygon.map(translate),
            underpaint: annotation.underpaint?.map(translate),
        };
        const skin = Buffer.alloc(source.length);
        const bounds = extent(layer.polygon);
        for (let y = bounds.top; y <= Math.min(255, bounds.bottom); y++)
            for (let x = bounds.left; x <= Math.min(255, bounds.right); x++) {
                const p = (y * side + x) * 4;
                if (!source[p + 3] || !inside(x + .5, y + .5, layer.polygon))
                    continue;
                source.copy(skin, p, p, p + 4);
                if (Math.hypot(x - layer.pivot[0], y - layer.pivot[1]) > (layer.jointRadius ?? 5))
                    body.fill(0, p, p + 4);
            }
        restoreUnderpaint(body, layer.underpaint, source, skin);
        return { ...layer, skin, bounds };
    });
    return { body, arms };
}
function drawArm(destination, arm, theta) {
    const angle = ((arm.restAngle ?? 0) + arm.swing * Math.cos(theta)) * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const [cx, cy] = arm.pivot, { left, right, top, bottom } = arm.bounds;
    const radius = Math.max(...arm.polygon.map(([x, y]) => Math.hypot(x - cx, y - cy)));
    const margin = Math.ceil(radius * Math.abs(angle)) + 2;
    const values = [0, 0, 0, 0];
    for (let y = Math.max(0, top - margin); y <= Math.min(255, bottom + margin); y++) {
        for (let x = Math.max(0, left - margin); x <= Math.min(255, right + margin); x++) {
            const dx = x - cx, dy = y - cy;
            inkAt(arm.skin, cx + c * dx + s * dy, cy - s * dx + c * dy, values);
            const alpha = values[3];
            if (alpha <= .5)
                continue;
            const p = (y * side + x) * 4, base = destination[p + 3] * (1 - alpha / 255);
            const sum = alpha + base;
            for (let k = 0; k < 3; k++)
                destination[p + k] = Math.round((values[k] + destination[p + k] * base) / sum);
            destination[p + 3] = Math.round(sum);
        }
    }
}
export function paintRigidUpper(prepared, theta, bob) {
    const upper = Buffer.from(prepared.body);
    for (const arm of prepared.arms)
        drawArm(upper, arm, theta);
    const dy = Math.round(bob), result = Buffer.alloc(upper.length);
    const from = Math.max(0, -dy) * side * 4;
    const to = Math.min(side, side - dy) * side * 4;
    upper.copy(result, Math.max(0, dy) * side * 4, from, to);
    return result;
}
function inkAt(data, x, y, values) {
    const xx = Math.floor(x), yy = Math.floor(y), fx = x - xx, fy = y - yy;
    let a = 0, r = 0, g = 0, b = 0;
    for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
            if (xx + i < 0 || xx + i > 255 || yy + j < 0 || yy + j > 255)
                continue;
            const p = ((yy + j) * 256 + xx + i) * 4, w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * data[p + 3];
            a += w;
            r += w * data[p];
            g += w * data[p + 1];
            b += w * data[p + 2];
        }
    values[0] = r;
    values[1] = g;
    values[2] = b;
    values[3] = a;
}
export function drawTriangle(source, destination, grid, i, j, k, columns, gap, sample) {
    const ax = grid[2 * i], ay = grid[2 * i + 1], bx = grid[2 * j], by = grid[2 * j + 1], cx = grid[2 * k], cy = grid[2 * k + 1];
    const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(det) < .01)
        return;
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), right = Math.min(255, Math.floor(Math.max(ax, bx, cx)));
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy))), bottom = Math.min(255, Math.floor(Math.max(ay, by, cy)));
    const ux = i % columns * gap, uy = Math.floor(i / columns) * gap;
    const jx = j % columns * gap - ux, jy = Math.floor(j / columns) * gap - uy;
    const kx = k % columns * gap - ux, ky = Math.floor(k / columns) * gap - uy;
    for (let y = top; y <= bottom; y++)
        for (let x = left; x <= right; x++) {
            const u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / det;
            const v = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / det;
            if (u < -.0001 || v < -.0001 || u + v > 1.0001)
                continue;
            inkAt(source, ux + u * jx + v * kx, uy + u * jy + v * ky, sample);
            if (sample[3] < .5)
                continue;
            const p = (y * 256 + x) * 4;
            if (destination[p + 3] > sample[3] + 16)
                continue;
            for (let c = 0; c < 3; c++)
                destination[p + c] = Math.round(sample[c] / sample[3]);
            destination[p + 3] = Math.round(sample[3]);
        }
}
