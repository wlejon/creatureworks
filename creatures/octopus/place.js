// Where the octopus lives: the lee of a reef at midday, some four metres down. Sand in ripples between lumps of old coral, live coral behind them, small fish over it; the waves' net of light on all of it, and the blue that everything far goes into.
//   reef(scene, act) -> { sun, at(t), destroy() }
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';
import { bit, fan, fish, head, staghorn, table, tubes, tuft } from './corals.js';
import { GROUND, HOLE, HOME, rocky } from './ground.js';
import { SEA } from './look.js';
import { moray } from './moray.js';
import { PUSHES, RATE, WHEN } from './motion.js';
/** The way to the sun, bent down by the water. */
export const SUN = V.unit([0.46, 0.84, -0.20]);

const HEAD = `
module hook;
import mesh;
import scene;
import sea;
struct Params { sun: vec3<f32>, time: f32, what: f32 }
@binding(4, 0) var params: uniform<Params>;
fn seen(v: mesh::Vertex) -> vec3<f32> { return v.world_pos + scene::camera.eye_world.xyz; }
/** What so much water leaves of each colour. */
fn left(c: vec3<f32>, far: f32) -> vec3<f32> { return c * exp(-vec3<f32>(0.20, 0.035, 0.020) * max(far - 0.8, 0.0)); }
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; let p = seen(v); let far = smoothstep(9.0, 3.0, v.cam_dist); o.sun_visibility = mix(0.40, sea::net(p, params.sun, params.time), far); return o; }
`;
const BOTTOM = `${HEAD.replace('params.time), far);', 'params.time), far); o.sky_visibility = s.sky_visibility * mix(1.0, 0.03, v.v0.y) * mix(1.0, 0.55, v.v0.z); o.sun_visibility = o.sun_visibility * mix(1.0, 0.05, v.v0.y); /* (down the hole hardly any light goes) */')}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = seen(v); let far = v.cam_dist; let px = far * 0.0011 / max(abs(scene::camera.proj[1][1]), 0.5); let close = 1.0 - smoothstep(0.0004, 0.0012, px); let mid = 1.0 - smoothstep(0.0015, 0.006, px); let n0 = normalize(s.normal);
    let m1 = sea::fbm(p * 7.0); let m2 = sea::fbm(p * 26.0 + vec3<f32>(3.0)); let m3 = sea::fbm(p * 88.0 + vec3<f32>(8.0)); let m4 = sea::n3(p * 330.0); let grain = sea::n3(p * 1150.0);
    // Sand: worn coral and shell, each grain its own; heavier dark ones lie in the troughs.
    let g = sea::h31(floor(p * 900.0)); var sand = mix(vec3<f32>(0.40, 0.33, 0.235), vec3<f32>(0.54, 0.46, 0.34), m2); sand = sand * (0.80 + 0.40 * mix(0.5, grain, close)); sand = mix(sand, vec3<f32>(0.20, 0.15, 0.12), 0.6 * step(0.955, g) * close); sand = mix(sand, vec3<f32>(0.88, 0.84, 0.78), 0.8 * step(g, 0.05) * close); sand = sand * mix(0.86, 1.05, smoothstep(0.3, 0.7, m1));
    // Old reef: grown over with a brown-green felt, crusts of dull pink, bare pale places, dark pits.
    let felt = mix(vec3<f32>(0.115, 0.095, 0.045), vec3<f32>(0.27, 0.225, 0.115), m3); var rock = mix(felt, vec3<f32>(0.40, 0.34, 0.25), smoothstep(0.50, 0.66, m2 * 0.6 + m3 * 0.4)); rock = mix(rock, vec3<f32>(0.43, 0.20, 0.215) * (0.7 + 0.6 * m3), smoothstep(0.560, 0.578, sea::fbm(p * 15.0 + vec3<f32>(40.0)) * 0.75 + m3 * 0.19 + m4 * 0.06) * 0.85); rock = mix(rock, vec3<f32>(0.20, 0.24, 0.085), 0.7 * smoothstep(0.56, 0.68, sea::fbm(p * 19.0 + vec3<f32>(70.0)))); rock = rock * mix(0.35, 1.08, smoothstep(0.25, 0.48, m2 * 0.45 + m3 * 0.55)) * (0.80 + 0.4 * m4);
    let r = smoothstep(0.30, 0.62, v.v0.x + 0.34 * (m2 - 0.5) + 0.20 * (m3 - 0.5)); let dust = (1.0 - r) + 0.45 * r * smoothstep(0.80, 0.98, n0.y) * smoothstep(0.52, 0.66, m1 * 0.5 + m2 * 0.5); var c = mix(rock, sand, clamp(dust, 0.0, 1.0));
    // (From near: a crust with hard edges, broken by pinholes, flecked with small pale shells and tufts of dark weed no longer than a hair is wide.)
    let bored = v.v0.z; let m5 = sea::n3(p * 640.0 + vec3<f32>(5.0)); let m6 = sea::n3(p * 170.0 + vec3<f32>(60.0)); let m7 = sea::n3(p * 620.0 + vec3<f32>(90.0)); let bare = 1.0 - clamp(dust, 0.0, 1.0);
    let m8 = sea::n3(p * 1500.0); c = c * mix(1.0, mix(0.58, 1.26, smoothstep(0.24, 0.74, m4 * 0.36 + m5 * 0.36 + m8 * 0.28)), bare * mid); c = c * (1.0 - 0.62 * bare * mid * smoothstep(0.66, 0.84, m6)); c = mix(c, vec3<f32>(0.50, 0.44, 0.34), bare * close * 0.55 * smoothstep(0.82, 0.90, m7)); c = c * mix(1.0, 0.34, bored * bare);
    c = mix(c, vec3<f32>(0.006, 0.006, 0.007), v.v0.y); let rough = clamp(r, 0.0, 1.0);
    let k = sea::rise(p * 88.0) * (0.60 * rough * mid) + sea::rise(p * 26.0) * 0.36 * rough + sea::rise(p * 330.0) * ((0.12 + 0.48 * rough) * close) + sea::rise(p * 170.0 + vec3<f32>(60.0)) * (0.45 * rough * mid) + sea::rise(p * 640.0 + vec3<f32>(5.0)) * (0.30 * rough * close) + sea::rise(p * 900.0) * (0.26 * (1.0 - rough) * close); o.normal = normalize(n0 - (k - n0 * dot(k, n0)));
    o.base_color = left(c, far); o.roughness = 0.88; o.specular = 0.25; o.metallic = 0.0; o.snow = 0.0; return o;
}`;
// All that grows: which it is (what: 0 fingers, 1 a head, 2 a fan, 3 tubes, 4 weed, 5 rubble), its colour from its instance.
const GROWN = `${HEAD}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let at = v.world_pos + scene::camera.eye_world.xyz; let t = params.time; let sway = vec3<f32>(sin(1.15 * t + 1.7 * at.x + 0.9 * at.z), 0.0, 0.6 * sin(0.9 * t + 1.3 * at.z + 2.0)) * 0.7 + vec3<f32>(sin(2.7 * t + 9.0 * at.x), 0.0, cos(2.3 * t + 8.0 * at.z)) * 0.18; var much = 0.0; if (params.what > 1.5 && params.what < 2.5) { much = 0.030; } if (params.what > 3.5 && params.what < 4.5) { much = 0.55 * length((v.model * vec4<f32>(0.0, 1.0, 0.0, 0.0)).xyz); }
    let d = sway * (much * v.color.z); o.world_pos = v.world_pos + d; o.pos = v.pos + d; o.v0 = v.color; o.v1 = v.instance_color; o.v2 = vec4<f32>(v.rest, length((v.model * vec4<f32>(0.0, 1.0, 0.0, 0.0)).xyz)); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; /* (or the engine takes its colour's fourth number for how clear it is, and the page behind the picture shows through, sharp over whatever is blurred) */ let p = seen(v); let q =v.v2.xyz * v.v2.w; let far = v.cam_dist; let n0 = normalize(s.normal); let near = 1.0 - smoothstep(1.2, 4.0, far); let m = sea::fbm(q * 60.0); var c = v.v1.xyz * (0.75 + 0.5 * m); var lift = vec3<f32>(0.0);
    if (params.what < 0.5) { let i = q * 210.0; let k = sea::n3(i); c = c * mix(0.62, 1.12, smoothstep(0.35, 0.75, mix(0.5, k, near))); c = mix(c, vec3<f32>(0.80, 0.78, 0.72), 0.75 * smoothstep(0.80, 1.0, v.v0.x)); c = c * mix(0.35, 1.0, smoothstep(0.0, 0.35, v.v0.x)); lift = sea::rise(i) * (0.75 * near); }
    else if (params.what < 1.5) { let w = q * 26.0; let bend = vec3<f32>(sea::n3(w * 0.8), sea::n3(w * 0.8 + vec3<f32>(9.0)), sea::n3(w * 0.8 + vec3<f32>(17.0))); let f = sea::n3(w * 1.6 + bend * 2.6); let ridge = smoothstep(0.02, 0.11, abs(f - 0.5)); c = c * mix(0.42, 1.10, ridge); lift = sea::rise(w * 1.6 + bend * 2.6) * (sign(0.5 - f) * -0.55 * (1.0 - smoothstep(0.06, 0.16, abs(f - 0.5)))) + sea::rise(q * 240.0) * 0.25 * near; }
    else if (params.what < 2.5) { c = c * (0.8 + 0.4 * v.v0.y); }
    else if (params.what < 3.5) { c = mix(c, c * vec3<f32>(0.10, 0.06, 0.07), smoothstep(0.35, 0.95, v.v0.w)); lift = sea::rise(q * 170.0) * 0.45; }
    else if (params.what < 4.5) { c = c * mix(0.35, 1.25, v.v0.x) * (0.7 + 0.6 * v.v0.y); }
    else { let r = sea::fbm(q * 150.0 + p * 9.0); c = mix(c, vec3<f32>(0.20, 0.16, 0.08), 0.75 * smoothstep(0.46, 0.62, r)); c = mix(c, vec3<f32>(0.42, 0.20, 0.21), 0.6 * smoothstep(0.62, 0.70, sea::fbm(p * 60.0))); lift = sea::rise(q * 260.0) * 0.55 * near; }
    o.normal = normalize(n0 - (lift - n0 * dot(lift, n0))); o.base_color = left(clamp(c, vec3<f32>(0.0), vec3<f32>(0.9)), far); o.roughness = 0.78; o.specular = 0.3; o.metallic = 0.0; o.snow = 0.0; return o;
}`;
const FISH = `${HEAD}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let a = v.instance_color.w; let u = v.color.x; let w = 0.10 * u * u * sin(v.instance_color.z * 1.0 - 5.0 * u + 40.0 * a); let d = (v.model * vec4<f32>(w, 0.0, 0.0, 0.0)).xyz; o.pos = v.pos + d; o.world_pos = v.world_pos + d; o.v0 = v.color; o.v1 = v.instance_color; o.v2 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let p = v.v2.xyz; let blue = v.v1.x; let up = smoothstep(-0.12, 0.16, p.y); var c = mix(mix(vec3<f32>(0.55, 0.62, 0.62), vec3<f32>(0.10, 0.30, 0.42), up), mix(vec3<f32>(0.80, 0.44, 0.24), vec3<f32>(0.72, 0.20, 0.07), up), blue); c = mix(c, c * 0.6, v.v0.y); c = mix(c, vec3<f32>(0.01), smoothstep(0.024, 0.018, length(p.yz - vec2<f32>(0.035, 0.375))));
    o.base_color = left(c, v.cam_dist); o.roughness = 0.35; o.specular = 0.7; o.metallic = 0.0; o.snow = 0.0; return o;
}`;
// Specks that hang in it.
const SPECK = `${HEAD}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.alpha = 1.0; o.base_color = vec3<f32>(0.75, 0.80, 0.78); o.roughness = 1.0; o.specular = 0.0; o.subsurface = 0.8; o.snow = 0.0; return o; }`;
// The water itself: how it takes what is far; the light that comes down through it in shafts; and what is let go in it: ink, and silt thrown up (each puff: where, how wide; how thick, how much of it is silt, its own number).
const WATER = `
module hook;
import volume;
import scene;
import sea;
struct Params { sun: vec3<f32>, time: f32, ball: vec4<f32>, many: f32 }
@binding(4, 0) var params: uniform<Params>;
@binding(4, 14) var puffs: read_buffer<vec4<f32>>;
fn thick(p: vec3<f32>) -> vec2<f32> {
    var ink = 0.0; var silt = 0.0; // (Turned every way: noise on a grid shows its grid in anything so dark.)
    let r = vec3<f32>(0.36 * p.x + 0.48 * p.y - 0.80 * p.z, -0.80 * p.x + 0.60 * p.y, 0.48 * p.x + 0.64 * p.y + 0.60 * p.z); let w = r * 9.0 + vec3<f32>(0.0, -0.22 * params.time, 0.0); let bend = vec3<f32>(sea::fbm(w), sea::fbm(w.zxy + vec3<f32>(19.0)), sea::fbm(w.yzx + vec3<f32>(37.0))) - vec3<f32>(0.5); let q = p + bend * 0.11; let drawn = p - vec3<f32>(0.80, 0.08, 0.12) * p.x + bend * 0.10; /* (ink is drawn out in threads along the jet it was thrown with) */
    let fine = sea::fbm(r * 26.0 + bend * 5.0); let threads = sea::fbm(vec3<f32>(0.80 * drawn.y - 0.60 * drawn.z, drawn.x + 0.3 * drawn.y, 0.60 * drawn.y + 0.80 * drawn.z) * 34.0);
    for (var i = 0; i < (params.many as i32); i = i + 1) { let a = puffs[3 * i]; let b = puffs[3 * i + 1]; let j = puffs[3 * i + 2]; let o = q - a.xyz; let on = dot(o, j.xyz); let d = length(o - j.xyz * on * (1.0 - 1.0 / j.w)) / a.w; if (d < 1.0) { let k = b.x * smoothstep(1.0, 0.0, d + mix((1.5 + 1.5 * b.w) * max(threads - 0.34, 0.0), 0.7 * max(fine - 0.36, 0.0), b.y)) * (1.0 + 0.9 * b.w * (1.0 - b.y)); /* (the older it is the more it is torn, and what is left of it hangs in threads) */ ink = ink + k * (1.0 - b.y); silt = silt + k * b.y; } } return vec2<f32>(ink, silt);
}
pub fn volume(ray: volume::Ray) -> volume::Light {
    let far = min(ray.scene_dist, 40.0); let eye = scene::camera.eye_world.xyz; let up = ray.dir.y; let jit = fract(52.98 * fract(0.067 * ray.pixel.x + 0.0058 * ray.pixel.y) + 0.618 * volume::march_index());
    // The blue at the end of it, brighter toward the top and the sun.
    let to = max(dot(ray.dir, params.sun), 0.0); let blue = mix(vec3<f32>(60.0, 780.0, 1750.0), vec3<f32>(420.0, 3300.0, 5200.0), smoothstep(-0.15, 0.70, up)) + vec3<f32>(700.0, 1700.0, 1900.0) * pow(to, 5.0); let T = exp(-0.12 * max(far - 0.7, 0.0));
    var shaft = 0.0; let reach = min(far, 6.0); for (var i = 0; i < 12; i = i + 1) { let t = reach * ((i as f32) + jit) / 12.0; let p = eye + ray.dir * t; let c = (p.xz - params.sun.xz * (p.y / params.sun.y)) * 3.1; let k = sea::n3(vec3<f32>(c, 0.35 * params.time)) * 0.6 + sea::n3(vec3<f32>(c * 2.7, 0.6 * params.time + 9.0)) * 0.4; shaft = shaft + exp(-0.165 * t) * (0.25 + 2.4 * smoothstep(0.50, 0.72, k)); }
    var rad = blue * (1.0 - T) + vec3<f32>(150.0, 480.0, 560.0) * (shaft * reach / 12.0 * 0.16 * (1.0 + 3.0 * to)); var trans = T; var deep = min(far, 8.0) * 0.6;
    if (params.many > 0.5) { let o = eye - params.ball.xyz; let b = dot(o, ray.dir); let h = b * b - dot(o, o) + params.ball.w * params.ball.w; if (h > 0.0) { let s = sqrt(h); let t0 = max(-b - s, 0.0); let t1 = min(-b + s, far); if (t1 > t0) { let n = 56; let dt = (t1 - t0) / (n as f32); var T2 = 1.0; var got = vec3<f32>(0.0); var where = 0.0; var sum = 0.0;
        for (var i = 0; i < n; i = i + 1) { let t = t0 + dt * ((i as f32) + jit); let p = eye + ray.dir * t; let k = thick(p); let all = k.x + k.y; if (all > 0.01) { let a = 1.0 - exp(-all * dt); let l = thick(p + params.sun * 0.05); let lit = exp(-(l.x + l.y) * 0.06); let c = (vec3<f32>(150.0, 120.0, 115.0) * k.x + vec3<f32>(5200.0, 5300.0, 4300.0) * k.y) / all; got = got + c * ((0.25 + 0.75 * lit) * T2 * a); where = where + t * T2 * a; sum = sum + T2 * a; T2 = T2 * (1.0 - a); if (T2 < 0.01) { break; } } }
        if (sum > 0.001) { let m = where / sum; let f = exp(-0.165 * m); rad = blue * (1.0 - f) + got * f + (rad - blue * (1.0 - f)) * T2; trans = T * T2; deep = mix(deep, m, sum); } } } }
    return volume::light(rad / max(1.0 - 0.0 * trans, 1e-3), trans, deep);
}`;

