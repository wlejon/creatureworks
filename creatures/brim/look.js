// Brim drawn: its clear skin and what is seen in it, its fingers with a thread in each, its collar, its eyes; and the light of the place it is in, which all of its place shares (place.js).
//   brim(scene, { act, who }) -> { nodes, count, bones, pose(M), collar(f), tell(name, value), show(k), destroy() }      who: 'great' or 'small'; without an act it is shown with no collar
//     told: time (s), front (how far down it the light has gone: its z as made), glow (how bright that is), bead (x, y, z of the drop it has to do with, and how bright), day (how much comes down the shaft)
import { carry, few } from '../../bodies/feathers.js';
import { kept } from '../../bodies/kept.js';
import { AT, FINGERS, HEAD, LINKS, NAMES, RAYS, SPAN, STEP, TAIL, along, balls, covers, skinOf } from './body.js';
import { LAND } from './ground.js';

const f = (v) => v.toFixed(5);
/** Which way the daylight goes that falls through the hole in the roof: down, a little toward whoever looks, and a little against the way they come. */
export const DOWN = (() => { const d = [-0.17, -0.93, 0.33], l = Math.hypot(...d); return d.map((v) => v / l); })();
export const CAVE = `
module cave;
pub fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
pub fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
pub fn fbm(p: vec3<f32>) -> f32 { let q = vec3<f32>(0.8 * p.x + 0.6 * p.z, p.y, 0.8 * p.z - 0.6 * p.x); return 0.52 * n3(p) + 0.28 * n3(q * 2.03 + vec3<f32>(7.1)) + 0.14 * n3(p * 4.1 + vec3<f32>(3.7)) + 0.06 * n3(q * 8.3); }
pub fn rise(p: vec3<f32>) -> vec3<f32> { let e = 0.12; let a = n3(p); return vec3<f32>(n3(p + vec3<f32>(e, 0.0, 0.0)) - a, n3(p + vec3<f32>(0.0, e, 0.0)) - a, n3(p + vec3<f32>(0.0, 0.0, e)) - a) / e; }
pub const DOWN: vec3<f32> = vec3<f32>(${DOWN.map(f).join(', ')});
pub const DAY: vec3<f32> = vec3<f32>(0.80, 0.93, 1.0);
pub const GOLD: vec3<f32> = vec3<f32>(1.0, 0.56, 0.17);
/** How much of the shaft is at a place of the world: a round of daylight with a soft uneven edge. */
pub fn shaft(at: vec3<f32>) -> f32 { let q = at - vec3<f32>(-0.045, 0.08, 0.0); let a = q - DOWN * dot(q, DOWN); let r = length(a) * (1.0 + 0.16 * sin(3.0 * atan2(a.z, a.x) + 1.0) + 0.07 * sin(7.0 * atan2(a.z, a.x))); return smoothstep(0.235, 0.120, r) + 0.015 * exp(-r * 2.2); }
/** What is seen that way from there: dark stone, the hole in the roof far up the shaft, the round of light on the boss giving some of it back. */
pub fn around(d: vec3<f32>, day: f32) -> vec3<f32> {
    let up = clamp(0.5 + 0.5 * d.y, 0.0, 1.0); let dark = mix(vec3<f32>(0.020, 0.015, 0.011), vec3<f32>(0.016, 0.022, 0.030), up); let hole = dot(d, -DOWN); let haze = pow(max(hole, 0.0), 6.0);
    let near = smoothstep(0.86, 1.0, hole); return dark * 0.6 + DAY * day * (0.050 * haze + 0.30 * pow(max(hole, 0.0), 40.0) + 1.9 * near * near) + vec3<f32>(0.105, 0.086, 0.062) * day * pow(1.0 - up, 2.0);
}
/** What falls on a side turned that way out of all of it but the shaft. */
pub fn falls(n: vec3<f32>, day: f32) -> vec3<f32> { let up = 0.5 + 0.5 * n.y; let to = 0.5 - 0.5 * dot(n, DOWN); return mix(vec3<f32>(0.085, 0.062, 0.043) * (0.25 + 0.75 * day), vec3<f32>(0.040, 0.056, 0.074) * (0.25 + 0.75 * day), up) + DAY * day * 0.050 * to * to; }
`;
export const PARAMS = `
struct Params { bead: vec4<f32>, one: vec4<f32>, two: vec4<f32>, time: f32, white: f32, day: f32, glow: f32, front: f32, size: f32, frame: f32, frames: f32, open: f32, plain: f32, sort: f32, much: f32 }
@binding(4, 0) var params: uniform<Params>;`;
export const HEADER = `
module hook;
import mesh;
import scene;
import cave;
${PARAMS}
fn seen(v: mesh::Vertex) -> vec3<f32> { return v.world_pos + scene::camera.eye_world.xyz; }
/** What the drop throws on a place, as warm light. */
fn beaded(at: vec3<f32>, n: vec3<f32>, wide: f32) -> vec3<f32> { if (params.bead.w <= 0.0) { return vec3<f32>(0.0); } let q = params.bead.xyz - at; let l = length(q) + 0.0005; return cave::GOLD * params.bead.w * (0.35 + 0.65 * max(dot(n, q / l), 0.0)) / (1.0 + (l / wide) * (l / wide)); }
/** What the two of them throw on a place, when there is light in them (one, two: where it stands, how bright). */
fn lamp(l: vec4<f32>, at: vec3<f32>, n: vec3<f32>) -> f32 { if (l.w <= 0.0) { return 0.0; } let q = l.xyz - at; let d2 = dot(q, q); return l.w * (0.22 + 0.78 * max(dot(n, q / sqrt(d2 + 0.000001)), 0.0)) / (1.0 + d2 / 0.0075); }
fn lamps(at: vec3<f32>, n: vec3<f32>) -> vec3<f32> { return vec3<f32>(1.0, 0.50, 0.15) * (lamp(params.one, at, n) + lamp(params.two, at, n)); }
/** (The sun itself is only for the mist: what falls on things comes from the hole in the roof, a lamp there with a shadow of its own, place.js.) */
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.sun_visibility = 0.0; return o; }
`;
const START = { bead: [0, 9, 0, 0], one: [0, 9, 0, 0], two: [0, 9, 0, 0], time: 0, white: 1, day: 1, glow: 0, front: 0.115, size: 1, frame: 0, frames: 1, open: 0, plain: 0, sort: 0, much: 0 };
export const uniforms = (more = {}) => ({ ...START, ...more }), MODULES = { cave: CAVE };

