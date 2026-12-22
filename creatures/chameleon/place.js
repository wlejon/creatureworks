// Where the chameleon lives: a mossed bough at the edge of a wet wood, leaves hung about it, the wood behind it a green dark with the day coming
// through in places. And the fly. Five times as large as life, as it is.
import { V, facing, mul, random, rx, ry, rz, smooth } from '../../bodies/vec.js';
import { SEAT, TIMES, bough, thick } from './motion.js';

const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}`;
const BARK = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let p = v.v0.xyz;
    let deep = v.color.x;
    let grain = n3(vec3<f32>(p.x * 150.0, p.y * 150.0, p.z * 26.0));
    let fine = n3(p * 620.0);
    var c = mix(vec3<f32>(0.030, 0.021, 0.014), vec3<f32>(0.200, 0.150, 0.105), deep) * (0.65 + 0.7 * grain) * (0.8 + 0.4 * fine);
    // Pale crusts of lichen; moss where it is wettest, along its top.
    let crust = smoothstep(0.60, 0.66, n3(p * 26.0 + vec3<f32>(7.0)) + 0.10 * (n3(p * 130.0) - 0.5));
    c = mix(c, vec3<f32>(0.36, 0.42, 0.33) * (0.7 + 0.5 * fine), 0.8 * crust * smoothstep(0.25, 0.6, deep));
    c = mix(c, vec3<f32>(0.055, 0.105, 0.016) * (0.55 + 0.9 * fine), v.color.y);
    o.base_color = c;
    let b = vec3<f32>(n3(p * 520.0), n3(p * 520.0 + vec3<f32>(20.0)), n3(p * 520.0 + vec3<f32>(50.0))) - vec3<f32>(0.5);
    o.normal = normalize(s.normal + b * (0.35 + 0.5 * v.color.y));
    o.roughness = 0.82;
    o.specular = 0.5;
    return o;
}`;
const LEAF = `
module hook;
import mesh;
${NOISE}
struct Params { which: f32, dips: f32, draws: f32 }
@binding(4, 0) var params: uniform<Params>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    // Each stirs on its stalk. (And the one the fly sat on, as that is torn off it.)
    let k = (v.instance_index as f32) * 1.7;
    let its = 1.0 - min(abs((v.instance_index as f32) - params.which), 1.0);
    let m = its * v.uv.y * v.uv.y * vec3<f32>(0.0, params.dips, params.draws) + v.uv.y * v.uv.y * 0.020 * vec3<f32>(sin(v.time * 1.1 + k), sin(v.time * 1.7 + 2.0 * k), 0.4 * sin(v.time * 1.3 + 3.0 * k));
    o.pos = v.pos + m; o.world_pos = v.world_pos + m;
    o.v0 = vec4<f32>(v.uv, k, 0.0);
    o.v1 = v.instance_color;
    return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let u = v.v0.y; let x = v.v0.x; let a = abs(x);
    // A pale midrib, side veins curving up from it, a quilting between them.
    let rib = smoothstep(0.045, 0.015, a);
    let q = u * 11.0 - a * (2.0 + 2.2 * a) + 0.5 * step(x, 0.0);
    let side = abs(fract(q) - 0.5) * 2.0;
    let vein = smoothstep(0.86, 0.97, side) * smoothstep(1.0, 0.75, a);
    let blotch = n3(vec3<f32>(x * 3.0, u * 9.0, v.v0.z));
    var c = mix(vec3<f32>(0.020, 0.085, 0.014), vec3<f32>(0.055, 0.170, 0.024), blotch) * v.v1.rgb;
    c = mix(c, vec3<f32>(0.18, 0.28, 0.08), 0.45 * vein + 0.8 * rib);
    c = mix(c, vec3<f32>(0.20, 0.12, 0.03), smoothstep(0.80, 0.95, n3(vec3<f32>(x * 9.0, u * 26.0, v.v0.z + 5.0)) + 0.25 * smoothstep(0.85, 1.0, a)) * 0.7);
    o.base_color = c;
    let t = normalize(v.tangent.xyz + vec3<f32>(1e-5, 0.0, 0.0));
    o.normal = normalize(s.normal + t * (0.25 * sign(x) * (side - 0.5) * smoothstep(0.0, 0.2, a)));
    o.roughness = 0.44 + 0.12 * blotch;
    o.leaf = 1.0;
    o.subsurface = 0.75;
    return o;
}`;
const WOOD = `
module hook;
import mesh;
${NOISE}
struct Params { white: f32 }
@binding(4, 0) var params: uniform<Params>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.normal, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    // All of it far out of focus: masses of leaf, darker below, the day coming through between them higher up.
    let d = -normalize(v.v0.xyz);
    let big = n3(d * 5.0 + vec3<f32>(3.0)); let mid = n3(d * 13.0); let small = n3(d * 34.0);
    let up = d.y;
    var c = mix(vec3<f32>(0.010, 0.026, 0.014), vec3<f32>(0.075, 0.150, 0.035), smoothstep(0.25, 0.8, 0.5 * big + 0.3 * mid + 0.2 * small + 0.35 * up));
    let gap = smoothstep(0.69, 0.84, 0.36 * mid + 0.44 * small + 0.28 * big + 0.36 * up);
    c = mix(c, vec3<f32>(0.50, 0.62, 0.26), gap);
    // The sky through single holes in it: small bright points, each a round light once it is out of focus.
    let cell = d * 26.0; let id = floor(cell); let at = vec3<f32>(h31(id), h31(id + vec3<f32>(17.0)), h31(id + vec3<f32>(41.0))) * 0.5 + vec3<f32>(0.25);
    let hole = smoothstep(0.17, 0.10, length(fract(cell) - at)) * step(0.80, h31(id + vec3<f32>(5.0))) * smoothstep(-0.35, 0.2, up);
    c = c + vec3<f32>(1.9, 2.1, 1.1) * hole;
    c = c + vec3<f32>(0.30, 0.34, 0.10) * smoothstep(0.55, 0.9, big) * smoothstep(-0.25, 0.35, up) * 0.35;
    o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0;
    o.emissive = c * params.white;
    return o;
}`;
const FLY = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let e = -normalize(v.world_pos); let k = 1.0 - max(dot(normalize(v.normal), e), 0.0);
    o.base_color = v.color.rgb;
    if (v.color.a < 0.5) { o.metallic = 0.9; o.roughness = 0.28; o.base_color = mix(vec3<f32>(0.06, 0.42, 0.16), vec3<f32>(0.10, 0.20, 0.62), k); }
    return o;
}`;

/** The bough, its bark in ridges, moss along it. */
function wood(scene) {
    const rnd = random(4), h = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const n2 = (x, y, wrap) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, f = (t) => t * t * (3 - 2 * t), at = (i, j) => h(((X + i) % wrap + wrap) % wrap, Y + j + 1000, 3); return (at(0, 0) * (1 - f(a)) + at(1, 0) * f(a)) * (1 - f(b)) + (at(0, 1) * (1 - f(a)) + at(1, 1) * f(a)) * f(b); };
    const P = [], C = [], I = [], tube = (path, wide, ring, step, knobs) => { const L = path.length, from = P.length / 3; for (let i = 0; i < L; i++) { const t = V.unit(V.sub(path[Math.min(L - 1, i + 1)], path[Math.max(0, i - 1)])), F = facing(t); for (let j = 0; j <= ring; j++) { const g = j / ring * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g), z = i * step, r0 = wide(i / (L - 1), i);
        const ridge = 1 - Math.abs(2 * n2(j / ring * 16, z * 9, 16) - 1), small = n2(j / ring * 40, z * 34, 40), moss = smooth(0.42, 0.66, n2(j / ring * 6 + 50, z * 3.5, 6) * 0.7 + 0.45 * s) * knobs, fuzz = moss * (0.35 + 0.65 * h(i, j, 8)), r = r0 * (1 + 0.10 * (ridge ** 2 - 0.6) + 0.05 * (small - 0.5)) + 0.0045 * fuzz;
        P.push(...V.add(path[i], V.add(V.mul([F[0], F[3], F[6]], c * r), V.mul([F[1], F[4], F[7]], s * r)))); C.push(ridge ** 1.4 * (0.7 + 0.5 * small), moss, 0, 1); if (i + 1 < L && j < ring) { const a = from + i * (ring + 1) + j, d = a + ring + 1; I.push(a, a + 1, d, a + 1, d + 1, d); } } } };
    const Z = []; for (let z = -3.2; z < 4.6; z += 0.0075) Z.push(bough(z)); tube(Z, (_, i) => thick(-3.2 + 0.0075 * i) - 0.0010, 84, 0.0075, 1);
    // Twigs off it, each with where its leaves go.
    const leaves = [], twig = (from, to, sag, r, many, size) => { const path = [], n = 60; for (let i = 0; i <= n; i++) { const u = i / n; path.push(V.add(V.mix(from, to, u), [0.02 * Math.sin(7 * u + from[2]), sag * Math.sin(Math.PI * u) + 0.012 * Math.sin(11 * u), 0.02 * Math.sin(5 * u)])); } tube(path, (u) => r * (1 - 0.72 * u) + 0.0015, 14, 0.02, 0.4); for (let k = 0; k < many; k++) { const u = 0.35 + 0.65 * k / Math.max(1, many - 1), i = Math.min(n - 1, Math.floor(u * n)), t = V.unit(V.sub(path[i + 1], path[i])); leaves.push({ at: path[i], way: V.unit(V.add(V.mul(t, 0.6), V.mul(V.unit(V.cross(t, [0, 1, 0])), k % 2 ? 1 : -1))), size: size * (0.75 + 0.5 * rnd()) }); } };
    const tip = bough(4.3); twig(bough(SEAT[2] - 0.14),[SEAT[0] - 0.42, SEAT[1] + 0.10, SEAT[2] + 0.55], 0.14, 0.017, 5, 0.42); twig(bough(-1.5), [-0.65, 0.95, -0.7], 0.10, 0.016, 7, 0.44); twig(bough(-1.9), [0.45, -0.75, -1.1], 0.0, 0.013, 6, 0.40); twig(bough(3.1), [0.30, 0.95, 3.9], 0.05, 0.014, 7, 0.44); twig(bough(1.0), [-0.55, -0.70, 1.9], 0.0, 0.013, 7, 0.40); twig(tip, [0.2, 0.7, 5.4], 0.1, 0.016, 8, 0.45);
    const n = scene.createMesh({ name: 'bough', data: new Mesh({ positions: new Float32Array(P), colors: new Float32Array(C), indices: new Uint32Array(I), normals: undefined }).computeNormals?.() ?? undefined, positions: new Float32Array(P), colors: new Float32Array(C), indices: new Uint32Array(I), color: [1, 1, 1], roughness: 0.85 }); n.setShader({ module: BARK, file: 'chameleon_bark.bk' });
    return { leaves, bark: n };
}
/** One leaf: +z to its point, +y its face; folded a little along its rib, drooping, drawn out to a drip's tip. */
function leaf() {
    const P = [], U = [], T = [], I = [], L = 26, M = 12; for (let i = 0; i <= L; i++) for (let j = 0; j <= M; j++) { const u = i / L, x = 2 * j / M - 1, w = 0.20 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.9) * (1 - 0.35 * smooth(0.75, 1, u)) + 0.003, wave = 0.012 * Math.sin(17 * u) * Math.abs(x); P.push(x * w, 0.10 * Math.abs(x) * w / 0.2 * (1 - u * 0.5) - 0.24 * u * u + wave, u); U.push(x, u); T.push(1, 0, 0, 1); if (i < L && j < M) { const a = i * (M + 1) + j, d = a + M + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } }
    return { positions: new Float32Array(P), uvs: new Float32Array(U), tangents: new Float32Array(T), indices: new Uint32Array(I) };
}

export function place(scene, { white }) {
    const sun = scene.createLight({ type: 'directional', direction: V.unit([-0.42, -0.74, -0.30]), color: [1, 0.95, 0.84], intensity: 98000, castsShadow: true, name: 'sun' }), rim = scene.createLight({ type: 'directional', direction: V.unit([0.80, -0.35, 0.30]), color: [0.82, 1, 0.72], intensity: 26000, castsShadow: false, name: 'through the leaves' });
    scene.setAtmosphere({ groundAlbedo: [0.10, 0.22, 0.06] }); scene.setBloom({ threshold: 1.2, intensity: 0.25 });
    const dome = scene.createMesh({ name: 'the wood', mesh: 'sphere', radius: 60, twoSided: true, castsShadow: false, roughness: 1 }); dome.setShader({ module: WOOD, file: 'chameleon_wood.bk', uniforms: { white } });
    const { leaves: hung, bark } = wood(scene), rnd = random(9), rows = [], put = (at, way, size, tint, roll = 0) => { const F = mul(facing(way), rz(roll)); rows.push(F[0] * size, F[1] * size, F[2] * size, at[0], F[3] * size, F[4] * size, F[5] * size, at[1], F[6] * size, F[7] * size, F[8] * size, at[2], ...tint, 1); }, tone = () => { const k = 0.7 + 0.7 * rnd(); return [k * (0.8 + 0.7 * rnd()), k, k * (0.6 + 0.6 * rnd())]; };
    for (const l of hung) put(l.at, l.way, l.size, tone(), 0.5 * (rnd() - 0.5));
    // The fly's leaf, level, out over the bough.
    put([SEAT[0] - 0.16, SEAT[1] - 0.004, SEAT[2] + 0.17], V.unit([0.62, 0.10, -0.66]), 0.46, [1.1, 1.15, 0.9], 0);
    // More, thicker the farther back; a few before, near the eye, that are only a blur.
    for (let k = 0; k < 620; k++) { const far = 2.6 + 9 * rnd() ** 1.3, g = rnd() * 6.283, at = [-far, -1.8 + 4.6 * rnd() * (0.6 + 0.12 * far), -5 + 11.5 * rnd()]; put(at, V.unit([Math.cos(g), -0.5 + 0.5 * rnd(), Math.sin(g)]), 0.36 + 0.40 * rnd(), tone(), 1.4 * (rnd() - 0.5)); }
    const n = scene.createInstancedMesh({ name: 'leaves', mesh: (() => { const m = new Mesh(leaf()); m.computeNormals?.(); return m; })(), capacity: rows.length / 16, instances: new Float32Array(rows), twoSided: true, color: [1, 1, 1], roughness: 0.35 }); n.setShader({ module: LEAF, file: 'chameleon_leaf.bk', uniforms: { which: hung.length, dips: 0, draws: 0 } });
    const springs = (t) => { const a = t - TIMES.HIT, b = t - TIMES.OFF, gone = smooth(0, 0.06, a) * (1 - smooth(0, 0.10, b)), w = b > 0 ? Math.exp(-2.0 * b) * Math.sin(2 * Math.PI * 1.5 * b) : 0; n.setShaderUniform('dips', -0.030 * gone * Math.min(1, a / 0.2) + 0.085 * w); n.setShaderUniform('draws', -0.050 * smooth(0, 1, (t - TIMES.HIT) / (TIMES.OFF - TIMES.HIT)) * (b > 0 ? Math.exp(-2.6 * b) * Math.cos(2 * Math.PI * 1.5 * b) : 1)); };

    // The fly.
    const P = [], N = [], C = [], I = [], blob = (at, r, c, K = 14) => { const from = P.length / 3; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const a = i / K * Math.PI, g = j / K * 6.2832, d = [Math.sin(a) * Math.cos(g), Math.cos(a), Math.sin(a) * Math.sin(g)]; P.push(at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2]); N.push(...V.unit([d[0] / r[0], d[1] / r[1], d[2] / r[2]])); C.push(...c); if (i < K && j < K) { const q = from + i * (K + 1) + j, e = q + K + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } };
    blob([0, 0.017, 0.004], [0.0115, 0.0105, 0.0140], [0.02, 0.05, 0.03, 0]); blob([0, 0.0155, -0.020], [0.0125, 0.0110, 0.0165], [0.02, 0.05, 0.03, 0]); blob([0, 0.0165, 0.0205], [0.0085, 0.0080, 0.0065], [0.02, 0.02, 0.02, 1]); for (const s of [1, -1]) blob([0.0062 * s, 0.0185, 0.0215], [0.0055, 0.0068, 0.0058], [0.26, 0.030, 0.015, 1]);
    for (const s of [1, -1]) for (const [z, dz] of [[0.010, 0.013], [0.003, 0.001], [-0.004, -0.013]]) { const a = [0.007 * s, 0.013, z], k = [0.019 * s, 0.017, z + 0.6 * dz], e = [0.026 * s, 0.0005, z + dz]; for (const [p, q] of [[a, k], [k, e]]) for (let i = 0; i <= 16; i++) blob(V.mix(p, q, i / 16), [0.0011, 0.0011, 0.0011],[0.015, 0.013, 0.012, 1], 5); }
    const body = scene.createMesh({ name: 'fly', positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(C), indices: new Uint32Array(I), color: [1, 1, 1], roughness: 0.4 }); body.setShader({ module: FLY, file: 'chameleon_fly.bk' });
    const wing = (s) => { const p = [], i3 = [], K = 16; p.push(0, 0, 0); for (let i = 0; i <= K; i++) { const g = i / K * Math.PI, l = 0.040 * Math.sin(g) ** 0.7; p.push(s * (0.011 * Math.sin(g) + 0.013 * (1 - Math.cos(g)) * Math.sin(g)), 0.0005 * Math.sin(5 * g), -l * (0.55 + 0.45 * Math.sin(g))); if (i < K) i3.push(0, 1 + i, 2 + i); } const w = scene.createMesh({ name: 'fly wing', positions: new Float32Array(p), indices: new Uint32Array(i3), color: [0.55, 0.60, 0.62, 0.35], roughness: 0.12, twoSided: true, castsShadow: false }); return w; }, wings = [wing(1), wing(-1)];
    const quat = (m) => { const w = Math.sqrt(Math.max(1e-9, 1 + m[0] + m[4] + m[8])) / 2; return w > 0.05 ? [(m[7] - m[5]) / (4 * w), (m[2] - m[6]) / (4 * w), (m[3] - m[1]) / (4 * w), w] : [0, 1, 0, 0]; };
    return { destroy() { for (const e of [sun, rim, dome, bark, n, body, ...wings]) e.destroy(); }, fly(q, t) { springs(t); for (const e of [body, ...wings]) e.visible = !!q; if (!q) return; const F = mul(ry(q.yaw + Math.PI), rx(q.beats ? -0.25 : 0)); body.setPosition(...q.at); body.setRotation(...quat(F)); wings.forEach((e, i) => { const s = i ? -1 : 1, G = mul(F, mul(rz(s * (q.beats ? q.beats * 1.1 * Math.sin(t * 900 + i) : 0.10)), ry(s * (q.beats ? -1.2 : -0.28)))); e.setPosition(...V.add(q.at, [F[0] * 0.006 * s + F[1] * 0.0265 + F[2] * 0.004, F[3] * 0.006 * s + F[4] * 0.0265 + F[5] * 0.004, F[6] * 0.006 * s + F[7] * 0.0265 + F[8] * 0.004])); e.setRotation(...quat(G)); }); } };
}
