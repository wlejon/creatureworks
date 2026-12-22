// A body from a picture's measurements (maps/<name>_read.json: each limb's middle and how thick it is there, from its side and its top), turned to metres, bones and flesh. Places are given in pixels of its side picture.
//   const m = measured({ name, K, x0, ground, wide, trunk, spine, legs }) -> { frame, at, tube, limb, parts, ... }
// K metres a pixel; x0, ground: the pixels that are z = 0 and y = 0; wide: [[x, half its width]...]; trunk: [[x, y, half its height]...] from its nose's root to its tail's tip;
// spine: { bone: [x, y] } from its pelvis forward, then its tail back; legs: { fore, hind }: { joints: [[x, y]...5], out: [how far out each is], rows: [[x, y, half thickness]...], flat }
import { frameOf } from "/lib/nature/beast.js";
import { HOME } from "../tools/home.js";
const fs = require('fs'), mix = (a, b, t) => a + (b - a) * t;
export const read = (name) => JSON.parse(fs.readFileSync(`${HOME}/maps/${name}_read.json`, 'utf8')).limbs;
/** A value from [key, value]s in order, straight between them. */
export const table = (T, k) => { if (k <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (k <= T[i][0]) return mix(T[i - 1][1], T[i][1], (k - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
/** Rows of numbers drawn out into many through a smooth curve. */
export const drawn = (rows, N) => Array.from({ length: N + 1 }, (_, k) => { const f = k / N * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[Math.max(0, Math.min(rows.length - 1, i + e))]); return b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j])))); });
/** A reading evened out (each place with those beside it) and every `n`th of it kept, its ends too. */
export const evened = (L, n = 2, r = 2) => L.map((p, i) => p.map((_, j) => { let s = 0, w = 0; for (let k = -r; k <= r; k++) { const q = L[i + k]; if (q && L[i - k]) { s += q[j]; w++; } } return s / w; })).filter((_, i) => i % n === 0 || i === L.length - 1);

export function measured({ K, x0, ground, wide, trunk, spine, legs, more = [], melts = 0.02 /* how softly its trunk's pieces go over into each other: more in a big one, or they show as rings */ }) {
    const at = ([x, y], out = 0) => [out * K, (ground - y) * K, (x0 - x) * K], names = Object.keys(spine), chain = names.filter((n) => !/^tail/.test(n)), tails = names.filter((n) => /^tail/.test(n));
    const bones = [...chain.map((n, i) => [n, at(spine[n]), i - 1]), ...tails.map((n, i) => [n, at(spine[n]), i ? chain.length + i - 1 : 0])];
    for (const [n, p, out, from] of more) bones.push([n, at(p, out), bones.findIndex(([b]) => b === from)]);
    // (One with no legs: frameOf gives everything at least two; those are taken off it again.)
    const bare = (f) => ({ ...f, bones: f.bones.slice(0, bones.length), at: f.at.slice(0, bones.length), legs: [], of: Object.fromEntries(bones.map(([n], i) => [n, i])) });
    const frame = !Object.keys(legs).length ? bare(frameOf({ spine: bones, hind: [0, 1, 2, 3, 4].map(() => [0, 0, 0]), neck: {} })) : frameOf({ spine: bones, ...Object.fromEntries(Object.entries(legs).map(([k, L]) => [k, L.joints.map((p, i) => at(p, L.out[i]))])), neck: {} }), of = frame.of, parts = [];
    const add = (bone, a, b, ra, rb, also = {}) => parts.push({ bone: of[bone], a, b, ra: ra * K, rb: rb * K, melt: 0.02, ...also });
    /** A line of round-ended pieces from pixel to pixel, `out` of its middle: what most of a body is. */
    const piece = (bone, a, b, ra, rb, out = [0, 0], also) => add(bone, at(a, out[0]), at(b, out[1]), ra, rb, also);
    const pair = (bone, a, b, ra, rb, out, also) => { for (const s of [1, -1]) piece(bone.replace('±', s > 0 ? '+' : '-'), a, b, ra, rb, out.map((v) => v * s), also); };
    // Its trunk, its neck and its tail, all one: each piece on the bone whose stretch of it it lies in.
    const near = ([x, y]) => { let best = 0, d = 1e9; trunk.forEach(([u, v], i) => { const e = Math.hypot(u - x, v - y); if (e < d) { d = e; best = i; } }); return best; };
    const ahead = chain.map((n) => near(spine[n])), behind = tails.map((n) => near(spine[n]));
    const boneAt = (i) => { if (behind.length && i >= behind[0]) { let k = behind.length - 1; while (k && behind[k] > i) k--; return tails[k]; } let k = chain.length - 1; while (k && ahead[k] <= i) k--; return chain[k]; };
    const flat = ([x, , r]) => Math.max(0.5, Math.min(3, table(wide, x) / Math.max(r, 1)));
    for (let i = 0; i + 1 < trunk.length; i++) { const [a, b] = [trunk[i], trunk[i + 1]]; piece(boneAt(i), a, b, a[2], b[2], [0, 0], { flat: flat(a), flatb: flat(b), melt: melts, run: 1 }); }
    // Its legs, each piece on the bone its height is at. (Its joints go down it; its rows are given from its top.)
    for (const [n, leg] of frame.legs.entries()) {
        const L = legs[leg.fore ? 'fore' : 'hind'], far = []; let s = 0; L.joints.forEach((p, i) => { if (i) s += Math.hypot(p[0] - L.joints[i - 1][0], p[1] - L.joints[i - 1][1]); far.push([s, L.out[i]]); });
        let gone = 0; const J = L.joints.map((p) => { let best = 0, d = 1e9; L.rows.forEach(([u, v], i) => { const e = Math.hypot(u - p[0], v - p[1]); if (e < d) { d = e; best = i; } }); return best; });
        for (let i = 0; i + 1 < L.rows.length; i++) {
            const [a, b] = [L.rows[i], L.rows[i + 1]], step = Math.hypot(b[0] - a[0], b[1] - a[1]), k = i >= J[3] ? 3 : i >= J[2] ? 2 : i >= J[1] ? 1 : 0, f = L.flat?.[k] ?? 0.9;
            piece(`leg${n}.${k}`, a, b, a[2], b[2], [table(far, gone) * leg.side, table(far, gone + step) * leg.side], { flat: f, flatb: L.flat?.[i + 1 >= J[3] ? 3 : i + 1 >= J[2] ? 2 : i + 1 >= J[1] ? 1 : 0] ?? 0.9, melt: 0.012, run: 2 + n }); gone += step;
        }
    }
    return { K, at, frame, parts, add, piece, pair, boneAt, near, px: (v) => v * K };
}

