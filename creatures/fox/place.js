// Where it hunts: a snowed meadow at the end of the day, firs behind, dry grass standing out of the snow. The snow keeps
// what is done to it (prints, the hole it dives into), and what it throws up flies and falls.
import { V, clamp, smooth, random } from './body.js';
import { prints, PLUNGE, HIT, LONG, RATE, shaking } from './motion.js';
const hash = (x, z) => { let n = Math.imul(x, 374761393) + Math.imul(z, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(z - Z); return (hash(X, Z) * (1 - a) + hash(X + 1, Z) * a) * (1 - b) + (hash(X, Z + 1) * (1 - a) + hash(X + 1, Z + 1) * a) * b; };
/** How high the snow lies: level where it hunts, drifted about that, rising to the wood. */
const land = (x, z) => { const d = Math.max(0, Math.hypot(x * 0.8, (z - 2) * 0.55) - 1.0), away = smooth(0, 7, d); return away * (0.55 * (noise(x * 0.16 + 5, z * 0.16) - 0.5) + 0.16 * (noise(x * 0.6, z * 0.6 + 9) - 0.5)) + 1.6 * smooth(-7, -45, x) + 0.010 * (noise(x * 3.1, z * 3.1) - 0.5) * smooth(0, 0.5, Math.abs(x) - 0.1); };

const SNOW = `
module hook;
import mesh;
import scene;
fn h(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 { let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h(i), h(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h(i + vec3<f32>(0.0, 0.0, 1.0)), h(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), w.z);
    return a; }
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.pos, 1.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let p = v.v0.xyz;
    let near = 1.0 - smoothstep(4.0, 14.0, v.cam_dist);
    // Its grain: crystals a few millimetres across, tipped every way.
    let a = vec3<f32>(n3(p * 210.0), n3(p * 210.0 + vec3<f32>(40.0)), n3(p * 210.0 + vec3<f32>(80.0))) - vec3<f32>(0.5);
    let b = vec3<f32>(n3(p * 47.0), 0.5, n3(p * 47.0 + vec3<f32>(31.0))) - vec3<f32>(0.5);
    o.normal = normalize(s.normal + (a * 0.15 + b * 0.11) * near);
    o.base_color = vec3<f32>(0.80, 0.845, 0.90);
    o.roughness = 0.75;
    o.specular = 0.6;
    o.subsurface = 0.0;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    // One crystal in some thousands throws the sun at the eye.
    let p = v.v0.xyz;
    let cell = floor(p * 330.0);
    let r = h(cell);
    if (r > 0.985 && v.cam_dist < 7.0) {
        let t = normalize(vec3<f32>(h(cell + vec3<f32>(3.0)), h(cell + vec3<f32>(5.0)) + 0.35, h(cell + vec3<f32>(9.0))) - vec3<f32>(0.5, 0.0, 0.5));
        let half_way = normalize(s.to_sun - normalize(v.world_pos));
        let g = pow(max(dot(t, half_way), 0.0), 90.0);
        o.emissive = o.emissive + vec3<f32>(1.0, 0.82, 0.62) * g * 60000.0 * (1.0 - smoothstep(3.0, 7.0, v.cam_dist));
        o.glint = 1.0;
    }
    return o;
}`;
const GRAIN = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = vec3<f32>(0.86, 0.90, 0.95); o.roughness = 0.6; o.leaf = 1.0; o.subsurface = 0.8; return o; }`;
const STRAW = `
module hook;
import mesh;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let k = v.color.w * v.color.w; let m = vec3<f32>(sin(v.time * 1.3 + v.pos.x * 5.0 + v.pos.z * 3.0), 0.0, sin(v.time * 1.7 + v.pos.z * 4.0)) * 0.012 * k; o.pos = v.pos + m; o.world_pos = v.world_pos + m; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = v.color.rgb; o.roughness = 0.7; o.subsurface = 0.5; o.snow = 0.0; return o; }`;

function dents(P) {
    // What each print does to the snow about it, once down: a pit with a soft edge and a little thrown-up rim.
    const L = prints.map((q) => ({ ...q, r: q.fore ? 0.026 : 0.024 })), at = [];
    for (const q of L) { const l = []; for (let i = 0; i < P.length / 3; i++) { const dx = P[3 * i] - q.x, dz = (P[3 * i + 2] - q.z - 0.014) * 0.80, d = Math.hypot(dx, dz); if (d > 0.085) continue; const e = d + 0.007 * (noise(P[3 * i] * 90, P[3 * i + 2] * 90) - 0.5); l.push([i, (q.y - 0.018) * (1 - smooth(q.r * 0.75, q.r * 1.75, e)), 0.0065 * Math.exp(-(((e - 0.052) / 0.013) ** 2))]); } at.push(l); }
    const hole = []; for (let i = 0; i < P.length / 3; i++) { const dx = P[3 * i], dz = P[3 * i + 2] - PLUNGE.z, e = Math.hypot(dx * 1.12, dz * 0.80) + 0.035 * (noise(dx * 16 + 50, dz * 16 + 50) - 0.5) + 0.012 * (noise(dx * 60 + 50, dz * 60 + 50) - 0.5); if (e < 0.42) hole.push([i, -0.27 * (1 - smooth(0.055, 0.185, e)), (0.030 + 0.03 * noise(dx * 35 + 9, dz * 35 + 9)) * Math.exp(-(((e - 0.215) / 0.045) ** 2))]); }
    return { L, at, hole };
}

export function winter(scene) {
    const sun = scene.createLight({ type: 'directional', direction: V.unit([0.80, -0.225, -0.46]), color: [1, 1, 1], intensity: 128000, castsShadow: true, name: 'sun' });
    scene.setAtmosphere({ groundAlbedo: [0.75, 0.78, 0.82], turbidity: 2.2 });
    scene.setBloom({ threshold: 1.4, intensity: 0.22, radius: 1.2 });
    // The far snow, let down under the near piece, which is fine enough to take a print.
    const X0 = -0.75, X1 = 0.75, Z0 = -1.3, Z1 = 4.5, sheet = (xs, zs, high) => { const p = [], I = [], w = zs.length; for (const x of xs) for (const z of zs) p.push(x, high(x, z), z); for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < w; j++) { const a = i * w + j; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } return { positions: new Float32Array(p), indices: new Uint32Array(I) }; };
    const span = (a, b, step) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + (b - a) * i / Math.round((b - a) / step)), warp = (n, reach) => Array.from({ length: 2 * n + 1 }, (_, i) => { const u = (i - n) / n; return Math.sign(u) * reach * (0.03 * Math.abs(u) + 0.97 * Math.abs(u) ** 3); });
    const lined = (L, ...at) => [...L.filter((v) => at.every((a) => Math.abs(a - v) > 0.02)), ...at].sort((a, b) => a - b);      // (its lines run along the near piece's edges)
    const far = sheet(lined(warp(130, 90), X0, X1), lined(warp(150, 110).map((z) => z + 1.6), Z0, Z1), (x, z) => land(x, z) - (Math.min(x - X0, X1 - x, z - Z0, Z1 - z) > 1e-6 ? 0.40 : 0));
    // (Lit as the land lies, not as the mesh is let down.)
    far.normals = new Float32Array(far.positions.length); for (let i = 0; i < far.positions.length; i += 3) { const x = far.positions[i], z = far.positions[i + 2], e = 0.04; far.normals.set(V.unit([land(x - e, z) - land(x + e, z), 2 * e, land(x, z - e) - land(x, z + e)]), i); }
    const ground = { color: [0.8, 0.84, 0.9], roughness: 0.75 }, a = scene.createMesh({ name: 'far snow', ...far, ...ground }), near = sheet(span(X0, X1, 0.0095), span(Z0, Z1, 0.0095), land), b = scene.createMesh({ name: 'snow', ...near, ...ground });
    for (const n of [a, b]) n.setShader({ module: SNOW, file: 'snow.bk' });
    const P0 = near.positions.slice(), P = near.positions, marks = dents(P0); let shown = -1;
    const mark = (t) => {
        // (Drawn again only as something is pressed in it: each print takes a tenth of a second to go down.)
        const down = marks.L.map((q) => clamp((t - q.t + 0.05) / 0.09)), dug = clamp((t - HIT + 0.01) / 0.12), key = down.reduce((s, d, i) => s + d * (i + 1.37), 0) + 1000 * dug; if (key === shown) return; shown = key; P.set(P0);
        marks.at.forEach((l, k) => { const d = down[k]; if (d > 0) for (const [i, pit, rim] of l) { P[3 * i + 1] = Math.min(P[3 * i + 1], P0[3 * i + 1] + pit * d); P[3 * i + 1] += rim * d; } });
        if (dug > 0) for (const [i, pit, rim] of marks.hole) P[3 * i + 1] = Math.min(P[3 * i + 1], P0[3 * i + 1] + pit * dug) + rim * dug;
        b.updateMesh({ positions: P, indices: near.indices }, { recomputeNormals: true });
    };

    // Dry grass.
    const rnd = random(11), gp = [], gn = [], gc = [], gi = [];
    const blade = (x, z, tall, lean, dir, w, c) => { const y = land(x, z) - 0.03, n = 6, o = gp.length / 3, side = [Math.cos(dir + 1.57), 0, Math.sin(dir + 1.57)]; for (let i = 0; i <= n; i++) { const u = i / n, r = lean * tall * u * u, k = w * (1 - 0.85 * u); for (const s of [-1, 1]) { gp.push(x + Math.cos(dir) * r + side[0] * k * s, y + tall * (u - 0.22 * lean * u * u), z + Math.sin(dir) * r + side[2] * k * s); gn.push(Math.cos(dir), 0.3, Math.sin(dir)); gc.push(...V.mul(c, 0.55 + 0.6 * u), u); } if (i < n) { const q = o + 2 * i; gi.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
        if (rnd() < 0.35) for (let k = 0; k < 14; k++) { const u = 0.78 + 0.22 * k / 14, r = lean * tall * u * u, q = gp.length / 3, e = 0.011 * (1.1 - (u - 0.78) * 3), g = rnd() * 6.3, bx = x + Math.cos(dir) * r, by = y + tall * (u - 0.22 * lean * u * u), bz = z + Math.sin(dir) * r; gp.push(bx, by, bz, bx + e * Math.cos(g), by + 0.010, bz + e * Math.sin(g), bx + 0.4 * e * Math.cos(g + 0.5), by + 0.016, bz + 0.4 * e * Math.sin(g + 0.5)); for (let m = 0; m < 3; m++) { gn.push(0, 0.5, 1); gc.push(...V.mul(c, 1.15), u); } gi.push(q, q + 1, q + 2); } };
    for (let k = 0; k < 190; k++) { const x = k < 26 ? 0.55 + rnd() * 0.9 : -0.7 - 13 * rnd() ** 1.6, z = -4 + 13 * rnd(); if (k < 26 && z > 0.6 && z < 5.2) continue; const many = 3 + Math.floor(10 * rnd()), tone = V.mix([0.42, 0.29, 0.13], [0.55, 0.42, 0.24], rnd()); for (let m = 0; m < many; m++) blade(x + 0.10 * (rnd() - 0.5), z + 0.10 * (rnd() - 0.5), 0.14 + 0.36 * rnd(), 0.15 + 0.75 * rnd() ** 2, rnd() * 6.3, 0.0012 + 0.0010 * rnd(), tone); }
    scene.createMesh({ name: 'straw', positions: new Float32Array(gp), normals: new Float32Array(gn), colors: new Float32Array(gc), indices: new Uint32Array(gi), twoSided: true, flesh: true, subsurface: 0.5, color: [1, 1, 1] }).setShader({ module: STRAW, file: 'straw.bk' });

    // Firs: whorls of drooping boughs, the snow lying along their backs.
    const fp = [], fc = [], fI = []; { const r = random(5), tri = (p, q, s, c, d, e) => { const o = fp.length / 3; fp.push(...p, ...q, ...s); fc.push(...c, 1, ...d, 1, ...e, 1); fI.push(o, o + 1, o + 2); };
        for (let k = 0; k < 8; k++) { const g = k / 8 * 6.283, h = (k + 1) / 8 * 6.283; tri([0.14 * Math.cos(g), 0, 0.14 * Math.sin(g)], [0, 9, 0], [0.14 * Math.cos(h), 0, 0.14 * Math.sin(h)], [0.05, 0.035, 0.025], [0.05, 0.035, 0.025], [0.05, 0.035, 0.025]); }
        for (let w = 0; w < 30; w++) { const u = w / 30, y = 0.8 + 8.2 * u, long = 2.1 * Math.pow(1 - u, 0.85) + 0.12, n = 11; for (let k = 0; k < n; k++) { const g = (k + r()) / n * 6.283, L = long * (0.75 + 0.45 * r()), c = Math.cos(g), s = Math.sin(g), at = (t, x, up) => [c * L * t - s * x, y - 0.42 * L * t * t + 0.10 * L * t + up, s * L * t + c * x];
            for (let m = 0; m < 9; m++) { const t = 0.12 + 0.88 * m / 9, t2 = t + 0.17, wide = 0.30 * L * (1 - t * 0.8) * (0.7 + 0.6 * r()); for (const e of [-1, 1]) { const snow = r() < 0.62 ? 0.80 : 0.0, C = snow ? [0.74, 0.79, 0.86] : [0.020, 0.036, 0.020], D = [0.016, 0.030, 0.017]; tri(at(t, 0, 0.02), at(Math.min(t2, 1.05), 0, 0.01), at(t2 + 0.10, e * wide, -0.10 * wide - 0.05 * r()), C, C, D); } } } } }
    const fir = new Mesh({ positions: new Float32Array(fp), indices: new Uint32Array(fI), colors: new Float32Array(fc) }); fir.computeFlatNormals?.();
    const T = []; for (let k = 0; k < 150; k++) { const x = -15 - 45 * rnd(), z = -34 + 72 * rnd(), s = 0.65 + 0.75 * rnd(), g = rnd() * 6.3, c = Math.cos(g) * s, n = Math.sin(g) * s; T.push(c, 0, n, x, 0, s * (0.9 + 0.35 * rnd()), 0, land(x, z) - 0.2, -n, 0, c, z, 1, 1, 1, 1); }
    scene.createInstancedMesh({ name: 'firs', mesh: fir, capacity: T.length / 16, instances: new Float32Array(T), twoSided: true, color: [1, 1, 1], roughness: 0.9, castsShadow: false, vertexColorTint: true });

    // ── What flies: each bit of snow thrown at a moment, from a place, some way; the air holds the small ones up.
    const bits = [], fling = (t, p, v, size, k) => bits.push({ t, p, v, size, k }), R = () => rnd() - 0.5;
    return {
        /** What is thrown, once its motion is known (its nose, its shoulders by the frame). */
        throws(act) {
            const at = (A, t) => { const f = 3 * Math.round(clamp(t, 0, LONG) * RATE); return [A[f], A[f + 1], A[f + 2]]; };
            for (const q of prints) if (q.t > 0) for (let k = 0; k < 14; k++) fling(q.t + 0.02 * rnd(), [q.x + 0.05 * R(), 0, q.z + 0.05 * R()], [0.5 * R(), 0.3 + 0.5 * rnd(), 0.35 + 0.6 * R()], 0.0010 + 0.0022 * rnd() ** 2, 3);
            for (let k = 0; k < 420; k++) { const s = rnd() < 0.5 ? 1 : -1; fling(6.45 + 0.13 * rnd(), [0.03 * s + 0.05 * R(), 0, 1.76 + 0.06 * R()], [1.3 * R(), 0.5 + 2.0 * rnd(), -0.4 - 1.8 * rnd()], 0.0010 + 0.0040 * rnd() ** 3, 2.5 + 3 * rnd()); }
            for (let k = 0; k < 3600; k++) { const g = 6.283 * rnd(), out = 0.08 + 0.12 * rnd(), fine = rnd() < 0.6, up = (fine ? 1.2 + 2.6 * rnd() : 0.8 + 2.2 * rnd()), side = (0.3 + 1.5 * rnd()); fling(HIT - 0.005 + 0.11 * rnd() ** 1.3, [out * Math.cos(g), -0.01, 3.43 + out * Math.sin(g)], [side * Math.cos(g), up, side * Math.sin(g) + 0.45], fine ? 0.0009 + 0.0014 * rnd() : 0.0018 + 0.0075 * rnd() ** 3, fine ? 4 + 5 * rnd() : 1 + 1.5 * rnd()); }
            for (const [t0, much] of [[7.95, 160], [8.14, 240], [8.32, 240], [8.46, 240], [8.64, 260], [8.85, 180], [9.05, 120]]) for (let k = 0; k < much; k++) { const s = Math.sign(R()); fling(t0 + 0.10 * rnd(), [0.08 * s + 0.08 * R(), 0.01, 3.42 + 0.12 * R()], [s * (0.2 + 1.2 * rnd()), 0.5 + 1.6 * rnd(), -0.7 + 1.3 * rnd()], 0.0012 + 0.0048 * rnd() ** 3, 2 + 4 * rnd()); }
            for (let k = 0; k < 420; k++) { const t = 9.45 + 1.0 * rnd() ** 1.4, n = at(act.nose, t); fling(t, [n[0] + 0.08 * R(), n[1] + 0.05 * R() + 0.02, n[2] - 0.12 * rnd()], [0.2 * R(), -0.1, 0.2 * R()], 0.0010 + 0.0036 * rnd() ** 2, 2 + 3 * rnd()); }
            for (let k = 0; k < 2400; k++) { const t = 10.54 + 0.85 * rnd() ** 1.4, u = rnd(), n = at(act.nose, t), c = at(act.chest, t), p = V.mix([n[0], n[1] + 0.05, n[2] - 0.08], [c[0], c[1] + 0.03, c[2] - 0.08], Math.min(1, u * 1.3)), w = shaking(t), g = 1.4 + 1.9 * rnd(), a = rnd() * 2.2 - 0.5, s = Math.sign(w || 1); fling(t, V.add(p, [0.05 * s, 0.05 * R(), 0.12 * R()]), [s * g * Math.cos(a) * (0.5 + 0.6 * Math.abs(w)), g * Math.sin(a) + 0.5, 0.7 * R()], 0.0008 + 0.0028 * rnd() ** 2.5, 3 + 5 * rnd()); }
            // (A few flakes always in the air.)
            this.flakes = Array.from({ length: 420 }, () => ({ p: [-3.5 + 6 * rnd(), 2.4 * rnd(), -2 + 8 * rnd()], v: 0.05 + 0.10 * rnd(), a: 6.3 * rnd(), size: 0.0007 + 0.0009 * rnd() }));
            const most = bits.length + this.flakes.length; this.list = new Float32Array(16 * most);
            const ico = new Mesh('icosphere' in Mesh ? {} : { positions: new Float32Array([0, 1, 0, 0.94, -0.33, 0, -0.47, -0.33, 0.82, -0.47, -0.33, -0.82, 0.3, 0.6, 0.75, -0.8, 0.5, 0.1]), indices: new Uint32Array([0, 4, 1, 0, 5, 4, 5, 2, 4, 4, 2, 1, 0, 1, 3, 0, 3, 5, 5, 3, 2, 1, 2, 3]) }); ico.computeFlatNormals?.();
            this.grains = scene.createInstancedMesh({ name: 'thrown snow', mesh: ico, capacity: most, instances: this.list, castsShadow: false, twoSided: true, color: [0.86, 0.9, 0.95] }); this.grains.setShader({ module: GRAIN, file: 'grain.bk' }); this.count = bits.length;
        },
        at(t) {
            mark(t); const L = this.list; L.fill(0); let n = 0;
            const put = (x, y, z, s, a) => { const c = Math.cos(a) * s, k = Math.sin(a) * s, o = 16 * n++; L[o] = c; L[o + 2] = k; L[o + 3] = x; L[o + 5] = s; L[o + 7] = y; L[o + 8] = -k; L[o + 10] = c; L[o + 11] = z; L[o + 12] = L[o + 13] = L[o + 14] = L[o + 15] = 1; };
            for (let i = 0; i < bits.length; i++) { const b = bits[i], s = t - b.t; if (s < 0 || s > 3) continue; const k = b.k, e = (1 - Math.exp(-k * s)) / k, y = b.p[1] + (b.v[1] + 9.81 / k) * e - 9.81 * s / k; if (y < -0.012) continue; put(b.p[0] + (b.v[0] + 0.12) * e, y, b.p[2] + b.v[2] * e, b.size, i + 9 * s); }
            for (const f of this.flakes) { const y = ((f.p[1] - f.v * t) % 2.4 + 2.4) % 2.4; put(f.p[0] + 0.05 * Math.sin(0.9 * t + f.a) + 0.03 * t, y, f.p[2] + 0.05 * Math.cos(0.7 * t + f.a), f.size, f.a + t); }
            this.grains.setInstances(L);
        },
        sun,
    };
}
