// A bird of plume.js in real feathers (feathers.js): each a blade of its own, among the body's other pieces and on the body's own bones, so that every act and every judge has it as it is.
// Nothing of any one bird is here. What a bird says:
//   each row of its wings' feathers, and its tail's (`wear(i, q)`), instead of a `paint`:  kind, color, tone        what its dye is told of it
//   finish(..., { wears: {
//       name                                                                 its own, that they are kept under
//       body(t, up, p, c, n) -> nothing, or what feathers.js's grow() asks    over its trunk: t along it (0 its tail), up (-1 its belly, 1 its back), p where, c the colour of the skin there (what it is, if it says none), n which way that faces
//       pieces: [[piece, the same, way, r], ...]                             over its thighs, its shanks, its rump, its brow (way 1: toward the piece's last row, -1: toward its first; r: less than half as far as a small one is through)
//       arm(p, n) -> the same                                                over the flesh of its wings
//       beats                                                                its wings go too fast to be seen: their feathers are drawn at many moments at once, each faint (viewer/pieces.js's ghosts)
//       apart, r                                                             how near each other they are, of their length; how far about a place its skin is felt for (m)
//   } }), look.dye                                                           the body of its dye(...), as feathers.js's vane() takes it: PLAIN, or its own
import { feathers } from './feathers.js';
import { facing } from './skin.js';
import { kept } from './kept.js';
import { smooth } from './bugs.js';
import { TIP } from '../motion/perch.js';

const R = 0.014, SHINGLE = 0.07; // (how much each on a shut wing is tilted across, to lie over the next)
const bagOf = (m) => m.bag ??= Object.assign(feathers(), { lies: [], stand: [], up: [] });
/** A dye for whoever needs none of its own (`look.dye`), each feather out of its one colour. Kinds: 0 a coat's; 1 dark down its middle, white beside that (tone: how white); 2 rimmed paler (tone: how much); 3 a flight feather, its outer edge paler (tone), its tip dark;
 * 4 with a black band before its end; 5 with a broad one at its end; 6 of its colour alone; 7 white at its tip; 8 and on as 6, for a bird's own `look.gloss` (viewer/pieces.js) to go by. */
export const PLAIN = `
    let r = abs(x) / max(half, 0.0001); let wave = n2(x * 160.0 + seed * 31.0, s * 130.0, seed * 77.0) - 0.5; let black = vec3<f32>(0.020, 0.021, 0.026); let white = vec3<f32>(0.44, 0.43, 0.41); let pale = color * 1.75 + vec3<f32>(0.022); var c = color;
    if (kind < 0.5) { c = color * mix(0.62, 1.06, smoothstep(0.1, 0.6, u + 0.2 * wave)); c = mix(c, pale, 0.18 * tone * smoothstep(0.80, 1.0, max(u, r) + 0.2 * wave)); c = c * (0.84 + 0.32 * seed); }
    else if (kind < 1.5) { c = mix(color, white, tone * smoothstep(0.30, 0.55, r + 0.35 * wave) * smoothstep(0.15, 0.4, u)); }
    else if (kind < 2.5) { c = color * mix(0.70, 1.0, smoothstep(0.05, 0.6, r + 0.5 * wave)); c = mix(c, pale, tone * smoothstep(0.80, 1.0, max(u * 1.02, r) + 0.16 * wave)); c = c * (0.88 + 0.24 * seed); }
    else if (kind < 3.5) { c = mix(color, black, 0.65 * smoothstep(0.45, 0.95, u)); c = mix(c, pale, tone * smoothstep(0.35, 0.80, r + 0.2 * wave) * step(0.0, x)); c = c * (0.86 + 0.28 * seed); }
    else if (kind < 4.5) { c = mix(color, pale, tone * smoothstep(0.80, 1.0, r + 0.2 * wave)); c = mix(c, black, 0.95 * smoothstep(0.64, 0.67, u + 0.03 * wave) * smoothstep(0.90, 0.87, u + 0.03 * wave)); c = c * (0.90 + 0.20 * seed); }
    else if (kind < 5.5) { c = mix(color, black, 0.90 * smoothstep(0.74, 0.79, u + 0.04 * wave) * smoothstep(1.0, 0.97, u)); c = c * (0.90 + 0.20 * seed); }
    else if (kind > 6.5 && kind < 7.5) { c = mix(color, white, smoothstep(0.90, 0.94, u + 0.06 * wave)); }
    return c;`;
