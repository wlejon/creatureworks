// Beck drawn, twice: itself, and itself in the water it stands in. Its coat, its fans, its plumes with their lamps, its eyes and claws; and the evening they are all lit by.
//   beck(scene, { veils }) -> { nodes, count, bones, pose(M, { blink, fluff }), veil(f), tell(name, value), show(k), destroy() }
import { LID, eyeballs, lidAxis, lids } from '../../bodies/eyes.js';
import { carry, few, vane, worn } from '../../bodies/feathers.js';
import { kept } from '../../bodies/kept.js';
import { about, mul as times } from '../../bodies/vec.js';
import { LAID, joints, sheet } from '../../lib/look/sheets.js';
import { AT, EYE, NAMES, OF, hard, plumage, skinOf } from './body.js';
import { gone, pose as posed } from './motion.js';

/** The evening: its colour by which way one looks (the sun has gone down at -z), without its clouds. */
export const EVENING = `
fn e31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn e3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(e31(i), e31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(e31(i + vec3<f32>(0.0, 1.0, 0.0)), e31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(e31(i + vec3<f32>(0.0, 0.0, 1.0)), e31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(e31(i + vec3<f32>(0.0, 1.0, 1.0)), e31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
fn evening(d: vec3<f32>) -> vec3<f32> {
    let e = abs(d.y); let to = 0.5 - 0.5 * normalize(vec3<f32>(d.x, 0.0, d.z) + vec3<f32>(1e-5)).z; let near = pow(to, 3.0);
    var c = mix(vec3<f32>(0.075, 0.085, 0.190), vec3<f32>(0.010, 0.036, 0.085), smoothstep(0.02, 0.50, e));
    c = c + mix(vec3<f32>(0.050, 0.022, 0.085), vec3<f32>(0.360, 0.085, 0.130), near) * exp(-e * 6.5) + vec3<f32>(0.980, 0.290, 0.055) * exp(-e * 17.0) * near + vec3<f32>(0.900, 0.430, 0.130) * exp(-e * 46.0) * pow(to, 7.0);
    return c * 0.42;
}
/** What falls on a side turned that way, from all of it. */
fn falls(n: vec3<f32>) -> vec3<f32> { return evening(normalize(vec3<f32>(n.x, 0.30 + 0.45 * n.y, n.z))) * (0.72 + 0.42 * n.y) + evening(vec3<f32>(0.0, 0.10, -1.0)) * 0.10 * max(0.0, -n.y); }
const LAMP = vec3<f32>(1.0, 0.70, 0.30);
const SEA = vec3<f32>(0.16, 0.80, 0.72);`;

export const COMMON = `
struct Params { time: f32, white: f32, glow: f32, under: f32, q: f32, long: f32, sort: f32, dim: f32, cam: vec4<f32>, joints: vec4<f32>, r0: vec4<f32>, r1: vec4<f32>, r2: vec4<f32>, r3: vec4<f32>, r4: vec4<f32>, r5: vec4<f32>, r6: vec4<f32>, r7: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;
${EVENING}
fn ring(p: vec2<f32>, r: vec4<f32>) -> vec2<f32> {
    let age = params.time - r.z; if (age <= 0.0 || r.w <= 0.0) { return vec2<f32>(0.0); }
    let d = p - r.xy; let l = length(d) + 1e-4; let at = 0.50 * age; let u = (l - at) * 5.5;
    return d / l * (r.w * 0.13 * sin(44.0 * (l - at)) * exp(-u * u) * exp(-age * 0.75) / (0.30 + l));
}
fn slope(p: vec2<f32>) -> vec2<f32> {
    let t = params.time; let calm = vec2<f32>(sin(p.x * 3.7 + 1.1 * p.y + 0.6 * t) + sin(p.y * 6.1 - 0.8 * t), sin(p.y * 3.1 - p.x + 0.5 * t) + sin(p.x * 4.9 + 0.7 * t)) * 0.0020;
    return calm + ring(p, params.r0) + ring(p, params.r1) + ring(p, params.r2) + ring(p, params.r3) + ring(p, params.r4) + ring(p, params.r5) + ring(p, params.r6) + ring(p, params.r7);
}`;