const sub = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A horn, a claw, a spike: round a line of places, `r` thick at its root and fine at its tip, `flat` times as wide as it is deep, its breadth along `across`. */
export function horn({ sheet, vertex }, line, r, { bone, color, flat = 1, across = [1, 0, 0], sharp = 0.8, rings = 0, blunt = false, U = 12, V = 10 }) {
    // (blunt: its end is round, and so has more of its rings toward it.)
    const share = (j) => (blunt ? 1 - (1 - j / U) ** 2.6 : j / U), fine = blunt && drawn(line, 40 * U), P = blunt ? Array.from({ length: U + 1 }, (_, j) => fine[Math.round(40 * U * share(j))]) : drawn(line, U);
    const at = P.map((p, j) => {
        const u = share(j), way = unit(sub(P[Math.min(U, j + 1)], P[Math.max(0, j - 1)])), n = unit(cross(way, across)), w = unit(cross(n, way)), thick = (r * (1 - u) ** sharp + 0.0004) * (1 + rings * Math.sin(u * 40));
        return Array.from({ length: V + 1 }, (_, i) => { const v = i / V * 2 * Math.PI, c = Math.cos(v), s = Math.sin(v); return p.map((x, k) => x + (c * w[k] * flat + s * n[k]) * thick); });
    });
    // (Its normals from its own surface: a stout cone's lean well forward.)
    sheet(at.map((row, j) => row.map((p, i) => { const round = sub(row[i === V ? 1 : i + 1], row[i === 0 ? V - 1 : i - 1]), along = sub(at[Math.min(U, j + 1)][i], at[Math.max(0, j - 1)][i]); return vertex(p, unit(cross(round, along)), color(share(j)), 0, bone); })));
}
/** A flat nail, as an ape has: a plate that lies in the top of a toe or a finger, comes out of its flesh behind and stands free of it before.
 *  root, tip: the middle of the toe where the nail begins and of its round end; r: how thick the toe is there; up: which way its top is; wide: how far round the toe it goes to either side (radians); over: how far it stands out past the toe's end, in r. */
export function nail({ sheet, vertex }, root, tip, r, { bone, color, up = [0, 1, 0], wide = 0.85, thick = 0.09, over = 0.12, down = 1.05, U = 16, V = 9 }) {
    const long = unit(sub(tip, root)), side = unit(cross(long, up)), top = unit(cross(side, long)), L = Math.hypot(...sub(tip, root)), all = L + r * down, N = 2 * (V + 1);
    const put = (c, a, h) => c.p.map((x, k) => x + Math.sin(a) * side[k] * h + Math.cos(a) * c.d[k] * h); /* (at the angle a round the toe, h out from its middle) */
    const at = Array.from({ length: U + 2 }, (_, j) => {
        const u = Math.min(1, j / U), w = wide * Math.min(1, 0.55 + 0.45 * Math.sqrt(Math.min(1, u / 0.3))), free = Math.max(0, (u - 0.72) / 0.28) ** 2, out = r * (0.93 + 0.13 * Math.min(1, u / 0.22) + over * free), t = r * thick * (1 + 0.5 * u);
        // (Its corners lie back of its middle: the free edge is round.)
        const ring = Array.from({ length: N }, (_, i) => { const over = i <= V, e = over ? -1 + 2 * i / V : 1 - 2 * (i - V - 1) / V, s = u * (all - 0.42 * r * Math.abs(e) ** 2.4), q = Math.max(0, s - L) / r; return put({ p: root.map((x, k) => x + long[k] * Math.min(s, L)), d: top.map((x, k) => x * Math.cos(q) + long[k] * Math.sin(q)) }, w * e, over ? out - 0.6 * t * e ** 6 : out - t); }); ring.push(ring[0]);
        return j <= U ? ring : ring.map((p, i) => { const o = ring[i === N ? 0 : i], b = ring[(2 * V + 1 - (i === N ? 0 : i) + N) % N]; return o.map((x, k) => (x + b[k]) / 2); });
    });
    sheet(at.map((row, j) => row.map((p, i) => { const round = sub(row[i === N ? 1 : i + 1], row[i === 0 ? N - 1 : i - 1]), e = Math.min(U, j), along = sub(at[Math.min(U, e + 1)][i], at[Math.max(0, e - 1)][i]); return vertex(p, j > U ? long : unit(cross(round, along)), color(Math.min(1, j / U)), 0, bone); })));
}
