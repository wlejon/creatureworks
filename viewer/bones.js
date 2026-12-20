// What is left of one that died there long ago, half in the ground: its ribs, its brow, a tusk (marks.bones; beasts.js elephant_mourns touches them where they are here).
//   bones(scene, read, { when: [from, to] (dust is let down on them) }) -> { draw(t), destroy() }
import { facing } from "../bodies/skin.js";
import { fine } from "../bodies/plume.js";
const mix = (a, b, t) => a + (b - a) * t, ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
export function bones(scene, read, { when = [49, 57] }) {
    const P = [], C = [], I = [], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
    /** A bone along a line (u: 0..1 -> [x, y, z]), as thick as `r(u)`, `flat` of that one way. */
    const limb = (line, r, { flat = 1, wide = [1, 0, 0], ivory = 0, n = 70, m = 18, seed = 0 } = {}) => {
        const first = P.length / 3; for (let j = 0; j <= n; j++) { const u = j / n, p = line(u), d = unit(line(Math.min(1, u + 0.01)).map((v, k) => v - line(Math.max(0, u - 0.01))[k])), f = unit(cross(d, wide)), e = cross(f, d), q = j === 0 || j === n ? 0.004 : r(u); for (let i = 0; i <= m; i++) { const a = 2 * Math.PI * i / m, c = Math.cos(a), s = Math.sin(a), w = q * (1 + 0.12 * fine([3 * c + seed, 3 * s, 7 * u], 2)); P.push(...p.map((v, k) => v + w * (c * e[k] + s * f[k] * flat))); C.push(u + seed, i / m, 0, ivory); } }
        for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = first + j * (m + 1) + i, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    };
    // Its ribs: up from its back, out, and in again; those on the far side have mostly gone. Each stands as it was left.
    const ribs = [[0.02, 0.9, 0.02], [0.18, 1.0, -0.03], [0.35, 1.04, 0.02], [0.52, 0.98, 0.05], [0.7, 0.86, 0.0], [0.88, 0.5, 0.1]];
    ribs.forEach(([x, long, leans], k) => { for (const side of [-1, 1]) { const l = side > 0 ? long * [0.35, 0.75, 0.3, 0.6, 0.25, 0.2][k] : long; limb((u) => { const a = 2.35 * u * l; return [x + leans * u + 0.02 * Math.sin(5 * u + k), -0.06 + 0.35 * (1 - Math.cos(a)) * 1.02, 1.94 + side * 0.31 * Math.sin(a)]; }, (u) => mix(0.03, 0.017, u) * (1 + 0.35 * Math.exp(-((u / 0.08) ** 2))), { flat: 0.55, seed: 3 * k + side }); } });
    // Its back, just out of the dust.
    for (let i = 0; i < 9; i++) { const x = -0.14 + 0.135 * i; limb((u) => [x + 0.03 * u, -0.05 + 0.1 * u * (1 + 0.3 * Math.sin(3 * i)), 1.94 + 0.03 * Math.sin(2.1 * i)], (u) => 0.058 * (1 - 0.6 * u), { seed: 40 + i, n: 20 }); }
    limb((u) => [0.35 + 0.55 * u, 0.02 + 0.015 * Math.sin(3 * u), 1.42 - 0.1 * u], (u) => 0.036 * (1 + 0.8 * Math.exp(-((u / 0.12) ** 2)) + 0.7 * Math.exp(-(((1 - u) / 0.12) ** 2))), { seed: 61 });
    limb((u) => { const a = 1.7 * u; return [-0.62 + 0.12 * Math.sin(a), 0.1 + 0.2 * (1 - Math.cos(a)) * 1.2, 1.5 - 0.52 * Math.sin(a) * 0.8]; }, (u) => 0.038 * (1 - u) ** 0.6 + 0.003, { ivory: 1, seed: 70 });
    // Its brow: a dome, two hollows where its eyes were, one where its trunk was; below them what held its tusks, and one tusk yet. It lies turned aside, and leaning.
    const faces = ([x, y, z]) => { const l = 0.2, a = x * Math.cos(l) - y * Math.sin(l), b = x * Math.sin(l) + y * Math.cos(l), t = -0.95; return [-0.48 + a * Math.cos(t) + z * Math.sin(t), 0.17 + b, 1.74 - a * Math.sin(t) + z * Math.cos(t)]; };
    for (const side of [-1, 1]) {
        limb((u) => faces([side * (0.07 + 0.035 * u), -0.04 - 0.17 * u, -0.1 - 0.17 * u]), (u) => 0.062 * (1 - 0.25 * u), { seed: 80 + side, n: 30 });
        limb((u) => faces([side * (0.14 + 0.07 * Math.sin(Math.PI * u)), 0.0 - 0.05 * u, -0.13 + 0.2 * u]), () => 0.022, { seed: 84 + side, n: 30 });   // (its cheek)
    }
    limb((u) => { const a = 1.2 * u; return faces([0.105 + 0.05 * u, -0.2 - 0.06 * Math.sin(2 * a) + 0.12 * u * u, -0.26 - 0.36 * Math.sin(a)]); }, (u) => 0.036 * (1 - u) ** 0.55 + 0.003, { ivory: 1, seed: 72 });
    { const first = P.length / 3, n = 70, m = 90, at = [-0.48, 0.14, 1.74], hollow = [[0.62, 0.15, -0.77, 0.3, 0.42], [-0.72, 0.12, -0.68, 0.3, 0.42], [-0.04, 0.12, -1.0, 0.24, 0.35]]; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const v = Math.PI * j / n, a = 2 * Math.PI * i / m, d = [Math.sin(v) * Math.cos(a), Math.cos(v), Math.sin(v) * Math.sin(a)]; let r = 1 + 0.05 * fine(d.map((q) => 2.2 * q + 5), 2) - 0.1 * Math.exp(-((d[0] / 0.16) ** 2)) * Math.max(0, d[1]) /* (two domes) */, deep = 0; for (const [x, y, z, w, by] of hollow) { const l = Math.hypot(x, y, z), far = Math.hypot(d[0] - x / l, d[1] - y / l, d[2] - z / l), k = ease(1.35 - far / w); r -= by * k; deep = Math.max(deep, k); } P.push(...faces([0.2 * r * d[0] * (1 - 0.25 * Math.max(0, -d[1])), 0.235 * r * d[1], 0.2 * r * d[2]])); C.push(d[0], d[2], deep, 0); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = first + j * (m + 1) + i, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
    const p = new Float32Array(P), q = new Uint32Array(I), node = scene.createMesh({ name: 'bones', data: new Mesh({ positions: p, normals: facing(p, q), indices: q, colors: new Float32Array(C) }), roughness: 0.75, metallic: 0, twoSided: true }); node.setShader({ module: read('viewer/bones.bk'), file: 'bones.bk', modules: { grain: read('lib/look/skins/common.bk') }, uniforms: { dust: 0 } });
    return { draw(t) { const half = (when[0] + when[1]) / 2; node.setShaderUniform('dust', 0.14 + 0.4 * ease((t - when[0]) / 2) + 0.4 * ease((t - half - 2) / 2)); }, destroy() { node.destroy(); } };
}
