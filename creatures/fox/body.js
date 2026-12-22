// A red fox in its winter coat: a lean body (bro.creature.flesh) under a coat of real strands, each combed, cut to
// length and coloured by where on the body it grows. +Z its way, +X its left, +Y up, metres, its feet on y = 0.
import { V, clamp, smooth, random } from '../../bodies/vec.js';
import { groom, BLACK, WHITE, CREAM, ORANGE, OCHRE, RUST, BROWN } from './groom.js';
import { making } from '../../bodies/plain.js';
export { V, clamp, smooth, random };

// ── Bones ────────────────────────────────────────────────────────────────────
const BONES = [
    ['mid', [0, 0.322, -0.03], null], ['pelvis', [0, 0.332, -0.10], 'mid'], ['chest', [0, 0.330, 0.03], 'mid'],
    ['neck0', [0, 0.345, 0.150], 'chest'], ['neck1', [0, 0.388, 0.205], 'neck0'], ['head', [0, 0.428, 0.252], 'neck1'],
    ['earL', [0.0345, 0.4545, 0.270], 'head'], ['earR', [-0.0345, 0.4545, 0.270], 'head'],
    ['tail0', [0, 0.345, -0.218], 'pelvis'], ['tail1', [0, 0.343, -0.280], 'tail0'], ['tail2', [0, 0.341, -0.345], 'tail1'],
    ['tail3', [0, 0.340, -0.412], 'tail2'], ['tail4', [0, 0.340, -0.480], 'tail3'], ['tail5', [0, 0.340, -0.545], 'tail4'],
];
export const TAIL_END = [0, 0.340, -0.605];
for (const [n, s] of [['FL', 1], ['FR', -1]]) BONES.push([`${n}0`, [0.030 * s, 0.372, 0.105], 'chest'], [`${n}1`, [0.043 * s, 0.288, 0.148], `${n}0`],
    [`${n}2`, [0.046 * s, 0.205, 0.092], `${n}1`], [`${n}3`, [0.042 * s, 0.085, 0.110], `${n}2`], [`${n}4`, [0.042 * s, 0.016, 0.124], `${n}3`]);
for (const [n, s] of [['HL', 1], ['HR', -1]]) BONES.push([`${n}0`, [0.034 * s, 0.318, -0.165], 'pelvis'], [`${n}1`, [0.050 * s, 0.215, -0.098], `${n}0`],
    [`${n}2`, [0.043 * s, 0.112, -0.212], `${n}1`], [`${n}3`, [0.042 * s, 0.016, -0.186], `${n}2`]);
export const EYE = { at: [0.0212, 0.4372, 0.3202], r: 0.0097, way: V.unit([0.50, 0.04, 0.865]) };
for (const s of [1, -1]) BONES.push([s > 0 ? 'eyeL' : 'eyeR', [EYE.at[0] * s, EYE.at[1], EYE.at[2]], 'head']);
for (const s of [1, -1]) for (const l of ['U', 'D']) BONES.push([`lid${s > 0 ? 'L' : 'R'}${l}`, [EYE.at[0] * s, EYE.at[1], EYE.at[2]], 'head']);
// What moves under its skin: { its bone, what carries it, where, how far about it the skin follows (m), how much }. motion.js moves them.
export const MUSCLES = [['belly', 'mid', [0, 0.250, -0.030], 0.055, 0.85]];
for (const [k, s] of [['L', 1], ['R', -1]]) MUSCLES.push([`blade${k}`, 'chest', [0.022 * s, 0.386, 0.095], 0.030, 0.9], [`arm${k}`, `F${k}0`, [0.050 * s, 0.268, 0.090], 0.028, 0.8], [`rib${k}`, 'chest', [0.056 * s, 0.305, 0.015], 0.045, 0.8], [`haunch${k}`, `H${k}0`, [0.056 * s, 0.275, -0.140], 0.038, 0.85]);
for (const [n, up, at] of MUSCLES) BONES.push([n, at, up]);
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const AT = BONES.map(([, a]) => a), UP = BONES.map(([, , p]) => (p === null ? -1 : OF[p]));
export const TOE = { fore: [0, -0.008, 0.034], hind: [0, -0.008, 0.036] };

