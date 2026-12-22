// The keen drawn: its skin, its coat of strands, its horn, its eyes; and, once its act is worked out, its sail, the spars in it and what streams from them.
//   keen(scene, { veils }) -> { nodes, count, bones, pose(M), sail(f, load, flog, open, time), blown(way, rough), destroy() }
import { kept } from '../../bodies/kept.js';
import { LAID, joints, sheet } from '../../lib/look/sheets.js';
import { AT, coat, eyes, hard, held, skinOf, within } from './body.js';
import { SPARS, spars } from './sizes.js';

const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
fn n2_(x: f32) -> f32 { return n3(vec3<f32>(x, 11.0, 6.0)); }`;
const SKIN = `
module hook;
import mesh;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, v.color.x); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = mix(vec3<f32>(0.014, 0.013, 0.016), vec3<f32>(0.16, 0.125, 0.10), smoothstep(0.458, 0.444, v.v0.y) * smoothstep(0.46, 0.52, v.v0.z));
    // (color.x: how far in its mouth: wine, wet, ridged across its roof.)
    let ridge = 0.5 + 0.5 * sin(v.v0.z * 900.0 - abs(v.v0.x) * 420.0); let wet = smoothstep(0.25, 0.6, v.v0.w); o.base_color = mix(o.base_color, vec3<f32>(0.20, 0.038, 0.048) * (0.55 + 0.45 * ridge) * smoothstep(0.50, 0.66, v.v0.z), wet); o.roughness = mix(0.62, 0.24, wet); o.specular = mix(0.35, 0.8, wet); o.snow = 0.0; return o; }`;

// Its coat: each card a lock of four hairs, turned to the eye; lit as some of a strand and some of the coat it lies in.
const COAT = `
module hook;
import mesh;
struct Params { blown: vec3<f32>, rough: f32 }
@binding(4, 0) var params: uniform<Params>;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let u = v.color.w; let along = v.uv.y * u;
    let stir = 0.05 + 0.05 * sin(v.time * 9.0 + v.rest.z * 31.0 + v.rest.y * 23.0) * params.rough;
    var bend = (params.blown - v.normal * dot(params.blown, v.normal)) * u * along * (0.75 + stir) + v.normal * stir * u * along * params.rough;
    let l = length(bend); let most = 0.55 * along; if (l > most) { bend = bend * (most / max(l, 1e-6)); }
    let across = normalize(cross(v.tangent.xyz, normalize(v.world_pos)) + vec3<f32>(1e-6, 0.0, 0.0));
    let w = sign(v.uv.x) * max(abs(v.uv.x), v.cam_dist * 0.00032 * (1.0 - 0.45 * u));
    let move = bend + across * w; o.pos = v.pos + move; o.world_pos = v.world_pos + move;
    o.v0 = vec4<f32>(v.tangent.xyz, u); o.v1 = vec4<f32>(v.rest, v.uv.y); o.v2 = vec4<f32>(v.normal, along); o.v3 = vec4<f32>(sign(v.uv.x), v.tangent.w, fract(v.tangent.w * 91.7), 0.0);
    return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let u = v.v0.w; let t = normalize(v.v0.xyz); let n = normalize(v.v2.xyz); let e = -normalize(v.world_pos);
    let x4 = (v.v3.x * 0.5 + 0.5) * 4.0; let apart = 1.0 - smoothstep(0.35, 1.3, fwidth(x4)); let round = normalize(e - t * dot(e, t));
    o.normal = normalize(n + round * mix(0.10, 0.45, apart));
    let which = clamp(floor(x4), 0.0, 3.0); let r1 = h31(vec3<f32>(v.v3.y * 311.0, v.v3.z * 173.0, which * 7.3 + 1.0)); let r2 = h31(vec3<f32>(v.v3.z * 257.0, which * 3.1 + 2.0, v.v3.y * 199.0));
    let q = u / (0.66 + 0.34 * r1); let off = abs(x4 - which - 0.5) * 2.0; let near = 1.0 - smoothstep(1.4, 3.2, v.cam_dist);
    let thick = mix(2.2, mix(1.15, 0.10, smoothstep(0.25, 1.0, q)), near);
    o.alpha = select(q > 1.0 + 0.4 * (1.0 - near), 0.0, 1.0 - smoothstep(thick - 0.14, thick + 0.14, off));
    var c = v.color.rgb * mix(1.0, 0.70 + 0.60 * r2, 0.3 + 0.7 * apart);
    c = c * mix(0.55, 1.0, smoothstep(0.0, 0.55, u));
    o.base_color = c; o.roughness = 0.46; o.specular = 0.75 * smoothstep(0.25, 0.9, u); o.metallic = 0.0; o.subsurface = 0.35 * smoothstep(0.3, 0.95, u); o.snow = 0.0; return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let u = v.v0.w; let n = normalize(v.v2.xyz); o.sky_normal = n; o.sky_visibility = mix(0.55, 1.0, smoothstep(0.0, 0.8, u));
    o.sun_visibility = smoothstep(-0.55, 0.08, dot(n, s.to_sun)) * mix(0.55, 1.0, smoothstep(0.0, 0.6, u)); return o;
}`;

// Its horn: grown in lines, dark where it is thick and old, honey where it is thin, white along a worn edge.
const HORN = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, v.color.x, 0.0); o.v1 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let along = v.v0.x; let out = v.v0.y; let what = v.v0.z; let p = v.v1.xyz; let e = -normalize(v.world_pos); let ne = abs(dot(normalize(s.normal), e));
    let wander = n3(p * 40.0) - 0.5; let near = 1.0 - smoothstep(1.2, 5.0, v.cam_dist);
    var c = vec3<f32>(0.0); var rough = 0.24; var thin = 0.0;
    if (what < 0.5) {
        let line = 0.5 + 0.5 * sin((out * 9.0 + 1.4 * wander + along * 2.0) * 6.2832); let fine = n3(vec3<f32>(p.x * 90.0, out * 60.0 + 3.0 * wander, along * 26.0));
        c = mix(vec3<f32>(0.030, 0.017, 0.010), vec3<f32>(0.34, 0.170, 0.055), smoothstep(0.15, 0.80, out + 0.25 * wander + 0.55 * smoothstep(0.55, 1.0, along)));
        c = mix(c, vec3<f32>(0.62, 0.45, 0.24), smoothstep(0.78, 0.97, out) + 0.55 * smoothstep(0.80, 1.0, along)); c = c * mix(1.0, 0.72 + 0.40 * line + 0.30 * (fine - 0.5), near);
        // (Scratched by what it has gone over.)
        let scar = smoothstep(0.80, 0.96, n3(vec3<f32>(p.y * 700.0, p.z * 9.0, p.x * 90.0))) * smoothstep(0.45, 0.85, out); c = mix(c, vec3<f32>(0.66, 0.60, 0.50), 0.55 * scar * near); rough = 0.20 + 0.25 * scar + 0.10 * fine; thin = smoothstep(0.45, 1.0, out) * 0.75 + 0.3 * smoothstep(0.7, 1.0, along);
    } else if (what < 1.5) {
        let grain = n3(vec3<f32>(p.x * 520.0, p.y * 90.0, p.z * 45.0)); c = mix(vec3<f32>(0.020, 0.016, 0.016), vec3<f32>(0.30, 0.155, 0.055), smoothstep(0.35, 0.90, out + 0.30 * (grain - 0.5))); c = mix(c, vec3<f32>(0.56, 0.40, 0.22), smoothstep(0.88, 1.0, out)); c = c * (0.80 + 0.4 * grain); rough = 0.36; thin = 0.5 * out;
    } else if (what > 2.5) {
        // Wet: the lining nearly black at the back and wine where it is drawn over its jaws; the tongue paler, rough along its top.
        let fold = n3(vec3<f32>(p.x * 260.0, out * 5.0, p.z * 260.0)); let bud = n3(p * 1400.0);
        if (what < 3.5) { c = mix(vec3<f32>(0.030, 0.004, 0.008), vec3<f32>(0.21, 0.035, 0.045), smoothstep(0.30, 1.0, along) * (0.5 + 0.5 * abs(2.0 * out - 1.0))) * (0.65 + 0.6 * fold); thin = 0.35; }
        else { c = mix(vec3<f32>(0.13, 0.020, 0.032), vec3<f32>(0.42, 0.115, 0.115), smoothstep(0.0, 0.8, along)) * (0.75 + 0.45 * bud * out); thin = 0.3; }
        rough = 0.16 + 0.16 * bud;
    } else {
        // A shade: horn as its runners are, ringed as a shell is, honey where it is thin, stained toward its hinge, its rim beside the slit dark as slate.
        let ring = 0.5 + 0.5 * sin(out * 46.0 + 2.2 * wander + 1.2 * sin(along * 7.0)); let vein = n3(vec3<f32>(along * 60.0, out * 9.0, p.x * 60.0));
        c = mix(vec3<f32>(0.060, 0.030, 0.016), vec3<f32>(0.33, 0.185, 0.075), smoothstep(0.10, 0.85, out)); c = c * (0.74 + 0.24 * ring * near + 0.18 * vein); c = mix(c, vec3<f32>(0.30, 0.115, 0.035), 0.55 * smoothstep(0.16, 0.0, abs(along - 0.5) - 0.42 + 0.10 * out)); c = mix(c, vec3<f32>(0.030, 0.024, 0.024), smoothstep(0.900, 0.965, out)); rough = 0.27 + 0.10 * vein; thin = 0.35;
    }
    o.base_color = c; o.roughness = rough; o.specular = 1.0; o.metallic = 0.0; o.subsurface = thin * (0.4 + 0.6 * (1.0 - ne)); o.snow = 0.0; return o;
}`;
const EYES = `
module hook;
import mesh;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, 0.0, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xy * 0.95; let r = length(p); let a = atan2(p.y, p.x); let e = -normalize(v.world_pos); let n = normalize(s.normal); let back = n * (2.0 * dot(n, e)) - e;
    // A pupil as long as the slit it looks through, in an iris of ember that goes to green at its edge.
    let fib = 0.55 + 0.22 * sin(a * 53.0 + 2.0 * sin(a * 13.0)) + 0.16 * sin(a * 89.0 - 1.5 * sin(a * 7.0)); var iris = mix(vec3<f32>(0.95, 0.42, 0.060), vec3<f32>(0.070, 0.165, 0.105), smoothstep(0.34, 0.74, r)) * (0.35 + 0.80 * fib);
    let pupil = length(vec2<f32>(p.x / 0.52, p.y / 0.155)); iris = iris * smoothstep(0.90, 1.12, pupil + 0.05 * sin(a * 31.0));
    var c = mix(iris, vec3<f32>(0.008, 0.007, 0.008), smoothstep(0.76, 0.86, r)); let up = normalize(vec3<f32>(e.x, 0.0, e.z) + vec3<f32>(0.15, 0.75, 0.0)); c = mix(c, vec3<f32>(0.95), 0.75 * smoothstep(0.972, 0.996, dot(back, up)));
    o.base_color = c; o.roughness = 0.04; o.specular = 1.0; o.snow = 0.0; return o;
}`;