const NOW = { time: 0, white: 1, glow: 0, under: 0, q: 0, long: 1, sort: 0, dim: 1, cam: [0, 0, 0, 0], joints: [0, 1, 1, 1], ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`r${i}`, [0, 0, 1e6, 0]])) };
export const uniforms = (more = {}) => ({ ...NOW, ...more });

// ── Its colours ──────────────────────────────────────────────────────────────
// (turn0 of the feathers' own numbers: how bright white is, the time, how bright its lamps are, whether it is the one in the water.)
const FEATHER = vane(`
    var c = color;
    let edge = smoothstep(0.80, 0.98, u);
    if (kind < 0.5) { c = mix(c, vec3<f32>(0.020, 0.105, 0.120), smoothstep(0.25, 0.9, u) * 0.8); c = mix(c, vec3<f32>(0.200, 0.080, 0.040), 0.55 * edge * step(0.35, tone)); }
    else if (kind < 1.5) { c = mix(c * 0.78, c * 1.25 + vec3<f32>(0.05, 0.035, 0.02), smoothstep(0.35, 0.95, u)); c = mix(c, vec3<f32>(0.030, 0.018, 0.018), 0.55 * smoothstep(0.10, 0.02, abs(x) / max(half, 0.001)) * smoothstep(0.35, 0.6, u) * smoothstep(0.55, 0.2, tone)); }
    else if (kind < 2.5) { c = c * (0.86 + 0.28 * seed); }
    else if (kind < 3.5) {
        // A quill: ember glass, barred with soot, each bar an arc across all of the open fan; a pale band near its end and a dark rim.
        let r = u + 0.05 * abs(x) / max(half, 0.001); let bars = smoothstep(0.30, 0.46, abs(fract(r * 6.5 - 0.15 * tone) - 0.5)) * smoothstep(0.16, 0.30, u) * smoothstep(0.86, 0.80, u);
        c = mix(vec3<f32>(0.640, 0.235, 0.050), vec3<f32>(0.560, 0.120, 0.060), smoothstep(0.25, 0.85, u)); c = mix(c, vec3<f32>(0.018, 0.016, 0.022), 0.92 * bars);
        c = mix(c, vec3<f32>(0.700, 0.560, 0.380), smoothstep(0.835, 0.860, r) * smoothstep(0.935, 0.915, r)); c = mix(c, vec3<f32>(0.016, 0.040, 0.052), smoothstep(0.925, 0.945, r));
    } else if (kind < 4.5) { c = mix(c * 0.8, c * 1.2, u); }
    else { c = mix(c, c * 0.45, 0.8 * smoothstep(0.30, 0.05, abs(x) / max(half, 0.001)) * smoothstep(0.3, 0.7, u)); c = mix(c, c * 1.35 + vec3<f32>(0.02), 0.5 * edge); }
    return c;`, { with: EVENING, vertex: `
    o.v4 = vec4<f32>(o.v4.xyz, v.world_pos.y);`, fragment: `
    let e = -normalize(v.world_pos); var nn = normalize(o.normal); if (params.turn0.w > 0.5) { nn.y = -nn.y; } let ne = abs(dot(nn, vec3<f32>(e.x, select(params.turn0.w > 0.5, -e.y, e.y), e.z)));
    // A gloss on its back that goes from sea to violet as it turns.
    let gloss = select(kind < 0.5 || kind > 4.5, 1.0, 0.0); let thin = 1.6 * ne + 0.5 * u + 0.3 * seed; let sheen = vec3<f32>(0.30, 0.46, 0.52) + vec3<f32>(0.26, 0.30, 0.34) * cos(6.2832 * (vec3<f32>(thin) + vec3<f32>(0.55, 0.10, 0.92)));
    o.base_color = c; o.roughness = mix(0.78, 0.46, gloss * (1.0 - soft)); o.specular = 0.35; o.subsurface = mix(0.35, 0.8, step(2.5, kind) * step(kind, 3.5));
    let deep = mix(0.45, 1.0, smoothstep(0.05, 0.62, u) );
    var lit = c * falls(nn) * deep * 1.7 + gloss * sheen * evening(vec3<f32>(-e.x, abs(e.y) * 0.6 + 0.08, -e.z)) * pow(1.0 - ne, 2.0) * 0.75 + sheen * falls(nn) * gloss * 0.20 * smoothstep(0.3, 0.9, u);
    // Its edges, where the afterglow comes round them.
    lit = lit + (c * 1.4 + vec3<f32>(0.085)) * evening(vec3<f32>(0.0, 0.035, -1.0)) * 2.8 * pow(1.0 - ne, 2.2) * smoothstep(0.55, -0.35, nn.z) * smoothstep(0.2, 0.7, u);
    // Light that comes through: a fan before the west is a window.
    let glass = step(2.5, kind) * step(kind, 3.5); let behind = evening(vec3<f32>(-e.x, abs(e.y) + 0.03, -e.z)); lit = lit + c * behind * mix(0.22 * soft, 1.75, glass) + c * behind * 1.1 * pow(1.0 - ne, 3.0);
    lit = lit + c * LAMP * params.turn0.z * 0.11 * smoothstep(0.6, -0.9, nn.z) * smoothstep(1.6, 0.6, v.v1.y);
    o.emissive = lit * params.turn0.x;` });
