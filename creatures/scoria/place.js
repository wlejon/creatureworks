// Where Scoria slept: a ledge of black cinder at the edge of a crater, over a sea of cloud, as the sun comes up out of it. Steam from three vents; the night's ash still coming down a little.
//   place(scene, { white, act, rate }) -> { at(t), eye(from), tell(name, value), destroy() }      white: what is as bright as white paper here
//   high(x, z): the ground. Where she goes it is level; the edge is at z = 1.3 before (0, 0).
// Her dust is laid out here too: a little from under each foot, a cloud of ash off her as she shakes, what her wings blow up as she goes; and the sparks she calls up.
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { NOISE, SUN } from './look.js';
import { COLUMN, columns, lowered } from './columns.js';
import { jetOf } from './fire.js';
import { FALLS, HERE, LEAP, SHAKE } from './motion.js';
import { AT, LIPS, NECK, OF, hd } from './body.js';

const FIRE = [LEAP - 3.68, LEAP - 2.16]; // (from when to when it comes out of her: motion.js's jaw and glow go with it. Over as her head begins to fall: the last of it is not blown at the ground)
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }, n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const brink = (x) => 1.32 + 0.35 * (n2(0.9 * x + 40, 3) - 0.5) - 0.020 * x * x / (1 + 0.03 * Math.abs(x) ** 1.3);
export function high(x, z) {
    // (How far from where she lies and walks: there it is level.)
    const u = clamp(((x - HERE[0]) * -HERE[0] + (z - HERE[1]) * -HERE[1]) / (HERE[0] ** 2 + HERE[1] ** 2)), off = Math.hypot(x - HERE[0] * (1 - u), z - HERE[1] * (1 - u)), away = smooth(1.5, 5.0, off), d = z - brink(x);
    // (Behind and to both sides it rises; and comes to a crest there, broken, and goes down beyond it.)
    const back = Math.max(0, -z - 8.5), side = Math.abs(x + 1.5), crest = smooth(25, 70, back) * (13 * (n2(0.045 * x + 7, 0.045 * z) - 0.5) + 5 * (n2(0.16 * x, 0.16 * z + 3) - 0.5));
    let y = away * (0.55 * (n2(0.35 * x + 9, 0.35 * z) - 0.42) + 0.20 * (n2(1.3 * x, 1.3 * z + 5) - 0.5)) + smooth(0.9, 2.5, off) * 0.05 * (n2(4 * x, 4 * z) - 0.5) + 0.336 * back ** 1.12 + 0.10 * Math.max(0, side - 8) ** 1.2 + crest - 0.012 * Math.max(0, back - 45) ** 2 - 0.009 * Math.max(0, side - 55) ** 2;
    if (d <= 0) return y;
    const top = y;
    // (Over the edge: the mountain's own side, in ridges and gullies; and that broken into beds, each a wall with a ledge on it, out of which blocks have gone here and stand there.)
    y -= 1.9 * d ** 1.02 + smooth(1, 14, d) * (0.45 * Math.min(d, 60) * (n2(0.055 * x + 3, 0.02 * z) - 0.35) + 5.0 * n2(0.21 * x, 0.11 * z));
    const cell = (k, s) => { const u = k * x + 0.35 * n2(1.7 * k * x + s, 1.7 * k * z), v = k * z + 0.35 * n2(1.7 * k * x, 1.7 * k * z + s), i = Math.floor(u), j = Math.floor(v); let best = 9, h = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const o = (i + a + 0.15 + 0.7 * hash(i + a + s, j + b) - u) ** 2 + (j + b + 0.15 + 0.7 * hash(i + a, j + b + 7 + s) - v) ** 2; if (o < best) { best = o; h = hash(i + a + 31 + s, j + b) + 0.75 * (hash(i + a + 5, j + b + s) - 0.5) * (i + a + 0.5 - u) + 0.75 * (hash(i + a, j + b + 63 + s) - 0.5) * (j + b + 0.5 - v); /* (each block's top leans its own way) */ } } return h; };
    const warp = 3.4 * n2(0.06 * x + 5, 0.05 * z) + 0.7 * n2(0.3 * x, 0.3 * z + 2), BED = 3.3, t = (y + warp + 2.3 * (cell(0.42, 0) - 0.5) + 0.9 * (cell(1.1, 50) - 0.5)) / BED, i = Math.floor(t), f = t - i;
    // (Never over the edge it falls from: a bed's top that came out higher stood along it as spires.)
    // (And no bed's top is a slab: it is broken small, the more the nearer it is to be seen.)
    const chips = smooth(0.1, 0.8, d) * smooth(14, 4, d) * (0.55 * (cell(2.6, 90) - 0.6) + 0.22 * (n2(5.1 * x, 5.1 * z) - 0.5));
    return -lowered(x, d) + Math.min(top - 0.25 * d -0.4 * smooth(0, 0.5, d) * Math.max(0, 0.45 - chips),chips + y + smooth(0.05, 0.9, d) * ((i + 0.87 * smooth(0, 0.30, f) + 0.13 * f) * BED - warp + 0.45 * (cell(1.1, 50) - 0.5) - y));
}

