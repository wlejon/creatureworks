// Where the pangolin lives: red earth under a marula tree at the end of a dry day, yellow grass, fallen leaves, an ants' crust, and the fruit that falls.
// The earth takes its prints and is dug open; what it digs flies.
//   place(scene) -> { draw(t), destroy() }
import { V, clamp, mul, random, rx, ry, rz, smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';
import { FALLS, HOLE, LONG, STROKES, TIMES, fruit, way } from './motion.js';

const MID = [0, 1.2], clear = (x, z) => { let d = 9; for (let t = -2; t <= LONG; t += 0.5) { const w = way(t); d = Math.min(d, Math.hypot(x - w.x, z - w.z)); } return d; };
/** How high the earth lies: level where it goes, uneven beside that, rising a little far off; the ants' crust before the place it stops at. */
export const high = (x, z) => { const far = Math.hypot(x - MID[0], z - MID[1]), off = smooth(0.10, 0.9, Math.abs(x) + 0.4 * Math.max(0, z - 2.3)), hx = x - HOLE[0], hz = z - HOLE[2] - 0.050, m = Math.hypot(hx * 0.85, hz); return off * (0.030 * mottle(1.9 * x + 3, 0.5, 1.7 * z) + 0.012 * mottle(6.1 * x, 2.5, 5.3 * z)) + 0.0022 * mottle(23 * x, 1.5, 23 * z) + 1.7 * smooth(5, 40, far) * (0.5 + 0.8 * mottle(0.06 * x + 4, 3.3, 0.05 * z)) + (0.030 + 0.010 * mottle(16 * x, 7, 16 * z)) * smooth(0.150, 0.030, m + 0.018 * mottle(12 * x, 4, 12 * z)); };

const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}`;
const EARTH = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.pos, 0.0); o.v1 = v.color; return o; }
/** Its crumbs and clods, as a height. */
fn sloped(p: vec2<f32>, k: f32) -> vec3<f32> {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f); let d = 6.0 * f * (1.0 - f);
    let a = h31(vec3<f32>(i.x, k, i.y)); let b = h31(vec3<f32>(i.x + 1.0, k, i.y)); let c = h31(vec3<f32>(i.x, k, i.y + 1.0)); let e = h31(vec3<f32>(i.x + 1.0, k, i.y + 1.0));
    return vec3<f32>(mix(mix(a, b, w.x), mix(c, e, w.x), w.y), mix(b - a, e - c, w.y) * d.x, mix(c - a, e - b, w.x) * d.y);
}
/** n3 at a whole height k: only its four corners there count. */
fn flat3(x: f32, k: f32, z: f32) -> f32 {
    let p = vec2<f32>(x, z); let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    return mix(mix(h31(vec3<f32>(i.x, k, i.y)), h31(vec3<f32>(i.x + 1.0, k, i.y)), w.x), mix(h31(vec3<f32>(i.x, k, i.y + 1.0)), h31(vec3<f32>(i.x + 1.0, k, i.y + 1.0)), w.x), w.y);
}
/** The slope of smoothstep(a, b, v) where v (its value first) slopes so. */
fn risen(a: f32, b: f32, v: vec3<f32>) -> vec2<f32> { let t = clamp((v.x - a) / (b - a), 0.0, 1.0); return v.yz * (6.0 * t * (1.0 - t) / (b - a)); }
/** Which way they slope: worked out with the height, so that each grain is looked up once. */
fn crumbs(p: vec2<f32>, near: f32, some: f32) -> vec2<f32> { return risen(0.50, 0.95, sloped(p * 70.0, 1.0)) * (0.0013 * 70.0 * smoothstep(0.25, 0.70, some)) + risen(0.55, 0.90, sloped(p * 190.0, 5.0)) * (0.0011 * 190.0) + sloped(p * 520.0, 9.0).yz * (0.00040 * 520.0 * near); }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xz; let near = 1.0 - smoothstep(1.5, 5.0, v.cam_dist); let mid = 1.0 - smoothstep(6.0, 20.0, v.cam_dist);
    let big = flat3(p.x * 0.9, 2.0, p.y * 0.9); let some = flat3(p.x * 5.0, 3.0, p.y * 5.0); let g = flat3(p.x * 420.0, 0.0, p.y * 420.0); let f = flat3(p.x * 150.0, 4.0, p.y * 150.0);
    var c = mix(vec3<f32>(0.235, 0.100, 0.046), vec3<f32>(0.400, 0.205, 0.105), 0.25 + 0.4 * some + 0.35 * big);
    c = c * (0.86 + 0.28 * f) * (1.0 + near * 0.28 * (g - 0.5));
    // Grit, pale and dark; bits of straw and leaf trodden small.
    c = mix(c, vec3<f32>(0.55, 0.42, 0.28), near * 0.35 * smoothstep(0.84, 0.92, g)); c = mix(c, vec3<f32>(0.045, 0.026, 0.018), near * 0.35 * smoothstep(0.82, 0.92, f) * step(0.4, g));
    let turned = sin(some * 9.0); let bit = flat3(p.x * 230.0 + p.y * 170.0 * turned, 8.0, p.y * 60.0 - p.x * 70.0 * turned); c = mix(c, vec3<f32>(0.42, 0.30, 0.15), mid * 0.45 * smoothstep(0.86, 0.93, bit));
    // Dug or trodden: darker, damper, as it is under its crust.
    c = mix(c, c * vec3<f32>(0.50, 0.42, 0.38), v.v1.x);
    o.base_color = c;
    let d = crumbs(p, near, some) * mid;
    o.normal = normalize(s.normal + vec3<f32>(-d.x, 0.0, -d.y) * 0.75); o.roughness = 0.94; o.specular = 0.3; o.metallic = 0.0; return o;
}`;
const STRAW = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let k = (v.instance_index as f32) * 2.3; let up = v.uv.y * v.uv.y; let m = up * 0.020 * vec3<f32>(sin(v.time * 1.1 + k + v.uv.x * 5.0), 0.0, sin(v.time * 1.7 + 2.0 * k + v.uv.x * 7.0)); o.pos = v.pos + m; o.world_pos = v.world_pos + m; o.v0 = vec4<f32>(v.uv, k, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let own = h31(vec3<f32>(v.v0.x * 97.0, v.v0.z, 3.0)); let u = v.v0.y;
    var c = mix(vec3<f32>(0.33, 0.215, 0.085), vec3<f32>(0.62, 0.47, 0.23), smoothstep(0.1, 0.9, 0.6 * u + 0.5 * own)); c = mix(c, vec3<f32>(0.26, 0.13, 0.055), step(0.82, own));
    o.base_color = c * mix(0.45, 1.0, smoothstep(0.0, 0.3, u)); o.roughness = 0.62; o.leaf = 1.0; o.subsurface = 0.55; return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.sky_visibility = min(o.sky_visibility, mix(0.35, 1.0, smoothstep(0.0, 0.5, v.v0.y))); return o; }`;
const LITTER = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, (v.instance_index as f32) * 1.7, 0.0); o.v1 = v.instance_color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let x = v.v0.x; let u = v.v0.y; let q = u * 9.0 - abs(x) * 2.4; let vein = max(smoothstep(0.10, 0.03, abs(x)), 0.6 * smoothstep(0.80, 0.95, abs(fract(q) - 0.5) * 2.0)); let blot = n3(vec3<f32>(x * 3.0, u * 6.0, v.v0.z));
    o.base_color = v.v1.rgb * (0.65 + 0.6 * blot) * mix(1.0, 1.45, vein); o.roughness = 0.7; o.leaf = 1.0; o.subsurface = 0.5; return o;
}`;
const BARK = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.pos, v.color.x); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; let p = v.v0.xyz; let f = n3(p * vec3<f32>(90.0, 40.0, 90.0)); let g = n3(p * 21.0); o.base_color = mix(vec3<f32>(0.055, 0.040, 0.030), vec3<f32>(0.330, 0.265, 0.205), v.v0.w) * (0.6 + 0.6 * f) * (0.8 + 0.4 * g); o.normal = normalize(s.normal + (vec3<f32>(f, g, n3(p * 130.0)) - vec3<f32>(0.5)) * 0.5); o.roughness = 0.9; o.specular = 0.3; return o; }`;
const PEEL = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, v.instance_index as f32, 0.0); o.v1 = vec4<f32>(v.rest, 0.0); return o; }
// (Ripe and fallen: dull ochre and olive, no two alike, bruised brown where they struck and dusty with the red earth they rolled in.)
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let own = v.v0.z; let p = v.v1.xyz; let q = p + vec3<f32>(own * 0.37, own * 0.11, 0.0); let spot = smoothstep(0.62, 0.78, n3(q * 520.0)); let blush = smoothstep(0.30, 0.75, n3(q * 60.0 + vec3<f32>(4.0))); let bruise = smoothstep(0.52, 0.72, n3(q * 95.0 + vec3<f32>(9.0))); let dust = smoothstep(0.40, 0.75, n3(q * 150.0 + vec3<f32>(2.0)));
    var c = mix(vec3<f32>(0.215, 0.200, 0.052), vec3<f32>(0.360, 0.225, 0.050), clamp(blush * 0.7 + 0.45 * fract(own * 0.618 + 0.2), 0.0, 1.0)); c = mix(c, vec3<f32>(0.130, 0.062, 0.026), 0.75 * bruise); c = mix(c, vec3<f32>(0.090, 0.060, 0.025), 0.65 * spot); c = mix(c, vec3<f32>(0.33, 0.165, 0.085), 0.40 * dust); c = mix(c, vec3<f32>(0.075, 0.050, 0.030), smoothstep(0.93, 0.97, normalize(p).y));
    o.base_color = c; o.roughness = mix(0.46, 0.85, max(0.7 * dust, 0.6 * bruise)); o.specular = 0.5; o.subsurface = 0.2; return o;
}`;
export const quat = (m) => { const t = m[0] + m[4] + m[8]; if (t > 0) { const w = Math.sqrt(1 + t) / 2; return [(m[7] - m[5]) / (4 * w), (m[2] - m[6]) / (4 * w), (m[3] - m[1]) / (4 * w), w]; } const i = m[0] > m[4] ? (m[0] > m[8] ? 0 : 2) : m[4] > m[8] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, r = Math.sqrt(Math.max(1e-9, 1 + m[4 * i] - m[4 * j] - m[4 * k])), q = [0, 0, 0, 0]; q[i] = r / 2; q[j] = (m[3 * j + i] + m[3 * i + j]) / (2 * r); q[k] = (m[3 * k + i] + m[3 * i + k]) / (2 * r); q[3] = (m[3 * k + j] - m[3 * j + k]) / (2 * r); return q; };
const row = (F, at, s, c = [1, 1, 1]) => { const k = Array.isArray(s) ? s : [s, s, s]; return [F[0] * k[0], F[1] * k[1], F[2] * k[2], at[0], F[3] * k[0], F[4] * k[1], F[5] * k[2], at[1], F[6] * k[0], F[7] * k[1], F[8] * k[2], at[2], ...c, 1]; };

