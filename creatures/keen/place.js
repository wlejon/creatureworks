// Where the keen lives: a lake frozen black and as clear as glass, near the end of a day, snowed hills far round it, the sun low over them. The ice keeps every line that is cut in it.
//   place(scene, act, S) -> { at(t), seen(eye), destroy() }      act: what motion.js baked; S: its ACTS entry (when it breathes)
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { RATE } from './motion.js';
/** The way to the sun. */
export const SUN = V.unit([0.90, 0.215, 0.38]);

const NOISE = `
fn h21(p: vec2<f32>) -> f32 { var q = fract(vec3<f32>(p.x, p.y, p.x) * vec3<f32>(0.1031, 0.1030, 0.0973)); q = q + vec3<f32>(dot(q, q.yzx + vec3<f32>(33.33))); return fract((q.x + q.y) * q.z); }
fn h22(p: vec2<f32>) -> vec2<f32> { return vec2<f32>(h21(p), h21(p + vec2<f32>(37.7, 91.3))); }
fn n2(p: vec2<f32>) -> f32 { let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2<f32>(1.0, 0.0)), w.x), mix(h21(i + vec2<f32>(0.0, 1.0)), h21(i + vec2<f32>(1.0, 1.0)), w.x), w.y); }`;
const ICE = `
module hook;
import mesh;
import scene;
${NOISE}
// How far a place is from the nearest crack of a net of them, and which side of it (its two cells' own number).
fn crack(p: vec2<f32>) -> vec2<f32> {
    let i = floor(p); let f = fract(p); var near = vec2<f32>(0.0); var id = vec2<f32>(0.0); var best = 9.0;
    for (var y = -1; y <= 1; y = y + 1) { for (var x = -1; x <= 1; x = x + 1) { let g = vec2<f32>(x as f32, y as f32); let r = g + h22(i + g) - f; let d = dot(r, r); if (d < best) { best = d; near = r; id = i + g; } } }
    var edge = 9.0; for (var y = -2; y <= 2; y = y + 1) { for (var x = -2; x <= 2; x = x + 1) { let g = vec2<f32>(x as f32, y as f32); let r = g + h22(i + g) - f; let k = r - near; if (dot(k, k) > 0.0001) { edge = min(edge, dot(0.5 * (near + r), normalize(k))); } } }
    return vec2<f32>(edge, h21(id));
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.world_pos.xz + scene::camera.eye_world.xz; let e = -normalize(v.world_pos); let far = v.cam_dist; let near = 1.0 - smoothstep(14.0, 60.0, far); let close = 1.0 - smoothstep(3.0, 12.0, far);
    // How one looks into it: a place so far down is seen that far on.
    let on = -e.xz / sqrt(max(0.78 - (1.0 - e.y * e.y) * 0.55, 0.10)) * 0.75;
    let bend = vec2<f32>(n2(p * 0.7), n2(p * 0.7 + vec2<f32>(9.0))) - vec2<f32>(0.5); let bend2 = vec2<f32>(n2(p * 5.0), n2(p * 5.0 + vec2<f32>(4.0))) - vec2<f32>(0.5);
    var c = mix(vec3<f32>(0.0040, 0.0125, 0.0175), vec3<f32>(0.0075, 0.0260, 0.0320), n2(p * 0.05 + vec2<f32>(3.0))); var white = 0.0; let px = far * 0.0011;
    // Its cracks: sheets of white that go down into it from a line at its face, the great ones far apart, the lesser among them.
    for (var k = 0; k < 6; k = k + 1) { let d = 0.045 * (k as f32); let q = p + on * d; let a = crack((q + bend * 1.5 + bend2 * 0.10) * 0.21); let w = 0.0035 + px; let line = smoothstep(w * 2.2, w * 0.4, a.x / 0.21) * min(1.0, 0.006 / w + 0.25); let here = smoothstep(0.35, 0.75, n2(q * 0.6 + vec2<f32>(k as f32 * 0.13))); white = white + line * mix(0.20 * here, 0.75, step(k as f32, 0.5)); }
    for (var k = 0; k < 4; k = k + 1) { let d = 0.030 * (k as f32); let q = p + on * d; let a = crack((q + bend * 0.5 + bend2 * 0.07) * 0.93); let w = 0.0016 + px; let line = smoothstep(w * 2.0, w * 0.4, a.x / 0.93) * min(1.0, 0.003 / w + 0.1); white = white + line * mix(0.10, 0.38, step(k as f32, 0.5)) * smoothstep(0.45, 0.62, n2(q * 0.33 + vec2<f32>(20.0))) * near; }
    // Breaths of gas that were caught as it froze, one under another like coins.
    for (var k = 0; k < 6; k = k + 1) { let d = 0.05 + 0.065 * (k as f32); let q = (p + on * d) * 2.3; let i = floor(q); let h = h21(i + vec2<f32>(51.0)); if (h > 0.70 && n2(i * 0.19) > 0.50) { let r = 0.10 + 0.24 * fract(h * 71.3 + 0.37 * (k as f32)); let l = length(fract(q) - vec2<f32>(0.5) - 0.20 * (h22(i) - vec2<f32>(0.5))) + 0.02 * n2(q * 9.0); let disc = smoothstep(r, r - 0.03, l); white = white + disc * (0.14 + 0.24 * smoothstep(r - 0.10, r - 0.01, l)) * exp(-0.35 * (k as f32)) * near; } }
    c = mix(c, vec3<f32>(0.62, 0.74, 0.80), clamp(white, 0.0, 0.92));
    // Snow blown over it, caught in long low tongues with the wind, and hoar.
    let t = vec2<f32>(p.x * 0.16, p.y * 0.55); let lie = n2(t + bend * 0.7) * 0.62 + n2(t * 3.1 + vec2<f32>(7.0)) * 0.26 + n2(p * vec2<f32>(2.2, 7.0)) * 0.12; let snow = smoothstep(0.615, 0.665, lie); let dust = smoothstep(0.47, 0.64, lie) * (0.10 + 0.30 * n2(p * vec2<f32>(9.0, 34.0)) * close);
    let grain = n2(p * 260.0); c = mix(c, vec3<f32>(0.70, 0.76, 0.84), dust * 0.55); c = mix(c, vec3<f32>(0.80, 0.85, 0.91) * (0.92 + 0.08 * grain), snow);
    // Old scratches; a face not quite level.
    let old = smoothstep(0.985, 1.0, 1.0 - abs(n2(vec2<f32>(p.x * 1.1 + 0.35 * p.y, p.y * 0.05)) - 0.5) * 2.0) * close; c = mix(c, vec3<f32>(0.5, 0.58, 0.62), 0.14 * old);
    let tip = (vec2<f32>(n2(p * 1.3), n2(p * 1.3 + vec2<f32>(5.0))) - vec2<f32>(0.5)) * 0.010 + (vec2<f32>(n2(p * 11.0), n2(p * 11.0 + vec2<f32>(5.0))) - vec2<f32>(0.5)) * 0.006 * close + (vec2<f32>(n2(p * vec2<f32>(5.0, 16.0)), n2(p * vec2<f32>(5.0, 16.0) + vec2<f32>(8.0))) - vec2<f32>(0.5)) * 0.22 * snow * near + (vec2<f32>(n2(p * vec2<f32>(38.0, 90.0)), n2(p * vec2<f32>(38.0, 90.0) + vec2<f32>(6.0))) - vec2<f32>(0.5)) * 0.17 * snow * close;
    o.normal = normalize(vec3<f32>(tip.x, 1.0, tip.y)); o.base_color = c; o.roughness = mix(0.022 + 0.16 * dust + 0.10 * clamp(white, 0.0, 1.0) + 0.10 * smoothstep(30.0, 200.0, far), 0.72, snow); o.specular = mix(1.0, 0.4, snow); o.metallic = 0.0; o.snow = 0.0; return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { return s; }`;
