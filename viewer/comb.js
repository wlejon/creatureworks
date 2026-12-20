// A comb of wax, its cells open, shut over, or with honey, bread or a grub in them (comb.bk), and the bees on it (../hive.js).
//   hive(scene, name, { read, body, draw }) -> { time, draw(t), zoom, middle, count, destroy() }      draw(body): pieces.js's
import { HIVES, BUSY, ROUND } from "../motion/hive.js";
import { strutting } from "../motion/strut.js";
import { noise } from "../bodies/noise.js";
export const CELL = 0.265;   // from a cell's middle to its side (m)
/** One cell, flat: rings about its middle out to its sides; comb.bk shapes it. */
function cell() {
    const RINGS = [0, 0.2, 0.4, 0.55, 0.68, 0.77, 0.82, 0.85, 0.875, 0.9, 0.925, 0.95, 0.975, 1], m = 42, P = [], N = [], I = [], w = m + 1;
    for (const r of RINGS) for (let i = 0; i <= m; i++) { const a = 2 * Math.PI * i / m, side = CELL / Math.cos(((a + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6); P.push(r * side * Math.cos(a), 0, r * side * Math.sin(a)); N.push(0, 1, 0); }
    for (let j = 0; j + 1 < RINGS.length; j++) for (let i = 0; i < m; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) });
}
export function comb(scene, read) {
    const rows = [], dx = 2 * CELL, dz = CELL * Math.sqrt(3), rand = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.547; return v - Math.floor(v); };
    for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) {
        const x = (i + (j & 1 ? 0.5 : 0)) * dx, z = j * dz, d = Math.hypot(x * 0.9, z) + 1.1 * noise(0.35 * x, 2, 0.35 * z) * 2, r = rand(i, j, 1);
        // (Grubs shut in, in the middle; round them bread; then honey. Here and there one not yet, or no more.)
        const kind = d < 5.6 ? (r < 0.07 ? 1 : r < 0.12 ? 0 : 2) : d < 7.4 ? (r < 0.55 ? 3 : r < 0.75 ? 1 : 0) : r < 0.5 ? 4 : r < 0.8 ? 5 : 0, s = 1.035; rows.push(s, 0, 0, x, 0, s, 0, 0, 0, 0, s, z, kind, rand(i, j, 2), rand(i, j, 3), rand(i, j, 4));
    }
    const node = scene.createInstancedMesh({ name: 'comb', mesh: cell(), capacity: rows.length / 16, instances: new Float32Array(rows), color: [1, 1, 1, 1], roughness: 0.5, twoSided: true });
    node.setShader({ module: read('viewer/comb.bk'), file: 'comb.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { apothem: CELL, time: 0 } });
    return { node, destroy() { node.destroy(); } };
}
export function hive(scene, name, { read, body, draw }) {
    const H = HIVES[name], wax = comb(scene, read), who = H.who.map((w) => ({ S: strutting(body(w.body), w.score), d: draw(body(w.body)) })), B = strutting(body('hearer'), BUSY), round = ROUND.map(([x, z, yaw, on]) => ({ x, z, c: Math.cos(yaw), s: Math.sin(yaw), on, d: draw(body('hearer')) }));
    const view = (t) => { let v = H.view[0].slice(1); for (const [a, ...k] of H.view.slice(1)) { if (t <= a) break; const u = Math.min(1, (t - a) / k[3]), w = u * u * (3 - 2 * u); v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
    const moved = (A, { x, z, c, s }) => { for (let o = 0; o < A.length; o += 16) for (let k = 0; k < 16; k += 4) { const a = A[o + k], b = A[o + k + 2]; A[o + k] = a * c + b * s + (k === 12 ? x : 0); A[o + k + 2] = -a * s + b * c + (k === 12 ? z : 0); } return A; };
    return { time: H.time, count: 14 * who[0].d.count, draw(t) { for (const { S, d } of who) d.pose(S.at(t)); for (const r of round) r.d.pose(moved(B.at((t + r.on) % BUSY.time), r)); }, zoom: (t) => view(t)[0], middle: (t) => { const [, x, z] = view(t); return [x, 0.3, z]; }, destroy() { wax.destroy(); for (const { d } of [...who, ...round]) d.destroy(); } };
}
