// Lull's body: two metres and a fifth from its nose (z = 0) back along -z to its tail's end, no legs; its veils' roots, and its pearls.
import { V, clamp, drawn, random, smooth } from '../../bodies/vec.js';
import { covered, evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';

export const LONG = 2.2, HEAD = 0.26, LINKS = 34;
/** From its nose back: [z, half its height, half its width, how high its middle is]. */
const ROWS = drawn([[0, 0.0095, 0.0100, -0.0150], [-0.030, 0.0170, 0.0165, -0.0120], [-0.080, 0.0350, 0.0330, -0.0040], [-0.135, 0.0530, 0.0460, 0.0030], [-0.195, 0.0490, 0.0400, 0.0040], [-0.280, 0.0360, 0.0300, 0], [-0.420, 0.0390, 0.0310, 0], [-0.580, 0.0660, 0.0500, 0], [-0.740, 0.0860, 0.0630, 0], [-0.950, 0.0800, 0.0570, 0], [-1.250, 0.0560, 0.0390, 0], [-1.600, 0.0330, 0.0215, 0], [-1.950, 0.0160, 0.0105, 0], [-2.200, 0.0055, 0.0040, 0]], 72);
/** Its half height, half width and middle, s behind its nose. */
export const girth = (s) => { let i = 0; while (i < ROWS.length - 2 && -ROWS[i + 1][0] < s) i++; const a = ROWS[i], b = ROWS[i + 1], u = clamp((s + a[0]) / (a[0] - b[0])); return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * u); };
/** How far behind its nose each link of it hangs; the first bone is its head, whole. */
export const LINK = Array.from({ length: LINKS }, (_, i) => HEAD + (LONG - HEAD) * i / (LINKS - 1)), AT = [[0, 0, -0.17], ...LINK.map((s) => [0, 0, -s])], NAMES = ['head', ...LINK.map((_, i) => `link${i}`)], UP = AT.map((_, i) => i - 1);
export const EYE = { at: [0.0300, 0.0110, -0.118], r: 0.0275 };