const HILLS = `
module hook;
import mesh;
import scene;
${NOISE}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let w = v.world_pos + scene::camera.eye_world.xyz; let a = atan2(w.x, w.z) * 900.0; let steep = 1.0 - s.normal.y;
    // Woods on their lower slopes, bare snow over; rock where it is steep.
    let low = clamp(1.0 - w.y / (34.0 + 22.0 * n2(vec2<f32>(a * 0.018, 3.0))), 0.0, 1.0); let stand = n2(vec2<f32>(a * 0.031 + w.y * 0.05, w.y * 0.045)) * 0.5 + n2(vec2<f32>(a * 0.13, w.y * 0.16 + 9.0)) * 0.3 + n2(vec2<f32>(a * 0.62, w.y * 0.75)) * 0.2; let wood = smoothstep(0.02, 0.16, stand - 0.76 + 0.52 * low) * smoothstep(0.3, 1.6, w.y); let tree = 0.55 + 0.6 * n2(vec2<f32>(a * 1.3, w.y * 0.6));
    var c = mix(vec3<f32>(0.80, 0.84, 0.90), vec3<f32>(0.10, 0.10, 0.11), smoothstep(0.42, 0.62, steep + 0.25 * n2(vec2<f32>(a * 0.06, w.y * 0.07)))); c = mix(c, vec3<f32>(0.035, 0.045, 0.045) * tree, wood * 0.93);
    o.base_color = c; o.roughness = 0.9; o.specular = 0.2; o.snow = 0.0; return o;
}`;
const SLAB = `
module hook;
import mesh;
import scene;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, v.instance_color.x); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let top = smoothstep(0.55, 0.85, s.normal.y); let k = n2(p.xz * 9.0 + p.yy * 17.0 + vec2<f32>(v.v0.w * 40.0)); var c = mix(vec3<f32>(0.10, 0.30, 0.38), vec3<f32>(0.42, 0.64, 0.72), k); c = mix(c, vec3<f32>(0.82, 0.87, 0.92), max(top, 0.35 * smoothstep(0.55, 0.8, k)));
    o.base_color = c; o.roughness = mix(0.22, 0.75, top); o.subsurface = 0.6 * (1.0 - top); o.leaf = 0.0; o.snow = 0.0; return o;
}`;
// The lines its horn cuts: each there from when the edge has gone by.
const CUT = `
module hook;
import mesh;
import scene;
struct Params { time: f32 }
@binding(4, 0) var params: uniform<Params>;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; 
    // (Never less than a pixel of a picture 720 lines high to either side as it is seen, lying down before one, and fainter for that: thinner, it is seen as a row of dashes.)
    let across = length(cross(v.normal, normalize(v.world_pos))); let w = max(v.color.y * 0.0085, min(0.05, v.cam_dist / (abs(scene::camera.proj[1][1]) * 360.0) * 0.85 / max(across, 0.12))); let m = v.normal * (v.color.x * w); o.pos = v.pos + m; o.world_pos = v.world_pos + m; o.normal = vec3<f32>(0.0, 1.0, 0.0); o.v0 = vec4<f32>(v.uv, v.color.x, min(1.0, v.color.y * 0.0085 / w)); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let there = step(v.v0.x, params.time); let ragged = n2(vec2<f32>(v.v0.y * 190.0, v.v0.z * 2.0)); let w = abs(v.v0.z) + 0.45 * (ragged - 0.3);
    o.base_color = vec3<f32>(0.80, 0.88, 0.93); o.roughness = 0.6; o.specular = 0.4; o.alpha = there * smoothstep(1.0, 0.55, w) * (0.60 + 0.40 * ragged) * (0.25 + 0.75 * v.v0.w); o.normal = vec3<f32>(0.0, 1.0, 0.0); o.snow = 0.0; return o;
}`;
const CHIP = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = vec3<f32>(0.86, 0.92, 0.96); o.roughness = 0.25; o.leaf = 1.0; o.subsurface = 0.9; o.snow = 0.0; return o; }`;
// Breath: a puff turned to the eye, lit through by the sun.
const PUFF = `
module hook;
import mesh;
${NOISE}
struct Params { sun: vec3<f32>, bright: f32 }
@binding(4, 0) var params: uniform<Params>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let c = v.world_pos - (v.model * vec4<f32>(v.pos, 0.0)).xyz; o.v0 = vec4<f32>(v.uv, v.instance_color.x, v.instance_color.y); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let q = (v.v0.xy - vec2<f32>(0.5)) * 2.0; let l = length(q); let n = n2(v.v0.xy * 3.5 + vec2<f32>(v.v0.w * 31.0, v.v0.z * 1.5)) * 0.65 + n2(v.v0.xy * 9.0 + vec2<f32>(v.v0.w * 17.0)) * 0.35; let e = normalize(v.world_pos);
    o.alpha = v.v0.z * smoothstep(1.0, 0.15, l + 0.55 * (n - 0.4)) * 0.62; o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = (vec3<f32>(1.0, 0.72, 0.46) * (0.30 + 1.6 * pow(max(dot(e, params.sun), 0.0), 5.0)) + vec3<f32>(0.20, 0.27, 0.38)) * params.bright; return o;
}`;

export function place(scene, act, S) {
    const made = [], add = (n, module, file, uniforms) => { if (module) n.setShader({ module, file, ...(uniforms ? { uniforms } : {}) }); made.push(n); return n; };
    made.push(scene.createLight({ type: 'directional', direction: V.mul(SUN, -1), color: [1, 1, 1], intensity: 128000, castsShadow: true, name: 'sun' }));
    scene.setAtmosphere({ groundAlbedo: [0.55, 0.60, 0.66], turbidity: 5 }); scene.setBloom({ threshold: 1.2, intensity: 0.30, radius: 1.1 }); scene.setSSR({ maxDistance: 9, steps: 96, thickness: 0.16, intensity: 1, edgeFade: 0.08 });
    // The ice: finer near where it goes.
    { const P = [], N = [], I = [], n = 70, line = Array.from({ length: n + 1 }, (_, i) => { const u = 2 * i / n - 1; return 1500 * Math.sign(u) * Math.abs(u) ** 2.6; }); for (const z of line) for (const x of line) { P.push(x, 0, z + 30); N.push(0, 1, 0); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } add(scene.createMesh({ name: 'the ice', positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), color: [1, 1, 1], roughness: 0.06, castsShadow: false }), ICE, 'keen_ice.bk'); }
    // Hills all round.
    { const P = [], I = [], A = 420, B = 16, hash = (x, y) => { let q = Math.imul(x, 374761393) + Math.imul(y, 668265263); q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; }, noise = (a, y, k) => { const x = a * k, X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, s = (t) => t * t * (3 - 2 * t), h = (i, j) => hash(((i % k) + k) % k + 1000 * k, j); return (h(X, Y) * (1 - s(f)) + h(X + 1, Y) * s(f)) * (1 - s(g)) + (h(X, Y + 1) * (1 - s(f)) + h(X + 1, Y + 1) * s(f)) * s(g); };
        for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = (i % A) / A, u = j / B, r = 470 + 400 * u, g = a * 2 * Math.PI, rise = smooth(0, 0.75, u) * (1 - 0.35 * smooth(0.8, 1, u)), y = -1 + 0.34 * rise * (70 + 210 * noise(a, 0.3 + 1.1 * u, 9) ** 1.6 + 62 * noise(a, 3 * u, 31) + 18 * noise(a, 7 * u, 97) * u); P.push(r * Math.sin(g), y, r * Math.cos(g)); if (j < B && i < A) { const k = j * (A + 1) + i; I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } }
        const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals?.(); add(scene.createMesh({ name: 'hills', data: m, color: [1, 1, 1], roughness: 0.9, castsShadow: false, twoSided: true }), HILLS, 'keen_hills.bk'); }
    // Where two sheets of it have met, broken slabs stand up in a line.
    { const rnd = random(21), T = [], ridge = (x0, z0, x1, z1, many, big) => { for (let k = 0; k < many; k++) { const u = rnd(), x = x0 + (x1 - x0) * u + 2.2 * (rnd() - 0.5) + 2.5 * Math.sin(9 * u), z = z0 + (z1 - z0) * u + 2.2 * (rnd() - 0.5), s = big * (0.25 + 0.9 * rnd() ** 2.2), a = 6.3 * rnd(), t = (0.15 + 1.0 * rnd()) * (rnd() < 0.5 ? 1 : -1), c = Math.cos(a), n = Math.sin(a), ct = Math.cos(t), st = Math.sin(t), w = [s * (0.6 + rnd()), 0.11 + 0.10 * rnd(), s * (0.5 + 0.8 * rnd())]; T.push(c * w[0], n * st * w[1], n * ct * w[2], x, 0, ct * w[1], -st * w[2], 0.30 * s * Math.abs(st), -n * w[0], c * st * w[1], c * ct * w[2], z, rnd(), 1, 1, 1); } };
        ridge(95, -90, 120, 60, 420, 1.25); ridge(120, 60, 70, 230, 380, 1.25); ridge(-90, -80, -75, 220, 260, 1.0); const B = [[-1, -1, -0.5], [0.35, -0.8, -1.1], [1.05, -1, 0.55], [-0.5, -1, 0.95], [-0.9, 1, -0.35], [0.45, 1, -0.95], [0.9, 0.9, 0.35], [-0.35, 1, 0.8]].map((p) => p.map((v) => v / 2)), F = [[0, 1, 2, 3], [7, 6, 5, 4], [4, 5, 1, 0], [5, 6, 2, 1], [6, 7, 3, 2], [7, 4, 0, 3]], P = [], I = []; for (const f of F) { const o = P.length / 3; for (const k of f) P.push(...B[k]); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
        const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeFlatNormals?.(); add(scene.createInstancedMesh({ name: 'slabs', mesh: m, capacity: T.length / 16, instances: new Float32Array(T), twoSided: true, color: [1, 1, 1], roughness: 0.4 }), SLAB, 'keen_slab.bk'); }

    // ── What its horn does to the ice ──
    // (depthBias: what is blended is tested against the nearest of a pixel's depths, and from far off a pixel of ice reaches further toward the eye than the cut lies over it.)
    const cuts = act.tracks.map((A, k) => { const P = [], N = [], U = [], C = [], I = []; let s = 0, last = null; for (let f = 0; f < act.count; f++) { const o = 6 * f, p = [A[o], 0.0025, A[o + 2]], on = A[o + 5] > 0.5; if (!on) { last = null; continue; } if (last && V.len(V.sub(p, last.p)) < 0.004) continue; const d = last ? V.unit(V.sub(p, last.p)) : [A[o + 3], 0, A[o + 4]]; if (last) s += V.len(V.sub(p, last.p)); const n = [d[2], 0, -d[0]], hard = k === 2 ? 0.45 : clamp(0.55 + 2.2 * Math.abs(act.feel[8 * f]) + 0.10 * Math.abs(act.feel[8 * f + 4] * act.feel[8 * f + 3]) + (act.name === 'keen_rings' && f > 6 * RATE && f < 14.2 * RATE ? 0.7 : 0), 0.4, 1.7), i = P.length / 3; for (const e of [-1, 1]) { P.push(...p); N.push(...n); U.push(f / RATE, s); C.push(e, hard, 0, 1); } if (last) I.push(i - 2, i - 1, i, i - 1, i + 1, i); last = { p }; } if (I.length < 6) return null;
        return add(scene.createMesh({ name: `cut ${k}`, positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), colors: new Float32Array(C), indices: new Uint32Array(I), color: [1, 1, 1, 0.99], roughness: 0.6, castsShadow: false, twoSided: true, depthBias: [-2, 0] }), CUT, 'keen_cut.bk', { time: 0 }); }).filter(Boolean);
    for (const n of cuts) n.frustumCulled = false;
    // Chips: where an edge is pressed hard across, turned, or dragged to stop.
    const rnd = random(9), R = () => rnd() - 0.5, bits = []; for (let f = 2; f < act.count; f++) for (let k = 0; k < 3; k++) { const A = act.tracks[k], o = 6 * f; if (A[o + 5] < 0.5 || A[o - 1] < 0.5) continue; const go = [0, 2].map((e) => (A[o + e] - A[o + e - 12]) * RATE / 2), fast = Math.hypot(...go), F = act.feel, side = Math.abs(F[8 * f + 3] * F[8 * f + 4]), slow = Math.max(0, F[8 * (f - 2) + 3] - F[8 * f + 3]) * RATE / 2, much = fast * (0.05 + 0.10 * Math.abs(F[8 * f]) + 0.055 * Math.min(10, side) * (k === 2 ? 1.6 : 1) + 0.16 * Math.max(0, slow - 0.6)) * (act.name === 'keen_rings' ? 1.7 : 1); for (let q = Math.floor(much + rnd()); q > 0; q--) { const s = Math.sign(F[8 * f + 4] || 1), n = [go[1], -go[0]].map((v) => v / (fast || 1)), out = (0.5 + 2.2 * rnd()) * (0.3 + 0.09 * fast) * -s * Math.min(1, 0.4 + 0.2 * side); bits.push({ t: f / RATE, p: [A[o] + 0.03 * R(), 0.004, A[o + 2] + 0.03 * R()], v: [go[0] * (0.25 + 0.3 * rnd()) + n[0] * out + 0.6 * R(), (0.35 + 1.5 * rnd()) * (0.35 + 0.07 * Math.min(14, fast)), go[1] * (0.25 + 0.3 * rnd()) + n[1] * out + 0.6 * R()], size: 0.0011 + 0.0062 * rnd() ** 3.2, k: 0.8 + 4 * rnd() }); } }
    const MOST = 9000, list = new Float32Array(16 * MOST), ico = new Mesh({ positions: new Float32Array([0, 1, 0, 0.94, -0.33, 0, -0.47, -0.33, 0.82, -0.47, -0.33, -0.82, 0.3, 0.6, 0.75, -0.8, 0.5, 0.1]), indices: new Uint32Array([0, 4, 1, 0, 5, 4, 5, 2, 4, 4, 2, 1, 0, 1, 3, 0, 3, 5, 5, 3, 2, 1, 2, 3]) }); ico.computeFlatNormals?.();
    const chips = add(scene.createInstancedMesh({ name: 'chips', mesh: ico, capacity: MOST, instances: list, castsShadow: false, twoSided: true, color: [1, 1, 1] }), CHIP, 'keen_chip.bk'); chips.frustumCulled = false;
    // Snow that the wind carries low over the ice.
    const drift = Array.from({ length: 1500 }, () => ({ p: [rnd(), rnd() ** 3, rnd()], v: 0.6 + 0.8 * rnd(), a: 6.3 * rnd(), size: 0.0008 + 0.0014 * rnd() }));
    const PUFFS = 60, puffs = new Float32Array(16 * PUFFS), quad = new Mesh({ positions: new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) }), breath = add(scene.createInstancedMesh({ name: 'breath', mesh: quad, capacity: PUFFS, instances: puffs, castsShadow: false, twoSided: true, color: [1, 1, 1, 0.99] }), PUFF, 'keen_puff.bk', { sun: SUN, bright: 1 }); breath.frustumCulled = false;
    const blows = S.breaths.flatMap((t, i) => Array.from({ length: 9 }, (_, k) => ({ t: t + 0.07 * k + 0.02 * rnd(), a: rnd(), v: 0.75 - 0.05 * k, i }))); let eye = [0, 1, 5];
    const M = act.bones, spot = (t, p, b) => { const f = clamp(Math.round(t * RATE), 0, act.count - 1), o = 16 * (M * f + b), A = act.all; return [0, 1, 2].map((e) => A[o + e] * p[0] + A[o + 4 + e] * p[1] + A[o + 8 + e] * p[2] + A[o + 12 + e]); };
    let last = null;
    return { sun: SUN, breath, seen(e) { const cut = V.len(V.sub(e, eye)) > 0.4; eye = e; if (cut && last) this.at(...last); },     // (Seen from elsewhere at once: what is turned to the eye is laid out again.)
        at(t, wind, head) {
            last = [t, wind, head]; for (const n of cuts) n.setShaderUniform('time', t); let n = 0; list.fill(0); const c = [0, 2].map((e) => act.chest[3 * clamp(Math.round(t * RATE), 0, act.count - 1) + e]);
            // (One right before the eye would be seen as a white slab.)
            const put = (x, y, z, s, a) => { if (n >= MOST) return; s *= smooth(0.35, 1.1, Math.hypot(x - eye[0], y - eye[1], z - eye[2])); if (s <= 0) return; const q = Math.cos(a) * s, k = Math.sin(a) * s, o = 16 * n++; list[o] = q; list[o + 2] = k; list[o + 3] = x; list[o + 5] = s; list[o + 7] = y; list[o + 8] = -k; list[o + 10] = q; list[o + 11] = z; list[o + 12] = list[o + 13] = list[o + 14] = list[o + 15] = 1; };
            for (let i = 0; i < bits.length; i++) { const b = bits[i], s = t - b.t; if (s < 0) break; if (s > 2.2) continue; const e = (1 - Math.exp(-b.k * s)) / b.k, y = b.p[1] + (b.v[1] + 9.81 / b.k) * e - 9.81 * s / b.k; if (y < 0) { if (s > 1.4) continue; const g = 0.7 * e; put(b.p[0] + b.v[0] * g, 0.002, b.p[2] + b.v[2] * g, b.size * (1 - s / 1.4), i); continue; } put(b.p[0] + b.v[0] * e, y, b.p[2] + b.v[2] * e, b.size, i + 9 * s); }
            for (const d of drift) { const w = 9, x = ((d.p[0] * 2 * w - wind.gone * d.v - c[0]) % (2 * w) + 2 * w) % (2 * w) - w, z = ((d.p[2] * 2 * w - c[1]) % (2 * w) + 2 * w) % (2 * w) - w; put(c[0] + x, 0.01 + 0.55 * d.p[1] * smooth(0.5, 6, wind.now) + 0.02 * Math.sin(3 * t + d.a), c[1] + z, d.size * smooth(1, 5, wind.now), d.a + 5 * t); }
            chips.setInstances(list); puffs.fill(0); let k = 0;
            for (const b of blows) { const s = t - b.t; if (s < 0 || s > 1.9 || k >= PUFFS) continue; const from = spot(b.t, [0.014 * (b.i % 2 ? 1 : -1), 0.470, 0.775], head), ahead = V.unit(V.sub(spot(b.t, [0, 0.46, 1.4], head), spot(b.t, [0, 0.46, 0.4], head))), e = (1 - Math.exp(-3.2 * s)) / 3.2, by = (b.i % 2 ? 1 : -1) * 0.20 * (1 - Math.exp(-7 * s)), p = [from[0] + ahead[0] * b.v * e + ahead[2] * by - wind.now * 0.55 * (s - e), from[1] + (ahead[1] * b.v - 0.1) * e + 0.09 * s, from[2] + ahead[2] * b.v * e - ahead[0] * by],   // (out to one side of it, or the wind would lay it in its face)
 z = V.unit(V.sub(eye, p)), x = V.unit(V.cross([0, 1, 0], z)), y = V.cross(z, x), size = 0.035 + 0.27 * (1 - Math.exp(-1.6 * s)), o = 16 * k++; for (let r = 0; r < 3; r++) { puffs[o + 4 * r] = x[r] * size; puffs[o + 4 * r + 1] = y[r] * size; puffs[o + 4 * r + 2] = z[r] * size; puffs[o + 4 * r + 3] = p[r]; } puffs[o + 12] = 0.42 * smooth(0, 0.08, s) * (1 - s / 1.9) ** 1.6; puffs[o + 13] = b.a; puffs[o + 14] = puffs[o + 15] = 1; }
            breath.setInstances(puffs);
        },
        destroy() { for (const n of made) n.destroy(); scene.setSSR({ enabled: false }); } };
}