// ── Flesh ────────────────────────────────────────────────────────────────────
function flesh() {
    const parts = [], put = (bone, a, b, ra, rb, more = {}) => parts.push({ a, b, ra, rb, bone: OF[bone], ...more });
    const both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone.replace('*', s > 0 ? 'L' : 'R'), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    // Its trunk: a deep narrow chest, a tucked waist, the rump sloping to its tail.
    const T = { melt: 0.03, run: 1 };
    put('chest', [0, 0.305, 0.150], [0, 0.300, 0.085], 0.048, 0.064, { flat: 0.74, flatb: 0.80, down: 1.12, ...T });
    put('chest', [0, 0.300, 0.085], [0, 0.306, 0.010], 0.064, 0.064, { flat: 0.80, flatb: 0.86, down: 1.12, up: 1.10, ...T });
    put('mid', [0, 0.306, 0.010], [0, 0.318, -0.080], 0.064, 0.056, { flat: 0.86, flatb: 0.90, down: 1.0, up: 1.13, ...T });
    put('pelvis', [0, 0.318, -0.080], [0, 0.322, -0.160], 0.056, 0.048, { flat: 0.90, flatb: 0.98, ...T });
    put('pelvis', [0, 0.322, -0.160], [0, 0.332, -0.215], 0.046, 0.026, { flat: 0.98, flatb: 0.95, ...T });
    // The long muscles down each side of its spine, from its withers over its loins to its hips: one even line along its back.
    both('chest', [0.013, 0.352, 0.070], [0.014, 0.351, -0.010], 0.026, 0.028, { melt: 0.030, run: 4 });
    both('mid', [0.014, 0.351, -0.010], [0.015, 0.349, -0.090], 0.028, 0.029, { melt: 0.030, run: 4 });
    both('pelvis', [0.015, 0.349, -0.090], [0.010, 0.346, -0.175], 0.029, 0.024, { melt: 0.030, run: 4 });
    // Its rump runs out into its tail.
    put('pelvis', [0, 0.340, -0.175], [0, 0.345, -0.222], 0.033, 0.0255, { melt: 0.024, run: 5 });
    put('tail0', [0, 0.345, -0.222], [0, 0.343, -0.285], 0.0255, 0.0180, { melt: 0.020, run: 5 });
    both('chest', [0.036, 0.262, 0.078], [0.030, 0.262, 0.030], 0.024, 0.024, { flat: 0.8, melt: 0.024 });   // behind its elbow
    // Its neck, rising out of the shoulders.
    const N = { melt: 0.03, run: 2 };
    put('neck0', [0, 0.322, 0.125], [0, 0.375, 0.190], 0.054, 0.046, { flat: 0.86, ...N });
    put('neck1', [0, 0.375, 0.190], [0, 0.424, 0.250], 0.046, 0.038, { flat: 0.90, ...N });
    put('neck1', [0, 0.352, 0.200], [0, 0.402, 0.262], 0.036, 0.026, { flat: 0.95, melt: 0.02, run: 2 });   // its throat
    // Its head, a wedge: skull and forehead running down into the bridge of its muzzle between its eyes, which lie back at
    // its sides under their brows; the cheekbones broad behind them; its lips' pads, and the jaw under.
    const H = { melt: 0.010 };
    put('head', [0, 0.4330, 0.258], [0, 0.4350, 0.292], 0.0310, 0.0285, { flat: 1.12, flatb: 1.12, melt: 0.014 });
    put('head', [0, 0.4355, 0.292], [0, 0.4315, 0.326], 0.0275, 0.0140, { flat: 1.05, flatb: 0.85, melt: 0.007 });
    put('head', [0, 0.4270, 0.330], [0, 0.4080, 0.3835], 0.0140, 0.0074, { flat: 0.86, flatb: 1.08, square: 0.3, melt: 0.006 });
    put('head', [0, 0.4035, 0.282], [0, 0.3952, 0.3725], 0.0145, 0.0054, { flat: 1.22, flatb: 1.25, melt: 0.006 });
    both('head', [0.0315, 0.4235, 0.274], [0.0275, 0.4245, 0.3180], 0.0148, 0.0088, H);
    both('head', [0.0290, 0.4120, 0.262], [0.0215, 0.4060, 0.3120], 0.0150, 0.0085, { melt: 0.012 });
    both('head', [0.0140, 0.4585, 0.298], [0.0262, 0.4500, 0.3230], 0.0085, 0.0052, { melt: 0.007 });
    both('head', [0.0052, 0.4015, 0.3800], [0.0072, 0.4040, 0.3480], 0.0064, 0.0085, { melt: 0.006 });
    both('head', [EYE.at[0], EYE.at[1], EYE.at[2] + 0.003], [EYE.at[0] + 0.0050, EYE.at[1] + 0.0006, EYE.at[2] + 0.0125], 0.0070, 0.0080, { cut: true, melt: 0.004 });
    // Its forelegs, straight and fine, close together.
    both('F*0', [0.028, 0.352, 0.105], [0.040, 0.292, 0.146], 0.022, 0.024, { flat: 0.62, melt: 0.02 });
    both('F*1', [0.041, 0.288, 0.142], [0.045, 0.212, 0.096], 0.025, 0.0175, { flat: 0.72, melt: 0.018 });
    both('F*0', [0.036, 0.300, 0.085], [0.043, 0.222, 0.083], 0.024, 0.013, { flat: 0.7, melt: 0.018 });   // triceps
    both('F*2', [0.045, 0.206, 0.092], [0.0425, 0.088, 0.110], 0.0158, 0.0100, { mid: 0.0138, melt: 0.008 });
    both('F*3', [0.042, 0.086, 0.110], [0.042, 0.022, 0.123], 0.0106, 0.0108, { melt: 0.006, flat: 1.05 });
    both('pelvis', [0.026, 0.294, -0.070], [0.036, 0.262, -0.094], 0.022, 0.012, { flat: 0.55, melt: 0.024 });   // the fold of its flank
    // Its hind legs: a broad thigh, the shin going back to a sharp hock.
    both('H*0', [0.031, 0.306, -0.152], [0.046, 0.232, -0.116], 0.042, 0.027, { flat: 0.58, melt: 0.022 });
    both('H*0', [0.032, 0.300, -0.188], [0.044, 0.225, -0.140], 0.030, 0.020, { flat: 0.6, melt: 0.022 });
    both('H*1', [0.048, 0.218, -0.104], [0.0435, 0.122, -0.202], 0.0235, 0.0105, { mid: 0.0180, flat: 0.8, melt: 0.010 });
    both('H*1', [0.047, 0.212, -0.128], [0.044, 0.150, -0.184], 0.0185, 0.0080, { flat: 0.7, melt: 0.012 });   // its calf
    both('H*1', [0.045, 0.165, -0.186], [0.043, 0.116, -0.216], 0.0050, 0.0062, { melt: 0.006 });   // the tendon to its heel
    both('H*2', [0.043, 0.114, -0.211], [0.042, 0.024, -0.188], 0.0106, 0.0100, { melt: 0.006 });
    // Its paws: four toes, the middle two ahead.
    for (const [leg, z] of [['F*4', 0.124], ['H*3', -0.186]]) {
        both(leg, [0.042, 0.016, z - 0.004], [0.042, 0.013, z + 0.010], 0.0132, 0.0124, { flat: 1.2, melt: 0.006 });
        for (const [dx, dz] of [[-0.0165, 0.016], [-0.0058, 0.028], [0.0058, 0.028], [0.0165, 0.016]])
            both(leg, [0.042 + dx * 0.7, 0.013, z + 0.004], [0.042 + dx, 0.0085, z + dz], 0.0062, 0.0062, { melt: 0.0012 });
    }
    // The bone of its brush; the brush is all hair.
    for (let i = 0; i < 6; i++) { const a = AT[OF.tail0 + i], b = i < 5 ? AT[OF.tail0 + i + 1] : TAIL_END, r = (k) => [0.017, 0.018, 0.018, 0.017, 0.015, 0.012, 0.006][k]; put(`tail${i}`, a, b, r(i), r(i + 1), { melt: 0.012, run: 3 }); }
    return parts;
}

