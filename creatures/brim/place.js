// Where Brim lives: under the ground, in wet limestone. A hole far up in the roof lets one shaft of day down on a boss of flowstone in a still pool; over the boss hangs the stone that drips on it. Round about, in the dark: stones that stand and
// stones that hang, a curtain of stone, and needles of white crystal that show only when there is light.
//   place(scene, { white, act }) -> { tell(name, value), at(t, glow, small), eye(p), destroy() }
import { V, random, smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';
import { GROUND, LAND, LEVEL, TIP } from './ground.js';
import { DOWN, HEADER, MODULES, PARAMS, uniforms } from './look.js';
import { DROP, HIT1, HIT2 } from './motion.js';

/** Where else it drips, into the pool: x, z, when first, how often. */
export const DRIPS = [[0.36, -0.22, 1.9, 9.7], [-0.52, 0.34, 5.6, 11.3], [0.62, 0.20, 9.1, 13.1], [-0.30, -0.42, 3.7, 12.1], [0.22, 0.42, 16.3, 14.9], [1.0, -0.7, 0.6, 7.9]], RINGS = 6;
export const falls = (time) => DRIPS.flatMap(([x, z, t0, every], i) => { const l = []; for (let t = t0; t < time; t += every) l.push({ x, z, t, i }); return l; });

const STONE = `
/** Wet limestone: laid down film by film; cream where it still grows, ochre and rust where it is old, its grain a sparkle. h: how steep. -> its colour, and in w how wet. */
fn stone(p: vec3<f32>, n: vec3<f32>) -> vec4<f32> {
    let a = cave::fbm(p * 7.0 + vec3<f32>(2.0)); let b = cave::fbm(p * 27.0 + vec3<f32>(5.0)); let c = cave::fbm(p * 110.0 + vec3<f32>(9.0)); let band = 0.5 + 0.5 * sin(p.y * 260.0 + 9.0 * b + 5.0 * a);
    var k = mix(vec3<f32>(0.44, 0.335, 0.215), vec3<f32>(0.62, 0.53, 0.40), smoothstep(0.35, 0.62, a * 0.6 + b * 0.4)); k = mix(k, vec3<f32>(0.32, 0.165, 0.070), 0.70 * smoothstep(0.52, 0.70, cave::fbm(p * 13.0 + vec3<f32>(40.0)))); k = k * (0.80 + 0.22 * band * (1.0 - abs(n.y)) + 0.30 * (c - 0.5)); return vec4<f32>(k, smoothstep(0.30, 0.55, b * 0.5 + a * 0.5));
}
fn bumps(p: vec3<f32>, cam: f32) -> vec3<f32> { let close = 1.0 - smoothstep(0.35, 1.0, cam); return cave::rise(p * 27.0) * 0.16 + cave::rise(p * 110.0) * 0.15 + cave::rise(p * 420.0) * (0.10 * close); }
fn shaded(v: mesh::Vertex, s: mesh::Surface, c: vec3<f32>, n1: vec3<f32>, rough: f32, shut: f32) -> mesh::Surface {
    // (A bump that would turn its face from whoever looks is laid back till it does not: what looks away is lit from behind.)
    var o = s; let e = -normalize(v.world_pos); let n = normalize(n1 + e * max(0.0, 0.03 - dot(n1, e))); let at = seen(v); let ne = max(dot(n, e), 0.0); let way = n * (2.0 * dot(n, e)) - e; let near = exp(-dot(at.xz, at.xz) * 2.6); let far = at - vec3<f32>(-0.75, 0.55, -1.75); let other = exp(-dot(far, far) * 1.1) * (0.35 + 0.65 * max(dot(n, normalize(-far + vec3<f32>(0.0, 0.0, 0.25))), 0.0));
    o.alpha = 1.0; o.normal = n; o.base_color = c; o.roughness = rough; o.specular = 1.0; o.metallic = 0.0; o.snow = 0.0; o.subsurface = 0.0;
    // (Most of what light there is off the shaft is what the boss sends back: less, the further from it.)
    o.emissive = (c * vec3<f32>(0.42, 0.72, 0.90) * other * 0.22 * (0.3 + 0.7 * params.day) + c * cave::falls(n, params.day) * (0.05 + 0.60 * near) * shut + cave::around(way, params.day) * (0.03 + 0.5 * pow(1.0 - ne, 4.0)) * (0.10 + 0.6 * near) * shut + c * beaded(at, n, 0.030) * 0.5 + c * lamps(at, n)) * params.white; return o;
}`;
const FLOOR = `${HEADER}
${LAND}
${STONE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    let p = seen(v); let n0 = normalize(s.normal); let k = stone(p, n0); let deep = p.y - (${LEVEL}); var c = k.xyz;
    // Small dams, each a line that runs about the slope at one height, as water that spreads over stone lays them.
    let h = (land(p.xz) + 0.0150 * (cave::fbm(p * 14.0) - 0.5) + 0.0075 * (cave::fbm(p * 46.0) - 0.5)) * 190.0; let f = fract(h); let slope = clamp(length(vec2<f32>(dpdx(h), dpdy(h))) * 1.2, 0.0, 1.0); let close = (1.0 - smoothstep(0.5, 1.6, v.cam_dist)) * (1.0 - slope) * smoothstep(0.38, 0.62, cave::fbm(p * 19.0 + vec3<f32>(60.0)) + 0.12); let dam = smoothstep(0.62, 0.86, f) * smoothstep(1.0, 0.94, f);
    let e = 0.004; let g = vec2<f32>(land(p.xz + vec2<f32>(e, 0.0)) - land(p.xz - vec2<f32>(e, 0.0)), land(p.xz + vec2<f32>(0.0, e)) - land(p.xz - vec2<f32>(0.0, e))) / (2.0 * e); let down = -g / max(length(g), 0.001);
    let face = smoothstep(0.0, 0.10, f) * smoothstep(0.30, 0.10, f) * 0.55 - smoothstep(0.60, 0.72, f) * smoothstep(0.88, 0.76, f) * 0.40; c = mix(c, vec3<f32>(dot(c, vec3<f32>(0.33))) * vec3<f32>(1.08, 1.0, 0.86), 0.45); c = mix(c, vec3<f32>(0.66, 0.62, 0.53), 0.25 * dam * close); c = c * (1.0 - 0.12 * smoothstep(0.35, 0.0, f) * close);
    var n = n0 - (bumps(p, v.cam_dist) - n0 * dot(bumps(p, v.cam_dist), n0)); n = normalize(n + vec3<f32>(down.x, 0.0, down.y) * face * close); let pool = smoothstep(0.30, 0.55, f) * smoothstep(0.66, 0.56, f) * close * k.w;
    let shore = smoothstep(0.010, 0.001, deep); c = c * (1.0 - 0.45 * shore); let spark = smoothstep(0.80, 0.86, cave::n3(p * 2600.0)) * (1.0 - smoothstep(0.25, 0.7, v.cam_dist)); c = c + vec3<f32>(0.12) * spark;
    return shaded(v, s, c * 0.92, n, mix(0.62, 0.45, max(k.w, max(shore, pool))), 1.0);
}`;
const WATER = `${HEADER}
${LAND}
${STONE}
@binding(4, 14) var rings: read_buffer<vec4<f32>>;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    let p = seen(v); let t = params.time; var g = vec2<f32>(sin(p.x * 17.0 + 0.7 * t) + sin(p.z * 23.0 - 0.6 * t), sin(p.z * 15.0 + 0.5 * t) + sin(p.x * 21.0 + p.z * 6.0 - 0.8 * t)) * 0.0014;
    for (var i = 0; i < ${RINGS}; i = i + 1) { let r = rings[i]; let age = t - r.z; if (age > 0.0 && age < 7.0) { let d = p.xz - r.xy; let l = length(d) + 0.0001; let front = 0.16 * age; let u = (l - front) / (0.030 + 0.020 * age); g = g + d / l * (r.w * 0.10 * sin((l - front) * 150.0 / (1.0 + 0.5 * age)) * exp(-u * u) * exp(-age * 0.75) / (0.6 + 6.0 * l)); } }
    let e = -normalize(v.world_pos); let n = normalize(vec3<f32>(-g.x, 1.0, -g.y)); let ne = max(dot(n, e), 0.0); let q = p - vec3<f32>(e.x, 0.0, e.z) / max(e.y, 0.12) * 0.75 * max(${LEVEL} - land(p.xz), 0.0); let depth = max(${LEVEL} - land(q.xz), 0.0);
    // The bed is seen through it: the same stone, greener the deeper it lies.
    let bed = stone(vec3<f32>(q.x, land(q.xz), q.z), vec3<f32>(0.0, 1.0, 0.0)).xyz * exp(-vec3<f32>(42.0, 15.0, 17.0) * depth * 1.5); let shine = min(cave::shaft(vec3<f32>(q.x, land(q.xz), q.z)), 1.0) * params.day; var o = shaded(v, s, bed * 0.9, n, 0.035, 1.0); o.emissive = o.emissive + bed * vec3<f32>(0.25, 0.75, 0.72) * shine * 0.5 * params.white; return o;
}`;
const HUNG = `${HEADER}
${STONE}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    let p = seen(v); let n0 = normalize(s.normal); let k = stone(p * vec3<f32>(1.0, 0.45, 1.0), n0); let flute = cave::n3(vec3<f32>(p.x * 90.0, p.y * 5.0, p.z * 90.0)); let g = bumps(p * vec3<f32>(1.0, 0.5, 1.0), v.cam_dist); let n = normalize(n0 - (g - n0 * dot(g, n0))); let tip = smoothstep(${(TIP[1] + 0.10).toFixed(3)}, ${TIP[1].toFixed(3)}, p.y) * smoothstep(0.06, 0.02, length(p.xz));
    var o = shaded(v, s, mix(k.xyz * (0.72 + 0.5 * flute), vec3<f32>(0.66, 0.60, 0.48), 0.6 * tip) * 0.92, n, mix(0.34, 0.12, max(k.w, tip)), 1.0); let lit = min(cave::shaft(p), 1.0) * params.day; o.emissive = o.emissive + vec3<f32>(0.60, 0.42, 0.24) * tip * (0.05 + 0.25 * lit) * params.white; return o;
}`;
// Needles of crystal: glass-white, each with a line of light where it faces it.
const NEEDLE = `${HEADER}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.alpha = 1.0; let e = -normalize(v.world_pos); let n = normalize(s.normal); let at = seen(v); let ne = abs(dot(n, e)); let near = exp(-dot(at.xz, at.xz) * 1.6); let lit = min(cave::shaft(at), 1.0) * params.day; o.base_color = vec3<f32>(0.80, 0.78, 0.74); o.roughness = 0.10; o.specular = 1.0; o.metallic = 0.0; o.snow = 0.0; o.emissive = (vec3<f32>(0.8) * cave::falls(n, params.day) * (0.2 + 0.9 * near) + cave::around(n * (2.0 * dot(n, e)) - e, params.day) * (0.05 + 0.6 * pow(1.0 - ne, 3.0)) * (0.2 + near) + cave::DAY * lit * 0.12 + cave::GOLD * params.glow * 0.16 * exp(-dot(at, at) * 2.2)) * params.white; return o; }`;
// A drop: the cave upside down in a lens, the day a white coal at its foot and a crescent within its far side; and warm, for it holds what it has caught.
export const WET = `${HEADER}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let e = -normalize(v.world_pos); let n = normalize(s.normal); let ne = max(dot(n, e), 0.0); let way = n * (2.0 * ne) - e; let at = seen(v); let lit = min(cave::shaft(at), 1.0) * params.day; let into = normalize(-e * 0.75 - n * (0.75 * 0.0 + sqrt(max(0.0, 1.0 - 0.5625 * (1.0 - ne * ne))) - 0.75 * ne)); let out = normalize(into * 1.0 - n * 0.9 * (1.0 - ne));
    let low = max(dot(n, cave::DOWN), 0.0); let coal = pow(low, 14.0) * 1.8 + pow(low, 3.0) * 0.30; let sort = params.sort; let warm = mix(cave::DAY, vec3<f32>(1.0, 0.78, 0.42), sort);
    var c = cave::around(vec3<f32>(out.x, -out.y, out.z), params.day) * 1.3 + warm * coal * (0.25 + 1.2 * max(lit, sort * 0.8)) + warm * params.much * (0.16 + 0.55 * pow(ne, 2.0)); let hot = smoothstep(0.960, 0.985, dot(way, -cave::DOWN)); c = c + cave::DAY * (hot * 2.2 * (0.3 + lit) + pow(1.0 - ne, 4.0) * 0.45 * (0.2 + 0.5 * params.day)) + vec3<f32>(0.5) * smoothstep(0.975, 0.99, dot(way, normalize(e + vec3<f32>(-0.45, 0.65, 0.0))));
    c = c * mix(vec3<f32>(1.0), mix(vec3<f32>(0.95, 0.34, 0.07), vec3<f32>(1.25, 0.86, 0.46), ne * ne) * (0.40 + 0.90 * ne), 0.9 * sort);
    // (On her petal it is the petal that is seen in it, drawn small, brighter at its foot where it gathers the day.)
    let petal = mix(vec3<f32>(0.42, 0.10, 0.30), vec3<f32>(0.95, 0.52, 0.34), smoothstep(-0.7, 0.6, dot(n, cave::DOWN))) * (0.25 + 0.75 * params.day) * (0.35 + 0.65 * smoothstep(0.0, 0.5, ne)); c = mix(c, petal + cave::DAY * hot * 1.6 + vec3<f32>(0.5) * smoothstep(0.975, 0.99, dot(way, normalize(e + vec3<f32>(-0.45, 0.65, 0.0)))), 0.85 * params.open); c = c + vec3<f32>(1.0, 0.55, 0.16) * params.open * 0.55 * pow(ne, 3.0);
    o.base_color = vec3<f32>(0.015); o.roughness = 0.03; o.specular = 1.0; o.emissive = c * params.white; o.snow = 0.0; return o;
}`;
const MOTE = `${HEADER}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.alpha = 1.0; let at = seen(v); let lit = min(cave::shaft(at), 1.0) * params.day; o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = (cave::DAY * lit * 0.55 + cave::GOLD * params.glow * 0.4 * exp(-dot(at, at) * 9.0)) * params.white; return o; }`;
// The air: a little mist, that shows the shaft; and about what glows, a breath of its light.
const AIR = `
module hook;
import volume;
import scene;
import sun_shaft;
import cave;
${PARAMS}
pub fn volume(ray: volume::Ray) -> volume::Light {
    let eye = scene::camera.eye_world.xyz; let q = eye - vec3<f32>(-0.045, 0.08, 0.0); let D = cave::DOWN; let a = q - D * dot(q, D); let b = ray.dir - D * dot(ray.dir, D); let bb = max(dot(b, b), 0.00001); let ab = dot(a, b); let R = 0.27; let disc = ab * ab - bb * (dot(a, a) - R * R); var sum = 0.0; var depth = 1.0;
    let most = min(ray.scene_dist, 6.0); if (disc > 0.0) { let w = sqrt(disc); let t0 = max((-ab - w) / bb, 0.0); let t1 = min((-ab + w) / bb, most); if (t1 > t0) { let step = (t1 - t0) / 28.0; let off = cave::h31(vec3<f32>(ray.pixel, volume::march_index() as f32)); for (var i = 0; i < 28; i = i + 1) { let t = t0 + (i as f32 + off) * step; let p = ray.dir * t; let at = p + eye; let mist = 0.35 + 1.3 * cave::n3(at * 7.0 + vec3<f32>(0.05, -0.10, 0.03) * params.time) * cave::n3(at * 19.0 - vec3<f32>(0.0, 0.16, 0.05) * params.time); sum = sum + step * mist * cave::shaft(at) * sun_shaft::at(p, 0.004) * smoothstep(-0.03, 0.05, at.y); } depth = 0.5 * (t0 + t1); } }
    // (Its own light in the mist: nearest the ray comes to it.)
    var warm = vec3<f32>(0.0); if (params.glow > 0.0) { let c = params.bead.xyz - eye; let t = clamp(dot(c, ray.dir), 0.0, most); let l = length(c - ray.dir * t); warm = cave::GOLD * params.glow * (0.018 / (1.0 + l * l * 260.0) + 0.006 / (1.0 + l * l * 18.0)) * smoothstep(0.0, 0.1, most - dot(c, ray.dir) + 0.06); }
    return volume::light((cave::DAY * sum * 0.17 * params.day + warm) * params.white, exp(-most * 0.02), depth);
}`;

/** A stone that grew by dripping, as rings: r(u) at u of its height, wandering a little, fluted. */
function grown(rows, { many = 40, seed = 1, flute = 0.10, bend = 0.02, rough = 0.08 } = {}) {
    const P = [], I = []; rows.forEach(([y, r], i) => { for (let j = 0; j < many; j++) { const a = 2 * Math.PI * j / many, c = Math.cos(a), s = Math.sin(a), k = r * (1 + flute * mottle(2.6 * c + seed, 1.1 * y / (r + 0.03), 2.6 * s) + rough * mottle(6 * c, 9 * y / (r + 0.05) + seed, 6 * s)); P.push(k * c + bend * Math.sin(5 * y + seed), y, k * s + bend * Math.cos(4 * y + 2 * seed)); if (i + 1 < rows.length) { const p = i * many + j, q = i * many + (j + 1) % many; I.push(p, p + many, q, q, p + many, q + many); } } });
    const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals(); return m;
}
const BALL = () => { const P = [], I = [], A = 28, B = 36; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = Math.PI * i / A, b = 2 * Math.PI * j / B; P.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); if (i < A && j < B) { const q = i * (B + 1) + j, e = q + B + 1; I.push(q, q + 1, e, q + 1, e + 1, e); } } return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(P), indices: new Uint32Array(I) }); };

