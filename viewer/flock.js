// A murmuration, live: what workflock.js kept of it, drawn a bird at a time on the GPU (flock.bk).
//   flock(scene, name, { read, home, big, hawk }) -> { time, draw(t), middle(t), way, count, destroy() }
import { falconOf, FLOCKS } from "../motion/flock.js";
const fs = require('fs');
/** A bird of one metre's span, nose to +z: a spindle, a tail, and a wing each side in strips from its root to its tip. */
function bird() {
    const P = [], I = [], put = (x, y, z) => { P.push(x, y, z); return P.length / 3 - 1; };
    const rings = [[0.3, 0.004], [0.245, 0.028], [0.19, 0.045], [0.1, 0.062], [-0.06, 0.055], [-0.2, 0.025]], m = 6; let last = null;
    for (const [z, r] of rings) { const ring = Array.from({ length: m }, (_, k) => put(r * Math.cos(k / m * 2 * Math.PI), 0.9 * r * Math.sin(k / m * 2 * Math.PI), z)); if (last) for (let k = 0; k < m; k++) { const a = last[k], b = last[(k + 1) % m]; I.push(a, b, ring[k], b, ring[(k + 1) % m], ring[k]); } last = ring; }
    { const a = put(-0.02, 0, -0.16), b = put(0.02, 0, -0.16), c = put(-0.06, 0, -0.36), d = put(0.06, 0, -0.36); I.push(a, b, c, b, d, c); }
    // (x: how far out; its front edge; its back edge.)
    const W = [[0.04, 0.14, -0.07], [0.12, 0.165, -0.08], [0.22, 0.17, -0.075], [0.32, 0.15, -0.065], [0.42, 0.1, -0.06], [0.455, 0.06, -0.07], [0.49, 0.0, -0.1], [0.5, -0.06, -0.12]];
    for (const s of [1, -1]) { let was = null; for (const [x, f, b] of W) { const p = [put(s * x * 1.35, 0.02, f), put(s * x * 1.35, 0.005, b)]; if (was) I.push(was[0], p[0], was[1], p[0], p[1], was[1]); was = p; } }
    const p = new Float32Array(P), n = new Float32Array(P.length), idx = new Uint32Array(I); for (let k = 1; k < n.length; k += 3) n[k] = 1;
    return new Mesh({ positions: p, normals: n, indices: idx });
}
export function flock(scene, name, { read, home, big = 0.42, hawk = 1.9 }) {
    const { N, steps, rate, time } = JSON.parse(read(`viewer/gone/${name}.json`)), raw = fs.readFileSync(`${home}/viewer/gone/${name}.bin`), F = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), falcon = falconOf(FLOCKS[name]);
    const rows = new Float32Array(16 * (N + 1)); for (let i = 0; i <= N; i++) { rows[16 * i] = rows[16 * i + 5] = rows[16 * i + 10] = 1; rows[16 * i + 12] = i === N ? 1 : 0; rows[16 * i + 15] = 1; }
    const node = scene.createInstancedMesh({ name: 'flock', mesh: bird(), capacity: N + 1, instances: rows, roughness: 0.5, twoSided: true, castsShadow: false, restless: true, cullMargin: 400 }), data = new Float32Array(16 * (N + 1)), buf = bro.kernel.createBuffer(data.byteLength);
    node.setShader({ module: read('viewer/flock.bk'), file: 'flock.bk', uniforms: { hawk: [0, 0, 0, hawk], her: [0, 0, 0, 0], time: 0, share: 0, step: 1 / rate, big } }); node.setShaderBuffer('birds', buf);
    let had = -1; const load = (s) => { for (let k = 0; k < 4; k++) { const from = 4 * N * Math.max(0, Math.min(steps - 1, s - 1 + k)); for (let i = 0; i < N; i++) for (let e = 0; e < 4; e++) data[16 * i + 4 * k + e] = F[from + 4 * i + e] / 256; } buf.write(data); };
    return {
        time, count: N, way: [[-1, 2], [-6, 2], [4, 2], [-1, 7], [-56, 19], [-52, 27]],
        draw(t) {
            const f = Math.max(0, Math.min(steps - 3, t * rate)), s = Math.floor(f); if (s !== had) { load(s); had = s; }
            // (She shuts her wings as she comes down.)
            const h = falcon(t), w = falcon(t - 0.08), down = (w[1] - h[1]) / 0.08; node.setShaderUniform('hawk', [...h, hawk]); node.setShaderUniform('her', [...w, Math.max(0, Math.min(0.9, (down - 3) / 7))]); node.setShaderUniform('share', f - s); node.setShaderUniform('time', t);
        },
        middle: () => [0, 11.5, 0], gone: () => 0,
        destroy() { node.destroy(); buf.destroy(); },
    };
}
