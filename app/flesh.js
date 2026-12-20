// Gives a body two states of flesh, from pictures of it loose and activated in
// one pose: its skin is first brought to the pictures' outline, then for each
// state every vertex gets a height over that skin, all of them solved at once
// so that it faces as the picture does, and the way it faces there.
// Its bones, weights and triangles are as they were.
//   bro-headless demos/menagerie app/flesh.js -- <out.bin> <creature> <cell> <outline|loose|active>:<view>=<picture.png> ...
// Writes Float32: cell; places (3n); heights loose, active (n, n); normals loose, active (3n, 3n).
import { BODY, H, VIEW, W, bent, cameraFor } from "./body.js";
import { BESIDE } from "../home.js";
const fs = require('fs');

const [out, creature, cellArg, ...given] = bro.app.argv, cell = Number(cellArg), t0 = Date.now();
const say = (s) => console.log(`FLESH ${((Date.now() - t0) / 1000).toFixed(1)} s: ${s}`);
const body = BODY[creature](cell), P0 = body.mesh.positions, I = body.mesh.indices, n = P0.length / 3;
const P = Float32Array.from(P0), N = new Float32Array(3 * n);

// --- its triangles: who is next to whom, which are its skin, and who is whose mirror ----------------
const root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
const size = new Int32Array(n);
for (let i = 0; i < n; i++) size[find(i)]++;
let main = 0;
for (let i = 0; i < n; i++) if (size[i] > size[main]) main = i;
const skin = new Uint8Array(n);   // (Its ears and eyes are not: they ride on it.)
for (let i = 0; i < n; i++) skin[i] = find(i) === main ? 1 : 0;
const start = new Int32Array(n + 1);
for (const i of I) start[i + 1]++;
for (let i = 0; i < n; i++) start[i + 1] += start[i];
const near = new Int32Array(start[n]), fill = start.slice();   // (Each triangle about i gives its next vertex: all its neighbours once, the skin being closed.)
for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) near[fill[I[t + k]]++] = I[t + (k + 1) % 3];

/** For each place asked, the skin vertex nearest it, within `reach`, or -1. */
function nearest(count, place, reach) {
    const grid = new Map(), key = (x, y, z) => (Math.floor(x / reach) + 500) * 1000000 + (Math.floor(y / reach) + 500) * 1000 + Math.floor(z / reach) + 500;
    for (let i = 0; i < n; i++) if (skin[i]) { const k = key(P0[3 * i], P0[3 * i + 1], P0[3 * i + 2]); let g = grid.get(k); if (!g) grid.set(k, g = []); g.push(i); }
    return Int32Array.from({ length: count }, (_, q) => {
        const [x, y, z] = place(q);
        let best = -1, d2 = reach * reach;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
            const g = grid.get(key(x + a * reach, y + b * reach, z + c * reach));
            if (g) for (let u = 0; u < g.length; u++) { const j = g[u], d = (P0[3 * j] - x) ** 2 + (P0[3 * j + 1] - y) ** 2 + (P0[3 * j + 2] - z) ** 2; if (d < d2) { d2 = d; best = j; } }
        }
        return best;
    });
}
const mirror = nearest(n, (i) => [-P0[3 * i], P0[3 * i + 1], P0[3 * i + 2]], 2 * cell);
const riders = Array.from({ length: n }, (_, i) => i).filter((i) => !skin[i]), seats = nearest(riders.length, (k) => P0.slice(3 * riders[k], 3 * riders[k] + 3), 0.06);
const LIKE_HIND = creature === 'hind' || creature === 'stag', C0 = LIKE_HIND ? body.mesh.colors : BODY[creature](cell, true).mesh.colors, /* (in clay its eyes are as grey as it) */ black = (i) => C0[4 * i] + C0[4 * i + 1] + C0[4 * i + 2] === 0;
// How much of it is the pictures' to change: not its hooves, nor close about its eyes (and a deer's ears).
const free = new Float32Array(n).fill(1);
{
    const hoof = body.frame.bones.map(([name]) => /^leg\d\.3$|^hand|^toes/.test(name)), W4 = body.skin.boneWeights, B4 = body.skin.boneIndices;
    for (let i = 0; i < n; i++) {
        for (let k = 0; k < 4; k++) if (hoof[B4[4 * i + k]]) free[i] -= W4[4 * i + k];
        // (Nor its lips and the inside of its mouth, if it has one that opens: evened, they would close.)
        if (body.mouth && skin[i] && /^(head|jaw)/.test(body.frame.bones[B4[4 * i]][0])) free[i] *= 1 - body.mouth.near(P0.subarray(3 * i, 3 * i + 3));
        if (!skin[i] || (LIKE_HIND ? P0[3 * i + 1] < 1.4 : !/^head/.test(body.frame.bones[B4[4 * i]][0]))) continue;
        let d2 = 1;
        for (let k = 0; k < riders.length; k++) if (seats[k] >= 0 && (LIKE_HIND || black(riders[k]))) { const j = riders[k]; d2 = Math.min(d2, (P0[3 * i] - P0[3 * j]) ** 2 + (P0[3 * i + 1] - P0[3 * j + 1]) ** 2 + (P0[3 * i + 2] - P0[3 * j + 2]) ** 2); }
        free[i] = Math.min(free[i], Math.max(0, Math.min(1, (Math.sqrt(d2) - 0.015) / 0.03)));
    }
}
say(`${n} vertices, ${riders.length} riding`);

