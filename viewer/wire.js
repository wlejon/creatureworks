// The length of wire (../wire.js), round and drawn afresh each frame.
//   wire(scene, name, { read }) -> { time, count, draw(t), middle(t), zoom(t), way, destroy() }
import { wired, WIRES, THICK, LONG, N } from "../motion/wire.js";
const SIDES = 10, mix = (a, b, t) => a + (b - a) * t;
export function wire(scene, name, { read }) {
    const score = WIRES[name], W = wired(score), n = N * (SIDES + 1) + 2 * (SIDES + 1), P = new Float32Array(3 * N), data = new Float32Array(8 * n), C = new Float32Array(4 * n), I = [];
    // (Its ends are rounded: one more ring at each, drawn in.)
    for (let k = 0; k < N + 2; k++) for (let i = 0; i <= SIDES; i++) { const o = 4 * (k * (SIDES + 1) + i); C[o] = LONG * k / (N + 1); C[o + 1] = 2 * Math.PI * i / SIDES; C[o + 3] = 1; if (k <= N && i < SIDES) { const a = k * (SIDES + 1) + i, b = a + SIDES + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
    const node = scene.createMesh({ name: 'wire', data: new Mesh({ positions: new Float32Array(3 * n), normals: new Float32Array(3 * n).fill(0.577), colors: C, indices: new Uint32Array(I) }), roughness: 0.3, metallic: 1, twoSided: true, cullMargin: 40 }), buf = bro.kernel.createBuffer(data.byteLength); node.setShader({ module: read('viewer/wire.bk'), file: 'wire.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { time: 0 } }); node.setShaderBuffer('places', buf);
    const V = score.look, view = (t) => { let i = 0; while (i < V.length - 2 && t > V[i + 1][0]) i++; const w = Math.max(0, Math.min(1, (t - V[i][0]) / (V[i + 1][0] - V[i][0]))), k = w * w * (3 - 2 * w); return [1, 2, 3, 4].map((e) => mix(V[i][e], V[i + 1][e], k)); }, way = []; for (let t = 0; t < score.time; t += 0.5) { const [x, z] = W.place(t); for (const e of [-1.2, 0, 1.2]) way.push([x + e, z]); }
    const draw = (t) => {
        W.at(t, P); let nx = 0, ny = 0, nz = 1;
        for (let k = 0; k < N + 2; k++) {
            const j = Math.max(0, Math.min(N - 1, k - 1)), a = 3 * Math.max(0, j - 1), b = 3 * Math.min(N - 1, j + 1); let x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; let d = nx * x + ny * y + nz * z; nx -= d * x; ny -= d * y; nz -= d * z; l = Math.hypot(nx, ny, nz); if (l < 1e-4) { nx = y; ny = -x; nz = 0; l = Math.hypot(nx, ny) || 1; if (l === 1) nx = 1; } nx /= l; ny /= l; nz /= l;
            const bx = y * nz - z * ny, by = z * nx - x * nz, bz = x * ny - y * nx, end = k === 0 ? -1 : k === N + 1 ? 1 : 0, r = end ? 0.35 * THICK : THICK, ox = P[3 * j] + end * THICK * 0.7 * x, oy = P[3 * j + 1] + end * THICK * 0.7 * y, oz = P[3 * j + 2] + end * THICK * 0.7 * z;
            for (let i = 0; i <= SIDES; i++) { const g = 2 * Math.PI * i / SIDES, c = Math.cos(g), s = Math.sin(g), X = nx * c + bx * s, Y = ny * c + by * s, Z = nz * c + bz * s, o = 8 * (k * (SIDES + 1) + i); data[o] = ox + r * X; data[o + 1] = oy + r * Y; data[o + 2] = oz + r * Z; data[o + 4] = end ? mix(X, end * x, 0.6) : X; data[o + 5] = end ? mix(Y, end * y, 0.6) : Y; data[o + 6] = end ? mix(Z, end * z, 0.6) : Z; }
        } buf.write(data);
    };
    return { time: score.time, count: n, way, draw, zoom: (t) => view(t)[3], middle: (t) => { const [x, y, z] = view(t), [X, Z] = W.place(t), k = Math.min(1, Math.max(0, (t - 46) / 3)); return [X * (1 - 0.35 * k) + x, y, Z + z]; }, destroy() { node.destroy(); buf.destroy(); } };
}
