// Young spiders, drawn all at once (../brood.js): each a head, a round pale tail, eight legs that walk, wave or curl in its shading (young.bk).
import { facing } from "../bodies/skin.js";
const TAU = 2 * Math.PI;
/** One, its length about 1: colour: kind (0 body, 1 eye, 2 leg), how far along, its leg's pair (0 foremost .. 3), its side. */
function shape() {
    const P = [], C = [], I = [], tube = (rows, cols, f, c, down) => { const o = P.length / 3; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { P.push(...f(j / rows, TAU * i / cols)); C.push(...c(j / rows)); } for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = o + j * (cols + 1) + i, b = a + cols + 1; if (down) I.push(a, b, a + 1, a + 1, b, b + 1); else I.push(a, a + 1, b, a + 1, b + 1, b); } };
    const egg = (at, r, kind) => tube(10, 14, (v, h) => { const a = Math.PI * v; return [at[0] + r[0] * Math.sin(a) * Math.sin(h), at[1] + r[1] * Math.cos(a), at[2] + r[2] * Math.sin(a) * Math.cos(h)]; }, (v) => [kind, v, at[2] > 0 ? 1 : 0, 1], true);
    egg([0, 0.1, 0.2], [0.17, 0.13, 0.22], 0); egg([0, 0.16, -0.22], [0.24, 0.21, 0.29], 0); for (const s of [1, -1]) { egg([0.055 * s, 0.17, 0.375], [0.048, 0.048, 0.04], 1); egg([0.1 * s, 0.205, 0.26], [0.03, 0.03, 0.03], 1); }
    // (A leg: out and up to its knee, and down; each bends in the shading about where it begins.)
    [[0.62, 1.0], [1.15, 0.85], [1.8, 0.8], [2.5, 1.05]].forEach(([way, long], k) => { for (const s of [1, -1]) { const d = [s * Math.sin(way), Math.cos(way)], line = (v) => { const u = v < 0.45 ? v / 0.45 : 1 + (v - 0.45) / 0.55, out = u < 1 ? 0.5 * u : 0.5 + 0.5 * (u - 1), y = u < 1 ? 0.1 + 0.32 * Math.sin(u * 1.45) : 0.42 - 0.75 * (u - 1) ** 1.25 * 1.0; return [0.1 * d[0] + long * out * d[0], y, 0.18 + 0.1 * d[1] + long * out * d[1]]; }, side = [d[1], -d[0]]; tube(12, 6, (v, h) => { const q = line(v), r = 0.036 * (1 - 0.7 * v); return [q[0] + r * Math.sin(h) * side[0], q[1] + r * Math.cos(h), q[2] + r * Math.sin(h) * side[1]]; }, (v) => [2, v, k, s]); } });
    const positions = new Float32Array(P), indices = new Uint32Array(I), N = facing(positions, indices); return new Mesh({ positions, normals: N, indices, colors: new Float32Array(C), uvs: new Float32Array(2 * P.length / 3) });
}
export function young(scene, n, read) {
    const q = scene.createInstancedMesh({ name: 'young', mesh: shape(), capacity: n, instances: new Float32Array(16 * n), roughness: 0.5, castsShadow: true, restless: true, cullMargin: 4 }); q.setShader({ module: read('viewer/young.bk'), file: 'young.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { seen: 1 } });
    return { pose(rows) { q.setInstances(rows); }, destroy() { q.destroy(); } };
}
