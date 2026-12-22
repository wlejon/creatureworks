// Scoria drawn: her plain skin, the scales on it, the skin of her wings, her horns, claws and teeth, her eyes, the inside of her mouth. All of one set of bones.
//   scoria(scene, { cell, close, round }) -> { nodes, count, bones, plain, pose(matrices, { blink, loads: how full of air each wing is, left and right: -1 .. 1 }), tell(name, value), show(k), destroy() }
//     tell: air (how far out over the cloud she is, lit from it: 0 .. 1), fore, hind (the two ends of her trunk from where it is seen, m: what shades her wings then), glow (how hot her throat is: 0 .. 1), wave (how far up it the heat has come: 0 her belly .. 1 her chin), ash (how much lies on her: 0 .. 1), time (s), white (what is as bright as white paper here)
import { LID, eyeballs, joined, lidAxis, lids } from '../../bodies/eyes.js';
import { HANGS, sockets } from './eyelid.js';
import { kept } from '../../bodies/kept.js';
import { V, about, mul as times, smooth } from '../../bodies/vec.js';
import { AT, EYE, LARGE, LIPS, NAMES, NECK, OF, horn, lipAt, skinOf, webs } from './body.js';
import { heldBy } from '../../bodies/plain.js';
import { WEBS } from '../../bodies/webs.js';
import { LEAP } from './motion.js';
import { CORNER, atLip, below, painted, plated, scales, tones } from './hide.js';
import { mouthOf } from './mouth.js';