// ── Its colours ──────────────────────────────────────────────────────────────
// Its skin is water with a little milk in it. What is under it is not drawn as things: each pixel looks in along its own ray, as the body was made (straight along z), at the thread of light down its middle, the clouds and the grains there.
const SKIN = `${HEADER}
${LAND}
@binding(4, 14) var bones: read_buffer<vec4<f32>>;
@binding(4, 15) var fingers: read_buffer<vec4<f32>>;
struct Held { x: vec3<f32>, y: vec3<f32>, z: vec3<f32> }
fn bone(i: i32) -> Held { let k = 4 * i; return Held(bones[k].xyz, bones[k + 1].xyz, bones[k + 2].xyz); }
fn trunk(z: f32) -> Held { let c = clamp((z - (${f(along(0))})) / ${f(STEP)}, 0.0, ${f(HEAD)}); let k = floor(c); let u = c - k; let a = bone(k as i32); let b = bone(min(k as i32 + 1, ${HEAD})); return Held(mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u)); }
/** How its hem goes: waves that run forward along it, small near its body, great at its edge. */
fn wave(z: f32, out: f32, side: f32) -> f32 { let t = params.time; return (0.55 + 0.45 * sin(z * 205.0 - t * 5.2 + side * 1.3)) * 0.0058 * out * out + (0.5 + 0.5 * sin(z * 610.0 - t * 7.9 + 2.0 * side)) * 0.0016 * out * out * out; }
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let kind = v.color.y; var bent = 0.0; var h: Held; let along = v.color.x; var n = v.normal; var p = v.pos;
    if (kind < 0.5) { h = trunk(v.rest.z); let up = normalize(h.y); let out = along * smoothstep(-0.130, -0.105, v.rest.z) * smoothstep(0.066, 0.03, v.rest.z); let side = sign(v.rest.x); let size = params.size;
        // (Off the stone its hem is drawn in to its side, in a frill.)
        p = p - h.x * (side * along * mix(0.0115 * smoothstep(0.066, 0.03, v.rest.z), clamp((0.070 - v.rest.z) * 0.42, 0.0, 0.0165), smoothstep(0.7, 0.2, up.y)) * smoothstep(-0.130, -0.105, v.rest.z) * smoothstep(0.98, 0.76, up.y));
        // (On the stone it lies along it: its hem is laid down on it, and what of it waves is lifted off it.)
        let floor0 = land(p.xz); let near = smoothstep(0.012 * size, 0.004 * size, abs(p.y - floor0 - 0.001 * size)) * smoothstep(0.55, 0.85, up.y); let w = wave(v.rest.z, out, side) * size; let lift = w - (1.0 - near) * 0.0030 * out * out * size;
        p = p + up * lift; let e = 0.0015; let dz = (wave(v.rest.z + e, out, side) - wave(v.rest.z - e, out, side)) / (2.0 * e); let dx = 2.0 * wave(v.rest.z, out, side) / max(out, 0.05) / 0.020 * side; n = normalize(n - (normalize(h.z) * dz + normalize(h.x) * dx) * dot(n, up) * step(0.01, out));
        if (near > 0.0) { p.y = mix(p.y, max(p.y, floor0 + 0.0004 * size), near); }
        // (Where it leaves the stone it does not end on a corner: its sole holds on, and is drawn down to it in a foot that runs out thin, forward and to both sides.)
        let high = (p.y - floor0) / size; let holds = smoothstep(0.026, 0.0, high) * smoothstep(0.94, 0.70, up.y) * smoothstep(-0.35, 0.05, up.y) * max(smoothstep(0.40, 0.66, v.uv.y), 0.8 * out); let front0 = normalize(vec3<f32>(-up.x, 0.0, -up.z) + vec3<f32>(0.00001)); p = p - vec3<f32>(0.0, high * size * holds * 0.95, 0.0) + (vec3<f32>(-up.x, 0.0, -up.z) * 0.018 + normalize(h.x) * side * 0.009* smoothstep(0.002, 0.012, abs(v.rest.x))) * size * holds * smoothstep(0.0, 0.010, high); n = normalize(n + vec3<f32>(0.0, 1.1 * holds * smoothstep(0.001, 0.006, high), 0.0) + front0 * 0.3 * holds);
        // (And what it bends is folded on the inner side of the bend, and drawn smooth on the outer. bent: how much shorter it is there.)
        let h1 = trunk(v.rest.z + 0.012); let h0 = trunk(v.rest.z - 0.012); let turned = normalize(h1.z) - normalize(h0.z); bent = dot(normalize(v.normal), turned) * smoothstep(-0.12, -0.10, v.rest.z) * smoothstep(0.090, 0.075, v.rest.z) * (1.0 - v.color.w); let much = smoothstep(0.10, 0.60, bent); let fold = 0.5 + 0.5 * sin(v.rest.z * 980.0 + 2.4 * cave::n3(v.rest * 130.0) + 1.2 * sin(v.uv.y * 9.0)); p = p + v.normal * ((fold - 0.6) * 0.0016 * much * size); n = normalize(n - normalize(h.z) * cos(v.rest.z * 980.0 + 2.4 * cave::n3(v.rest * 130.0) + 1.2 * sin(v.uv.y * 9.0)) * 0.55 * much); bent = bent * (0.4 + 0.6 * (1.0 - fold)); }
    else if (kind < 2.5) { h = bone(${HEAD}); }
    else { let i = floor(v.color.z * 64.0) as i32; let q = fingers[2 * i]; h = bone(q.w as i32 + min(floor(along * 4.0) as i32, 3)); }
    o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = n; o.v0 = vec4<f32>(v.rest, kind); o.v1 = v.color; o.v2 = vec4<f32>(v.uv, land(p.xz), bent); o.v3 = vec4<f32>(normalize(h.x), 0.0); o.v4 = vec4<f32>(normalize(h.y), 0.0); o.v5 = vec4<f32>(normalize(h.z), 0.0); return o;
}
/** How much light there is in it at z of its length: what has gone down it, and stays; brightest where it is going now. */
fn full(z: f32) -> f32 { let f = params.front; return smoothstep(f - 0.010, f + 0.016, z) * smoothstep(0.112, 0.070, z) * (0.42 + 0.10 * sin(params.time * 2.1 + z * 60.0)) * params.glow + 1.7 * exp(-pow((z - f - 0.004) / 0.013, 2.0)) * step(-0.129, f) * smoothstep(0.116, 0.088, f) * mix(0.36, 1.0, step(0.9, params.size)); }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let p = v.v0.xyz; let kind = v.v0.w; let e = -normalize(v.world_pos); let X = normalize(v.v3.xyz); let Y = normalize(v.v4.xyz); let Z = normalize(v.v5.xyz); let at = seen(v); let lit = min(cave::shaft(at), 1.0) * params.day; let to = -cave::DOWN;
    let d = vec3<f32>(dot(e, X), dot(e, Y), dot(e, Z)); let px = v.cam_dist * 0.0010 / max(abs(scene::camera.proj[1][1]), 0.5) / params.size; let fine = 1.0 - smoothstep(0.00012, 0.00045, px); let mid = 1.0 - smoothstep(0.0005, 0.0016, px);
    var n = normalize(s.normal); var c = vec3<f32>(0.0); var glow = vec3<f32>(0.0); var through = vec3<f32>(0.0); var thin = 0.0; var rough = 0.17; var g = vec3<f32>(0.0);
    if (kind > 2.5) {
        // A finger. Clear to its thread; a thread of plum that forks, and a cap of coral over a white ring.
        let i = floor(v.v1.z * 64.0) as i32; let q = fingers[2 * i]; let w = fingers[2 * i + 1]; let own = cave::h31(vec3<f32>(i as f32, 3.0, 7.0)); let long = length(w.xyz); let D = w.xyz / long; let h = v.v1.x; let r = max(v.v2.x, 0.0002);
        let a = p - q.xyz; let a1 = a - D * dot(a, D); let e1 = d - D * dot(d, D); let far = clamp(dot(a1, e1) / max(dot(e1, e1), 0.02), 0.0, 2.2 * r); let c0 = a - d * far * 0.80; let hh = clamp(dot(c0, D) / long, 0.0, 1.0); let off = length(c0 - D * dot(c0, D)) / r;
        let knot = cave::n3(vec3<f32>(hh * 13.0, own * 40.0, atan2(c0.y, c0.x) * 0.8)); let thick = (0.26 + 0.30 * knot) * smoothstep(0.98, 0.80, hh); let core = smoothstep(thick + 0.16, thick - 0.10, off); let grains = smoothstep(0.70, 0.82, cave::n3(c0 * 2100.0 + vec3<f32>(own * 9.0))) * core;
        let f = params.front; let has = smoothstep(f - 0.004, f + 0.024, w.w) * params.glow; let climbs = smoothstep(hh - 0.10, hh + 0.12, 1.25 * smoothstep(f + 0.002, f + 0.030, w.w)); let beat = 0.86 + 0.14 * sin(params.time * (1.1 + 0.7 * own) + 20.0 * own);
        let cap = smoothstep(0.80, 0.90, h); let ring = smoothstep(0.70, 0.755, h) * smoothstep(0.815, 0.775, h);
        c = mix(vec3<f32>(0.035, 0.070, 0.095), vec3<f32>(0.150, 0.018, 0.075), 0.92 * core); c = mix(c, vec3<f32>(0.34, 0.20, 0.25), 0.5 * grains); c = mix(c, vec3<f32>(0.62, 0.66, 0.66), 0.72 * ring); c = mix(c, vec3<f32>(0.80, 0.20, 0.075), 0.80 * cap);
        let shine = has * climbs * beat; glow = vec3<f32>(1.0, 0.43, 0.095) * shine * (0.62 * core * (0.35 + 1.0 * knot) + 0.17 * exp(-off * off * 1.8)) + vec3<f32>(1.0, 0.66, 0.30) * shine * 0.55 * pow(core, 3.0) * knot * knot + vec3<f32>(1.0, 0.33, 0.12) * shine * 0.30 * cap; thin = 0.75; through = mix(vec3<f32>(0.55, 0.72, 0.80), vec3<f32>(0.42, 0.10, 0.24), 0.75 * core); through = mix(through, vec3<f32>(1.0, 0.30, 0.12), 0.7 * cap); rough = 0.12;
        g = (X * (cave::n3(p * 900.0) - 0.5) + Z * (cave::n3(p * 900.0 + vec3<f32>(5.0)) - 0.5)) * 0.10 * mid;
    } else {
        // Its trunk, its stalks, its feelers. (How thick it is under here: its hem is a film, its body two fingers.)
        let hem = select(kind < 0.5, v.v1.x, 0.0); let limb = step(0.5, kind); let mouth = select(kind < 0.5, v.v1.w, 0.0); let top = select(kind > 0.5, 0.8, 1.0 - v.v2.y); let head = smoothstep(0.070, 0.085, p.z); let body = 1.0 - smoothstep(0.0, 0.35, hem);
        let m1 = cave::fbm(p * 90.0 + vec3<f32>(3.0)); let m2 = cave::fbm(p * 260.0 + vec3<f32>(11.0)); let m3 = cave::n3(p * 900.0);
        // In it, along the ray: clouds of milk; grains that hang there, white and gold; the thread down its middle.
        var milk = 0.0; var grain = 0.0; let deep = mix(0.0085, 0.0011, max(smoothstep(0.0, 0.3, hem), 0.75 * limb)); for (var i = 1; i <= 4; i = i + 1) { let q = p - d * deep * (i as f32 - 0.4) * 0.25; let fade = exp(-0.42 * i as f32); milk = milk + fade * cave::n3(q * 230.0 + vec3<f32>(9.0)); let k = q * 780.0; let id = floor(k); let r = cave::h31(id); grain = grain + fade * step(0.915, r) * smoothstep(0.34, 0.10, length(fract(k) - vec3<f32>(0.5) - 0.25 * (vec3<f32>(cave::h31(id + vec3<f32>(5.0)), cave::h31(id + vec3<f32>(9.0)), r) - vec3<f32>(0.5)))); } milk = milk / 1.55;
        let mid0 = vec2<f32>(0.0, mix(0.0125, 0.0115, head)); let a = p.xy - mid0; let l2 = max(dot(d.xy, d.xy), 0.03); let far = clamp(dot(a, d.xy) / l2, 0.0, 0.03); let c0 = p - d * far * 0.85; let away = length(c0.xy - mid0); let there = full(c0.z) * (1.0 - limb); let soft = full(p.z) * (1.0 - limb);
        let vein = cave::n3(vec3<f32>(c0.x * 240.0, c0.y * 240.0, c0.z * 95.0)); let thread = exp(-pow(away / (0.0030 + 0.0028 * vein), 2.0)) * exp(-far * 46.0); let halo = exp(-pow(away / 0.0100, 2.0)) * exp(-far * 34.0);
        // On it: a net of violet over its back, thinner down its sides, that leaves round clear places; its face paler; a line of coral about its hem with a thread of white within it.
        let net = smoothstep(0.012, 0.11, abs(cave::fbm(p * vec3<f32>(120.0, 120.0, 85.0) + vec3<f32>(31.0)) - 0.5)); let ink = (1.0 - net * 0.80) * smoothstep(0.30, 0.95, top + 0.25 * (m1 - 0.5)) * body * (1.0 - 0.35 * head); let spot = smoothstep(0.63, 0.70, cave::fbm(p * 150.0 + vec3<f32>(70.0))) * smoothstep(0.35, 0.7, top) * body;
        let pale = mix(vec3<f32>(0.20, 0.33, 0.42), vec3<f32>(0.40, 0.42, 0.47), head); c = pale * (0.62 + 0.62 * milk); c = mix(c, vec3<f32>(0.62, 0.40, 0.42), 0.32 * smoothstep(0.55, 0.0, top) * body); c = mix(c, vec3<f32>(0.115, 0.055, 0.210), 0.82 * ink); c = mix(c, vec3<f32>(0.52, 0.70, 0.74), 0.55 * spot); c = c + vec3<f32>(0.30, 0.27, 0.20) * grain * (1.0 - 0.5 * ink);
        c = mix(c, mix(vec3<f32>(0.12, 0.17, 0.22), vec3<f32>(0.10, 0.045, 0.19), smoothstep(0.35, 0.95, hem)), 0.85 * smoothstep(0.05, 0.40, hem)); let rays = smoothstep(0.35, 0.75, cave::n3(vec3<f32>(p.z * 900.0, hem * 3.0, 2.0))) * smoothstep(0.1, 0.4, hem) * smoothstep(0.93, 0.80, hem) * mid; c = mix(c, vec3<f32>(0.40, 0.47, 0.54), 0.42 * rays);
        c = mix(c, vec3<f32>(0.66, 0.72, 0.72), 0.80 * smoothstep(0.77, 0.80, hem) * smoothstep(0.855, 0.825, hem)); let edge = smoothstep(0.875, 0.905, hem); c = mix(c, vec3<f32>(0.88, 0.205, 0.060), edge);
        if (limb > 0.5) { let u = v.v1.x; c = mix(c, vec3<f32>(0.115, 0.055, 0.210), 0.62 * smoothstep(0.60, 0.25, abs(fract(u * 5.5) - 0.5) * 2.0) * smoothstep(0.05, 0.25, u) * step(kind, 1.5) * step(u, 0.72)); if (kind > 1.5) { c = mix(c, vec3<f32>(0.88, 0.205, 0.060), smoothstep(0.62, 0.95, u)); } else { c = mix(c, vec3<f32>(0.10, 0.045, 0.17), 0.80 * smoothstep(0.80, 0.86, u)); c = mix(c, vec3<f32>(0.88, 0.205, 0.060), smoothstep(0.915, 0.935, u) * smoothstep(1.0, 0.97, u)); } }
        // (What it has eaten is a dark thread till there is light in it; seen best from under, through its sole, which is banded across.)
        let bands = smoothstep(0.45, 0.70, cave::fbm(vec3<f32>(p.x * 60.0, p.y * 60.0, p.z * 260.0))) * smoothstep(0.35, 0.10, top) * body * (1.0 - head); c = mix(c, c * vec3<f32>(0.62, 0.60, 0.74), 0.55 * bands); let gut = exp(-pow(c0.x / (0.0022 + 0.0030 * vein), 2.0)) * smoothstep(0.55, 0.15, top) * (1.0 - limb) * (1.0 - head) * smoothstep(-0.125, -0.10, p.z); c = mix(c, vec3<f32>(0.20, 0.045, 0.130), 0.75 * gut * (1.0 - clamp(there, 0.0, 1.0)));
        // (Under the thin skin of its throat and its sole: vessels, that fork, blue and rose, some deeper than others; and paler lobes between them.)
        let under = (1.0 - limb) * smoothstep(0.62, 0.30, top) * smoothstep(0.35, 0.10, hem) * (1.0 - mouth); let q2 = p - d * 0.0012; let ves = smoothstep(0.050, 0.008, abs(cave::fbm(q2 * vec3<f32>(135.0, 135.0, 80.0) + vec3<f32>(13.0)) - 0.5)); let fin = smoothstep(0.045, 0.010, abs(cave::fbm(q2 * 260.0 + vec3<f32>(77.0)) - 0.5)) * mid; c = c * (0.86 + 0.40 * smoothstep(0.35, 0.65, cave::fbm(p * vec3<f32>(170.0, 170.0, 110.0))) * under); c = mix(c, vec3<f32>(0.20, 0.12, 0.36), 0.62 * ves * under); c = mix(c, vec3<f32>(0.52, 0.17, 0.25), 0.36 * fin * under);
        // (Jelly: deep and blue where one looks straight into it, light where one looks along its edge.)
        let across = clamp(dot(normalize(s.normal), e), 0.0, 1.0); c = c * mix(vec3<f32>(1.20, 1.18, 1.12), mix(vec3<f32>(0.40, 0.54, 0.74), vec3<f32>(0.62, 0.60, 0.70), head), smoothstep(0.10, 0.85, across) * (1.0 - 0.6 * ink));
        // Its face: a blush over each cheek, its lips fuller and darker, wine within.
        let cheek = head * smoothstep(0.0085, 0.0030, length(vec3<f32>(abs(p.x), p.y, p.z) - vec3<f32>(0.0132, 0.0110, 0.0985))) * (1.0 - limb); c = mix(c, vec3<f32>(0.80, 0.27, 0.22), 0.42 * cheek); let q1 = vec3<f32>(abs(p.x), p.y, p.z);
        // (A dark band from under each eye to the corner of its mouth, with a pale line over it; and freckles of copper on its brow and cheeks.)
        let band = head * (1.0 - limb) * smoothstep(0.094, 0.098, p.z) * smoothstep(0.1105, 0.1065, p.z); let up1 = p.y - mix(0.0178, 0.0132, smoothstep(0.094, 0.110, p.z)); c = mix(c, vec3<f32>(0.105, 0.045, 0.190), 0.80 * band * smoothstep(0.0021, 0.0011, abs(up1) + 0.0008 * m2) * step(0.004, q1.x)); c = mix(c, vec3<f32>(0.60, 0.70, 0.74), 0.55 * band * smoothstep(0.0009, 0.0004, abs(up1 - 0.0028)) * step(0.004, q1.x));
        let fk = q1 * 420.0; let fid = floor(fk); let fr = cave::h31(fid); let freck = step(0.62, fr) * smoothstep(0.30 + 0.12 * fr, 0.16, length(fract(fk) - vec3<f32>(0.5) - 0.3 * (vec3<f32>(cave::h31(fid + vec3<f32>(3.0)), cave::h31(fid + vec3<f32>(8.0)), fr) - vec3<f32>(0.5)))) * head * (1.0 - limb) * smoothstep(0.010, 0.017, p.y) * mid; c = mix(c, vec3<f32>(0.50, 0.150, 0.060), 0.72 * freck);
        let lip = smoothstep(0.1085, 0.1118, p.z) * (1.0 - limb); c = mix(c, vec3<f32>(0.44, 0.115, 0.165), 0.72 * lip); c = mix(c, vec3<f32>(0.14, 0.018, 0.040), smoothstep(0.25, 0.65, mouth));
        // (At the root of its collar its skin goes up into it: rose, then milk, in fourteen folds that run out each way along it. And where it is folded it is darker in the fold; where it is drawn out, clearer.)
        let root = (1.0 - limb) * (1.0 - mouth) * smoothstep(0.012, 0.0015, abs(p.z - 0.0705)); let pleat = 0.5 + 0.5 * cos(14.0 * atan2(p.x, p.y - 0.0121)); c = mix(c, mix(vec3<f32>(0.42, 0.16, 0.28), vec3<f32>(0.66, 0.58, 0.54), root * root * (0.55 + 0.45 * pleat)), 0.85 * root * (0.45 + 0.55 * pleat)); c = c * (1.0 - 0.55 * smoothstep(0.10, 0.55, v.v2.w)) + vec3<f32>(0.10, 0.12, 0.14) * smoothstep(0.10, 0.6, -v.v2.w);
        c = c * (1.0 - 0.55 * clamp(soft * 1.6, 0.0, 1.0) * body); glow = vec3<f32>(1.0, 0.42, 0.085) * (there * (1.15 * thread + 0.42 * halo) + 0.19 * soft * body * (0.3 + 1.2 * milk)) * (1.0 - 0.72 * ink) + vec3<f32>(1.0, 0.82, 0.52) * there * pow(thread, 2.0) * 0.8 + cave::GOLD * soft * 0.35 * grain * body + vec3<f32>(1.0, 0.25, 0.07) * edge * soft * 0.30;
        thin = max(mix(0.16, 0.85, smoothstep(0.05, 0.4, hem)), 0.5 * limb) * (1.0 - mouth); through = mix(mix(vec3<f32>(0.55, 0.66, 0.74), vec3<f32>(0.34, 0.12, 0.52), max(ink, 0.7 * smoothstep(0.3, 0.9, hem))), vec3<f32>(1.0, 0.26, 0.08), edge);
        through = through * (0.22 + 2.0 * c);
        // Its skin is wet and not smooth: low soft warts over its back, a fine grain, creases across where it draws together.
        let wart = cave::rise(p * 330.0) * 0.17 * body * smoothstep(0.2, 0.6, top) * (1.0 - 0.45 * head) + cave::rise(p * 120.0) * 0.12 * body; let small = cave::rise(p * 1300.0) * 0.10 * fine; let fold = (cave::n3(vec3<f32>(p.x * 90.0, p.y * 90.0, p.z * 620.0)) - 0.5) * 0.30 * mid * (1.0 - hem) * (1.0 - head) * (1.0 - smoothstep(0.1, 0.6, -v.v2.w)); let k = (wart * mid + small); let away2 = normalize(vec2<f32>(p.x, p.y - 0.0121) + vec2<f32>(0.00001)); g = X * k.x + Y * k.y + Z * (k.z + fold) - (X * away2.y - Y * away2.x) * (sin(14.0 * atan2(p.x, p.y - 0.0121)) * 0.55 * root); rough = 0.20 + 0.10 * m2 + 0.25 * lip * 0.0;
    }
    n = normalize(n - (g - n * dot(g, n))); if (dot(n, e) < 0.0) { n = normalize(n - e * (1.02 * dot(n, e))); } let ne = max(dot(n, e), 0.0); let rim = pow(1.0 - ne, 3.0); let way = n * (2.0 * ne) - e;
    // Daylight that has come through it, and what is behind it seen through its edges.
    let nl = dot(n, to); let wrap = max(0.0, 0.42 - 0.58 * nl) * thin + 0.20 * max(0.0, 1.0 - abs(nl)) * (1.0 - thin); var lights = glow + through * cave::DAY * lit * wrap * 1.15; lights = lights + through * cave::around(-e + n * 0.35, params.day) * thin * 0.55;
    lights = lights + c * cave::falls(n, params.day) * 1.55 + cave::around(way, params.day) * (0.035 + 0.75 * rim) * 0.85 + (c * 0.8 + vec3<f32>(0.05)) * beaded(at, n, 0.016) + c * lamps(at, n) * 0.45;
    // (And its own collar, lit, lights its face from behind and below.)
    lights = lights + c * vec3<f32>(1.0, 0.55, 0.22) * params.glow * smoothstep(0.113, 0.03, params.front) * smoothstep(0.06, 0.08, p.z) * (0.20 + 0.55 * max(0.0, -dot(n, Z)) + 0.9 * rim) * step(kind, 2.5);
    if (params.plain > 0.5) { c = vec3<f32>(0.45); lights = c * cave::falls(n, params.day) * 1.55; }
    o.normal = n; o.base_color = c * 0.86; o.roughness = rough; o.specular = 1.0; o.metallic = 0.0; o.subsurface = 0.0; o.emissive = lights * params.white; o.snow = 0.0; return o;
}`;
const EYES = `${HEADER}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, 0.0, 0.0); o.v1 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let e = -normalize(v.world_pos); let n = normalize(s.normal); let at = seen(v); let ne = max(dot(n, e), 0.0); let way = n * (2.0 * dot(n, e)) - e; let lit = min(cave::shaft(at), 1.0) * params.day;
    if (v.v0.x > 1.5) { let q = vec2<f32>((v.v0.x - 2.0) * 2.5, v.v0.y); let l = length(q); let m = cave::fbm(v.v1.xyz * 700.0); var c = mix(vec3<f32>(0.15, 0.080, 0.23), vec3<f32>(0.42, 0.40, 0.46), smoothstep(0.35, 0.8, m)); c = mix(c, vec3<f32>(0.88, 0.22, 0.07), smoothstep(0.93, 0.99, l)); o.base_color = c * 0.8; o.roughness = 0.24; o.specular = 1.0; o.emissive = (c * cave::falls(n, params.day) * 1.5 + cave::around(way, params.day) * (0.04 + 0.6 * pow(1.0 - ne, 3.0)) + c * beaded(at, n, 0.016)) * params.white; return o; }
    // Its eye: a wide soft pupil in a ring of copper that goes to sea at its edge, all of it deep under clear jelly.
    let q0 = v.v0.xy; let r0 = length(q0); let r = r0 * (1.0 + 0.10 * (1.0 - ne)); let a = atan2(q0.y, q0.x); let ray = 0.55 + 0.45 * cave::n3(vec3<f32>(a * 11.0, r * 5.0, 2.0)) * 1.4 - 0.25 * cave::n3(vec3<f32>(a * 37.0, r * 8.0, 6.0));
    let hole = 0.47 - 0.10 * params.much; var iris = mix(vec3<f32>(0.86, 0.36, 0.070), vec3<f32>(0.10, 0.42, 0.44), smoothstep(hole + 0.05, 0.84, r)) * ray * 1.25; iris = mix(iris, vec3<f32>(1.0, 0.72, 0.34), 0.6 * smoothstep(hole + 0.055, hole + 0.02, r)); var c = mix(vec3<f32>(0.004, 0.004, 0.009), iris, smoothstep(hole - 0.015, hole + 0.02, r)); c = mix(c, vec3<f32>(0.020, 0.018, 0.040), smoothstep(0.80, 0.90, r));
    let side = normalize(cross(e, vec3<f32>(0.0, 1.0, 0.0))); let lamp = smoothstep(0.945, 0.975, dot(way, normalize(vec3<f32>(-cave::DOWN.x, 1.15, -cave::DOWN.z) + e * 0.75))); let low = smoothstep(0.62, 1.0, dot(way, normalize(e * 0.9 - side * 0.35 - vec3<f32>(0.0, 0.55, 0.0))));
    o.base_color = c * 0.6; o.roughness = 0.05; o.specular = 1.0; o.emissive = (c * (cave::falls(n, params.day) * 3.2 + vec3<f32>(0.05) * params.day + vec3<f32>(0.22) * lit) + cave::DAY * lamp * (0.25 + 0.85 * params.day) * 0.95 + vec3<f32>(0.30, 0.24, 0.18) * low * 0.20 * params.day + cave::around(way, params.day) * (0.04 + 0.7 * pow(1.0 - ne, 4.0)) + (c + vec3<f32>(0.03)) * beaded(at, n, 0.022) + (iris * smoothstep(hole - 0.015, hole + 0.02, r) * smoothstep(0.92, 0.80, r) * 0.55 + vec3<f32>(1.0, 0.62, 0.25) * (0.10 * low * low + 0.24 * pow(1.0 - ne, 2.0))) * params.glow * smoothstep(0.113, 0.0, params.front)) * params.white; return o;
}`;
// Its collar: a skin on fourteen rays, laid by the card between where they are. Laid back it is in pleats; open, taut, its edge drawn in between the rays and frilled.
const COLLAR = `${HEADER}
@binding(4, 14) var film_of: read_buffer<f32>;
const R: i32 = ${RAYS};
const K: i32 = ${SPAN};
fn joint(r: i32, k: i32) -> vec3<f32> { let F = floor(params.frame) as i32; let row = ((r + 2 * R) % R) * K + clamp(k, 0, K - 1); let i = 3 * (F * R * K + row); let j = 3 * (min(F + 1, params.frames as i32 - 1) * R * K + row); return mix(vec3<f32>(film_of[i], film_of[i + 1], film_of[i + 2]), vec3<f32>(film_of[j], film_of[j + 1], film_of[j + 2]), fract(params.frame)); }
fn cubic(t: f32) -> vec4<f32> { let a = t * t; let b = a * t; return vec4<f32>(-0.5 * b + a - 0.5 * t, 1.5 * b - 2.5 * a + 1.0, -1.5 * b + 2.0 * a + 0.5 * t, 0.5 * b - 0.5 * a); }
fn sheet(uv: vec2<f32>) -> vec3<f32> { let y = clamp(uv.y, 0.0, 1.0) * (K as f32 - 1.0); let ky = min(floor(y) as i32, K - 2); let kx = floor(uv.x) as i32; let wx = cubic(fract(uv.x)); let wy = cubic(y - (ky as f32)); var p = vec3<f32>(0.0); for (var i = 0; i < 4; i = i + 1) { for (var j = 0; j < 4; j = j + 1) { p = p + joint(kx + i - 1, ky + j - 1) * (wx[i] * wy[j]); } } return p; }
/** (Its edge: drawn in between the rays, and small tongues on it.) */
fn hemmed(uv: vec2<f32>) -> vec2<f32> { let m = 0.5 - 0.5 * cos(6.2831853 * uv.x); return vec2<f32>(uv.x, uv.y * (1.0 - 0.100 * m * uv.y * uv.y)); }
fn place(uv: vec2<f32>) -> vec3<f32> {
    // (What lies on it weighs it down, just there.)
    let q = hemmed(uv); var p = sheet(q); if (params.bead.w > 0.0) { let to = p - params.bead.xyz; let far = length(to); p = p + to / max(far, 0.0001) * (0.0042 * exp(-(far / 0.0082) * (far / 0.0082))); } let a = sheet(vec2<f32>(q.x - 0.2, q.y)); let b = sheet(vec2<f32>(q.x + 0.2, q.y)); let c = sheet(vec2<f32>(q.x, max(q.y - 0.05, 0.0))); let d = sheet(vec2<f32>(q.x, min(q.y + 0.05, 1.0))); let n = normalize(cross(b - a, d - c) + vec3<f32>(1e-9)); let m = 0.5 - 0.5 * cos(6.2831853 * uv.x); let shut = 1.0 - params.open;
    let frill = sin(6.2831853 * uv.x * 3.0 + 1.3 * sin(uv.x) - params.time * 1.7) * 0.0016 * uv.y * uv.y * uv.y * uv.y * (0.4 + 0.6 * params.open); return p + n * params.size * (m * uv.y * (0.0042 * shut + 0.0012) * select(params.open > 1.2, -1.0, 1.0) + frill);
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let uv = v.uv; let p = place(uv); let a = place(uv - vec2<f32>(0.06, 0.0)); let b = place(uv + vec2<f32>(0.06, 0.0)); let c = place(vec2<f32>(uv.x, max(uv.y - 0.02, 0.0))); let d = place(vec2<f32>(uv.x, min(uv.y + 0.02, 1.0))); let n = normalize(cross(b - a, d - c) + vec3<f32>(1e-9));
    o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = n; o.v0 = vec4<f32>(uv, 0.0, 0.0); o.v1 = vec4<f32>(n, 0.0); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let x = v.v0.x; let y = v.v0.y; let e = -normalize(v.world_pos); let n0 = normalize(v.v1.xyz); let inner = step(dot(n0, e), 0.0); var n = select(dot(n0, e) > 0.0, n0, -n0); let at = seen(v); let lit = min(cave::shaft(at), 1.0) * params.day; let to = -cave::DOWN;
    let u = abs(fract(x + 0.5) - 0.5); let wide = u * (0.004 + 0.018 * y); let px = v.cam_dist * 0.0010 / max(abs(scene::camera.proj[1][1]), 0.5) / params.size; let mid = 1.0 - smoothstep(0.0005, 0.0018, px);
    let ray = smoothstep(0.00125 - 0.0007 * y, 0.0004, wide); let fork = smoothstep(0.11, 0.02, abs(u - 0.26 * smoothstep(0.30, 0.95, y))) * smoothstep(0.30, 0.42, y) * 0.65; let soft = cave::fbm(vec3<f32>(x * 1.6, y * 6.0, 4.0)); let vein = smoothstep(0.09, 0.0, abs(cave::n3(vec3<f32>(x * 7.0, y * 24.0, 8.0)) - 0.5)) * 0.45 * mid;
    // From its throat out: milk, a flush of rose, violet, and deep blue; a row of eyes of coral, one between every two rays, each in a ring of white; its edge a thread of coral.
    let h = y + 0.10 * (soft - 0.5); var c = mix(vec3<f32>(0.66, 0.62, 0.56), vec3<f32>(0.64, 0.20, 0.30), smoothstep(0.06, 0.34, h)); c = mix(c, vec3<f32>(0.27, 0.070, 0.36), smoothstep(0.30, 0.58, h)); c = mix(c, vec3<f32>(0.055, 0.085, 0.34), smoothstep(0.58, 0.88, h)); c = mix(c, vec3<f32>(0.68, 0.64, 0.66), max(0.80 * ray, max(0.50 * fork, vein) * (1.0 - 0.3 * y)));
    let eye = length(vec2<f32>((0.5 - u) * (0.004 + 0.021 * y), (y - 0.755) * 0.040)); c = mix(c, vec3<f32>(0.70, 0.74, 0.70), smoothstep(0.0042, 0.0036, eye)); c = mix(c, vec3<f32>(0.90, 0.24, 0.050), smoothstep(0.0032, 0.0027, eye)); c = mix(c, vec3<f32>(0.20, 0.022, 0.030), 0.8 * smoothstep(0.0013, 0.0008, eye)); let edge = smoothstep(0.945, 0.965, y); c = mix(c, vec3<f32>(0.95, 0.26, 0.070), edge);
    // (At its root it is still the skin of the neck it comes out of.)
    c = mix(vec3<f32>(0.27, 0.25, 0.34), c, smoothstep(0.0, 0.20, y + 0.05 * (soft - 0.5) - 0.03 * ray));
    let out = 1.0 - inner; let own = c; c = mix(c, mix(c, vec3<f32>(0.34, 0.40, 0.48), 0.45) * 0.80, out * (1.0 - edge));
    let ridge = (smoothstep(0.0, 0.10, u) - 1.0) * 0.0; let g = cave::rise(vec3<f32>(x * 20.0, y * 60.0, 3.0)) * 0.10 * mid; n = normalize(n + vec3<f32>(g.x, g.y, g.z) + n * ridge); if (dot(n, e) < 0.0) { n = normalize(n - e * (1.02 * dot(n, e))); }
    let ne = max(dot(n, e), 0.0); let way = n * (2.0 * ne) - e; let nl = dot(n, to); let past = max(0.0, 0.30 - 0.85 * nl) * (1.0 - 0.55 * ray); let thin = own * own * 1.6 + own * 0.35;
    // (Shut over the drop it is a lamp: what is in it comes through it.)
    let q = params.bead.xyz - at; let l = length(q) / params.size; let inside = params.bead.w * exp(-l * l / 0.00075) + params.much * smoothstep(1.0, 0.1, y) * 0.55;
    o.normal = n; o.base_color = c * 0.86; o.roughness = 0.20 + 0.12 * soft; o.specular = 1.0; o.subsurface = 0.0; o.emissive = (thin * cave::DAY * lit * past * 2.2 + (thin * 2.6 + own * 0.9 + vec3<f32>(0.05, 0.03, 0.02)) * cave::GOLD * inside * 1.7 * (1.0 - 0.45 * ray) + own * cave::around(-e, params.day) * 0.6 + c * cave::falls(n, params.day) * 1.55 + cave::around(way, params.day) * (0.03 + 0.55 * pow(1.0 - ne, 3.0)) + (thin + 0.3 * c) * cave::GOLD * params.glow * 1.1 * smoothstep(0.113, 0.06, params.front) * exp(-y * 1.6)) * params.white; o.snow = 0.0; return o;
}`;

