// The sheet of paper (../paper.js), and others of its kind (its score's `with`).
//   paper(scene, name, { read }) -> { time, count, draw(t), middle(t), way, destroy() }
import { sheeted, held, WIDE, LONG, KEEL } from "../motion/paper.js"; import { PAPERS } from "../acts/papers.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TINT = [[0.36, 0.36, 0.335], [0.42, 0.09, 0.06], [0.07, 0.18, 0.36], [0.42, 0.27, 0.04]];
export function paper(scene, name, { read }) {
    const score = PAPERS[name], modules = { grain: read('lib/look/skins/common.bk') };
    const sheet = (score, i) => {
        const S = sheeted(score), n = S.n, idx = new Uint32Array(S.tris), P = new Float32Array(3 * n), G = new Float32Array(3 * n), data = new Float32Array(8 * n), U = new Float32Array(2 * n), rest = new Float32Array(3 * n), up = new Float32Array(3 * n); S.where.forEach(([x, y, side], k) => { U.set([side * x, y], 2 * k); rest.set([side * x, 0, y - LONG / 2], 3 * k); up[3 * k + 1] = 1; });
        const node = scene.createMesh({ name: 'paper', data: new Mesh({ positions: rest, normals: up, uvs: U, indices: idx }), roughness: 0.8, metallic: 0, twoSided: true, cullMargin: 40 }), buf = bro.kernel.createBuffer(data.byteLength); node.setShader({ module: read('viewer/paper.bk'), file: 'paper.bk', modules, uniforms: { tint: [...TINT[i && 1 + (i - 1) % 3], i ? 0 : 1], marks: [0, 0, 0, 0], size: [WIDE, LONG, KEEL, 0], wet: [0, 0, 0, 0] } }); node.setShaderBuffer('places', buf);
        // (What has rained on it: rain.js.)
        const on = (score.rain?.drops ?? []).filter((d) => d.on), spots = bro.kernel.createBuffer(Float32Array.from(on.length ? on.flatMap((d) => [...d.on, d.t, d.size]) : [0, 0, 0, 0])), soaks = held(score.rain?.soaks ?? [[0, 0]]), runs = held(score.rain?.runs ?? [[0, 0]]); node.setShaderBuffer('drops', spots);
        const seen = {}, most = (k, t) => { seen[k] ??= (() => { const f = S.channel(k), a = []; let m = 0; for (let s = 0; s <= S.time; s += 0.1) { m = Math.max(m, f(s)); a.push(m); } return a; })(); return clamp(seen[k][Math.min(seen[k].length - 1, Math.floor(t * 10))]); };
        return { S, draw(t) {
            const here = !score.shown || (t > score.shown[0] && t < score.shown[1]); node.visible = here; if (!here) return; S.at(t, P); G.fill(0);
            for (let q = 0; q < idx.length; q += 3) { const a = 3 * idx[q], b = 3 * idx[q + 1], c = 3 * idx[q + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const o of [a, b, c]) { G[o] += x; G[o + 1] += y; G[o + 2] += z; } }
            for (let k = 0; k < n; k++) { const o = 3 * k, l = Math.hypot(G[o], G[o + 1], G[o + 2]) || 1, e = 8 * k; data[e] = P[o]; data[e + 1] = P[o + 1]; data[e + 2] = P[o + 2]; data[e + 4] = G[o] / l; data[e + 5] = G[o + 1] / l; data[e + 6] = G[o + 2] / l; } buf.write(data);
            node.setShaderUniform('wet', [on.length && t < 60 ? on.length : 0, t, soaks(t), runs(t)]);
            node.setShaderUniform('marks', [most('al', t), most('ar', t), most('bl', t), most('c', t)]); node.setShaderUniform('size', [WIDE, LONG, KEEL, most('dent', t)]);
        }, destroy() { node.destroy(); buf.destroy(); spots.destroy(); } };
    };
    const all = [score, ...(score.with ?? [])].map(sheet), S = all[0].S, way = []; for (let t = 0; t < Math.min(score.time, 50); t += 0.5) { const m = S.mid(t); way.push([m[0], m[2]]); }
    /** Where in the world a drop comes down: on it, where it is then, or beside it. */
    const landing = (d, t) => { if (d.at) return [d.at[0], 0, d.at[1]]; const P = S.at(t, new Float32Array(3 * S.n)); let best = 0, least = 9; S.where.forEach(([x, y, side], k) => { const q = Math.hypot(side * x - d.on[0], y - d.on[1]); if (q < least) { least = q; best = k; } }); return [P[3 * best], P[3 * best + 1], P[3 * best + 2]]; };
    const V = score.view && Object.fromEntries(Object.entries(score.view).map(([k, v]) => [k, held(v)])), lift = V?.lift ?? (() => 0);
    return { rain: score.rain, landing, zoom: V?.zoom, gaze: V?.gaze, time: score.time, count: all.reduce((v, s) => v + s.S.n, 0), way, S, middle(t) { let w = 0; const p = [0, 0, 0]; for (let i = -10; i <= 10; i++) { const k = Math.exp(-((i / 5) ** 2)), q = S.mid(clamp(t + 0.1 * i, 0, score.time - 1.8)); w += k; for (let e = 0; e < 3; e++) p[e] += k * q[e]; } return [p[0] / w, Math.max(0.35, 0.2 + 0.9 * p[1] / w) + lift(t), p[2] / w]; }, draw(t) { for (const s of all) s.draw(t); }, destroy() { for (const s of all) s.destroy(); } };
}