const SKIN = `
module hook;
import mesh;
${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, 0.0); let leg = step(v.rest.y, 0.50); let by = v.normal * mix(-0.0016, 0.0, leg); o.pos = o.pos + by; o.world_pos = o.world_pos + by; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let e = -normalize(v.world_pos); var n = normalize(s.normal); if (params.under > 0.5) { n.y = -n.y; }
    // Bare shanks: scutes, dark, a ring of ember over each hock; elsewhere the skin its feathers stand in.
    let leg = step(p.y, 0.50); let plate = p.y * 95.0 + 0.6 * sin(atan2(p.x - sign(p.x) * 0.058, p.z + 0.04) * 2.0); let cut = smoothstep(0.42, 0.50, abs(fract(plate) - 0.5));
    var c = mix(vec3<f32>(0.022, 0.026, 0.032), vec3<f32>(0.120, 0.055, 0.030), smoothstep(0.30, 0.44, p.y)); c = c * mix(1.15, 0.45, cut) * (0.8 + 0.4 * e31(vec3<f32>(floor(plate), 1.0, 2.0)));
    let nose = step(1.40, p.y) * smoothstep(0.340, 0.352, p.z); let lids = smoothstep(0.022, 0.016, length(vec3<f32>(abs(p.x), p.y, p.z) - vec3<f32>(${EYE.at.map((v) => v.toFixed(4)).join(', ')})));
    // (Up its neck as warm as what grows there, so that where that parts there is no hole.)
    let throat = smoothstep(1.02, 1.10, p.y) * smoothstep(1.50, 1.46, p.y); let plain = mix(vec3<f32>(0.060, 0.042, 0.034), mix(vec3<f32>(0.260, 0.095, 0.036), vec3<f32>(0.330, 0.230, 0.160), smoothstep(1.15, 1.42, p.y)), throat);
    c = mix(mix(plain, vec3<f32>(0.010, 0.009, 0.011), lids), c * 1.5, leg);
    // Its muzzle: warm where its down ends, slate further out, flushed at its lips; a slit of a nostril on each side, and the line where it opens.
    let out = clamp((p.z - 0.350) / 0.163, 0.0, 1.0); var bare = mix(vec3<f32>(0.620, 0.290, 0.140), vec3<f32>(0.110, 0.165, 0.190), smoothstep(0.08, 0.72, out)); bare = mix(bare, vec3<f32>(0.440, 0.170, 0.130), smoothstep(0.80, 0.97, out)); bare = bare * (0.88 + 0.24 * e3(vec3<f32>(p.x * 900.0, p.y * 900.0, p.z * 260.0)));
    let hole = smoothstep(1.0, 0.55, length((vec3<f32>(abs(p.x), p.y, p.z) - vec3<f32>(0.0092, 1.5095, 0.4000)) / vec3<f32>(0.0050, 0.0018, 0.0085))); let mouth = smoothstep(0.11, 0.03, abs(v.uv.y + 0.10)) * smoothstep(0.10, 0.20, out) * nose;
    c = mix(c, bare * (1.0 - 0.9 * hole) * (1.0 - 0.75 * mouth), nose);
    o.base_color = c; o.roughness = mix(0.55, 0.34, nose); o.specular = 0.6;
    let ne = max(dot(n, vec3<f32>(e.x, select(params.under > 0.5, -e.y, e.y), e.z)), 0.0); let back = evening(vec3<f32>(-e.x, abs(e.y) + 0.05, -e.z));
    o.emissive = (c * falls(n) * 1.5 + back * (0.03 + mix(0.80, 1.7, leg) * pow(1.0 - ne, mix(3.0, 2.0, leg))) * mix(0.5, 1.0, max(leg, nose))) * params.white; return o;
}`;
const EYES = `
module hook;
import mesh;
${COMMON}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let e = -normalize(v.world_pos); var n = normalize(s.normal); var ee = e; if (params.under > 0.5) { n.y = -n.y; ee.y = -ee.y; }
    if (v.uv.x > 1.5) { let q = vec2<f32>((v.uv.x - 2.0) * 2.5, v.uv.y); let line = smoothstep(0.90, 0.99, length(q)); let c = mix(vec3<f32>(0.030, 0.026, 0.030), vec3<f32>(0.006), line) * (0.8 + 0.4 * sin(q.x * 90.0)); o.base_color = c; o.roughness = 0.75; o.specular = 0.2; o.emissive = c * falls(n) * 1.6 * params.white; return o; }
    let r = length(v.uv); let a = atan2(v.uv.y, v.uv.x); let way = n * (2.0 * dot(n, ee)) - ee;
    let ray = 0.5 + 0.5 * sin(a * 43.0 + 2.5 * sin(a * 11.0) + r * 6.0); let hole = 0.60;
    var iris = mix(vec3<f32>(0.680, 0.260, 0.050), vec3<f32>(0.170, 0.050, 0.022), smoothstep(hole, 0.92, r)) * (0.65 + 0.6 * ray); iris = iris * smoothstep(0.99, 0.84, r);
    let c = mix(vec3<f32>(0.002, 0.002, 0.003), iris, smoothstep(hole - 0.02, hole + 0.03, r)) * mix(1.0, 0.45, smoothstep(0.2, 0.8, v.uv.y));
    o.base_color = c; o.roughness = 0.04; o.specular = 1.0;
    let rim = 0.05 + 0.95 * pow(1.0 - max(dot(n, ee), 0.0), 4.0); var up = way; up.y = abs(up.y);
    var lit = c * falls(n) * 1.5 + evening(up) * rim * step(-0.05, way.y) * 1.2;
    let side = normalize(cross(ee, vec3<f32>(0.0, 1.0, 0.0))); let catch0 = normalize(ee + side * 0.35 + vec3<f32>(0.0, 0.70, 0.0));
    lit = lit + vec3<f32>(0.75, 0.70, 0.85) * smoothstep(0.970, 0.990, dot(way, catch0)) * 0.8 + vec3<f32>(0.9, 0.45, 0.20) * 0.25 * smoothstep(0.93, 0.98, dot(way, normalize(ee - side * 0.5 - vec3<f32>(0.0, 0.25, 0.0))));
    o.emissive = lit * params.white; return o;
}`;
const PLUME = `
module hook;
import mesh;
${COMMON}
@binding(4, 14) var film_of: read_buffer<f32>;
${LAID}
/** Half its width at y of its length. */
fn half_at(y: f32) -> f32 {
    if (params.sort > 0.5) { return 0.0020 + 0.0105 * pow(max(0.0, sin(3.14159 * min(1.0, 0.10 + 0.90 * y))), 0.8); }
    let lamp = max(0.0, (y - 0.865) / 0.135); return 0.0050 + 0.0370 * pow(sin(3.14159 * min(1.0, 0.03 + y * 0.90)), 0.9) * smoothstep(1.0, 0.88, y) + 0.0460 * pow(max(0.0, sin(3.14159 * pow(lamp, 0.80))), 0.85);
}
/** A plume's vane, turned most of the way to whoever looks: it is never seen as a wire. (off: its own place less where it is seen from.) */
fn turned(uv: vec2<f32>, width: f32, off: vec3<f32>) -> Laid {
    let mid = laid(vec2<f32>(1.0, uv.y), width).p; let own = normalize(laid(vec2<f32>(2.0, uv.y), width).p - mid); let way = normalize(laid(vec2<f32>(1.0, min(1.0, uv.y + 0.02)), width).p - laid(vec2<f32>(1.0, max(0.0, uv.y - 0.02)), width).p);
    var at = off + vec3<f32>(mid.x, select(params.under > 0.5, -mid.y, mid.y), mid.z); if (params.under > 0.5) { at.y = -at.y; } let c = cross(way, normalize(at)); let full = c / max(length(c), 0.05) * select(dot(c, own) >= 0.0, 1.0, -1.0);
    let side = normalize(own * 0.35 + full * 0.65 + vec3<f32>(1e-5)); return Laid(mid + side * ((uv.x - 1.0) * width), normalize(cross(side, way)));
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; o.v0 = vec4<f32>(v.uv, half_at(v.uv.y), 0.0); let it = turned(v.uv, half_at(v.uv.y), v.world_pos - v.pos); var p = it.p; var n = it.n; if (params.under > 0.5) { p.y = -p.y; n.y = -n.y; }
    o.world_pos = v.world_pos + (p - v.pos); o.pos = p; o.normal = n; return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let x = v.v0.x - 1.0; let y = v.v0.y; let half = max(v.v0.z, 0.0005); let w = abs(x); let m = y * params.long; let e = -normalize(v.world_pos); var n = normalize(s.normal); if (params.under > 0.5) { n.y = -n.y; }
    // Barbs off its shaft, each lying toward its end; loose, and looser out to their tips.
    let root = m - w * half * 1.7 - 0.004 * sin(31.0 * m + 5.0 * params.q); let row = root * 260.0; let own = e31(vec3<f32>(floor(row), step(0.0, x), 7.0 * params.q + 3.0)); let fine = 1.0 - smoothstep(0.35, 1.0, fwidth(row));
    let barb = mix(mix(0.98, 0.84, w), smoothstep(0.66, 0.34, abs(fract(row) - 0.5) * (0.8 + 0.60 * w)), fine) * smoothstep(1.0, 0.92, w + 0.30 * own * (1.0 - smoothstep(0.86, 0.90, y)));
    let shaft = smoothstep(0.0016, 0.0009, w * half) * step(0.0, params.sort + 1.0);
    let pulse = 0.55 + 0.45 * sin(2.1 * params.time - 7.0 * y - 2.2 * params.q); let g = params.glow;
    var c = mix(vec3<f32>(0.022, 0.070, 0.092), vec3<f32>(0.036, 0.190, 0.190), smoothstep(0.05, 0.7, y)); c = mix(c, vec3<f32>(0.240, 0.110, 0.045), 0.75 * smoothstep(0.55, 0.95, w + 0.15 * own)); c = mix(c, vec3<f32>(0.330, 0.200, 0.110), 0.7 * shaft); var lit = vec3<f32>(0.0); var a = max(shaft, 0.92 * barb);
    if (params.sort > 0.5) { c = mix(vec3<f32>(0.020, 0.045, 0.055), vec3<f32>(0.520, 0.200, 0.070), smoothstep(0.35, 0.95, y)); lit = LAMP * g * 0.30 * smoothstep(0.80, 1.0, y); }
    else {
        // The lamp: a drop of amber in a ring of sea, and a dark rim. By day it is only a dark eye with a coal in it.
        let l = (y - 0.865) / 0.135; let k = length(vec2<f32>(x * 1.08, (l - 0.56) * 2.05)); let on = step(0.0, l);
        let heart = pow(smoothstep(0.66, 0.05, k), 1.6) * on; let halo = smoothstep(0.95, 0.45, k) * smoothstep(0.35, 0.65, k) * 0.35 * on; let web = smoothstep(1.05, 0.80, k) * on;
        c = mix(c, vec3<f32>(0.018, 0.030, 0.042), web); c = mix(c, vec3<f32>(0.480, 0.150, 0.040), heart);
        a = max(a, 0.97 * smoothstep(0.98, 0.90, k + 0.08 * own) * on);
        let mine = g * (0.78 + 0.22 * sin(1.7 * params.time + 2.6 * params.q));
        lit = vec3<f32>(1.0, 0.24, 0.035) * (heart + 0.25 * web) * (0.05 + 1.5 * mine) + vec3<f32>(1.0, 0.50, 0.16) * pow(heart, 3.0) * 1.3 * mine + mix(SEA, vec3<f32>(1.0, 0.36, 0.08), smoothstep(0.2, 0.75, y)) * mine * (0.10 * web + 0.60 * shaft * pulse * pulse * smoothstep(0.1, 0.5, y) + 0.070 * barb * pulse * smoothstep(0.9, 0.1, w));
    }
    let ne = abs(dot(n, vec3<f32>(e.x, select(params.under > 0.5, -e.y, e.y), e.z))); let behind = evening(vec3<f32>(-e.x, abs(e.y) + 0.03, -e.z));
    o.base_color = c; o.specular = 0.25; o.roughness = 0.55; o.subsurface = 0.6; o.alpha = clamp(a, 0.0, 1.0);
    o.emissive = (c * (falls(n) * 1.7 + 1.1 * behind) + behind * 0.16 * pow(1.0 - ne, 2.0) + lit * params.dim) * params.white; return o;
}`;