function parts() {
    const L = [], put = (bone, a, b, ra, rb, more) => L.push({ a, b, ra, rb, bone, ...more }), both = (a, b, ra, rb, more) => { for (const s of [1, -1]) put(0, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    for (let i = 0; i + 1 < ROWS.length; i++) { const a = ROWS[i], b = ROWS[i + 1], s = -(a[0] + b[0]) / 2, bone = s < HEAD ? 0 : 1 + clamp(Math.floor((s - HEAD) / (LONG - HEAD) * (LINKS - 1)), 0, LINKS - 1); put(bone, [0, a[3], a[0]], [0, b[3], b[0]], a[1], b[1], { flat: a[2] / a[1], flatb: b[2] / b[1], melt: 0.015, run: 1 }); }
    // Its brows over its eyes, its cheeks under them; a small lift at the end of its nose.
    both([0.020, 0.036, -0.070], [0.028, 0.040, -0.165], 0.0085, 0.0095, { melt: 0.012 }); both([0.016, -0.018, -0.060], [0.028, -0.018, -0.170], 0.013, 0.019, { melt: 0.014 });
    return L;
}
export function skinOf(cell = 0.0060) {
    const made = bro.creature.flesh(parts(), { cell, melt: 0.010, share: 0.030, parents: UP }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), n = P.length / 3, near = neighbours(I, n), N = normalsOf(P, I); taubin(P, near, () => 1, 14); normalsOf(P, I, N);
    const { W, B } = evened(made.weights, made.bones, NAMES.length, near, (v) => (P[3 * v + 2] > -0.17 ? 2 : 24)); return { P, N, I, W, B };
}
/** Its pearls: small on its head, longest along its sides, drawn back; a crown of spines from its brow down its neck; a ring round each eye. */
export function pearls(skin, { round = 12 } = {}) {
    const { P, N } = skin, n = P.length / 3, seeds = [], top = (z) => { let best = 0, y = -1; for (let v = 0; v < n; v++) if (Math.abs(P[3 * v]) < 0.006 && Math.abs(P[3 * v + 2] - z) < 0.006 && P[3 * v + 1] > y) { y = P[3 * v + 1]; best = v; } return { p: [0, y, z], n: V.unit([0, N[3 * best + 1], N[3 * best + 2]]) }; };
    for (let z = -0.105, k = 0; z > -0.54; k++) { const u = Math.sin(Math.PI * clamp((-0.09 - z) / 0.46)), r = 0.0042 + 0.0022 * u; seeds.push({ ...top(z), r, high: 1.4 + 6.5 * u, point: 1, lean: 1.0 + 7.5 * u, way: [0, 0, -1], kind: 'crown' }); z -= r * 1.9; }
    for (const s of [1, -1]) { const way = V.unit([s * 0.93, 0.10, 0.34]), side = V.unit(V.cross([0, 1, 0], way)), up = V.cross(way, side), at = [EYE.at[0] * s, EYE.at[1], EYE.at[2]]; for (const [f, many, r, h] of [[1.02, 26, 0.0023, 0.7], [1.22, 26, 0.0027, 0.5]]) for (let k = 0; k < many; k++) { const a = (k + (f > 1.1 ? 0.5 : 0)) / many * 6.2832, d = V.add(V.mul(side, Math.cos(a)), V.mul(up, Math.sin(a))); let best = -1, near = 1e9; for (let v = 0; v < n; v++) { const q = V.sub([P[3 * v], P[3 * v + 1], P[3 * v + 2]], at); if (V.dot(q, way) < 0) continue; const e = V.len(V.sub(V.sub(q, V.mul(way, V.dot(q, way))), V.mul(d, EYE.r * f * 0.93))); if (e < near) { near = e; best = v; } } if (best >= 0) { const q = V.sub([P[3 * best], P[3 * best + 1], P[3 * best + 2]], at), off = V.sub(V.mul(d, EYE.r * f * 0.93), V.sub(q, V.mul(way, V.dot(q, way)))); seeds.push({ p: V.add([P[3 * best], P[3 * best + 1], P[3 * best + 2]], off), n: [N[3 * best], N[3 * best + 1], N[3 * best + 2]], r, high: h, way: d, kind: 'lid' }); } } }
    const say = (p) => { const s = -p[2], x = Math.abs(p[0]); if (V.len(V.sub([x, p[1], p[2]], EYE.at)) < EYE.r * 0.99) return null; const [h] = girth(s), y = p[1] / (h || 1), flank = 1 - Math.abs(y) ** 2; return { r: 0.0022 + 0.0016 * smooth(0.06, 0.20, s) + 0.0024 * smooth(0.32, 0.62, s) * (0.55 + 0.45 * flank) - 0.0034 * smooth(0.95, 2.1, s), long: 1.15 + 0.65 * smooth(0.2, 0.6, s), way: [0, 0, -1], high: 0.40, flat: 0.30, lean: 0.25, kind: 'pearl' }; };
    return covered(skin, { say, seeds, round, rings: [0.35, 0.65, 0.86, 0.97, 1.05], seed: 11, rounds: 7 });
}
/** Each pearl's four numbers: how far up its side it is (-1 belly .. 1 back), its own number, how far behind its nose, whether of its crown. */
export function numbers(hide) { const rnd = random(8), D = new Float32Array(4 * hide.count); hide.pieces.forEach((g, i) => { const s = -g.p[2], [h, , m] = girth(s); D.set([clamp((g.p[1] - m) / h, -1, 1), rnd(), s, g.kind === 'crown' ? 1 : g.kind === 'lid' ? 2 : 0], 4 * i); }); return D; }

const BIND = new Float32Array(16 * AT.length); AT.forEach((_, i) => { for (let k = 0; k < 4; k++) BIND[16 * i + 5 * k] = 1; });
export const held = (W, B) => new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: BIND, boneCount: AT.length });
/** For the tools here (clay.sh): its plain body. */
export const make = (cell = 0.0060) => { const s = skinOf(cell); return { frame: { bones: NAMES.map((n, i) => [n, AT[i], UP[i]]), at: AT, of: Object.fromEntries(NAMES.map((n, i) => [n, i])), legs: [] }, mesh: new Mesh({ positions: s.P, normals: s.N, indices: s.I }), skin: held(s.W, s.B), parts: parts(), mid: 0, tips: {}, look: [] }; };

// ── Its veils ────────────────────────────────────────────────────────────────
/** Each a row of rays, K joints to a ray. A ray: s (how far behind its nose it is rooted), root (from the middle of its body there), out (the way it stands
 *  from the body), back (how far it is laid back, rad), long. The last two are its feelers: one stem each. */
export const VEILS = (() => {
    const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i)), L = [];
    L.push({ name: 'back', K: 16, rays: rows(46, (u) => { const s = 0.52 + 1.66 * u; return { s, root: [0, 0.90 * girth(s)[0], 0], out: [0, 1, 0], back: 0.75 + 0.62 * u, long: 0.13 + 0.40 * smooth(0, 0.5, u) - 0.10 * smooth(0.5, 0.75, u) + 0.80 * smooth(0.76, 1, u) }; }) });
    L.push({ name: 'under', K: 16, rays: rows(34, (u) => { const s = 1.00 + 1.18 * u; return { s, root: [0, -0.90 * girth(s)[0], 0], out: [0, -1, 0], back: 0.80 + 0.57 * u, long: 0.08 + 0.30 * smooth(0, 0.45, u) - 0.06 * smooth(0.45, 0.7, u) + 0.92 * smooth(0.72, 1, u) }; }) });
    for (const side of [1, -1]) L.push({ name: side > 0 ? 'left' : 'right', side, K: 16, rays: rows(24, (u) => { const s = 0.52 + 0.17 * u, a = -0.35 + 1.72 * u; return { s, root: [side * 0.90 * girth(s)[1], -0.012 - 0.018 * u, 0], out: [side, 0, 0], back: a, long: 0.56 + 0.30 * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * u)) }; }) });
    for (const side of [1, -1]) L.push({ name: side > 0 ? 'feeler left' : 'feeler right', side, feeler: true, K: 18, rays: [{ s: 0.098, root: [side * 0.017, 0.044, 0], out: V.unit([side * 0.62, 0.80, 0]), back: 0.18, long: 0.36 }] });
    return L;
})();
