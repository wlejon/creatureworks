// Hard-shelled animals: each piece of one turned about its own line, hung on one bone and kept its shape,
// with what is on it (seams, pits, plates, bristles) worked into it. Plain arrays: made without a graphics card.
//   BUG[name]() -> { bones: [{ name, at, parent }], legs, positions, indices, colors (4: the last its fur), uvs, bone (a vertex's), kind (a vertex's: KIND), look }
import { stand } from "../motion/crawl.js";
import { noise } from "./noise.js";

export const KIND = ['shell', 'wet', 'bristle', 'clear', 'scales', 'vane', 'plume', 'quill', 'beat'];
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export const gauss = (x, w) => Math.exp(-x * x / (2 * w * w));
/** A smooth run through rows of numbers, t 0 to 1. */
export const along = (rows, t) => { const f = t * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), u = f - i, g = (k) => rows[Math.max(0, Math.min(rows.length - 1, k))]; return rows[0].map((_, a) => { const [q, r, w, x] = [g(i - 1)[a], g(i)[a], g(i + 1)[a], g(i + 2)[a]]; return r + 0.5 * u * (w - q + u * (2 * q - 5 * r + 4 * w - x + u * (3 * (r - w) + x - q))); }); };

export { mix, smooth, over, add, sub, unit };
export function maker() {
    const bones = [], legs = [], positions = [], indices = [], colors = [], uvs = [], bone = [], bone2 = [], blend = [], kind = [], wings = []; let seed = 12345;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, of = (name) => { const i = bones.findIndex((b) => b.name === name); if (i < 0) throw new Error(`no bone ${name}`); return i; };
    const hang = (name, at, parent) => { bones.push({ name, at, parent: parent === undefined ? -1 : of(parent) }); return bones.length - 1; };
    /** A piece turned about a line: rows [x, y, z, half width, up, down], smoothed. `skin(t, a, at)` ->
     * { d: how far out it stands (m), c: its colour, h: its fur } (t along it, a round it from its left over its top). */
    const turned = (on, rows, skin, { n = 40, m = 32, up = [0, 1, 0], as = 0 } = {}) => {
        const b = typeof on === 'number' ? on : of(on), first = positions.length / 3; let gone = 0, last = null;
        // (An end left open is rounded off: CAP more rows, its last one's width drawn in to nothing.)
        const CAP = 4, ends = [0, 1].map((t) => { const r = along(rows, t); return Math.max(r[3], r[4]) > 0.002 ? CAP : 0; }), all = n + ends[0] + ends[1];
        for (let q = 0; q <= all; q++) {
            const j = Math.max(0, Math.min(n, q - ends[0])), beyond = q < ends[0] ? (ends[0] - q) / CAP : q > ends[0] + n ? (q - ends[0] - n) / CAP : 0;
            // (Its rows closer at its ends, where it rounds off.)
            const t = 0.5 - 0.5 * Math.cos(Math.PI * j / n), r = along(rows, t), c = r.slice(0, 3), w = unit(sub(along(rows, Math.min(1, t + 0.01)).slice(0, 3), along(rows, Math.max(0, t - 0.01)).slice(0, 3)));
            if (beyond) { const k = Math.sqrt(Math.max(0, 1 - beyond * beyond)), far = beyond * Math.min(r[3], r[4]) * (j ? 1 : -1); for (let e = 0; e < 3; e++) c[e] += w[e] * far; for (let e = 3; e < r.length; e++) r[e] *= k; }
            const side = unit(cross(up, w)), top = cross(w, side); if (last) gone += Math.hypot(...sub(c, last)); last = c;
            for (let i = 0; i < m; i++) {
                const a = i / m * 2 * Math.PI, C = Math.cos(a), Z = Math.sin(a), rs = Math.max(1e-4, r[3]), ru = Math.max(1e-4, Z > 0 ? r[4] : r[5] ?? r[4]);
                const at = add(add(c, side, rs * C), top, ru * Z), out = unit(add(side.map((v) => v * C / rs), top, Z / ru)), k = skin(t, a, at, out), p = k.d ? add(at, out, k.d) : at;
                positions.push(...p); colors.push(...k.c, k.h ?? 0); uvs.push(gone, a * (rs + ru) / 2); if (k.b2 !== undefined) { const q = bone.length; bone2[q] = k.b2; blend[q] = k.w; } bone.push(k.b ?? b); kind.push(as);
            }
        }
        for (let j = 0; j < all; j++) for (let i = 0; i < m; i++) { const A = first + j * m + i, B = first + j * m + (i + 1) % m, c = A + m, d = B + m; indices.push(A, B, c, B, d, c); }
        return { first: first + ends[0] * m, n, m, b, ends };
    };
    const ball = (on, at, r, c, as = 1) => turned(on, Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [at[0], at[1], at[2] - r[2] * Math.cos(a), r[0] * Math.sin(a), r[1] * Math.sin(a), r[1] * Math.sin(a)]; }), (t, a, p) => ({ c: typeof c === 'function' ? c(p) : c }), { n: typeof c === 'function' ? 80 : 24, m: typeof c === 'function' ? 80 : 32, as });
    /** Bristles on a piece: `count`, each `long` (m), leaning `lean` of its length back along the piece; `where(t, a)` how likely. */
    const bristles = ({ first, n, m, b }, count, long, half, c, { lean = 0.6, where = () => 1 } = {}) => {
        const P = (j, i) => positions.slice(3 * (first + j * m + (i + m) % m), 3 * (first + j * m + (i + m) % m) + 3);
        for (let k = 0; k < count; k++) {
            const j = Math.max(1, Math.min(n - 1, Math.round(Math.acos(1 - 2 * rnd()) / Math.PI * n))), i = Math.floor(rnd() * m), t = 0.5 - 0.5 * Math.cos(Math.PI * j / n); if (rnd() > where(t, i / m * 2 * Math.PI)) continue;
            const at = P(j, i), w = unit(sub(P(j + 1, i), P(j - 1, i))), r = unit(sub(P(j, i + 1), P(j, i - 1))), out = unit(cross(r, w)), s = long * (0.6 + 0.8 * rnd());
            const way = unit(add(add(out, w, lean), r, 0.5 * (rnd() - 0.5))), x = unit(cross(way, w)), y = cross(way, x), o = positions.length / 3;
            for (let q = 0; q < 3; q++) { const a = q * 2 * Math.PI / 3; positions.push(...add(add(at, x, half * Math.cos(a)), y, half * Math.sin(a))); }
            positions.push(...add(at, way, s));
            for (let q = 0; q < 4; q++) { colors.push(...c, 0); uvs.push(0, 0); bone.push(b); kind.push(2); }
            for (let q = 0; q < 3; q++) indices.push(o + q, o + 3, o + (q + 1) % 3);
        }
    };
    /** A thin sheet, `at(i, j)` -> { p, c (4: see-through), b, b2, w: how much of b2 }, n by m. */
    const sheet = (n, m, at, flip, as) => { const o = positions.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const { p, c, b, b2, w, uv } = at(i, j), k = positions.length / 3; positions.push(...p); colors.push(...c); uvs.push(...(uv ?? [i / n, j / m])); bone.push(b); bone2[k] = b2; blend[k] = w; kind.push(as); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; indices.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); } };
    /** A leg's four bones, as it stands. Gives its joints, its foot's tip last. */
    const leg = (name, side, plan, parent) => { const [{ J }] = stand([plan]), first = bones.length; for (let k = 0; k < 4; k++) hang(`${name}.${k}`, J[k], k ? `${name}.${k - 1}` : parent); legs.push({ name, bone: first, joints: 4, side, fore: plan.foot[1] > plan.base[2], tip: J[4], plan, toed: true }); return J; };
    /** A piece straight from p to q: rows of [how far, half width, half height]. */
    const rod = (p, q, r) => r.map(([t, a, b = a]) => [...add(p, sub(q, p), t), a, b, b]);
    /** Where a piece's outside is, going from inside it at `p` along `way`. */
    const face = ({ first, n, m }, p, way) => { const w = unit(way); let best = [9, p]; for (let k = first; k < first + (n + 1) * m; k++) { const q = positions.slice(3 * k, 3 * k + 3), v = sub(q, p), t = dot(v, w), off = Math.hypot(...sub(v, w.map((e) => e * t))); if (t > 0 && off < best[0]) best = [off, add(p, w, t)]; } return best[1]; };
    const done = (look, more = {}) => ({ ...more, bone2: Uint32Array.from(bone, (b, i) => bone2[i] ?? b), blend: Float32Array.from(bone, (_, i) => blend[i] ?? 0), bones, legs, positions: new Float32Array(positions), indices: new Uint32Array(indices), colors: new Float32Array(colors), uvs: new Float32Array(uvs), bone: Uint32Array.from(bone), kind: Uint8Array.from(kind), look });
    return { hang, turned, ball, bristles, leg, rod, face, done, rnd, of, sheet, bones, wings, positions, indices, colors, uvs, bone, bone2, blend, kind };
}