function normals() {
    N.fill(0);
    for (let t = 0; t < I.length; t += 3) {
        const a = 3 * I[t], b = 3 * I[t + 1], c = 3 * I[t + 2];
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z;
    }
    for (let i = 0; i < 3 * n; i += 3) { const l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
}
normals();

/** `A` (`m` numbers a vertex) evened with its neighbours' `times` over, `share` of the way each. */
function evened(A, m, times, share = 1) {
    let B = Float32Array.from(A), C = Float32Array.from(A);
    for (let k = 0; k < times; k++) {
        for (let i = 0; i < n; i++) if (skin[i]) {
            const from = start[i], to = start[i + 1], g = share / (to - from);
            for (let a = 0; a < m; a++) { let s = 0; for (let j = from; j < to; j++) s += B[m * near[j] + a]; C[m * i + a] = (1 - share) * B[m * i + a] + g * s; }
        }
        [B, C] = [C, B];
    }
    return B;
}

// --- the pictures: what of each is it, and which way each place of it faces ------------------------------
const dsine = bro.vision.loadNormal(`${BESIDE}/brovisionml/weights/dsine`, { device: 'gpu' });
const crude = body.mesh.normals, pictures = given.map((g) => {
    const [what, file] = g.split('='), [kind, view] = what.split(':'), img = bro.image.decodeOriented(file), from = img.pixels;
    const w = img.width, h = img.height, s = h / H, cam = cameraFor(bent(body, {}, VIEW[view], P0, crude).positions), up = bent(body, {}, VIEW[view], P0, crude).up;
    const v = { kind, view, w, h, s, cam, up, c: Math.cos(-VIEW[view]), z: Math.sin(-VIEW[view]) };
    // (The empty ground is the dark that reaches the picture's edge; a dark fold within it is it.)
    const empty = v.empty = new Uint8Array(w * h), stack = [];
    const put = (o) => { if (!empty[o] && from[4 * o] + from[4 * o + 1] + from[4 * o + 2] <= 50) { empty[o] = 1; stack.push(o); } };
    for (let x = 0; x < w; x++) { put(x); put((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { put(y * w); put(y * w + w - 1); }
    while (stack.length) { const o = stack.pop(), x = o % w; if (x) put(o - 1); if (x < w - 1) put(o + 1); if (o >= w) put(o - w); if (o < w * (h - 1)) put(o + w); }
    if (kind === 'outline') return v;
    const nm = dsine.estimate({ width: w, height: h, data: from }, { fx: cam.k * s, fy: cam.k * s, cx: w / 2, cy: h / 2 });
    if (nm.width !== w || nm.height !== h) throw new Error(`normals are ${nm.width}x${nm.height}, of a picture ${w}x${h}`);
    v.nm = Float32Array.from(nm.normals);
    return v;
});
say(`${pictures.length} pictures read`);

/** Where each vertex falls in picture `v`, which way it faces there, and which are seen. */
function project(v) {
    const { w, h, s, cam, c, z: sn, up } = v, at = new Float32Array(3 * n), dir = new Float32Array(3 * n), [, , , , uy, uz, , by, bz] = cam.axes;
    for (let i = 0; i < n; i++) {
        const x = P[3 * i], z = P[3 * i + 2] - body.mid, q = cam.see(c * x + sn * z, P[3 * i + 1] + up, -sn * x + c * z);
        at[3 * i] = q[0] * w / W; at[3 * i + 1] = q[1] * s; at[3 * i + 2] = q[2];
        const nx = c * N[3 * i] + sn * N[3 * i + 2], ny = N[3 * i + 1], nz = -sn * N[3 * i] + c * N[3 * i + 2];
        dir[3 * i] = nx; dir[3 * i + 1] = uy * ny + uz * nz; dir[3 * i + 2] = by * ny + bz * nz;
    }
    const buf = new Float32Array(w * h).fill(1e9);
    for (let t = 0; t < I.length; t += 3) {
        const a = 3 * I[t], b = 3 * I[t + 1], d = 3 * I[t + 2], x0 = at[a], y0 = at[a + 1], x1 = at[b], y1 = at[b + 1], x2 = at[d], y2 = at[d + 1];
        const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
        if (Math.abs(area) < 1e-9) continue;
        const ya = Math.max(0, Math.ceil(Math.min(y0, Math.min(y1, y2)))), yb = Math.min(h - 1, Math.max(y0, Math.max(y1, y2)));
        const xa = Math.max(0, Math.ceil(Math.min(x0, Math.min(x1, x2)))), xb = Math.min(w - 1, Math.max(x0, Math.max(x1, x2)));
        const z0 = at[a + 2], z1 = at[b + 2], z2 = at[d + 2], per = 1 / area;
        for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
            const p = ((x1 - x) * (y2 - y) - (x2 - x) * (y1 - y)) * per, q = ((x2 - x) * (y0 - y) - (x0 - x) * (y2 - y)) * per, r = 1 - p - q;
            if (p < 0 || q < 0 || r < 0) continue;
            const z = p * z0 + q * z1 + r * z2, o = y * w + x;
            if (z < buf[o]) buf[o] = z;
        }
    }
    return { at, dir, buf };
}
/** A way in a picture (right, up, to the eye) as a way about the body. */
function home(v, r, u, e) {
    const [, , , , uy, uz, , by, bz] = v.cam.axes, y = uy * u + by * e, z = uz * u + bz * e;
    return [v.c * r - v.z * z, y, v.z * r + v.c * z];
}
const outlines = pictures.filter((v) => v.kind === 'outline');
/** How much of the outlines agree: what both cover over what either does. */
const agree = () => outlines.map((v) => { const { buf } = project(v); let both = 0, either = 0; for (let o = 0; o < buf.length; o++) { const a = buf[o] < 1e8, b = !v.empty[o]; both += a && b; either += a || b; } return `${v.view} ${(100 * both / either).toFixed(1)}%`; }).join(', ');

// --- its outline to theirs --------------------------------------------------------------------------------
say(`outlines agree: ${agree()}`);
for (let round = 0; round < 5; round++) {
    let D = new Float32Array(3 * n);
    const weight = new Float32Array(n);
    for (const v of outlines) {
        const { at, dir, buf } = project(v), { w, h, s } = v, most = 45 * s;
        const away = (M, test, x, y) => { const a = Math.round(x), b = Math.round(y); return a < 0 || b < 0 || a >= w || b >= h || (test ? M[b * w + a] > 1e8 : M[b * w + a] === 1); };
        for (let i = 0; i < n; i++) if (skin[i] && Math.abs(dir[3 * i + 2]) < 0.3) {
            const x = at[3 * i], y = at[3 * i + 1], l = Math.hypot(dir[3 * i], dir[3 * i + 1]), dx = dir[3 * i] / l, dy = -dir[3 * i + 1] / l;
            // (On its own outline: nothing of it just outside.)
            if (!away(buf, true, x + 3 * dx, y + 3 * dy) || !away(buf, true, x + 8 * dx, y + 8 * dy)) continue;
            let k = 0;
            if (!away(v.empty, false, x, y)) { while (k < most && !away(v.empty, false, x + (k + 1) * dx, y + (k + 1) * dy)) k++; } else { while (k > -most && away(v.empty, false, x + k * dx, y + k * dy)) k--; }
            if (Math.abs(k) >= most) continue;
            const m = k * at[3 * i + 2] / (v.cam.k * s), way = home(v, dir[3 * i] / l, dir[3 * i + 1] / l, 0);
            for (let a = 0; a < 3; a++) D[3 * i + a] += m * way[a];
            weight[i]++;
        }
    }
    for (let i = 0; i < n; i++) if (weight[i]) for (let a = 0; a < 3; a++) D[3 * i + a] /= weight[i];
    // The rest of it follows, as smoothly as may be.
    let A = Float32Array.from(D), B = new Float32Array(3 * n);
    for (let k = 0; k < 120; k++) {
        for (let i = 0; i < n; i++) if (skin[i]) {
            const from = start[i], to = start[i + 1], g = 0.999 / (to - from), o = 3 * i, hold = weight[i] ? 0.35 : 0;
            let x = 0, y = 0, z = 0;
            for (let j = from; j < to; j++) { const q = 3 * near[j]; x += A[q]; y += A[q + 1]; z += A[q + 2]; }
            B[o] = hold * D[o] + (1 - hold) * g * x; B[o + 1] = hold * D[o + 1] + (1 - hold) * g * y; B[o + 2] = hold * D[o + 2] + (1 - hold) * g * z;
        }
        [A, B] = [B, A];
    }
    D = evened(A, 3, 6);
    for (let i = 0; i < n; i++) if (skin[i]) {
        const m = mirror[i] < 0 ? i : mirror[i], s = mirror[i] < 0 ? 1 : -1, f = 0.85 * free[i];
        P[3 * i] += f * (D[3 * i] + s * D[3 * m]) / 2; P[3 * i + 1] += f * (D[3 * i + 1] + D[3 * m + 1]) / 2; P[3 * i + 2] += f * (D[3 * i + 2] + D[3 * m + 2]) / 2;
    }
    normals();
}
// (Its own bumps and seams off: what is under the flesh now is a plain form; its hooves, eyes and ears as they are.)
{ const E = evened(P, 3, 12, 0.6); for (let i = 0; i < n; i++) if (skin[i]) for (let a = 0; a < 3; a++) P[3 * i + a] += free[i] * (E[3 * i + a] - P[3 * i + a]); normals(); }
// (What stands out further than it can be seated all along, a horn or a spike, goes whole, as the skin about its root does.)
{
    const whole = new Map();
    for (const [k, i] of riders.entries()) { const r = find(i); let w = whole.get(r); if (!w) whole.set(r, w = { to: [0, 0, 0], much: 0, some: false }); const j = seats[k]; if (j < 0) { w.some = true; continue; } const g = Math.exp(-((P0[3 * i] - P0[3 * j]) ** 2 + (P0[3 * i + 1] - P0[3 * j + 1]) ** 2 + (P0[3 * i + 2] - P0[3 * j + 2]) ** 2) / 0.0004); w.much += g; for (let a = 0; a < 3; a++) w.to[a] += g * (P[3 * j + a] - P0[3 * j + a]); }
    for (const [k, i] of riders.entries()) { const w = whole.get(find(i)); if (w.some) { if (w.much > 1e-9) for (let a = 0; a < 3; a++) P[3 * i + a] = P0[3 * i + a] + w.to[a] / w.much; } else for (let a = 0; a < 3; a++) P[3 * i + a] = P0[3 * i + a] + P[3 * seats[k] + a] - P0[3 * seats[k] + a]; }
}
normals();
say(`outlines agree: ${agree()}`);

// --- its two states --------------------------------------------------------------------------------------------
/** Which way picture `v` says its place (x, y) faces: the estimate's x runs to the left. */
function facing(v, x, y, to) {
    const j = Math.min(v.w - 2, Math.max(0, Math.floor(x))), i = Math.min(v.h - 2, Math.max(0, Math.floor(y))), f = x - j, g = y - i, p = v.w * v.h, o = i * v.w + j, M = v.nm;
    for (let a = 0; a < 3; a++) to[a] = (a ? 1 : -1) * ((M[a * p + o] * (1 - f) + M[a * p + o + 1] * f) * (1 - g) + (M[a * p + o + v.w] * (1 - f) + M[a * p + o + v.w + 1] * f) * g);
}
const states = ['loose', 'active'].map((kind) => {
    const T = new Float32Array(3 * n), sure = new Float32Array(n), t = [0, 0, 0];
    let off = 0, count = 0;
    for (const v of pictures) if (v.kind === kind) {
        const { at, dir, buf } = project(v);
        for (let i = 0; i < n; i++) if (skin[i] && dir[3 * i + 2] > 0.25) {
            const x = at[3 * i], y = at[3 * i + 1], X = Math.round(x), Y = Math.round(y), o = Y * v.w + X;
            if (X < 5 || Y < 5 || X >= v.w - 5 || Y >= v.h - 5 || at[3 * i + 2] > buf[o] + 0.01) continue;
            if (v.empty[o] || v.empty[o + 5] || v.empty[o - 5] || v.empty[o + 5 * v.w] || v.empty[o - 5 * v.w]) continue;
            facing(v, x, y, t);
            const way = home(v, t[0], t[1], t[2]), g = (dir[3 * i + 2] - 0.25) ** 2;
            for (let a = 0; a < 3; a++) T[3 * i + a] += g * way[a];
            sure[i] += g;
            off += way[0] * N[3 * i] + way[1] * N[3 * i + 1] + way[2] * N[3 * i + 2]; count++;
        }
    }
    // Both its sides told by both; where neither was seen, as its plain form faces.
    const F = new Float32Array(3 * n), know = new Float32Array(n);
    for (let i = 0; i < n; i++) if (skin[i]) {
        const m = mirror[i], both = m >= 0 ? 1 : 0, g = sure[i] + both * (both ? sure[m] : 0), k = know[i] = free[i] * Math.min(1, g / 0.12);
        let x = T[3 * i], y = T[3 * i + 1], z = T[3 * i + 2];
        if (both) { x -= T[3 * m]; y += T[3 * m + 1]; z += T[3 * m + 2]; }
        const l = Math.sqrt(x * x + y * y + z * z) || 1;
        for (const [a, e] of [x, y, z].entries()) F[3 * i + a] = k * e / l + (1 - k) * N[3 * i + a];
        const q = Math.sqrt(F[3 * i] ** 2 + F[3 * i + 1] ** 2 + F[3 * i + 2] ** 2) || 1;
        for (let a = 0; a < 3; a++) F[3 * i + a] /= q;
    } else for (let a = 0; a < 3; a++) F[3 * i + a] = N[3 * i + a];
    // Along each edge, how much higher its far end must be for the skin there to face so: each
    // vertex's height then the one that suits all its edges best (conjugate gradients). Weakly held
    // to none, which takes off what the estimate has wrong over a whole flank.
    const g = new Float32Array(near.length), HOLD = (cell / 0.14) ** 2 * 6;
    for (let i = 0; i < n; i++) if (skin[i]) for (let e = start[i]; e < start[i + 1]; e++) {
        const j = near[e], o = 3 * i, q = 3 * j, tx = F[o] + F[q], ty = F[o + 1] + F[q + 1], tz = F[o + 2] + F[q + 2], x = P[q] - P[o], y = P[q + 1] - P[o + 1], z = P[q + 2] - P[o + 2];
        const mx = N[o] + N[q], my = N[o + 1] + N[q + 1], mz = N[o + 2] + N[q + 2], up = (tx * mx + ty * my + tz * mz) / 2, plain = (x * mx + y * my + z * mz) / 2;
        g[e] = Math.max(-1.2 * cell, Math.min(1.2 * cell, plain - (x * tx + y * ty + z * tz) / Math.max(0.5, up)));
    }
    // (edge i to j asks h[j] - h[i] = g; j to i asks the same the other way round.)
    const b = new Float64Array(n), h = new Float64Array(n), times = (x, y) => {
        for (let i = 0; i < n; i++) if (skin[i]) { let s = (HOLD + 20 * (1 - free[i]) + start[i + 1] - start[i]) * x[i]; for (let e = start[i]; e < start[i + 1]; e++) s -= x[near[e]]; y[i] = s; }
    };
    for (let i = 0; i < n; i++) if (skin[i]) for (let e = start[i]; e < start[i + 1]; e++) { b[i] -= g[e] / 2; b[near[e]] += g[e] / 2; }
    const r = Float64Array.from(b), p = Float64Array.from(b), q = new Float64Array(n);
    let rr = 0; for (let i = 0; i < n; i++) rr += r[i] * r[i];
    const first = rr;
    let k = 0;
    for (; k < 400 && rr > 1e-6 * first; k++) {
        times(p, q);
        let pq = 0; for (let i = 0; i < n; i++) pq += p[i] * q[i];
        const al = rr / pq; let now = 0;
        for (let i = 0; i < n; i++) { h[i] += al * p[i]; r[i] -= al * q[i]; now += r[i] * r[i]; }
        const be = now / rr; rr = now;
        for (let i = 0; i < n; i++) p[i] = r[i] + be * p[i];
    }
    let lo = 0, hi = 0;
    for (let i = 0; i < n; i++) { h[i] = 0.03 * Math.tanh(h[i] / 0.03); lo = Math.min(lo, h[i]); hi = Math.max(hi, h[i]); }
    say(`${kind}: faced ${(off / count).toFixed(3)} with its plain form; heights ${(100 * lo).toFixed(1)} to ${(100 * hi).toFixed(1)} cm in ${k} rounds`);
    return { h: Float32Array.from(h), F };
});
const file = new Float32Array(1 + 11 * n);
file[0] = cell; file.set(P, 1); file.set(states[0].h, 1 + 3 * n); file.set(states[1].h, 1 + 4 * n); file.set(states[0].F, 1 + 5 * n); file.set(states[1].F, 1 + 8 * n);
fs.writeFileSync(out, new Uint8Array(file.buffer));
say(`written ${out}`);
