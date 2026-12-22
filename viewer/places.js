// Somewhere for a creature to be: place(scene, read, kind, way, glow) -> { draw(t), land, destroy() }
//   kind: 'ash' (black sand over something still hot, spires of old lava), 'plain' (split mud, straw, boulders, far hills), 'snow' (under mountains), 'garden' (moss, blades, clover and fungus, for a thing a finger long), 'moor' (moss, old grass, grey stones as big as a cow)
//   way: [[x, z]...] where it goes: flat there (y = 0), and kept clear
import { fine } from "../bodies/plume.js";
import { facing } from "../bodies/skin.js";
import { reef } from "./corals.js";
import { fen } from "./fen.js";
import { flats } from "./flats.js";
import { spires } from "./spires.js";
import { distant, fir } from "./firs.js";
import { tufts } from "./tufts.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, TAU = 2 * Math.PI;
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function steps(a, b, least, far) { const out = []; for (let v = a; v <= b; v += least) out.push(v); for (let d = least, v = out.at(-1); v < far;) { d *= 1.09; v += d; out.push(v); } for (let d = least, v = out[0]; v > -far;) { d *= 1.09; v -= d; out.unshift(v); } return out; }
const ridged = (x, z, k) => { let s = 0, a = 1, w = 0; for (let o = 0; o < 4; o++) { s += a * (1 - 2 * Math.abs(fine([x * k * 2 ** o, 7 * o + 1, z * k * 2 ** o], 1))); w += a; a *= 0.5; } return s / w; };
/** What each is like: how its ground goes (dry of where it walks), how far off its hills start and how high they are, its stones, what grows. */
const KIND = {
    ash: { n: 0, close: 1.7, dips: 0.35, hills: [40, 260, 26], far: [{ kind: 'cone', at: [-265, -275], wide: 170, tall: 72 }, { kind: 'cone', at: [-330, 60], wide: 170, tall: 64, seed: 4 }, { kind: 'cone', at: [210, 320], wide: 210, tall: 96, seed: 7 }, { kind: 'cone', at: [320, -180], wide: 170, tall: 70, seed: 11 }], air: { mieScattering: [0.0042, 0.0034, 0.0027], mieAbsorption: [0.0004, 0.0012, 0.0022], mieScaleHeight: 45, mieG: 0.6 }, albedo: [0.03, 0.03, 0.03], stones: { count: 120, dark: [0.008, 0.008, 0.009, 1], light: [0.05, 0.046, 0.044, 1], top: [0.1, 0.094, 0.09, 0.9], size: 0.55, tall: 1.9, big: 0.6, from: 3.6, out: 36 } },
    plain: { n: 1, close: 1.7, dips: 0.16, hills: [50, 260, 9], air: { mieScattering: [0.0016, 0.0013, 0.001], mieAbsorption: [0.0001, 0.0003, 0.0006], mieScaleHeight: 50, mieG: 0.7 },
        far: [{ at: [-150, -100], wide: 62, tall: 44 }, { at: [-205, -190], wide: 110, tall: 52, seed: 5 }, { at: [-95, -215], wide: 46, tall: 38, seed: 9 }, { at: [-290, -40], wide: 120, tall: 56, seed: 13 }, { at: [170, 150], wide: 80, tall: 48, seed: 17 }, { at: [60, 260], wide: 110, tall: 44, seed: 21 }, { at: [230, -90], wide: 100, tall: 58, seed: 25 }, { at: [-120, 220], wide: 90, tall: 50, seed: 29 }], albedo: [0.2, 0.15, 0.09], stones: { count: 110, dark: [0.1, 0.058, 0.034, 1], light: [0.33, 0.22, 0.13, 1], top: [0.33, 0.25, 0.16, 0.7], size: 0.6, tall: 0.75, big: 0.42, from: 2.8, out: 40 }, straw: 15000 },
    snow: { n: 3, close: 1.7, dips: 0.3, hills: [30, 200, 8], air: { mieScattering: [0.0005, 0.00055, 0.00065], mieAbsorption: [0, 0, 0], mieScaleHeight: 60, mieG: 0.7 }, albedo: [0.7, 0.75, 0.85], stones: { count: 60, dark: [0.018, 0.02, 0.024, 1], light: [0.11, 0.11, 0.115, 1], top: [0.82, 0.85, 0.9, 1], size: 0.55, tall: 0.9, big: 0.5, from: 3, out: 36 },
        far: [{ kind: 'range', from: 230, to: 900, tall: 100 }] },
    // (A wood as a giant sees it: ten times as big as that, its firs come to its knee, its waist, its shoulder.)
    wood: { n: 4, close: 1.2, dips: 0.4, hills: [10, 130, 30], air: { mieScattering: [0.0055, 0.006, 0.0066], mieAbsorption: [0.0003, 0.0003, 0.0003], mieScaleHeight: 22, mieG: 0.7 }, albedo: [0.03, 0.05, 0.02],
        stones: { count: 90, dark: [0.035, 0.035, 0.034, 1], light: [0.17, 0.165, 0.15, 1], top: [0.05, 0.085, 0.015, 0.9], size: 0.7, tall: 0.75, big: 0.16, from: 1.3, out: 22 } },
    // (The floor of a sea, not deep. water: its colour level with the eye and overhead (nits), the light that comes from all round, how soon it hides what is in it.)
    sea: { n: 5, close: 1.9, dips: 0.4, hills: [12, 60, 9], water: { low: [130, 1250, 1750], high: [900, 4200, 4800], dim: { color: [0.32, 0.78, 1], intensity: 5200 }, thick: 0.078, thins: 0.035 },
        stones: { count: 70, dark: [0.05, 0.05, 0.045, 1], light: [0.24, 0.2, 0.16, 1], top: [0.16, 0.11, 0.09, 0.85], size: 0.5, tall: 0.9, big: 0.4, from: 2.5, out: 20 } },
    // (A high moor: moss and old grass, hills gone blue, and grey stones all about, as big as a cow.)
    moor: { n: 4, close: 2.2, dips: 0.3, hills: [22, 320, 62], air: { mieScattering: [0.0042, 0.0045, 0.0049], mieAbsorption: [0.0002, 0.0002, 0.0002], mieScaleHeight: 40, mieG: 0.7 }, albedo: [0.06, 0.07, 0.03],
        stones: { count: 85, dark: [0.045, 0.045, 0.042, 1], light: [0.27, 0.265, 0.235, 1], top: [0.075, 0.105, 0.022, 0.75], size: 0.8, tall: 0.8, big: 0.8, from: 3.6, out: 34 }, straw: 26000, dry: 0.45 },
    garden: { n: 2, close: 1.5, dips: 0.34, hills: [14, 60, 13], albedo: [0.05, 0.08, 0.02], stones: { count: 70, dark: [0.05, 0.045, 0.04, 1], light: [0.2, 0.18, 0.15, 1], top: [0.06, 0.11, 0.015, 0.9], size: 0.8, tall: 0.7, big: 0.36, from: 2.2, out: 18 } },
};
/** What stands far off: a hill round its own middle, `wide` at its foot: a mountain with its mouth open, its lava running ('cone'), or a butte, cliffs over a slope of what fell from them. */
function hill({ at: [cx, cz], wide, tall, kind, seed = 1 }) {
    const m = 220, n = 110, P = [], C = [], I = [], cone = kind === 'cone';
    for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
        const u = j / n, a = TAU * i / m, e = [Math.cos(a), Math.sin(a)], gully = fine([e[0] * 3.1 + seed, 4 + 1.2 * u, e[1] * 3.1], 1.6), rough = fine([e[0] * 9 + seed, 9 * u, e[1] * 9], 2); let r, y;
        // (From its foot in: over its rim and down into its mouth; or up its cliffs and over its top.)
        if (cone) { const top = 0.12 * (1 + 0.16 * fine([e[0] * 1.5, seed, e[1] * 1.5], 1)), v = 1 - u * 0.97, b = (v - top) / (1 - top); r = wide * v; y = tall * (b >= 0 ? (1 - b) ** 2 + (0.07 * (1 - 2.2 * Math.abs(gully)) + 0.05 * (1 - 2 * Math.abs(rough)) * (1 - b)) * Math.min(1, 4 * b * (1 - b) + 0.2 * (1 - b)) : 1 - 0.35 * smooth(0, 1, -b * 5.5)); y += tall * 0.05 * fine([e[0] * 2, 3, e[1] * 2], 1) * smooth(0.35, 0, Math.abs(b)); }
        else { const edge = 0.5 * (1 + 0.28 * fine([e[0] * 1.3 + seed, 2, e[1] * 1.3], 1) + 0.07 * gully + 0.03 * rough); if (u < 0.3) { const b = u / 0.3; r = mix(wide, edge * wide * 1.12, b); y = tall * 0.4 * b ** 1.7 * (1 + 0.12 * gully); } else if (u < 0.78) { const b = (u - 0.3) / 0.48, ledge = 3 * b, step = (Math.floor(ledge) + smooth(0.25, 1, ledge % 1)) / 3; r = wide * edge * (1.12 - 0.14 * step - 0.02 * b); y = tall * mix(0.4 * (1 + 0.12 * gully), 1, b); } else { const b = (u - 0.78) / 0.22; r = wide * edge * 0.96 * (1 - b); y = tall * (1 + 0.02 * b + 0.01 * rough * b * (1 - b)); } }
        P.push(cx + r * e[0], y - 0.04 * tall, cz + r * e[1]); C.push(0, y, cone ? 1.02 - u : 0, i / m);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); }
    return made(P, I, { colors: new Float32Array(C) });
}
/** Mountains all round, `from` to `to` away: ridges with ridges on them, the finer only where the greater stand high, so that valleys lie smooth and crests are broken. */
function range({ from, to, tall }) {
    const m = 900, n = 100, P = [], C = [], I = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
        const u = j / n, r = from * (to / from) ** u, a = TAU * (i % m) / m, x = r * Math.cos(a), z = r * Math.sin(a), bend = [14, 60].map((k, o) => 30 * fine([x / 130 + k, 5 + o, z / 130], 1));
        let s = 0, w = 1, most = 0, over = 1; for (let o = 0; o < 6; o++) { const k = 2.05 ** o / 210, v = (1 - Math.min(1, 1.9 * Math.abs(fine([(x + bend[0]) * k + 3.1 * o, 4 * o + 1, (z + bend[1]) * k], 1)))) ** 2; s += w * over * v; most += w; over = Math.min(1, 1.6 * v * over + 0.05); w *= 0.47; }
        const y = tall * (s / most) ** 1.15 * 1.35 * smooth(0, 0.42, u) * (0.55 + 0.45 * u); P.push(x, y - 3, z); C.push(0, y, 0, 0);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); }
    return made(P, I, { colors: new Float32Array(C) });
}
/** A boulder: a ball cut by planes, its edges worn. */
function boulder(seed) {
    const random = seeded(seed), cuts = Array.from({ length: 15 }, () => { const y = 2 * random() - 1, a = TAU * random(), r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a), 0.62 + 0.36 * random()]; }), n = 40, m = 56, P = [], I = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = Math.PI * j / n, a = TAU * i / m, d = [Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)]; let s = 0; for (const [x, y, z, h] of cuts) { const k = d[0] * x + d[1] * y + d[2] * z; if (k > 0.05) s += (k / h) ** 14; } const r = Math.min(1.25, s ** (-1 / 14)) * (1 + 0.05 * fine(d.map((v) => v + seed), 2.3) + 0.02 * fine(d, 6)); P.push(...d.map((v) => v * r)); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
    return made(P, I);
}
const made = (P, I, more = {}) => { const p = new Float32Array(P), i = new Uint32Array(I), N = facing(p, i); return new Mesh({ positions: p, normals: N, indices: i, ...more }); };
/** Many of one thing: rows of where, how big ([x, y, z]), which way round, leaning. */
const row = ([x, y, z], [a, b, c], yaw, lean = 0) => { const s = Math.sin(yaw), q = Math.cos(yaw), k = Math.sin(lean), l = Math.cos(lean); return [a * q * l, -b * q * k, c * s, x, a * k, b * l, 0, y, -a * s * l, b * s * k, c * q, z, 1, 1, 1, 1]; };
/** A strip that bends: from its root up and over: -> what it adds to a mesh. */
function strip(M, { root = [0, 0, 0], long, wide, turn, rises, bends, fold = 0.25, color, tip, segs = 14, shape }) {
    const first = M.P.length / 3, c = Math.cos(turn), s = Math.sin(turn); let x = 0, y = 0;
    for (let j = 0; j <= segs; j++) {
        const u = j / segs, a = rises - bends * u, w = wide * shape(u); if (j) { x += Math.cos(a) * long / segs; y += Math.sin(a) * long / segs; }
        for (const e of [-1, 0, 1]) { const dip = fold * w * (1 - Math.abs(e)); M.P.push(root[0] + c * (x + dip * Math.sin(a)) - s * w * e, root[1] + y - dip * Math.cos(a), root[2] + s * (x + dip * Math.sin(a)) + c * w * e); M.U.push(e, u); M.C.push(...color.map((v, k) => mix(v, tip[k], u)), M.sway * (M.foot + u * (1 - M.foot))); }
    }
    for (let j = 0; j < segs; j++) for (const e of [0, 1]) { const a = first + 3 * j + e; M.I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
}
/** Something turned on a lathe: rows of [radius, y, colour]. */
function lathe(M, rows, m = 40, at = [0, 0, 0], lean = 0) { const first = M.P.length / 3; rows.forEach(([r, y, c], j) => { for (let i = 0; i <= m; i++) { const a = TAU * i / m; M.P.push(at[0] + r * Math.cos(a) + lean * y * y, at[1] + y, at[2] + r * Math.sin(a)); M.U.push(i / m, j / rows.length); M.C.push(...c, 0); } }); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < m; i++) { const a = first + j * (m + 1) + i; M.I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } }
const empty = (sway = 1, foot = 0) => ({ P: [], U: [], C: [], I: [], sway, foot }), finish = (M) => made(M.P, M.I, { uvs: new Float32Array(M.U), colors: new Float32Array(M.C) });
const GREEN = [0.045, 0.13, 0.012], LIGHT = [0.16, 0.27, 0.03];
/** A few blades from one root. */
function blades(seed) { const M = empty(), random = seeded(seed), n = 3; for (let k = 0; k < n; k++) strip(M, { root: [0.05 * (random() - 0.5), -0.05, 0.05 * (random() - 0.5)], long: mix(1.5, 3.4, random()), wide: mix(0.05, 0.09, random()), turn: TAU * (k + random()) / n, rises: mix(1.2, 1.5, random()), bends: mix(0.5, 2.1, random()), color: GREEN.map((v) => v * 0.7), tip: LIGHT, segs: 18, shape: (u) => Math.min(1, 0.55 + 2 * u) * (1 - u ** 2.6) }); return finish(M); }
/** Clover: three hearts, each with its pale mark, on a stalk. */
function clover(seed) {
    const M = empty(1, 0), random = seeded(seed), high = mix(0.7, 1.35, random()), rows = []; for (let j = 0; j <= 8; j++) rows.push([0.018, high * j / 8, [0.09, 0.13, 0.03]]); lathe(M, rows, 8);
    for (let k = 0; k < M.C.length; k += 4) M.C[k + 3] = M.P[3 * k / 4 + 1] / high;
    for (let k = 0; k < 3; k++) {
        const turn = TAU * k / 3 + 0.3 * random(), first = M.P.length / 3, n = 14, w = 7, size = mix(0.34, 0.42, random()), droop = mix(0.0, 0.45, random()), c = Math.cos(turn), s = Math.sin(turn);
        for (let j = 0; j <= n; j++) for (let i = 0; i <= w; i++) {
            const u = j / n, e = 2 * i / w - 1, half = 0.62 * Math.sin(Math.PI * Math.min(1, 0.04 + u * 0.82)) ** 0.8, notch = u > 0.75 ? (u - 0.75) / 0.25 : 0, along = u - 0.16 * notch * notch * (1 - Math.abs(e)) , x = size * along, z = size * half * e * (1 - 0.25 * notch), y = high + 0.1 * size + x * (0.28 - droop * u) + 0.3 * Math.abs(z);
            M.P.push(c * x - s * z, y, s * x + c * z); M.U.push(e, u); const d = u - 0.42 - 0.22 * Math.abs(e), mark = Math.exp(-((d / 0.06) ** 2)); M.C.push(...GREEN.map((v, a) => mix(mix(v, LIGHT[a], 0.35), [0.3, 0.4, 0.2][a], 0.65 * mark)), 1);
        }
        for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) { const a = first + j * (w + 1) + i; M.I.push(a, a + 1, a + w + 1, a + 1, a + w + 2, a + w + 1); }
    }
    return finish(M);
}
/** A fungus: a bulbed stalk with its torn ring, gills, a red cap. */
function fungus(seed) {
    const M = empty(0), random = seeded(seed), high = mix(0.9, 1.5, random()), cap = mix(0.42, 0.66, random()), WHITE = [0.6, 0.54, 0.42], rows = []; for (let j = 0; j <= 16; j++) { const u = j / 16; rows.push([0.085 * (1 + 0.9 * Math.exp(-((u / 0.14) ** 2)) - 0.2 * u), high * u, WHITE.map((v) => v * mix(0.55, 1, u))]); }
    const lean = mix(-0.12, 0.12, random()), top = [0, high, 0]; lathe(M, rows, 28, [0, -0.04, 0], lean); lathe(M, [[0.075, 0.7 * high, WHITE], [0.17, 0.64 * high, WHITE], [0.15, 0.6 * high, WHITE], [0.08, 0.66 * high, WHITE]], 36, [0, 0, 0], lean);
    const dome = []; for (let j = 0; j <= 8; j++) dome.push([mix(0.07, cap * 0.97, j / 8), 0.02 + 0.03 * Math.sin(Math.PI * j / 8), WHITE.map((v) => v * mix(0.5, 0.9, j / 8))]); for (let j = 0; j <= 18; j++) { const a = j / 18 * Math.PI / 2, c = mix(0.7, 1.1, j / 18); dome.push([cap * Math.cos(a) ** 0.85, 0.02 + cap * 0.62 * Math.sin(a), [0.5 * c, 0.035 * c, 0.012]]); }
    lathe(M, dome, 56, [lean * high * high, top[1] - 0.06, 0]); return finish(M);
}
/** Wooded hills all round, a long way off, bare rock at their tops: `from` and `to` how far (m), `tall`. */
export function hills(scene, read, about) {
    const node = scene.createMesh({ name: 'hills', data: range(about), roughness: 0.95, metallic: 0, castsShadow: false });
    node.setShader({ module: read('viewer/land.bk'), file: 'land.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { kind: 4, time: 0, burnt: 0, glow: 0 } }); return node;
}
/** How far a place is from the nearest of many: `of` [[x, z]...] -> (x, z) => m. It is asked a million times for one ground: those that lie together are passed over together, when all of them are further off than the nearest so far, and the one nearest to the last place asked of is tried first. */
function farFrom(of, wide = 3) {
    const cells = new Map(); for (const p of of) { const k = `${Math.floor(p[0] / wide)},${Math.floor(p[1] / wide)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
    const all = [...cells.values()], m = all.length, at = new Float64Array(2 * of.length), box = new Float64Array(4 * m), ends = new Int32Array(m + 1); let n = 0, last = 0;
    all.forEach((c, i) => { const xs = c.map((p) => p[0]), zs = c.map((p) => p[1]); box.set([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], 4 * i); for (const p of c) { at[2 * n] = p[0]; at[2 * n + 1] = p[1]; n++; } ends[i + 1] = n; });
    return (x, z) => {
        if (!n) return Infinity; let u = at[2 * last] - x, v = at[2 * last + 1] - z, d = u * u + v * v;
        for (let i = 0; i < m; i++) {
            const o = 4 * i; u = x < box[o] ? box[o] - x : x > box[o + 1] ? x - box[o + 1] : 0; v = z < box[o + 2] ? box[o + 2] - z : z > box[o + 3] ? z - box[o + 3] : 0; if (u * u + v * v >= d) continue;
            for (let k = ends[i]; k < ends[i + 1]; k++) { u = at[2 * k] - x; v = at[2 * k + 1] - z; const e = u * u + v * v; if (e < d) { d = e; last = k; } }
        }
        return Math.sqrt(d);
    };
}
// (`night`: { moon: the way its light goes, white: how bright white is there (nits), shine: how bright its fungus is }: stars over it.)
export function place(scene, read, kind, way, glow = 3000, night = null, open = undefined) {
    // (A fen: pools and sedge, its far side gone in the mist that lies on it.)
    if (kind === 'fen') { const f = fen(scene, read, way); return { ...f, air: { groundAlbedo: [0.035, 0.035, 0.02], mieScattering: [0.011, 0.0105, 0.0095], mieAbsorption: [0.0003, 0.0004, 0.0006], mieScaleHeight: 12, mieG: 0.72 }, haze: { mode: 'none' } }; }
    // (Tidal flats: haze over them, but none to speak of between one and what stands twenty steps off, or against the sun that would be gone in the glow.)
    if (kind === 'flats') { const f = flats(scene, read, way); return { ...f, air: { groundAlbedo: [0.11, 0.12, 0.13], mieScattering: [0.0022, 0.0024, 0.0027], mieAbsorption: [0.00006, 0.00008, 0.00012], mieScaleHeight: 45, mieG: 0.55 }, haze: { mode: 'none' } }; }
    if (kind === 'spires') return spires(scene, read, way);
    const K = KIND[kind], modules = { grain: read('lib/look/skins/common.bk') }, random = seeded(11), xs = way.map((p) => p[0]), zs = way.map((p) => p[1]), box = [Math.min(...xs) - 9, Math.max(...xs) + 9, Math.min(...zs) - 9, Math.max(...zs) + 9], nodes = [], winds = [];
    const thin = []; for (const p of way) if (!thin.some((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < 0.02)) thin.push(p);   // (one of those that lie together)
    const off = farFrom(thin);
    const high = (x, z, d = off(x, z)) => {
        const out = smooth(K.close, K.close + 4.5, d), far = smooth(K.hills[0], K.hills[1], d);
        return (kind === 'garden' && d < 24 ? 0.12 * mossy(x, z, d) * smooth(0.7, 2, d) : 0) + K.dips * out * (fine([x, 3, z], 0.42) + 0.45 * fine([x, 9, z], 1.1)) + (far ? K.hills[2] * far * (0.35 + 0.65 * Math.max(0, ridged(x, z, 0.8 / K.hills[1]))) : 0);
    };
    /** How far moss has grown over it here (0..1): in cushions, less where it is walked on. */
    const mossy = (x, z, d) => smooth(-0.1, 0.12, fine([x, 21, z], 0.9) + 0.5 * fine([x, 27, z], 2.6) - 0.22 * smooth(1.6, 0.2, d));
    const X = steps(box[0], box[1], 0.16, 900), Z = steps(box[2], box[3], 0.16, 900), w = X.length, h = Z.length, P = new Float32Array(3 * w * h), C = new Float32Array(4 * w * h), I = new Uint32Array(6 * (w - 1) * (h - 1)); let k = 0, n = 0;
    for (const z of Z) for (const x of X) { const d = off(x, z), y = high(x, z, d); P.set([x, y, z], 3 * k); C.set([smooth(2.2, 0.4, d), y, kind === 'garden' || kind === 'moor' ? (d < 24 ? mossy(x, z, d) : 1) : 0, 1], 4 * k); k++; }
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i; I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], n); n += 6; }
    // (What is far off casts no shadow: a low sun would put all of it in the shade of its hills.)
    const ground = (name, data) => { const q = scene.createMesh({ name, data, roughness: 0.95, metallic: 0, castsShadow: false }); q.setShader({ module: read('viewer/land.bk'), file: 'land.bk', modules, uniforms: { kind: K.n, time: 0, burnt: 0, glow } }); nodes.push(q); return q; };
    const land = ground(kind, new Mesh({ positions: P, normals: facing(P, I), indices: I, colors: C })); for (const [i, f] of (K.far ?? []).entries()) winds.push(ground(`far ${i}`, f.kind === 'range' ? range(f) : hill(f)));
    if (night) { const l = Math.hypot(...night.moon), q = scene.createMesh({ name: 'night', mesh: 'sphere', radius: 9000, castsShadow: false, twoSided: true, roughness: 1 }); q.setShader({ module: read('viewer/night.bk'), file: 'night.bk', modules, uniforms: { moon: [...night.moon.map((v) => -v / l), 0.99985], bright: night.white, time: 0 } }); nodes.push(q); winds.push(q); }
    if (K.water) { const W = K.water, q = scene.createMesh({ name: 'sea top', mesh: 'sphere', radius: 300, castsShadow: false, twoSided: true, roughness: 1 }), l = Math.hypot(0.4, 0.85, 0.42); q.setShader({ module: read('viewer/seatop.bk'), file: 'seatop.bk', modules, uniforms: { low: [...W.low, 1], high: [...W.high, 1], sun: [0.4 / l, 0.85 / l, 0.42 / l, 0], time: 0 } }); nodes.push(q); winds.push(q); scene.setAmbient(W.dim); }
    const many = (name, mesh, rows, module, uniforms, also = {}) => { if (!rows.length) return; const node = scene.createInstancedMesh({ name, mesh, capacity: rows.length, instances: new Float32Array(rows.flat()), roughness: 0.8, ...also }); node.setShader({ module: read(`viewer/${module}.bk`), file: `${module}.bk`, modules, uniforms }); nodes.push(node); if ('time' in uniforms) winds.push(node); };
    /** Places for things: `count` tries, nowhere nearer its way than `from`. */
    const spots = (count, from, out, keep = () => true) => { const all = []; for (let i = 0; i < count; i++) { const p = way[Math.floor(random() * way.length)], a = TAU * random(), r = from + (out - from) * random() ** 1.5, x = p[0] + r * Math.cos(a), z = p[1] + r * Math.sin(a), d = off(x, z); if (d >= from && keep(x, z, d)) all.push([x, z, d]); } return all; };
    const S = K.stones, stones = spots(S.count, S.from, S.out), heaps = [[], [], []];
    for (const [i, [x, z, d]] of stones.entries()) { const s = S.big * (0.25 + 1.5 * random() ** 3) * mix(0.6, 1.9, smooth(S.from, S.out, d)), tall = S.tall * mix(0.6, 1.3, random()); heaps[i % 3].push(row([x, high(x, z, d) + 0.25 * s * tall, z], [s * mix(0.8, 1.3, random()), s * tall, s], TAU * random(), mix(-0.25, 0.25, random()))); for (let e = 0; e < 4; e++) { const a = TAU * random(), f = s * mix(1.1, 2.2, random()), t = s * mix(0.06, 0.24, random()), u = x + f * Math.cos(a), v = z + f * Math.sin(a); if (off(u, v) > 0.8 * S.from) heaps[(i + e) % 3].push(row([u, high(u, v) + 0.2 * t, v], [t, t * 0.8, t], TAU * random(), random())); } }
    heaps.forEach((rows, i) => many('stones', boulder(5 + 31 * i), rows, 'stone', { dark: S.dark, light: S.light, top: S.top, size: S.size }));
    if (K.straw) { const t = tufts(scene, read, modules, { count: K.straw, at(_, r) { const p = way[Math.floor(r() * way.length)], a = TAU * r(), f = 1 + 24 * r() ** 0.8, x = p[0] + f * Math.cos(a), z = p[1] + f * Math.sin(a), d = off(x, z), g = 0.5 + 0.5 * fine([x, 8, z], 0.5); return r() < smooth(0.5, 0.72, g) * smooth(0.9, 2.4, d) ? { p: [x, high(x, z, d), z], grown: mix(0.6, 1.9, g * r()) } : null; } }); t.setShaderUniform('dry', K.dry ?? 1); nodes.push(t); winds.push(t); }
    if (kind === 'wood') {
        // (In stands, with clearings between: thick away from its way, a few small ones beside it.)
        const grows = (x, z) => fine([x, 5, z], 0.13) + 0.4 * fine([x, 11, z], 0.4), firs = (list, sizes) => list.map(([x, z, d]) => { const s = mix(...sizes, random()) * mix(0.35, 1, smooth(1.1, 4.5, d)) * clear(x, z); return row([x, high(x, z, d) - 0.015, z], [s * mix(0.85, 1.2, random()), s, s], TAU * random(), mix(-0.03, 0.03, random())); }), leaf = { time: 0, leaf: 2, gloss: 0, spots: 0, shine: 0 }, mx = (box[0] + box[1]) / 2, mz = (box[2] + box[3]) / 2, clear = (x, z) => { if (open === undefined) return 1; const u = (x - mx) * Math.sin(open) + (z - mz) * Math.cos(open), v = Math.abs((x - mx) * Math.cos(open) - (z - mz) * Math.sin(open)); return u > 0.5 && u < 16 && v < 1.2 + 0.35 * u ? 0.28 : 1; };   // (low where it is looked at from)
        for (const i of [0, 1, 2]) many('firs', fir(3 + 17 * i), firs(spots(210, 1.25, 12, (x, z) => grows(x, z) > -0.12), [0.8, 1.75]), 'grown', leaf, { twoSided: true });
        for (const i of [0, 1, 2]) many('firs', distant(5 + 13 * i, { skirts: 17, points: 13 }), firs(spots(1900, 9, 60, (x, z) => grows(x, z) > -0.18), [1.0, 2.0]), 'grown', leaf, { twoSided: true });
        for (const i of [0, 1]) many('firs', distant(9 + 13 * i, { skirts: 7, points: 6 }), firs(spots(16000, 45, 240, (x, z) => grows(x, z) > -0.3), [1.5, 2.6]), 'grown', leaf, { twoSided: true, castsShadow: false });
        const t = tufts(scene, read, modules, { count: 30000, at(_, r) { const p = way[Math.floor(r() * way.length)], a = TAU * r(), f = 9 * r() ** 0.62, x = p[0] + f * Math.cos(a), z = p[1] + f * Math.sin(a), d = off(x, z); return r() < smooth(-0.1, 0.2, fine([x, 21, z], 0.9)) * smooth(10, 5, d) ? { p: [x, high(x, z, d) - 0.01, z], grown: mix(0.25, 0.6, r()) } : null; } }); t.setShaderUniform('dry', 2); nodes.push(t); winds.push(t);
    }
    // (Nothing stands between it and where it is looked at from.)
    if (kind === 'sea') reef(many, (n, from, out, keep) => spots(n, from, out, (x, z, d) => { const u = (x - (box[0] + box[1]) / 2) * Math.sin(open ?? 0) + (z - (box[2] + box[3]) / 2) * Math.cos(open ?? 0), v = Math.abs((x - (box[0] + box[1]) / 2) * Math.cos(open ?? 0) - (z - (box[2] + box[3]) / 2) * Math.sin(open ?? 0)); return (u < 0.8 || v > 1.8 + 0.55 * u) && keep(x, z, d); }), row, high, random,[(box[0] + box[1]) / 2, (box[2] + box[3]) / 2]);
    if (kind === 'garden') {
        // (Moss stood up in sprigs, thickest near its way, where it is seen close.)
        const t = tufts(scene, read, modules, { count: 42000, at(_, r) { const p = way[Math.floor(r() * way.length)], a = TAU * r(), f = 11 * r() ** 0.62, x = p[0] + f * Math.cos(a), z = p[1] + f * Math.sin(a), d = off(x, z), g = mossy(x, z, d); return r() < g * g * smooth(13, 6, d) ? { p: [x, high(x, z, d) - 0.015, z], grown: mix(0.55, 1.25, r() * g) * mix(0.45, 1.2, smooth(0.2, 2.5, d)) } : null; } }); t.setShaderUniform('dry', 2); nodes.push(t); winds.push(t);
        const on = (list, sizes) => list.map(([x, z, d]) => { const s = mix(...sizes, random() ** 1.6) * mix(0.42, 1.15, smooth(1.8, 9, d)); return row([x, high(x, z, d) - 0.02, z], [s, s, s], TAU * random()); });   // (low by its way, tall beyond)
        // (No tall blade between it and where it is first seen from: `open`.)
        // (One that goes a long way across is seen all along it.)
        const half = open === undefined ? 0 : Math.abs(Math.cos(open)) * (box[1] - box[0]) / 2, along = half > 3 ? half : 0;
        const sees = (x, z) => { if (open === undefined) return true; const p = x - (box[0] + box[1]) / 2, q = z - (box[2] + box[3]) / 2, u = p * Math.sin(open) + q * Math.cos(open), v = Math.abs(p * Math.cos(open) - q * Math.sin(open)); return u < 0.4 || v > 1.1 + 0.3 * u + along; };
        for (const i of [0, 1, 2]) many('blades', blades(3 + 17 * i), on(spots(330, 2.5, 34, (x, z) => fine([x, 5, z], 0.35) > -0.1 && sees(x, z)), [0.7, 1.25]), 'grown', { time: 0, leaf: 1, gloss: 0, spots: 0, shine: 0 }, { twoSided: true });
        for (const i of [0, 1]) many('clover', clover(9 + 23 * i), on(spots(130, 1.5, 11, (x, z) => fine([x, 15, z], 0.5) > 0.02).filter((q) => sees(q[0], q[1])), [0.55, 1.1]), 'grown', { time: 0, leaf: 1, gloss: 0, spots: 0, shine: 0 }, { twoSided: true });
        for (const i of [0, 1, 2]) many('fungus', fungus(2 + 41 * i), on(spots(5, 2.2, 13).flatMap((p) => [p, ...[0, 1, 2].slice(0, Math.floor(3.4 * random())).map(() => { const a = TAU * random(), r = 0.35 + 0.5 * random(), x = p[0] + r * Math.cos(a), z = p[1] + r * Math.sin(a); return [x, z, off(x, z)]; }).filter((q) => q[2] > 1.8)]).filter((q) => sees(q[0], q[1])), [0.35, 1.5]), 'grown', { time: 0, leaf: 0, gloss: 1, spots: 1, shine: night?.shine ?? 0 }, { twoSided: true });
    }
    return { land, air: K.water ? null : { groundAlbedo: K.albedo, ...K.air }, haze: K.water ? { mode: 'exponential', color: K.water.low, density: K.water.thick, heightFalloff: K.water.thins } : { mode: 'none' }, draw(t) { land.setShaderUniform('time', t); for (const q of winds) q.setShaderUniform('time', t); }, destroy() { for (const q of nodes) q.destroy(); } };
}
