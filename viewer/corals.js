// What stands and swims on the floor of a sea (places.js's `sea`): coral that branches, coral in a ball, sponges, fans, weed, a school of small fish, and what hangs in the water.
import { fine } from "../bodies/plume.js";
import { facing } from "../bodies/skin.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, over = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const empty = () => ({ P: [], U: [], C: [], I: [] }), finish = (M) => { const p = new Float32Array(M.P), i = new Uint32Array(M.I); return new Mesh({ positions: p, normals: facing(p, i), indices: i, uvs: new Float32Array(M.U), colors: new Float32Array(M.C) }); };
/** A tube along `line` ([x, y, z, r]...), closed by a round end; color(u), sway(y). */
function tube(M, line, color, sway = () => 0, m = 12, rough = 0.12) {
    let e = null; const first = M.P.length / 3, n = line.length; for (let j = 0; j < n; j++) {
        const p = line[j], d = unit(sub(line[Math.min(n - 1, j + 1)].slice(0, 3), line[Math.max(0, j - 1)].slice(0, 3))); e = e ? unit(sub(e, d.map((v) => v * (e[0] * d[0] + e[1] * d[1] + e[2] * d[2])))) : unit(cross(d, [0.31, 0.2, 1])); const f = cross(d, e);
        for (let i = 0; i < m; i++) { const a = TAU * i / m, c = Math.cos(a), s = Math.sin(a), r = p[3] * (1 + rough * fine([p[0] * 14 + 3 * c, p[1] * 14 + 3 * s, p[2] * 14], 1)); M.P.push(...[0, 1, 2].map((k) => p[k] + r * (c * e[k] + s * f[k]))); M.U.push(i / m, j / n); M.C.push(...color(j / (n - 1)), sway(p[1])); }
    }
    for (let j = 0; j + 1 < n; j++) for (let i = 0; i < m; i++) { const a = first + j * m + i, b = first + j * m + (i + 1) % m; M.I.push(a, b, a + m, b, b + m, a + m); }
}
/** Coral that branches and branches, every way that is up, its points pale. */
export function branching(seed, color, { spread = 0.62, thick = 0.034, deep = 4 } = {}) {
    const M = empty(), random = seeded(seed), grow = (at, d, r, long, left) => {
        const line = [], n = 7; let p = at.slice(), w = d; for (let j = 0; j <= n; j++) { line.push([...p, r * mix(1, left ? 0.8 : 0.55, j / n)]); w = unit([w[0] + 0.16 * (random() - 0.5), w[1] + 0.05, w[2] + 0.16 * (random() - 0.5)]); p = p.map((v, k) => v + w[k] * long / n); }
        if (!left) { const e = line.at(-1); line.push([...e.slice(0, 3).map((v, k) => v + w[k] * 0.6 * r), 0.36 * r], [...e.slice(0, 3).map((v, k) => v + w[k] * 0.8 * r), 0.02 * r]); }
        const t = 1 - left / deep; tube(M, line, (u) => over(color, [0.82, 0.7, 0.6], Math.max(0, (t + u / deep) * 1.6 - 1) * 0.9)); if (!left) return;
        for (let k = 0, kids = random() < 0.35 ? 3 : 2, turn = TAU * random(); k < kids; k++) { const a = turn + TAU * k / kids, side = unit(cross(w, [Math.cos(a), 0.2, Math.sin(a)])); grow(line.at(-1).slice(0, 3), unit(w.map((v, i) => v + spread * mix(0.7, 1.3, random()) * side[i])), r * 0.8, long * mix(0.7, 0.95, random()), left - 1); }
    };
    for (let k = 0; k < 3; k++) { const a = TAU * (k + random()) / 3; grow([0.04 * Math.cos(a), -0.05, 0.04 * Math.sin(a)], unit([0.6 * Math.cos(a), 1, 0.6 * Math.sin(a)]), thick, mix(0.15, 0.2, random()), deep); } return finish(M);
}
/** Coral in a ball, its furrows wandering (they are the shader's). */
export function ball(seed, color) {
    const M = empty(), n = 30, m = 48; for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = 0.62 * Math.PI * j / n, a = TAU * i / m, d = [Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)], r = 1 + 0.14 * fine(d.map((v) => 1.6 * v + seed), 1) + 0.05 * fine(d.map((v) => 5 * v + seed), 1); M.P.push(...d.map((v) => v * r)); M.U.push(i / m, j / n); M.C.push(...color.map((v) => v * mix(1.1, 0.6, j / n)), 0); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; M.I.push(a, b, a + m, b, b + m, a + m); } return finish(M);
}
/** Sponges: tubes open at the top, some together. */
export function sponge(seed, color) {
    const M = empty(), random = seeded(seed); for (let k = 0, many = 3 + Math.floor(3 * random()); k < many; k++) {
        const a = TAU * k / many + random(), lean = mix(0.1, 0.4, random()), high = mix(0.35, 0.85, random()), r = mix(0.055, 0.085, random()), line = []; const at = (u, w) => [(0.08 + lean * high * u * u) * Math.cos(a), -0.04 + high * u, (0.08 + lean * high * u * u) * Math.sin(a), w];
        for (let j = 0; j <= 14; j++) { const u = j / 14; line.push(at(u, r * (0.7 + 0.5 * u + 0.08 * Math.sin(9 * u + k)))); } line.push(at(1.015, r * 1.12), at(1.01, r * 0.92), at(0.9, r * 0.8), at(0.7, r * 0.7), at(0.55, r * 0.05)); tube(M, line, (u) => color.map((v) => v * (u < 0.78 ? mix(0.6, 1.15, u / 0.78) : mix(1.1, 0.12, (u - 0.78) / 0.22))), () => 0, 22, 0.16);
    } return finish(M);
}
/** A fan: ribs in one plane, a net between (which is the shader's). */
export function fan(seed, color) {
    const M = empty(), random = seeded(seed), n = 22, m = 34; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const u = j / n, a = (i / m - 0.5) * 2.1, edge = 0.75 * (1 + 0.16 * fine([3 * a + seed, 1, 2], 1) + 0.06 * fine([11 * a + seed, 1, 2], 1)), r = edge * (0.04 + 0.96 * u); M.P.push(r * Math.sin(a), r * Math.cos(a), 0.06 * fine([2 * a + seed, 2 * u, 5], 1) + 0.05 * Math.sin(3 * a)); M.U.push(a / 1.05, u); M.C.push(...color.map((v) => v * mix(0.7, 1.2, u)), 0.25 * u); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i; M.I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } random(); return finish(M);
}
/** Weed: long ribbons from one foot, their edges crimped. */
export function weed(seed) {
    const M = empty(), random = seeded(seed); for (let k = 0; k < 6; k++) {
        const a = TAU * random(), long = mix(0.9, 2.4, random()), wide = mix(0.03, 0.055, random()), first = M.P.length / 3, n = 40, c = Math.cos(a), s = Math.sin(a), foot = [0.1 * (random() - 0.5), 0.1 * (random() - 0.5)], lean = mix(0.05, 0.25, random());
        for (let j = 0; j <= n; j++) { const u = j / n, w = wide * Math.min(1, 0.25 + 3 * u) * (1 - u ** 4), t = 0.7 * Math.sin(2.5 * u + k); for (const e of [-1, 0, 1]) { const z = w * e, crimp = 0.35 * w * e * e * Math.sin(40 * u + 2 * e + k); M.P.push(foot[0] + c * (lean * long * u * u + crimp) - Math.sin(a + t) * z, -0.03 + long * u, foot[1] + s * (lean * long * u * u + crimp) + Math.cos(a + t) * z); M.U.push(e, u); M.C.push(...over([0.05, 0.06, 0.012], [0.17, 0.17, 0.03], u), u); } }
        for (let j = 0; j < n; j++) for (const e of [0, 1]) { const q = first + 3 * j + e; M.I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
    } return finish(M);
}
/** A small fish, 9 cm, its head to +z: deep and thin, its tail forked. (uv.y: from its nose, 0, to its tail, 1.) */
export function fish() {
    const M = empty(), n = 18, m = 12, long = 0.09; for (let j = 0; j <= n; j++) { const u = j / n, deep = 0.019 * Math.sin(Math.PI * Math.min(1, 0.06 + 0.9 * u) ** 0.75) ** 0.8 + 0.003, z = long * (0.5 - u); for (let i = 0; i < m; i++) { const a = TAU * i / m; M.P.push(0.42 * deep * Math.sin(a), deep * Math.cos(a), z); M.U.push(i / m, 0.8 * u); M.C.push(0.5, 0.5, 0.5, u); } }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; M.I.push(a, b, a + m, b, b + m, a + m); }
    const fin = (pts) => { const f = M.P.length / 3; for (const [y, z] of pts) { M.P.push(0, y, z); M.U.push(0.5, 0.95); M.C.push(0.5, 0.5, 0.5, Math.min(1.3, 0.5 - z / long)); } for (let k = 1; k + 1 < pts.length; k++) M.I.push(f, f + k, f + k + 1); };
    fin([[0, -0.042], [0.018, -0.068], [0.008, -0.058], [0, -0.055], [-0.008, -0.058], [-0.018, -0.068]]); fin([[0.016, 0.012], [0.027, -0.008], [0.015, -0.026]]); fin([[-0.016, 0.0], [-0.026, -0.014], [-0.013, -0.028]]); return finish(M);
}
export function mote() { const M = empty(); for (const p of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { M.P.push(...p.map((v) => 0.0022 * v)); M.U.push(0, 0); M.C.push(0.8, 0.8, 0.75, 0); } for (const s of [0, 1]) for (const [a, b] of [[4, 0], [1, 4], [5, 1], [0, 5]]) M.I.push(...(s ? [a, 3, b] : [a, b, 2])); return finish(M); }
/** All of it: stand(many, spots, row, high, middle) puts it out. */
export function reef(many, spots, row, high, random, [mx, mz]) {
    const on = (list, sizes, sink = 0.02, lean = 0.12) => list.map(([x, z, d]) => { const s = mix(...sizes, random()) * mix(0.6, 1.35, Math.min(1, d / 9)); return row([x, high(x, z, d) - sink * s, z], [s * mix(0.85, 1.2, random()), s, s], TAU * random(), mix(-lean, lean, random())); });
    const here = (k) => (x, z) => fine([x, 7 + 13 * k, z], 0.28) > 0.0, put = (name, mesh, rows, kind, also) => many(name, mesh, rows, 'corals', { kind, time: 0, mid: [mx, mz] }, also), two = { twoSided: true };
    const PINK = [0.5, 0.1, 0.11], GOLD = [0.44, 0.22, 0.035], MAUVE = [0.2, 0.09, 0.3], CREAM = [0.4, 0.3, 0.17];
    for (const [i, c] of [PINK, GOLD, MAUVE].entries()) put('branching', branching(3 + 7 * i, c, { spread: 0.5 + 0.14 * i, deep: 4 }), on(spots(60, 2.3, 17, here(i)), [0.55, 1.5]), 0);
    for (const [i, c] of [CREAM, [0.15, 0.22, 0.07]].entries()) put('ball', ball(2 + 5 * i, c), on(spots(26, 2.5, 18, here(i + 1)), [0.16, 0.62], 0.25), 1);
    for (const [i, c] of [[0.5, 0.19, 0.03], [0.24, 0.07, 0.3]].entries()) put('sponges', sponge(4 + 9 * i, c), on(spots(18, 2.5, 15, here(i + 2)), [0.6, 1.3]), 2);
    for (const [i, c] of [[0.42, 0.04, 0.09], [0.36, 0.14, 0.34]].entries()) put('fans', fan(6 + 5 * i, c), on(spots(20, 2.7, 15, here(i)), [0.6, 1.5]), 3, two);
    for (const i of [0, 1]) put('weed', weed(8 + 3 * i), on(spots(70, 2.6, 24, here(i + 4)), [0.7, 1.7]), 4, two);
    const about = (n, r, lo, hi) => Array.from({ length: n }, () => row([mx + r * (2 * random() - 1), mix(lo, hi, random()), mz + r * (2 * random() - 1)], [1, 1, 1], 0));
    put('fish', fish(), about(90, 0.01, 0, 0.01), 5, two); put('motes', mote(), about(1400, 7, 0.1, 4), 6, { castsShadow: false });
}
