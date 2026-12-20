// Rain, the pool it makes, and the bow after it (a score's `rain`; papers.js paper_rains).
//   rain(scene, read, land (places.js's), { falls, wet, level, wide, bow: keys [[t, to, over]...], drops: [{ t, on: [across, along] (of the sheet) | at: [x, z], size }...] }, { time, middle(t), place(drop, t) -> [x, y, z], sun: [the way its light goes], white (nits), eye() -> where it is seen from }) -> { draw(t), destroy() }
import { held } from "../paper.js";
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, G = 9.81, TAU = 2 * Math.PI;
export function rain(scene, read, land, R, { middle, place, sun, white, eye }) {
    const falls = held(R.falls), wet = held(R.wet), level = held(R.level), wide = held(R.wide), bow = held(R.bow), random = seeded(33), N = 1500, K = 5, M = N / 3, V = 7.5, TOP = 4.2, LEAN = [0.09, -0.05];
    // What falls: a thin bright line each, begun again at the top; and where it comes down, beads thrown up.
    const own = Array.from({ length: N }, () => [9 * random() - 4.5, random(), 9 * random() - 4.5, 0.85 + 0.3 * random(), random()]), rows = new Float32Array(16 * N).fill(1), streaks = scene.createInstancedMesh({ name: 'rain', mesh: new Mesh(needle()), capacity: N, instances: rows, color: [0.8, 0.86, 0.95], roughness: 0.2, emissive: [0.8, 0.88, 1], emissiveIntensity: 0.1 * white, castsShadow: false, restless: true, cullMargin: 9 });
    const marked = R.drops.map((d) => ({ ...d, to: place(d, d.t), thrown: Array.from({ length: 9 }, () => { const a = TAU * random(), v = 0.35 + 0.5 * random(); return [v * Math.cos(a), 0.9 + 0.8 * random(), v * Math.sin(a), 0.003 + 0.0035 * random()]; }) })), B = M + marked.length * 10, beads = new Float32Array(16 * B).fill(1);
    const balls = scene.createInstancedMesh({ name: 'beads', mesh: new Mesh(ball()), capacity: B, instances: beads, color: [0.75, 0.82, 0.9], roughness: 0.08, specular: 1, emissive: [0.8, 0.88, 1], emissiveIntensity: 0.06 * white, castsShadow: false, restless: true, cullMargin: 9 });
    const wrap = (v, n) => v - n * Math.floor(v / n), put = (A, i, x, y, z, r, tall = r, lx = 0, lz = 0) => { const o = 16 * i; A.fill(0, o, o + 12); A[o] = r; A[o + 1] = lx * tall; A[o + 5] = tall; A[o + 9] = lz * tall; A[o + 10] = r; A[o + 3] = x; A[o + 7] = y; A[o + 11] = z; };
    // The bow stands round the way its light goes, over against the sun (nearer about it than a true one is, that it may be seen whole).
    const far = 92, l = Math.hypot(...sun), c = sun.map((v) => far * v / l), P = [], U = [], I = [], m = 160, right = [-c[2], 0, c[0]].map((v) => v / Math.hypot(c[0], c[2])), up = [0, 1, 0]; for (let i = 0; i <= m; i++) for (const e of [0, 1]) { const a = Math.PI * 2 * i / m, r = far * (0.4 + 0.085 * e); P.push(...c.map((v, k) => v + r * (Math.cos(a) * right[k] + Math.sin(a) * up[k]))); U.push(e, i / m); }
    for (let i = 0; i < m; i++) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const arc = scene.createMesh({ name: 'bow', data: new Mesh({ positions: new Float32Array(P), normals: new Float32Array(P.map((_, i) => -c[i % 3] / far)), uvs: new Float32Array(U), indices: new Uint32Array(I) }), color: [1, 1, 1, 0.98], roughness: 1, twoSided: true, castsShadow: false }); arc.setShader({ module: read('viewer/rain.bk'), file: 'rain.bk', uniforms: { bright: 0.55 * white, on: 0 } });
    return {
        draw(t) {
            const k = falls(t), [X, , Z] = middle(t), h = level(t); land.setShaderUniform('rain', [0, 0.9, wide(t), h]); land.setShaderUniform('damp', [wet(t), k, 0, 0]); arc.visible = bow(t) > 0.001; arc.setShaderUniform('on', bow(t));
            own.forEach(([x, y, z, v, s], i) => {
                const beat = y + t * V * v / TOP, n = Math.floor(beat), u = beat - n, j = (k) => { const q = Math.sin(n * 12.9898 + i * 78.233 + k) * 43758.5453; return q - Math.floor(q); }, gx = X + wrap(x + 9 * j(1) - X + 4.5, 9) - 4.5, gz = Z + wrap(z + 9 * j(2) - Z + 4.5, 9) - 4.5, high = TOP * (1 - u), e = eye(), on = s < k && Math.hypot(gx - e[0], gz - e[2]) > 1.7 /* (none right before the eye) */;
                put(rows, i, gx - LEAN[0] * high, high + h, gz - LEAN[1] * high, on ? 0.0016 : 0, on ? 0.15 * v : 0, -LEAN[0], -LEAN[1]);
                if (i < M) { const a = u * TOP / (V * v), w = TAU * s * 7, y = h + (0.9 + 0.5 * j(3)) * a - 0.5 * G * a * a; put(beads, i, gx + 0.35 * Math.cos(w) * a, y, gz + 0.35 * Math.sin(w) * a, on && n > 0 && a < 0.3 && y > h ? 0.0042 : 0); }
            });
            marked.forEach((d, q) => { const u = t - d.t, o = M + 10 * q; put(beads, o, d.to[0], d.to[1] - 6.5 * u, d.to[2], u < 0 && u > -0.7 ? 0.011 : 0, u < 0 && u > -0.7 ? 0.016 : 0); d.thrown.forEach(([x, y, z, r], e) => { const high = d.to[1] + 0.012 + y * u - 0.5 * G * u * u; put(beads, o + 1 + e, d.to[0] + x * u, high, d.to[2] + z * u, u > 0 && high > 0 && u < 0.5 ? r : 0); }); });
            streaks.setInstances(rows); balls.setInstances(beads);
        },
        destroy() { for (const q of [streaks, balls, arc]) q.destroy(); },
    };
}
function needle() { const P = [], I = []; for (const y of [-0.5, 0.5]) for (const [x, z] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]]) P.push(x, y, z); for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; I.push(i, i + 3, j, j, i + 3, j + 3); } return { positions: new Float32Array(P), normals: new Float32Array(P.map((v, i) => (i % 3 === 1 ? 0 : v))), indices: new Uint32Array(I) }; }
function ball() { const P = [], I = [], n = 8, m = 12; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const a = Math.PI * j / n, b = TAU * i / m; P.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const p = new Float32Array(P); return { positions: p, normals: p.slice(), indices: new Uint32Array(I) }; }