const sorts = (v) => ({ q: v.q, sort: v.train ? 0 : 1, long: v.K ? 1.7 : 1 });
export function beck(scene, { veils = [] } = {}) {
    const it = kept('beck_made', ['creatures/beck/body.js', 'bodies/feathers.js', 'bodies/hide.js', 'bodies/vec.js'], () => { const skin = skinOf(); return { skin, ...plumage(skin) }; }), nodes = {}, carried = {}, own = [], bones = [];
    const E = [1, -1].map((s) => ({ at: [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: EYE.r })), ball = eyeballs(E.map((e) => ({ ...e, bone: OF.head, much: 0.6 })), 40), lid = lids(E.map((e, i) => ({ ...e, reach: 0.46, bone: OF[i ? 'lid-' : 'lid+'] })), 24), claws = hard(), sheets = veils.map((v) => sheet({ ...v, ribbon: true }));
    for (const under of [0, 1]) {
        const at = (n) => (under ? `${n} below` : n), base = { metallic: 0, color: [1, 1, 1], twoSided: true, ...(under ? { castsShadow: false } : {}) };
        const put = (name, part, module, more) => { const n = nodes[at(name)] = scene.createSkinnedMesh({ name: `beck ${at(name)}`, mesh: new Mesh({ positions: part.P, normals: part.N, ...(part.U ? { uvs: part.U } : {}), indices: part.I }), skin: few(part), ...base, ...more }); n.setShader({ module, file: `beck_${name}.bk`, uniforms: uniforms({ under }) }); n.frustumCulled = false; own.push(n); carried[at(name)] = part; bones.push([n, part, under]); };
        put('skin', it.skin, SKIN, { roughness: 0.6 }); put('claws', claws, SKIN, { roughness: 0.4 }); put('eyes', ball, EYES, { roughness: 0.04, castsShadow: false }); put('lids', lid, EYES, { roughness: 0.7, castsShadow: false });
        for (const [name, part] of [['coat', it.small], ['fan', it.fans[0]], ['fan right', it.fans[1]]]) { const n = nodes[at(name)] = worn(scene, `beck ${at(name)}`, part, FEATHER, { castsShadow: !under && name !== 'coat' }); bones.push([n, part, under]); n.setShaderUniform('turn0', [1, 0, 0, under]); }
        veils.forEach((v, i) => { const q = sheets[i], n = nodes[at(v.name)] = scene.createMesh({ name: `beck ${at(v.name)}`, positions: q.P, normals: q.N, uvs: q.U, colors: q.C, indices: q.I, ...base, castsShadow: false, roughness: 0.5, alphaCutoff: 0.1, alphaToCoverage: true }); n.setShader({ module: PLUME, file: 'beck_plume.bk', uniforms: uniforms({ under, ...sorts(v) }) }); n.setShaderBuffer('film_of', q.joints); n.frustumCulled = false; own.push(n); });
    }
    const axes = E.map((e) => lidAxis(e.way)), M = new Float32Array(16 * NAMES.length), L = new Float32Array(M.length), feathered = Object.entries(nodes).filter(([k]) => /^(coat|fan)/.test(k)), lamp = { white: 1, time: 0, glow: 0 }; let shown = 0;
    return {
        nodes, count: it.small.count + it.fans[0].count + it.fans[1].count, bones: NAMES.length, plain: it.skin,
        /** k: how far its lids are shut; 1 and over: as it stands at the start of its act, 2: with its fans up. (Viewer/still.js has none of its plumes.) */
        show(k) { shown = k % 1; this.pose(k >= 1 ? gone(posed(k >= 2 ? 25.6 : 0.2)) : ONE, {}); this.tell('white', 30000); this.tell('under', 0); for (const [n, o] of Object.entries(nodes)) if (/below$/.test(n)) o.visible = false; },
        pose(m, { blink = shown, fluff = 0 } = {}) {
            M.set(m); for (const [i, k] of ['lid+', 'lid-'].entries()) { const o = 16 * OF[k], h = 16 * OF.head, H = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => m[h + 4 * c + r])), q = times(H, about(axes[i], LID * (1.55 * blink - 0.55))), c = E[i].at, p = [0, 1, 2].map((r) => m[h + 12 + r] + H[3 * r] * c[0] + H[3 * r + 1] * c[1] + H[3 * r + 2] * c[2] - (q[3 * r] * c[0] + q[3 * r + 1] * c[1] + q[3 * r + 2] * c[2])); for (let r = 0; r < 3; r++) { for (let e = 0; e < 3; e++) M[o + 4 * e + r] = q[3 * r + e]; M[o + 12 + r] = p[r]; } }
            for (let i = 0; i < M.length; i++) L[i] = i % 4 === 1 ? -M[i] : M[i]; for (const [n, part, under] of bones) carry(n, part, under ? L : M); for (const [, n] of feathered) n.setShaderUniform('fluff', fluff);
        },
        veil(f) { for (const v of veils) for (const k of [v.name, `${v.name} below`]) nodes[k].setShaderUniform('joints', joints(f, v)); },
        tell(name, value) { if (name !== 'under') for (const n of own) n.setShaderUniform(name, value); if (name in lamp) { lamp[name] = value; for (const [k, n] of feathered) n.setShaderUniform('turn0', [lamp.white, lamp.time, lamp.glow, /below$/.test(k) ? 1 : 0]); } },
        destroy() { for (const n of Object.values(nodes)) n.destroy(); for (const q of sheets) q.joints.destroy?.(); },
    };
}
const ONE = new Float32Array(16 * NAMES.length).map((_, i) => (i % 16 % 5 ? 0 : 1)); void AT;