/** Where the sun stands over her ledge. */
export const SUN = V.unit([0.62, 0.150, 0.78]); const WGSL = (v) => `vec3<f32>(${v.map((c) => c.toFixed(5))})`;
export const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}`;
const COMMON = `
module hook;
import mesh;
struct Params { glow: f32, wave: f32, ash: f32, time: f32, white: f32, lid: f32, air: f32, pad: f32, fore: vec4<f32>, hind: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;
${NOISE}
/** Over the cloud (air: 1): what comes off that floor of light onto all of her that faces down, broad and pale; a little sky from over her; and the low sun round her edges. n, seen: how she faces, and how squarely it is seen; base: her colour; gloss: how much of it a place gives back. */
fn aloft(n: vec3<f32>, seen: f32, base: vec3<f32>, gloss: f32) -> vec3<f32> {
    let under = smoothstep(0.70, -0.75, n.y); let edge = 1.0 - seen; let floor_ = vec3<f32>(0.90, 0.68, 0.64) * under + vec3<f32>(0.15, 0.17, 0.27) * (1.0 - under);
    let rim = edge * edge * smoothstep(-0.35, 0.60, dot(n, ${WGSL(SUN)}));
    return params.air * params.white * (floor_ * (base * 2.0 + vec3<f32>(gloss * (0.030 + 0.13 * edge * edge * edge))) + vec3<f32>(1.0, 0.56, 0.28) * rim * gloss * 0.55);
}
/** Grain for what is seen from near by: noise of three sizes, each turned another way, so that none of its boxes show. */
fn grit(p: vec3<f32>) -> f32 {
    let a = vec3<f32>(dot(p, vec3<f32>(0.36, 0.48, 0.80)), dot(p, vec3<f32>(-0.80, 0.60, 0.0)), dot(p, vec3<f32>(-0.48, -0.64, 0.60))); let b = vec3<f32>(dot(p, vec3<f32>(0.667, -0.333, 0.667)), dot(p, vec3<f32>(0.667, 0.667, -0.333)), dot(p, vec3<f32>(-0.333, 0.667, 0.667)));
    return clamp(0.5 + 1.25 * (0.50 * n3(a) + 0.31 * n3(b * 2.13 + vec3<f32>(5.0)) + 0.19 * n3(a.zxy * 4.41 + vec3<f32>(9.0)) - 0.5), 0.0, 1.0);
}
/** The nearest of the pebbles a place is among: the way to its middle, and how far. */
fn pebble(q: vec3<f32>) -> vec4<f32> {
    let i = floor(q); let f = fract(q); var best = vec4<f32>(0.0, 0.0, 0.0, 9.0);
    for (var a = -1; a <= 1; a = a + 1) { for (var b = -1; b <= 1; b = b + 1) { for (var c = -1; c <= 1; c = c + 1) {
        let o = vec3<f32>(a as f32, b as f32, c as f32); let k = i + o; let d = o + vec3<f32>(0.5) + 0.7 * (vec3<f32>(h31(k), h31(k + vec3<f32>(17.0)), h31(k + vec3<f32>(41.0))) - vec3<f32>(0.5)) - f; let l = length(d); if (l < best.w) { best = vec4<f32>(d, l); }
    } } }
    return best;
}
/** How a surface at \`at\` that faces n faces when it stands h (m) out of itself. */
fn raised(n: vec3<f32>, at: vec3<f32>, h: f32) -> vec3<f32> { let x = dpdx(at); let y = dpdy(at); let a = cross(y, n); let b = cross(n, x); let d = dot(x, a); return normalize(max(abs(d), 0.0000000001) * n - sign(d) * (dpdx(h) * a + dpdy(h) * b)); }
/** How hot it is at a place: heat its own share, up how far up her throat; it comes up as a wave and flickers like coals under a draught. */
fn hot(heat: f32, up: f32, p: vec3<f32>) -> f32 {
    let near = up - params.wave; let come = smoothstep(0.10, -0.22, near) * (0.40 + 0.60 * exp(-near * near * 22.0));
    return heat * come * params.glow * (0.55 + 0.9 * n3(p * 7.0 + vec3<f32>(0.0, -1.7 * params.time, 0.9 * params.time)));
}
/** The colour of heat: 0 dark .. 1 yellow. */
fn coal(k: f32) -> vec3<f32> { return vec3<f32>(1.0, 0.17, 0.020) * k + vec3<f32>(1.0, 0.45, 0.10) * k * k * 1.3; }`;
const NOW = { glow: 0, wave: 0.6, ash: 0, time: 0, white: 10000, lid: 0.2, air: 0, pad: 0, fore: [0, 0, 0, 0], hind: [0, 0, 0, 0] }, ONE = new Float32Array(16 * NAMES.length).map((_, i) => (i % 16 % 5 ? 0 : 1));

const SCALE = `${COMMON}
@binding(4, 14) var tones: read_buffer<vec4<f32>>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let i = (v.uv.x + 0.5) as i32; o.v0 = tones[2 * i]; o.v1 = tones[2 * i + 1]; o.v2 = vec4<f32>(v.rest, v.uv.y); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let r = v.v0.w; let p = v.v2.xyz; let kind = v.v1.w; let near = 1.0 - smoothstep(4.0, 11.0, v.cam_dist); let close = 1.0 - smoothstep(0.9, 2.4, v.cam_dist);
    // (Its edge is worn, not cut: where it ends goes in and out.)
    let f = min(1.0, v.v2.w + 0.16 * (grit(p * 210.0) - 0.42) * smoothstep(0.45, 0.85, v.v2.w) * near);
    let g = grit(p * 520.0) - 0.5; let grain = grit(p * 130.0); let scute = step(0.5, kind) * step(kind, 1.5);
    // Grown in rings, worn pale at its edge and its keel; dirt in the seam.
    let ring = sin(f * (26.0 + 10.0 * r) + 3.0 * grain) * smoothstep(0.2, 0.5, f) * smoothstep(0.95, 0.8, f);
    var c = v.v0.xyz * (1.0 + 0.35 * g * near + 0.10 * ring * near) * (0.80 + 0.40 * grain);
    c = mix(c, c * 1.9 + vec3<f32>(0.016, 0.013, 0.012), 0.55 * smoothstep(0.50, 0.70, f) * smoothstep(0.86, 0.74, f) * smoothstep(0.25, 0.7, grain));
    c = c * mix(1.05, 0.16, smoothstep(0.76, 1.0, f));
    let e = -normalize(v.world_pos); let ne = max(dot(normalize(s.normal), e), 0.0);
    // The skin of colours that lies on new glassy cinder: blue to violet to copper as it is seen aslant.
    let film = 6.283 * (0.55 + 1.15 * ne + 0.35 * r + 0.25 * grain); let hue = vec3<f32>(0.5) + 0.5 * cos(vec3<f32>(film, film + 2.2, film + 4.0));
    // (By where on her it is, a patch here and a patch there, and only a little scale by scale.)
    o.metallic = 0.0; let glass = (1.0 - scute) * smoothstep(0.42, 0.72, 0.85 * n3(p * 5.0 + vec3<f32>(3.0)) + 0.25 * r + 0.3 * (grain - 0.5)) * smoothstep(0.95, 0.6, f);
    c = c + hue * vec3<f32>(0.020, 0.016, 0.034) * glass * (0.35 + 0.65 * (1.0 - ne));
    o.roughness = mix(0.62, 0.30, glass) + 0.20 * smoothstep(0.7, 1.0, f) - 0.10 * scute + 0.10 * g * near;
    o.specular = 0.95 * (1.0 - 0.85 * smoothstep(0.72, 1.0, f));
    // Ash: it lies on what faces up, thick or thin scale by scale, last in the seams.
    let lies = smoothstep(1.02, 0.72, 1.0 - params.ash * (0.35 + 0.65 * v.v1.z) + 0.45 * (1.0 - v.v1.z) + 0.30 * (r - 0.5) + 0.35 * (n3(p * 26.0) - 0.5) - 0.18 * smoothstep(0.7, 1.0, f)) * smoothstep(0.02, 0.12, params.ash);
    c = mix(c, vec3<f32>(0.138, 0.127, 0.121) * (0.62 + 0.55 * grit(p * 70.0) + 0.25 * grit(p * 900.0)), (0.62 + 0.36 * smoothstep(0.30, 0.70, grit(p * 34.0 + vec3<f32>(5.0)))) * lies); o.roughness = mix(o.roughness, 0.95, lies); o.specular = o.specular * (1.0 - 0.9 * lies);
    // (From a hand's breadth off: pits, and wrinkles that run out from its middle.)
    let pits = smoothstep(0.66, 0.80, grit(p * 640.0)) * smoothstep(0.92, 0.70, f) * close; c = c * (1.0 - 0.16 * pits);
    // (And cracks, fine and few, that come in from its edge.)
    let crack = smoothstep(0.034, 0.004, abs(n3(p * 74.0 + 0.9 * vec3<f32>(grain, g, grain)) - 0.5)) * smoothstep(0.50, 0.66, n3(p * 37.0 + vec3<f32>(13.0))) * smoothstep(0.30, 0.80, f) * close * (1.0 - scute); c = c * (1.0 - 0.34 * crack);
    o.base_color = c; o.subsurface = 0.05; let high = -0.0005 * crack +0.00042 * grit(p * 330.0) + 0.00016 * grit(p * 1100.0) * close - 0.00012 * pits + 0.00004 * ring + 0.0009 * grit(p * 90.0);
    // (Less of it where the sun only grazes her: as on her wings, grain that turns its side to the sun and away again from place to place broke the shadow into black crumbs.)
    let grazed = smoothstep(0.02, 0.34, abs(dot(normalize(s.normal), ${WGSL(SUN)})));
    o.normal = normalize(mix(s.normal, raised(s.normal, v.world_pos, high * (0.8 + 0.7 * lies)), near * mix(0.12, 1.0, grazed)));
    // (A scale's rim that turns from us before the sun is thinner than a dot of the picture, and would be a white spark in one and nothing in the next: the more of a scale one dot holds, the duller it is, and its rim before all.)
    let dot_ = max(length(dpdx(v.world_pos)), length(dpdy(v.world_pos))); let small = smoothstep(0.0012, 0.0090, dot_); let brink = smoothstep(0.45, 0.10, ne);
    o.roughness = mix(o.roughness, 0.92, max(0.85 * small, 0.6 * brink)); o.specular = o.specular * (1.0 - 0.8 * small) * (1.0 - 0.75 * brink);
    // Heat, from between them.
    let h = hot(v.v1.x, v.v1.y, p); let seam = smoothstep(0.60, 1.0, f);
    o.emissive = coal(h * (0.10 + 1.0 * seam * seam)) * params.white * 0.55 + aloft(o.normal, ne, c, (1.0 - 0.80 * smoothstep(0.70, 1.0, f)) * (0.6 + 0.8 * grain) * (1.0 - 0.4 * small));
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.sky_visibility = min(o.sky_visibility, mix(1.0, 0.25, smoothstep(0.66, 1.0, v.v2.w))); return o; }`;
const SKIN = `${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; o.v1 = vec4<f32>(v.rest, v.uv.x); o.v2 = vec4<f32>(v.uv.y, 0.0, 0.0, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v1.xyz; let g = n3(p * 240.0); let w = n3(p * vec3<f32>(60.0, 60.0, 60.0));
    // (Pebbled, finer than any scale: where a groin or an armpit is drawn wide, this is what shows between them.)
    let b = pebble(p * 88.0); let dome = smoothstep(0.62, 0.12, b.w);
    o.base_color = v.v0.xyz * (0.72 + 0.56 * g) * (0.8 + 0.4 * w) * (0.45 + 2.5 * dome); o.roughness = 0.60 + 0.2 * g; o.specular = 0.6; o.subsurface = 0.1;
    let near = 1.0 - smoothstep(4.0, 11.0, v.cam_dist);
    o.normal = normalize(s.normal + (vec3<f32>(n3(p * 150.0), n3(p * 150.0 + vec3<f32>(31.0)), n3(p * 150.0 + vec3<f32>(67.0))) - vec3<f32>(0.5)) * 0.3 * near - b.xyz * 1.3 * near);
    o.emissive = coal(1.25 * hot(v.v1.w, v.v2.x, p)) * params.white * 0.55 + aloft(o.normal, max(dot(normalize(s.normal), -normalize(v.world_pos)), 0.0), o.base_color, 0.4); o.specular = o.specular * (1.0 - 0.85 * params.air); o.roughness = mix(o.roughness, 0.95, params.air); /* (from so far the low sun made white spots of her wrists) */
    return o;
}`;
const WEB = `${COMMON}
${WEBS}
/** Vessels that leave a rib every so far (apart, m), slant out toward the free edge, and fork, and fork again, each time finer: 0 .. 1. thick, thin: how wide at the rib and at their ends (m). One narrower than a dot of the picture is so much fainter, not broken. */
fn vessels(q: vec2<f32>, m: f32, apart: f32, thick: f32, thin: f32, bend: f32, far: f32) -> f32 {
    let u = (1.5 * q.y - 0.62 * m + bend * smoothstep(0.0, 0.12, m)) / apart + 40.0; let k = floor(u); let own = h31(vec3<f32>(k, 3.0, step(0.5, q.x))); let one = 0.16 + 0.55 * own;
    var d = abs(fract(u) - 0.5); d = abs(d - 0.25 * smoothstep(0.35 * one * apart, 2.6 * apart * one + 0.05, m)); d = abs(d - 0.125 * smoothstep(1.5 * apart * one + 0.03, 4.2 * apart * one + 0.05, m));
    let wide = mix(thick, thin, smoothstep(0.0, 1.9 * apart + 0.05, m)); let dot_ = 0.00055 * far; let seen = max(wide, dot_);
    return smoothstep(1.3 * seen, 0.5 * seen, d * apart) * min(1.0, wide / dot_) * (1.0 - 0.55 * smoothstep(0.7 * apart, 3.2 * apart, m)) * smoothstep(0.49, 0.30 + 0.12 * own, min(q.x, 1.0 - q.x)) /* (those of the one rib end before they meet those of the next) */;
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let w = web(v.uv, v.color, params.time); o.world_pos = v.world_pos + (w.pos - v.pos); o.pos = w.pos; o.normal = w.normal; o.v0 = vec4<f32>(v.uv, w.wide, w.shut); o.v1 = vec4<f32>(v.rest, 0.0); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let q = v.v0.xy; let p = v.v1.xyz; let wide = v.v0.z; let m = min(q.x, 1.0 - q.x) * wide; let near = 1.0 - smoothstep(6.0, 18.0, v.cam_dist);
    // Vessels: off each rib, slanting out toward the free edge and forking; the finer the farther. Fine creases across, where it folds.
    let bend = 0.16 * (n3(vec3<f32>(p.xz * 5.0, 1.0)) - 0.5) + 0.05 * (n3(vec3<f32>(p.xz * 19.0, 4.0)) - 0.5);
    let v1 = vessels(q, m, 0.26, 0.0070, 0.0014, 0.42 * bend, v.cam_dist); let v2 = vessels(q + vec2<f32>(0.0, 0.37), m, 0.095, 0.0030, 0.0008, 0.30 * bend, v.cam_dist);
    let net = abs(n3(vec3<f32>(p.xz * 34.0, 2.0)) - 0.5); let v3 = smoothstep(0.045, 0.0, net) * near;
    let mottle = n3(vec3<f32>(p.xz * 3.1, 7.0)); let fine = n3(vec3<f32>(p.xz * 130.0, 3.0));
    var c = mix(vec3<f32>(0.200, 0.034, 0.014), vec3<f32>(0.330, 0.085, 0.024), smoothstep(0.25, 0.85, q.y + 0.5 * (mottle - 0.5)));
    c = mix(c, vec3<f32>(0.060, 0.012, 0.012), 0.75 * smoothstep(0.09, 0.0, m)); c = c * (0.72 + 0.50 * mottle) * (0.86 + 0.28 * fine);
    c = c * (1.0 - 0.72 * v1) * (1.0 - 0.38 * v2) * (1.0 - 0.22 * v3);
    // (Its free edge: a cord, dark, a little torn.)
    c = mix(c, vec3<f32>(0.022, 0.010, 0.010), smoothstep(0.975, 0.99, q.y));
    let lies = smoothstep(0.25, 0.85, params.ash * (0.5 + 0.9 * n3(vec3<f32>(p.xz * 6.0, 11.0)))) ; c = mix(c, vec3<f32>(0.19, 0.18, 0.17) * (0.8 + 0.4 * fine), 0.85 * lies);
    // (What comes through: less by the ribs and the arm, where it is thick, and through its vessels; most in the middle of a field, toward the edge.)
    let thin = (0.30 + 0.70 * smoothstep(0.02, 0.34, m)) * (0.55 + 0.45 * smoothstep(0.10, 0.75, q.y)) * (0.70 + 0.60 * mottle);
    o.base_color = c * vec3<f32>(1.0, 0.74, 0.70); o.roughness = 0.56 + 0.14 * fine; o.specular = 0.10; o.leaf = 1.0; /* (Never none at all: a leaf that says 0 is given a green leaf's share by the engine, and where ash lay thick on it it shone yellow.) */ o.subsurface = 0.004 + 0.46 * thin * mix(1.0, 0.12, smoothstep(0.24, 0.42, v.v0.w)) /* (shut, it lies in many folds, and little comes through them all; and where it is rooted it is thick) */ * mix(0.06, 1.0, smoothstep(0.03, 0.15, q.y)) * (1.0 - 0.85 * v1) * (1.0 - 0.45 * v2) * (1.0 - lies);
    let rough = (vec3<f32>(n3(p * 85.0), n3(p * 85.0 + vec3<f32>(31.0)), n3(p * 85.0 + vec3<f32>(67.0))) - vec3<f32>(0.5)) * 0.10 * near;
    // (Not where the sun only grazes it: a shadow is looked for a little off the side the sun is on, and grain that turns that side about from place to place breaks the shadow into flakes.)
    let faces = abs(dot(normalize(s.normal), ${WGSL(SUN)})); o.normal = normalize(s.normal + rough * smoothstep(0.06, 0.30, faces));
    // (Over the cloud: it is bright where the sun stands behind it, dull where it goes along it; dark by its bones and where it comes off her side; and her own trunk shades it, softly, wherever that is between it and the sun.)
    var shade = 0.0; for (var i = 0; i < 6; i = i + 1) { let d = mix(params.fore.xyz, params.hind.xyz, i as f32 * 0.2) - v.world_pos; let on = dot(d, ${WGSL(SUN)}); shade = max(shade, smoothstep(0.62, 0.16, length(d - on * ${WGSL(SUN)})) * smoothstep(0.0, 0.3, on)); }
    let gives = (0.10 + 1.05 * smoothstep(0.05, 0.85, faces)) * (0.35 + 0.65 * smoothstep(0.02, 0.42, m)) * (0.30 + 0.70 * smoothstep(0.35, 1.70, abs(p.x))) * (1.0 - 0.80 * shade);
    o.subsurface = max(0.004, o.subsurface * mix(1.0, gives, params.air)); o.base_color = o.base_color * mix(1.0, 1.0 - 0.55 * shade, params.air);
    o.emissive = aloft(o.normal, 1.0, c, 0.12) * 0.34 * (1.0 - 0.4 * shade); o.specular = o.specular * (1.0 - 0.8 * params.air);
    return o;
}`;
const HORN = `${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, 0.0, 0.0); o.v1 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let u = v.v0.x; let kind = v.v0.y; let p = v.v1.xyz; let g = n3(vec3<f32>(p.x * 260.0, p.y * 260.0, p.z * 40.0)); let k = n3(p * 60.0);
    // Horn: dark at its root, umber, its end worn to bone; a claw black; a tooth ivory, stained at its gum.
    var c = mix(vec3<f32>(0.030, 0.022, 0.020), vec3<f32>(0.105, 0.066, 0.042), smoothstep(0.05, 0.60, u + 0.25 * (k - 0.5))); c = mix(c, vec3<f32>(0.300, 0.220, 0.150), smoothstep(0.62, 1.0, u + 0.2 * (k - 0.5)));
    var rough = 0.50 - 0.18 * u;
    if (kind > 0.5) { c = mix(vec3<f32>(0.040, 0.030, 0.028), vec3<f32>(0.014, 0.012, 0.013), smoothstep(0.1, 0.6, u)); rough = 0.28; }
    if (kind > 1.5) { c = mix(vec3<f32>(0.220, 0.120, 0.060), vec3<f32>(0.560, 0.470, 0.340), smoothstep(0.05, 0.55, u)); rough = 0.22; }
    let lies = params.ash * smoothstep(0.1, 0.8, s.normal.y) * step(kind, 1.5) * smoothstep(0.2, 0.6, k + 0.3); c = mix(c * (0.72 + 0.56 * g), vec3<f32>(0.20, 0.19, 0.18), 0.85 * lies);
    o.base_color = c; o.roughness = mix(rough + 0.15 * (g - 0.5), 0.95, lies); o.specular = 0.9; o.subsurface = select(kind > 1.5, 0.45, 0.10);
    o.normal = normalize(s.normal + (vec3<f32>(g, k, g) - vec3<f32>(0.5)) * 0.16); o.emissive = aloft(o.normal, max(dot(normalize(s.normal), -normalize(v.world_pos)), 0.0), c, 0.8);
    return o;
}`;
const WET = `${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; o.v1 = vec4<f32>(v.uv, 0.0, 0.0); o.v2 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let uv = v.v1.xy * select(v.v1.x > 1.5, 1.0, 0.74); let p = v.v2.xyz; let k = n3(p * 90.0);
    o.base_color = v.v0.xyz * (0.7 + 0.6 * k); o.roughness = 0.30; o.specular = 0.8; o.subsurface = 0.5;
    // (What stands out of each, worked out for all of it first: what is asked of its neighbours has to be asked in every pixel.)
    let inner = step(5.0, uv.x); let what = uv.y; let lid_ = step(1.5, uv.x) * (1.0 - inner); let q = vec2<f32>((uv.x - 2.0) * 2.5, uv.y); let rim = step(2.9, uv.x) * lid_; let out_ = clamp(uv.x - 3.0, 0.0, 1.0);
    // Her palate has ridges across it, bowed forward; her gullet, cheeks and tongue are fine-grained and wet.
    let far = v.v0.w; let ridge = 0.5 + 0.5 * sin(p.z * 170.0 + 1900.0 * p.x * p.x + 9.0 * n3(vec3<f32>(abs(p.x) * 24.0, 0.0, p.z * 26.0))); let palate = step(what, 0.5); let flesh = palate * (0.0004 + 0.0018 * n3(p * 31.0)) * ridge * ridge + 0.0010 * grit(p * 120.0) + step(1.5, what) * step(what, 2.5) * 0.0011 * grit(p * 420.0);
    // A lid: small scales, and folds that lie one under the other from where it is drawn up; both end before its wet edge.
    let b = pebble(p * 235.0 + 0.35 * vec3<f32>(n3(p * 160.0), n3(p * 160.0 + vec3<f32>(7.0)), 0.0)); let dome = smoothstep(0.80, 0.40, b.w); let deep = length(q + vec2<f32>(0.0, 1.10)); let t = (deep + 0.05 * n3(p * 210.0)) / 0.24; let fold = pow(abs(sin(3.1416 * t)), 0.55); let folds_ = (1.0 - rim) * smoothstep(1.72, 1.45, deep); /* (wet only where the two lids meet, not where the upper comes out from under her brow: a dark line all round made a ball in a ring of it) */ let above = rim * smoothstep(0.0, -0.10, uv.y) * smoothstep(-1.0, -0.90, uv.y);
    let edge = max(smoothstep(0.088, 0.050, out_) * rim * (1.0 - above), (1.0 - rim) * smoothstep(0.915, 0.945, length(q)) * smoothstep(-0.30, 0.05, q.y)); /* (q.y grows toward the lid's free edge) */
    let skin = (0.00062 * dome + 0.0003 * grit(p * 420.0) + 0.0019 * fold * folds_) * (1.0 - edge); let stands = raised(s.normal, v.world_pos, inner * flesh + lid_ * skin);
    if (uv.x > 5.0) {
        o.base_color = v.v0.xyz * (0.55 + 0.70 * grit(p * 42.0)) * mix(1.0, 0.88 + 0.12 * ridge, palate); o.roughness = 0.24 + 0.2 * k; o.normal = stands;
        // (Lit from down her throat when she is hot: her gullet is what burns, and all before it is flesh that its light falls on.)
        let fire = params.glow * smoothstep(0.55, 1.0, params.wave) * (0.75 + 0.5 * n3(p * 9.0 - vec3<f32>(0.0, 0.0, 6.0 * params.time)));
        o.emissive = (coal(1.7 * fire * exp(-far * far / 0.0230)) + o.base_color * vec3<f32>(1.0, 0.50, 0.15) * fire * 0.22 / (0.016 + far * far)) * params.white; return o;
    }
    if (uv.x > 1.5) {
        // (Of the colour of her face's scales, and the ash on it as on them.)
        o.base_color = mix(vec3<f32>(0.062, 0.044, 0.040), vec3<f32>(0.115, 0.066, 0.046), grit(p * 48.0)) * (0.55 + 0.75 * grit(p * 260.0)) * (0.50 + 0.52 * dome) * mix(1.0, 0.25 + 0.75 * fold, folds_); o.roughness = 0.55; o.specular = 0.7; o.subsurface = 0.1; o.normal = stands;
        let lies = params.ash * smoothstep(0.15, 0.60, grit(p * 60.0)) * 0.80 * (1.0 - edge); o.base_color = mix(o.base_color, vec3<f32>(0.138, 0.127, 0.121) * (0.55 + 0.47 * dome) * (0.75 + 0.5 * grit(p * 500.0)) * mix(1.0, 0.45 + 0.55 * fold, folds_), lies); o.roughness = mix(o.roughness, 0.92, lies); o.specular = o.specular * (1.0 - 0.8 * lies);
        // (Dark where it goes under them.)
        o.base_color = o.base_color * (1.0 - 0.72 * rim * smoothstep(0.62, 0.97, out_));
        // (Where it meets the ball it is wet, and bare of scales.)
        o.base_color = mix(o.base_color, vec3<f32>(0.020, 0.0085, 0.0075), edge); o.roughness = mix(o.roughness, 0.10, edge); o.specular = mix(o.specular, 1.0, edge); return o;
    }
    // An eye: molten gold, streaked; a slit; and it gives back the sky.
    let r = length(uv); let a = atan2(uv.y, uv.x); let streak = 0.55 * n3(vec3<f32>(a * 9.0, r * 5.0, 1.0)) + 0.45 * n3(vec3<f32>(a * 30.0, r * 12.0, 4.0));
    var iris = mix(vec3<f32>(0.340, 0.070, 0.006), vec3<f32>(0.980, 0.520, 0.060), streak); iris = mix(vec3<f32>(1.0, 0.78, 0.22), iris, smoothstep(0.08, 0.42, r)); iris = mix(iris, vec3<f32>(0.060, 0.012, 0.004), smoothstep(0.50, 0.72, r));
    // (It lies in a bowl behind a clear front: dark under the lid, light gathered in its lower half, a dark ring where the front ends, folds standing round the slit.)
    let slit = length(vec2<f32>(uv.x / 0.085, uv.y / 0.52)); let folds = 0.55 + 0.9 * n3(vec3<f32>(a * 15.0, r * 3.0, 8.0)); let bowl = mix(1.35, 0.16, smoothstep(-0.42, 0.42, uv.y)) * (1.0 - 0.8 * smoothstep(0.42, 0.66, r));
    // (Her upper lid shades it, the more the nearer it hangs; and along both lids the wet stands up against the ball, dark under, a bright thread on it. How far a place is from each lid's edge, in turns about the ball's middle.)
    let ball = vec3<f32>(v.v1.xy, sqrt(max(0.0, 1.0 - dot(v.v1.xy, v.v1.xy)))); let up_ = ${LID.toFixed(3)} * (1.0 - params.lid); let under = acos(clamp(dot(ball, vec3<f32>(0.0, sin(up_), cos(up_))), -1.0, 1.0)) - ${(0.40 * Math.PI).toFixed(4)}; let low = 0.838 + 0.370 * pow(abs(cos(atan2(ball.y, -sign(p.x) * ball.x) + ${HANGS})), 2.2) - acos(ball.z); let lids_ = min(under, low);
    let shaded = mix(0.10, 1.0, smoothstep(0.0, 0.46, under)) * mix(0.35, 1.0, smoothstep(0.0, 0.13, low)); let tear = smoothstep(0.012, 0.030, lids_) * smoothstep(0.062, 0.036, lids_);
    let c = mix(vec3<f32>(0.002), iris * folds, smoothstep(0.80, 1.10, slit)) * bowl * shaded;
    o.base_color = c * 0.66; o.roughness = 0.035; o.specular = 1.0; o.subsurface = 0.3; o.emissive = c * params.white * (0.010 + 0.24 * params.glow);
    // What it gives back: the light sky over a dark edge of land, bent small in it, and the sun.
    let e = -normalize(v.world_pos); let n = normalize(v.normal); let ne = max(dot(n, e), 0.0); let back = n * (2.0 * dot(n, e)) - e; let mirror = 0.10 + 0.6 * pow(1.0 - ne, 4.0); let across = normalize(vec3<f32>(e.z, 0.0, -e.x)); let gleam = vec2<f32>(dot(back, across) - 0.34, back.y - e.y + 0.14);
    let sky = mix(vec3<f32>(0.030, 0.022, 0.024), mix(vec3<f32>(1.10, 0.66, 0.42), vec3<f32>(0.20, 0.30, 0.55), smoothstep(0.05, 0.60, back.y)), smoothstep(-0.03, 0.05, back.y + 0.05 * (n3(back * 9.0) - 0.5)));
    o.emissive = o.emissive + (sky * mirror * mix(0.25, 1.0, smoothstep(0.0, 0.30, under)) + vec3<f32>(1.0, 0.80, 0.62) * tear * (0.006 + 0.05 * smoothstep(0.42, 0.72, n3(vec3<f32>(a * 5.0, 2.0, 3.0)))) + vec3<f32>(1.0, 0.80, 0.58) * (1.5 * pow(smoothstep(0.17, 0.0, length(gleam * vec2<f32>(1.0, 0.75) + 0.02 * vec2<f32>(n3(back * 23.0), n3(back * 23.0 + vec3<f32>(5.0))))), 2.0) + 0.10 * smoothstep(0.55, 0.0, length(gleam)))) * params.white; /* (the low sun through the haze: no hard spot, but one that runs out into the wet) */
    return o;
}`;

/** The skin parted along her lips; the inside of her mouth (mouth.js); her teeth along both. */
function parted({ P, N, I, W, B }) {
    const n = P.length / 3, low = new Uint8Array(n), at = (v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]; for (let v = 0; v < n; v++) low[v] = below(at(v));
    const J = []; for (let t = 0; t < I.length; t += 3) { const k = low[I[t]] + low[I[t + 1]] + low[I[t + 2]]; if (k === 0 || k === 3 || [0, 1, 2].some((e) => !atLip(at(I[t + e])))) J.push(I[t], I[t + 1], I[t + 2]); }
    // (Between her scales the skin is of their colour, darker; along her fingers it is all there is.)
    const C = new Float32Array(4 * n), U = new Float32Array(2 * n); for (let v = 0; v < n; v++) { const finger = /^(f[LR]|hand)/.test(NAMES[B[4 * v]]), [c, heat, up] = tones(at(v), finger || /^(arm|upper)/.test(NAMES[B[4 * v]]) ? 'wing' : /^([FH][LR]|toe)/.test(NAMES[B[4 * v]]) ? 'leg' : 'body', 0.5); /* (under her plates it is as pale as they are, a little darker: where they part it is a fold of her, not a gap) */ const pale = !finger && plated(at(v)) ? tones(at(v), 'scute', 0.6)[0] : null; C.set([...(finger ? [0.050, 0.024, 0.022] : pale ? V.mul(pale, 0.55) : V.mul(c, 0.16)), 1], 4 * v); U[2 * v] = heat; U[2 * v + 1] = up; }
    const END = LIPS.at(-1)[0] - 0.012, wide = (z) => { let x = 0, many = 0; for (let v = 0; v < n; v++) if (P[3 * v] > 0 && N[3 * v] > 0.15 && Math.abs(P[3 * v + 2] - z) < 0.012 && Math.abs(P[3 * v + 1] - lipAt(z)) < 0.014) { x += P[3 * v]; many++; } return many ? x / many : 0; }, Z = Array.from({ length: 31 }, (_, i) => { const z = CORNER + 0.004 + (END - CORNER) * (1 - (1 - i / 30) ** 1.5); return [z, Math.max(0.010, wide(z) - 0.007)]; });
    // Teeth: a row in each lip, those behind her nose and at her jaw's end long, set just inside the scales; the lower ones between the upper.
    const T = { P: [], N: [], U: [], W: [], B: [], I: [] }, S = 8, cone = (root, way, long, r, bone) => { const from = T.P.length / 3, side = V.unit(V.cross(way, [0, 0, 1])), fore = V.cross(side, way), Q = 7; for (let i = 0; i <= Q; i++) for (let j = 0; j <= S; j++) { const u = i / Q, a = 2 * Math.PI * j / S, w = r * (1 - u) ** 0.75, d = V.add(V.mul(side, Math.cos(a)), V.mul(fore, Math.sin(a))), c = V.add(root, V.add(V.mul(way, long * u), [0, 0, -0.35 * long * u * u])); T.P.push(...V.add(c, V.mul(d, Math.max(w, 0.0003)))); T.N.push(...V.unit(V.add(d, V.mul(way, 0.35)))); T.U.push(u, 2); T.W.push(1, 0, 0, 0); T.B.push(bone, 0, 0, 0); if (i < Q && j < S) { const g = from + i * (S + 1) + j, h = g + S + 1; T.I.push(g, g + 1, h, g + 1, h + 1, h); } } };
    const at2 = (z) => { let i = 0; while (i < Z.length - 2 && z > Z[i + 1][0]) i++; const u = (z - Z[i][0]) / (Z[i + 1][0] - Z[i][0]); return Z[i][1] + (Z[i + 1][1] - Z[i][1]) * Math.min(1, u); };
    for (const s of [1, -1]) for (const up of [1, -1]) for (let z = CORNER + 0.13 + (up > 0 ? 0 : 0.014), k = 0; z < END - 0.012; k++) { const f = (z - CORNER) / (END - CORNER), long = (0.020 + 0.014 * Math.abs(Math.sin(2.4 * k + 1)) + 0.019 * Math.exp(-(((f - 0.86) / 0.07) ** 2)) + 0.016 * Math.exp(-(((f - 0.55) / 0.08) ** 2))) * (up > 0 ? 1 : 0.85), x = at2(z) - 0.007; cone([s * x, lipAt(z) + 0.010 * up, z], V.unit([0.10 * s, -up, 0.05]), long + 0.010, 0.0052 + 0.09 * long, up > 0 ? OF.head : OF.jaw); z += 0.021 + 0.25 * long; }
    return { skin: { P, N, C, U, I: new Uint32Array(J), W, B }, mouth: mouthOf(Z, lipAt, CORNER, END), teeth: T };
}
const typed = (E) => ({ P: new Float32Array(E.P), N: new Float32Array(E.N), U: new Float32Array(E.U), W: new Float32Array(E.W), B: new Uint32Array(E.B), I: new Uint32Array(E.I) });
export const FROM = ['creatures/scoria/body.js', 'creatures/scoria/hide.js', 'creatures/scoria/eyelid.js', 'bodies/hide.js', 'bodies/vec.js'];

/** Her skin and her scales, kept: made anew they take a minute and more. */
export const covering = ({ cell = 0.0120, close = 0.8, round = 22 } = {}) => kept('scoria_hide', FROM, () => { const t = Date.now(), plain = skinOf(cell), s = Date.now(), h = scales(plain, { close, round }); console.log(`SCORIA her skin was made in ${s - t} ms, her scales in ${Date.now() - s} ms`); return { plain, hide: { count: h.count, P: h.P, N: h.N, U: h.U, I: h.I, W: h.W, B: h.B, pieces: h.pieces.map(({ p, n, r, kind }) => ({ p, n, r, kind })) } }; }, JSON.stringify([cell, close, round]));

export function scoria(scene, how) {
    const { plain, hide } = covering(how);
    const { skin, mouth, teeth } = parted(plain), held = heldBy(NAMES.length), nodes = {}, dyes = bro.kernel.createBuffer(painted(hide));
    const put = (name, m, module, more = {}) => { const node = nodes[name] = scene.createSkinnedMesh({ name: `scoria ${name}`, mesh: new Mesh({ positions: m.P, normals: m.N, uvs: m.U, indices: m.I, ...(m.C ? { colors: m.C } : {}), ...(m.A ? { tangents: m.A } : {}) }), skin: held(m.W, m.B), metallic: 0, roughness: 0.6, color: [1, 1, 1], vertexColorTint: true, subsurface: 0.1, twoSided: true, ...more }); node.setShader({ module, file: `scoria_${name}.bk`, uniforms: NOW }); return node; };
    put('skin', skin, SKIN); put('scales', hide, SCALE).setShaderBuffer('tones', dyes);
    const web = webs(), ribs = bro.kernel.createBuffer(web.fold(ONE)); { const n = nodes.web = scene.createMesh({ name: 'scoria web', positions: web.P, normals: web.N, uvs: web.U, colors: web.C, indices: web.I, metallic: 0, roughness: 0.6, color: [1, 1, 1], vertexColorTint: true, subsurface: 0.1, twoSided: true }); n.setShader({ module: WEB, file: 'scoria_web.bk', uniforms: NOW }); n.setShaderBuffer('ribs', ribs); n.cullMargin = 300; }
    put('horn', joined(typed(horn()), typed(teeth)), HORN);
    const E = [1, -1].map((s) => ({ at: [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: EYE.r, much: 0.60, bone: OF.head })), wet = joined(joined(joined(typed(mouth), eyeballs(E, 60)), sockets(plain, OF.head)), lids(E.map((e, i) => ({ ...e, reach: 0.40, bone: OF[i ? 'lidR' : 'lidL'] })), 48));
    put('wet', { ...wet, C: new Float32Array(wet.P.length / 3 * 4).map((_, i) => mouth.C[i] ?? 1) }, WET, { flesh: true, subsurface: 0.4 });
    const axes = E.map((e) => lidAxis(e.way)), M = new Float32Array(16 * NAMES.length), all = Object.values(nodes); let shown = 0;
    return {
        nodes, count: hide.count, bones: NAMES.length, plain, pieces: hide.pieces,
        /** k: how far her lids are shut (its part under 1); 1 and over: hot. */
        show(k) { shown = k % 1; this.pose(ONE); this.tell('white', 30000); this.tell('glow', k >= 1 ? 1 : 0); this.tell('wave', 1); },
        // (high: over the clouds there is nothing under her wings for them to shade but herself, and skin that the sun goes along shades itself in grains.)
        pose(m, { blink = shown, loads = [0, 0], high = false } = {}) {
            nodes.web.castsShadow = !high; nodes.wet.setShaderUniform('lid', 0.80 * blink + 0.20);
            M.set(m); for (const [i, k] of ['lidL', 'lidR'].entries()) { const o = 16 * OF[k], h = 16 * OF.head, H = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => m[h + 4 * c + r])), q = times(H, about(axes[i], LID * (0.80 * blink + 0.20))), c = E[i].at, p = [0, 1, 2].map((r) => m[h + 12 + r] + H[3 * r] * c[0] + H[3 * r + 1] * c[1] + H[3 * r + 2] * c[2] - (q[3 * r] * c[0] + q[3 * r + 1] * c[1] + q[3 * r + 2] * c[2])); for (let r = 0; r < 3; r++) { for (let e = 0; e < 3; e++) M[o + 4 * e + r] = q[3 * r + e]; M[o + 12 + r] = p[r]; } }
            for (const n of all) if (n !== nodes.web) n.setSkinningMatrices(M); ribs.write(web.fold(M, loads));
        },
        // (From the shot over the cloud on, that begins 2.20 s after she leaps (show.js), none falls on her wings either: the sun goes along them there, and what shades them comes and goes in hard-edged stains as they beat.)
        tell(name, value) { if (name === 'time') nodes.web.receivesShadow = value < LEAP + 2.20; for (const n of all) n.setShaderUniform(name, value); },
        destroy() { for (const n of all) n.destroy(); dyes.destroy?.(); ribs.destroy?.(); },
    };
}
void AT; void LARGE; void NECK;