/** A tuft of dry grass: thin leaves bent over from one foot, and some stalks with an ear of seed. */
function tuft(seed, many) {
    const rnd = random(seed), P = [], N = [], U = [], I = [], K = 6, blade = (from, g, lie, bend, long, wide, own, ear) => { const at = P.length / 3; let p = from, a = lie; for (let k = 0; k <= K; k++) { const u = k / K, side = [-Math.sin(g), 0, Math.cos(g)], w = wide * (1 - 0.9 * u) * (ear && u > 0.7 ? 3.2 * (1.05 - u) / 0.35 + 0.6 : 1), n = V.unit([-Math.cos(g) * Math.cos(a), Math.sin(a) + 0.4, -Math.sin(g) * Math.cos(a)]); for (const s of [1, -1]) { P.push(...V.add(p, V.mul(side, s * w))); N.push(...n); U.push(own, u); } if (k < K) { const q = at + 2 * k; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } a = lie + bend * u * u; p = V.add(p, V.mul([Math.cos(g) * Math.sin(a), Math.cos(a), Math.sin(g) * Math.sin(a)], long / K)); } };
    for (let b = 0; b < many; b++) { const g = 2 * Math.PI * rnd(), r = 0.045 * Math.sqrt(rnd()), ear = rnd() < 0.10; blade([r * Math.cos(g), -0.01, r * Math.sin(g)], g + 0.8 * (rnd() - 0.5), 0.06 + 0.50 * rnd() ** 1.4, (ear ? 0.5 : 1.5) * rnd(), (ear ? 0.42 : 0.14) + 0.22 * rnd(), ear ? 0.0009 : 0.0011 + 0.0012 * rnd(), rnd(), ear); }
    return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), indices: new Uint32Array(I) });
}
/** A dead leaf, curled along its rib and at its end: 1 long. */
function leaf(curl, twist) { const P = [], U = [], I = [], L = 12, M = 6; for (let i = 0; i <= L; i++) for (let j = 0; j <= M; j++) { const u = i / L, x = 2 * j / M - 1, w = 0.27 * Math.sin(Math.PI * u ** 0.85) ** 0.8 + 0.006, a = curl * x + twist * (u - 0.5); P.push(Math.sin(a) * w / Math.max(0.3, curl) * 0.9 + 0.05 * Math.sin(4 * u), (1 - Math.cos(a)) * w * 0.8 + 0.10 * (u - 0.5) ** 2 * 2 + 0.015 * Math.sin(20 * u + 3 * x), u - 0.5); U.push(x, u); if (i < L && j < M) { const q = i * (M + 1) + j, d = q + M + 1; I.push(q, d, q + 1, q + 1, d, d + 1); } } const m = new Mesh({ positions: new Float32Array(P), uvs: new Float32Array(U), indices: new Uint32Array(I) }); m.computeNormals?.(); return m; }
function lump(seed, K, shape) { const P = [], I = []; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const a = i / K * Math.PI, g = (j % K) / K * 2 * Math.PI, d = [Math.sin(a) * Math.cos(g), Math.cos(a), Math.sin(a) * Math.sin(g)], r = shape(d, seed); P.push(d[0] * r, d[1] * r, d[2] * r); if (i < K && j < K) { const q = i * (K + 1) + j, e = q + K + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals?.(); return m; }
/** Wood: a bough along a path, its bark in ridges. */
function bough(path, wide, ring = 40) { const P = [], C = [], I = []; path.forEach((p, i) => { const t = V.unit(V.sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), a = V.unit(V.cross(t, Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), b = V.cross(t, a); for (let j = 0; j <= ring; j++) { const g = (j % ring) / ring * 2 * Math.PI, d = V.add(V.mul(a, Math.cos(g)), V.mul(b, Math.sin(g))), q = V.add(p, V.mul(d, wide)), n = 1 - Math.abs(mottle(q[0] * 1.2 / wide, q[1] * 0.35 / wide, q[2] * 1.2 / wide)); P.push(...V.add(p, V.mul(d, wide * (0.90 + 0.16 * n + 0.06 * mottle(q[0] * 3 / wide, q[1] * 2 / wide, q[2] * 3 / wide))))); C.push(n ** 2, 0, 0, 1); if (i + 1 < path.length && j < ring) { const e = i * (ring + 1) + j, f = e + ring + 1; I.push(e, e + 1, f, e + 1, f + 1, f); } } }); const m = new Mesh({ positions: new Float32Array(P), colors: new Float32Array(C), indices: new Uint32Array(I) }); m.computeNormals?.(); return m; }

export function place(scene) {
    const SUN = V.unit([-0.40, -0.36, -0.62]), made = [], put = (n, module, file) => { if (module) n.setShader({ module, file: `pangolin_${file}.bk` }); made.push(n); return n; };
    made.push(scene.createLight({ type: 'directional', direction: SUN, color: [1, 0.80, 0.56], intensity: 98000, castsShadow: true, name: 'sun' }));
    scene.setAtmosphere({ groundAlbedo: [0.34, 0.20, 0.11], turbidity: 4 }); scene.setBloom({ threshold: 1.3, intensity: 0.20 });
    const rnd = random(21), many = (name, mesh, rows, module, file, more) => put(scene.createInstancedMesh({ name, mesh, capacity: Math.max(1, rows.length), instances: new Float32Array(rows.flat()), color: [1, 1, 1], ...more }), module, file);

    // The earth: finely laid where it goes and digs, coarser away. What is pressed into it and dug out of it is worked out once, each with its moment.
    const line = (a, b, fine, far) => { const L = []; for (let v = a; v <= b + 1e-9; v += fine) L.push(v); let s = fine; for (let v = b; v < far;) { s = Math.min(s * 1.12, 3); v += s; L.push(v); } s = fine; for (let v = a; v > -far;) { s = Math.min(s * 1.12, 3); v -= s; L.unshift(v); } return L; };
    const XS = line(-0.75, 0.50, 0.0095, 70), ZS = line(0.55, 2.55, 0.0095, 70), nx = XS.length, nz = ZS.length, P = new Float32Array(3 * nx * nz), C = new Float32Array(4 * nx * nz), I = new Uint32Array(6 * (nx - 1) * (nz - 1)); let q = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i; P.set([XS[i], high(XS[i], ZS[j]), ZS[j]], 3 * a); C[4 * a + 3] = 1; if (i + 1 < nx && j + 1 < nz) { I.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], q); q += 6; } }
    const P0 = P.slice(), changes = [], change = (t, x, z, reach, fn) => { const l = []; for (let j = 0; j < nz; j++) if (Math.abs(ZS[j] - z) < reach) for (let i = 0; i < nx; i++) if (Math.abs(XS[i] - x) < reach) { const [dy, dark] = fn(XS[i] - x, ZS[j] - z); if (Math.abs(dy) > 1e-5 || dark > 0.01) l.push([j * nx + i, dy, dark]); } changes.push({ t, l }); };
    for (const f of FALLS) change(f.t + 0.05, f.x - 0.050 * Math.sin(f.yaw), f.z - 0.050 * Math.cos(f.yaw), 0.07, (x, z) => { const c = Math.cos(f.yaw), s = Math.sin(f.yaw), a = x * c - z * s, b = x * s + z * c, r = Math.hypot(a / 0.023, b / 0.036), toe = Math.max(0, ...[-0.018, -0.006, 0.006, 0.018].map((e) => 1 - Math.hypot((a - e) / 0.0055, (b - 0.040 + 9 * e * e) / 0.008))); return [-0.0042 * smooth(1.15, 0.75, r) - 0.003 * toe + 0.0016 * bump(r, 1.35, 0.25), 0.40 * smooth(1.15, 0.7, r)]; });
    STROKES.forEach((k, i) => { const g = (i + 1) / STROKES.length, x0 = HOLE[0] + 0.020 * k.side, z0 = HOLE[2] + 0.024 + 0.006 * Math.sin(3 * i); change(k.t + 0.06, x0, z0, 0.12, (x, z) => { const r = Math.hypot(x / 0.034, z / (z < 0 ? 0.090 : 0.058)) + 0.15 * mottle(60 * (x + x0), i, 60 * (z + z0)); return [-0.0075 * smooth(1.1, 0.35, r) * (1.1 - 0.4 * g), 0.45 * smooth(1.25, 0.6, r)]; }); change(k.t + 0.17, HOLE[0] + 0.055 * k.side + 0.02 * Math.sin(7 * i), HOLE[2] - 0.215 + 0.03 * Math.sin(4 * i), 0.09, (x, z) => { const r = Math.hypot(x / 0.055, z / 0.060) + 0.3 * mottle(45 * x, i + 30, 45 * z); return [0.0026 * smooth(1, 0.2, r), 0.28 * smooth(1.1, 0.3, r)]; }); });
    const earth = put(scene.createMesh({ name: 'earth', positions: P, colors: C, indices: I, color: [1, 1, 1], roughness: 0.94 }), EARTH, 'earth'); let shown = null;
    const worked = (t) => { const down = changes.map((c) => clamp((t - c.t) / 0.07)), key = down.join(); if (key === shown) return; shown = key; P.set(P0); for (let i = 0; i < C.length; i += 4) C[i] = 0; changes.forEach((c, k) => { const d = down[k]; if (d > 0) for (const [i, dy, dark] of c.l) { P[3 * i + 1] += dy * d; C[4 * i] = 1 - (1 - C[4 * i]) * (1 - dark * d); } }); earth.updateMesh({ positions: P, colors: C, indices: I }, { recomputeNormals: true }); };

    /** How high the earth lies there as it is by now, dug and trodden (where it is finely laid). */
    const i0 = XS.findIndex((x) => x > -0.7501), j0 = ZS.findIndex((z) => z > 0.5499), now = (x, z) => { const a = i0 + (x + 0.75) / 0.0095, b = j0 + (z - 0.55) / 0.0095, i = Math.floor(a), j = Math.floor(b); if (i < i0 || j < j0 || x > 0.48 || z > 2.53) return high(x, z); const u = a - i, v = b - j, y = (i, j) => P[3 * (j * nx + i) + 1]; return (y(i, j) * (1 - u) + y(i + 1, j) * u) * (1 - v) + (y(i, j + 1) * (1 - u) + y(i + 1, j + 1) * u) * v; };
    // Grass: thick behind it, thin before it, none in its way.
    const grass = [[], []], tuftAt = (x, z, s) => grass[rnd() < 0.5 ? 0 : 1].push(row(ry(6.3 * rnd()), [x, high(x, z), z], [s, s * (0.8 + 0.5 * rnd()), s])); for (let k = 0; k < 2000; k++) { const x = -0.45 - 15 * rnd() ** 1.7, z = -7 + 17 * rnd(); if (clear(x, z) > 0.30 + 0.25 * rnd() && mottle(0.9 * x, 6, 0.9 * z) > -0.45) tuftAt(x, z, 0.75 + 0.85 * rnd()); } for (let k = 0; k < 330; k++) { const x = 0.34 + 4 * rnd() ** 1.2, z = -5 + 12 * rnd(); if (clear(x, z) > 0.30 && !(z > -0.6 && z < 3.6 && x < 2.9)) tuftAt(x, z, 0.6 + 0.8 * rnd()); }
    for (const [x, z, s] of [[-0.42, 0.35, 0.8], [-0.36, 1.05, 0.65], [-0.62, 1.55, 1.0], [0.36, -0.05, 0.55], [-0.50, 2.75, 0.9], [-0.30, 3.10, 1.0], [0.10, 3.0, 0.8], [0.42, 2.85, 0.7]]) if (clear(x, z) > 0.20) tuftAt(x, z, s);
    grass.forEach((g, i) => many('grass', tuft(5 + i, 95), g, STRAW, 'straw', { twoSided: true, roughness: 0.6 }));
    // Dead leaves, twigs, crumbs of earth.
    const tones = [[0.30, 0.150, 0.060], [0.22, 0.105, 0.045], [0.38, 0.230, 0.095], [0.16, 0.085, 0.045], [0.42, 0.290, 0.120]]; for (let v = 0; v < 3; v++) { const L = []; for (let k = 0; k < 420; k++) { const x = -3.2 + 4.6 * rnd(), z = -1.6 + 6 * rnd(), c = clear(x, z), s = 0.030 + 0.034 * rnd(); if (c < 0.05 + 0.13 * rnd() || Math.hypot(x - HOLE[0], z - HOLE[2]) < 0.24 || Math.hypot(x - 0.28, z - HOLE[2] - 0.10) < 0.20) continue; L.push(row(mul(ry(6.3 * rnd()), mul(rx(0.5 * (rnd() - 0.5)), rz(0.6 * (rnd() - 0.5) + (rnd() < 0.3 ? Math.PI : 0)))), [x, high(x, z) + 0.10 * s + 0.002, z], s, V.mul(tones[Math.floor(5 * rnd())], 0.8 + 0.5 * rnd()))); } many('leaves', leaf([0.7, 1.3, 1.9][v], [0.5, 1.1, -0.8][v]), L, LITTER, 'litter', { twoSided: true, roughness: 0.7 }); }
    const crumb = lump(3, 7, (d) => 1 + 0.35 * mottle(1.7 * d[0], 1.7 * d[1] + 4, 1.7 * d[2])), C1 = []; for (let k = 0; k < 1500; k++) { const x = -1.6 + 2.9 * rnd(), z = -0.8 + 4.3 * rnd(), s = 0.0012 + 0.0060 * rnd() ** 5; if (dug(x, z)) continue; C1.push(row(ry(6 * rnd()), [x, high(x, z) + 0.2 * s, z], s, V.mul([0.33, 0.165, 0.085], 0.6 + 0.7 * rnd()))); } const G1 = []; for (let k = 0; k < 6500; k++) { const r = 0.42 * rnd() ** 0.7, g = 6.283 * rnd(), x = HOLE[0] + 0.06 + r * Math.cos(g), z = HOLE[2] + 0.04 + 1.2 * r * Math.sin(g), s = 0.0006 + 0.0018 * rnd() ** 3; if (dug(x, z)) continue; G1.push(row(ry(6 * rnd()), [x, high(x, z) + 0.15 * s, z], s, V.mul([0.36, 0.175, 0.088], 0.65 + 0.6 * rnd()))); } many('grains', lump(3, 4, (d) => 1 + 0.3 * mottle(1.7 * d[0], 1.7 * d[1] + 4, 1.7 * d[2])), G1, null, null, { roughness: 0.95, castsShadow: false }); many('crumbs', crumb, C1, null, null, { roughness: 0.95 });
    const twigs = []; for (let k = 0; k < 90; k++) { const x = -2.6 + 3.9 * rnd(), z = -1.4 + 5.6 * rnd(); if (clear(x, z) < 0.17 || Math.hypot(x - HOLE[0], z - HOLE[2]) < 0.2) continue; twigs.push(row(mul(ry(6.3 * rnd()), rx(0.1 * (rnd() - 0.5))), [x, high(x, z) + 0.003, z], [0.7 + rnd(), 0.7 + rnd(), 0.6 + 1.4 * rnd()], V.mul([0.23, 0.17, 0.13], 0.6 + 0.8 * rnd()))); } many('twigs', bough(Array.from({ length: 9 }, (_, i) => [0.006 * Math.sin(i), 0.0015 * Math.sin(2 * i), -0.05 + 0.0125 * i]), 0.0018, 7), twigs, BARK, 'bark', { roughness: 0.9 });
    // A fallen bough behind it, the tree itself farther back, and the bush beyond.
    const bend = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); put(scene.createMesh({ name: 'bough', data: undefined, ...parts(bough(bend(90, (u) => { const x = -1.05 - 0.25 * Math.sin(2.2 * u), z = 0.35 + 2.7 * u; return [x, high(x, z) + 0.040 + 0.03 * Math.sin(5 * u), z]; }), 0.062, 56)), color: [1, 1, 1], roughness: 0.9 }), BARK, 'bark');
    put(scene.createMesh({ name: 'tree', ...parts(bough(bend(70, (u) => [-3.6 + 0.25 * Math.sin(2 * u), -0.1 + 4.2 * u, 3.7 + 0.3 * u * u]), 0.27, 90)), color: [1, 1, 1], roughness: 0.9 }), BARK, 'bark');
    const bush = (() => { const r = random(8), P = [], N = [], U = [], I = []; for (let k = 0; k < 1500; k++) { const g = 6.283 * r(), a = Math.acos(1 - 1.7 * r()), d = [Math.sin(a) * Math.cos(g), Math.cos(a), Math.sin(a) * Math.sin(g)], q = 0.55 + 0.45 * r() ** 0.5, c = V.mul([d[0] * 1.2, 0.35 + d[1] * 0.75, d[2] * 1.2], q), t = V.unit([r() - 0.5, r() - 0.5, r() - 0.5]), b = V.unit(V.cross(t, d)), s = 0.05 + 0.05 * r(), o = P.length / 3; P.push(...V.add(c, V.mul(t, s)), ...V.add(c, V.mul(b, 0.45 * s)), ...V.sub(c, V.mul(t, s)), ...V.sub(c, V.mul(b, 0.45 * s))); for (let e = 0; e < 4; e++) { N.push(...V.unit(V.add(d, [0, 0.4, 0]))); U.push([0, 1, 0, -1][e], [0, 0.5, 1, 0.5][e]); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), indices: new Uint32Array(I) }); })(), B = []; for (let k = 0; k < 190; k++) { const far = 9 + 42 * rnd(), g = 2 * Math.PI * rnd(), x = far * Math.cos(g), z = MID[1] + far * Math.sin(g), s = 0.7 + 1.6 * rnd(); if (x > 3 && Math.abs(z - 1) < 8) continue; B.push(row(ry(6 * rnd()), [x, high(x, z) - 0.1, z], [s, s * (0.7 + 0.5 * rnd()), s], V.mix([0.115, 0.120, 0.040], [0.235, 0.165, 0.060], rnd()))); } many('bush', bush, B, LITTER, 'litter', { twoSided: true, roughness: 0.7 });

    // The fruit that falls, and some that fell before it.
    const round = lump(1, 34, (d) => 0.0165 * (1 + 0.05 * d[1] - 0.05 * Math.max(0, d[1]) ** 9 + 0.012 * mottle(3 * d[0], 3 * d[1], 3 * d[2]))), it = put(scene.createMesh({ name: 'fruit', ...parts(round), color: [1, 1, 1], roughness: 0.36 }), PEEL, 'peel');
    many('fruits', round, [[-0.42, 1.98, 0.4], [-0.55, 2.35, 2.2], [0.43, 1.35, 1.1], [-0.38, 0.72, 2.9], [0.50, 2.45, 0.2], [-0.9, 1.2, 2]].map(([x, z, a]) => row(mul(ry(a * 2), rx(a)), [x, high(x, z) + 0.0125, z], 0.96, [1, 1, 1])), PEEL, 'peel', { roughness: 0.4 });
    // Ants: three round parts and six legs, over the crust and out of it when it is broken.
    const ant = (() => { const P = [], I = [], blob = (at, r, K = 6) => { const from = P.length / 3; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const a = i / K * Math.PI, g = j / K * 6.2832; P.push(at[0] + r[0] * Math.sin(a) * Math.cos(g), at[1] + r[1] * Math.cos(a), at[2] + r[2] * Math.sin(a) * Math.sin(g)); if (i < K && j < K) { const q = from + i * (K + 1) + j, e = q + K + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } }; blob([0, 1.0, 1.35], [0.45, 0.40, 0.50]); blob([0, 0.95, 0.2], [0.30, 0.32, 0.72]); blob([0, 1.05, -1.4], [0.58, 0.55, 0.90]); for (const s of [1, -1]) for (const z of [0.9, 0, -1]) for (let i = 0; i <= 5; i++) { const u = i / 5; blob([s * (0.3 + 1.2 * u), 0.9 + 0.7 * Math.sin(Math.PI * Math.min(1, 1.3 * u)) - 0.9 * u, 0.3 + z * u * 1.1], [0.10, 0.10, 0.10], 4); } const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals?.(); return m; })();
    const ANTS = 90, who = Array.from({ length: ANTS }, () => ({ g: 6.283 * rnd(), out: 0.02 + 0.10 * rnd(), v: 0.03 + 0.05 * rnd(), late: 5 * rnd(), k: 6 * rnd(), first: rnd() < 0.18 })), ants = many('ants', ant, who.map(() => row(ry(0), [0, -1, 0], 0.0015)), null, null, { color: [0.085, 0.030, 0.014], roughness: 0.3 });
    const antAt = (a, t) => { const age = a.first ? t + 6 : t - TIMES.DIG[0][0] - 0.3 - a.late; if (age < 0) return null; const r = a.first ? a.out + 0.05 * Math.sin(0.4 * age + a.k) : Math.min(0.02 + a.v * age, 0.10 + a.out + 0.04 * Math.sin(0.3 * age + a.k)), g = a.g + 0.6 * Math.sin(0.5 * age + a.k); return [HOLE[0] + r * Math.cos(g) * 1.1, HOLE[2] + 0.045 + r * Math.sin(g)]; };
    // What is thrown: from its hands as it digs, a puff from under each foot, a little where the fruit strikes; dust off it as it shakes.
    const bits = [], R = () => rnd() - 0.5, fling = (t, p, v, size, drag) => bits.push({ t, p, v, size, drag, spin: 6 * rnd(), c: V.mul([0.36, 0.180, 0.090], 0.55 + 0.7 * rnd()) }); for (const s of STROKES) for (let k = 0; k < 46; k++) fling(s.t + 0.05 + 0.09 * rnd(), [HOLE[0] + 0.03 * s.side + 0.03 * R(), 0.022, HOLE[2] - 0.05 - 0.05 * rnd()], [s.side * 0.35 * rnd() + 0.35 * R(), 0.25 + 0.75 * rnd() ** 1.5, -0.35 - 0.95 * rnd()], 0.0007 + 0.0040 * rnd() ** 3.5, 0.6 + 2 * rnd()); for (const f of FALLS) for (let k = 0; k < 9; k++) fling(f.t + 0.02 * rnd(), [f.x + 0.04 * R(), 0.002, f.z - 0.04 + 0.05 * R()], [0.35 * R(), 0.10 + 0.25 * rnd(), 0.35 * R()], 0.0005 + 0.0012 * rnd() ** 2, 4); for (let k = 0; k < 36; k++) { const g = 6.283 * rnd(), p = fruit(TIMES.HIT).at; fling(TIMES.HIT, [p[0], 0.002, p[2]], [0.5 * Math.cos(g) * rnd(), 0.3 + 0.6 * rnd(), 0.5 * Math.sin(g) * rnd()], 0.0006 + 0.0020 * rnd() ** 3, 2); }
    for (let k = 0; k < 420; k++) { const t = TIMES.SHAKE + 0.05 + 0.75 * rnd(), w = way(t), u = rnd(), g = 2.6 * R(); fling(t, [w.x + 0.09 * Math.sin(g), 0.17 + 0.09 * Math.cos(g), w.z + 0.25 - 0.70 * u], [0.9 * Math.sin(g) + 0.3 * R(), 0.35 * rnd() + 0.35 * Math.cos(g), 0.3 * R()], 0.0004 + 0.0011 * rnd() ** 2, 5 + 4 * rnd()); }
    const list = new Float32Array(16 * bits.length), grains = many('thrown', crumb, bits.map(() => row(ry(0), [0, -1, 0], 0.001)), null, null, { roughness: 0.95, castsShadow: true });
    return {
        draw(t) {
            worked(t); const f = fruit(t), h = high(f.at[0], f.at[2]); it.setPosition(f.at[0], f.at[1] + h - 0.0015, f.at[2]); it.setRotation(...quat(mul(rz(0.5), mul(rx(f.roll + 0.8), ry(0.7)))));
            const A = new Float32Array(16 * ANTS); who.forEach((a, i) => { const p = antAt(a, t), n = p && antAt(a, t + 0.05); A.set(row(ry(p && n ? Math.atan2(n[0] - p[0], n[1] - p[1]) : 0), p ? [p[0], now(p[0], p[1]) + 0.0002, p[1]] : [0, -1, 0], 0.00155), 16 * i); }); ants.setInstances(A);
            bits.forEach((b, i) => { const s = t - b.t, o = 16 * i; let y = -1, x = 0, z = 0; if (s > 0) { const k = (1 - Math.exp(-b.drag * s)) / b.drag; x = b.p[0] + b.v[0] * k; z = b.p[2] + b.v[2] * k; y = b.p[1] + (b.v[1] + 9.81 / b.drag) * k - 9.81 / b.drag * s; if (y < b.size * 0.5) { y = b.size > 0.0013 ? b.size * 0.5 : -1; const land = settled(b); x = land[0]; z = land[1]; if (y > 0) y += high(x, z); } } list.set(row(b.F ??= mul(ry(b.spin), rx(2 * b.spin)), [x, y, z], b.size, b.c), o); }); grains.setInstances(list);
        },
        destroy() { for (const n of made) n.destroy(); },
    };
}
/** Whether its hole will be there: nothing loose lies on that, or it would hang in the air once it is dug. */
const dug = (x, z) => Math.hypot((x - HOLE[0]) / 0.066, (z - HOLE[2] - 0.010) / 0.094) < 1;
/** Where a bit comes down. */
const settled = (b) => b.at ??= (() => { let a = 0.001, c = 3; const y = (s) => { const k = (1 - Math.exp(-b.drag * s)) / b.drag; return b.p[1] + (b.v[1] + 9.81 / b.drag) * k - 9.81 / b.drag * s; }; for (let i = 0; i < 24; i++) { const m = (a + c) / 2; if (y(m) > 0) a = m; else c = m; } const k = (1 - Math.exp(-b.drag * a)) / b.drag; return [b.p[0] + b.v[0] * k, b.p[2] + b.v[2] * k]; })();
const bump = (x, at, w) => Math.exp(-(((x - at) / w) ** 2)), parts = (m) => ({ positions: m.positions, normals: m.normals, indices: m.indices, ...(m.colors?.length ? { colors: m.colors } : {}) });