// Its sail. A web of skin as thin as an ear's, dyed; the sun comes through it. Between two spars it bellies, and where the wind is lost it shakes.
const SAILED = `
struct Params { joints: vec4<f32>, load: f32, flog: f32, open: f32, time: f32, lit: f32 }
@binding(4, 0) var params: uniform<Params>;
@binding(4, 14) var film_of: read_buffer<f32>;
${LAID}
fn belly(uv: vec2<f32>) -> f32 {
    let y = uv.y; let b = sin(3.14159 * fract(uv.x)); let long = smoothstep(0.02, 0.45, y);
    let fill = clamp(params.load * 4.0, -1.0, 1.0) * 0.050 * b * long * (1.0 - 0.45 * smoothstep(0.75, 1.0, y));
    let t = params.time; let shake = params.flog * (0.030 * b + 0.030 * y) * y * (sin(26.0 * t - 9.0 * y + 2.3 * uv.x) + 0.6 * sin(43.0 * t - 15.0 * y - 1.7 * uv.x)); let edge = 0.006 * b * smoothstep(0.80, 1.0, y) * sin(38.0 * t - 1.9 * uv.x);
    return (fill + shake + edge * clamp(abs(params.load) * 6.0, 0.0, 1.0)) * params.open + (1.0 - params.open) * 0.012 * b * long * sin(uv.x * 11.0);
}`;
const SAIL = `
module hook;
import mesh;
${SAILED}
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let uv = v.uv; let it = laid(uv, 0.0); let e = 0.02; let k = belly(uv); let p = it.p + it.n * k;
    let q = laid(uv + vec2<f32>(e * 4.0, 0.0), 0.0); let r = laid(uv + vec2<f32>(0.0, e), 0.0); let a = q.p + q.n * belly(uv + vec2<f32>(e * 4.0, 0.0)) - p; let b = r.p + r.n * belly(uv + vec2<f32>(0.0, e)) - p; var n = cross(a, b); n = n / max(length(n), 1e-9); if (uv.x > 11.9 || uv.y > 0.979) { n = it.n; }
    o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = n; o.v0 = vec4<f32>(uv, k, 0.0); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let x = v.v0.x; let y = v.v0.y; let near = 1.0 - smoothstep(2.0, 9.0, v.cam_dist); let u = abs(fract(x + 0.5) - 0.5); let mid = 1.0 - 2.0 * abs(fract(x) - 0.5);
    // Its free edge is drawn in between the spars, and worn.
    let worn = n3(vec3<f32>(x * 9.0, 3.0, 0.0)); let edge = 1.0 - 0.062 * pow(sin(3.14159 * fract(x)), 0.9) - 0.010 * worn; if (x > 0.02) { o.alpha = smoothstep(edge + 0.002, edge - 0.002, y); } let in_ = y / edge;
    // Veins: from each spar out and up into the web, forking; a finer net between.
    let bend = n3(vec3<f32>(x * 3.0, y * 7.0, 1.0)); let slant = fract(y * 11.0 - (0.5 - u) * -1.6 - u * 2.2 + 0.5 * bend + floor(x + 0.5) * 0.37); let rib = smoothstep(0.10, 0.02, abs(slant - 0.5) * (0.6 + 1.6 * u)) * (1.0 - 0.75 * smoothstep(0.10, 0.5, u));
    let net = smoothstep(0.12, 0.0, abs(n3(vec3<f32>(x * 26.0, y * 80.0, 4.0)) - 0.5)) * 0.5 * near; let vein = max(rib, net);
    // Ink at its root, through wine and ember to pale gold; a row of dark moons near its edge, each with a bright rim; its hem dark.
    let soft = n3(vec3<f32>(x * 1.7, y * 5.0, 7.0)); let h = clamp(in_ + 0.12 * (soft - 0.5), 0.0, 1.0);
    var c = mix(vec3<f32>(0.030, 0.012, 0.045), vec3<f32>(0.36, 0.030, 0.060), smoothstep(0.02, 0.24, h)); c = mix(c, vec3<f32>(0.80, 0.115, 0.022), smoothstep(0.20, 0.50, h)); c = mix(c, vec3<f32>(0.93, 0.36, 0.045), smoothstep(0.50, 0.80, h)); c = mix(c, vec3<f32>(0.95, 0.62, 0.20), smoothstep(0.80, 0.98, h));
    // Bands that run right across it from spar to spar, as the wind lays ripples in snow: narrow and close toward its root, broad and far apart toward its edge, each darkest at its outer side and fraying inward.
    let way = in_ + 0.030 * (n2_(x * 0.9) - 0.5) + 0.016 * cos(6.2832 * x) * smoothstep(0.3, 0.9, in_) + 0.05 * (n3(vec3<f32>(x * 0.6, 5.0, 2.0)) - 0.5); let run = pow(clamp(way, 0.0, 1.0), 1.7) * 6.3 + 0.25; let band = fract(run); let fray = n3(vec3<f32>(x * 17.0, y * 9.0, 3.0));
    let moon = smoothstep(0.40 + 0.30 * fray, 0.80, band) * smoothstep(1.0, 0.965, band) * smoothstep(0.20, 0.34, h); c = mix(c, mix(vec3<f32>(0.20, 0.014, 0.050), vec3<f32>(0.050, 0.016, 0.085), smoothstep(0.45, 0.85, h)), 0.88 * moon);
    c = mix(c, vec3<f32>(0.16, 0.030, 0.035), 0.50 * vein * (1.0 - moon)); let hem = smoothstep(0.945, 0.965, in_); c = mix(c, vec3<f32>(0.020, 0.26, 0.30), 0.92 * hem); c = mix(c, vec3<f32>(0.020, 0.022, 0.050), smoothstep(0.982, 0.994, in_));
    // Thicker by the spars and at its root.
    let thick = max(smoothstep(0.10, 0.03, u), smoothstep(0.16, 0.0, y)); o.v0; c = mix(c, c * 0.40, 0.7 * thick);
    o.base_color = c * 0.92; o.roughness = 0.42 + 0.12 * soft; o.specular = 0.55; o.metallic = 0.0; o.leaf = 1.0; o.subsurface = params.lit * (1.0 - 0.75 * thick) * (1.0 - 0.55 * vein) * (1.0 - 0.6 * moon) * mix(0.30, 1.0, params.open); o.snow = 0.0; return o;
}`.replace('o.v0; c = mix', 'c = mix');
// Each spar a rod about its chain, thick at its root, drawn out to a hair.
const SPAR = `
module hook;
import mesh;
${SAILED}
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let x = v.uv.x; let y = v.uv.y; let it = laid(vec2<f32>(x, y), 0.0); let up = laid(vec2<f32>(x, min(1.0, y + 0.02)), 0.0).p - laid(vec2<f32>(x, max(0.0, y - 0.02)), 0.0).p; let t = up / max(length(up), 1e-9); let a = normalize(cross(t, it.n) + vec3<f32>(1e-7, 0.0, 0.0)); let g = v.color.y * 6.2832; let d = it.n * cos(g) + a * sin(g);
    let mast = step(x, 0.5); let r = mix(0.0062, 0.0092, mast) * (1.0 - 0.80 * pow(y, 0.9)) * (1.0 + 0.55 * exp(-pow(y / 0.035, 2.0))) + 0.0006; let p = it.p + d * vec3<f32>(r); o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = d; o.v0 = vec4<f32>(x, y, v.color.y, 0.0); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let y = v.v0.y; let k = n3(vec3<f32>(v.v0.x * 7.0, y * 46.0, v.v0.z * 5.0)); let ring = smoothstep(0.82, 0.98, sin(y * 95.0 + 2.0 * k));
    var c = mix(vec3<f32>(0.018, 0.013, 0.016), vec3<f32>(0.30, 0.125, 0.045), smoothstep(0.10, 0.75, y)); c = mix(c, vec3<f32>(0.70, 0.50, 0.26), smoothstep(0.7, 1.0, y)); c = c * (0.72 + 0.5 * k) * (1.0 - 0.35 * ring); o.base_color = c; o.roughness = 0.33; o.specular = 0.9; o.subsurface = 0.25 * smoothstep(0.4, 1.0, y); o.snow = 0.0; return o;
}`;
const TELL = `
module hook;
import mesh;
${SAILED}
${NOISE}
// A plume: a quill as fine as a bristle at its root, with soft barbs down both its sides, longest two thirds of the way along and drawn out to nothing at its end. It is as deep as it is wide, so whoever looks sees it so wide.
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let y = v.uv.y; let wide = 0.0013 + 0.0125 * smoothstep(0.03, 0.62, y) * pow(max(0.0, 1.0 - pow(y, 5.0)), 0.7) - 0.0011 * smoothstep(0.7, 1.0, y);
    let it = laid(vec2<f32>(1.0, y), 0.001).p; let at = v.world_pos + (it - v.pos); let t = normalize(laid(vec2<f32>(1.0, min(1.0, y + 0.05)), 0.001).p - laid(vec2<f32>(1.0, max(0.0, y - 0.05)), 0.001).p + vec3<f32>(0.0, 0.0, 1e-6)); let e = normalize(at); let a = normalize(cross(t, e) + vec3<f32>(1e-6, 0.0, 0.0)); let k = v.uv.x - 1.0; let w = max(wide, length(at) * 0.0007); let p = it + a * (k * w);
    o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = normalize(cross(a, t) * -sign(dot(cross(a, t), e)) + a * (0.8 * k)); o.v0 = vec4<f32>(v.uv, wide / w, wide); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let w = abs(v.v0.x - 1.0); let side = sign(v.v0.x - 1.0); let y = v.v0.y; let near = 1.0 - smoothstep(1.0, 3.5, v.cam_dist);
    // (Its barbs lean toward its end, each as long as it happens to be; from further off they are one soft edge.)
    let run = y * 105.0 - w * 3.2 + side * 0.25; let one = h31(vec3<f32>(floor(run), side * 3.0 + 5.0, 2.0)); let gap = abs(fract(run) - 0.5) * 2.0; let quill = smoothstep(0.0016, 0.0008, w * v.v0.w); let plume = smoothstep(0.03, 0.14, y);
    let barb = step(w, 0.62 + 0.38 * one) * smoothstep(1.0, 0.72, gap + 0.55 * w * w); let soft = smoothstep(1.0, 0.35, w); o.alpha = max(max(quill, 1.0 - plume), mix(soft, barb, near));
    var c = mix(vec3<f32>(0.045, 0.014, 0.018), vec3<f32>(0.50, 0.085, 0.030), smoothstep(0.02, 0.30, y)); c = mix(c, vec3<f32>(0.90, 0.47, 0.13), smoothstep(0.28, 0.72, y)); c = mix(c, vec3<f32>(0.050, 0.020, 0.045), smoothstep(0.80, 0.95, y + 0.10 * (one - 0.5))); c = c * (0.72 + 0.45 * one * near + 0.2 * (1.0 - near)); c = mix(c, vec3<f32>(0.10, 0.030, 0.022), 0.75 * quill * near);
    o.base_color = c; o.roughness = 0.55; o.specular = 0.3; o.leaf = 1.0; o.subsurface = 0.7 * params.lit * (1.0 - quill) * plume; o.snow = 0.0; return o;
}`;

