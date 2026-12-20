// The worm of forage.js, and its hole.   worm(scene, read, F (foraging(body))) -> { draw(t), destroy() }
import { facing } from "../bodies/skin.js";
import { fine } from "../bodies/plume.js";
export function worm(scene, read, F) {
    const R = 0.0235, n = 120, m = 14, count = (n + 1) * (m + 1), A = new Float32Array(4 * (F.N + 1)), data = new Float32Array(8 * count), U = new Float32Array(2 * count), rest = new Float32Array(3 * count), up = new Float32Array(3 * count), I = [], modules = { grain: read('lib/look/skins/common.bk') };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const k = j * (m + 1) + i; U.set([j / n, i / m], 2 * k); rest[3 * k + 1] = 0.3 * j / n; up[3 * k + 1] = 1; if (j < n && i < m) I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); }
    const node = scene.createMesh({ name: 'worm', data: new Mesh({ positions: rest, normals: up, uvs: U, indices: new Uint32Array(I) }), roughness: 0.3, metallic: 0, twoSided: true, cullMargin: 6 }), buf = bro.kernel.createBuffer(data.byteLength), look = (kind) => ({ module: read('viewer/worm.bk'), file: 'worm.bk', modules, uniforms: { kind } }); node.setShader(look(0)); node.setShaderBuffer('places', buf);
    // Its hole: a low ring of crumbs about a dark place.
    const P = [], Q = [], rings = 26, round = 64; for (let j = 0; j <= rings; j++) for (let i = 0; i <= round; i++) { const u = j / rings, a = 2 * Math.PI * i / round, r = 0.012 + 0.2 * u, w = fine([6 * Math.cos(a), 3, 6 * Math.sin(a)], 1); P.push(r * Math.cos(a), 0.004 + (0.034 + 0.014 * w) * Math.exp(-(((r - 0.085) / 0.038) ** 2)) * (1 + 0.4 * fine([60 * r * Math.cos(a), 7, 60 * r * Math.sin(a)], 1)) - 0.012 * u, r * Math.sin(a)); }
    for (let j = 0; j < rings; j++) for (let i = 0; i < round; i++) { const a = j * (round + 1) + i, b = a + round + 1; Q.push(a, a + 1, b, a + 1, b + 1, b); }
    const p = new Float32Array(P), q = new Uint32Array(Q), hole = scene.createMesh({ name: 'hole', data: new Mesh({ positions: p, normals: facing(p, q), indices: q }), roughness: 0.9, metallic: 0, twoSided: true, castsShadow: false }); hole.setShader(look(1)); hole.setShaderBuffer('places', buf); hole.position = F.hole;
    const at = (f) => { const i = Math.min(F.N - 1, Math.floor(f)), u = f - i, get = (k, e) => A[4 * Math.max(0, Math.min(F.N, k)) + e]; return [0, 1, 2, 3].map((e) => { const a = get(i - 1, e), b = get(i, e), c = get(i + 1, e), d = get(i + 2, e); return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); }); }, unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    return {
        draw(t) {
            F.worm(t, A); let side = [1, 0, 0]; const C = Array.from({ length: n + 1 }, (_, j) => at(j / n * F.N));
            for (let j = 0; j <= n; j++) {
                const u = j / n, a = C[Math.max(0, j - 1)], b = C[Math.min(n, j + 1)], d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let f = cross(d, side); if (Math.hypot(...f) < 1e-3) f = cross(d, [0, 0, 1]); f = unit(f); side = unit(cross(f, d));
                const r = R * C[j][3] * Math.min(1, Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, u / 0.05)) ** 2)) * 1.0) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.86) / 0.14) ** 2)) * (u > 0.22 && u < 0.34 ? 1.12 : 1) * (0.8 + 0.2 * Math.min(1, u / 0.2));
                for (let i = 0; i <= m; i++) { const q = 2 * Math.PI * i / m, c = Math.cos(q), s = Math.sin(q), o = 8 * (j * (m + 1) + i); for (let e = 0; e < 3; e++) { const w = c * side[e] + s * f[e]; data[o + e] = C[j][e] + r * w; data[o + 4 + e] = w; } }
            }
            buf.write(data);
        },
        destroy() { node.destroy(); hole.destroy(); buf.destroy(); },
    };
}