// ── Meshes ───────────────────────────────────────────────────────────────────
class Build {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.t = []; this.i = []; this.w = []; this.b = []; }
    get count() { return this.p.length / 3; }
    vertex(p, n, c, bone, u = [0, 0], other = 0, w = 1) { this.p.push(...p); this.n.push(...n); this.c.push(c[0], c[1], c[2], c[3] ?? 1); this.u.push(...u); this.b.push(bone, other, 0, 0); this.w.push(w, 1 - w, 0, 0); return this.count - 1; }
    /** A sheet of rows x cols vertices from at(i, j) -> [p, n, c]. */
    sheet(rows, cols, at, bone, flip = false) {
        const from = this.count;
        for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const [p, n, c, u, b0, b1, w] = at(i / rows, j / cols); this.vertex(p, n, c, b0 ?? bone, u, b1, w); }
        for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = from + i * (cols + 1) + j, b = a + 1, c = a + cols + 1, d = c + 1; this.i.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
    }
    done() { return { mesh: { positions: new Float32Array(this.p), normals: new Float32Array(this.n), colors: new Float32Array(this.c), uvs: new Float32Array(this.u), indices: new Uint32Array(this.i) }, W: new Float32Array(this.w), B: new Uint32Array(this.b) }; }
}
const BIND = new Float32Array(16 * AT.length); AT.forEach((_, i) => { for (let k = 0; k < 4; k++) BIND[16 * i + 5 * k] = 1; });
export const skinOf = (boneWeights, boneIndices) => new bro.rigging.SkinData({ boneWeights, boneIndices, inverseBindMatrices: BIND, boneCount: AT.length });

/** It without its coat (tools/clay.sh). */
export const make = making({ names: NAMES, at: AT, up: UP, parts: flesh, skinOf: (cell) => { const { mesh, W, B } = makeFox({ cell, hairs: 0 }).body; return { P: mesh.positions, N: mesh.normals, I: mesh.indices, W, B }; } });

/** An ear: a tall cupped triangle, its rim a little rolled. Its place at (u: 0 base..1 tip, v: -1..1 across). */
function ear(side) {
    const up = V.unit([0.34 * side, 0.93, -0.06]), F0 = V.unit([0.62 * side, 0.02, 0.78]), F = V.unit(V.sub(F0, V.mul(up, V.dot(F0, up)))), out = V.mul(V.unit(V.cross(up, F)), side * (V.cross(up, F)[0] * side > 0 ? side : -side));
    const base = V.add(AT[side > 0 ? OF.earL : OF.earR], [0, -0.012, 0]), long = 0.064;
    return (u, v) => {
        // A cornet at its base, opening into a rounded leaf.
        const half = 0.0258 * (0.70 + 0.30 * smooth(0, 0.30, u)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.9))) * (0.80 + 0.30 * Math.sin(Math.PI * Math.min(1, 0.18 + u * 0.9))), bend = 1.85 - 1.05 * Math.pow(u, 0.6), r = half / Math.max(0.35, Math.sin(Math.min(bend, 1.57))), a = v * bend;
        return V.add(base, V.add(V.add(V.mul(up, long * (u - 0.05 * v * v * u)), V.mul(out, r * Math.sin(a))), V.mul(F, r * (0.35 - Math.cos(a)) + 0.010 * u - 0.016 * u * u)));
    };
}
const facing = (f, u, v, e = 0.004) => V.unit(V.cross(V.sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), V.sub(f(u, Math.min(1, v + e * 4)), f(u, Math.max(-1, v - e * 4)))));

/** Its bones' hold on its skin, evened along the skin itself: wide over its trunk and shoulders, hardly at all in its fine legs and head. */
function evened(I, w, b, P) {
    const n = P.length / 3, K = AT.length, sets = Array.from({ length: n }, () => new Set()); for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { sets[I[i + k]].add(I[i + (k + 1) % 3]); sets[I[i + (k + 1) % 3]].add(I[i + k]); }
    const start = new Int32Array(n + 1), to = new Int32Array(sets.reduce((s, x) => s + x.size, 0)); let o = 0; for (let v = 0; v < n; v++) { start[v] = o; for (const u of sets[v]) to[o++] = u; } start[n] = o;
    let A = new Float32Array(n * K), Z = new Float32Array(n * K); const times = new Int32Array(n);
    for (let v = 0; v < n; v++) { for (let k = 0; k < 4; k++) A[v * K + b[4 * v + k]] += w[4 * v + k]; const name = NAMES[b[4 * v]], y = P[3 * v + 1]; times[v] = name === 'head' ? 3 + Math.round(237 * smooth(0.280, 0.240, P[3 * v + 2])) : name.startsWith('neck') || (name === 'chest' && P[3 * v + 2] > 0.13) ? 240 : /^[FH][LR]/.test(name) ? 3 + Math.round(27 * smooth(0.17, 0.25, y)) : name.startsWith('tail') ? 12 + Math.round(48 * smooth(-0.34, -0.26, P[3 * v + 2])) : P[3 * v + 2] < -0.17 ? 60 : 40; }
    for (let r = 0; r < 60; r++) { for (let v = 0; v < n; v++) { const a = start[v], e = start[v + 1], s = v * K; if (r >= times[v] || e === a) { for (let k = 0; k < K; k++) Z[s + k] = A[s + k]; continue; } const g = 0.6 / (e - a); for (let k = 0; k < K; k++) Z[s + k] = 0.4 * A[s + k]; for (let j = a; j < e; j++) { const u = to[j] * K; for (let k = 0; k < K; k++) Z[s + k] += g * A[u + k]; } } [A, Z] = [Z, A]; }
    const more = []; for (let v = 0; v < n; v++) if (times[v] > 60 && start[v + 1] > start[v]) more.push(v);
    // (Only the few bones that hold anything there are walked.)
    const used = []; for (let k = 0; k < K; k++) if (more.some((v) => A[v * K + k] > 0.002)) used.push(k); const M = used.length;
    for (let r = 60; r < 240; r++) for (const v of more) { if (r >= times[v]) continue; const a = start[v], e = start[v + 1], s = v * K, g = 0.6 / (e - a); for (let q = 0; q < M; q++) { const k = used[q]; let sum = 0; for (let j = a; j < e; j++) sum += A[to[j] * K + k]; A[s + k] = 0.4 * A[s + k] + g * sum; } }
    const W = new Float32Array(4 * n), B = new Uint32Array(4 * n);
    for (let v = 0; v < n; v++) { let sum = 0; for (let q = 0; q < 4; q++) { let best = 0, at = 0; for (let k = 0; k < K; k++) if (A[v * K + k] > best) { best = A[v * K + k]; at = k; } W[4 * v + q] = best; B[4 * v + q] = at; A[v * K + at] = 0; sum += best; } for (let q = 0; q < 4; q++) W[4 * v + q] /= sum || 1; }
    return { W, B, start, to };
}

