// Where the thorny devil lives: red sand, blown into ripples and low dunes, spinifex in hummocks, a line of ants; and now and then a hawk goes
// over, of which only the shadow is seen. Five times as large as life, as it is. The sand keeps the prints of its feet.
//   place(scene) -> { ground (what its rig walks on), high(x, z), printed({ leg, at }, yaw), ants, draw(t), hawk(t | null), destroy() }
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';

const PRINTS = 64;
/** How high the sand is: nearly level where it goes, rising into dunes farther off. */
export const high = (x, z) => { const far = Math.hypot(x, z); return 0.055 * mottle(0.55 * x, 3.1, 0.42 * z) + 0.030 * mottle(1.3 * x + 9, 1.7, 1.1 * z) + 1.9 * smooth(7, 26, far) * (0.55 + 0.75 * mottle(0.085 * x + 2, 5.3, 0.060 * z)); };

const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}`;
const SAND = `
module hook;
import mesh;
${NOISE}
struct Params { prints: f32 }
@binding(4, 0) var params: uniform<Params>;
@binding(4, 14) var prints: read_buffer<vec4<f32>>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, 0.0); return o; }
// The wind's ripples: steep on their lee, running together and parting.
fn ripple(p: vec2<f32>) -> f32 {
    let bend = n3(vec3<f32>(p.x * 0.9, 0.0, p.y * 0.9)) * 5.0 + n3(vec3<f32>(p.x * 3.1, 4.0, p.y * 3.1)) * 1.6;
    let a = fract((p.x * 0.35 + p.y) * 4.6 + bend * 0.42);
    return (smoothstep(0.0, 0.68, a) - smoothstep(0.68, 1.0, a)) * (0.45 + 0.55 * n3(vec3<f32>(p.x * 0.7, 8.0, p.y * 0.7)));
}
// How deep its feet have gone in here, and the rim they raised: a palm and five toes.
fn trodden(p: vec2<f32>) -> f32 {
    var deep = 0.0;
    let n = params.prints as i32;
    for (var i = 0; i < n; i = i + 1) {
        let f = prints[i];
        let d = p - f.xy;
        if (dot(d, d) > 0.0121) { continue; }
        let c = cos(f.z); let s = sin(f.z);
        let q = vec2<f32>(d.x * c - d.y * s, d.x * s + d.y * c);
        let r = length(q);
        var hole = 1.0 - smoothstep(0.018, 0.034, r);
        let a = atan2(q.x * f.w, q.y) - 0.30;
        let toe = abs(fract(a / 0.52 + 0.5) - 0.5) * 0.52 * r;
        hole = max(hole, (1.0 - smoothstep(0.003, 0.010, toe)) * smoothstep(0.054, 0.040, r) * step(abs(a), 1.30) * 0.7);
        let rim = smoothstep(0.022, 0.036, r) * smoothstep(0.066, 0.040, r) * (1.0 - hole) * 0.30;
        deep = max(deep, hole) - rim * (1.0 - deep) * step(deep, 0.2);
    }
    return deep;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let p = v.v0.xz; let far = v.cam_dist;
    let near = 1.0 - smoothstep(3.0, 9.0, far);
    let e = 0.004 + 0.0012 * far;
    let t0 = trodden(p);
    let still = 1.0 - 0.75 * clamp(abs(t0) * 1.5, 0.0, 1.0);
    let r0 = ripple(p);
    let fade = 1.0 - smoothstep(9.0, 30.0, far);
    let dx = 0.0085 * fade * still * (ripple(p + vec2<f32>(e, 0.0)) - r0) - 0.010 * (trodden(p + vec2<f32>(e, 0.0)) - t0);
    let dz = 0.0085 * fade * still * (ripple(p + vec2<f32>(0.0, e)) - r0) - 0.010 * (trodden(p + vec2<f32>(0.0, e)) - t0);
    let g1 = n3(vec3<f32>(p.x, 0.0, p.y) * 420.0); let g2 = n3(vec3<f32>(p.x, 2.0, p.y) * 190.0);
    let big = n3(vec3<f32>(p.x, 1.0, p.y) * 0.8);
    var c = mix(vec3<f32>(0.330, 0.105, 0.032), vec3<f32>(0.500, 0.205, 0.072), 0.35 + 0.45 * r0 + 0.35 * (big - 0.5));
    // Grains, most of them red, some pale, a few black, thickest in the troughs.
    c = c * (1.0 + near * (0.55 * (g1 - 0.5) + 0.35 * (g2 - 0.5)));
    c = mix(c, vec3<f32>(0.62, 0.44, 0.27), near * 0.6 * smoothstep(0.80, 0.90, g1));
    c = mix(c, vec3<f32>(0.05, 0.022, 0.015), near * 0.7 * smoothstep(0.80, 0.90, g2) * (1.0 - 0.6 * r0));
    c = c * (1.0 - 0.30 * clamp(t0, 0.0, 1.0));
    o.base_color = c;
    let grit = (vec3<f32>(g1, 0.0, g2) - vec3<f32>(0.5, 0.0, 0.5)) * 0.55 * near;
    o.normal = normalize(s.normal + vec3<f32>(-dx / e, 0.0, -dz / e) + grit);
    o.roughness = 0.92; o.specular = 0.35; o.metallic = 0.0;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let t = trodden(v.v0.xz); o.sky_visibility = min(o.sky_visibility, 1.0 - 0.45 * clamp(t, 0.0, 1.0)); return o;
}`;
const STRAW = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    let k = (v.instance_index as f32) * 2.3;
    let up = v.uv.y * v.uv.y;
    let m = up * 0.022 * vec3<f32>(sin(v.time * 1.3 + k + v.uv.x * 9.0), 0.0, sin(v.time * 1.9 + 2.0 * k + v.uv.x * 7.0));
    o.pos = v.pos + m; o.world_pos = v.world_pos + m;
    o.v0 = vec4<f32>(v.uv, k, 0.0);
    return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let own = h31(vec3<f32>(v.v0.x * 97.0, v.v0.z, 3.0)); let u = v.v0.y;
    var c = mix(vec3<f32>(0.075, 0.095, 0.032), vec3<f32>(0.42, 0.33, 0.14), smoothstep(0.15, 0.85, u * 0.7 + 0.6 * (own - 0.25)));
    c = mix(c, vec3<f32>(0.22, 0.13, 0.06), step(0.86, own));
    o.base_color = c * (0.7 + 0.5 * own) * mix(0.35, 1.0, smoothstep(0.0, 0.35, u));
    o.roughness = 0.6; o.leaf = 1.0; o.subsurface = 0.4;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.sky_visibility = min(o.sky_visibility, mix(0.25, 1.0, smoothstep(0.0, 0.6, v.v0.y))); return o; }`;