/** The rest of the reef, further than its arms ever come: great lumps and walls, going off into the blue. */
const FAR = [[-0.4, -2.3, 1.7, 0.75, 0.62], [1.9, -1.9, 0.9, 0.8, 0.85], [-2.7, -1.6, 0.8, 0.9, 0.62], [3.5, -3.4, 1.7, 1.5, 1.7], [-3.4, -4.4, 2.0, 1.6, 1.9], [0.6, -5.6, 2.6, 1.6, 1.6], [6.4, -6.2, 3.0, 2.4, 2.7], [-7.4, -6.4, 3.2, 2.6, 2.9], [2.5, 0.7, 0.6, 0.55, 0.40], [3.9, 0.4, 1.2, 1.3, 1.2], [-3.3, 0.7, 0.9, 0.8, 0.7], [-5.6, 0.2, 1.7, 1.8, 1.5], [0.5, -9.5, 6, 2.5, 2.7], [1.7, 3.6, 1.2, 1.0, 0.9], [-2.4, 4.0, 1.6, 1.1, 1.2]];
const mound = (x, z) => { let y = 0; for (const [a, b, r, s, h] of FAR) { const d = Math.hypot((x - a) / r, (z - b) / s) / (1 + 0.22 * mottle(1.9 * x + a, 1.9 * z, 4)); if (d < 1.2) y = Math.max(y, h * smooth(1.15, 0.25, d) * (1 + 0.22 * mottle(3.1 * x, 3.1 * z, a))); } return y > 0 ? y * (1 + 0.10 * mottle(9 * x, 9 * z, 3)) + 0.02 * mottle(24 * x, 24 * z, 6) * smooth(0, 0.1, y) : 0; };
export const land = (x, z) => GROUND(x, z) + mound(x, z);
/** How far old reef is eaten away under what an arm lies on there: holes that worms and urchins left, a crust broken between knobs, never above it (so nothing that lies on it goes in). */
const eaten = (x, z) => { const k = smooth(0.012, 0.035, rocky(x, z)) * smooth(1.5, 2.3, Math.hypot(x - HOLE.at[0], z - HOLE.at[1]) / HOLE.r); if (k <= 0) return 0; const a = 1.7 * mottle(20 * x, 20 * z, 12), b = mottle(46 * x + a, 46 * z - a, 13), c = mottle(105 * x + b, 105 * z + a, 14), d = mottle(230 * x, 230 * z, 15); return k * (0.0070 * smooth(0.20, 0.62, b) + 0.0050 * smooth(0.12, 0.0, Math.abs(c)) * smooth(-0.2, 0.4, a) + 0.0030 * smooth(0.25, 0.6, c) + 0.0012 * (0.5 + 0.5 * d)); };