/** A wing's or a tail's, on its own bone (its outer part on `tipped`), as plume.js's feather() has them. */
export function quill(m, bone, { rise, inside, long, wide, lead = 0.5, tip = 0.35, cup = 0.12, droop = 0.11, notch = 0, point = 2.4, side = 1, tipped, kind, color, tone = 0.5 }) {
    const bag = bagOf(m), at = m.bones[bone].at, from = bag.P.length / 3, n = tipped === undefined ? 10 : 16, a = 6;
    bag.quill({ at, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], side, long, wide, lead, tip, point, cup, droop, notch, n, a, kind, color, tone, hold: (u) => { const w = tipped === undefined ? 0 : smooth(TIP - 0.3, TIP + 0.4, u); return [[1 - w, w, 0, 0], [bone, tipped ?? bone, 0, 0]]; } });
    // (Shut, it lies over the ones under it: its tip further out than its root, tilted across, its rims bent down.)
    for (let k = from; k < bag.P.length / 3; k++) { const u = Math.floor((k - from) / (a + 1)) / n, x = side * (bag.P[3 * k] - at[0]); if (inside) bag.lies[k] = -inside; else if (rise !== undefined) bag.lies[k] = 0.004 + rise * (0.6 + 0.3 * u ** 0.65) + SHINGLE * x - 0.6 * Math.abs(cup) * x * x / wide; }
}
/** One of `turned`'s pieces as a plain skin, and what is at a point of it. */
function skinOf(m, { first: middle, n: rows, m: round, ends: [before, after] }) {
    // (Its rounded ends too.)
    const first = middle - before * round, n = rows + before + after, many = (n + 1) * round, P = Float32Array.from({ length: 3 * many }, (_, k) => m.positions[3 * first + k]), I = new Uint32Array(6 * n * round), W = new Float32Array(4 * many), B = new Uint32Array(4 * many);
    for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < round; i++) { const a = j * round + i, b = j * round + (i + 1) % round; I.set([a, b, a + round, b, b + round, a + round], o); o += 6; }
    for (let k = 0; k < many; k++) { const v = first + k, w = m.blend[v] ?? 0; W[4 * k] = 1 - w; W[4 * k + 1] = w; B[4 * k] = m.bone[v]; B[4 * k + 1] = m.bone2[v] ?? m.bone[v]; }
    const N = facing(P, I), at = (j, i, e) => P[3 * (Math.max(0, Math.min(n, j)) * round + i) + e];
    return { P, N, I, W, B, on: (v) => { const j = Math.floor(v / round), i = v % round, c = 4 * (first + v); return { t: 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (j - before) / rows))), c: [m.colors[c], m.colors[c + 1], m.colors[c + 2]], along: [0, 1, 2].map((e) => at(j + 1, i, e) - at(j - 1, i, e)) }; } };
}
/** Its feathers grown over what it has, those of its wings and its tail with them. share(t): how much it fluffs along its trunk; wing(y, z, x): how much a shut wing lies there; above: how far those about it come over one.
 * feathers.js's done(), and for each point of it lies (how far out on a shut wing; -1: not of one), stand (how much it fluffs), up (how far out it goes over a shut wing); asked: each point of the body, 1 where some are asked for. */
