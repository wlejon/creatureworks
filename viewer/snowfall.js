// Snow coming down about a place, what is thrown off one that shakes itself, a few great flakes of their own, and the rock it sits on.
//   snowfall(scene, read, { top (m: the rock's), thrown, puffs, falls(t), flakes(t) }) -> { draw(t), destroy() }
import { dusty } from "./breaks.js"; import { facing } from "../bodies/skin.js"; import { fine } from "../bodies/plume.js";
const TAU = 2 * Math.PI, seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const made = (P, I) => { const p = new Float32Array(P), i = new Uint32Array(I); return new Mesh({ positions: p, normals: facing(p, i), indices: i }); };
/** A crystal of six arms, each with its own small arms, one across. */
function crystal() {
    const P = [], I = [], bar = (x0, z0, x1, z1, w0, w1) => { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, b = P.length / 3; P.push(x0 + nx * w0, 0, z0 + nz * w0, x0 - nx * w0, 0, z0 - nz * w0, x1 + nx * w1, 0, z1 + nz * w1, x1 - nx * w1, 0, z1 - nz * w1, (x0 + x1) / 2, 0.035, (z0 + z1) / 2); I.push(b, b + 2, b + 4, b + 2, b + 3, b + 4, b + 3, b + 1, b + 4, b + 1, b, b + 4); };
    for (let k = 0; k < 6; k++) { const a = TAU * k / 6, c = Math.cos(a), s = Math.sin(a); bar(0, 0, c, s, 0.06, 0.035); for (const [at, long] of [[0.36, 0.3], [0.58, 0.34], [0.8, 0.2]]) for (const e of [1, -1]) { const b = a + e * TAU / 6; bar(c * at, s * at, c * at + long * Math.cos(b), s * at + long * Math.sin(b), 0.035, 0.018); } const b = a + TAU / 6; bar(0.22 * c, 0.22 * s, 0.22 * Math.cos(b), 0.22 * Math.sin(b), 0.05, 0.05); }
    return made(P, I);
}
/** A rock to sit on: broad at its foot, broken off level at its top. */
function rock(top) {
    const n = 90, m = 120, P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = j / n, a = TAU * i / m, c = Math.cos(a), s = Math.sin(a), side = Math.min(1, u / 0.8), y = u < 0.8 ? -0.15 + (top + 0.15) * side : top, cap = u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2, cut = fine([1.6 * c, 1.1 * y, 1.6 * s], 1), small = fine([5 * c, 4 * y, 5 * s], 2), r = cap * (0.17 + 0.52 * (1 - side) ** 1.7 + 0.07 * Math.sin(5.3 * y + 2 * c)) * (1 + 0.5 * cut * (1 - 0.6 * side) + 0.12 * small); P.push(r * c * 1.15 - 0.0, y - (u < 0.8 ? 0.03 * ease((side - 0.93) / 0.07) : 0.03 * cap ** 3) + 0.012 * small * cap * (u >= 0.8 ? 1 : 0), r * s - 0.03); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, a + m, b, b, a + m, b + m); } return made(P, I);
}
const ball = () => { const P = [], I = [], n = 6, m = 8; for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = Math.PI * j / n, a = TAU * i / m; const d = [Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)], r = 1 + 0.4 * fine(d.map((v) => 1.7 * v + 4), 1); P.push(...d.map((v) => r * v)); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); } return made(P, I); };
export function snowfall(scene, read, { top, thrown, puffs, falls, flakes }) {
    const random = seeded(91), N = 2600, own = Array.from({ length: N }, () => [7 * random(), 4 * random(), 7 * random(), 0.55 + 0.45 * random(), TAU * random(), 0.002 + 0.0036 * random() ** 2.5]), white = { color: [0.86, 0.9, 0.96], roughness: 0.6, castsShadow: false, restless: true, cullMargin: 8 };
    const M = N + thrown.length, rows = new Float32Array(16 * M).fill(1), all = scene.createInstancedMesh({ name: 'snow', mesh: ball(), capacity: M, instances: rows, ...white }), few = new Float32Array(16 * 4).fill(1), great = scene.createInstancedMesh({ name: 'flake', mesh: crystal(), capacity: 4, instances: few, ...white, twoSided: true, castsShadow: true }), dust = dusty(scene, read, puffs, [0.85, 0.9, 0.97], 16);
    const stone = scene.createMesh({ name: 'rock', data: rock(top), roughness: 0.9, metallic: 0 }); stone.setShader({ module: read('viewer/stone.bk'), file: 'stone.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { dark: [0.02, 0.021, 0.024, 1], light: [0.13, 0.13, 0.13, 1], top: [0.8, 0.84, 0.9, 1], size: 0.5 } });
    const wrap = (v, n) => v - n * Math.floor(v / n), put = (i, x, y, z, r) => { const o = 16 * i; rows.fill(0, o, o + 12); rows[o] = r; rows[o + 5] = r; rows[o + 10] = r; rows[o + 3] = x; rows[o + 7] = y; rows[o + 11] = z; };
    return {
        draw(t) {
            const k = falls(t) * N; own.forEach(([x, y, z, v, a, r], i) => put(i, wrap(x + 0.22 * Math.sin(0.9 * t + a) + 0.22 * t, 7) - 3.5, wrap(y - v * t, 4), wrap(z + 0.2 * Math.cos(0.7 * t + 2 * a), 7) - 4.2, i < k ? r : 0));
            thrown.forEach((q, i) => { const u = t - q.t, far = (1 - Math.exp(-1.9 * u)) / 1.9, y = q.at[1] + q.v[1] * far - 2.1 * u * u; put(N + i, q.at[0] + q.v[0] * far, y, q.at[2] + q.v[2] * far, u > 0 && y > 0.01 ? q.r : 0); });
            all.setInstances(rows); const F = flakes(t); for (let i = 0; i < 4; i++) { const f = F[i], o = 16 * i; few.fill(0, o, o + 12); if (f) { const m = f.M.map((v) => v * f.r); few.set([m[0], m[1], m[2], f.at[0], m[3], m[4], m[5], f.at[1], m[6], m[7], m[8], f.at[2]], o); } } great.setInstances(few); dust.draw(t);
        },
        destroy() { all.destroy(); great.destroy(); dust.destroy(); stone.destroy(); },
    };
}
