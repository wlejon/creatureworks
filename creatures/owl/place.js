// Where it hunts: a glade among old pines on a still winter morning, the sun low through the falling snow, a dead pine at its edge with one bough left.
// The bough and the ground keep what is done to them; what is shaken, kicked and thrown up flies and falls.
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { CATCH, LONG, OFTEN, RATE, ROUND, RUNS, SHAKE, SNAG } from './motion.js';

const hash = (x, z) => { let n = Math.imul(x, 374761393) + Math.imul(z, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(z - Z); return (hash(X, Z) * (1 - a) + hash(X + 1, Z) * a) * (1 - b) + (hash(X, Z + 1) * (1 - a) + hash(X + 1, Z + 1) * a) * b; };
/** How high the snow lies: over its feet where it goes in, drifted beyond. */
const land = (x, z) => { const d = Math.max(0, Math.hypot(x, z - CATCH) - 1.1), away = smooth(0, 6, d); return 0.036 + 0.012 * (noise(x * 2.3 + 7, z * 2.3) - 0.5) + away * (0.50 * (noise(x * 0.17 + 5, z * 0.17) - 0.45) + 0.14 * (noise(x * 0.7, z * 0.7 + 9) - 0.5)) + 1.2 * smooth(14, 50, Math.abs(x)); };

const NOISE = `
fn h(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 { let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h(i), h(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h(i + vec3<f32>(0.0, 1.0, 0.0)), h(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h(i + vec3<f32>(0.0, 0.0, 1.0)), h(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h(i + vec3<f32>(0.0, 1.0, 1.0)), h(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z); }`;
const SNOW = `
module hook;
import mesh;
import scene;${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.pos, 1.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let near = 1.0 - smoothstep(4.0, 14.0, v.cam_dist);
    let a = vec3<f32>(n3(p * 210.0), n3(p * 210.0 + vec3<f32>(40.0)), n3(p * 210.0 + vec3<f32>(80.0))) - vec3<f32>(0.5);
    let b = vec3<f32>(n3(p * 47.0), 0.5, n3(p * 47.0 + vec3<f32>(31.0))) - vec3<f32>(0.5);
    o.normal = normalize(s.normal + (a * 0.15 + b * 0.12) * near); o.base_color = vec3<f32>(0.80, 0.845, 0.90); o.roughness = 0.75; o.specular = 0.6; o.subsurface = 0.0; return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let cell = floor(p * 330.0); let r = h(cell);
    if (r > 0.985 && v.cam_dist < 7.0) {
        let t = normalize(vec3<f32>(h(cell + vec3<f32>(3.0)), h(cell + vec3<f32>(5.0)) + 0.35, h(cell + vec3<f32>(9.0))) - vec3<f32>(0.5, 0.0, 0.5));
        let g = pow(max(dot(t, normalize(s.to_sun - normalize(v.world_pos))), 0.0), 90.0);
        o.emissive = o.emissive + vec3<f32>(1.0, 0.82, 0.62) * g * 50000.0 * (1.0 - smoothstep(3.0, 7.0, v.cam_dist)); o.glint = 1.0; }
    return o;
}`;
const GRAIN = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.alpha = smoothstep(0.35, 0.7, v.cam_dist); /* (at the glass it would be a tile) */ o.base_color = vec3<f32>(0.86, 0.90, 0.95); o.roughness = 0.6; o.leaf = 1.0; o.subsurface = 0.8; return o; }`;
// Dead wood and bark: grained along its length (uv.y, m), cracked, the snow lying where it faces up and blown on one side.
const WOOD = `
module hook;
import mesh;${NOISE}
struct Params { old: f32 }
@binding(4, 0) var params: uniform<Params>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.world_pos, 1.0); o.v1 = vec4<f32>(v.pos, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let a = v.uv.x * 6.2832; let q = vec3<f32>(cos(a), sin(a), 0.0); let y = v.uv.y;
    // (Dead wood splits along its grain, long and thin; bark breaks into plates.)
    let bent = 0.6 * n3(vec3<f32>(q.x * 2.0, q.y * 2.0, y * 1.5)); let grain = n3(vec3<f32>(q.x * 22.0, q.y * 22.0, y * 3.5 + bent)); let fine = 0.6 * n3(vec3<f32>(q.x * 75.0, q.y * 75.0, y * 13.0)) + 0.4 * n3(p * 420.0);
    let plate = n3(vec3<f32>(q.x * 5.0, q.y * 5.0, y * 5.5) + vec3<f32>(3.0)); let split = n3(vec3<f32>(q.x * 13.0 + bent, q.y * 13.0, y * 1.1 + 5.0));
    let crack = mix(smoothstep(0.10, 0.0, abs(plate - 0.5)), smoothstep(0.70, 0.80, split + 0.12 * (fine - 0.5)), params.old);
    let dead = mix(vec3<f32>(0.115, 0.100, 0.088), vec3<f32>(0.27, 0.25, 0.23), grain * 0.75 + fine * 0.35);
    let bark = mix(vec3<f32>(0.060, 0.042, 0.032), vec3<f32>(0.21, 0.120, 0.070), grain * 0.6 + 0.5 * plate);
    var c = mix(bark, dead, params.old) * (1.0 - 0.75 * crack);
    let b = vec3<f32>(grain - 0.5, 0.0, fine - 0.5);
    o.normal = normalize(s.normal + b * 0.7 - s.normal * dot(b, s.normal) * 0.7);
    let lies = smoothstep(0.42, 0.70, s.normal.y + 0.35 * (fine - 0.5) + 0.25 * (grain - 0.5)) + 0.9 * smoothstep(0.80, 0.90, 0.6 * n3(p * vec3<f32>(9.0, 5.0, 9.0)) + 0.35 * n3(p * 60.0) + 0.20 * n3(p * 260.0) + 0.22 * s.normal.x);
    o.base_color = mix(c, vec3<f32>(0.80, 0.84, 0.90), clamp(lies, 0.0, 1.0)); o.roughness = 0.88; o.specular = 0.3; return o;
}`;

/** A limb through rows of [x, y, z, half its width], its bark lumpy; broken: its end torn. */
function limb(rows, { n = 60, m = 26, lump = 0.10, seed = 1, broken = 0 } = {}) {
    const P = [], U = [], I = []; let y = 0, was = null;
    for (let i = 0; i <= n; i++) {
        const f = i / n * (rows.length - 1), k = Math.min(rows.length - 2, Math.floor(f)), t = f - k, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[clamp(k + e, 0, rows.length - 1)]), at = b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j])))), w = V.unit(V.sub(c, b)), x = V.unit(V.cross(Math.abs(w[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], w)), z = V.cross(w, x);
        if (was) y += V.len(V.sub(at, was)); was = at.slice(0, 3);
        for (let j = 0; j <= m; j++) { const g = j / m * 2 * Math.PI, r = at[3] * (1 + lump * (noise(3 * Math.cos(g) + 9 * seed, 3 * Math.sin(g) + 7 * y) - 0.5) + 0.6 * lump * (noise(9 * Math.cos(g) + 5 * seed, 9 * Math.sin(g) + 3 * y) - 0.5)), torn = broken * smooth(0.86, 1, i / n) * (noise(7 * Math.cos(g) + seed, 7 * Math.sin(g)) - 0.35); P.push(...V.add(V.add(at, V.mul(w, torn)), V.add(V.mul(x, r * Math.cos(g)), V.mul(z, r * Math.sin(g))))); U.push(j / m, y); if (i < n && j < m) { const q = i * (m + 1) + j; I.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } }
    }
    return { positions: new Float32Array(P), uvs: new Float32Array(U), indices: new Uint32Array(I) };
}
/** A fir: whorls of drooping boughs, the snow lying along their backs. */
function fir() {
    const P = [], C = [], I = [], r = random(5), tri = (p, q, s, c, d, e) => { const o = P.length / 3; P.push(...p, ...q, ...s); C.push(...c, 1, ...d, 1, ...e, 1); I.push(o, o + 1, o + 2); }, bark = [0.05, 0.035, 0.025];
    for (let k = 0; k < 8; k++) { const g = k / 8 * 6.283, h = (k + 1) / 8 * 6.283; tri([0.14 * Math.cos(g), 0, 0.14 * Math.sin(g)], [0, 9, 0], [0.14 * Math.cos(h), 0, 0.14 * Math.sin(h)], bark, bark, bark); }
    for (let w = 0; w < 34; w++) { const u = w / 34, y = 0.6 + 8.4 * u, long = 2.1 * Math.pow(1 - u, 0.85) + 0.12, n = 12; for (let k = 0; k < n; k++) { const g = (k + r()) / n * 6.283, L = long * (0.75 + 0.45 * r()), c = Math.cos(g), s = Math.sin(g), at = (t, x, up) => [c * L * t - s * x, y - 0.42 * L * t * t + 0.10 * L * t + up, s * L * t + c * x];
        for (let m = 0; m < 10; m++) { const t = 0.10 + 0.90 * m / 10, t2 = t + 0.16, wide = 0.30 * L * (1 - t * 0.8) * (0.7 + 0.6 * r()); for (const e of [-1, 1]) { const top = r() < 0.66 ? [0.74, 0.79, 0.86] : [0.020, 0.036, 0.020], under = [0.016, 0.030, 0.017]; tri(at(t, 0, 0.02), at(Math.min(t2, 1.05), 0, 0.01), at(t2 + 0.10, e * wide, -0.10 * wide - 0.05 * r()), top, top, under); } } } }
    const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I), colors: new Float32Array(C) }); m.computeFlatNormals?.(); return m;
}

export function glade(scene, act) {
    const sun = scene.createLight({ type: 'directional', direction: V.unit([-0.62, -0.30, -0.72]), color: [1, 0.93, 0.84], intensity: 112000, castsShadow: true, name: 'sun' });
    scene.setAtmosphere({ groundAlbedo: [0.75, 0.78, 0.82], turbidity: 3.0 }); scene.setBloom({ threshold: 1.4, intensity: 0.24, radius: 1.3 });
    const X = 1.7, Z0 = CATCH - 2.6, Z1 = CATCH + 2.6, sheet = (xs, zs, high) => { const p = [], I = [], w = zs.length; for (const x of xs) for (const z of zs) p.push(x, high(x, z), z); for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < w; j++) { const a = i * w + j; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } return { positions: new Float32Array(p), indices: new Uint32Array(I) }; };
    const span = (a, b, step) => { const n = Math.round((b - a) / step); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); }, warp = (n, reach) => Array.from({ length: 2 * n + 1 }, (_, i) => { const u = (i - n) / n; return Math.sign(u) * reach * (0.04 * Math.abs(u) + 0.96 * Math.abs(u) ** 2.6); }), lined = (L, ...at) => [...L.filter((v) => at.every((a) => Math.abs(a - v) > 0.02)), ...at].sort((a, b) => a - b);
    const far = sheet(lined(warp(130, 90), -X, X), lined(warp(170, 90).map((z) => z + 7), Z0, Z1), (x, z) => land(x, z) - (Math.min(x + X, X - x, z - Z0, Z1 - z) > 1e-6 ? 0.45 : 0)); far.normals = new Float32Array(far.positions.length);
    for (let i = 0; i < far.positions.length; i += 3) { const x = far.positions[i], z = far.positions[i + 2], e = 0.05; far.normals.set(V.unit([land(x - e, z) - land(x + e, z), 2 * e, land(x, z - e) - land(x, z + e)]), i); }
    const white = { color: [0.8, 0.84, 0.9], roughness: 0.75 }, a = scene.createMesh({ name: 'far snow', ...far, ...white }), near = sheet(span(-X, X, 0.0125), span(Z0, Z1, 0.0125), land), b = scene.createMesh({ name: 'snow', ...near, ...white }); for (const n of [a, b]) n.setShader({ module: SNOW, file: 'owl_snow.bk' });
    // What its going in does to the snow: a pit with torn sides where its feet and its breast go, a shallow fan where each wing comes down.
    const P0 = near.positions.slice(), P = near.positions, touch = act.touch, marks = []; for (let i = 0; i < P0.length / 3; i++) { const x = P0[3 * i], z = P0[3 * i + 2] - CATCH, e = Math.hypot(x * 0.95, (z + 0.03) * 0.80) + 0.04 * (noise(x * 14 + 50, z * 14 + 50) - 0.5) + 0.014 * (noise(x * 55 + 50, z * 55 + 50) - 0.5); if (e < 0.48) marks.push([i, -0.10 * (1 - smooth(0.075, 0.19, e)), (0.022 + 0.030 * noise(x * 32 + 9, z * 32 + 9)) * Math.exp(-(((e - 0.225) / 0.05) ** 2))]); }
    let shown = -1; const mark = (t) => { const dug = clamp((t - touch + 0.04) / 0.13); if (dug === shown) return; shown = dug; P.set(P0); if (dug > 0) for (const [i, pit, rim] of marks) P[3 * i + 1] += (pit + rim) * dug; b.updateMesh({ positions: P, indices: near.indices }, { recomputeNormals: true }); };

    // The dead pine: its trunk behind the bough's root, broken off; the bough it stands on; stubs of others.
    const wood = (name, mesh, old = 1) => { const n = scene.createMesh({ name, ...mesh, color: [1, 1, 1], roughness: 0.9, castsShadow: true, twoSided: true }); n.setShader({ module: WOOD, file: 'owl_wood.bk', uniforms: { old } }); return n; }, y = SNAG[0] - ROUND, R = ROUND - 0.002;
    // (Its trunk further off than a wing reaches.)
    const S = -0.52, off = (rows) => rows.map(([x, ...r]) => [x + S, ...r]);
    wood('snag', limb(off([[-0.66, -0.4, 0.07, 0.215], [-0.63, 0.5, 0.05, 0.175], [-0.60, 1.5, 0.03, 0.158], [-0.57, 2.4, 0.01, 0.145], [-0.565, 3.05, 0.02, 0.125], [-0.56, 3.35, 0.03, 0.105]]), { n: 150, m: 44, lump: 0.22, seed: 2, broken: 0.5 }));
    wood('bough', limb([[-1.10, y - 0.17, 0.02, 0.066], [-0.80, y - 0.075, 0.02, 0.055], [-0.48, y - 0.022, 0.01, 0.045], [-0.20, y - 0.002, 0, R + 0.003], [0, y, 0, R], [0.12, y, 0, R - 0.001], [0.27, y + 0.02, -0.01, 0.030], [0.42, y + 0.07, -0.03, 0.025], [0.50, y + 0.115, -0.05, 0.022]], { n: 130, m: 30, lump: 0.10, seed: 4, broken: 0.13 }));
    wood('stub', limb(off([[-0.58, 1.75, 0.05, 0.05], [-0.72, 1.86, 0.22, 0.036], [-0.80, 1.95, 0.36, 0.022]]), { n: 50, m: 20, lump: 0.2, seed: 6, broken: 0.10 })); wood('stub 2', limb(off([[-0.57, 2.85, 0.0, 0.045], [-0.40, 3.0, -0.10, 0.030], [-0.30, 3.12, -0.18, 0.016]]), { n: 50, m: 20, lump: 0.2, seed: 8, broken: 0.09 }));
    const rnd = random(23), R1 = () => rnd() - 0.5;
    // Old pines about the glade, near ones and far; firs between and behind them.
    const pine = new Mesh((() => { const l = limb([[0, -0.5, 0, 0.30], [0.02, 1, 0, 0.225], [0.05, 5, 0.03, 0.19], [0.02, 11, 0, 0.14], [0, 18, 0, 0.06]], { n: 90, m: 22, lump: 0.16, seed: 11 }); return l; })()); pine.computeNormals?.();
    const put = (list, x, z, s, tall = s) => { const g = rnd() * 6.283, c = Math.cos(g) * s, n = Math.sin(g) * s; list.push(c, 0, n, x, 0, tall, 0, land(x, z) - 0.1, -n, 0, c, z, 1, 1, 1, 1); }, pines = [], firs = [];
    for (let k = 0; k < 150; k++) { const x = 46 * R1() * 2, z = -32 + 78 * rnd(); if (Math.abs(x) < 4.2 + 0.10 * Math.max(0, z) && z > -5.5) continue; if (Math.hypot(x, z) < 4.6) continue; put(pines, x, z, 0.7 + 0.7 * rnd(), 0.9 + 0.3 * rnd()); }
    for (let k = 0; k < 260; k++) { const x = 55 * R1() * 2, z = -44 + 100 * rnd(); if (Math.abs(x) < 6.5 && z > -11) continue; put(firs, x, z, 0.45 + 0.75 * rnd()); }
    const many = (name, mesh, list, more) => scene.createInstancedMesh({ name, mesh, capacity: list.length / 16, instances: new Float32Array(list), color: [1, 1, 1], roughness: 0.9, ...more });
    many('pines', pine, pines, { castsShadow: true, twoSided: true }).setShader({ module: WOOD, file: 'owl_pine.bk', uniforms: { old: 0 } }); many('firs', fir(), firs, { twoSided: true, castsShadow: false, vertexColorTint: true });

    // ── What flies ───────────────────────────────────────────────────────────
    const bits = [], fling = (t, p, v, size, k) => bits.push({ t, p, v, size, k }), at = (A, t) => { const f = 3 * Math.round(clamp(t, 0, LONG) * RATE); return [A[f], A[f + 1], A[f + 2]]; };
    // (Shaken off it: from its crown, its back and its shoulders, out to whichever side it is swung.)
    for (let k = 0; k < 6500; k++) { const u = rnd(), from = SHAKE[0] + (u < 0.4 ? 0 : RUNS) /* (its head's first) */, t = from + 0.05 + (SHAKE[1] - SHAKE[0] - 2 * RUNS) * 0.9 * rnd() ** 1.25, h = at(act.head, t), c = at(act.chest, t), g = 6.283 * rnd(), out = 0.07 + 0.05 * rnd(), p = u < 0.4 ? [h[0] + 0.08 * Math.cos(g), h[1] + 0.03 + 0.07 * rnd(), h[2] + 0.07 * Math.sin(g)] : [c[0] + out * 1.3 * Math.cos(g), c[1] + 0.13 - 0.25 * rnd(), c[2] - 0.02 + out * Math.sin(g)], s = Math.sign(Math.sin(2 * Math.PI * OFTEN * (t - from))) || 1, v = 0.9 + 1.6 * rnd(); fling(t, p, [s * v * (0.4 + 0.7 * rnd()) + 0.6 * Math.cos(g), 0.3 + 1.1 * rnd(), 0.9 * Math.sin(g)], k % 3 ? 0.0011 + 0.0014 * rnd() : 0.0020 + 0.0065 * rnd() ** 2.5, k % 3 ? 4 + 5 * rnd() : 1.5 + 3 * rnd()); }
    // (Knocked off the bough as it goes.)
    for (let k = 0; k < 420; k++) fling(act.leave - 0.16 + 0.35 * rnd(), [-0.38 + 0.85 * rnd(), SNAG[0] + 0.012, 0.04 * R1()], [0.5 * R1(), 0.2 * rnd(), -0.3 + 0.5 * R1()], 0.0012 + 0.005 * rnd() ** 2.5, 1.5 + 3 * rnd());
    // (Thrown up as it goes in; and swept out from under its wings.)
    for (let k = 0; k < 4200; k++) { const g = 6.283 * rnd(), out = 0.07 + 0.13 * rnd(), fine = rnd() < 0.62, u = fine ? 0.9 + 2.3 * rnd() : 0.6 + 1.9 * rnd(), w = 0.4 + 1.7 * rnd(); fling(touch - 0.005 + 0.13 * rnd() ** 1.3, [out * Math.cos(g), 0.03, CATCH + out * Math.sin(g)], [w * Math.cos(g), u, w * Math.sin(g) + 0.7], fine ? 0.0009 + 0.0014 * rnd() : 0.0017 + 0.0072 * rnd() ** 3, fine ? 4 + 5 * rnd() : 1 + 1.5 * rnd()); }
    for (let k = 0; k < 1600; k++) { const s = Math.sign(R1()), x = 0.15 + 0.50 * rnd(); fling(touch + 0.02 + 0.25 * rnd(), [s * x, 0.045, CATCH - 0.10 + 0.4 * R1()], [s * (0.5 + 1.4 * rnd()), 0.15 + 0.7 * rnd(), 0.8 * R1() + 0.3], 0.0008 + 0.0022 * rnd() ** 2, 4 + 5 * rnd()); }
    // Falling snow: wherever it is looked at from, some way off and near.
    const flakes = Array.from({ length: 5200 }, (_, i) => ({ p: [(i % 3 ? 5 : 12) * R1() * 2, 5.2 * rnd(), -5 + 27 * rnd()], v: 0.55 + 0.35 * rnd(), a: 6.3 * rnd(), size: 0.0028 + 0.0044 * rnd() ** 2 })), most = bits.length + flakes.length, L = new Float32Array(16 * most);
    // (A clot: twenty-sided, no two of its corners as far out.)
    const g = 1.618, corners = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map((p, i) => V.mul(V.unit(p), 0.68 + 0.42 * hash(i, 3)));
    const bit = new Mesh({ positions: new Float32Array(corners.flat()), normals: new Float32Array(corners.flatMap((p) => V.unit(p))), indices: new Uint32Array([0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]) });
    const grains = scene.createInstancedMesh({ name: 'snow in the air', mesh: bit, capacity: most, instances: L, castsShadow: false, twoSided: true, alphaCutoff: 0.12, alphaToCoverage: true, color: [0.86, 0.9, 0.95] }); grains.setShader({ module: GRAIN, file: 'owl_grain.bk' });    return {
        sun, land,
        at(t) {
            mark(t); L.fill(0); let n = 0; const one = (x, y, z, s, a) => { const c = Math.cos(a) * s, k = Math.sin(a) * s, o = 16 * n++; L[o] = c; L[o + 2] = k; L[o + 3] = x; L[o + 5] = s; L[o + 7] = y; L[o + 8] = -k; L[o + 10] = c; L[o + 11] = z; L[o + 12] = L[o + 13] = L[o + 14] = L[o + 15] = 1; };
            for (let i = 0; i < bits.length; i++) { const b = bits[i], s = t - b.t; if (s < 0 || s > 4) continue; const k = b.k, e = (1 - Math.exp(-k * s)) / k, y = b.p[1] + (b.v[1] + 9.81 / k) * e - 9.81 * s / k; if (y < 0.03) continue; one(b.p[0] + (b.v[0] + 0.12) * e, y, b.p[2] + b.v[2] * e, b.size, i + 9 * s); }
            for (const f of flakes) { const y = ((f.p[1] - f.v * t) % 5.2 + 5.2) % 5.2; one(f.p[0] + 0.10 * Math.sin(0.9 * t + f.a) + 0.05 * Math.sin(2.3 * t + 2 * f.a), y, f.p[2] + 0.10 * Math.cos(0.7 * t + f.a), f.size, f.a + 1.4 * t); }
            grains.setInstances(L);
        },
    };
}
