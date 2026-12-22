// What lives in the octopus's hole: a small moray, of which no more is made than comes out. It lies in the dark there, comes up to look at what feels about over it, bites, and is gone again.
//   moray(scene, add, head) -> { at(t) }       add: place.js's, that gives a mesh its hook; head: what all hooks there begin with
import { V, clamp, facing, keys, mul, random, rx, smooth } from '../../bodies/vec.js';
import { GROUND, HOLE } from './ground.js';
import { WHEN } from './motion.js';
const TAU = 2 * Math.PI, start = () => ({ P: [], C: [], I: [] });

/** A skin through rows [how far ahead, half its width, how high over its middle, how far under it], shut at both ends. of(row, up) -> what a place of it is: [mouth, eye, -, along]. */
function hull(g, rows, of, S = 40) {
    const o = g.P.length / 3, n = rows.length; rows.forEach(([z, w, up, low], j) => { for (let i = 0; i < S; i++) { const a = TAU * i / S, s = Math.sin(a), c = Math.cos(a); g.P.push(w * Math.sign(c) * Math.abs(c) ** 0.9, s > 0 ? up * s : low * -s, z); g.C.push(...of(z, s, j)); if (j) { const k = o + (j - 1) * S, m = (i + 1) % S; g.I.push(k + i, k + m, k + S + i, k + m, k + S + m, k + S + i); } } });
    for (const [j, turn] of [[0, 0], [n - 1, 1]]) { const c = g.P.length / 3, [z, , up, low] = rows[j]; g.P.push(0, (up + low) / 2, z); g.C.push(...of(z, 0, j)); for (let i = 0; i < S; i++) { const a = o + j * S + i, b = o + j * S + (i + 1) % S; if (turn) g.I.push(a, b, c); else g.I.push(b, a, c); } }
}
/** Rows drawn finer, through a smooth way. */
const finer = (rows, n) => { const of = [1, 2, 3].map((e) => keys(...rows.map((r) => [r[0], r[e]]))), a = rows[0][0], b = rows.at(-1)[0]; return Array.from({ length: n + 1 }, (_, k) => { const u = k / n, z = a + (b - a) * (1 - (1 - u) ** 1.8); return [z, ...of.map((f) => f(z))]; }); };
/** Small sharp teeth, all along an edge. s: 1 downward, -1 upward. */
const teeth = (g, side, s) => { const rnd = random(s > 0 ? 3 : 4); for (let k = 0; k < 11; k++) { const z = 0.006 + 0.0205 * k / 11, x = side(z) * 0.86, h = 0.0020 + 0.0014 * rnd(), r = 0.00052; for (const e of [1, -1]) { const o = g.P.length / 3; for (let j = 0; j < 5; j++) { const a = TAU * j / 5; g.P.push(e * x + r * Math.cos(a), 0.0004 * s, z + r * Math.sin(a)); g.C.push(0, 0, 1, 0); } g.P.push(e * x * 0.93, -s * h, z - 0.0006); g.C.push(0, 0, 1, 0); for (let j = 0; j < 5; j++) { const a = o + j, b = o + (j + 1) % 5; if (s > 0) g.I.push(a, b, o + 5); else g.I.push(b, a, o + 5); } } } };
const ball = (g, at, r) => { const A = 24, B = 14, o = g.P.length / 3, way = V.unit([Math.sign(at[0]) * 0.80, 0.42, 0.42]); for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const t = Math.PI * j / B, a = TAU * i / A, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; g.P.push(...V.add(at, V.mul(d, r))); g.C.push(0, 1 + V.dot(d, way), 0, 0); if (j < B && i < A) { const k = o + j * (A + 1) + i; g.I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } };

const UPPER = [[-0.200, 0.0150, 0.0185, -0.0165], [-0.060, 0.0150, 0.0185, -0.0165], [-0.026, 0.0142, 0.0190, -0.0150], [-0.010, 0.0132, 0.0165, -0.0110], [0.000, 0.0118, 0.0135, -0.0040], [0.006, 0.0104, 0.0118, -0.0004], [0.016, 0.0080, 0.0086, 0.0000], [0.025, 0.0055, 0.0062, 0.0002], [0.0300, 0.0032, 0.0040, 0.0008], [0.0312, 0.0010, 0.0026, 0.0014]];
const LOWER = [[-0.010, 0.0112, -0.0010, -0.0110], [0.000, 0.0108, -0.0004, -0.0100], [0.010, 0.0086, -0.0003, -0.0068], [0.020, 0.0058, -0.0003, -0.0045], [0.0265, 0.0034, -0.0004, -0.0030], [0.0285, 0.0010, -0.0008, -0.0020]];
const HOOK = (head) => `${head}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; o.v2 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let q = v.v2.xyz; let n0 = normalize(s.normal); let m = sea::fbm(q * 150.0 + vec3<f32>(4.0)); let f = sea::n3(q * 520.0);
    // (Dark brown, netted with pale lines; within, white and rose; its eyes pale, a black round in each.)
    var c = mix(vec3<f32>(0.085, 0.048, 0.022), vec3<f32>(0.42, 0.30, 0.13), smoothstep(0.045, 0.015, abs(m - 0.47))) * (0.8 + 0.4 * f); c = mix(c, vec3<f32>(0.62, 0.40, 0.36), smoothstep(0.3, 0.9, v.v0.x)); c = mix(c, vec3<f32>(0.85, 0.84, 0.78), step(0.5, v.v0.z)); var rough = 0.42;
    if (v.v0.y > 0.0) { let d = v.v0.y - 1.0; c = mix(vec3<f32>(0.50, 0.34, 0.09), vec3<f32>(0.004), smoothstep(0.70, 0.76, d)); c = mix(c, vec3<f32>(0.03, 0.02, 0.01), smoothstep(0.48, 0.36, d)); rough = 0.12; o.emissive = o.emissive + c * 900.0; o.glint = 1.0; }
    let k = sea::rise(q * 520.0) * (0.12 * step(v.v0.y, 0.0)); o.normal = normalize(n0 - (k - n0 * dot(k, n0))); o.base_color = left(c, v.cam_dist); o.roughness = rough; o.specular = 0.7; o.metallic = 0.0; o.snow = 0.0; return o;
}`;

export function moray(scene, add, head) {
    const B = WHEN.bite, L = WHEN.looks, H = HOLE.at, lip = GROUND(H[0] - 1.7 * HOLE.r, H[1]);
    const up = start(), low = start(); hull(up, finer(UPPER, 60), (z, s) => [z > -0.002 && s < -0.15 ? 1 : 0, 0, 0, z]); hull(low, finer(LOWER, 34), (z, s) => [s > 0.15 ? 1 : 0, 0, 0, z]);
    const edge = keys(...UPPER.map((r) => [r[0], r[1]])), under = keys(...LOWER.map((r) => [r[0], r[1]])); teeth(up, edge, 1); teeth(low, under, -1); for (const e of [1, -1]) ball(up, [e * 0.0060, 0.0068, 0.0125], 0.0027);
    const made = (name, g) => { const m = new Mesh({ positions: Float32Array.from(g.P), colors: Float32Array.from(g.C), indices: Uint32Array.from(g.I) }); m.computeNormals(); const n = add(scene.createInstancedMesh({ name, mesh: m, capacity: 1, instances: new Float32Array(16), color: [1, 1, 1], roughness: 0.4, twoSided: true }), HOOK(head), 'octopus_moray.bk'); n.frustumCulled = false; return n; };
    const parts = [made('moray', up), made('its jaw', low)], put = (n, p, R) => n.setInstances(new Float32Array([R[0], R[1], R[2], p[0], R[3], R[4], R[5], p[1], R[6], R[7], R[8], p[2], 1, 1, 1, 1]));
    // How far its mouth's corner is over the lip (m); how far it leans out, toward the arm; how wide its mouth is.
    const high = keys([0, -0.16], [L - 0.2, -0.16], [L + 0.35, -0.046], [L + 0.60, -0.040], [B - 0.16, -0.042], [B - 0.05, -0.050], [B + 0.07, 0.002], [B + 0.15, 0.006], [B + 0.24, -0.012], [B + 0.42, -0.075], [B + 0.6, -0.16]), leans = keys([0, 0.05], [B - 0.05, 0.10], [B + 0.07, 1.02], [B + 0.15, 1.08], [B + 0.34, 0.15]), gape = keys([0, 0.05], [L + 0.4, 0.05], [L + 0.65, 0.16], [B - 0.1, 0.10], [B + 0.03, 0.95], [B + 0.08, 0.80], [B + 0.13, 0.08], [B + 0.30, 0.22], [B + 0.5, 0.05]);
    return { at(t) { const a = leans(t), h = high(t), w = clamp((h + 0.05) / 0.08), look = 0.10 * Math.sin(2.1 * t) * smooth(L, L + 0.5, t) * (1 - smooth(B - 0.2, B, t)), way = V.unit([-Math.sin(a) + look, Math.cos(a), 0.30 * Math.sin(a) + 0.12]), R = facing(way, [0.15, 0.2, 1]), p = [H[0] + 0.007 + 0.004 * w, lip + h, H[1] - 0.004 + 0.006 * w]; put(parts[0], p, R); put(parts[1], p, mul(R, rx(gape(t)))); } };
}