/** One hummock of spinifex: needles out of its middle every way, each bending over a little. uv: (which needle, how far along it). */
function hummock(seed, many) {
    const rnd = random(seed), P = [], N = [], U = [], I = [], K = 4;
    for (let b = 0; b < many; b++) { const g = 2 * Math.PI * rnd(), lie = 0.10 + 1.25 * rnd() ** 0.7, from = [0.20 * Math.cos(g) * rnd(), 0, 0.20 * Math.sin(g) * rnd()], long = (0.75 + 0.75 * rnd()) * (1 - 0.25 * lie), side = [-Math.sin(g), 0, Math.cos(g)], wide = 0.0060 + 0.0035 * rnd(), own = rnd(), at = P.length / 3;
        for (let k = 0; k <= K; k++) { const u = k / K, a = lie + 0.30 * u * u, p = [from[0] + Math.cos(g) * Math.sin(a) * long * u, Math.cos(a) * long * u - 0.02, from[2] + Math.sin(g) * Math.sin(a) * long * u], w = wide * (1 - 0.92 * u), n = V.unit([-Math.cos(g) * Math.cos(a), Math.sin(a) + 0.35, -Math.sin(g) * Math.cos(a)]); for (const s of [1, -1]) { P.push(...V.add(p, V.mul(side, s * w))); N.push(...n); U.push(own, u); } if (k < K) { const q = at + 2 * k; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }
    return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), indices: new Uint32Array(I) });
}
function blobs(list, K = 10) { const P = [], N = [], I = []; for (const [at, r] of list) { const from = P.length / 3; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const a = i / K * Math.PI, g = j / K * 2 * Math.PI, d = [Math.sin(a) * Math.cos(g), Math.cos(a), Math.sin(a) * Math.sin(g)]; P.push(at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2]); N.push(...V.unit([d[0] / r[0], d[1] / r[1], d[2] / r[2]])); if (i < K && j < K) { const q = from + i * (K + 1) + j, e = q + K + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } } return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) }); }
const row = (at, yaw, s, up = 1) => { const c = Math.cos(yaw) * s, n = Math.sin(yaw) * s; return [c, 0, n, at[0], 0, s * up, 0, at[1], -n, 0, c, at[2], 1, 1, 1, 1]; };

