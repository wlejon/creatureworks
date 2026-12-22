// Where Beck dances: a flat under a finger of water, so wide that its edge is only a line, a while after the sun has gone; long clouds still lit from under; a few reeds;
// motes that come up off the water. And far over it, late, the lamps of another.
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { COMMON, uniforms } from './look.js';

const CLOUDS = `
fn clouded(d: vec3<f32>, t: f32) -> vec3<f32> {
    let e = abs(d.y); var c = evening(d); let far = 1.0 / (e + 0.10); let p = vec2<f32>(d.x, d.z) * far; let west = pow(0.5 - 0.5 * normalize(vec3<f32>(d.x, 0.0, d.z) + vec3<f32>(1e-5)).z, 2.0);
    // Long bars of cloud across the way the light comes, thin where it comes through; lit from under, ember to rose to plum.
    let q = vec3<f32>(p.x * 0.42 + 0.5 * p.y * 0.2, p.y * 1.9 + 0.35 * sin(p.x * 0.6), 0.010 * t); let a = 0.55 * e3(q) + 0.28 * e3(q * vec3<f32>(2.3, 2.1, 1.0) + vec3<f32>(5.0)) + 0.17 * e3(q * vec3<f32>(5.9, 4.4, 1.0) + vec3<f32>(9.0));
    let lies = smoothstep(0.475, 0.66, a) * smoothstep(0.015, 0.10, e) * smoothstep(0.95, 0.35, e); let thick = smoothstep(0.55, 0.80, a);
    let fire = mix(vec3<f32>(0.260, 0.095, 0.165), vec3<f32>(1.150, 0.300, 0.110), west * smoothstep(0.50, 0.06, e)) * 0.42; let lit = mix(fire, vec3<f32>(0.020, 0.016, 0.042) + 0.28 * fire, thick);
    c = mix(c, lit, 0.85 * lies);
    // The first stars, where it is dark enough.
    let s = vec3<f32>(d.x, e, d.z) * 90.0; let id = floor(s); let h = e31(id); let spot = length(fract(s) - vec3<f32>(0.5) - 0.3 * (vec3<f32>(e31(id + vec3<f32>(3.0)), e31(id + vec3<f32>(5.0)), e31(id + vec3<f32>(9.0))) - vec3<f32>(0.5)));
    return c + vec3<f32>(0.7, 0.8, 1.0) * step(0.988, h) * smoothstep(0.18, 0.05, spot) * smoothstep(0.30, 0.65, e) * (1.0 - lies) * 0.6;
}`;
const SKY = `
module hook;
import mesh;
${COMMON}
${CLOUDS}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.normal, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; var d = normalize(v.v0.xyz); let low = step(d.y, 0.0);
    if (d.y < -0.004) { let hit = params.cam.xyz + d * (params.cam.y / -d.y); let w = slope(hit.xz) * exp(-length(hit - params.cam.xyz) * 0.13); d = normalize(d + vec3<f32>(w.x, 0.0, w.y) * 1.7); }
    let e = abs(d.y); let az = atan2(d.x, -d.z); var c = clouded(d, params.time); let edge = evening(vec3<f32>(d.x, 0.02, d.z));
    // A far shore: two low lines, and haze at their foot.
    let far = 0.0105 + 0.0090 * e3(vec3<f32>(az * 3.1 + 2.0, 1.0, 0.0)) + 0.0035 * e3(vec3<f32>(az * 17.0, 2.0, 0.0)); let near = 0.0030 + 0.0060 * e3(vec3<f32>(az * 6.0 + 7.0, 5.0, 0.0)) + 0.0030 * e3(vec3<f32>(az * 70.0, 3.0, 0.0));
    c = mix(c, mix(edge, vec3<f32>(0.020, 0.016, 0.042), 0.60), smoothstep(far + 0.0012, far - 0.0012, e)); c = mix(c, mix(edge, vec3<f32>(0.008, 0.008, 0.020), 0.78), smoothstep(near + 0.0010, near - 0.0010, e));
    c = mix(c, edge * 0.92, 0.55 * exp(-e * 190.0));
    o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = c * mix(1.0, 0.86, low) * params.white; return o;
}`;
const WATER = `
module hook;
import mesh;
${COMMON}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.world_pos.xz + params.cam.xz; let e = -normalize(v.world_pos); let w = slope(p) * exp(-v.cam_dist * 0.04); let n = normalize(vec3<f32>(-w.x, 1.0, -w.y));
    // (What it gives back is drawn under it: it is itself only the pale ground seen through it from above, and the shine on its rings.)
    let give = 0.05 + 0.95 * pow(1.0 - max(dot(n, e), 0.0), 3.0); let way = n * (2.0 * dot(n, e)) - e; let flat = vec3<f32>(-e.x, e.y, -e.z);
    let more = evening(vec3<f32>(way.x, abs(way.y), way.z)) - evening(flat); let lean = length(w);
    let bed = vec3<f32>(0.055, 0.046, 0.058) * (0.75 + 0.5 * e3(vec3<f32>(p.x * 7.0, p.y * 7.0, 1.0)) + 0.35 * e3(vec3<f32>(p.x * 31.0, p.y * 31.0, 2.0))); let keep = 0.50 * (1.0 - give);
    let lamp = LAMP * params.glow * 0.10 * exp(-dot(p - params.r7.xy, p - params.r7.xy) * 0.0) * 0.0;
    o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = (bed * (evening(vec3<f32>(0.0, 0.6, 0.3)) * 3.0 + vec3<f32>(0.05)) + max(more, vec3<f32>(-0.02)) * 3.5 + lamp) * params.white; o.alpha = clamp(keep + 2.2 * lean, 0.0, 0.9); return o;
}`;
const REED = `
module hook;
import mesh;
${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let sway = v.color.x * v.color.x * 0.030 * sin(0.9 * params.time + 9.0 * v.color.y); let by = vec3<f32>(sway, 0.0, 0.5 * sway); o.pos = v.pos + by; o.world_pos = v.world_pos + by; o.v0 = v.color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; let e = -normalize(v.world_pos); let ne = abs(dot(normalize(s.normal), e)); let c = mix(vec3<f32>(0.030, 0.026, 0.022), vec3<f32>(0.110, 0.072, 0.040), v.v0.x); o.base_color = c; o.roughness = 0.8; o.specular = 0.2; let far = exp(-max(0.0, v.cam_dist - 4.0) * 0.035);
    o.emissive = mix(evening(vec3<f32>(-e.x, 0.03, -e.z)) * 0.5, c * falls(s.normal) + evening(vec3<f32>(-e.x, 0.05, -e.z)) * 0.4 * pow(1.0 - ne, 2.0), far) * params.white; return o; }`;
