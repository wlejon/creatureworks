// The tops of a wood, for what goes by its arms through them: canopy(scene, read, boughs, { time }) -> places.js's { land: null, air, haze, draw(t), destroy() }
//   boughs: hung.js's [{ at: [x, y, z], along: yaw, dips: [x, y, z, ...] (24 a second) }...]: each a limb of a tree of its own that stands beside the way, and gives as it is hung on.
// (Trees stand on one side of the way, the far one from where it is looked at from: +x.)
import { fine } from "../bodies/plume.js";
import { facing } from "../bodies/skin.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, TAU = 2 * Math.PI;
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((e) => e / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A mesh as it is put together: wood as tubes, leaves as folded strips. Its colours' fourth is how far the wind moves it; its uv: how far it gives with its bough, and 1 for a leaf. */
function stuff() {
    const P = [], C = [], U = [], I = [], N = [], leaves = [], leafN = [], leafC = [], leafU = [], leafI = [];
    return {
        /** line(u) -> [x, y, z, thick], u 0..1 */
        tube(line, n, m, give = () => 0, seed = 0) {
            const first = P.length / 3; let side = [1, 0, 0]; for (let j = 0; j <= n; j++) {
                const u = j / n, p = line(u), a = line(Math.max(0, u - 0.5 / n)), b = line(Math.min(1, u + 0.5 / n)), way = unit(sub(b.slice(0, 3), a.slice(0, 3))); side = unit(sub(side, way.map((v) => v * (side[0] * way[0] + side[1] * way[1] + side[2] * way[2])))); const up = cross(way, side);
                for (let i = 0; i < m; i++) { const t = TAU * i / m, c = Math.cos(t), s = Math.sin(t), rough = 1 + 0.1 * fine([2 * c + seed, 2 * s, 3 * u * n / 20], 1.4) + 0.06 * fine([4 * c + seed, 4 * s, 2 + u * n / 9], 2), r = p[3] * (j === n ? 0.02 : rough); for (let e = 0; e < 3; e++) P.push(p[e] + r * (c * side[e] + s * up[e])); C.push(t / TAU, u, seed % 1, 0); U.push(give(u), 0); }
            }
            for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = first + j * m + i, b = first + j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
        },
        /** A leaf from p, going `way`, its face `face`, `long`, as wide as `wide` of that. */
        leaf(p, way, face, long, wide, hue, give = 0, wind = 1) {
            const first = leaves.length / 3, w = unit(way), s = unit(cross(w, face)), f = cross(s, w), R = 5; for (let j = 0; j <= R; j++) {
                const u = j / R, half = long * wide * Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * u) ** 0.8) * (j === R ? 0.05 : 1), droop = -0.22 * long * u * u; for (const e of [-1, 0, 1]) { leaves.push(...p.map((v, k) => v + w[k] * long * u + s[k] * half * e + f[k] * (0.28 * half * Math.abs(e)) + (k === 1 ? droop : 0))); leafN.push(...unit(f.map((v, k) => v - 0.45 * e * s[k]))); leafC.push(...hue, wind * (0.3 + 0.7 * u)); leafU.push(give, 1 + 0.5 * e * e); }
            }
            for (let j = 0; j < R; j++) for (let i = 0; i < 2; i++) { const a = first + 3 * j + i; leafI.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
        },
        mesh() { const n = P.length / 3, pos = new Float32Array([...P, ...leaves]), woody = facing(new Float32Array(P), new Uint32Array(I)); let out = 0; return new Mesh({ positions: pos, normals: new Float32Array([...woody, ...leafN]), colors: new Float32Array([...C, ...leafC]), uvs: new Float32Array([...U, ...leafU]), indices: new Uint32Array([...I, ...leafI.map((i) => i + n)]) }); },
    };
}
const GREENS = [[0.12, 0.24, 0.035], [0.08, 0.2, 0.05], [0.16, 0.26, 0.032], [0.07, 0.16, 0.055]];
export function canopy(scene, read, boughs, { fps = 24 } = {}) {
    const nodes = [], winds = [], bends = [], modules = { grain: read('lib/look/skins/common.bk') }, random = seeded(19), between = (a, b) => mix(a, b, random()), hue = () => { const g = GREENS[Math.floor(random() * 4)], k = between(0.75, 1.25); return g.map((v) => v * k); };
    const hooked = (node) => { node.setShader({ module: read('viewer/canopy.bk'), file: 'canopy.bk', modules, uniforms: { dip: [0, 0, 0, 0], was: [0, 0, 0, 0], time: 0, then: 0 } }); nodes.push(node); winds.push(node); return node; };
    const Y = boughs.reduce((s, b) => s + b.at[1], 0) / boughs.length, floor = Y - 17, zs = boughs.map((b) => b.at[2]), z0 = Math.min(...zs), z1 = Math.max(...zs), x0 = boughs.reduce((s, b) => s + b.at[0], 0) / boughs.length;
    /** A twig off a limb, with its leaves down both sides of it and one at its end. */
    const twig = (T, from, way, long, give) => { const bend = [between(-0.2, 0.2), between(-0.35, 0.05), between(-0.2, 0.2)], line = (u) => [...from.map((v, e) => v + way[e] * long * u + bend[e] * long * u * u), mix(0.022, 0.006, u)]; T.tube(line, 8, 5, () => give, random() * 9); const n = Math.round(4 + 7 * long); for (let i = 0; i <= n; i++) { const u = 0.2 + 0.8 * i / n, p = line(u).slice(0, 3), s = i % 2 ? 1 : -1, side = unit(cross(way, [0, 1, 0])); T.leaf(p, i === n ? way : unit([0, 1, 2].map((e) => 0.65 * way[e] + s * side[e] + (e === 1 ? between(-0.35, 0.2) : between(-0.2, 0.2)))), unit([between(-0.3, 0.3), 1, between(-0.3, 0.3)]), between(0.2, 0.36), between(0.2, 0.27), hue(), give, 1); } };
    // Those that are hung on: two to a tree where they are close by each other.
    const trees = []; for (const [k, b] of boughs.entries()) {
        const A = [Math.sin(b.along), 0, Math.cos(b.along)], g = A[0] > 0 ? 1 : -1, way = A.map((v) => v * g), L = between(6.4, 8.2); let root = add(b.at, way, -L); root[1] -= between(0.6, 1.6); const near = trees.find((t) => Math.abs(t[2] - root[2]) < 1.6); if (near) root = [near[0], root[1], near[2]]; else trees.push(root);
        const T = stuff(), bow = between(0.5, 1), wig = random() * 9, line = (v) => { const u = 1.32 * v, s = u < 1 ? Math.sin(Math.PI * u) : 0; return [...root.map((r, e) => r + (b.at[e] - r) * u + s * (e === 1 ? bow * 0.6 : 0.35 * fine([2.2 * u + wig, e * 5, 1], 1))), u < 1 ? mix(0.36, 0.1, Math.min(1, 1.15 * u) ** 0.7) : mix(0.1, 0.02, (u - 1) / 0.32)]; }, give = (v) => (1.32 * v) ** 1.7;
        T.tube(line, 90, 12, give, wig); for (let i = 0; i < 26; i++) { const v = between(0.16, 0.995); if (Math.abs(1.32 * v - 1) < 0.13 || (1.32 * v > 0.75 && random() < 0.35)) continue; const p = line(v).slice(0, 3), s = random() < 0.5 ? 1 : -1; twig(T, p, unit([0.45 * way[0] + between(-0.2, 0.2), between(0.05, 0.7), 0.45 * way[2] + s * between(0.5, 1)]), between(0.6, 1.7) * (1.32 * v > 0.8 ? 0.6 : 1), give(v)); }
        const node = hooked(scene.createMesh({ name: 'bough', data: T.mesh(), roughness: 0.85, metallic: 0, twoSided: true })); bends.push({ node, dips: b.dips, was: [0, 0, 0, 0] });
    }
    // Their trunks; those of the wood beyond, and what is over and under it all.
    const trunk = (T, [x, , z], r, seed) => T.tube((u) => { const y = floor - 0.5 + u * 46; return [x + 0.9 * fine([y * 0.05, seed, 1], 1), y, z + 0.9 * fine([y * 0.05, seed, 7], 1), r * mix(1.15, 0.55, u) * (1 + 0.9 * Math.exp(-(y - floor) / 1.3))]; }, 110, 26, undefined, seed);
    for (const [k, t] of trees.entries()) { const T = stuff(); trunk(T, t, between(0.62, 0.85), 3 + 7 * k); hooked(scene.createMesh({ name: 'trunk', data: T.mesh(), roughness: 0.9, metallic: 0 })); }
    const row = ([x, y, z], s, yaw, tall = 1, tip = 0) => { const c = Math.cos(yaw), q = Math.sin(yaw), a = Math.cos(tip), b = Math.sin(tip); return [s * c, -s * tall * b * c, s * q, x, s * b, s * tall * a, 0, y, -s * q, s * tall * b * q * 0, s * c, z]; };
    const many = (name, mesh, rows, also) => { const node = scene.createInstancedMesh({ name, mesh, capacity: rows.length, instances: new Float32Array(rows.flatMap((r) => [...r, 0, 0, 0, 1])), roughness: 0.85, ...also }); hooked(node); return node; };
    { const T = stuff(); trunk(T, [0, 0, 0], 0.75, 41); const rows = []; for (let i = 0; i < 520; i++) { const z = between(z0 - 110, z1 + 110), x = x0 + (random() < 0.62 ? -between(12, 115) : between(26, 110)); rows.push(row([x, 0, z], between(0.7, 1.5), TAU * random())); } many('trunks', T.mesh(), rows); }
    // A spray of leaves, and where there are some: a roof with holes in it, hanging skirts of it beyond the way, a floor of it far down.
    const spray = (seed, n, size) => { const T = stuff(), r = seeded(seed); for (let i = 0; i < n; i++) { const a = TAU * r(), h = 2 * r() - 1, o = 1.5 * r() ** 0.45, s = Math.sqrt(1 - h * h), p = [o * s * Math.cos(a), 0.5 * o * h, o * s * Math.sin(a)]; T.leaf(p, [Math.cos(a) + 0.6 * (r() - 0.5), -0.25 + 0.4 * (r() - 0.5), Math.sin(a) + 0.6 * (r() - 0.5)], [0.5 * (r() - 0.5), 1, 0.5 * (r() - 0.5)], size * mix(0.7, 1.3, r()), 0.24, GREENS[Math.floor(r() * 4)].map((v) => v * mix(0.75, 1.2, r())), 0, 1.4); } for (let i = 0; i < 7; i++) { const a = TAU * r(), t = 0.3 * (r() - 0.5); T.tube((u) => [1.4 * u * Math.cos(a), 0.3 * t * u - 0.1 * u * u, 1.4 * u * Math.sin(a), mix(0.035, 0.008, u)], 8, 5); } return T.mesh(); };
    for (const s of [0, 1, 2]) {
        const rows = []; for (let i = 0; i < 330; i++) { const x = x0 + between(-40, 24), z = between(z0 - 30, z1 + 30), y = Y + between(3.4, 13) + 0.02 * Math.abs(x - x0) ** 1.2; if (fine([x * 0.12, 3, z * 0.12], 1) < -0.08) continue; rows.push(row([x, y, z], between(0.9, 2.1), TAU * random(), 1, between(-0.3, 0.3))); }
        for (let i = 0; i < 260; i++) { const x = x0 - between(9, 46), z = between(z0 - 34, z1 + 34), y = Y + between(-13, 5) * smooth(6, 16, x0 - x); if (fine([x * 0.1, y * 0.15, z * 0.1], 1) < 0.02) continue; rows.push(row([x, y, z], between(0.8, 2), TAU * random(), 1, between(-0.4, 0.4))); }
        // (And all round, a long way off, so that no one sees out of it.)
        for (let i = 0; i < 620; i++) { const a = TAU * random(), r = between(55, 105), zm = (z0 + z1) / 2, far = (z1 - z0) / 2; rows.push(row([x0 + r * Math.cos(a), floor + between(0, 30) * random() ** 0.7 + 2, zm + (r + far) * Math.sin(a)], between(2.2, 4.6), TAU * random(), 1.2)); }
        many('leaves', spray(5 + 13 * s, 190, 0.42), rows, { twoSided: true });
        const under = []; for (let i = 0; i < 420; i++) { const x = x0 + between(-55, 40), z = between(z0 - 45, z1 + 45); under.push(row([x, floor + between(0, 1.8), z], between(1.2, 2.6), TAU * random(), 1.1)); } many('floor', spray(91 + 13 * s, 120, 0.6), under, { twoSided: true, castsShadow: false });
    }
    // (Creepers let down from above: long, slack, a leaf here and there.)
    { const T = stuff(); for (let i = 0; i < 26; i++) { const x = x0 - between(3.4, 16), z = between(z0 - 10, z1 + 10), y = Y + between(5, 10), long = between(7, 16), sway = between(0.2, 1.2), a = TAU * random(); if (boughs.some((b) => Math.abs(b.at[2] - z) < 0.5)) continue; const line = (u) => [x + sway * Math.sin(2.4 * u + a) * u, y - long * u, z + sway * Math.cos(2 * u + a) * u, 0.03]; T.tube(line, 40, 5, undefined, i); for (let e = 0; e < long * 2; e++) { const u = random(), q = TAU * random(); T.leaf(line(u).slice(0, 3), [Math.cos(q), -0.8, Math.sin(q)], [Math.sin(q), 0.6, 0.3], between(0.18, 0.3), 0.3, hue(), 0, 1); } } hooked(scene.createMesh({ name: 'creepers', data: T.mesh(), roughness: 0.85, metallic: 0, twoSided: true })); }
    const under = scene.createMesh({ name: 'under', mesh: 'plane', halfW: 260, halfD: 260, color: '#141a0c', roughness: 1 }); under.setPosition(x0, floor, (z0 + z1) / 2); nodes.push(under);
    let then = 0;
    return {
        land: null, air: { groundAlbedo: [0.03, 0.05, 0.02], mieScattering: [0.0058, 0.0062, 0.0056], mieAbsorption: [0.0002, 0.0002, 0.0004], mieScaleHeight: 40, mieG: 0.75 }, haze: { mode: 'none' },
        draw(t) {
            for (const b of bends) { const f = Math.max(0, t * fps), i = Math.min(b.dips.length / 3 - 2, Math.floor(f)), u = Math.min(1, f - i), d = [0, 1, 2].map((e) => mix(b.dips[3 * i + e], b.dips[3 * i + 3 + e], u)); b.node.setShaderUniform('was', b.was); b.was = [...d, 0]; b.node.setShaderUniform('dip', b.was); }
            for (const q of winds) { q.setShaderUniform('then', then); q.setShaderUniform('time', t); } then = t;
        },
        destroy() { for (const q of nodes) q.destroy(); },
    };
}
