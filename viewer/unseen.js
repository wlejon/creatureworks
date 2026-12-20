// What there is of one that cannot be seen: its prints in the snow, its breath, the snow that comes down about it, and what flies when it shakes itself.
//   unseen(scene, read, g (gone.js's), land, { falls: keys, breaths: [[t, hard]...], shook: [[t, over]...], print (m) }) -> { draw(t), destroy() }
import { keyed } from "../motion/ooze.js";
import { dusty } from "./breaks.js";
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, G = 9.81;
/** Where each of its feet comes down, and when: [x, z, when, its heading]. */
function prints(g) {
    const out = []; for (let n = 0; n < 4; n++) {
        const f = g.carried(`leg${n}.3`), r = g.rest(`leg${n}.3`), p = [r[0], r[1], r[2] + 0.035]; let was = null, last = null, low = 9; const at = []; for (let t = 0; t < g.time - 0.02; t += 1 / 60) { const q = f(t, p, [0, 0, 1]); at.push(q); low = Math.min(low, q.at[1]); }
        at.forEach((q, i) => { const still = was && Math.hypot(q.at[0] - was[0], q.at[2] - was[2]) * 60 < 0.12 && q.at[1] < low + 0.03; if (still && (!last || Math.hypot(q.at[0] - last[0], q.at[2] - last[2]) > 0.05)) { last = q.at; out.push([q.at[0], q.at[2], i / 60 - 0.05, g.where(i / 60)[3]]); } was = q.at; });
    } return out.sort((a, b) => a[2] - b[2]);
}
export function unseen(scene, read, g, land, { falls = [], breaths = [], shook = [], print = 0.05 }) {
    const steps = prints(g).slice(-64), buf = bro.kernel.createBuffer(Float32Array.from(steps.flat())), thick = keyed(falls), random = seeded(91), tip = g.carried('head');
    land.setShaderBuffer('fires', buf); land.setShaderUniform('burnt', steps.length); land.setShaderUniform('glow', print);
    const puffs = breaths.map(([t, hard]) => { const q = tip(Math.min(t, g.time - 0.1), g.tip, [0, -0.15, 1]); return { t, at: q.at, go: q.way.map((v, e) => 0.9 * hard * v + (e === 1 ? 0.12 : 0)), size: 0.1 + 0.14 * hard, lasts: 1.1 + 0.9 * hard }; });
    // (Off its back and its sides, as it goes from one to the other.)
    const thrown = []; for (const [t, over] of shook) for (let i = 0; i < 520; i++) { const at = t + over * random(), bone = ['head', 'neck1', 'chest', 'loin', 'pelvis', 'tail2'][Math.floor(6 * random())], r = g.rest(bone), s = random() < 0.5 ? -1 : 1, q = g.carried(bone)(at, [r[0] + 0.06 * s, r[1] + 0.04, r[2] + 0.2 * (random() - 0.5)], [s, 0, 0]), v = 0.6 + 1.7 * random(); thrown.push({ t: at, at: q.at, v: [v * q.way[0] + 0.5 * (random() - 0.5), 0.5 + 1.5 * random(), v * q.way[2] + 0.5 * (random() - 0.5)], r: 0.003 + 0.008 * random() ** 3, spin: random() }); }
    for (const [t, over] of shook) for (let i = 0; i < 14; i++) { const at = t + over * random(), r = g.rest(['neck1', 'chest', 'loin', 'pelvis'][i % 4]), s = i % 2 ? 1 : -1, q = g.carried(['neck1', 'chest', 'loin', 'pelvis'][i % 4])(at, [r[0] + 0.08 * s, r[1] + 0.03, r[2]], [s, 0, 0]); puffs.push({ t: at, at: q.at, go: [0.9 * q.way[0], 0.4, 0.9 * q.way[2]], size: 0.3, lasts: 1.0 }); }
    const dust = dusty(scene, read, puffs.sort((a, b) => a.t - b.t), [0.85, 0.9, 0.97], 16);
    // What comes down: each turns about as it goes, and begins again at the top; as many of them as it snows.
    const N = 1500, M = N + thrown.length, own = Array.from({ length: N }, () => [6 * random() - 3, 3.2 * random(), 6 * random() - 3, 0.35 + 0.3 * random(), random(), 0.003 + 0.0045 * random() ** 2]), rows = new Float32Array(16 * M).fill(1), flakes = scene.createInstancedMesh({ name: 'flakes', mesh: new Mesh(ico()), capacity: M, instances: rows, color: [0.86, 0.9, 0.96], roughness: 0.6, castsShadow: false, restless: true, cullMargin: 8 });
    const wrap = (v, n) => v - n * Math.floor(v / n), put = (i, x, y, z, r) => { const o = 16 * i; rows.fill(0, o, o + 12); rows[o] = r; rows[o + 5] = r; rows[o + 10] = r; rows[o + 3] = x; rows[o + 7] = y; rows[o + 11] = z; };
    return {
        draw(t) {
            const k = thick(t), [X, , Z] = g.where(t); land.setShaderUniform('time', t);
            own.forEach(([x, y, z, v, s, r], i) => { const a = 6.28 * s, px = x + 0.22 * Math.sin(0.9 * t + a) + 0.16 * t, pz = z + 0.2 * Math.cos(0.7 * t + 2 * a); put(i, X + wrap(px - X + 3.6, 6) - 3.6, wrap(y - v * t, 3.2), Z + wrap(pz - Z + 4.6, 6) - 4.6, /* (more of it behind it than before it) */ i < k * N ? r : 0); });
            thrown.forEach((q, i) => { const u = t - q.t, far = (1 - Math.exp(-1.6 * u)) / 1.6, y = q.at[1] + q.v[1] * far - 0.5 * G * 0.45 * u * u; put(N + i, q.at[0] + q.v[0] * far, y, q.at[2] + q.v[2] * far, u > 0 && y > 0.01 ? q.r : 0); });
            flakes.setInstances(rows); dust.draw(t);
        },
        destroy() { land.setShaderUniform('burnt', 0); flakes.destroy(); dust.destroy(); buf.destroy(); },
    };
}
function ico() { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => v.map((c) => c / Math.hypot(1, t))).flat(); return { positions: new Float32Array(V), normals: new Float32Array(V), indices: new Uint32Array([0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]) }; }