// (color: how bright, how warm; a mote, a drop, or a lamp far off.)
const MOTE = `
module hook;
import mesh;
${COMMON}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let e = -normalize(v.world_pos); let n = normalize(s.normal); let ne = max(dot(n, e), 0.0); o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0;
    let drop = evening(vec3<f32>(-e.x, 0.12, -e.z)) * (0.25 + 1.6 * pow(1.0 - ne, 2.0)) + evening(vec3<f32>(e.x, 0.7, e.z)) * 0.9 * pow(ne, 6.0);
    o.emissive = select(params.sort > 0.5, mix(SEA, vec3<f32>(1.0, 0.42, 0.11), params.q) * params.dim * pow(ne, 1.5), drop) * params.white; return o;
}`;

export const FAR = [-6.4, 0, -21];
export function place(scene, { white, act, stirred, rate }) {
    scene.setAtmosphere(null); scene.setBloom({ threshold: 0.95, intensity: 0.40 });
    const lights = [scene.createLight({ type: 'directional', direction: [0.22, -0.16, 0.96], color: [1.0, 0.50, 0.24], intensity: 0.95 * white, castsShadow: true, name: 'the west' }), scene.createLight({ type: 'directional', direction: [-0.50, -0.62, -0.60], color: [0.52, 0.56, 1.0], intensity: 0.34 * white, castsShadow: false, name: 'the high sky' })], nodes = [];
    const add = (n, module, file, u = {}) => { n.setShader({ module, file, uniforms: uniforms({ white, ...u }) }); n.frustumCulled = false; nodes.push(n); return n; }, plain = { castsShadow: false, roughness: 1, twoSided: true };
    const dome = add(scene.createMesh({ name: 'evening', mesh: 'sphere', radius: 420, ...plain }), SKY, 'beck_sky.bk');
    { const P = [], N = [], I = [], n = 56, line = Array.from({ length: n + 1 }, (_, i) => { const u = 2 * i / n - 1; return 180 * Math.sign(u) * Math.abs(u) ** 2.6; }); for (const z of line) for (const x of line) { P.push(x, 0, z); N.push(0, 1, 0); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } add(scene.createMesh({ name: 'the water', positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), color: [1, 1, 1, 0.5], ...plain }), WATER, 'beck_water.bk'); }
    for (const s of [1, -1]) { const P = [], C = [], I = [], r = random(41); for (const [cx, cz, many, wide, tall] of [[-3.6, -2.2, 16, 0.35, 0.95], [4.4, -4.6, 26, 0.7, 1.25], [-7.5, -8.5, 34, 1.2, 1.4], [9.5, -11, 36, 1.6, 1.4], [2.9, 1.1, 9, 0.22, 0.6]]) for (let k = 0; k < many; k++) { const a = 6.283 * r(), d = wide * Math.sqrt(r()), x = cx + d * Math.cos(a), z = cz + d * Math.sin(a), h = tall * (0.4 + 0.7 * r()), lean = 0.5 * r() ** 2, g = 6.283 * r(), thick = 0.0035 + 0.004 * r(), at = r(), from = P.length / 3, L = 14, S = 5; for (let i = 0; i <= L; i++) { const u = i / L, w = thick * (1 - 0.9 * u), c = [x + lean * h * u ** 2.2 * Math.cos(g), h * u * (1 - 0.2 * lean * u), z + lean * h * u ** 2.2 * Math.sin(g)]; for (let j = 0; j <= S; j++) { const b = j / S * 6.2832; P.push(c[0] + w * Math.cos(b), s * c[1], c[2] + w * Math.sin(b)); C.push(u, at, 0, 1); if (i < L && j < S) { const q = from + i * (S + 1) + j, e = q + S + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } } } const m = new Mesh({ positions: new Float32Array(P), colors: new Float32Array(C), indices: new Uint32Array(I) }); m.computeNormals?.(); add(scene.createMesh({ name: s > 0 ? 'reeds' : 'reeds below', data: m, color: [1, 1, 1], ...plain }), REED, 'beck_reed.bk', { under: s < 0 ? 1 : 0 }); }
    // What flies up from its feet, and what hangs in the air; and the other's lamps: each with its picture in the water.
    const BALL = (() => { const P = [], I = [], A = 8, B = 12; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = Math.PI * i / A, b = 6.2832 * j / B; P.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); if (i < A && j < B) { const q = i * (B + 1) + j, e = q + B + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(P), indices: new Uint32Array(I) }); })();
    const r = random(9), drops = []; for (const [x, z, at, hard] of stirred) for (let k = 0; k < Math.round(110 * hard ** 1.3); k++) { const a = 6.283 * r(), out = (0.25 + 0.95 * r()) * (0.6 + hard), up = (0.5 + 1.7 * r()) * (0.55 + 0.75 * hard); drops.push({ t: at + 0.03 * r(), p: [x + 0.05 * Math.cos(a), 0.01, z + 0.05 * Math.sin(a)], v: [out * Math.cos(a), up, out * Math.sin(a)], size: 0.0016 + 0.0050 * r() ** 3 }); }
    const motes = Array.from({ length: 150 }, () => ({ p: [7 * (r() - 0.5) * 2, 0.05 + 1.7 * r() ** 1.6, -7 + 9.5 * r()], a: 6.283 * r(), v: 0.4 + 0.8 * r(), size: 0.0022 + 0.0026 * r() })), balls = (name, many, u) => { const L = new Float32Array(16 * many), n = add(scene.createInstancedMesh({ name, mesh: BALL, capacity: many, instances: L, castsShadow: false, color: [1, 1, 1] }), MOTE, 'beck_mote.bk', u); return { n, L, many, k: 0, put(x, y, z, s) { for (const m of [1, -1]) { if (this.k >= many) return; const o = 16 * this.k++; L.fill(0, o, o + 16); L[o] = L[o + 5] = L[o + 10] = s; L[o + 3] = x; L[o + 7] = m * y; L[o + 11] = z; L[o + 12] = L[o + 13] = L[o + 14] = L[o + 15] = 1; } }, done() { L.fill(0, 16 * this.k); n.setInstances(L); this.k = 0; } }; };
    const D = balls('drops', 1400, { sort: 0 }), W = balls('motes', 300, { sort: 1, q: 0.75, dim: 1 }), O = balls("the other's lamps", 26, { sort: 1, q: 1, dim: 1 }), H = balls("the other's glow", 26, { sort: 1, q: 1, dim: 1 }), many = act.lamps.length / 3 / act.count;
    return { tell(name, value) { for (const n of nodes) n.setShaderUniform(name, value); }, eye(at) { dome.setPosition(...at); },
        at(t, glow) {
            for (const b of drops) { const s = t - b.t; if (s < 0 || s > 1.2) continue; const y = b.p[1] + b.v[1] * s - 4.9 * s * s; if (y > 0.002) D.put(b.p[0] + b.v[0] * s, y, b.p[2] + b.v[2] * s, b.size); } D.done();
            for (const m of motes) { const b = smooth(0.35, 0.9, Math.sin(m.v * 1.6 * t + 3 * m.a)); if (b > 0.02) W.put(m.p[0] + 0.25 * Math.sin(0.5 * m.v * t + m.a), m.p[1] + 0.10 * Math.sin(0.7 * m.v * t + 2 * m.a), m.p[2] + 0.25 * Math.cos(0.45 * m.v * t + m.a), m.size * b); } W.done(); W.n.setShaderUniform('dim', 0.7 + 0.8 * glow);
            // (The other does what this one did: its lamps go up as these went, some while ago.)
            const on = smooth(29.2, 30.6, t), f = Math.min(23.9 + (t - 29.2), 26.4) * rate | 0, mid = act.chest.slice(3 * f, 3 * f + 3); for (let i = 0; i < many && on > 0; i++) { const o = 3 * (f * many + i), q = [act.lamps[o] - mid[0], act.lamps[o + 1], act.lamps[o + 2] - mid[2]], p = V.add(FAR, [q[0] * 1.0, q[1], q[2]]); O.put(...p, 0.050 * on ** 0.5); H.put(p[0], p[1], p[2] - 0.05, 0.085 * on); } O.done(); H.done(); O.n.setShaderUniform('dim', 5.0 * on); H.n.setShaderUniform('dim', 0.9 * on);
        },
        destroy() { for (const n of [...nodes, ...lights]) n.destroy(); } };
}