export const BUG = {
    // A black wood ant, 1.5 m from jaws to tail (it is 8 mm).
    ant() {
        const { hang, turned, ball, bristles, leg, rod, done } = maker(), BLACK = [0.0035, 0.0033, 0.0038], BROWN = [0.016, 0.0065, 0.0035], GOLD = [0.2, 0.16, 0.095];
        const grain = ([x, y, z], k = 60) => 0.5 * noise(k * x, k * y, k * z) + 0.5 * noise(2.3 * k * x, 2.3 * k * y, 2.3 * k * z);
        hang('chest', [0, 0.5, 0.12]); hang('head', [0, 0.545, 0.37], 'chest'); hang('node', [0, 0.425, -0.14], 'chest'); hang('gaster', [0, 0.44, -0.27], 'node');
        for (const [k, s] of [['+', 1], ['-', -1]]) { hang(`jaw${k}`, [0.075 * s, 0.49, 0.69], 'head'); const A = [[0.055, 0.6, 0.66], [0.2, 0.71, 0.86], [0.235, 0.62, 1.0], [0.245, 0.5, 1.1]]; A.forEach(([x, y, z], i) => hang(`feel${k}${i}`, [s * x, y, z], i ? `feel${k}${i - 1}` : 'head')); }
        const head = turned('head', [[0, 0.555, 0.37, 0.03, 0.03, 0.03], [0, 0.565, 0.39, 0.1, 0.085, 0.07], [0, 0.565, 0.45, 0.152, 0.13, 0.11], [0, 0.56, 0.53, 0.162, 0.14, 0.125], [0, 0.545, 0.6, 0.148, 0.125, 0.115], [0, 0.525, 0.665, 0.115, 0.095, 0.085], [0, 0.505, 0.715, 0.075, 0.055, 0.045], [0, 0.495, 0.735, 0.02, 0.012, 0.012]],
            (t, a, p) => { const line = gauss(p[0], 0.004) * smooth(0.3, 0.45, t) * (Math.sin(a) > 0 ? 1 : 0), mouth = smooth(0.86, 0.95, t); return { d: 0.0011 * grain(p, 70) - 0.0025 * line - 0.004 * gauss(t - 0.8, 0.012) * (Math.sin(a) > 0 ? 1 : 0), c: over(over(BLACK, BROWN, 0.25 + 0.2 * grain(p, 25)), [0.09, 0.03, 0.012], 0.8 * mouth) }; }, { n: 110, m: 110 });
        bristles(head, 160, 0.03, 0.0011, GOLD, { lean: -0.2, where: (t, a) => (Math.sin(a) > 0.2 ? 1 : 0.3) });
        for (const s of [1, -1]) { ball('head', [0.143 * s, 0.603, 0.54], [0.024, 0.034, 0.045], [0.006, 0.006, 0.008]); ball('head', [0.055 * s, 0.606, 0.655], [0.022, 0.016, 0.024], BLACK, 0); }
        const chest = turned('chest', [[0, 0.545, 0.395, 0.03, 0.03, 0.03], [0, 0.54, 0.36, 0.06, 0.06, 0.05], [0, 0.535, 0.29, 0.108, 0.115, 0.1], [0, 0.53, 0.2, 0.112, 0.125, 0.115], [0, 0.515, 0.12, 0.09, 0.095, 0.11], [0, 0.505, 0.05, 0.082, 0.085, 0.11], [0, 0.485, -0.03, 0.086, 0.1, 0.1], [0, 0.455, -0.1, 0.068, 0.078, 0.075], [0, 0.43, -0.15, 0.028, 0.03, 0.03]],
            (t, a, p) => { const up = Math.sin(a), seam = gauss(p[2] - 0.245 + 0.1 * up, 0.006) + gauss(p[2] - 0.095 - 0.03 * up, 0.007) + gauss(p[2] - 0.035 + 0.03 * Math.cos(2 * a), 0.005) + gauss(up + 0.25, 0.04) * smooth(0.3, 0.2, p[2]); return { d: 0.0016 * grain(p, 60) - 0.006 * Math.min(1, seam), c: over(over(BLACK, BROWN, 0.3 + 0.25 * grain(p, 22)), [0.004, 0.003, 0.003], 0.6 * Math.min(1, seam)) }; }, { n: 130, m: 90 });
        bristles(chest, 140, 0.035, 0.0011, GOLD, { lean: -0.1, where: (t, a) => (Math.sin(a) > 0.3 ? 1 : 0.1) });
        turned('node', [[0, 0.428, -0.13, 0.026, 0.026], [0, 0.42, -0.17, 0.032, 0.03], [0, 0.415, -0.22, 0.036, 0.03], [0, 0.43, -0.28, 0.03, 0.028]], (t, a, p) => ({ d: 0.001 * grain(p), c: over(BLACK, BROWN, 0.6) }), { n: 24, m: 28 });
        turned('node', [[0, 0.4, -0.205, 0.02, 0.012], [0, 0.43, -0.207, 0.055, 0.032], [0, 0.49, -0.212, 0.066, 0.026], [0, 0.545, -0.218, 0.05, 0.014], [0, 0.565, -0.22, 0.006, 0.003]], (t, a, p) => ({ d: 0.001 * grain(p), c: over(BLACK, BROWN, 0.4) }), { n: 30, m: 40, up: [0, 0, 1] });
        // (Its tail's plates: each slipped under the one before it, its rim thin and paler.)
        const rims = [0.31, 0.55, 0.75, 0.89], plate = (t) => { let d = 0, rim = 0; for (const r of rims) { d -= 0.0055 * smooth(r - 0.002, r + 0.006, t); rim += gauss(t - r + 0.008, 0.006); d += 0.0022 * gauss(t - r + 0.01, 0.012); } return [d, Math.min(1, rim)]; };
        const gaster = turned('gaster', [[0, 0.435, -0.265, 0.025, 0.025, 0.025], [0, 0.445, -0.3, 0.1, 0.11, 0.09], [0, 0.45, -0.38, 0.172, 0.178, 0.16], [0, 0.45, -0.48, 0.2, 0.2, 0.185], [0, 0.445, -0.6, 0.196, 0.192, 0.18], [0, 0.43, -0.71, 0.158, 0.155, 0.145], [0, 0.41, -0.8, 0.098, 0.1, 0.09], [0, 0.39, -0.865, 0.03, 0.035, 0.03], [0, 0.385, -0.88, 0.004, 0.004, 0.004]],
            (t, a, p) => { const [d, rim] = plate(t); return { d: d + 0.0006 * grain(p, 90), c: over(over(BLACK, [0.009, 0.008, 0.007], 0.4 + 0.4 * grain(p, 30)), [0.05, 0.028, 0.013], 0.75 * rim) }; }, { n: 170, m: 110 });
        bristles(gaster, 2600, 0.022, 0.0008, [0.2, 0.17, 0.12], { lean: 2.2 }); bristles(gaster, 200, 0.05, 0.0012, GOLD, { lean: 0.5, where: (t) => rims.reduce((s, r) => s + gauss(t - r + 0.02, 0.012), 0) });
        for (const [k, s] of [['+', 1], ['-', -1]]) {
            turned(`jaw${k}`, [[0.07 * s, 0.492, 0.68, 0.03, 0.026], [0.088 * s, 0.482, 0.73, 0.038, 0.026], [0.07 * s, 0.47, 0.79, 0.038, 0.018], [0.03 * s, 0.462, 0.835, 0.022, 0.011], [-0.002 * s, 0.458, 0.85, 0.003, 0.003]], (t, a, p) => ({ d: 0.0008 * grain(p, 80), c: over([0.045, 0.015, 0.006], BLACK, 0.8 * smooth(0.5, 1, t)) }), { n: 40, m: 24 });
            for (let i = 0; i < 5; i++) { const x = (0.036 - 0.004 * i) * s, z = 0.745 + 0.02 * i; turned(`jaw${k}`, rod([x + 0.01 * s, 0.475 - 0.003 * i, z], [x - 0.018 * s, 0.47 - 0.003 * i, z + 0.008], [[0, 0.009], [0.6, 0.006], [1, 0.0005]]), () => ({ c: [0.02, 0.009, 0.006] }), { n: 6, m: 8 }); }
            const A = [[0.055, 0.6, 0.66], [0.2, 0.71, 0.86], [0.235, 0.62, 1.0], [0.245, 0.5, 1.1], [0.235, 0.4, 1.15]].map(([x, y, z]) => [s * x, y, z]);
            bristles(turned(`feel${k}0`, rod(A[0], A[1], [[0, 0.013], [0.06, 0.009], [0.12, 0.0125], [0.7, 0.014], [0.97, 0.0165], [1, 0.009]]), (t, a, p) => ({ d: 0.0005 * grain(p, 90), c: over(BLACK, BROWN, 0.6) }), { n: 40, m: 18 }), 60, 0.018, 0.0007, GOLD);
            // (Its lash: eleven beads, over three bones.)
            for (let i = 0; i < 3; i++) bristles(turned(`feel${k}${i + 1}`, rod(A[i + 1], A[i + 2], [[0, 0.0125 + 0.001 * i], [0.5, 0.0135 + 0.001 * i], [1, i === 2 ? 0.004 : 0.0135]]), (t, a, p) => { const b = t * 3.7 % 1; return { d: -0.0035 * (gauss(b, 0.07) + gauss(b - 1, 0.07)), c: over(BROWN, BLACK, 0.4 - 0.2 * i) }; }, { n: 60, m: 16 }), 140, 0.011, 0.0006, GOLD);
        }
        const LEGS = [['hind', -0.07, 0.4, [0.1, 0.42, 0.38, 0.46], [0.52, -0.66]], ['mid', 0.05, 0.41, [0.09, 0.33, 0.28, 0.35], [0.56, 0.02]], ['fore', 0.22, 0.43, [0.14, 0.33, 0.27, 0.33], [0.42, 0.62]]];
        for (const [k, s] of [['+', 1], ['-', -1]]) for (const [name, z, y, long, foot] of LEGS) {
            const N = name + k, J = leg(N, s, { base: [0.06 * s, y, z], foot: [foot[0] * s, foot[1]], long, coxa: -0.75, tarsus: -0.5 }, 'chest'), dark = over(BLACK, BROWN, 0.55), tan = [0.035, 0.014, 0.0065];
            turned(`${N}.0`, rod(J[0], J[1], [[0, 0.04], [0.3, 0.045], [0.8, 0.03], [1, 0.02]]), (t, a, p) => ({ d: 0.001 * grain(p), c: dark }), { n: 24, m: 24 });
            bristles(turned(`${N}.1`, rod(J[1], J[2], [[0, 0.016], [0.06, 0.021], [0.1, 0.017], [0.3, 0.03], [0.55, 0.031], [0.85, 0.021], [0.97, 0.022], [1, 0.012]]), (t, a, p) => ({ d: 0.0006 * grain(p, 80), c: over(dark, tan, 0.5 * smooth(0.85, 1, t)) }), { n: 50, m: 24 }), 110, 0.02, 0.0008, GOLD);
            bristles(turned(`${N}.2`, rod(J[2], J[3], [[0, 0.012], [0.05, 0.018], [0.15, 0.015], [0.5, 0.0185], [0.9, 0.0195], [1, 0.01]]), (t, a, p) => ({ d: 0.0006 * grain(p, 80), c: over(dark, tan, 0.35) }), { n: 44, m: 20 }), 180, 0.022, 0.0008, GOLD, { lean: 1 });
            const spur = add(J[3], unit(sub(J[3], J[2])), -0.005); turned(`${N}.2`, rod(spur, add(add(spur, unit(sub(J[4], J[3])), 0.05), [0, -0.012, 0]), [[0, 0.004], [1, 0.0005]]), () => ({ c: tan }), { n: 6, m: 6 });
            // (Its foot: a long joint, then three short and one with two claws.)
            const tars = [0.5, 0.66, 0.79, 0.89]; bristles(turned(`${N}.3`, rod(J[3], J[4], [[0, 0.011], [0.25, 0.0105], [0.5, 0.0105], [0.75, 0.0095], [1, 0.006]]), (t) => ({ d: -0.0045 * tars.reduce((q, r) => q + gauss(t - r, 0.011), 0) + 0.002 * tars.reduce((q, r) => q + gauss(t - r + 0.03, 0.015), 0), c: over(tan, BROWN, 0.3) }), { n: 70, m: 14 }), 220, 0.017, 0.0007, GOLD, { lean: 1.1 });
            const w = unit(sub(J[4], J[3])), side = unit(cross([0, 1, 0], w)); for (const e of [1, -1]) turned(`${N}.3`, [add(J[4], w, -0.012), add(add(J[4], w, 0.012), side, 0.012 * e), add(add(add(J[4], w, 0.026), side, 0.02 * e), [0, -0.0, 0])].map((p, i) => [...p, [0.0045, 0.0035, 0.0004][i], [0.0045, 0.0035, 0.0004][i]]), () => ({ c: tan }), { n: 10, m: 8 });
        }
        return done({ y: 0.36, z: 0.1, fov: 11.5, rough: 0.34, facets: 0.0035, grain: 0.7 });
    },
    // A wolf spider, 1 m from its face to its tail (it is 15 mm), all in short brown hair.
    spider() {
        const { hang, turned, ball, bristles, leg, rod, face, done } = maker(), BROWN = [0.055, 0.032, 0.017], PALE = [0.17, 0.115, 0.066], DARK = [0.022, 0.013, 0.008], HAIR = [0.12, 0.08, 0.045];
        hang('chest', [0, 0.33, 0.2]); hang('abdomen', [0, 0.34, 0.0], 'chest');
        for (const [k, s] of [['+', 1], ['-', -1]]) { hang(`jaw${k}`, [0.045 * s, 0.35, 0.47], 'chest'); [[0.085, 0.31, 0.44], [0.12, 0.34, 0.58], [0.11, 0.23, 0.66]].forEach(([x, y, z], i) => hang(`palp${k}${i}`, [x * s, y, z], i ? `palp${k}${i - 1}` : 'chest')); }
        // (Its shield: high and narrow in front, broad behind, a pale band down it and paler margins, furrows out from its middle.)
        const shield = turned('chest', [[0, 0.33, 0.02, 0.03, 0.03, 0.03], [0, 0.335, 0.06, 0.12, 0.07, 0.06], [0, 0.335, 0.15, 0.182, 0.095, 0.075], [0, 0.34, 0.25, 0.185, 0.105, 0.08], [0, 0.345, 0.35, 0.15, 0.115, 0.08], [0, 0.35, 0.44, 0.108, 0.115, 0.07], [0, 0.355, 0.49, 0.09, 0.085, 0.05], [0, 0.35, 0.505, 0.03, 0.02, 0.02]],
            (t, a, p) => { const up = Math.sin(a), x = Math.abs(p[0]), out = Math.atan2(x, p[2] - 0.14), ray = Math.cos(7 * out) ** 8 * smooth(0.02, 0.07, x) * smooth(0.4, 0.3, p[2]), band = smooth(0.05, 0.034, x - 0.015 * Math.sin(20 * p[2])), rim = smooth(0.3, 0.1, up) * smooth(-0.2, 0.0, up); let c = over(DARK, BROWN, 0.5 + 0.5 * noise(30 * p[0], 30 * p[1], 30 * p[2])); if (up > -0.15) { c = over(c, DARK, 0.6 * ray); c = over(c, PALE, 0.85 * Math.max(band * smooth(0.49, 0.44, p[2]), 0.8 * rim)); } else c = over(BROWN, PALE, 0.4); return { d: -0.006 * ray * (up > 0 ? 1 : 0) - 0.012 * gauss(x, 0.008) * gauss(p[2] - 0.15, 0.03) * (up > 0 ? 1 : 0), c, h: 0.5 }; }, { n: 110, m: 110 });
        turned('abdomen', [[0, 0.34, 0.03, 0.02, 0.02], [0, 0.34, 0.01, 0.035, 0.035], [0, 0.345, -0.02, 0.06, 0.06]], () => ({ c: BROWN, h: 0.1 }), { n: 12, m: 20 });
        turned('abdomen', [[0, 0.35, 0.02, 0.02, 0.02, 0.02], [0, 0.365, -0.01, 0.12, 0.09, 0.08], [0, 0.37, -0.1, 0.19, 0.145, 0.13], [0, 0.365, -0.22, 0.222, 0.165, 0.155], [0, 0.35, -0.34, 0.205, 0.15, 0.145], [0, 0.325, -0.45, 0.14, 0.11, 0.105], [0, 0.3, -0.53, 0.06, 0.055, 0.05], [0, 0.295, -0.55, 0.01, 0.01, 0.01]],
            (t, a, p) => { const up = Math.sin(a), x = Math.abs(p[0]), z = -p[2], heart = smooth(0.034, 0.02, x - 0.02 * gauss(z - 0.1, 0.05)) * smooth(0.24, 0.17, z), V = ((z + 0.55 * x) * 13) % 1, chev = smooth(0.16, 0.24, z) * smooth(0.14, 0.1, x) * smooth(0.35, 0.2, Math.abs(V - 0.5)), m = noise(26 * p[0], 26 * p[1], 26 * p[2]) + 0.5 * noise(60 * p[0], 60 * p[1], 60 * p[2]); let c = over(BROWN, DARK, 0.5 + 0.5 * m); if (up > 0) { c = over(c, PALE, 0.7 * heart); c = over(c, PALE, 0.75 * chev); c = over(c, DARK, 0.6 * smooth(0.03, 0.05, x) * smooth(0.09, 0.06, x) * smooth(0.22, 0.12, z)); } c = over(c, PALE, 0.55 * smooth(0.1, -0.4, up)); return { c, h: 1 }; }, { n: 110, m: 100 });
        for (const s of [1, -1]) for (const d of [0.012, 0.03]) turned('abdomen', rod([d * s, 0.29, -0.53], [d * 1.4 * s, 0.283, -0.6], [[0, 0.014], [0.7, 0.011], [1, 0.003]]), () => ({ c: BROWN, h: 0.1 }), { n: 10, m: 10 });
        // (Eight eyes: four small in a row, two great ones over them looking ahead, two behind on top.)
        for (const s of [1, -1]) for (const [x, y, z, r] of [[0.012, 0.374, 0.494, 0.01], [0.036, 0.371, 0.489, 0.0085], [0.033, 0.408, 0.473, 0.026], [0.055, 0.448, 0.405, 0.019]]) { const back = z < 0.45, at = face(shield, [x * s * 0.8, back ? 0.38 : y, back ? z : 0.4], back ? [0.5 * s, 1, 0.2] : [0.25 * s, 0, 1]); ball('chest', at, [r * 1.15, r * 1.15, r * 1.15], [0.003, 0.0025, 0.0025]); }
        for (const [k, s] of [['+', 1], ['-', -1]]) {
            turned(`jaw${k}`, [[0.042 * s, 0.365, 0.465, 0.03, 0.03], [0.044 * s, 0.33, 0.492, 0.044, 0.042], [0.044 * s, 0.27, 0.497, 0.041, 0.038], [0.038 * s, 0.215, 0.487, 0.028, 0.026], [0.036 * s, 0.2, 0.482, 0.006, 0.006]], (t, a, p) => ({ c: over([0.05, 0.02, 0.01], PALE, 0.4 * smooth(0.7, 0.2, t)), h: 0.45 * smooth(0.85, 0.5, t) }), { n: 36, m: 30, up: [0, 0, 1] });
            turned(`jaw${k}`, [[0.045 * s, 0.215, 0.5, 0.01, 0.01], [0.03 * s, 0.185, 0.505, 0.008, 0.008], [0.006 * s, 0.178, 0.495, 0.001, 0.001]], () => ({ c: [0.02, 0.006, 0.004] }), { n: 14, m: 10 });
            const P = [[0.085, 0.31, 0.44], [0.12, 0.34, 0.58], [0.11, 0.23, 0.66], [0.095, 0.13, 0.68]].map(([x, y, z]) => [x * s, y, z]);
            for (let i = 0; i < 3; i++) bristles(turned(`palp${k}${i}`, rod(P[i], P[i + 1], [[0, 0.016], [0.2, 0.022], [0.8, 0.021], [1, i === 2 ? 0.006 : 0.016]]), (t) => ({ c: over(PALE, BROWN, 0.35 + 0.5 * gauss(t - 0.9, 0.12)), h: 0.4 }), { n: 24, m: 18 }), 50, 0.035, 0.001, DARK);
        }
        const LEGS = [['4', 0.07, [0.1, 0.4, 0.45, 0.56], [0.62, -0.62]], ['3', 0.17, [0.1, 0.33, 0.34, 0.42], [0.72, -0.08]], ['2', 0.27, [0.1, 0.36, 0.38, 0.44], [0.68, 0.5]], ['1', 0.36, [0.1, 0.38, 0.42, 0.47], [0.47, 0.98]]];
        for (const [k, s] of [['+', 1], ['-', -1]]) for (const [name, z, long, foot] of LEGS) {
            const N = `leg${name}${k}`, J = leg(N, s, { base: [(name === '1' ? 0.09 : 0.12) * s, 0.29, z], foot: [foot[0] * s, foot[1]], long, coxa: 0.1, tarsus: -0.85 }, 'chest'), ring = (t, at) => at.reduce((q, r) => q + gauss(t - r, 0.07), 0), c = (t, at) => over(PALE, DARK, 0.3 + 0.6 * Math.min(1, ring(t, at)));
            const limb = (i, r, at, h, o) => bristles(turned(`${N}.${i}`, rod(J[i], J[i + 1], r.map(([t, w]) => [t, 0.8 * w])), (t, a, p) => ({ c: over(c(t, at), DARK, 0.25 * (1 + noise(40 * p[0], 40 * p[1], 40 * p[2]))), h }), { n: 44, m: 26, ...o }), [10, 60, 110, 130][i], 0.05, 0.001, DARK, { lean: 0.7 });
            limb(0, [[0, 0.036], [0.4, 0.042], [1, 0.03]], [], 0.25); limb(1, [[0, 0.028], [0.15, 0.042], [0.5, 0.043], [0.9, 0.034], [1, 0.022]], [0.25, 0.6, 0.92], 0.45);
            // (Its knee a joint of its own, short; then its shin; its foot's two, thin.)
            limb(2, [[0, 0.022], [0.08, 0.033], [0.28, 0.033], [0.34, 0.026], [0.42, 0.032], [0.75, 0.028], [1, 0.019]], [0.05, 0.5, 0.95], 0.4); limb(3, [[0, 0.018], [0.1, 0.022], [0.55, 0.017], [0.62, 0.0135], [0.7, 0.0165], [0.95, 0.0125], [1, 0.005]], [0.3, 0.6], 0.25);
        }
        return done({ y: 0.28, z: 0.12, fov: 12.5, rough: 0.55, face: 0.35, grain: 1, hair: { many: 90000, long: 0.034, thick: 0.0013, light: 1.5, pale: 0.35, lean: 1.1 } });
    },
    // A great centipede, 2 m long (it is 12 cm): twenty-one plates, a pair of legs to each, the last trailing.
    centipede() {
        const { hang, turned, ball, bristles, leg, rod, done } = maker(), N = 21, RED = [0.115, 0.026, 0.011], DEEP = [0.035, 0.009, 0.006], AMBER = [0.24, 0.085, 0.018], Y = 0.125;
        // (Its plates by turns longer and shorter; narrower at either end.)
        const size = Array.from({ length: N }, (_, i) => (i === 0 ? 0.07 : i % 2 === (i > 7 ? 1 : 0) ? 0.094 : 0.074)), z = []; let at = 0.86; for (const l of size) { z.push(at - l / 2); at -= l; }
        const broad = (i) => 0.108 * (1 - 0.28 * smooth(5, 0, i) - 0.3 * smooth(15, 20, i));
        for (let i = 0; i < N; i++) hang(`seg${i}`, [0, Y, z[i]], i ? `seg${i - 1}` : undefined);
        hang('head', [0, Y, 0.865], 'seg0');
        const F = [[0.035, 0.145, 0.975], [0.09, 0.17, 1.07], [0.15, 0.165, 1.16], [0.205, 0.135, 1.245], [0.25, 0.095, 1.32], [0.285, 0.06, 1.38]], T = [[0.04, 0.11, at + 0.01], [0.075, 0.125, at - 0.14], [0.11, 0.1, at - 0.28], [0.13, 0.05, at - 0.4]];
        for (const [k, s] of [['+', 1], ['-', -1]]) { for (let i = 0; i < 5; i++) hang(`feel${k}${i}`, [F[i][0] * s, F[i][1], F[i][2]], i ? `feel${k}${i - 1}` : 'head'); for (let i = 0; i < 3; i++) hang(`trail${k}${i}`, [T[i][0] * s, T[i][1], T[i][2]], i ? `trail${k}${i - 1}` : `seg${N - 1}`); hang(`fang${k}`, [0.075 * s, 0.1, 0.89], 'seg0'); }
        const fine = (p, k) => noise(k * p[0], k * p[1], k * p[2]);
        for (let i = 0; i < N; i++) {
            const w = broad(i), l = size[i], a0 = z[i] + l / 2 + 0.006, b0 = z[i] - l / 2 - 0.012, g = (u) => mix(a0, b0, u);
            turned(`seg${i}`, [[0, Y - 0.012, z[i] + l * 0.75, w * 0.6, 0.03, 0.028], [0, Y - 0.012, z[i] + l * 0.4, w * 0.84, 0.042, 0.04], [0, Y - 0.012, z[i], w * 0.86, 0.045, 0.045], [0, Y - 0.012, z[i] - l * 0.4, w * 0.84, 0.042, 0.04], [0, Y - 0.012, z[i] - l * 0.75, w * 0.6, 0.03, 0.028]], (t, a, p) => ({ d: 0.0008 * fine(p, 60), c: over([0.24, 0.1, 0.03], [0.1, 0.035, 0.014], 0.5 + 0.5 * fine(p, 20)) }), { n: 18, m: 36 });
            // (Its back plate: arched, its sides turned down, two furrows along it, its hind rim dark and raised over the next.)
            turned(`seg${i}`, [[0, Y, a0, w * 0.8, 0.028, 0.004], [0, Y, g(0.08), w * 0.95, 0.044, 0.008], [0, Y, g(0.5), w, 0.051, 0.01], [0, Y + 0.002, g(0.92), w * 0.99, 0.051, 0.009], [0, Y + 0.002, b0, w * 0.93, 0.045, 0.004]], (t, a, p) => { const up = Math.sin(a), x = p[0] / w, line = gauss(Math.abs(x) - 0.34, 0.02) * smooth(0.02, 0.15, t) * smooth(1, 0.85, t), rim = smooth(0.86, 0.95, t), edge = smooth(0.8, 0.95, Math.abs(x)); return { d: (up > 0 ? -0.0035 * line : 0) + 0.0005 * fine(p, 70), c: over(over(over(RED, DEEP, 0.35 + 0.3 * fine(p, 14)), DEEP, 0.75 * Math.max(rim, 0.6 * line)), AMBER, 0.3 * edge * (1 - rim)) }; }, { n: 34, m: 64 });
        }
        turned('head', [[0, Y + 0.002, 0.85, 0.05, 0.03, 0.02], [0, Y + 0.004, 0.875, 0.083, 0.046, 0.034], [0, Y + 0.006, 0.925, 0.092, 0.05, 0.038], [0, Y + 0.004, 0.97, 0.074, 0.042, 0.032], [0, Y, 1.0, 0.04, 0.025, 0.02], [0, Y, 1.008, 0.005, 0.004, 0.004]], (t, a, p) => ({ d: 0.0005 * fine(p, 70) - 0.003 * gauss(p[0], 0.004) * (Math.sin(a) > 0 ? smooth(0.5, 0.8, t) : 0), c: over([0.16, 0.034, 0.012], DEEP, 0.3 + 0.3 * fine(p, 16)) }), { n: 60, m: 64 });
        for (const [k, s] of [['+', 1], ['-', -1]]) {
            for (const [x, y, zz, r] of [[0.066, 0.153, 0.968, 0.0085], [0.073, 0.141, 0.955, 0.0085], [0.061, 0.14, 0.976, 0.0075], [0.069, 0.13, 0.966, 0.007]]) ball('head', [x * s, y, zz], [r, r, r], [0.006, 0.005, 0.005]);
            turned(`fang${k}`, [[0.06 * s, 0.095, 0.87, 0.035, 0.025], [0.098 * s, 0.092, 0.92, 0.034, 0.026], [0.092 * s, 0.088, 0.975, 0.022, 0.018], [0.055 * s, 0.084, 1.01, 0.011, 0.01], [0.015 * s, 0.082, 1.02, 0.001, 0.001]], (t) => ({ c: over([0.2, 0.06, 0.016], [0.012, 0.006, 0.005], smooth(0.55, 0.85, t)) }), { n: 36, m: 24 });
            for (let i = 0; i < 5; i++) { const p = [F[i][0] * s, F[i][1], F[i][2]], q = [F[i + 1][0] * s, F[i + 1][1], F[i + 1][2]], r = 0.0135 - 0.002 * i; bristles(turned(`feel${k}${i}`, rod(p, q, [[0, r], [0.5, r - 0.0008], [1, i === 4 ? 0.0012 : r - 0.002]]), (t) => { const b = t * 3.4 % 1; return { d: -0.0028 * (gauss(b, 0.08) + gauss(b - 1, 0.08)), c: over([0.2, 0.06, 0.016], AMBER, 0.2 + 0.18 * i) }; }, { n: 40, m: 14 }), i * 30, 0.008, 0.0005, AMBER); }
            for (let i = 0; i < 3; i++) { const p = [T[i][0] * s, T[i][1], T[i][2]], q = [T[i + 1][0] * s, T[i + 1][1], T[i + 1][2]], r = [0.021, 0.016, 0.0115][i]; turned(`trail${k}${i}`, rod(p, q, [[0, r * 0.7], [0.1, r], [0.6, r * 0.95], [0.95, r * 0.85], [1, i === 2 ? 0.0008 : r * 0.5]]), (t) => ({ c: over(AMBER, [0.2, 0.06, 0.016], 0.5 - 0.2 * i) }), { n: 30, m: 18 }); }
        }
        for (const [k, s] of [['+', 1], ['-', -1]]) for (let i = N - 2; i >= 0; i--) {
            const w = broad(i), e = 0.8 + 0.2 * smooth(0, 6, i), Q = `leg${i}${k}`, lean = -0.02 - 0.07 * smooth(8, 19, i) + 0.06 * smooth(5, 0, i), J = leg(Q, s, { base: [w * 0.82 * s, Y - 0.025, z[i]], foot: [(w * 0.82 + 0.2 * e) * s, z[i] + lean], long: [0.035, 0.105 * e, 0.09 * e, 0.125 * e], coxa: -0.1, tarsus: -0.75 }, `seg${i}`);
            const R = [[[0, 0.02], [0.5, 0.021], [1, 0.013]], [[0, 0.011], [0.2, 0.0155], [0.8, 0.0135], [1, 0.009]], [[0, 0.009], [0.15, 0.0125], [0.8, 0.0105], [1, 0.0065]], [[0, 0.0065], [0.15, 0.009], [0.5, 0.0065], [0.56, 0.0045], [0.64, 0.0058], [0.9, 0.003], [1, 0.0005]]];
            for (let j = 0; j < 4; j++) turned(`${Q}.${j}`, rod(J[j], J[j + 1], R[j].map(([t, r]) => [t, 0.82 * r])), (t) => ({ c: over(over(AMBER, [0.15, 0.04, 0.011], 0.6 - 0.17 * j), DEEP, j === 3 ? smooth(0.92, 0.98, t) : 0) }), { n: 18, m: 12 });
        }
        return done({ y: 0.1, z: 0.12, fov: 14, rough: 0.26, grain: 0.6 });
    },
};
