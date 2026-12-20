// A sea of clouds to swim over and in: cloudsea(scene, read, way, { swimmers, time }) -> places.js's { land, draw(t), destroy() }
//   way: [[x, z]...], along which it lies low; swimmers: [(t) -> [[x, y, z]...]]: places along each one's body, that open it where they go through it
import { dusty } from "./breaks.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, TAU = 2 * Math.PI;
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/** Heaps: round above, parted by creases, heaped on one another; 512 a side, meeting themselves at their edges. */
function heaps() {
    const n = 512, out = new Float32Array(n * n), random = seeded(5), tables = [8, 20, 48, 110].map((m) => ({ m, g: Float32Array.from({ length: 2 * m * m }, (_, i) => i % 2 ? 0 : TAU * random()) })); for (const { g } of tables) for (let i = 0; i < g.length; i += 2) { const a = g[i]; g[i] = Math.cos(a); g[i + 1] = Math.sin(a); }
    const noise = ({ m, g }, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = i % m, b = (i + 1) % m, c = (j % m) * m, d = ((j + 1) % m) * m, f = (o, p, q) => g[2 * o] * p + g[2 * o + 1] * q, s = u * u * u * (u * (6 * u - 15) + 10), t = v * v * v * (v * (6 * v - 15) + 10); return mix(mix(f(c + a, u, v), f(c + b, u - 1, v), s), mix(f(d + a, u, v - 1), f(d + b, u - 1, v - 1), s), t); };
    const row = (j) => { for (let i = 0; i < n; i++) { let h = 0, over = 1; for (const [k, w] of [0.55, 0.3, 0.17, 0.08].entries()) { const { m } = tables[k], v = Math.min(1, 2.1 * Math.abs(noise(tables[k], i / n * m, j / n * m))); h += w * over * v; over = 0.35 + 0.65 * Math.min(1, 1.5 * v); } out[j * n + i] = h; } };
    for (let j = 0; j < n; j++) row(j); return out;
}
/** A finer noise in three ways, 64 a side: cells' edges and middles, for tearing. */
function tears() { const n = 64, random = seeded(9), a = Float32Array.from({ length: n ** 3 }, random), at = (x, y, z) => a[((z & 63) * 64 + (y & 63)) * 64 + (x & 63)], out = new Float32Array(n ** 3); const row = (y, z) => { for (let x = 0; x < n; x++) out[(z * 64 + y) * 64 + x] = 0.5 * at(x, y, z) + 0.5 * at(x >> 2, y >> 2, (z >> 2) + 32); }; for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) row(y, z); return out; }
let kept = null;
export function cloudsea(scene, read, way, { swimmers = [], time, towers = 8, color = [1.9, 1.75, 1.65] }) {
    kept ??= { heaps: heaps(), tears: tears() };
    const A = way[0], B = way.at(-1), node = scene.createVolume({ module: read('viewer/cloudsea.bk'), file: 'cloudsea.bk', name: 'cloudsea', uniforms: { time: 0, wakes: 0, towers, still: [A[0], A[1], B[0], B[1]] } });
    const buffer = (d) => { const b = bro.kernel.createBuffer(d.byteLength); b.write(d); return b; }, data = new Float32Array(4 * 12), H = buffer(kept.heaps), T = buffer(kept.tears), W = buffer(data); node.setShaderBuffer('heaps', H); node.setShaderBuffer('fine', T); node.setShaderBuffer('wake', W);
    // Where and when each goes through its top (y = 0, about): it is opened there, and closes again; cloud is thrown up as it bursts out or falls in.
    const marks = [], puffs = [], random = seeded(3);
    for (const along of swimmers) {
        const many = along(0).length; for (let k = 0; k < many; k += 2) { let was = along(0)[k]; for (let t = 1 / 15; t < time; t += 1 / 15) {
            const p = along(t)[k], v = [0, 1, 2].map((e) => (p[e] - was[e]) * 15), over = p[1] + 0.35, before = was[1] + 0.35; if (over * before <= 0 && Math.abs(v[1]) > 0.12) {
                const hard = Math.min(1, Math.abs(v[1]) / 2.4); marks.push({ t, x: p[0], z: p[2], wide: 0.75 + 0.5 * hard, deep: 0.5 + 1.1 * hard });
                for (let i = 0; i < 3 + 9 * hard; i++) { const a = TAU * random(), o = 0.25 + 0.5 * random(), s = (0.15 + 0.9 * hard) * (0.4 + random()); puffs.push({ t: t - 0.1 + 0.35 * random(), at: [p[0] + o * Math.cos(a), -0.45 + 0.3 * random(), p[2] + o * Math.sin(a)], go: [s * Math.cos(a) + 0.35 * v[0], (0.35 + 1.5 * hard * random()) * (v[1] > 0 ? 1.15 : 1), s * Math.sin(a) + 0.35 * v[2]], size: mix(0.35, 0.8, random()) * (0.7 + 0.5 * hard), lasts: mix(2, 4.5, random()) }); }
            } was = p;
        } }
        // (And where it goes along in it, near its top.)
        for (let t = 0; t < time; t += 0.45) { const p = along(t)[2]; if (p[1] < 0.55 && p[1] > -1.1) marks.push({ t: t + 0.2, x: p[0], z: p[2], wide: 0.6, deep: 0.5 }); }
    }
    marks.sort((a, b) => a.t - b.t); const dust = puffs.length ? dusty(scene, read, puffs.slice(0, 900), color, 5) : null;
    return {
        land: null, air: { groundAlbedo: [0.55, 0.56, 0.6] }, haze: { mode: 'none' },
        draw(t) {
            let n = 0; for (let i = marks.length - 1; i >= 0 && n < 12; i--) { const m = marks[i], age = t - m.t; if (age < -0.3 || age > 14) continue; const k = smooth(-0.3, 0.5, age) * Math.exp(-Math.max(0, age) / 4.5); if (k < 0.03) continue; data.set([m.x + 0.02 * age, m.z, m.wide * (1 + 0.16 * Math.max(0, age) ** 0.8), m.deep * k / (1 + 0.5 * n * 0.2)], 4 * n++); }
            W.write(data); node.setShaderUniform('wakes', n); node.setShaderUniform('time', t); dust?.draw(t);
        },
        destroy() { node.destroy(); dust?.destroy(); for (const b of [H, T, W]) b.destroy(); },
    };
}