/** The ants' line: where one of them is, `s` metres along it. */
const TRAIL = 7, trail = (s) => { const u = ((s % TRAIL) + TRAIL) % TRAIL - TRAIL / 2, x = u, z = 0.12 * Math.sin(1.7 * u) + 0.05 * Math.sin(4.1 * u + 1); return [x, high(x, z), z]; };
export const HUMMOCKS = [[-1.75, -1.25, 0.95], [2.2, -1.7, 1.1], [-2.7, 1.7, 1.15], [3.0, 1.9, 0.9], [0.7, -3.2, 1.2], [-4.6, -0.4, 1.3], [4.9, 0.2, 1.2]];

export function groundOf() { const ground = new bro.creature.Ground(), cell = 0.05, G = 281, H = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) H[j * G + i] = high((i - G / 2) * cell, (j - G / 2) * cell); ground.set('sand', -G / 2 * cell, -G / 2 * cell, cell, G, G, H); return ground; }

export function place(scene) {
    const sun = scene.createLight({ type: 'directional', direction: V.unit([-0.66, -0.52, -0.36]), color: [1, 0.90, 0.76], intensity: 112000, castsShadow: true, name: 'sun' }), made = [sun];
    scene.setAtmosphere({ groundAlbedo: [0.42, 0.17, 0.07] }); scene.setBloom({ threshold: 1.3, intensity: 0.18 });
    // The sand: finely laid near, coarser away.
    const S = [], reach = 60; for (let k = -150; k <= 150; k++) S.push(Math.sign(k) * (Math.abs(k) < 90 ? Math.abs(k) * 0.05 : 4.5 + (reach - 4.5) * ((Math.abs(k) - 90) / 60) ** 2)); const n = S.length, P = new Float32Array(3 * n * n), N = new Float32Array(3 * n * n), I = new Uint32Array(6 * (n - 1) * (n - 1)); let q = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = S[i], z = S[j], o = 3 * (j * n + i); P.set([x, high(x, z), z], o); N.set(V.unit([high(x - 0.04, z) - high(x + 0.04, z), 0.08, high(x, z - 0.04) - high(x, z + 0.04)]), o); if (i + 1 < n && j + 1 < n) { const a = j * n + i; I.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], q); q += 6; } }
    const sand = scene.createMesh({ name: 'sand', positions: P, normals: N, indices: I, color: [1, 1, 1], roughness: 0.92 }), prints = new Float32Array(4 * PRINTS), kept = bro.kernel.createBuffer(prints); sand.setShader({ module: SAND, file: 'moloch_sand.bk', uniforms: { prints: 0 } }); sand.setShaderBuffer('prints', kept); made.push(sand); let many = 0;
    // What its rig walks on: the same, on an even grid.
    const ground = groundOf();
    // Spinifex, near by where it is wanted, farther off anywhere; pebbles.
    const rnd = random(12), rows = HUMMOCKS.map(([x, z, s]) => row([x, high(x, z), z], 6 * rnd(), s)); for (let k = 0; k < 130; k++) { const far = 6.5 + 34 * rnd() ** 1.2, g = 2 * Math.PI * rnd(), x = far * Math.cos(g), z = far * Math.sin(g); rows.push(row([x, high(x, z), z], 6 * rnd(), 0.8 + 0.9 * rnd())); }
    const many2 = (name, mesh, rows, more) => { const m = scene.createInstancedMesh({ name, mesh, capacity: rows.length, instances: new Float32Array(rows.flat()), color: [1, 1, 1], ...more }); made.push(m); return m; };
    many2('spinifex', hummock(3, 1500), rows, { twoSided: true, roughness: 0.6 }).setShader({ module: STRAW, file: 'moloch_straw.bk' });
    many2('pebbles', blobs([[[0, 0.3, 0], [1, 0.62, 0.8]]], 9), Array.from({ length: 260 }, () => { const far = 0.5 + 9 * rnd(), g = 2 * Math.PI * rnd(), x = far * Math.cos(g), z = far * Math.sin(g), s = 0.006 + 0.020 * rnd() ** 3; return row([x, high(x, z) - 0.2 * s, z], 6 * rnd(), s); }), { color: [0.20, 0.075, 0.035], roughness: 0.85 });
    // Ants: three round parts and six legs.
    const legs = []; for (const s of [1, -1]) for (const [z, out] of [[0.004, 0.008], [0, 0], [-0.004, -0.009]]) for (let i = 0; i <= 14; i++) { const u = i / 14; legs.push([[s * (0.003 + 0.013 * u), 0.0075 + 0.006 * Math.sin(Math.PI * Math.min(1, 1.3 * u)) - 0.0075 * u, z + out * u], [0.0008, 0.0008, 0.0008]]); }
    const ANTS = 46, ants = many2('ants', blobs([[[0, 0.0090, 0.0115], [0.0040, 0.0036, 0.0048]], [[0, 0.0085, 0.0015], [0.0028, 0.0030, 0.0062]], [[0, 0.0095, -0.0125], [0.0052, 0.0050, 0.0080]], ...legs], 6), Array.from({ length: ANTS }, () => row([0, -1, 0], 0, 1)), { color: [0.018, 0.009, 0.007], roughness: 0.28 }), eaten = new Map(), way = Array.from({ length: ANTS }, (_, i) => ({ from: TRAIL * (i + 0.7 * rnd()) / ANTS, pace: i % 3 ? 0.075 : -0.068, off: 0.022 * (rnd() - 0.5) }));
    const antAt = (i, t) => { const { from, pace, off } = way[i], s = from + pace * t, a = trail(s), b = trail(s + 0.01 * Math.sign(pace)), d = V.sub(b, a), yaw = Math.abs(d[0]) > 1 ? 0 : Math.atan2(d[0], d[2]); return { at: [a[0], a[1], a[2] + off], yaw: yaw + 0.25 * Math.sin(9 * t + 5 * i) }; };
    // The hawk: a shape high up, between the sun and the sand.
    // (Half of it, from its beak round by the bend of its wing, its five spread fingers and its fanned tail. Each point farther round than the one before it: it is filled from its middle.)
    const wing = [[0, 1.02], [0.07, 1.00], [0.13, 0.92], [0.15, 0.80], [0.19, 0.66], [0.34, 0.60], [0.60, 0.64], [0.88, 0.70], [1.12, 0.68], [1.40, 0.56], [1.70, 0.40], [1.98, 0.27], [2.02, 0.22], [1.55, 0.14], [2.08, 0.08], [2.09, 0.03], [1.55, 0.00], [2.03, -0.11], [2.01, -0.16], [1.50, -0.15], [1.88, -0.27], [1.85, -0.31], [1.42, -0.26], [1.68, -0.38], [1.62, -0.41], [1.35, -0.36], [1.10, -0.33], [0.85, -0.34], [0.60, -0.36], [0.38, -0.38], [0.20, -0.50], [0.17, -0.70], [0.30, -1.28], [0.20, -1.36], [0.10, -1.40], [0, -1.41]], hp = [], hi = []; for (const s of [1, -1]) { const from = hp.length / 3; hp.push(0, 0, 0); for (const [x, z] of wing) hp.push(s * x, 0.12 * x, z); for (let k = 1; k < wing.length; k++) hi.push(from, from + k, from + k + 1); } const hawk = scene.createMesh({ name: 'hawk', positions: new Float32Array(hp), indices: new Uint32Array(hi), twoSided: true, color: [0.05, 0.04, 0.03] }); hawk.visible = false; made.push(hawk);
    return {
        ground, high, sun,
        /** A foot set down: its print, the oldest gone when there are too many. */
        printed({ at, leg }, yaw) { const o = 4 * (many % PRINTS); prints.set([at[0], at[2], yaw, leg < 2 ? 1 : -1], o); many++; kept.write(prints); sand.setShaderUniform('prints', Math.min(many, PRINTS)); },
        clean() { many = 0; eaten.clear(); sand.setShaderUniform('prints', 0); },
        /** The ant nearest a place, and where: { i, at, far }. */
        nearest(p, t) { let best = { far: 1e9 }; for (let i = 0; i < ANTS; i++) { if (eaten.has(i)) continue; const { at } = antAt(i, t), far = V.len(V.sub(at, p)); if (far < best.far) best = { i, at, far }; } return best; }, eat(i, t) { eaten.set(i, t); },
        draw(t) { const all = new Float32Array(16 * ANTS); for (let i = 0; i < ANTS; i++) { const { at, yaw } = antAt(i, t); all.set(row(eaten.has(i) ? [0, -5, 0] : at, yaw, 1), 16 * i); } ants.setInstances(all); },
        /** The hawk over (x, z), going `yaw`: its shadow falls there. null: gone. */
        hawk(at, yaw = 0, bank = 0) { hawk.visible = !!at; if (!at) return; const d = V.unit([-0.66, -0.52, -0.36]), up = 5 / -d[1]; hawk.setPosition(at[0] - d[0] * up, 5 + high(at[0], at[1]), at[1] - d[2] * up); hawk.setRotation(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); },
        destroy() { for (const m of made) m.destroy(); kept.destroy?.(); },
    };
}
