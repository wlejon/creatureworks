// A dead tree's trunk with one long bare branch to stand on, its bark ridged, a few twigs. The branch bends under what lands on it.
//   bough(scene, { y, z, round, from, to, trunk }) -> { bend(down (m)) }   y, z: its middle line where it is stood on, at x = 0; from, to: where it leaves the trunk and where it ends (x); trunk: the trunk's radius
import { fine } from "./plume.js";
import { facing } from "./skin.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function bough(scene, { y, z, round, from, to, trunk }) {
    const positions = [], colors = [], indices = [], moves = [];
    /** A limb along `line(u)` -> [x, y, z, radius]; `loose(u)`: how much of the branch's bending it has; its bark's ridges along it. */
    const limb = (line, loose, n, m, rough, seed) => {
        const first = positions.length / 3;
        for (let j = 0; j <= n; j++) {
            const u = j / n, p = line(u), a = line(Math.min(1, u + 0.01)), b = line(Math.max(0, u - 0.01)), d = unit([0, 1, 2].map((i) => a[i] - b[i])), s = unit(cross(Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], d)), up = cross(d, s);
            for (let i = 0; i < m; i++) {
                const t = i / m * TAU, c = Math.cos(t), v = Math.sin(t), along = u * 40 * rough.long, ridge = 1 - Math.abs(fine([c * 2.2 + seed, v * 2.2, along * 0.25], 1.6)), small = fine([c * 3 + seed, v * 3, along], 2.2), r = p[3] * (1 + rough.deep * (ridge - 0.6) + 0.35 * rough.deep * small);
                positions.push(...[0, 1, 2].map((e) => p[e] + r * (c * s[e] + v * up[e]))); moves.push(loose(u));
                const k = mix(0.45, 1.15, Math.max(0, Math.min(1, 1.4 * ridge - 0.5 + 0.25 * small))), moss = Math.max(0, up[1] * v + 0.4 * small - 0.45) * rough.moss; colors.push(...[0.105, 0.082, 0.06].map((q, e) => mix(q * k, [0.05, 0.07, 0.018][e], Math.min(0.7, moss))), 1);
            }
        }
        for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = first + j * m + i, b = first + j * m + (i + 1) % m, c = a + m, d = b + m; indices.push(a, b, c, b, d, c); }
        const cap = positions.length / 3, e = line(1); positions.push(e[0], e[1], e[2]); colors.push(0.12, 0.09, 0.06, 1); moves.push(loose(1)); for (let i = 0; i < m; i++) indices.push(first + n * m + i, first + n * m + (i + 1) % m, cap);
    };
    // (How far along it bends: not at all at the trunk, by 1 where it is stood on, more toward its tip.)
    const far = -from, bends = (x) => Math.max(0, (x - from) / far) ** 1.7, wide = (x) => (x < 0 ? mix(round, round * 2.1, (x / from) ** 1.5) : mix(round, round * 0.4, x / to)), rise = (x) => (x < 0 ? -0.1 * far * (x / from) ** 2 + 0.025 * far * Math.sin(5 * x / far) * (x / from) : -0.05 * x + 0.02 * far * Math.sin(4 * x / far) * (x / to)), back = (x) => 0.05 * far * Math.sin(3.2 * x / far) * Math.min(1, Math.abs(2 * x / far));
    const main = (u) => { const x = mix(from, to, u); return [x, y + rise(x), z + back(x), wide(x)]; };
    limb(main, (u) => bends(mix(from, to, u)), 220, 28, { deep: 0.14, long: 1, moss: 1.2 }, 3);
    for (const [at, long, way, r, s] of [[0.2, 0.3, [0.5, 0.8, 0.45], 0.4, 7], [0.36, 0.24, [0.6, 0.5, -0.7], 0.34, 11], [0.93, 0.2, [0.7, 0.55, 0.5], 0.42, 17], [0.97, 0.14, [0.8, -0.1, -0.6], 0.4, 19]]) { const o = main(at), d = unit(way), x = o[0]; limb((u) => [0, 1, 2].map((e) => o[e] + d[e] * long * far * u + (e === 1 ? 0.1 * long * far * Math.sin(3 * u) * u : 0)).concat(o[3] * r * mix(1.5, 0.35, Math.sqrt(u))), () => bends(x), 50, 12, { deep: 0.12, long: 0.6, moss: 0.6 }, s); }
    limb((u) => { const h = mix(-0.05, 1.75 * y, u); return [from - 0.55 * trunk + 0.12 * trunk * Math.sin(2.3 * h / y), h, z + 0.16 * trunk * Math.sin(1.7 * h / y + 1), trunk * (mix(1, 0.62, u) + 0.6 * Math.exp(-8 * u) ** 1.5)]; }, () => 0, 260, 72, { deep: 0.16, long: 1.6, moss: 0.5 }, 23);
    const P = new Float32Array(positions), I = new Uint32Array(indices), C = new Float32Array(colors), made = (down) => { const p = P.slice(); for (let i = 0; i < moves.length; i++) p[3 * i + 1] -= down * moves[i]; return new Mesh({ positions: p, normals: facing(p, I), indices: I, colors: C }); };
    const node = scene.createMesh({ data: made(0), roughness: 0.92, metallic: 0 }); let was = 0;
    return { bend(down) { if (Math.abs(down - was) > 1e-5) { node.updateMesh(made(down)); was = down; } }, destroy() { node.destroy(); } };
}