export function keen(scene, { veils = [], hairs = 170000 } = {}) {
    const made = kept('keen_made', ['creatures/keen/body.js', 'creatures/keen/sizes.js', 'bodies/hide.js', 'bodies/vec.js', 'bodies/eyes.js'], () => { const skin = skinOf(), n = skin.P.length / 3, three = (A, v) => [A[3 * v], A[3 * v + 1], A[3 * v + 2]]; skin.C = new Float32Array(4 * n); for (let v = 0; v < n; v++) skin.C.set([within(three(skin.P, v), three(skin.N, v), skin.B[4 * v]), 0, 0, 1], 4 * v); return { skin, hard: hard(), eyes: eyes(), coat: coat(skin, hairs) }; }, String(hairs)), nodes = {}, buffers = [], base = { metallic: 0, color: [1, 1, 1], twoSided: true };
    const add = (name, node, module, uniforms) => { node.setShader({ module, file: `keen_${name}.bk`, ...(uniforms ? { uniforms } : {}) }); node.frustumCulled = false; return (nodes[name] = node); }, body = (name, m, more, module, uniforms) => add(name, scene.createSkinnedMesh({ name: `keen ${name}`, mesh: new Mesh({ positions: m.P, normals: m.N, indices: m.I, ...(m.U ? { uvs: m.U } : {}), ...(m.C ? { colors: m.C } : {}), ...(m.T ? { tangents: m.T } : {}) }), skin: held(m.W, m.B), ...base, ...more }), module, uniforms);
    body('skin', made.skin, { roughness: 0.6 }, SKIN);
    body('hairs', made.coat, { alphaCutoff: 0.12, alphaToCoverage: true, vertexColorTint: true, castsShadow: false, flesh: true, subsurface: 0.4 }, COAT, { blown: [0, 0, 0], rough: 0 });
    body('horn', made.hard, { roughness: 0.25, flesh: true, subsurface: 0.5 }, HORN); body('eyes', made.eyes, { roughness: 0.04, castsShadow: false }, EYES);
    const web = veils.find((v) => v.name === 'sail'), uniforms = { joints: [0, 1, 1, 1], load: 0, flog: 0, open: 1, time: 0, lit: 0.7 }, moving = [];
    if (web) {
        const q = sheet({ ...web }, { across: 8, down: 3 }), hang = (name, m, more, module, v, film) => { const n = add(name, scene.createMesh({ name: `keen ${name}`, positions: m.P, normals: m.N, uvs: m.U, colors: m.C, indices: m.I, ...base, ...more }), module, uniforms); n.setShaderBuffer('film_of', film); moving.push([n, v]); }; buffers.push(q.joints); hang('sail', q, { alphaCutoff: 0.5, alphaToCoverage: true, roughness: 0.45, subsurface: 1 }, SAIL, web, q.joints);
        const L = 56, M = 8, P = [], N = [], U = [], C = [], I = []; for (let i = 0; i < SPARS; i++) for (let j = 0; j <= L; j++) for (let k = 0; k <= M; k++) { const o = P.length / 3; P.push(0, 0, 0); N.push(0, 1, 0); U.push(i, j / L); C.push(0, k / M, 0, 1); if (j < L && k < M) I.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1); } P.splice(0, 3, q.P[0], q.P[1], q.P[2]); P.splice(P.length - 3, 3, ...q.P.slice(-3));
        hang('spars', { P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), C: new Float32Array(C), I: new Uint32Array(I) }, { roughness: 0.35 }, SPAR, web, q.joints);
        for (const v of veils) if (v !== web) { const t = sheet(v, { down: 6 }); buffers.push(t.joints); hang(v.name, t, { alphaCutoff: 0.35, alphaToCoverage: true, roughness: 0.5, subsurface: 1, castsShadow: true }, TELL, v, t.joints); }
    }
    const skinned = ['skin', 'hairs', 'horn', 'eyes'].map((k) => nodes[k]);
    return { nodes, count: made.coat.count, bones: AT.length, spars,
        pose(M) { for (const n of skinned) n.setSkinningMatrices(M); },
        /** Its sail at frame f of its act: how the wind loads it (-1..1), how it shakes, how far it is open; the time. */
        sail(f, load, flog, open, time) { for (const [n, v] of moving) { n.setShaderUniform('joints', joints(f, v)); n.setShaderUniform('load', load); n.setShaderUniform('flog', flog); n.setShaderUniform('open', open); n.setShaderUniform('time', time); } },
        blown(way, rough) { nodes.hairs.setShaderUniform('blown', way); nodes.hairs.setShaderUniform('rough', rough); },
        destroy() { for (const n of Object.values(nodes)) n.destroy(); for (const b of buffers) b.destroy?.(); } };
}