function grown(m, trunk, { body, pieces = [], arm, apart = 0.165, r = R, fluff = 0.35 }, { share, wing, above }) {
    const bag = bagOf(m); let seed = 11;
    /** `after(k, u, q)`: for each point k of what has grown, u along it, q its feather's first point. */
    const grow = (skin, ask, after, near = r) => { const from = bag.P.length / 3, N = 7, A = 4; bag.grow(skin, ask, { seed: seed++, apart, r: near, n: N, a: A }); for (let k = from; k < bag.P.length / 3; k++) { const d = k - from, q = from + d - d % ((N + 1) * (A + 1)); after(k, Math.floor((k - q) / (A + 1)) / N, q); } };
    // (Where some are asked for: what judge/bald.js goes over.)
    // (Not where a thigh or a rump is inside its trunk, which nobody sees.)
    const hull = skinOf(m, trunk), within = (x, y, z) => { let best = 9, q = 0; for (let k = 0; k < hull.P.length; k += 3) { const d = (hull.P[k] - x) ** 2 + (hull.P[k + 1] - y) ** 2 + (hull.P[k + 2] - z) ** 2; if (d < best) { best = d; q = k; } } return (x - hull.P[q]) * hull.N[q] + (y - hull.P[q + 1]) * hull.N[q + 1] + (z - hull.P[q + 2]) * hull.N[q + 2] < -0.3 * r; };
    const asked = new Uint8Array(m.positions.length / 3), over = (piece, skin, ask) => { const from = piece.first - piece.ends[0] * piece.m; for (let v = 0; v < skin.P.length / 3; v++) if ((piece === trunk || !within(skin.P[3 * v], skin.P[3 * v + 1], skin.P[3 * v + 2])) && ask([skin.P[3 * v], skin.P[3 * v + 1], skin.P[3 * v + 2]], [skin.N[3 * v], skin.N[3 * v + 1], skin.N[3 * v + 2]], v)) asked[from + v] = 1; };
    const at = (k) => [bag.P[3 * k], bag.P[3 * k + 1], bag.P[3 * k + 2]], spine = []; for (let j = 0; j <= trunk.n; j += 5) { const q = 3 * (trunk.first + j * trunk.m), o = q + 3 * (trunk.m >> 1); spine.push([(m.positions[q + 1] + m.positions[o + 1]) / 2, (m.positions[q + 2] + m.positions[o + 2]) / 2, 0.5 - 0.5 * Math.cos(Math.PI * j / trunk.n)]); }
    const near = ([, y, z]) => { let best = 9, t = 0; for (const [Y, Z, T] of spine) { const d = Math.hypot(Y - y, Z - z); if (d < best) { best = d; t = T; } } return t; };
    for (const [piece, says, way, felt] of [[trunk, body, -1], ...pieces]) {
        const skin = skinOf(m, piece), own = piece === trunk; let q0 = -1, how = 0, hid = 0;
        const ask = (p, n, v) => { const { t, c, along } = skin.on(v), g = says(t, n[1], p, c, n); return g && { color: c, way: along.map((x) => x * (way ?? 1)), kind: 0, ...g }; }; over(piece, skin, ask);
        grow(skin, ask, (k, u, q) => {
            if (q !== q0) { q0 = q; const p = at(q); how = share(near(p)); hid = own ? smooth(0.6, 1, wing(p[1], p[2], p[0])) : 0; }
            // (Those under a shut wing are pressed flat to its skin while it is shut; those about it come over its rim.)
            const p = at(k), long = bag.tags[12 * Math.floor(bag.U[2 * k]) + 2]; bag.stand[k] = how * (fluff + (1.45 - fluff) * u); bag.up[k] = !own ? 0 : (1 - hid) * above * wing(p[1], p[2], p[0]) * smooth(0, 0.35, u) - hid * 0.09 * long;
        }, felt);
    }
    if (arm) for (const [piece, s] of m.pads ?? []) { const skin = skinOf(m, piece); grow(skin, (p, n, v) => { const g = arm(p, n); return g && { color: skin.on(v).c, way: [0.3 * s, 0.9 * n[1], -1], kind: 0, free: true, ...g }; }, (k) => { bag.lies[k] = -0.02; }); }
    const it = bag.done(), each = (L, none) => Float32Array.from({ length: it.P.length / 3 }, (_, k) => L[k] ?? none); return { ...it, lies: each(bag.lies, -1), stand: each(bag.stand, 0), up: each(bag.up, 0), asked: Uint32Array.from(asked) };
}
const FROM = ['bodies/flock.js', 'bodies/birds.js', 'bodies/dress.js', 'bodies/feathers.js', 'bodies/plume.js', 'bodies/feet.js', 'bodies/drape.js','bodies/bugs.js', 'bodies/skin.js', 'bodies/noise.js', 'motion/perch.js'];
/** Its feathers, put among its pieces. (Growing them takes seconds: they are kept in maps/ under `name`.) Gives what finish() tells of them. */
export function dressed(m, trunk, wears, how) {
    const it = kept(`bird_${wears.name}`, FROM, () => grown(m, trunk, wears, how)), first = m.positions.length / 3, count = it.P.length / 3;
    for (let k = 0; k < count; k++) {
        const c = 12 * Math.floor(it.U[2 * k]) + 4, W = [0, 1, 2, 3].map((e) => it.W[4 * k + e]), a = W.indexOf(Math.max(...W)); let b = a; for (let e = 0; e < 4; e++) if (e !== a && W[e] > 0 && (b === a || W[e] > W[b])) b = e;
        m.positions.push(it.P[3 * k], it.P[3 * k + 1], it.P[3 * k + 2]); m.colors.push(it.tags[c], it.tags[c + 1], it.tags[c + 2], 1); m.uvs.push(it.U[2 * k], it.U[2 * k + 1]); m.kind.push(wears.beats && /^[fg][+-]\d/.test(m.bones[it.B[4 * k + a]].name) ? 8 : 7);
        m.bone[first + k] = it.B[4 * k + a]; m.bone2[first + k] = it.B[4 * k + b]; m.blend[first + k] = b === a ? 0 : W[b] / (W[a] + W[b]); m.drape[first + k] = it.lies[k];
    }
    for (const i of it.I) m.indices.push(first + i);
    // (Its bare skin a little in under them, or it comes through between where it bends.)
    for (const piece of [trunk, ...(wears.pieces ?? []).map((p) => p[0])]) { const from = piece.first - piece.ends[0] * piece.m, { N } = skinOf(m, piece); for (let v = 0; v < N.length / 3; v++) if (it.asked[from + v]) for (let e = 0; e < 3; e++) m.positions[3 * (from + v) + e] -= 0.12 * (wears.r ?? R) * N[3 * v + e]; }
    return { ...it, from: first, r: wears.r ?? R };
}