const PARAMS = `
struct Params { white: f32, time: f32, glow: f32, pad: f32, cam: vec4<f32>, sun: vec4<f32>, mouth: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;`;
const SKY = `
module hook;
import mesh;
${PARAMS}
${NOISE}
fn fbm(p: vec3<f32>) -> f32 { return n3(p) * 0.52 + n3(p * 2.03 + vec3<f32>(7.1)) * 0.26 + n3(p * 4.1 + vec3<f32>(3.7)) * 0.13 + n3(p * 8.3) * 0.065; }
/** How high the sea of cloud stands at a place (m, under its highest). */
fn swell(p: vec2<f32>) -> f32 { let q = vec3<f32>(p.x * 0.011, 0.006 * params.time, p.y * 0.011); let w = fbm(q); let puffs = fbm(vec3<f32>(p.x * 0.045, 0.02 * params.time + 9.0, p.y * 0.045)); return -26.0 * (1.0 - smoothstep(0.25, 0.72, w)) - 7.0 * (1.0 - puffs); }
fn air(d: vec3<f32>) -> vec3<f32> {
    let e = max(d.y, 0.0); let s = params.sun.xyz; let k = max(dot(d, s), 0.0); let to = 0.5 + 0.5 * dot(normalize(vec2<f32>(d.x, d.z) + vec2<f32>(1e-5)), normalize(s.xz));
    var c = mix(vec3<f32>(0.200, 0.250, 0.400), vec3<f32>(0.045, 0.110, 0.270), smoothstep(0.02, 0.55, e));
    c = c + mix(vec3<f32>(0.150, 0.085, 0.120), vec3<f32>(0.900, 0.390, 0.140), pow(to, 2.2)) * exp(-e * mix(8.0, 5.0, to)) + vec3<f32>(1.000, 0.480, 0.160) * 0.55 * pow(k, 14.0) + vec3<f32>(1.0, 0.70, 0.38) * 1.1 * pow(k, 160.0);
    return c;
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.normal, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let d = normalize(v.v0.xyz); let sun = params.sun.xyz; let k = max(dot(d, sun), 0.0); var c = air(d);
    // High thin cloud, in long combed lines, lit from under.
    if (d.y > 0.01) { let p = d.xz / (d.y + 0.10); let q = vec3<f32>(p.x * 0.75 + 0.5 * p.y, 1.0, p.y * 2.6 - 0.9 * p.x); let w = fbm(q * 0.9 + vec3<f32>(0.004 * params.time, 0.0, 0.0)); let a = smoothstep(0.50, 0.78, w) * smoothstep(0.02, 0.16, d.y) * smoothstep(0.75, 0.25, d.y); c = mix(c, mix(vec3<f32>(0.42, 0.30, 0.42), vec3<f32>(1.25, 0.66, 0.38), pow(k, 2.0) * 0.7 + 0.3), 0.62 * a); }
    // The sun itself.
    c = c + vec3<f32>(9.0, 6.0, 3.2) * smoothstep(0.99965, 0.99985, k);
    // Peaks that stand out of the cloud, far off, two rows of them.
    let az = atan2(d.x, d.z); let far = 0.012 + 0.050 * pow(n3(vec3<f32>(az * 5.0 + 3.0, 1.0, 0.0)), 2.2) + 0.012 * n3(vec3<f32>(az * 21.0, 2.0, 0.0)) + 0.004 * n3(vec3<f32>(az * 80.0, 2.0, 0.0)); let near = -0.004 + 0.075 * pow(n3(vec3<f32>(az * 3.1 + 11.0, 5.0, 0.0)), 3.0) + 0.010 * n3(vec3<f32>(az * 30.0, 3.0, 0.0)) + 0.004 * n3(vec3<f32>(az * 110.0, 7.0, 0.0));
    let haze = air(vec3<f32>(d.x, 0.02, d.z)); c = mix(c, mix(haze, vec3<f32>(0.120, 0.130, 0.230), 0.50), smoothstep(far + 0.0012, far - 0.0012, d.y)); c = mix(c, mix(haze, vec3<f32>(0.060, 0.062, 0.120), 0.72), smoothstep(near + 0.0010, near - 0.0010, d.y));
    // The sea of cloud: gone along until it is met.
    if (d.y < 0.012) {
        let eye = params.cam.xyz + vec3<f32>(0.0, 24.0, 0.0); let down = min(d.y, -0.0035); var t = max(eye.y - 0.0, 1.0) / -down; let end = (eye.y + 34.0) / -down; let step = (end - t) / 22.0; var hit = end; var was = t;
        for (var i: i32 = 0; i < 22; i += 1) { let p = eye + d * t; if (eye.y + down * t < swell(p.xz)) { hit = t; break; } was = t; t = t + step; }
        // (Halved down to where it is met: from step to step alone, the cloud lies in terraces.)
        for (var i: i32 = 0; i < 7; i += 1) { let m = 0.5 * (hit + was); let p = eye + d * m; if (eye.y + down * m < swell(p.xz)) { hit = m; } else { was = m; } }
        let m = 0.5 * (hit + was); let p = eye.xz + d.xz * m; let e = 2.5 + m * 0.012; let h = swell(p); let n = normalize(vec3<f32>(h - swell(p + vec2<f32>(e, 0.0)), 0.55 * e, h - swell(p + vec2<f32>(0.0, e))));
        let lit = smoothstep(-0.15, 0.75, dot(n, normalize(sun + vec3<f32>(0.0, 0.12, 0.0)))); let deep = smoothstep(-26.0, -4.0, h); let through = pow(k, 3.0) * (1.0 - lit) * 0.5;
        var cloud = mix(vec3<f32>(0.115, 0.120, 0.225), vec3<f32>(0.285, 0.250, 0.360), deep) + vec3<f32>(1.050, 0.560, 0.300) * lit * (0.35 + 0.75 * deep) + vec3<f32>(0.9, 0.42, 0.18) * through;
        cloud = mix(haze * 1.02, cloud, exp(-m * 0.00085)); c = mix(c, cloud, smoothstep(0.012, -0.004, d.y));
    }
    o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = c * params.white * 0.62; return o;
}`;
const CINDER = `
module hook;
import mesh;
${PARAMS}
${NOISE}
/** Bits of clinker lying about, some large, most small, each angular and its own size, bare ground between: how high at p, and which one. */
fn lumps(p: vec2<f32>) -> vec2<f32> {
    let i = floor(p); var best: f32 = 0.0; var id: f32 = 0.5;
    for (var a: i32 = -1; a < 2; a += 1) { for (var b: i32 = -1; b < 2; b += 1) { let c = i + vec2<f32>(a as f32, b as f32); let h = h31(vec3<f32>(c, 1.0)); let k = h31(vec3<f32>(c, 9.0)); let g = vec2<f32>(h, h31(vec3<f32>(c, 5.0))); let q = p - c - g; let w = 6.283 * k; let e = vec2<f32>(q.x * cos(w) - q.y * sin(w), q.x * sin(w) + q.y * cos(w)); let r = 0.12 + 0.50 * k * k; let l = max(max(abs(e.x), abs(e.y) * 1.3), abs(e.x + e.y) * 0.75) / r; let y = r * smoothstep(1.0, 0.55, l) * (0.8 + 0.5 * e.x / r); if (y > best) { best = y; id = h; } } }
    return vec2<f32>(best * 1.6, id);
}
/** What lies on the slope behind: blocks a stride wide and stones a foot wide, in drifts: how high, which. */
fn strewn(p: vec2<f32>) -> vec2<f32> {
    let much = smoothstep(0.35, 0.65, n3(vec3<f32>(p * 0.16, 12.0))); let a = lumps(p * 0.62 + vec2<f32>(7.0)); let b = lumps(p * 1.9); let c = lumps(p * 5.0 + vec2<f32>(2.0)); let ha = a.x * 0.75 * much; let hb = b.x * 0.30 * (0.35 + 0.65 * much); let hc = c.x * 0.10;
    if (ha > max(hb, hc)) { return vec2<f32>(ha, a.y); } if (hb > hc) { return vec2<f32>(hb, b.y); } return vec2<f32>(hc, c.y);
}
/** Rock parted into blocks: three numbers of the one a place is in, and how far it is from where that meets the next. */
fn blocks(p: vec3<f32>) -> vec4<f32> {
    let i = floor(p); let f = p - i; var one = 9.0; var two = 9.0; var id = vec3<f32>(0.0);
    for (var a = -1; a <= 1; a = a + 1) { for (var b = -1; b <= 1; b = b + 1) { for (var c = -1; c <= 1; c = c + 1) { let o = vec3<f32>(a as f32, b as f32, c as f32); let k = i + o; let r = vec3<f32>(h31(k), h31(k + vec3<f32>(17.0)), h31(k + vec3<f32>(41.0))); let d = abs(o + vec3<f32>(0.1) + 0.8 * r - f); let l = max(max(d.x, d.y), d.z) + 0.35 * (d.x + d.y + d.z); if (l < one) { two = one; one = l; id = r; } else { if (l < two) { two = l; } } } } }
    return vec4<f32>(fract(id * 7.31), two - one);
}
fn rough(p: vec2<f32>, fine: f32, mid: f32) -> f32 { return 0.045 * n3(vec3<f32>(p * 3.1, 3.0)) + 0.016 * n3(vec3<f32>(p * 11.0, 5.0)) * mid + 0.022 * lumps(p * 6.0).x * mid + 0.009 * lumps(p * 19.0 + vec2<f32>(3.0)).x * fine + 0.0036 * lumps(p * 53.0).x * fine; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let q = v.world_pos + params.cam.xyz; let up = normalize(s.normal); let p = select(up.y > 0.55, q.xz, select(abs(up.z) > abs(up.x), q.xy, q.zy)); let far = v.cam_dist; let fine = 1.0 - smoothstep(5.0, 16.0, far); let mid = 1.0 - smoothstep(18.0, 60.0, far);
    let e = 0.004 + 0.0010 * far; let h = rough(p, fine, mid); let gx = (rough(p + vec2<f32>(e, 0.0), fine, mid) - h) / e; let gz = (rough(p + vec2<f32>(0.0, e), fine, mid) - h) / e;
    let n = normalize(s.normal); let steep = 1.0 - n.y; o.normal = normalize(n - vec3<f32>(gx, 0.0, gz) * 0.85);
    let a = lumps(p * 6.0); let b = lumps(p * 19.0 + vec2<f32>(3.0)); let broad = n3(vec3<f32>(p * 0.33, 1.0)); let patch = n3(vec3<f32>(p * 1.1, 4.0)); let g = n3(vec3<f32>(p * 130.0, 2.0));
    var c = mix(vec3<f32>(0.020, 0.018, 0.019), vec3<f32>(0.046, 0.036, 0.034), b.y); c = mix(c, vec3<f32>(0.120, 0.034, 0.020), 0.75 * smoothstep(0.50, 0.72, broad + 0.25 * (b.y - 0.5)) * smoothstep(0.2, 0.7, a.y + 0.3)); c = c * (0.65 + 0.7 * g) * (0.60 + 0.50 * a.x + 0.30 * b.x);
    // The night's ash, in what is low and level; cut by whatever stands up through it. None on what is steep, nor at the edge, where the wind takes it.
    let lies = smoothstep(0.42, 0.75, patch + 0.35 * (n3(vec3<f32>(p * 5.0, 7.0)) - 0.5) - 0.35 * a.x * mid + 0.14) * smoothstep(0.22, 0.06, steep) * smoothstep(1.6, 0.0, p.y);
    c = mix(c, vec3<f32>(0.150, 0.138, 0.134) * (0.8 + 0.4 * g), 0.88 * lies);
    o.base_color = c; o.roughness = mix(0.62 + 0.25 * g, 0.96, lies); o.specular = mix(0.55, 0.1, lies); o.metallic = 0.0;
    // (Lit from her throat.)
    let to = params.mouth.xyz - q; let l = length(to); o.emissive = c * vec3<f32>(1.0, 0.30, 0.06) * params.white * params.mouth.w * max(dot(o.normal, to / l), 0.0) * 6.0 / (0.6 + l * l);
    // Away from where she lies: blocks and scree, sharp however far, each with its own colour and its own shade, dust run down between them.
    let out_ = smoothstep(6.0, 13.0, length(q.xz - vec2<f32>(-1.2, -1.5))) * (1.0 - smoothstep(0.30, 0.50, steep)); if (out_ > 0.0) {
        let e2 = 0.03 + 0.0012 * far; let st = strewn(p); let sx = (strewn(p + vec2<f32>(e2, 0.0)).x - st.x) / e2; let sz = (strewn(p + vec2<f32>(0.0, e2)).x - st.x) / e2; let sunward = normalize(params.sun.xz);
        let shade = 1.0 - 0.75 * smoothstep(0.02, 0.22, strewn(p + sunward * 0.35).x - st.x); let rock_ = smoothstep(0.02, 0.07, st.x);
        let runs = n3(vec3<f32>(q.x * 0.55 + 0.8 * n3(q * 0.3), q.z * 0.10, 5.0)); let grit = n3(vec3<f32>(p * 7.0, 4.0));
        var ground = mix(vec3<f32>(0.036, 0.029, 0.029), vec3<f32>(0.088, 0.036, 0.026), smoothstep(0.45, 0.70, runs)) * (0.6 + 0.8 * grit); ground = mix(ground, vec3<f32>(0.115, 0.102, 0.098), 0.55 * smoothstep(0.55, 0.78, n3(vec3<f32>(p * 0.8, 8.0)) + 0.3 * (grit - 0.5)));
        let block = mix(vec3<f32>(0.024, 0.021, 0.023), vec3<f32>(0.120, 0.040, 0.026), smoothstep(0.62, 0.80, st.y)) * (0.7 + 0.7 * grit) * (0.75 + 0.5 * st.x);
        o.base_color = mix(o.base_color, mix(ground, block, rock_) * shade, out_); o.normal = normalize(mix(o.normal, normalize(n - vec3<f32>(sx, 0.0, sz) * 0.8 + vec3<f32>(grit - 0.5, 0.0, n3(vec3<f32>(p * 7.0, 14.0)) - 0.5) * 0.5), out_)); o.roughness = mix(o.roughness, 0.85, out_); o.specular = mix(o.specular, 0.35, out_);
    }
    // The walls of its side: lava, dark and rust bed over bed, parted into blocks and those into smaller ones, each turned a little its own way. (All by place in the round: laid on from one side it would be drawn out.)
    let wall = smoothstep(0.16, 0.36, steep); if (wall > 0.0) {
        let sway = q + 0.30 * (vec3<f32>(n3(q * 1.3), n3(q * 1.3 + vec3<f32>(9.0)), n3(q * 1.3 + vec3<f32>(17.0))) - vec3<f32>(0.5)); let b1 = blocks(sway * vec3<f32>(0.62, 0.46, 0.62)); let b2 = blocks(sway * vec3<f32>(2.3, 1.7, 2.3) + vec3<f32>(9.0)); let less = 1.0 - smoothstep(30.0, 75.0, far); let grit2 = n3(q * 9.0); let grit3 = n3(q * 31.0);
        let bed = n3(vec3<f32>(q.x * 0.05, q.y * 0.42 + 1.7 * n3(q * 0.09), q.z * 0.05)); let dust = n3(q * 0.7 + vec3<f32>(4.0));
        let gaps = max(smoothstep(0.075, 0.010, b1.w), 0.65 * smoothstep(0.090, 0.015, b2.w) * less);
        var side = mix(vec3<f32>(0.030, 0.026, 0.028), vec3<f32>(0.105, 0.040, 0.027), smoothstep(0.42, 0.62, bed + 0.30 * (b1.x - 0.5) + 0.16 * (b2.x - 0.5))) * (0.62 + 0.50 * b1.y + 0.35 * (b2.y - 0.5) * less) * (0.60 + 0.45 * grit2 + 0.40 * grit3); side = mix(side, vec3<f32>(0.120, 0.105, 0.098) * (0.7 + 0.6 * grit3), 0.55 * smoothstep(0.55, 0.80, dust + 0.5 * (n.y - 0.35)));
        side = side * (1.0 - 0.80 * gaps);
        o.base_color = mix(o.base_color, side, wall); o.roughness = mix(o.roughness, 0.80, wall); o.specular = mix(o.specular, 0.40, wall);
        o.normal = normalize(mix(o.normal, normalize(n + (b1.xyz - vec3<f32>(0.5)) * 0.75 + (b2.xyz - vec3<f32>(0.5)) * 0.55 * less + (vec3<f32>(grit2, n3(q * 9.0 + vec3<f32>(5.0)), n3(q * 9.0 + vec3<f32>(11.0))) - vec3<f32>(0.5)) * 0.7), wall));
    }
    // As one gets away from it, the air between; and at its foot the sea of cloud, that comes and goes about it.
    let air = 1.0 - exp(-0.0050 * max(far - 12.0, 0.0)); let foot = smoothstep(-16.0, -31.0, q.y + 9.0 * (n3(vec3<f32>(q.xz * 0.07, 0.02 * params.time)) - 0.5) + 4.0 * (n3(q * 0.23) - 0.5)); let veil = clamp(max(air, 0.8 * foot), 0.0, 1.0); o.alpha = 1.0 - foot;
    o.base_color = o.base_color * (1.0 - veil); o.specular = o.specular * (1.0 - veil); o.emissive = o.emissive + mix(vec3<f32>(0.42, 0.34, 0.44), vec3<f32>(0.78, 0.60, 0.62), foot) * veil * params.white * 0.62;
    return o;
}`;
const STONE = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, (v.instance_color.x - 0.4) / 0.6); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz + vec3<f32>(17.0 * v.v0.w); let k = v.v0.w; let g = n3(p * 26.0); let holes = smoothstep(0.62, 0.40, n3(p * 13.0)) * 0.5 + 0.5 * smoothstep(0.65, 0.42, n3(p * 31.0));
    var c = mix(vec3<f32>(0.022, 0.019, 0.020), vec3<f32>(0.105, 0.032, 0.020), smoothstep(0.55, 0.85, k + 0.3 * (n3(p * 3.0) - 0.5))) * (0.6 + 0.7 * g) * (0.35 + 0.65 * holes);
    let lies = smoothstep(0.62, 0.9, s.normal.y + 0.3 * (g - 0.5)) * 0.8; c = mix(c, vec3<f32>(0.150, 0.140, 0.135), lies * smoothstep(0.3, 0.6, n3(p * 5.0)));
    o.base_color = c / (0.4 + 0.6 * k) /* (the engine dyes it with its number: that is taken out again) */; o.roughness = 0.80; o.specular = 0.45; o.normal = normalize(s.normal + (vec3<f32>(n3(p * 22.0), g, n3(p * 22.0 + vec3<f32>(9.0))) - vec3<f32>(0.5)) * 0.9); return o;
}`;
// Steam, dust, ash in the air: a puff turned to the eye. Its instance colour: how thick, its own number, what it is (0 steam, 1 dust), how far from its beginning.
const PUFF = `
module hook;
import mesh;
${PARAMS}
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, 0.0, 0.0); o.v1 = v.instance_color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let q = (v.v0.xy - vec2<f32>(0.5)) * 2.0; let l = length(q); let k = v.v1.y * 37.0; let age = v.v1.w; let p = vec3<f32>(v.v0.xy * 2.6 + vec2<f32>(k, 1.7 * k), k + 0.9 * age);
    let n = n3(p) * 0.55 + n3(p * 2.3) * 0.28 + n3(p * 5.1) * 0.17; let e = normalize(v.world_pos); let to = pow(max(dot(e, params.sun.xyz), 0.0), 4.0);
    let body = smoothstep(1.0, 0.10, l + 0.9 * (0.55 - n)); let near = smoothstep(0.4, 1.8, v.cam_dist);
    // (Its edge toward the sun is the bright one.)
    let bump = clamp(0.5 + 0.9 * (n - 0.5) + 0.25 * q.y, 0.0, 1.0);
    let steam = vec3<f32>(0.200, 0.190, 0.260) + vec3<f32>(1.0, 0.60, 0.34) * (0.16 + 0.34 * bump + 1.25 * to); let dust = vec3<f32>(0.060, 0.056, 0.066) + vec3<f32>(1.0, 0.62, 0.38) * (0.050 + 0.13 * bump + 0.50 * to);
    o.alpha = clamp(v.v1.x * body * near, 0.0, 1.0); o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; /* (2: smoke) */ o.emissive = mix(mix(steam, dust, min(v.v1.z, 1.0)), vec3<f32>(0.040, 0.033, 0.036) + vec3<f32>(1.0, 0.60, 0.40) * (0.012 + 0.05 * bump * bump), clamp(v.v1.z - 1.0, 0.0, 1.0)) * 0.62 * params.white; return o;
}`;
const BIT = `
module hook;
import mesh;
${PARAMS}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.instance_color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let hot = v.v0.w; let e = normalize(v.world_pos); let to = pow(max(dot(e, params.sun.xyz), 0.0), 3.0);
    // (A flake is thin: the sky comes through it from behind, or against the sky it is a speck of dirt.)
    o.base_color = v.v0.xyz; o.roughness = 0.9; o.specular = 0.1; o.emissive = (v.v0.xyz * vec3<f32>(1.0, 0.62, 0.38) * 2.2 * to + v.v0.xyz * vec3<f32>(1.10, 0.95, 1.25) * 1.5 * (1.0 - min(hot, 1.0)) + (vec3<f32>(1.0, 0.16, 0.015) * hot + vec3<f32>(1.0, 0.55, 0.14) * hot * hot * 2.0) * 1.5) * params.white; return o;
}`;

/** A clinker: a ball knocked about. */
function rock(seed, K = 14) { const rnd = random(seed), cuts = Array.from({ length: 11 }, () => [V.unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), 0.52 + 0.40 * rnd()]), P = [], N = [], I = [], at = (a, g) => { const d = [Math.sin(a) * Math.cos(g), Math.cos(a), Math.sin(a) * Math.sin(g)]; let r = 1; for (const [n, h] of cuts) { const c = V.dot(d, n); if (c > 0) r = Math.min(r, h / c); } return V.mul(d, r * (0.92 + 0.14 * n2(3 * d[0] + 9 * seed, 3 * d[2] + 5 * d[1]))); };
    for (let i = 0; i <= K; i++) for (let j = 0; j <= 2 * K; j++) { const a = clamp(i / K * Math.PI, 0.001, Math.PI - 0.001), g = j / K * Math.PI, p = at(a, g), u = V.sub(at(a + 0.05, g), at(Math.max(0.0005, a - 0.05), g)), w = V.sub(at(a, g + 0.05), at(a, g - 0.05)); let n = V.unit(V.cross(w, u)); if (V.dot(n, p) < 0) n = V.mul(n, -1); P.push(...p); N.push(...n); if (i < K && j < 2 * K) { const c = i * (2 * K + 1) + j, d = c + 2 * K + 1; I.push(c, c + 1, d, c + 1, d + 1, d); } }
    return new Mesh({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I) }); }

export function place(scene, { white, act, rate }) {
    const made = [], rnd = random(8), R = () => rnd() - 0.5, NOW = { white, time: 0, glow: 0, pad: 0, cam: [0, 0, 0, 0], sun: [...SUN, 0], mouth: [0, 2, 0, 0] }, told = [], add = (n, module, file) => { n.setShader({ module, file, uniforms: NOW }); n.cullMargin = 30; made.push(n); told.push(n); return n; };
    made.push(scene.createLight({ type: 'directional', direction: V.mul(SUN, -1), color: [1, 0.66, 0.40], intensity: 9.6 * white, castsShadow: true, shadowNormalBias: 0.05, name: 'sun' }), scene.createLight({ type: 'directional', direction: V.unit([0.35, -0.80, 0.45]), color: [0.50, 0.62, 1.0], intensity: 1.15 * white, castsShadow: false, name: 'the high sky' }), scene.createLight({ type: 'directional', direction: V.unit([-0.50, 0.42, -0.60]), color: [1.0, 0.60, 0.42], intensity: 0.55 * white, castsShadow: false, name: 'off the cloud' }));
    scene.setAtmosphere(null); scene.setBloom({ threshold: 1.15, intensity: 0.30, radius: 1.1 });
    const dome = add(scene.createMesh({ name: 'sky and sea of cloud', mesh: 'sphere', radius: 700, twoSided: true, castsShadow: false, roughness: 1 }), SKY, 'scoria_sky.bk');
    // The ledge: finely laid near.
    { const L = [], reach = 210, NEAR = 90, MID = 210, FAR = 245; for (let k = -FAR; k <= FAR; k++) { const a = Math.abs(k); L.push(Math.sign(k) * (a <= NEAR ? 0.085 * a : a <= MID ? 7.65 + 0.28 * (a - NEAR) : 41.25 + 0.28 * (a - MID) + (reach - 51) * ((a - MID) / (FAR - MID)) ** 2)); } const n = L.length, P = new Float32Array(3 * n * n), N = new Float32Array(3 * n * n), I = new Uint32Array(6 * (n - 1) * (n - 1)); let q = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = L[i] - 1.5, z = L[j] - 1.5; P.set([x, high(x, z), z], 3 * (j * n + i)); }
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = 3 * (j * n + i), a = 3 * (j * n + Math.max(0, i - 1)), b = 3 * (j * n + Math.min(n - 1, i + 1)), c = 3 * (Math.max(0, j - 1) * n + i), d = 3 * (Math.min(n - 1, j + 1) * n + i); N.set(V.unit([(P[a + 1] - P[b + 1]) / (P[b] - P[a]), 1, (P[c + 1] - P[d + 1]) / (P[d + 2] - P[c + 2])]), o); if (i + 1 < n && j + 1 < n) { const a = j * n + i; I.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], q); q += 6; } } add(scene.createMesh({ name: 'cinder', positions: P, normals: N, indices: I, color: [1, 1, 1], roughness: 0.9, alphaCutoff: 0.02, alphaToCoverage: true }), CINDER, 'scoria_cinder.bk'); }
    // Clinkers: small ones all about, out of her way; blocks behind, and along the edge.
    const free = (x, z, r) => { const u = clamp(((x - HERE[0]) * -HERE[0] + (z - HERE[1]) * -HERE[1]) / (HERE[0] ** 2 + HERE[1] ** 2)); return Math.hypot(x - HERE[0] * (1 - u), z - HERE[1] * (1 - u)) > 1.0 + 2.2 * r + (u < 0.15 ? 1.6 + 1.6 * r : 0) && Math.hypot(x + 1.4 - HERE[0], z - HERE[1]) > 0.9 + r; };
    for (let k = 0; k < 4; k++) { const rows = []; for (let i = 0; i < 2600 && rows.length < 16 * 330; i++) { const big = k === 3, far = big ? 6 + 26 * rnd() : 1 + 17 * rnd() ** 1.3, g = 6.283 * rnd(), x = -1.6 + far * Math.cos(g), z = -1.8 + far * Math.sin(g), r = big ? 0.25 + 0.95 * rnd() ** 2.5 : 0.018 + 0.13 * rnd() ** 4; if (!free(x, z, r) || (big && (z > brink(x) - 0.4 || rows.length > 16 * 70)) || z > brink(x) - 0.15) continue; const a = 6.283 * rnd(), c = Math.cos(a) * r, s = Math.sin(a) * r, h = 0.6 + 0.4 * rnd(); rows.push(c, 0, s, x, 0, r * h, 0, high(x, z) + 0.12 * r * h, -s, 0, c, z, rnd(), 1, 1, 1); }
        // (And broken rock along the edge itself, in heaps, large ones with small about them; none where she goes over it.)
        { const own = random(70 + k), r01 = () => own(), gone = [0, 0.15, 0.3, 0.5].map((e) => { const f = 16 * act.bones * clamp(Math.round((LEAP + e) * rate), 0, act.count - 1) + 16 * OF.chest; return [act.all[f + 12] + 1.55 * act.all[f + 4], act.all[f + 14] + 1.55 * act.all[f + 6]]; });
            for (let i = 0; i < 150; i++) { const x = -9 + 20 * r01(), heap = n2(0.9 * x + 11, 5), z = brink(x) - 0.55 + 0.75 * r01(), r = 0.035 + (0.05 + 0.24 * heap) * r01() ** 2.2; if (r01() > 0.25 + heap || !free(x, z, r) || gone.some(([a, b]) => Math.hypot(x - a, z - b) < 1.1 + r)) continue; const a = 6.283 * r01(), c = Math.cos(a) * r, s = Math.sin(a) * r, h = 0.65 + 0.5 * r01(), tip = 0.5 * (r01() - 0.5) * r; rows.push(c, tip, s, x, -tip, r * h, 0, high(x, z) + 0.15 * r * h, -s, 0, c, z, r01(), 1, 1, 1); } }
        // (And what has come down her cliff:it lies where there is a ledge to lie on, and nowhere else.)
        for (let i = 0; i < 1500; i++) { const x = -1.5 + 84 * R(), z = brink(x) + 0.8 + 34 * rnd(), r = 0.10 + 0.75 * rnd() ** 3, y = high(x, z), e = 0.35 + r; if (y < -13 || lowered(x, z - brink(x)) > 0 || Math.max(Math.abs(high(x + e, z) - y), Math.abs(high(x - e, z) - y), Math.abs(high(x, z + e) - y), Math.abs(high(x, z - e) - y)) > 0.38 * e) continue; const a = 6.283 * rnd(), c = Math.cos(a) * r, s = Math.sin(a) * r, h = 0.6 + 0.4 * rnd(); rows.push(c, 0, s, x, 0, r * h, 0, y + 0.15 * r * h, -s, 0, c, z, rnd(), 1, 1, 1); }
        for (let i = 12; i < rows.length; i += 16) rows[i] = rows[i + 1] = rows[i + 2] = 0.4 + 0.6 * rows[i]; const m = scene.createInstancedMesh({ name: `clinker ${k}`, mesh: rock(3 + k), capacity: rows.length / 16, instances: new Float32Array(rows), color: [1, 1, 1], roughness: 0.8 }); m.setShader({ module: STONE, file: 'scoria_stone.bk' }); made.push(m); }

    // Its side, near: columns.
    columns({ high, brink, n2 }).forEach(({ mesh, rows }, k) => add(scene.createInstancedMesh({ name: `columns ${k}`, mesh, capacity: rows.length / 16, instances: new Float32Array(rows), color: [1, 1, 1], roughness: 0.8 }), COLUMN(PARAMS, NOISE), 'scoria_column.bk'));

    // ── What is in the air ───────────────────────────────────────────────────
    const B = act.bones, spot = (t, b, p) => { const f = clamp(Math.round(t * rate), 0, act.count - 1), o = 16 * (B * f + b), A = act.all; return [0, 1, 2].map((e) => A[o + e] * p[0] + A[o + 4 + e] * p[1] + A[o + 8 + e] * p[2] + A[o + 12 + e]); }, on = (n) => OF[n], WIND = [-0.42, 0.05, -0.30];
    // Puffs: { t, p, v, drag, life, from, to (its size), much, own, what }
    const puffs = [], puff = (o) => puffs.push({ drag: 2.2, own: rnd(), what: 1, rise: 0.05, ...o });
    for (const [vx, vz, much, s] of [[-6.8, -4.6, 0.20, 1.0], [4.6, -6.8, 0.17, 1.2], [-9.5, 0.2, 0.15, 1.1]]) for (let t = -9; t < 45; t += 0.36) puff({ t: t + 0.2 * rnd(), p: [vx + 0.3 * R(), high(vx, vz), vz + 0.3 * R()], v: [0.1 * R(), 1.5 + 0.6 * rnd(), 0.1 * R()], drag: 0.5, life: 8.5, from: 0.35 * s, to: 3.6 * s, much, what: 0, rise: 0.42 });
    for (const [x, z, t, hard] of FALLS) for (let k = 0; k < 7; k++) { const g = 6.283 * rnd(); puff({ t: t + 0.03 * rnd(), p: [x + 0.12 * Math.cos(g), high(x, z) + 0.05, z + 0.12 * Math.sin(g)], v: [0.9 * Math.cos(g), 0.18 + 0.2 * rnd(), 0.9 * Math.sin(g)], drag: 3.5, life: 1.3 + 0.8 * rnd(), from: 0.10, to: 0.55 + 0.4 * rnd(), much: 0.20 * hard }); }
    const parts = [['head', [0, 2.75, 1.70], 0.10, 0], ...[6, 4, 2, 0].map((i) => [`neck${i}`, NECK[i], 0.13, 0.12 + 0.02 * (7 - i)]), ['chest', [0, 1.55, 0.30], 0.28, 0.30], ['chest', [0, 1.55, 0.0], 0.28, 0.36], ['loin', [0, 1.55, -0.3], 0.24, 0.45], ['pelvis', [0, 1.5, -0.8], 0.22, 0.6], ...[2, 5, 8, 11].map((i) => [`tail${i}`, AT[OF[`tail${i}`]], 0.10, 0.6 + 0.03 * i])];
    // (Off all of her at once and thin at first, each puff over the next: few and thick, they stood on her as tufts.)
    for (const [b, p, wide, at] of parts) for (let k = 0; k < 30; k++) { const t = SHAKE + 0.02 + 0.30 * at + 0.95 * rnd() ** 1.2, g = Math.PI * (rnd() - 0.5) * 1.5, q = spot(t, on(b), V.add(p, [wide * Math.sin(g), 0.6 * wide * Math.cos(g), 0.25 * R()])), out = V.unit([Math.sin(g) * 1.2, 0.5 + 0.4 * rnd(), 0.5 * R()]); puff({ t, p: q, v: V.mul(out, 1.2 + 3.4 * rnd() ** 1.6), drag: 3.0, life: 1.4 + 2.4 * rnd(), from: 0.24 + 0.22 * rnd(), to: 0.42 + 0.50 * rnd() ** 1.5 /* (no more and no larger: at 4K they must fit in what room the engine has for what is seen through, or the last of them are left out in blocks) */, much: 0.150 + 0.150 * rnd(), what: 0.45 /* (ash, paler than what lies behind her: as dark as that, it was not seen) */, rise: -0.05, slow: 0.16 }); }
    // Her fire: out of her throat, over her tongue (fire.js); it pulses as her breath does, and is all burnt before she turns to go.
    // (It does not follow every toss of her head: thrown from a head still coming up, it lay broken in the air like a bent pipe.)
    const faces = (t) => { let s = [0, 0, 0]; for (let k = -4; k <= 4; k++) { const u = t + 0.045 * k; s = V.add(s, V.unit(V.sub(spot(u, on('jaw'), hd([0, 2.715, 2.40])), spot(u, on('jaw'), hd([0, 2.618, 1.70]))))); } return V.unit(s); }, STEADY = faces(FIRE[0] + 0.88);
    const blown = (t) => smooth(FIRE[0], FIRE[0] + 0.09, t) * smooth(FIRE[1], FIRE[1] - 0.35, t), jet = jetOf({ blown: (t) => blown(t) * (0.90 + 0.10 * Math.sin(31 * t) * Math.sin(13 * t)), out: (t) => [spot(t, on('jaw'), hd([0, 2.590, 1.48])) /* (behind the corner of her lips, over the root of her tongue) */, V.unit(V.mix(faces(t), STEADY, 0.55))] });
    // (What is left of it: smoke, dark, that goes up from where it burnt out, and thins.)
    for (let k = 0; k < 90; k++) { const t = FIRE[0] + 0.75 + (FIRE[1] - FIRE[0] + 0.10) * ((k + rnd()) / 90) ** 0.7, u = Math.min(t, FIRE[1] - 0.1), far = 2.5 + 1.9 * rnd(), way = V.unit(V.mix(faces(u), STEADY, 0.55)), p = V.add(spot(u, on('jaw'), hd([0, 2.590, 1.48])), V.add(V.mul(way, far), [0.35 * R(), 0.12 + 0.35 * R(), 0.35 * R()])); puff({ t, p, v: V.add(V.mul(way, 0.5), [0.3 * R(), 0.35 + 0.35 * rnd(), 0.3 * R()]), drag: 1.1, life: 1.8 + 1.4 * rnd(), from: 0.24, to: 0.85 + 0.45 * rnd(), much: 0.21, what: 2, rise: 0.38, slow: 0.14 }); }
    for (const t0 of [8.42]) for (let k = 0; k < 14; k++) for (const s of [1, -1]) { const t = t0 + 0.03 * k, q = spot(t, on('head'), hd([0.036 * s, 2.652, 2.000])), a = spot(t, on('head'), hd([0.09 * s, 2.60, 2.14])); puff({ t, p: q, v: V.mul(V.unit(V.sub(a, q)), 1.7 - 0.05 * k), drag: 3.2, life: 1.8, from: 0.03, to: 0.42, much: 0.24, what: 0.35 }); }
    for (let k = 0; k < 90; k++) { const g = 6.283 * rnd(), r = 0.8 + 2.6 * rnd(), t = LEAP + 0.02 + 0.32 * rnd() + 0.06 * r, x = r * Math.cos(g), z = -0.6 + r * Math.sin(g); if (z > brink(x) - 0.05) continue; puff({ t, p: [x, high(x, z) + 0.06, z], v: [3.4 * Math.cos(g), 0.6 + 0.5 * rnd(), 3.4 * Math.sin(g)], drag: 2.4, life: 2.0 + 2 * rnd(), from: 0.25, to: 1.5 + rnd(), much: 0.20 }); }
    // (Out over the cloud: shreds of it that stand in the air, some between her and whoever flies along with her, most of them beyond her or under; they are gone past, and tell how fast she goes and how great she is.)
    for (let k = 0; k < 46; k++) { const t = LEAP + 1.9 + 9.6 * (k + 0.8 * rnd()) / 46, c = spot(t, on('chest'), [0, 1.36, 0]), hither = k % 3 === 0, u = smooth(LEAP + 2.2, LEAP + 7.8, t), s = hither ? 0.30 + 0.32 * rnd() : -0.4 - 1.5 * rnd(); puff({ t: t - 2.6, p: V.add(c, [(-9.9 + 11.4 * u) * s + 3 * R(), (hither ? -0.5 + 1.2 * R() : -3.5 + 3.5 * R()), (-7.8 - 4.2 * u) * s + 3 * R()]), v: [0, 0, 0], drag: 1, life: 6.0, from: hither ? 1.6 : 4, to: (hither ? 2.6 : 7) + 3 * rnd(), much: hither ? 0.11 : 0.22, what: 0, rise: 0.02, slow: 0.25 }); }
    const quad = new Mesh({ positions: new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) }), MOST = 1300, clouds = new Float32Array(16 * MOST), mist = add(scene.createInstancedMesh({ name: 'steam and dust', mesh: quad, capacity: MOST, instances: clouds, castsShadow: false, twoSided: true, color: [1, 1, 1, 0.99] }), PUFF, 'scoria_puff.bk'), card = new Float32Array(16), fire = add(scene.createInstancedMesh({ name: 'her fire', mesh: quad, capacity: 1, instances: card, castsShadow: false, twoSided: true, color: [1, 1, 1, 0.99] }), jet.module(PARAMS, NOISE), 'scoria_fire.bk'), jetBuf = bro.kernel.createBuffer(jet.nodes); fire.setShaderBuffer('jet', jetBuf);
    // (What it lights: her jaw and breast and wings, the rock before her.)
    // (She walks before the sun: what the sky over the land sends back onto the side of her that is seen. It comes and goes with the cuts.)
    const side = scene.createLight({ type: 'directional', direction: V.unit([0.80, -0.30, 0.52]), color: [0.86, 0.70, 0.74], intensity: 0, castsShadow: false, name: 'the sky behind us' }); made.push(side);
    const lamps = [[0.75, 80, 16, true], [2.4, 190, 26, false]].map(([far, much, range, shade]) => { const l = scene.createLight({ type: 'point', position: [0, 1, 0], color: [1, 0.46, 0.14], intensity: 0, range, castsShadow: shade, name: 'her fire' }); made.push(l); return { l, far, much }; });
    // Bits: flakes of ash sinking everywhere; crumbs off her as she shakes; sparks out of her mouth.
    const flake = rock(21, 4), FLAKES = Array.from({ length: 420 }, () => ({ p: [rnd(), rnd(), rnd()], v: 0.22 + 0.22 * rnd(), a: 6.3 * rnd(), size: 0.0022 + 0.0040 * rnd() ** 2 })), thrown = [];
    for (const [b, p, wide, at] of parts) for (let k = 0; k < 26; k++) { const t = SHAKE + 0.06 + 0.30 * at + 0.75 * rnd(), g = Math.PI * (rnd() - 0.5) * 1.5; thrown.push({ t, p: spot(t, on(b), V.add(p, [wide * Math.sin(g), 0.6 * wide * Math.cos(g), 0.25 * R()])), v: [2.6 * Math.sin(g) * rnd() + 0.6 * R(), 1.0 + 1.6 * rnd(), 1.2 * R()], drag: 0.9, size: 0.004 + 0.011 * rnd() ** 3, life: 2.4, hot: 0, c: 0.05 + 0.13 * rnd() }); }
    for (let k = 0; k < 330; k++) { const t = FIRE[0] + 1.52 * rnd() ** 0.9, q = spot(t, on('jaw'), hd([0.02 * R(), 2.592, 1.80])), a = spot(t, on('jaw'), hd([0.25 * R(), 2.66 + 0.16 * R(), 2.40])); thrown.push({ t, p: q, v: V.mul(V.unit(V.sub(a, q)), 7.0 + 5.0 * rnd()), drag: 2.2, size: 0.0035 + 0.0055 * rnd() ** 2, life: 0.9 + 1.7 * rnd(), hot: 0.6 + 0.6 * rnd(), c: 0.02 }); }
    thrown.sort((a, b) => a.t - b.t); const BITS = FLAKES.length + thrown.length, bits = new Float32Array(16 * BITS), crumbs = add(scene.createInstancedMesh({ name: 'ash and sparks', mesh: flake, capacity: BITS, instances: bits, castsShadow: false, color: [1, 1, 1] }), BIT, 'scoria_bit.bk');
    let from = [0, 1.5, 5], last = 0; void LIPS;
    const lay = (t) => {
        // (The farthest first: they are drawn one over the other.)
        const list = []; for (const p of puffs) { const s = t - p.t; if (s < 0 || s > p.life || (p.what === 2 && t > LEAP - 1.36) /* (her smoke is of the shot she breathes in: in the next it stood before the sun, a black ball) */) continue; const e = (1 - Math.exp(-p.drag * s)) / p.drag, w = s - e, at = [p.p[0] + p.v[0] * e + WIND[0] * w, p.p[1] + p.v[1] * e + p.rise * w, p.p[2] + p.v[2] * e + WIND[2] * w]; list.push([p, s, at, V.len(V.sub(at, from))]); } list.sort((a, b) => b[3] - a[3]); clouds.fill(0);
        list.slice(-MOST).forEach(([p, s, at], k) => { const u = s / p.life, z = V.unit(V.sub(from, at)), x = V.unit(V.cross([0, 1, 0], z)), y = V.cross(z, x), size = p.from + (p.to - p.from) * (1 - Math.exp(-2.6 * u)) / 0.926, o = 16 * k; for (let r = 0; r < 3; r++) { clouds[o + 4 * r] = x[r] * size; clouds[o + 4 * r + 1] = y[r] * size; clouds[o + 4 * r + 2] = z[r] * size; clouds[o + 4 * r + 3] = at[r]; } clouds[o + 12] = p.much * smooth(0, p.slow ?? 0.06, u) * (1 - u) ** 1.3; clouds[o + 13] = p.own; clouds[o + 14] = p.what; clouds[o + 15] = s; }); mist.setInstances(clouds);
        card.fill(0); if (jet.burns(t, FIRE)) { jet.place(t, FIRE[1] - 0.08, from, card); jetBuf.write(jet.nodes); } fire.setInstances(card);
        { const lit = blown(t - 0.06), root = spot(t, on('jaw'), hd([0, 2.612, 1.80])), way = V.unit(V.sub(spot(t, on('jaw'), hd([0, 2.715, 2.40])), root)); for (const { l, far, much } of lamps) { l.position = V.add(root, V.mul(way, far)); l.intensity = lit * much * white * (0.84 + 0.16 * Math.sin(47 * t + far) * Math.sin(19 * t)); } }
        bits.fill(0); let n = 0; const one = (at, size, spin, c, hot) => { const a = Math.cos(spin) * size, b = Math.sin(spin) * size, o = 16 * n++; bits[o] = a; bits[o + 2] = b; bits[o + 3] = at[0]; bits[o + 5] = 0.45 * size; bits[o + 6] = 0.4 * b; bits[o + 7] = at[1]; bits[o + 8] = -b; bits[o + 10] = a; bits[o + 11] = at[2]; bits[o + 12] = c; bits[o + 13] = 0.95 * c; bits[o + 14] = 0.92 * c; bits[o + 15] = hot; };
        // (The night's ash has all come down by the time she stands: against a bright sky a flake is only a spot in the picture.)
        const W = 7, still = smooth(16.5, 11, t); if (still > 0) for (const f of FLAKES) { const at = [0, 1, 2].map((e) => { const w = e === 1 ? 5 : W, go = [WIND[0] * t + 0.12 * Math.sin(0.9 * t + f.a), -f.v * t, WIND[2] * t + 0.12 * Math.cos(1.1 * t + f.a)][e]; return from[e] - w + ((((f.p[e] * 2 * w + go - from[e]) % (2 * w)) + 2 * w) % (2 * w)); }), d = V.len(V.sub(at, from)); if (d < 0.7 || at[1] < high(at[0], at[2])) continue; one(at, f.size * still * smooth(0.7, 2.4, d), f.a + 2 * t, 0.24, 0); }
        for (const b of thrown) { const s = t - b.t; if (s < 0) break; if (s > b.life || (b.hot && s < 0.35) /* (within the flame they are only dark dots on it) */) continue; const e = (1 - Math.exp(-b.drag * s)) / b.drag, fall = b.hot ? -0.55 : 9.81 * 0.55, at = [b.p[0] + b.v[0] * e + WIND[0] * (s - e) + (b.hot ? 0.10 * Math.sin(7 * s + b.v[0] * 9) * s : 0), b.p[1] + b.v[1] * e - fall / b.drag * (s - e), b.p[2] + b.v[2] * e + WIND[2] * (s - e)]; const g = high(at[0], at[2]); if (at[1] < g + 0.004) { if (b.hot) continue; at[1] = g + 0.004; } one(at, b.size * (b.hot ? 1 - 0.7 * s / b.life : 1), 5 * s + b.t * 9, b.c, b.hot * (1 - s / b.life) ** 1.4); }
        crumbs.setInstances(bits);
    };
    return { nodes: made, tell(name, value) { for (const n of told) n.setShaderUniform(name, value); },
        eye(e) { const cut = V.len(V.sub(e, from)) > 0.3; from = e; dome.setPosition(...e); this.tell('cam', [...e, 0]); if (cut) lay(last); }, at(t) { last = t; this.tell('time', t); lay(t); side.intensity = t >= LEAP - 12 && t < LEAP - 3.95 ? 1.5 * white : 0; }, destroy() { for (const n of made) n.destroy(); jetBuf.destroy?.(); } };
}
