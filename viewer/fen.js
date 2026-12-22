// The fen the hunter hunts on, drawn: flat peat and moss, black pools lying off the way it goes, sedge thick at their edges.
//   fen(scene, read, way: [[x, z]...]) -> { draw(t), destroy() }       way: where it goes, kept dry and nearly bare
import { fine } from "../bodies/plume.js";
import { tufts } from "./tufts.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** From `a` to `b` every `least` m, and out beyond them to `far` in longer and longer steps. */
function steps(a, b, least, far) { const out = []; for (let v = a; v <= b; v += least) out.push(v); for (let d = least, v = out.at(-1); v < far;) { d *= 1.12; v += d; out.push(v); } for (let d = least, v = out[0]; v > -far;) { d *= 1.12; v -= d; out.unshift(v); } return out; }
export function fen(scene, read, all) {
    const way = []; for (const p of all) if (!way.some((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < 0.04)) way.push(p);   // (one of those that lie together)
    const modules = { grain: read('lib/look/skins/common.bk') }, xs = way.map((p) => p[0]), zs = way.map((p) => p[1]), box = [Math.min(...xs) - 12, Math.max(...xs) + 12, Math.min(...zs) - 12, Math.max(...zs) + 12];
    const off = (x, z) => { let d = Infinity; for (const p of way) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.sqrt(d); };
    /** How much of a pool lies at a place: 0 dry, 1 open water. */
    const pool = (x, z) => smooth(0.12, 0.3, 0.75 * fine([x, 2, z], 0.23) + 0.25 * fine([x, 5, z], 0.9) - 0.5 * smooth(2.4, 0.8, off(x, z)));
    /** How far moss has grown over it here (0..1): in cushions, less where it is walked on. */
    const mossy = (x, z) => smooth(-0.16, 0.14, fine([x, 21, z], 0.7) + 0.5 * fine([x, 27, z], 2.2) - 0.16 * smooth(1.4, 0.2, off(x, z)));
    const X = steps(box[0], box[1], 0.22, 900), Z = steps(box[2], box[3], 0.22, 900), w = X.length, h = Z.length, P = new Float32Array(3 * w * h), N = new Float32Array(3 * w * h), C = new Float32Array(4 * w * h), I = new Uint32Array(6 * (w - 1) * (h - 1)); let k = 0, n = 0;
    for (const z of Z) for (const x of X) { P.set([x, 0, z], 3 * k); N[3 * k + 1] = 1; C.set([pool(x, z), smooth(2, 0.5, off(x, z)), mossy(x, z), 1], 4 * k); k++; }
    for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i; I.set([a, a + w, a + 1, a + 1, a + w, a + w + 1], n); n += 6; }
    const land = scene.createMesh({ name: 'fen', data: new Mesh({ positions: P, normals: N, indices: I, colors: C }), roughness: 0.95, metallic: 0, castsShadow: false });
    land.setShader({ module: read('viewer/fen.bk'), file: 'fen.bk', modules, uniforms: { time: 0 } });
    const sedge = tufts(scene, read, modules, { count: 46000, at(i, random) {
        const p = way[Math.floor(random() * way.length)], a = 2 * Math.PI * random(), r = 15 * random() ** 0.8, x = p[0] + r * Math.cos(a), z = p[1] + r * Math.sin(a), wet = pool(x, z), near = off(x, z), rim = smooth(0.02, 0.4, wet) * smooth(0.95, 0.5, wet), thick = 0.5 + 0.5 * fine([x, 8, z], 0.6);
        if (wet > 0.9 || random() > 0.9 * rim + 0.55 * smooth(0.45, 0.75, thick) * smooth(0.35, 1.3, near) + 0.05) return null;
        return { p: [x, 0, z], grown: mix(0.35, mix(1.1, 2.6, Math.max(rim, 0.4 * thick)), smooth(0.45, 1.5, near)) };
    } });
    // (Its moss stood up in sprigs, thickest near its way, where it is seen close.)
    const moss = tufts(scene, read, modules, { count: 70000, at(i, random) {
        const p = way[Math.floor(random() * way.length)], a = 2 * Math.PI * random(), r = 9 * random() ** 0.62, x = p[0] + r * Math.cos(a), z = p[1] + r * Math.sin(a), g = mossy(x, z);
        return pool(x, z) < 0.35 && random() < g * g ? { p: [x, -0.005, z], grown: mix(0.22, 0.5, random() * g) } : null;
    } }); moss.setShaderUniform('dry', 2);
    const all3 = [land, sedge, moss]; return { draw(t) { for (const n of all3) n.setShaderUniform('time', t); }, destroy() { for (const n of all3) n.destroy(); } };
}
