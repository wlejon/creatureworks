// The bloom: a plant that walks on its roots and has no face; from words alone (blooms.js). A bulb on six roots, a long stalk, two broad leaves it has for arms, and a flower as wide as they reach.
// As it is made its stalk stands straight, its flower looks up and its petals are half open; flora.js bends and shuts and turns them. In its own metres; a finger long in life.
import { drawn, measured } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
const K = 0.001, S = (y, z = 0) => [-z / K, -y / K], TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const ROOTS = 6, LINKS = 10, NECKS = 9, PETALS = 8, STAMENS = 7, BLADE = 6;
const FOOT = 0.47, TOP = 1.16, up = (k) => FOOT + (TOP - FOOT) * k / NECKS;
// A root as it is made: [how far out, how high, how thick (half)].
const LINE = drawn([[0.07, 0.235, 0.03], [0.13, 0.262, 0.03], [0.21, 0.262, 0.027], [0.3, 0.2, 0.023], [0.37, 0.105, 0.019], [0.44, 0.04, 0.0155], [0.54, 0.018, 0.012], [0.66, 0.012, 0.0085], [0.78, 0.008, 0.005]], 80);
const FAR = [0]; for (let i = 1; i < LINE.length; i++) FAR[i] = FAR[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]);
export const rootAt = (u) => { const d = Math.max(0, Math.min(1, u)) * FAR.at(-1); let i = 1; while (i < LINE.length - 1 && FAR[i] < d) i++; const t = (d - FAR[i - 1]) / (FAR[i] - FAR[i - 1]); return LINE[i].map((v, e) => mix(LINE[i - 1][e], v, t)); };
export const wayOf = (i) => (i + 0.5) * TAU / ROOTS;
const on = (i, [r, y]) => { const a = wayOf(i); return [r * Math.sin(a), y, r * Math.cos(a)]; };
/** Petal `i`: where it is round the flower's rim (0 at its top as the flower looks ahead), and its line `s` (0..1) from root to tip. */
export const petalWay = (i) => i * TAU / PETALS;
const RIM = 0.05, LONG = 0.33, CONE = 0.85;   // (how far out its petals are rooted, how long they are, how far from the way it looks they lean as made)
const petalAt = (i, s) => { const a = petalWay(i), r = RIM + LONG * s * Math.sin(CONE), y = TOP + 0.03 + LONG * s * Math.cos(CONE); return [r * Math.sin(a), y, -r * Math.cos(a)]; };
const LEAF = 0.62, leafAt = (s, u) => { const r = 0.012 + LEAF * u; return [s * r * 0.88, 0.545 + r * 0.475, 0.01]; };
const more = [];
for (let i = 0; i < ROOTS; i++) for (let k = 0; k < LINKS; k++) { const [x, y, z] = on(i, rootAt(k / LINKS)); more.push([`arm${i}.${k}`, S(y, z), x / K, k ? `arm${i}.${k - 1}` : 'pelvis']); }
for (let i = 0; i < PETALS; i++) for (let k = 0; k < 3; k++) { const [x, y, z] = petalAt(i, k / 3); more.push([`petal${i}.${k}`, S(y, z), x / K, k ? `petal${i}.${k - 1}` : 'head']); }
for (const s of [1, -1]) for (let k = 0; k < BLADE; k++) { const [x, y, z] = leafAt(s, k / BLADE); more.push([`leaf${s > 0 ? '+' : '-'}${k}`, S(y, z), x / K, k ? `leaf${s > 0 ? '+' : '-'}${k - 1}` : 'neck1']); }
for (let i = 0; i < STAMENS; i++) { const a = (i + 0.4) * TAU / STAMENS; more.push([`stamen${i}`, S(TOP + 0.02, -0.014 * Math.cos(a)), 0.014 * Math.sin(a) / K, 'head']); }
const m = measured({ K, x0: 0, ground: 0, trunk: [], wide: [], spine: { pelvis: S(0.24), loin: S(0.35), ...Object.fromEntries(Array.from({ length: NECKS }, (_, k) => [`neck${k}`, S(up(k))])), head: S(TOP) }, legs: {}, more });
export const BLOOM = m.frame;
const of = BLOOM.of, put = (bone, a, b, ra, rb, also) => m.add(bone, a, b, ra / K, rb / K, also);
// Its bulb, ringed, drawn in to its neck; its stalk, thicker at its foot; the cup its petals stand in.
const BODY = drawn([[0.165, 0.05], [0.19, 0.095], [0.24, 0.128], [0.295, 0.132], [0.35, 0.108], [0.4, 0.07], [0.44, 0.045], [0.5, 0.034], [0.6, 0.029], [0.75, 0.0255], [0.9, 0.0235], [1.02, 0.0225], [1.1, 0.0235]], 60);
for (let i = 0; i + 1 < BODY.length; i++) { const [a, b] = [BODY[i], BODY[i + 1]], y = (a[0] + b[0]) / 2, k = Math.floor((y - FOOT) / (TOP - FOOT) * NECKS); put(y < 0.33 ? 'pelvis' : y < FOOT ? 'loin' : `neck${Math.max(0, k)}`, [0, a[0], 0], [0, b[0], 0], a[1], b[1], { melt: 0.02, run: 1 }); }
const CUP = drawn([[1.1, 0.0235], [1.13, 0.034], [1.16, 0.05], [1.185, 0.056]], 8); for (let i = 0; i + 1 < CUP.length; i++) put('head', [0, CUP[i][0], 0], [0, CUP[i + 1][0], 0], CUP[i][1], CUP[i + 1][1], { melt: 0.012, run: 1 });
for (let i = 0; i < ROOTS; i++) {
    const N = 40; for (let k = 0; k < N; k++) { const a = rootAt(k / N), b = rootAt((k + 1) / N), knot = (u) => 1 + 0.13 * Math.sin(23 * u + 2 * i) * Math.sin(9 * u + i); put(`arm${i}.${Math.min(LINKS - 1, Math.floor((k + 0.5) / N * LINKS))}`, on(i, a), on(i, b), a[2] * knot(k / N), b[2] * knot((k + 1) / N), { melt: 0.016, run: 10 + i }); }
}
export const bloomParts = () => m.parts;