export function place(scene, { white, act }) {
    scene.setAtmosphere(null); scene.setBounce(false); scene.setBloom({ threshold: 1.05, intensity: 0.34, radius: 1.0 }); scene.setSSR({ maxDistance: 1.6, steps: 72, thickness: 0.05, intensity: 1 });
    const made = [], hooked = [], buffers = [], r = random(77), add = (n, module, file, u = {}) => { n.setShader({ module, file, modules: MODULES, uniforms: uniforms({ white, ...u }) }); made.push(n); hooked.push(n); return n; }, plain = { castsShadow: true, roughness: 0.3, metallic: 0, twoSided: true, color: [1, 1, 1] };
    const sun = scene.createLight({ type: 'directional', direction: DOWN, color: [0.86, 0.95, 1.0], intensity: 5.0 * white, castsShadow: true, shadowNormalBias: 0.02, shadowDistance: 4, name: 'the day' }); made.push(sun);
    // The floor, close-meshed where they go; and far off it rises into the dark.
    { const line = (n, half) => Array.from({ length: n + 1 }, (_, i) => { const u = 2 * i / n - 1; return half * (0.16 * u + 0.84 * Math.sign(u) * Math.abs(u) ** 3.6); }), X = line(300, 3.4), Z = line(300, 3.0), P = [], I = [], w = X.length; for (const z of Z) for (const x of X) { const far = Math.hypot(x, 1.15 * z), g = GROUND(x, z), bank = 0.30 * smooth(0.75, 1.9, far + 0.22 * mottle(1.7 * x + 3, 1.7 * z, 5)) + 0.5 * smooth(1.6, 3.2, far); P.push(x, g + bank + (0.010 * mottle(9 * x, 9 * z, 2) + 0.05 * mottle(2.5 * x, 2.5 * z, 8)) * smooth(0.45, 1.0, far) + 0.0007 * mottle(60 * x, 60 * z, 3), z); } for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < w; i++) { const k = j * w + i; I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); } const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals(); add(scene.createMesh({ name: 'the stone', data: m, ...plain }), FLOOR, 'brim_floor.bk'); }
    const ringed = new Float32Array(4 * RINGS), ringBuf = bro.kernel.createBuffer(ringed); buffers.push(ringBuf);
    const water = add(scene.createMesh({ name: 'the pool', mesh: 'plane', width: 6, height: 6, ...plain, castsShadow: false, positions: new Float32Array([-3, LEVEL, -3, 3, LEVEL, -3, 3, LEVEL, 3, -3, LEVEL, 3]), normals: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), indices: new Uint32Array([0, 2, 1, 0, 3, 2]) }), WATER, 'brim_water.bk'); water.setShaderBuffer('rings', ringBuf);
    // What hangs and what stands.
    const hang = (x, z, tip, top, thick, seed) => { const rows = Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [tip + (top - tip) * u ** 1.25, 0.0022 + 0.0026 * Math.min(1, u * 14) + thick * u ** 1.35 * (1 + 0.10 * Math.sin(17 * u + seed))]; }); rows.unshift([tip - 0.0006, 0.0004]); const n = add(scene.createMesh({ name: 'a stone that hangs', data: grown(rows, { seed, bend: thick * 0.12 }), ...plain }), HUNG, 'brim_hung.bk'); n.setPosition(x - thick * 0.12 * Math.sin(5 * tip + seed), 0, z - thick * 0.12 * Math.cos(4 * tip + 2 * seed)); return n; };
    hang(TIP[0], TIP[2], TIP[1], 1.5, 0.085, 3); for (let i = 0; i < 46; i++) { const a = 6.283 * r(), d = 0.42 + 2.1 * r() ** 0.8, x = 1.15 * d * Math.cos(a), z = -0.25 + d * Math.sin(a) * (Math.sin(a) > 0 ? 0.35 : 0.9); if (z > 0.20 || Math.hypot(x - 0.12, z + 0.18) < 0.34) continue; hang(x, z, 0.42 + 0.75 * r(), 1.7, 0.020 + 0.08 * r() ** 2, 5 + i); }
    const stand = (x, z, high, thick, seed) => { const rows = Array.from({ length: 48 }, (_, i) => { const u = i / 47; return [high * u, thick * (0.52 + 0.75 * (1 - u) ** 3 + 0.07 * Math.sin(21 * u + seed)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.88) / 0.12) ** 2)) + 0.0003]; }); const n = add(scene.createMesh({ name: 'a stone that stands', data: grown(rows, { seed, bend: thick * 0.10, many: 56 }), ...plain }), HUNG, 'brim_hung.bk'); n.setPosition(x, -0.075, z); return n; };
    const STANDS = [[-0.42, -0.52, 0.34, 0.060], [-0.30, -0.70, 0.52, 0.075], [0.44, -0.46, 0.22, 0.055], [0.58, -0.62, 0.62, 0.085], [0.30, -0.80, 0.30, 0.060], [0.78, -0.24, 0.17, 0.050], [-0.80, -0.72, 0.75, 0.10], [-0.02, -1.05, 0.46, 0.09], [1.05, -0.62, 1.7, 0.11], [-1.15, -1.0, 1.7, 0.14], [0.36, 0.34, 0.045, 0.040], [-0.62, 0.30, 0.10, 0.05]]; STANDS.forEach(([x, z, h, w], i) => stand(x, z, h, w, 2 * i + 1));
    // A curtain of stone, all along the back.
    { const P = [], I = [], A = 260, H = 60; for (let i = 0; i <= A; i++) for (let j = 0; j <= H; j++) { const u = i / A, v = j / H, a = Math.PI * (0.02 + 0.96 * u), fold = 0.10 * Math.sin(64 * u + 3 * Math.sin(9 * u)) * (0.35 + 0.65 * v) + 0.22 * mottle(8 * u, 1.2 * v, 3) + 0.05 * mottle(30 * u, 5 * v, 9), d = 1.75 - 0.35 * v + fold; P.push(-1.35 * d * Math.cos(a), -0.1 + 2.0 * v, -d * Math.sin(a) * 0.98); if (i < A && j < H) { const k = i * (H + 1) + j; I.push(k, k + H + 1, k + 1, k + 1, k + H + 1, k + H + 2); } } const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals(); add(scene.createMesh({ name: 'the curtain', data: m, ...plain, castsShadow: false }), HUNG, 'brim_hung.bk'); }
    add(scene.createMesh({ name: 'the dark', mesh: 'sphere', radius: 6, ...plain, castsShadow: false }), `${HEADER} pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.alpha = 1.0; o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = vec3<f32>(0.004, 0.004, 0.005) * params.white; return o; }`, 'brim_dark.bk');
    // The roof, with the hole the day comes through: what is in the dark is so in the pool's mirror too, which knows no shaft but this.
    { const Y = 1.62, k = (Y - 0.08) / DOWN[1], cx = -0.045 + DOWN[0] * k, cz = DOWN[2] * k, P = [], I = [], A = 96, R = [[0, 0.262], [0, 0.6], [0, 2], [0, 9], [0.3, 9], [0.3, 0.30]]; for (const [y, d] of R) for (let j = 0; j < A; j++) { const a = 2 * Math.PI * j / A, e = d < 0.4 ? d * (1 + 0.07 * mottle(2 * Math.cos(a), 2 * Math.sin(a), 4) + 0.03 * mottle(7 * Math.cos(a), 7 * Math.sin(a), 6)) : d; P.push(cx + e * Math.cos(a), Y + y, cz + e * Math.sin(a)); } for (let i = 0; i < R.length; i++) for (let j = 0; j < A; j++) { const p = i * A + j, q = i * A + (j + 1) % A, n = (i + 1) % R.length * A; I.push(p, q, n + j, q, n + (j + 1) % A, n + j); } const m = new Mesh({ positions: new Float32Array(P), indices: new Uint32Array(I) }); m.computeNormals(); add(scene.createMesh({ name: 'the roof', data: m, ...plain }), HUNG, 'brim_hung.bk'); }
    // Crystal: tufts of needles, at the pool's edge and up the stones.
    { const L = [], tuft = (x, y, z, up, size, n) => { for (let k = 0; k < n; k++) { const d = V.unit(V.add(up, [1.7 * (r() - 0.5), 1.4 * (r() - 0.4), 1.7 * (r() - 0.5)])), s = size * (0.35 + 0.8 * r() ** 1.5), w = s * (0.030 + 0.028 * r()), a = V.unit(V.cross(d, [0.3, 0.2, 1])), b = V.cross(d, a); L.push(a[0] * w, d[0] * s, b[0] * w, x, a[1] * w, d[1] * s, b[1] * w, y, a[2] * w, d[2] * s, b[2] * w, z, 1, 1, 1, 1); } };
      for (const [x, z, s, n] of [[0.145, -0.115, 0.022, 34], [0.175, -0.080, 0.016, 26], [-0.33, -0.175, 0.020, 30], [-0.47, 0.155, 0.018, 26], [0.10, 0.165, 0.011, 20], [0.200, 0.045, 0.012, 18], [-0.17, -0.180, 0.013, 22]]) tuft(x, GROUND(x, z) - 0.001, z, [0, 0.9, 0], s, n);
      STANDS.slice(0, 10).forEach(([x, z, h, w]) => { for (let q = 0; q < 7; q++) { const a = 6.283 * r(), u = 0.2 + 0.75 * r(), k = w * (0.55 + 0.75 * (1 - u) ** 3); tuft(x + k * Math.cos(a), -0.075 + h * u, z + k * Math.sin(a), [Math.cos(a), 0.3, Math.sin(a)], 0.018 + 0.022 * r(), 18); } });
      const P = [], N = [], I = []; for (let j = 0; j < 6; j++) { const a = 2 * Math.PI * j / 6, b = a + Math.PI / 3, m = a + Math.PI / 6, o = P.length / 3; for (const q of [a, b]) for (const [y, k] of [[0, 1], [0.86, 0.8], [1, 0]]) { P.push(k * Math.cos(q), y, k * Math.sin(q)); N.push(Math.cos(m), y > 0.8 ? 0.35 : 0, Math.sin(m)); } I.push(o, o + 1, o + 3, o + 3, o + 1, o + 4, o + 1, o + 2, o + 4); } add(scene.createInstancedMesh({ name: 'needles', mesh: new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) }), instances: new Float32Array(L), twoSided: true, color: [1, 1, 1], castsShadow: true }), NEEDLE, 'brim_needle.bk'); }
    // The drops; what is thrown up where they land; dust in the shaft.
    const ball = BALL(), one = (name, more, u) => add(scene.createInstancedMesh({ name, mesh: ball, capacity: 1, instances: new Float32Array(16), color: [1, 1, 1], ...more }), WET, 'brim_wet.bk', u), drop = one('the drop', { castsShadow: true }, { sort: 0.8, much: 0.85 }), gift = one('the gift', { castsShadow: false }, { sort: 1, much: 0.55 });
    const balls = (name, many, module, u) => { const L = new Float32Array(16 * many), n = add(scene.createInstancedMesh({ name, mesh: ball, capacity: many, instances: L, castsShadow: false, color: [1, 1, 1] }), module, 'brim_small.bk', u); let k = 0; return { n, put(x, y, z, s) { if (k >= many) return; const o = 16 * k++; L.fill(0, o, o + 16); L[o] = L[o + 5] = L[o + 10] = s; L[o + 3] = x; L[o + 7] = y; L[o + 11] = z; L[o + 12] = L[o + 13] = L[o + 14] = L[o + 15] = 1; }, done() { L.fill(0, 16 * k); n.setInstances(L); k = 0; } }; };
    const spray = balls('spray', 160, WET, { sort: 0.1 }), dust = balls('dust', 260, MOTE), motes = Array.from({ length: 260 }, () => ({ a: 6.283 * r(), d: 0.24 * Math.sqrt(r()), y: 1.1 * r(), v: 0.004 + 0.012 * r(), s: 0.00022 + 0.0005 * r() ** 4 })), flung = [];
    const spot = (A, t) => { const o = 8 * Math.round(t * act.rate); return [...A.subarray(o, o + 3)]; };
    for (const [t, n, hard] of [[HIT1, 58, 1], [HIT2, 26, 0.6]]) { const p = spot(act.drop, t + 0.02); for (let k = 0; k < n; k++) { const a = 6.283 * r(), out = (0.12 + 0.50 * r()) * hard, up = (0.30 + 0.85 * r()) * hard; flung.push({ t: t + 0.012 * r(), p, v: [out * Math.cos(a), up, out * Math.sin(a)], s: DROP * (0.05 + 0.20 * r() ** 2.5) }); } }
    const all = falls(60), lay = (n, A, k) => { const o = 8 * k, [x, y, z, a, b, c, r0, flat] = A.subarray(o, o + 8), up = V.unit([a, b, c]), sx = V.unit(V.cross(Math.abs(up[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], up)), sz = V.cross(sx, up), tall = 1 - flat, wide = tall ** -0.42; n.visible = r0 > 1e-4; if (!n.visible) return; const [p, q, s] = [sx, up, sz].map((v, i) => V.mul(v, r0 * (i === 1 ? tall : wide))); n.setInstances(new Float32Array([p[0], q[0], s[0], x, p[1], q[1], s[1], y, p[2], q[2], s[2], z, 1, 1, 1, 1])); };
    const air = scene.createVolume({ name: 'mist', module: AIR, file: 'brim_air.bk', modules: MODULES, uniforms: uniforms({ white }) }); made.push(air);
    return { drop, gift, tell(name, value) { for (const n of hooked) if (!((n === drop || n === gift || n === spray.n) && name === 'much')) n.setShaderUniform(name, value); air.setShaderUniform(name, value); },
        /** k: which moment of the act (in frames); its light: how bright, where it stands. */
        at(t, k, great, small, w0, w1) {
            lay(drop, act.drop, k); lay(gift, act.gift, k); for (const b of flung) { const s = t - b.t; if (s < 0 || s > 0.8) continue; const y = b.p[1] + b.v[1] * s - 4.905 * s * s, x = b.p[0] + b.v[0] * s, z = b.p[2] + b.v[2] * s; if (y > Math.max(LEVEL, GROUND(x, z))) spray.put(x, y, z, b.s); } spray.done();
            for (const m of motes) { const y = (m.y + 0.4 * t * m.v + 20) % 1.1, u = y - 0.08, a = m.a + 0.10 * Math.sin(0.3 * t + 5 * m.a); dust.put(-0.045 + m.d * Math.cos(a) + DOWN[0] / DOWN[1] * u + 0.01 * Math.sin(0.5 * t + 9 * m.a), y, m.d * Math.sin(a) + DOWN[2] / DOWN[1] * u, m.s); } dust.done();
            const last = all.filter((d) => d.t <= t).slice(-RINGS); ringed.fill(0); last.forEach((d, i) => ringed.set([d.x, d.z, d.t, 1], 4 * i)); for (let i = last.length; i < RINGS; i++) ringed[4 * i + 2] = 1e6; ringBuf.write(ringed);
            air.setShaderUniform('glow', great + 0.4 * small); air.setShaderUniform('bead', [...w0, 1]);
        },
        destroy() { for (const n of made) n.destroy(); for (const b of buffers) b.destroy(); scene.setSSR({ enabled: false }); } };
}