export function reef(scene, act) {
    const made = [], buffers = [], hooked = [], add = (n, module, file, what = 0) => { n.setShader({ module, file, modules: { sea: SEA }, uniforms: { sun: SUN, time: 0, what } }); made.push(n); hooked.push(n); return n; }, rnd = random(5), R = () => rnd() - 0.5;
    made.push(scene.createLight({ type: 'directional', direction: V.mul(SUN, -1), color: [0.80, 1.0, 0.97], intensity: 215000, castsShadow: true, name: 'sun' })); scene.setAtmosphere({ groundAlbedo: [0.12, 0.34, 0.42], turbidity: 3 }); scene.setBloom({ threshold: 1.3, intensity: 0.22, radius: 1.0 });
    // ── The bottom ──
    { const line = (a, b, d, out, n) => { const L = []; for (let i = n; i > 0; i--) L.push(a - out * (i / n) ** 2.6 - 0.006 * i); for (let v = a; v <= b + 1e-6; v += d) L.push(v); for (let i = 1; i <= n; i++) L.push(b + out * (i / n) ** 2.6 + 0.006 * i); return L; }, X = line(-1.30, 1.25, 0.0030, 26, 130), Z = line(-0.50, 0.60, 0.0030, 26, 130), P = new Float32Array(3 * X.length * Z.length), C = new Float32Array(4 * X.length * Z.length), I = new Uint32Array(6 * (X.length - 1) * (Z.length - 1)); let i = 0, q = 0;
        for (const z of Z) for (const x of X) { const m = mound(x, z), e = eaten(x, z), y = GROUND(x, z) + m - e, d = Math.hypot(x - HOLE.at[0], z - HOLE.at[1]); P.set([x, y, z], 3 * i); C.set([clamp(34 * rocky(x, z) + 14 * m), smooth(1.20, 1.00, d / HOLE.r), clamp(e / 0.008), 1], 4 * i); i++; } const W = X.length; for (let b = 0; b + 1 < Z.length; b++) for (let a = 0; a + 1 < W; a++) { const k = b * W + a; I.set([k, k + W, k + 1, k + 1, k + W, k + W + 1], q); q += 6; }
        const mesh = new Mesh({ positions: P, colors: C, indices: I }); mesh.computeNormals(); add(scene.createMesh({ name: 'the bottom', mesh, color: [1, 1, 1], roughness: 0.9 }), BOTTOM, 'octopus_bottom.bk'); }
    // ── What grows ──
    const mesh = (g) => new Mesh({ positions: g.P, normals: g.N, colors: g.C, indices: g.I }), many = (name, g, list, what, more) => { if (!list.length) return null; const n = add(scene.createInstancedMesh({ name, mesh: mesh(g), capacity: list.length / 16, instances: new Float32Array(list), color: [1, 1, 1], roughness: 0.8, twoSided: true, ...more }), GROWN, 'octopus_grown.bk', what); return n; };
    const set = (L, p, yaw, size, c, { lean = 0, up = [0, 1, 0], tall = 1 } = {}) => { const n = V.unit(V.add(V.mul(up, lean), [0, 1 - lean, 0])), x = V.unit(V.cross(n, [Math.sin(yaw), 0, Math.cos(yaw)])), z = V.cross(x, n), s = size; L.push(x[0] * s, n[0] * s * tall, z[0] * s, p[0], x[1] * s, n[1] * s * tall, z[1] * s, p[1], x[2] * s, n[2] * s * tall, z[2] * s, p[2], ...c, rnd()); }, face = (x, z) => { const e = 0.02; return V.unit([land(x - e, z) - land(x + e, z), 2 * e, land(x, z - e) - land(x, z + e)]); };
    // (Clear of all that its arms may come to, and of where it is looked at from.)
    const clear = (x, z, r) => { const u = clamp((x - HOME[0]) / 1.05), d = Math.hypot(x - (HOME[0] + 1.05 * u), z - 0.04); return d > 0.56 + r && !(z > 0.45 && z < 2.6 && Math.abs(x) < 1.9); }, DUN = [[0.50, 0.33, 0.13], [0.36, 0.27, 0.12], [0.55, 0.45, 0.26], [0.30, 0.36, 0.20], [0.50, 0.28, 0.33], [0.24, 0.33, 0.46], [0.60, 0.50, 0.20]], tint = () => { const c = DUN[Math.floor(rnd() * DUN.length)], k = 0.8 + 0.4 * rnd(); return c.map((v) => v * k); };
    const grown = [[], [], [], []], tables = [[], []], heads = [[], []], fans = [[], []], pipes = [[], []], spot = (r) => { for (let k = 0; k < 60; k++) { const [a, b, w, s] = FAR[Math.floor(rnd() * FAR.length)], x = a + 1.9 * R() * w, z = b + 1.9 * R() * s; if (clear(x, z, r) && mound(x, z) > 0.12) return [x, z]; } return [4, -4]; };
    for (let i = 0; i < 260; i++) { const s = 0.22 + 0.42 * rnd(), [x, z] = spot(0.25 * s); set(grown[i % 4], [x, land(x, z) - 0.02, z], 6.3 * rnd(), s, tint(), { lean: 0.35, up: face(x, z) }); }
    for (let i = 0; i < 34; i++) { const s = 0.6 + 1.0 * rnd(), [x, z] = spot(0.4 * s); set(tables[i % 2], [x, land(x, z) - 0.05, z], 6.3 * rnd(), s, tint(), { lean: 0.15, up: face(x, z) }); }
    for (let i = 0; i < 230; i++) { const s = 0.10 + 0.42 * rnd() ** 2, [x, z] = spot(0.5 * s); set(heads[i % 2], [x, land(x, z) - 0.08 * s, z], 6.3 * rnd(), s, tint(), { lean: 0.6, up: face(x, z) }); }
    for (let i = 0; i < 26; i++) { const s = 0.7 + 0.9 * rnd(), [x, z] = spot(0.2); set(fans[i % 2], [x, land(x, z) - 0.02, z], 0.5 * R() + (rnd() < 0.3 ? 1 : 0), s, [[0.42, 0.13, 0.26], [0.52, 0.25, 0.08], [0.34, 0.12, 0.38]][i % 3]); }
    for (let i = 0; i < 30; i++) { const s = 0.5 + 0.8 * rnd(), [x, z] = spot(0.2); set(pipes[i % 2], [x, land(x, z) - 0.01, z], 6.3 * rnd(), s, [[0.42, 0.20, 0.36], [0.50, 0.40, 0.10], [0.42, 0.24, 0.14]][i % 3]); }
    // Some set by hand, near, that make the picture: a stand of staghorn behind the rock it sits on, a head and a fan beside the far one.
    for (const [k, x, z, s, c] of [[0, -0.42, -0.70, 0.55, DUN[0]], [1, -1.55, -0.55, 0.75, DUN[5]], [2, 0.32, -0.92, 0.62, DUN[4]], [3, 1.35, -0.55, 0.70, DUN[2]], [0, -1.02, -0.98, 0.42, DUN[2]], [1, 1.62, 0.22, 0.6, DUN[0]]]) set(grown[k], [x, land(x, z) - 0.02, z], 6.3 * rnd(), s, c); for (const [k, x, z, s, c] of [[0, 1.02, -0.28, 0.17, DUN[6]], [1, 1.12, -0.06, 0.12, DUN[4]], [0, -0.30, -0.66, 0.16, DUN[3]], [1, -1.42, -0.30, 0.20, DUN[2]], [1, 0.05, -0.75, 0.22, DUN[0]]]) set(heads[k], [x, land(x, z) - 0.02, z], 6.3 * rnd(), s, c); set(fans[0], [0.72, land(0.72, -0.60) - 0.02, -0.60], 0.3, 0.75, [0.46, 0.14, 0.30]); set(fans[1], [-0.72, land(-0.72, -0.85) - 0.02, -0.85], -0.2, 0.9, [0.50, 0.24, 0.08]); set(pipes[0], [1.05, land(1.05, 0.12) - 0.01, 0.12], 1, 0.45, [0.46, 0.20, 0.38]); set(pipes[1], [-0.12, land(-0.12, -0.72) - 0.01, -0.72], 2, 0.6, [0.52, 0.42, 0.10]);
    grown.forEach((L, i) => many(`staghorn ${i}`, staghorn(11 + 7 * i, 6 + i), L, 0)); tables.forEach((L, i) => many(`table ${i}`, table(3 + i), L, 0)); heads.forEach((L, i) => many(`head ${i}`, head(2 + 5 * i), L, 1)); fans.forEach((L, i) => many(`fan ${i}`, fan(4 + i), L, 2)); pipes.forEach((L, i) => many(`tubes ${i}`, tubes(6 + i, 5 + i), L, 3));
    // Weed on the rocks: a short felt of it all over, longer away from where it goes; rubble and shell in the sand, sunk.
    const weed = [[], []], bits = [[], [], []]; for (let i = 0; i < 26000; i++) { const x = -1.8 + 3.6 * rnd(), z = -1.1 + 1.75 * rnd(), k = rocky(x, z); if (k < 0.028 || Math.hypot(x - HOLE.at[0], z - HOLE.at[1]) < 2.2 * HOLE.r || mottle(9 * x, 9 * z, 2) + 0.7 * R() < -0.05) continue; const far = clear(x, z, -0.12), s = far ? 0.008 + 0.018 * rnd() ** 2 : 0.0030 + 0.0048 * rnd() ** 2, g = 0.7 + 0.6 * rnd(); set(weed[i % 2], [x, GROUND(x, z) - eaten(x, z) - 0.0006, z], 6.3 * rnd(), s, (mottle(5 * x, 5 * z, 9) > 0.1 ? [0.22, 0.21, 0.065] : [0.27, 0.185, 0.085]).map((v) => v * g), { lean: 0.8, up: face(x, z) }); }
    for (let i = 0; i < 2600; i++) { const far = rnd() < 0.35, x = far ? 9 * R() : -1.6 + 3.2 * rnd(), z = far ? -4.5 + 6 * rnd() : -0.9 + 1.9 * rnd(), m = mound(x, z) + rocky(x, z); if (m > 0.05) continue; const drift = mottle(3 * x, 3 * z, 5) + 0.9 * smooth(0, 0.03, m); if (drift < 0.9 * rnd() - 0.15) continue; const s = 0.0028 + (clear(x, z, -0.1) ? 0.034 : 0.0075) * rnd() ** 3.2, w = 0.8 + 0.4 * rnd(); set(bits[i % 3], [x, land(x, z) + 0.05 * s, z], 6.3 * rnd(), s, [0.62 * w, 0.55 * w, 0.44 * w], { lean: 0.5, up: [R(), 0.6, R()] }); }
    weed.forEach((L, i) => many(`weed ${i}`, tuft(8 + i, 8), L, 4)); bits.forEach((L, i) => many(`rubble ${i}`, bit(3 + 4 * i, [1, 2.6, 1.5][i]), L, 5));
    // ── What lives over it: small fish, that hang there, and go to ground together when it flees ──
    const F = Array.from({ length: 130 }, (_, i) => { const s = i % 3, c = [[-0.35, 0.42, -1.15], [0.85, 0.66, -1.05], [0.1, 0.95, -3.0]][s]; return { c: [c[0] + 1.3 * R(), c[1] + 0.55 * R(), c[2] + 0.9 * R()], a: 6.3 * rnd(), v: 0.5 + 0.6 * rnd(), r: 0.10 + 0.16 * rnd(), size: (s === 2 ? 0.085 : 0.055) * (0.75 + 0.5 * rnd()), warm: s === 1 ? 1 : 0, late: 0.35 * rnd(), own: rnd() }; }), school = new Float32Array(16 * F.length), fishes = add(scene.createInstancedMesh({ name: 'fish', mesh: mesh(fish()), capacity: F.length, instances: school, color: [1, 1, 1], roughness: 0.4, twoSided: true }), FISH, 'octopus_fish.bk'); fishes.frustumCulled = false;
    const goes = (f, t) => { const u = t * f.v * 0.8 + f.a, flee = smooth(WHEN.gone + 0.05 + f.late, WHEN.gone + 0.75 + f.late, t) * (1 - 0.8 * smooth(27, 32, t)); return [f.c[0] + f.r * Math.sin(u) + 0.10 * Math.sin(0.31 * t + f.a) + 0.25 * flee * Math.sin(f.a), f.c[1] + 0.35 * f.r * Math.sin(1.3 * u + 1) - 0.42 * flee * f.c[1], f.c[2] + 0.7 * f.r * Math.cos(0.8 * u) - 0.35 * flee]; };
    // Specks, that go to and fro with the swell.
    const D = Array.from({ length: 900 }, () => [2.6 * R(), 1.3 * rnd(), 2.4 * R(), 0.00035 + 0.0007 * rnd() ** 3, 6.3 * rnd()]), dust = new Float32Array(16 * D.length), ico = new Mesh({ positions: new Float32Array([0, 1, 0, 0.94, -0.33, 0, -0.47, -0.33, 0.82, -0.47, -0.33, -0.82]), indices: new Uint32Array([0, 2, 1, 0, 3, 2, 0, 1, 3, 1, 2, 3]) }); ico.computeFlatNormals(); const specks = add(scene.createInstancedMesh({ name: 'specks', mesh: ico, capacity: D.length, instances: dust, castsShadow: false, twoSided: true, color: [1, 1, 1] }), SPECK, 'octopus_speck.bk'); specks.frustumCulled = false;
    // ── The water, and what is let go in it ──
    const MOST = 80, puffs = new Float32Array(12 * MOST), buf = bro.kernel.createBuffer(puffs), water = scene.createVolume({ name: 'water', module: WATER, file: 'octopus_water.bk', modules: { sea: SEA }, uniforms: { sun: SUN, time: 0, ball: [0, 0, 0, 0], many: 0 } }); water.setShaderBuffer('puffs', buf); made.push(water); buffers.push(buf);
    // (Each: when, from where, which way, how fast, how wide it gets, how much of it there is, whether silt.)
    const B = []; const from = (t) => { const f = clamp(Math.round(t * RATE), 0, act.count - 1); return [[...act.blow.subarray(6 * f, 6 * f + 3)], [...act.blow.subarray(6 * f + 3, 6 * f + 6)]]; }; PUSHES.forEach(([t0, hard], i) => { const n = [40, 13, 5][i]; for (let k = 0; k < n; k++) { const t = t0 + 0.012 + 0.0085 * k * (i ? 1.4 : 1), [p, d] = from(t), wide = 0.05 + 0.20 * k / n; /* (out of its funnel, the way that points, under its arms: a stream at first, broader as it is used up) */ B.push({ t, p, d: V.unit([Math.max(d[0], 0) + 0.65 + wide * R(), Math.max(d[1], -0.1) + 0.12 + 0.34 * k / n + wide * R(), 0.2 * d[2] + 0.12 + wide * R()]), v: (1.90 - 1.35 * k / n) * (0.8 + 0.4 * rnd()) * hard, r: 0.065 + 0.115 * rnd(), m: [0.200, 0.055, 0.025][i] * (0.6 + 0.8 * rnd()), silt: 0, own: rnd() }); } });
    { const f = Math.round((WHEN.gone + 0.05) * RATE), c = [...act.chest.subarray(3 * f, 3 * f + 3)]; for (let k = 0; k < 9; k++) { const a = 6.3 * k / 9 + rnd(), p = [c[0] + 0.12 * Math.cos(a), 0, c[2] + 0.12 * Math.sin(a)]; p[1] = GROUND(p[0], p[2]) + 0.01; B.push({ t: WHEN.gone + 0.02 + 0.08 * rnd(), p, d: V.unit([Math.cos(a), 0.55, Math.sin(a)]), v: 0.28, r: 0.09 + 0.05 * rnd(), m: 0.055, silt: 1, own: rnd() }); } const g = Math.round((WHEN.down + 0.25) * RATE), e = [...act.chest.subarray(3 * g, 3 * g + 3)]; for (let k = 0; k < 7; k++) { const a = 6.3 * k / 7, p = [e[0] + 0.17 * Math.cos(a), 0, e[2] + 0.17 * Math.sin(a)]; p[1] = GROUND(p[0], p[2]) + 0.008; B.push({ t: WHEN.down + 0.2 + 0.2 * rnd(), p, d: V.unit([Math.cos(a), 0.5, Math.sin(a)]), v: 0.14, r: 0.07, m: 0.022, silt: 1, own: rnd() }); } }
    // (What its bite throws up out of the hole.)
    for (let k = 0; k < 8; k++) { const a = 6.3 * k / 8 + rnd(), p = [HOLE.at[0] + 0.022 * Math.cos(a), 0, HOLE.at[1] + 0.022 * Math.sin(a)]; p[1] = GROUND(HOLE.at[0] - 1.7 * HOLE.r, HOLE.at[1]) - 0.004; B.push({ t: WHEN.bite + 0.01 + 0.05 * rnd(), p, d: V.unit([0.6 * Math.cos(a), 0.8, 0.6 * Math.sin(a)]), v: 0.20 + 0.12 * rnd(), r: 0.045 + 0.025 * rnd(), m: 0.022, silt: 1, own: rnd() }); }
    B.sort((a, b) => b.silt - a.silt);
    const own = moray(scene, add, HEAD);
    let eye = [0, 0.3, 1], last = null;
    return { sun: SUN, seen(e) { const cut = V.len(V.sub(e, eye)) > 0.3; eye = e; if (cut && last !== null) this.at(last); },
        at(t) { last = t; for (const n of hooked) n.setShaderUniform('time', t); water.setShaderUniform('time', t); own.at(t);
            F.forEach((f, i) => { const p = goes(f, t), q = goes(f, t + 0.05), d = V.sub(q, p), z = V.unit([d[0], 0.5 * d[1], d[2]]), x = V.unit(V.cross([0, 1, 0], z)), y = V.cross(z, x), s = f.size, k = 16 * i; for (let r = 0; r < 3; r++) { school[k + 4 * r] = x[r] * s; school[k + 4 * r + 1] = y[r] * s; school[k + 4 * r + 2] = z[r] * s; school[k + 4 * r + 3] = p[r]; } school[k + 12] = f.warm; school[k + 13] = 0; school[k + 14] = 13 * t * f.v; school[k + 15] = f.own; }); fishes.setInstances(school);
            // (None right before the eye: it would be seen as the four-sided thing it is.)
            D.forEach(([x, y, z, s0, a], i) => { const k = 16 * i, w = 0.03 * Math.sin(0.9 * t + a); dust[k + 3] = x + 0.045 * Math.sin(1.1 * t) + w; dust[k + 7] = 0.02 + ((y - 0.012 * t + 9.1) % 1.3) + 0.01 * Math.sin(1.3 * t + a); dust[k + 11] = z + 0.02 * Math.cos(0.9 * t + a); const s = s0 * smooth(0.55, 1.1, Math.hypot(dust[k + 3] - eye[0], dust[k + 7] - eye[1], dust[k + 11] - eye[2])); dust[k] = dust[k + 5] = dust[k + 10] = s; dust[k + 12] = dust[k + 13] = dust[k + 14] = dust[k + 15] = 1; }); specks.setInstances(dust);
            let n = 0; const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const b of B) { const s = t - b.t; if (s <= 0 || n >= MOST) continue; const far = b.v * (1 - Math.exp(-3.4 * s)) / 3.4, r = b.silt ? b.r * (0.22 + 1.05 * (1 - Math.exp(-1.5 * s)) + 0.10 * s) : b.r * (0.07 + 1.25 * (1 - Math.exp(-1.7 * s)) + 0.16 * s), p = [0, 1, 2].map((e) => b.p[e] + b.d[e] * far + [0.022, b.silt ? -0.004 : 0.012, -0.010][e] * s), long = b.silt ? 1 : 1.35 + 2.2 * Math.exp(-2.2 * s), k = b.m * 0.050 / (r * r * r * long) * Math.exp(-s * (b.silt ? 0.55 : 0.42)) * smooth(0, b.silt ? 0.05 : 0.09, s); if (k < 0.02) continue; puffs.set([...p, r, Math.min(k, b.silt ? 7 : 34), b.silt, b.own, smooth(0.1, 1.6, s), ...b.d, long], 12 * n++); for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], p[e] - r * long); hi[e] = Math.max(hi[e], p[e] + r * long); } }
            buf.write(puffs); water.setShaderUniform('many', n); if (n) water.setShaderUniform('ball', [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, 0.5 * Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) + 0.04]); },
        destroy() { own.destroy(); for (const n of made) n.destroy(); for (const b of buffers) b.destroy(); } };
}