// What is thin of it is no flesh: sheets of skin, each place held by two bones of its line.
const held = [], sub = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A thin thing, both its faces: at(s, u) (s 0..1 along it, u -1..1 across), holds(s) -> [bone, bone, how much the second], color(s, u, face). */
function blade({ vertex, sheet }, { at, holds, color, rows = 18, cols = 10, thick = 0.0016 }) {
    const e = 0.004; for (const face of [1, -1]) sheet(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => {
        const s = j / rows, u = 2 * i / cols - 1, p = at(s, u), a = sub(at(Math.min(1, s + e), u), at(Math.max(0, s - e), u)), b = sub(at(s, Math.min(1, u + e)), at(s, Math.max(-1, u - e))), n = unit(cross(b, a)).map((v) => v * face);
        const k = vertex(p.map((v, c) => v + n[c] * thick), n, color(s, u, face), 0, holds(s)[0]); held.push([k, holds(s)]); return k;
    })), face < 0);
}
/** Which two of `n` bones in line hold a place `s` along it. */
const line = (name, n, s, from = null) => { const f = s * n - 0.5, k = Math.floor(f), t = ease(0, 1, f - k); return k < 0 ? [from === null ? of[name(0)] : of[from], of[name(0)], from === null ? 1 : 0.5 + 0.5 * ease(-0.5, 0, f)] : k >= n - 1 ? [of[name(n - 1)], of[name(n - 1)], 1] : [of[name(k)], of[name(k + 1)], t]; };
const VELVET = [0.46, 0.012, 0.11], DEEP = [0.17, 0.004, 0.045], GOLD = [0.75, 0.36, 0.1], PALE = [0.62, 0.56, 0.36], GREEN = [0.1, 0.2, 0.035], DARK = [0.035, 0.085, 0.014], over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
export const bloomOpts = {
    melt: 0.012, share: 0.05,
    more: (t) => {
        held.length = 0;
        for (let i = 0; i < PETALS; i++) {
            const a = petalWay(i), side = [Math.cos(a), 0, Math.sin(a)], out = [Math.sin(a) * Math.sin(CONE), Math.cos(CONE), -Math.cos(a) * Math.sin(CONE)], back = cross(side, out), half = i % 2 ? 0.083 : 0.092, long = i % 2 ? 0.93 : 1;
            const wide = (s) => half * Math.max(0.015, Math.min(1, 0.52 + 1.7 * s) * Math.max(0, 1 - s ** 2.6) ** 0.8 * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, s * 1.25))));
            blade(t, {
                rows: 22, cols: 12, holds: (s) => line((k) => `petal${i}.${k}`, 3, s * long), color: (s, u, face) => (face > 0 ? over(over(VELVET, DEEP, 0.5 * (1 - s)), GOLD, ease(0.34, 0.06, s)) : over(over(PALE, VELVET, 0.75 * ease(0.2, 1, s) + 0.3 * Math.abs(u)), GREEN, ease(0.3, 0, s))),
                // (A trough down its middle, its edges a little wavy, its tip drawn to a point and turned back.)
                at: (s, u) => { const w = wide(s), p = petalAt(i, s * long), cup = 0.28 * w * u * u + 0.02 * Math.sin(Math.PI * s) * -1 + 0.006 * Math.sin(17 * s + 3 * u + i) * u * u * ease(0.1, 0.4, s) - 0.03 * s ** 4; return p.map((v, c) => v + side[c] * w * u + back[c] * cup + (c === 1 ? (i % 2 ? -0.006 : 0.004) : 0)); },
            });
            // (The frill inside: two small pale ones to each, that fold as it does.)
            for (const e of [-0.5, 0.5]) {
                const b = a + e * TAU / PETALS, q = [Math.cos(b), 0, Math.sin(b)], o = [Math.sin(b) * 0.39, 0.92, -Math.cos(b) * 0.39], bk = cross(q, o), R = 0.034;
                blade(t, { rows: 8, cols: 6, thick: 0.001, holds: (s) => [of.head, of[`petal${i}.0`], 0.75 * ease(0, 0.5, s)], color: (s, u, face) => over([0.8, 0.62, 0.42], [0.3, 0.012, 0.05], ease(0.75, 0.2, s)), at: (s, u) => { const w = 0.0165 * (0.75 + 0.5 * s) * (1 - 0.35 * s ** 6), l = 0.07 * s * (1 - 0.13 * u * u); return [R * Math.sin(b), TOP + 0.034, -R * Math.cos(b)].map((v, c) => v + o[c] * l + q[c] * w * u + bk[c] * (0.006 * Math.cos(9 * u + i) * s - 0.012 * s * s)); } });
            }
        }
        for (const s of [1, -1]) {
            const side = [0, 0, -s], out = [s * 0.88, 0.475, 0], name = (k) => `leaf${s > 0 ? '+' : '-'}${k}`, back = cross(side, out);
            blade(t, {
                rows: 34, cols: 12, thick: 0.0022, holds: (v) => line(name, BLADE, v), color: (v, u, face) => over(face < 0 ? GREEN : [0.15, 0.24, 0.07], DARK, 0.5 * Math.abs(u) + (face < 0 ? 0.2 : 0)),
                at: (v, u) => { const w = 0.1 * Math.max(0.02, Math.min(1, 0.14 + 2.3 * v * v + 0.8 * v) * Math.max(0, 1 - v ** 2.4) ** 0.85), p = leafAt(s, v); return p.map((q, c) => q + side[c] * w * u * 0.96 + back[c] * -1 * (0.33 * w * Math.abs(u) ** 1.4 + 0.007 * Math.sin(15 * v + 2 * u) * u * u * ease(0.1, 0.4, v))); },
            });
        }
        // Its stamens, each with its tip of gold; the pale ring they stand in.
        for (let i = 0; i < STAMENS; i++) {
            const a = (i + 0.4) * TAU / STAMENS, d = [Math.sin(a), 0, -Math.cos(a)], at = (r, y) => [d[0] * r, TOP + y, d[2] * r], P = drawn([at(0.013, 0.015), at(0.017, 0.06), at(0.026, 0.11), at(0.041, 0.15)], 12), U = 12, V = 7, thick = (u) => (u < 0.86 ? 0.0028 : 0.0028 + 0.0058 * Math.sin(Math.PI * Math.min(1, (u - 0.86) / 0.14)));
            t.sheet(P.map((p, j) => { const way = unit(sub(P[Math.min(U, j + 1)], P[Math.max(0, j - 1)])), n = unit(cross(way, [0.3, 0.1, 1])), w = cross(n, way); return Array.from({ length: V + 1 }, (_, e) => { const v = e / V * TAU, o = n.map((q, c) => q * Math.cos(v) + w[c] * Math.sin(v)); return t.vertex(p.map((q, c) => q + o[c] * thick(j / U)), o, j / U > 0.83 ? [0.95, 0.42, 0.04] : over([0.5, 0.03, 0.07], [0.8, 0.3, 0.16], j / U), 0, of[`stamen${i}`]); }); }), true);
        }
    },
};
/** Its thin parts held by two bones at each place, not one. */
export function bloomHold(body) {
    const W = Float32Array.from(body.skin.boneWeights), B = Uint32Array.from(body.skin.boneIndices); for (const [i, [a, b, t]] of held) { W.set([1 - t, t, 0, 0], 4 * i); B.set([a, b, 0, 0], 4 * i); }
    return { ...body, skin: new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: body.skin.inverseBindMatrices, boneCount: body.skin.boneCount }) };
}
export const make = (cell= 0.0125, real = false) => bloomHold({ frame: BLOOM, ...skinned(BLOOM, bloomParts(), { ...bloomOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.7, 0] });
