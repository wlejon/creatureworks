// A fir, one unit high: a trunk, whorls of boughs that droop and turn up at their ends, each bough a comb of twigs that hang from it; or, for far off, skirts with torn hems.
//   fir(seed, { whorls, boughs, twigs, bare }) -> Mesh       (colour: its own, and how far the wind moves it; uv: out from the middle of a bough, along it)
//   distant(seed, { skirts, points }) -> Mesh
import { facing } from "../bodies/skin.js";
const mix = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI, seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const DARK = [0.009, 0.024, 0.011], GREEN = [0.024, 0.058, 0.02], NEW = [0.06, 0.1, 0.03], BARK = [0.028, 0.019, 0.013], reach = (v) => 0.2 * (1 - v) ** 0.85 + 0.012;
const starts = (seed, round) => {
    const random = seeded(seed), M = { P: [], U: [], C: [], I: [] }, lean = mix(-0.03, 0.03, random()), middle = (y) => [lean * y * y, y, 0.6 * lean * y], put = (p, u, c, sway) => { M.P.push(...p); M.U.push(...u); M.C.push(...c, sway); return M.P.length / 3 - 1; };
    for (let j = 0; j <= 5; j++) for (let i = 0; i <= round; i++) { const u = j / 5, a = TAU * i / round, r = 0.016 * (1 - 0.94 * u) * (1 + 0.5 * Math.exp(-u * 30)), m = middle(u); put([m[0] + r * Math.cos(a), m[1] - 0.03, m[2] + r * Math.sin(a)], [1, u], BARK, 0.4 * u * u); if (j && i) { const k = M.P.length / 3 - 1, w = round + 1; M.I.push(k - w - 1, k - 1, k - w, k - w, k - 1, k); } }
    return { random, M, middle, put };
}, ends = ({ P, U, C, I }) => { const p = new Float32Array(P), i = new Uint32Array(I); return new Mesh({ positions: p, normals: facing(p, i), indices: i, uvs: new Float32Array(U), colors: new Float32Array(C) }); };
export function fir(seed, { whorls = 30, boughs = 10, twigs = 7, bare = 0.06 } = {}) {
    const { random, M, middle, put } = starts(seed, 7), { I } = M;
    for (let w = 0; w < whorls; w++) {
        const v = (w + 0.5 * random()) / whorls, y = mix(bare, 0.985, v ** 0.94), m = middle(y), n = Math.max(4, Math.round(boughs * mix(1, 0.5, v))), turn = TAU * random();
        for (let b = 0; b < n; b++) {
            const a = turn + TAU * (b + 0.6 * random()) / n, long = reach(v) * mix(0.7, 1.15, random()) * (v < 0.08 ? 0.75 : 1), c = Math.cos(a), s = Math.sin(a), droop = mix(0.75, -0.2, v) + 0.3 * (random() - 0.5), shade = mix(0.7, 1.2, random()); let x = 0.004, h = 0; const line = [];
            for (let k = 0; k <= twigs; k++) { const u = k / twigs; line.push([m[0] + c * x, m[1] + h, m[2] + s * x]); const g = -droop * (1 - 1.25 * u * u); x += Math.cos(g) * long / twigs; h += Math.sin(g) * long / twigs; }
            for (let k = 0; k < twigs; k++) {
                const u = k / twigs, A = line[k], B = line[k + 1], wide = (0.016 + long * 0.42 * (1 - 0.8 * u)) * mix(0.8, 1.2, random()), color = DARK.map((q, e) => shade * mix(q, GREEN[e], 0.2 + 0.8 * u)), tip = GREEN.map((q, e) => shade * mix(q, NEW[e], 0.15 + 0.7 * u * random())), sway = 0.5 * (y + long * u * 1.5);
                const i0 = put(A, [0.25, u], color, sway), i1 = put(B, [0.25, u + 1 / twigs], color, sway);
                // (A twig out to each side, hanging; and what hangs straight under the bough, so that it has some thickness from the side.)
                for (const e of [1, -1]) { const t = put([B[0] + c * wide * 0.5 - s * wide * 0.85 * e, B[1] - 0.45 * wide, B[2] + s * wide * 0.5 + c * wide * 0.85 * e], [0.5 * e, u + 0.1], tip, sway); if (e > 0) I.push(i0, t, i1); else I.push(i0, i1, t); }
                const t = put([B[0] - c * wide * 0.1, B[1] - 0.6 * wide - 0.006, B[2] - s * wide * 0.1], [0.5, u], color, sway); I.push(i0, i1, t);
            }
        }
    }
    return ends(M);
}
export function distant(seed, { skirts = 9, points = 9 } = {}) {
    const { random, M, middle, put } = starts(seed, 3), { I } = M;
    for (let w = 0; w < skirts; w++) {
        const v = w / skirts, y = mix(0.1, 0.9, v), top = middle(Math.min(1, y + 1.35 / skirts)), r = reach(v) * 1.05, shade = mix(0.7, 1.15, random()), turn = TAU * random(), hub = put(top, [0.25, 0], DARK.map((q) => q * shade), 0.4 * y), rim = [];
        for (let i = 0; i < 2 * points; i++) { const a = turn + Math.PI * i / points, out = r * (i % 2 ? 0.5 : mix(0.8, 1.15, random())), m = middle(y); rim.push(put([m[0] + out * Math.cos(a), y - (i % 2 ? -0.015 : 0.035 * (1 - v) + 0.01 * random()), m[2] + out * Math.sin(a)], [0.5, 1], (i % 2 ? DARK : GREEN).map((q) => q * shade * 1.15), 0.5 * y)); }
        for (let i = 0; i < rim.length; i++) I.push(hub, rim[(i + 1) % rim.length], rim[i]);
    }
    return ends(M);
}
