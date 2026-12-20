// The one of stones (cairn.js), as workcairn.js kept it: each stone where it is now (pebbled.bk), the dust they throw up as they fall.
//   stones(scene, home, name, { read, dust }) -> { time, count, draw(t), middle(t), destroy() }
import { facing } from "../bodies/skin.js"; import { STONES, shaped } from "../motion/cairn.js"; import { dusty } from "./breaks.js";
const fs = require('fs'), TAU = 2 * Math.PI; let meshes = null;
function made(s) {
    const f = shaped(s), big = Math.max(...s.half), n = big > 0.12 ? 72 : 44, m = Math.round(n * 1.4), P = [], C = [], I = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const u = Math.PI * j / n, a = TAU * i / m, e = [Math.sin(u) * Math.sin(a), s.kind === 2 ? Math.sin(u) * Math.cos(a) : Math.cos(u), s.kind === 2 ? Math.cos(u) : Math.sin(u) * Math.cos(a)], p = f(e); P.push(...p); C.push(...p, s.kind); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; if (s.kind === 2) I.push(a, b, a + m, b, b + m, a + m); else I.push(a, a + m, b, b, a + m, b + m); }
    const positions = new Float32Array(P), indices = new Uint32Array(I); return { positions, normals: facing(positions, indices), indices, colors: new Float32Array(C) };
}
export function stones(scene, home, name, { read, dust = [0.2, 0.19, 0.17], small }) {
    const { time, rate, n, steps, hits } = JSON.parse(read(`viewer/gone/${name}.json`)), raw = fs.readFileSync(`${home}/viewer/gone/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), P = new Float32Array(all, 0, 7 * n * steps), W = new Float32Array(all, 28 * n * steps, n * steps); meshes ??= STONES.map(made);
    const nodes = STONES.map((s, i) => { const q = scene.createMesh({ name: s.name, data: new Mesh(meshes[i]), roughness: 0.85, metallic: 0 }); q.setShader({ module: read('viewer/pebbled.bk'), file: 'pebbled.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { kind: s.kind, seed: s.seed, mossy: ['head', 'chest', 'lshoulder', 'rshoulder', 'cap', 'belly'].includes(s.name) ? 1 : 0.35, held: 0, big: Math.max(...s.half) } }); return q; });
    // (`small`: [its size, x, z, its pace]: one made small, worked out in its own metres and its own time.)
    const [size, atx, atz, pace] = small ?? [1, 0, 0, 1], puffs = (small ? [] : hits).filter((h) => h.falls || (h.hard > 0.4 && Math.max(...STONES[h.who].half) > 0.14)).flatMap((h, k) => Array.from({ length: h.falls ? 2 : 1 }, (_, e) => { const a = 2.4 * k + 2.1 * e; return { t: h.t, at: h.at, go: [0.7 * h.hard * Math.cos(a), 0.3 * h.hard, 0.7 * h.hard * Math.sin(a)], size: (h.falls ? 0.3 : 0.16) + 0.2 * h.hard, lasts: 1.1 + 0.9 * h.hard }; })), cloud = dusty(scene, read, puffs, dust, 5);
    const frame = (t) => { const f = Math.max(0, Math.min(steps - 1.001, t * rate)), s = Math.floor(f); return [s, f - s]; };
    const middle = (t) => { let w = 0; const p = [0, 0, 0]; for (let i = -10; i <= 10; i++) { const k = Math.exp(-((i / 5) ** 2)), [s] = frame(t + 0.08 * i); for (const j of [0, 1, 2, 4]) { const o = 7 * (s * n + j); w += k; for (let e = 0; e < 3; e++) p[e] += k * P[o + e]; } } return p.map((v) => v / w); };
    for (const q of nodes) q.setScale(size, size, size);
    return { time: time / pace, count: meshes.reduce((s, m) => s + m.positions.length / 3, 0), middle, draw(t) {
        const [s, u] = frame(t * pace); cloud.draw(t); nodes.forEach((q, i) => { const a = 7 * (s * n + i), b = a + 7 * n, k = (e) => P[a + e] + (P[b + e] - P[a + e]) * u, same = [3, 4, 5, 6].reduce((v, e) => v + P[a + e] * P[b + e], 0) < 0 ? -1 : 1, r = [3, 4, 5, 6].map((e) => P[a + e] * (1 - u) + same * P[b + e] * u), l = Math.hypot(...r) || 1; q.setPosition(atx + size * k(0), size * k(1), atz + size * k(2)); q.setRotation(...r.map((v) => v / l)); q.setShaderUniform('held', W[s * n + i]); });
    }, destroy() { cloud.destroy(); for (const q of nodes) q.destroy(); } };
}