export function brim(scene, { act, who = 'great', white = 26000 } = {}) {
    const it = kept('brim_made', ['creatures/brim/body.js', 'bodies/eyes.js', 'bodies/hide.js', 'bodies/vec.js'], () => ({ skin: skinOf(), balls: balls(), lids: covers() })), size = who === 'small' ? 0.42 : 1, nodes = {}, buffers = [], buffer = (a) => { const b = bro.kernel.createBuffer(a); buffers.push(b); return b; };
    const still = new Float32Array(16 * AT.length).map((_, i) => (i % 16 % 5 ? 0 : 1)), bones = buffer(still), table = new Float32Array(8 * FINGERS.length); FINGERS.forEach((g, i) => table.set([...g.at, g.bone, ...g.way.map((v) => v * g.long), g.z], 8 * i)); const roots = buffer(table), carried = [];
    const put = (name, part, module, more = {}) => { const n = nodes[name] = scene.createSkinnedMesh({ name: `brim ${who} ${name}`, mesh: new Mesh({ positions: part.P, normals: part.N, uvs: part.U, ...(part.C ? { colors: part.C } : {}), indices: part.I }), skin: few(part), metallic: 0, color: [1, 1, 1], twoSided: true, castsShadow: true, cullMargin: 0.3, ...more }); n.setShader({ module, file: `brim_${name}.bk`, modules: MODULES, uniforms: uniforms({ size, white }) }); carried.push([n, part]); return n; };
    const skin = put('skin', { ...it.skin, of: undefined }, SKIN, { roughness: 0.2 }); skin.setShaderBuffer('bones', bones); skin.setShaderBuffer('fingers', roots); put('eyes', { ...it.balls, of: undefined }, EYES, { roughness: 0.05, castsShadow: false }); put('lids', { ...it.lids, of: undefined }, EYES, { roughness: 0.24, castsShadow: false });
    if (act) { // (A net over all its rays, closed round.)
        const X = RAYS * 24, Y = 48, P = [], U = [], I = []; for (let i = 0; i <= X; i++) for (let j = 0; j <= Y; j++) { P.push(0, 0, 0); U.push(i / 24, j / Y); if (i < X && j < Y) { const q = i * (Y + 1) + j; I.push(q, q + 1, q + Y + 1, q + 1, q + Y + 2, q + Y + 1); } } const p = new Float32Array(P); p.set([-1, -0.1, -1], 0); p.set([1, 0.6, 1], p.length - 3); const film = act.collars[who];
        const n = nodes.collar = scene.createMesh({ name: `brim ${who} collar`, positions: p, normals: new Float32Array(P.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), uvs: new Float32Array(U), indices: new Uint32Array(I), metallic: 0, roughness: 0.25, color: [1, 1, 1], twoSided: true, castsShadow: true }); n.setShader({ module: COLLAR, file: 'brim_collar.bk', modules: MODULES, uniforms: uniforms({ size, white, frames: film.length / (3 * RAYS * SPAN) }) }); n.setShaderBuffer('film_of', buffer(film)); }
    const tell = (name, value) => { for (const n of Object.values(nodes)) n.setShaderUniform(name, value); };
    return { nodes, count: FINGERS.length, bones: AT.length, plain: it.skin, tell,
        pose(M) { for (const [n, part] of carried) carry(n, part, M); bones.write(M); }, collar(k, open) { nodes.collar?.setShaderUniform('frame', k); nodes.collar?.setShaderUniform('open', open); },
        /** (For stills: 0 as it is with little light in it, 1 full of light, 3 in plain clay.) */
        show(k) { tell('front', k === 1 ? -0.14 : 0.115); tell('glow', k === 1 ? 1 : 0); tell('plain', k >= 3 ? 1 : 0); tell('time', 1); tell('white', 24000); },
        destroy() { for (const n of Object.values(nodes)) n.destroy(); for (const b of buffers) b.destroy(); } };
}
void NAMES; void LINKS; void TAIL;