export function makeFox({ cell = 0.0035, hairs = 1, seed = 7 } = {}) {
    const rnd = random(seed), made = bro.creature.flesh(flesh(), { cell, melt: 0.010, share: 0.030, parents: UP });
    const P = made.positions, N = made.normals, I = made.indices, count = P.length / 3, { W, B, start, to } = evened(I, made.weights, made.bones, P);
    const normalsOf = (on) => { const F = new Float32Array(3 * count); for (let t = 0; t < I.length; t += 3) { const p = (k) => [P[3 * I[t + k]], P[3 * I[t + k] + 1], P[3 * I[t + k] + 2]], a = p(0), n = V.cross(V.sub(p(1), a), V.sub(p(2), a)); for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) F[3 * I[t + k] + e] += n[e]; }
        for (let r = 0; r < 2; r++) { const G = F.slice(); for (const [v] of on) for (let e = 0; e < 3; e++) { let sum = 0; for (let q = start[v]; q < start[v + 1]; q++) sum += G[3 * to[q] + e]; F[3 * v + e] = 0.5 * G[3 * v + e] + 0.5 * sum / (start[v + 1] - start[v]); } }
        for (const [v, k] of on) { let f = V.unit([F[3 * v], F[3 * v + 1], F[3 * v + 2]]); const n = [N[3 * v], N[3 * v + 1], N[3 * v + 2]]; if (V.dot(f, n) < 0) f = V.mul(f, -1); const m = V.unit(V.mix(n, f, k)); for (let e = 0; e < 3; e++) N[3 * v + e] = m[e]; } };
    // Its trunk's skin eased of the small bumps its making leaves (in and out by turns, so it does not shrink).
    { const on = []; for (let v = 0; v < count; v++) { const k = smooth(0.265, 0.310, P[3 * v + 1]) * smooth(0.25, 0.20, P[3 * v + 2]); if (k > 0 && start[v + 1] > start[v]) on.push([v, k]); } const D = new Float32Array(3 * count);
        for (let r = 0; r < 40; r++) { const by = r % 2 ? -0.53 : 0.50; for (const [v] of on) for (let e = 0; e < 3; e++) { let sum = 0; for (let q = start[v]; q < start[v + 1]; q++) sum += P[3 * to[q] + e]; D[3 * v + e] = sum / (start[v + 1] - start[v]) - P[3 * v + e]; } for (const [v, k] of on) for (let e = 0; e < 3; e++) P[3 * v + e] += by * k * D[3 * v + e]; }
        normalsOf(on); }
    // Its muscles take their share of the skin over them from the bones that hold it.
    for (let v = 0; v < count; v++) { const mine = []; for (const [n, , at, r, most] of MUSCLES) { const d = Math.hypot(P[3 * v] - at[0], P[3 * v + 1] - at[1], P[3 * v + 2] - at[2]) / r; if (d < 2) mine.push([OF[n], most * Math.exp(-1.6 * d * d) * smooth(2, 1.5, d)]); }
        if (!mine.length) continue; mine.sort((a, b) => b[1] - a[1]); mine.length = Math.min(2, mine.length); const all = mine.reduce((s, m) => s + m[1], 0), over = Math.max(1, all / 0.9), left = 1 - all / over, had = [0, 1, 2, 3].map((k) => [B[4 * v + k], W[4 * v + k]]).slice(0, 4 - mine.length), sum = had.reduce((s, m) => s + m[1], 0) || 1;
        [...had.map(([b, w]) => [b, w / sum * left]), ...mine.map(([b, w]) => [b, w / over])].forEach(([b, w], k) => { B[4 * v + k] = b; W[4 * v + k] = w; }); }
    // Its head's skin eased of the bumps its making leaves, one to a cell (in and out by turns, so it does not shrink), and its normals taken from that.
    { const on = []; for (let v = 0; v < count; v++) if (P[3 * v + 2] > 0.20 && start[v + 1] > start[v]) on.push([v, smooth(0.20, 0.25, P[3 * v + 2])]); const D = new Float32Array(3 * count);
        for (let r = 0; r < 16; r++) { const by = r % 2 ? -0.53 : 0.50; for (const [v] of on) for (let e = 0; e < 3; e++) { let sum = 0; for (let q = start[v]; q < start[v + 1]; q++) sum += P[3 * to[q] + e]; D[3 * v + e] = sum / (start[v + 1] - start[v]) - P[3 * v + e]; } for (const [v, k] of on) for (let e = 0; e < 3; e++) P[3 * v + e] += by * k * D[3 * v + e]; }
        normalsOf(on); }
    // Hard and wet things: ears' leather, eyes, lids, nose, claws, whiskers.
    const hard = new Build(), wet = new Build(), dark = [0.012, 0.010, 0.009];
    for (const s of [1, -1]) {
        const f = ear(s), bone = s > 0 ? OF.earL : OF.earR;
        for (const back of [0, 1]) hard.sheet(34, 22, (u0, k) => { const u = 1 - (1 - u0) ** 1.8, v = 2 * k - 1, n = facing(f, u, v), S = V.dot(n, [0.5 * s, 0, 1]) > 0 ? n : V.mul(n, -1), m = back ? V.mul(S, -1) : S;
            return [V.add(f(u, v), V.mul(m, 0.0007 * (1 - Math.abs(v) ** 6))), m, back ? [...V.mix(dark, [0.12, 0.068, 0.030], smooth(0.80, 0.95, Math.abs(v)) * smooth(0.92, 0.7, u)), 1] : [...V.mix(V.mix([0.060, 0.034, 0.026], [0.014, 0.010, 0.008], smooth(1.0, 0.45, u) * (1 - 0.5 * v * v)), V.mix([0.10, 0.058, 0.030], [0.05, 0.03, 0.02], smooth(0.82, 0.92, u)), Math.max(smooth(0.60, 0.85, Math.abs(v)), smooth(0.80, 0.93, u))), 1]]; }, bone, (back === 1) === (s > 0));
    }
    const E = EYE, ball = (s) => { const at = [E.at[0] * s, E.at[1], E.at[2]], way = [E.way[0] * s, E.way[1], E.way[2]], side = V.unit(V.cross([0, 1, 0], way)), top = V.cross(way, side); return { at, dir: (az, el) => V.add(V.add(V.mul(way, Math.cos(el) * Math.cos(az)), V.mul(side, Math.cos(el) * Math.sin(az))), V.mul(top, Math.sin(el))) }; };
    // Its lids are its face's own skin drawn over the ball: from an almond rim (t 0) out into the skin about its eye (t 1),
    // f round it (0 its outer corner, a quarter turn its top). Near the rim they are held by the lid's bone, farther by its head's.
    const OUT = 1.85, FROM = 40, RINGS_IN = 6, IN = 0.75, rims = {}; for (const s of [1, -1]) { const { at, dir } = ball(s), way = dir(0, 0), side = V.mul(dir(Math.PI / 2, 0), s), top = dir(0, Math.PI / 2), H = [], near = [];
        for (let v = 0; v < count; v++) { const d = [P[3 * v] - at[0], P[3 * v + 1] - at[1], P[3 * v + 2] - at[2]]; if (Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) > 0.05) continue; const h = V.dot(d, way); if (h < -0.012 || V.dot([N[3 * v], N[3 * v + 1], N[3 * v + 2]], way) < 0) continue; near.push([V.dot(d, side), V.dot(d, top), h]); }
        for (let r = 0; r < RINGS_IN; r++) for (let k = 0; k < FROM; k++) { const f = k / FROM * 2 * Math.PI, R = E.r * (IN + (OUT - IN) * r / (RINGS_IN - 1)), x = R * Math.cos(f), y = R * Math.sin(f); let sum = 0, all = 1e-9; for (const q of near) { const off = (q[0] - x) ** 2 + (q[1] - y) ** 2, w = Math.exp(-off / 0.0013 ** 2); sum += q[2] * w; all += w; } H.push(sum / all / E.r); }
        rims[s] = { at, way, side, top, H }; }
    /** How high the skin stands at a place beside the eye, in the ball's radii. */
    const skinAt = (H, x, y) => { const R = clamp((Math.hypot(x, y) - IN) / (OUT - IN)) * (RINGS_IN - 1), r0 = Math.min(RINGS_IN - 2, Math.floor(R)), g = ((Math.atan2(y, x) / (2 * Math.PI)) % 1 + 1) % 1 * FROM, k0 = Math.floor(g) % FROM, k1 = (k0 + 1) % FROM, a = g - Math.floor(g), row = (r) => H[r * FROM + k0] * (1 - a) + H[r * FROM + k1] * a; return row(r0) + (row(r0 + 1) - row(r0)) * (R - r0); };
    const lid = (s, f, t) => { const { at, way, side, top, H } = rims[s], c = Math.cos(f), k = Math.sin(f), wide = c > 0 ? 0.86 : 0.95, x0 = c * wide, y0 = (k > 0 ? 0.45 : 0.39) * Math.pow(Math.abs(k), 1.25) * Math.sign(k) + 0.17 * x0 - 0.10 * smooth(-0.6, -0.95, x0);
        const x = x0 + (OUT * c - x0) * t, y = y0 + (OUT * k - y0) * t, r = 1.015 + 0.075 * smooth(0, 0.07, t), shell = Math.sqrt(Math.max(0.05, r * r - Math.min(0.97, x0 * x0 + y0 * y0) - 0.55 * Math.max(0, x * x + y * y - x0 * x0 - y0 * y0))), skin = skinAt(H, x, y) + 0.04 * smooth(1, 0.6, t), far = skinAt(H, OUT * c, OUT * k), own = Math.max(shell + (skin - shell) * smooth(0.03, 0.75, t), shell - 0.06 + (far - shell) * Math.pow(t, 0.80)), gap = skin - own, z = own + (gap > 0 ? gap * smooth(0.03, 0.22, t) : 0); return V.add(at, V.mul(V.add(V.add(V.mul(side, x), V.mul(top, y)), V.mul(way, z)), E.r)); };
    const lidOut = (s, f, t1) => { const t = Math.min(t1, 0.56), a = lid(s, f, t), n = V.unit(V.cross(V.sub(lid(s, f, t + 0.03), a), V.sub(lid(s, f + 0.05, t), a))); return V.dot(n, rims[s].way) > 0 ? n : V.mul(n, -1); }, lidHold = (f, t) => (1 - smooth(0.06, 0.44, t)) * Math.sqrt(Math.min(1, 1.6 * Math.abs(Math.sin(f)))), lidBone = (s, f) => OF[`lid${s > 0 ? 'L' : 'R'}${Math.sin(f) >= 0 ? 'U' : 'D'}`];
    // The skin of its face about its eyes drawn up to that same surface, so its coat runs unbroken to its lids.
    const about = (p) => { const s = p[0] > 0 ? 1 : -1, { at, way, side, top } = rims[s], d = V.sub(p, at), h = V.dot(d, way) / E.r, x = V.dot(d, side) / E.r, y = V.dot(d, top) / E.r, f = Math.atan2(y, x), R = Math.hypot(x, y), rim = V.sub(lid(s, f, 0), at), R0 = Math.hypot(V.dot(rim, side), V.dot(rim, top)) / E.r; return { s, f, h, t: (R - R0) / (OUT - R0) }; };
    { const on = []; for (let v = 0; v < count; v++) { const p = [P[3 * v], P[3 * v + 1], P[3 * v + 2]]; if (Math.hypot(Math.abs(p[0]) - E.at[0], p[1] - E.at[1], p[2] - E.at[2]) > 0.026) continue; const { s, f, h, t } = about(p); if (h < -0.9 || t > 1.25) continue; on.push([v, 1]); if (t >= 1 || t < 0.12) continue;
        const { at, way } = rims[s], up = V.dot(V.sub(lid(s, f, t), at), way) / E.r - 0.03 * (1 - t), d = up - h; if (d > 0) for (let e = 0; e < 3; e++) P[3 * v + e] += way[e] * d * E.r * smooth(0.12, 0.26, t); }
        normalsOf(on); }
    // The skin itself, seen only between the hairs.
    const C = new Float32Array(4 * count);
    for (let v = 0; v < count; v++) { const g = groom([P[3 * v], P[3 * v + 1], P[3 * v + 2]], [N[3 * v], N[3 * v + 1], N[3 * v + 2]], NAMES[B[4 * v]], EYE); for (let a = 0; a < 3; a++) C[4 * v + a] = NAMES[B[4 * v]] === 'head' || g.long < 0.012 ? g.tip[a] * 0.80 : g.root[a] * 0.30 + g.tip[a] * 0.34; C[4 * v + 3] = 1; }
    const body = { mesh: { positions: P, normals: N, colors: C, indices: I }, W, B };

    for (const s of [1, -1]) {
        const at = [E.at[0] * s, E.at[1], E.at[2]], way = [E.way[0] * s, E.way[1], E.way[2]], side = V.unit(V.cross([0, 1, 0], way)), top = V.cross(way, side);
        const dir = (az, el) => V.add(V.add(V.mul(way, Math.cos(el) * Math.cos(az)), V.mul(side, Math.cos(el) * Math.sin(az))), V.mul(top, Math.sin(el)));
        // The eyeball: its uv is where on it, across and up from its middle (the hook paints iris and slit).
        wet.sheet(40, 40, (i, j) => { const el = (i - 0.5) * Math.PI, az = (j - 0.5) * 2 * Math.PI, d = dir(az, el), f = V.dot(d, way); return [V.add(at, V.mul(d, E.r)), d, [1, 1, 1, 0.25], f > 0 ? [V.dot(d, side), V.dot(d, top)] : [9, 9]]; }, s > 0 ? OF.eyeL : OF.eyeR, false);
        for (const half of [0, 1]) hard.sheet(36, 56, (i, j) => { const f = (half + j) * Math.PI, t = i ** 1.5, n = lidOut(s, f, t), c = groom(lid(s, f, t), n, 'head', E).tip; return [V.add(lid(s, f, t), V.mul(rims[s].way, -0.45 * E.r * smooth(0.40, 0.75, t))), n, [...V.mix(dark, V.mul(c, 0.12 + 0.55 * smooth(0.12, 0.5, t)), smooth(0.05, 0.13, t / (1 + 1.4 * Math.cos(f) ** 8))), 1], [0, 0], OF[`lid${s > 0 ? 'L' : 'R'}${half ? 'D' : 'U'}`], OF.head, lidHold(f, t)]; }, OF.head, s < 0);
    }
    // Its nose: a small wet pad, a nostril each side.
    const nose = [0, 0.4080, 0.3930];
    wet.sheet(44, 60, (i, j) => { const el = (i - 0.5) * Math.PI, az = (j - 0.5) * 2 * Math.PI, d = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)], X = Math.abs(d[0]), ahead = clamp(d[2] * 3);
        const hole = Math.exp(-(((X - 0.46) / 0.21) ** 2 + ((d[1] + 0.12 - 0.25 * (X - 0.46)) / 0.24) ** 2)) * ahead, slit = Math.exp(-(((X - 0.80) / 0.16) ** 2 + ((d[1] + 0.24) / 0.09) ** 2)) * clamp(d[2] * 3 + 0.8), split = Math.exp(-((d[0] / 0.055) ** 2)) * smooth(0.25, -0.1, d[1]) * ahead;
        const r = 1 - 0.50 * hole - 0.20 * slit - 0.14 * split, box = 1 / Math.pow(Math.abs(d[0]) ** 3.2 + Math.abs(d[1]) ** 3.2 + Math.abs(d[2]) ** 3.2, 1 / 3.2), q = [d[0] * box * 0.0089 * (1 - 0.42 * clamp(-d[1])), d[1] * box * 0.0068, d[2] * box * 0.0072 + 0.0015 * d[1]];
        return [V.add(nose, V.mul(q, r)), V.unit([d[0] - Math.sign(d[0]) * 0.5 * hole * (0.47 - X) / 0.17, d[1], d[2]]), [...V.mul([0.040, 0.036, 0.037], 1 - 0.98 * Math.max(Math.min(1, 1.5 * hole), 0.9 * slit, 0.7 * split)), 1], [20, 20]]; }, OF.head, false);
    for (const leg of ['FL4', 'FR4', 'HL3', 'HR3']) { const a = AT[OF[leg]]; for (const [dx, dz] of [[-0.0165, 0.016], [-0.0058, 0.028], [0.0058, 0.028], [0.0165, 0.016]])
        hard.sheet(6, 6, (i, j) => { const az = j * 2 * Math.PI, r = 0.0016 * Math.sqrt(1 - i), d = [Math.cos(az), Math.sin(az), 0.3], c = [a[0] + dx, 0.0088 - 0.006 * i * i, a[2] + dz + 0.0052 + 0.010 * i]; return [V.add(c, [d[0] * r, d[1] * r, 0]), V.unit(d), [0.02, 0.017, 0.014, 1]]; }, OF[leg], true); }

    // ── The strands. Each is a card of eight vertices, four pairs, which the hook turns to the eye and parts into four hairs.
    const S = 8, corner = (t, k) => { const v = I[3 * t + k]; return [P[3 * v], P[3 * v + 1], P[3 * v + 2]]; }, list = [];
    for (let t = 0; t < I.length / 3; t++) {
        const vs = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], c = [corner(t, 0), corner(t, 1), corner(t, 2)], name = NAMES[B[4 * vs[0]]], z = c[0][2], area = V.len(V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0]))) / 2;
        const head = name === 'head', low = /^[FH][LR]/.test(name) && c[0][1] < 0.21, tail = name.startsWith('tail');
        const face = /^(head|neck)/.test(name) ? smooth(0.225, 0.310, z) : 0; let want = area * 1e6 * (face > 0 ? 0.95 + 0.5 * smooth(0.13, 0.225, z) * (/^(head|neck)/.test(name) ? 1 : 0) + 3.1 * face + 3.0 * smooth(0.318, 0.345, z) : low ? 1.9 : tail ? 1.5 : 0.95) * hairs; want = Math.floor(want) + (rnd() < want % 1 ? 1 : 0);
        for (let h = 0; h < want; h++) {
            let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const k = 1 - a - b, p = [0, 0, 0], n = [0, 0, 0]; for (let e = 0; e < 3; e++) { p[e] = k * c[0][e] + a * c[1][e] + b * c[2][e]; n[e] = k * N[3 * vs[0] + e] + a * N[3 * vs[1] + e] + b * N[3 * vs[2] + e]; }
            if (Math.hypot(p[0] / 0.0082, (p[1] - 0.4080) / 0.0060, (p[2] - 0.3930) / 0.0070) < 1) continue;
            const eye = Math.hypot(Math.abs(p[0]) - E.at[0], p[1] - E.at[1], p[2] - E.at[2]); if (eye < 0.024) { const q = about(p); if (q.h > -0.6 && q.t < 0.36 + 0.08 * rnd()) continue; }
            const v = vs[k > a ? (k > b ? 0 : 2) : a > b ? 1 : 2], N1 = V.unit(n), g = groom(p, N1, name, E); g.long *= 1 - 0.55 * smooth(0.022, 0.011, eye); list.push({ p, n: N1, name, v, g });
        }
    }
    // On its lids, the face's own coat, shorter to their rims and black along them.
    for (const s of [1, -1]) for (let h = 0; h < 7000 * hairs; h++) { const f = rnd() * 2 * Math.PI, t = 0.05 + 0.41 * Math.pow(rnd(), 0.80), p = lid(s, f, t), n = lidOut(s, f, t), g = groom(p, n, 'head', E), line = 0.92 * smooth(0.17, 0.09, t / (1 + 1.2 * Math.cos(f) ** 8) + 0.05 * rnd());
        g.long = Math.min(g.long, 0.0022 + 0.0060 * t); g.lift = 0.20; g.tip = V.mix(g.tip, BLACK, line); g.root = V.mix(g.root, BLACK, line); g.way = V.add(V.unit(g.way), V.mul(V.unit(V.sub(lid(s, f, t + 0.05), p)), 0.9 * (1 - t))); g.wide *= 0.35 + 0.55 * smooth(0.1, 0.7, t); list.push({ p: V.add(p, V.mul(n, 0.0005)), n, name: 'lid', bone: lidBone(s, f), hold: lidHold(f, t), g }); }
    // On its ears: black behind, rust at their feet; a pale fringe at their rims; long pale hair in from their edges over the dark of the cup.
    for (const s of [1, -1]) { const f = ear(s), bone = s > 0 ? OF.earL : OF.earR; for (let h = 0; h < 30000 * hairs; h++) {
        const kind = h % 20, fuzz = kind < 3, inside = kind < 9, rim = kind >= 9 && kind < 13, u = rim ? 1 - (1 - rnd() * 0.998) ** 1.5 : kind === 0 || kind === 13 || kind === 14 ? 0.84 + 0.158 * rnd() : Math.pow(rnd(), 1.1) * 0.985; let v = 2 * rnd() - 1; if (rim) v = Math.sign(v) * (0.985 + 0.015 * rnd()); else if (inside && !fuzz) { const near = Math.sign(v) * s < 0 ? 0.16 : 0.50; v = Math.sign(v) * (near + (0.97 - near) * Math.sqrt(rnd())); }
        const m = facing(f, u, v), at0 = f(u, 0), up1 = V.unit(V.sub(f(Math.min(1, u + 0.03), 0), f(u - 0.01, 0))), inward = V.sub(at0, f(u, v)), S1 = V.dot(m, V.add(inward, [0.15 * s, 0, 0.35])) > 0 ? m : V.mul(m, -1), n = rim ? V.unit(V.add(V.add(V.mul(V.unit(V.sub(f(u, v), f(u, v * 0.8))), 1), V.mul(up1, 0.9 * smooth(0.75, 1, u))), V.mul(S1, 2.4 * (rnd() - 0.5)))) : inside ? S1 : V.mul(S1, -1), up = V.unit(V.sub(f(Math.min(1, u + 0.03), v), f(u, v))), foot = smooth(0.42, 0.18, u);
        const edge = smooth(0.72, 0.95, Math.abs(v)), warm = V.mix(OCHRE, CREAM, 0.7 * rnd()), back = V.mix(V.mix(BLACK, V.mix(ORANGE, OCHRE, rnd()), foot), warm, 0.9 * edge * smooth(0.90, 0.60, u)), g = fuzz ? { long: 0.0045 + 0.004 * rnd(), way: V.add(up, [0.6 * (rnd() - 0.5), 0, 0.6 * (rnd() - 0.5)]), lift: 0.35, tip: V.mix(BROWN, CREAM, 0.15 + 0.4 * rnd()), root: BROWN, wide: 0.25, tick: 0, soot: 0 } : inside ? { long: (0.015 + 0.015 * rnd()) * (1 - 0.72 * u), way: V.add(V.mul(up, 0.9), V.mul(V.unit(inward), 0.75)), lift: 0.30, tip: V.mix(V.mix(V.mix(CREAM, WHITE, rnd()), OCHRE, 0.55 * smooth(0.6, 0.97, Math.abs(v)) + 0.25 * rnd()), BROWN, 0.6 * smooth(0.88, 0.98, u)), root: V.mix(CREAM, BROWN, 0.45), wide: 0.42, tick: 0, soot: 0 }
            : rim ? { long: 0.0052 + 0.012 * smooth(0.45, 0.05, u) * rnd(), way: V.add(up, V.mul(V.unit(inward), -0.2 + 0.4 * rnd())), lift: 0.34, tip: V.mix(V.mix(OCHRE, CREAM, rnd()), BROWN, 0.7 * smooth(0.80, 0.97, u)), root: OCHRE, wide: 0.24, tick: 0, soot: 0 } : { long: 0.0052 + 0.013 * smooth(0.40, 0.1, u), way: up, lift: 0.26, tip: back, root: V.mul(back, 0.6), wide: 0.45, tick: 0.3 * foot, soot: 0 };
        if ([...n, ...g.way].every(Number.isFinite)) list.push({ p: V.add(f(u, v), V.mul(n, 0.0009)), n, name: 'ear', bone, g }); } }
    const m = list.length, hp = new Float32Array(3 * S * m), hn = new Float32Array(3 * S * m), hc = new Float32Array(4 * S * m), hu = new Float32Array(2 * S * m), ht = new Float32Array(4 * S * m), hw = new Float32Array(4 * S * m), hb = new Uint32Array(4 * S * m), hi = new Uint32Array(18 * m), RINGS = [0, 0.40, 0.76, 1], WIDE = [0.85, 1, 0.85, 0.45];
    // Locks by their place: a table of cells, each { its hairs' middle, how many, its lean, its shade }.
    const SLOTS = 1 << 20, CELL = new Int32Array(4 * SLOTS).fill(-1), LK = new Float64Array(8 * SLOTS);
    const lockAt = (p, size, band) => { const x = Math.floor(p[0] / size), y = Math.floor(p[1] / size), z = Math.floor(p[2] / size); let q = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(band, 97531)); q = Math.imul(q ^ (q >>> 13), 1274126177); q = (q ^ (q >>> 16)) & (SLOTS - 1);
        for (;; q = (q + 1) & (SLOTS - 1)) { const c = 4 * q; if (CELL[c + 3] === -1) { CELL[c] = x; CELL[c + 1] = y; CELL[c + 2] = z; CELL[c + 3] = band; for (let e = 4; e < 7; e++) LK[8 * q + e] = rnd() - 0.5; LK[8 * q + 7] = rnd(); return 8 * q; } if (CELL[c] === x && CELL[c + 1] === y && CELL[c + 2] === z && CELL[c + 3] === band) return 8 * q; } };
    for (let h = 0; h < m; h++) {
        const { p, n, v, bone, hold, name, g } = list[h], size = clamp(0.26 * g.long, 0.0014, 0.010);
        // Its lock, small ones in large: the hairs of one place lean alike and draw a little together at their ends.
        const band = Math.max(0, Math.round(Math.log2(size / 0.0014))), size1 = 0.0014 * 2 ** band, p1 = [p[0] + size1 * 0.5 * (rnd() - 0.5), p[1] + size1 * 0.5 * (rnd() - 0.5), p[2] + size1 * 0.5 * (rnd() - 0.5)], a0 = lockAt(p1, size1, band), b0 = lockAt(p1, size1 * 3.3, band + 8);
        if (LK[a0 + 3] < 6) { LK[a0] += p[0]; LK[a0 + 1] += p[1]; LK[a0 + 2] += p[2]; LK[a0 + 3]++; } const got = LK[a0 + 3], pull = [LK[a0] / got - p[0], LK[a0 + 1] / got - p[1], LK[a0 + 2] / got - p[2]];
        const mess = g.mess ?? 1, j = 0.30 * mess; let way = V.unit(g.way); way = [way[0] + 0.26 * mess * LK[a0 + 4] + 0.34 * mess * LK[b0 + 4] + j * (rnd() - 0.5), way[1] + 0.26 * mess * LK[a0 + 5] + 0.34 * mess * LK[b0 + 5] + j * (rnd() - 0.5), way[2] + 0.26 * mess * LK[a0 + 6] + 0.34 * mess * LK[b0 + 6] + j * (rnd() - 0.5)]; const dn = V.dot(way, n); way = V.unit([way[0] - n[0] * dn, way[1] - n[1] * dn, way[2] - n[2] * dn]);
        const L = g.long * (0.62 + 0.52 * rnd()) * (0.92 + 0.16 * LK[b0 + 7]) * (rnd() < 0.06 ? 1.22 : 1), lift = g.lift * (0.75 + 0.55 * rnd()), shade = 0.86 + 0.12 * LK[a0 + 7] + 0.12 * LK[b0 + 7] + 0.10 * (rnd() - 0.5), width = 0.00050 * g.wide * (0.8 + 0.4 * rnd()) * (1 + 9 * L) / Math.sqrt(Math.min(1, hairs)), sl = Math.sin(lift), cl = Math.cos(lift), curl = (0.10 + 0.24 * smooth(0.012, 0.030, L)) * (rnd() - 0.5) + 0.12 * smooth(0.012, 0.030, L) * LK[a0 + 4], bury = name === 'lid' || L < 0.013 ? 0.0003 : -0.0006;
        let foot = v;
        for (let r = 0; r < 4; r++) {
            const u = RINGS[r], out = sl * (u - 0.45 * u * u) * 1.25, along = cl * (0.7 * u + 0.3 * u * u), rise = sl * (1 - 0.8 * u), k = smooth(0.12, 0.60, u), dark = g.soot * smooth(0.55, 1, u);
            for (let side = 0; side < 2; side++) {
                const o = S * h + 2 * r + side; for (let e = 0; e < 3; e++) { hp[3 * o + e] = p[e] + n[e] * bury + L * (way[e] * along + n[e] * out + curl * u * u * n[(e + 1) % 3]) + pull[e] * (g.draw ?? 0.42) * u * u - (e === 1 ? 0.10 * L * u * u : 0); hn[3 * o + e] = n[e]; ht[4 * o + e] = way[e] * cl + n[e] * rise; hc[4 * o + e] = ((g.root[e] + (g.tip[e] - g.root[e]) * k) * (1 - dark) + BLACK[e] * dark) * shade; }
                ht[4 * o + 3] = g.tick; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * width * WIDE[r]; hu[2 * o + 1] = L;
                if (bone !== undefined) { hb[4 * o] = bone; hw[4 * o] = hold ?? 1; hb[4 * o + 1] = OF.head; hw[4 * o + 1] = 1 - (hold ?? 1); continue; }
                // (Each part of it is held as the skin under that part is: walked to over the skin from its root.)
                if (side === 0 && r > 0 && L > 0.012) { const X = p[0] + way[0] * L * u * 0.9, Y = p[1] + way[1] * L * u * 0.9, Z = p[2] + way[2] * L * u * 0.9; for (let step = 0, near = (P[3 * foot] - X) ** 2 + (P[3 * foot + 1] - Y) ** 2 + (P[3 * foot + 2] - Z) ** 2; step < 24; step++) { let best = foot; for (let q = start[foot]; q < start[foot + 1]; q++) { const k = to[q], d = (P[3 * k] - X) ** 2 + (P[3 * k + 1] - Y) ** 2 + (P[3 * k + 2] - Z) ** 2; if (d < near) { near = d; best = k; } } if (best === foot) break; foot = best; } }
                for (let a = 0; a < 4; a++) { hb[4 * o + a] = B[4 * foot + a]; hw[4 * o + a] = W[4 * foot + a]; }
            }
        }
        for (let r = 0; r < 3; r++) { const o = S * h + 2 * r, q = 18 * h + 6 * r; hi[q] = o; hi[q + 1] = o + 1; hi[q + 2] = o + 2; hi[q + 3] = o + 1; hi[q + 4] = o + 3; hi[q + 5] = o + 2; }
    }
    // Whiskers, set in with the strands' own build: long, black, in rows on its lip.
    const whisk = new Build();
    for (const s of [1, -1]) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
        const a = [s * (0.0128 + 0.0014 * k), 0.4060 - 0.0026 * r + 0.0008 * k, 0.376 - 0.0052 * k], long = (0.020 + 0.034 * (k / 3)) * (0.6 + 0.6 * rnd()), d = V.unit([s * (0.75 + 0.5 * rnd()), 0.22 - 0.24 * r + 0.30 * (rnd() - 0.5), 0.10 - 0.30 * k + 0.35 * (rnd() - 0.5)]);
        whisk.sheet(8, 3, (i, j) => { const az = j * 2 * Math.PI, w = 0.00017 * (1 - 0.8 * i), c = V.add(a, V.add(V.mul(d, long * i), [0, -0.012 * i * i, -0.010 * i * i])), e = V.unit(V.cross(d, [0, 1, 0])), f = V.cross(e, d), q = V.add(V.mul(e, Math.cos(az)), V.mul(f, Math.sin(az))); return [V.add(c, V.mul(q, w)), q, [0.01, 0.009, 0.008, 1]]; }, OF.head, false);
    }
    return { body, hard: hard.done(), wet: wet.done(), whisk: whisk.done(), strands: m, fur: { mesh: { positions: hp, normals: hn, colors: hc, uvs: hu, tangents: ht, indices: hi }, W: hw, B: hb } };
}
