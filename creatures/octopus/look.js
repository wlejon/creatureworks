// The octopus drawn: its skin, its suckers, its siphon, its eyes, all laid by the card from where its bones are (body.js says what carries each place).
//   octopus(scene, opts) -> { nodes, count, bones, pose(M), tell(name, value), show(shown), destroy() }
//     told (0..1 unless said): stone (how much it is coloured as the rubble it sits on), pale (blanched), cloud (a dark band going over it: where it is, from 0 its mantle's end to 1 its arms'; -1 none), dark, blush (a flush of red-brown),
//     stand (its papillae up), lid (its eyes shut), slit (how wide its pupils), front (how far the change from stone to its own colour has come over it, from its eyes out: 0 none of it, 1 all), gape (its mantle's edge open), time (s)
import { kept } from '../../bodies/kept.js';
import { AT, EYE, LIDS, ROOT, WEB, eyes, papillae, siphon, skin, suckers } from './body.js';

/** What everything under this water shares: noise, and the light the waves over it draw on whatever is there. */
export const SEA = `
module sea;
pub fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
pub fn h33(p: vec3<f32>) -> vec3<f32> { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let r = q + vec3<f32>(dot(q, q.yxz + vec3<f32>(33.33))); return fract((r.xxy + r.yxx) * r.zyx); }
pub fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
pub fn fbm(p: vec3<f32>) -> f32 { let q = vec3<f32>(0.8 * p.x + 0.6 * p.z, p.y, 0.8 * p.z - 0.6 * p.x); return 0.52 * n3(p) + 0.28 * n3(q * 2.03 + vec3<f32>(7.1)) + 0.14 * n3(p * 4.1 + vec3<f32>(3.7)) + 0.06 * n3(q * 8.3); }
/** Which way noise rises there. */
pub fn rise(p: vec3<f32>) -> vec3<f32> { let e = 0.12; let a = n3(p); return vec3<f32>(n3(p + vec3<f32>(e, 0.0, 0.0)) - a, n3(p + vec3<f32>(0.0, e, 0.0)) - a, n3(p + vec3<f32>(0.0, 0.0, e)) - a) / e; }
/** The shadow of a shark going over, 0 .. 1: its body, its fins, its tail. q: from its middle; to: the way it goes. */
pub fn shark(q: vec2<f32>, to: vec2<f32>) -> f32 {
    let a = dot(q, to); let b = abs(q.x * to.y - q.y * to.x); let e = 0.05; let body = smoothstep(1.0 + 3.0 * e, 1.0 - 3.0 * e, length(vec2<f32>(a / (0.80 + 0.12 * step(a, 0.0)), b / 0.15)));
    let f = b - 0.08; let fin = smoothstep(-e, e, 0.30 - 0.85 * f - a) * smoothstep(-e, e, a - 0.06 + 0.62 * f) * smoothstep(0.52 + e, 0.52 - e, b); let tail = smoothstep(-e, e, -0.80 - 0.7 * b - a) * smoothstep(-e, e, a + 0.94 + 0.95 * b) * smoothstep(0.30 + e, 0.30 - e, b);
    return max(body, max(fin, tail));
}
/** The net of light, a quarter .. 1 (more than 1 a light's share cannot be: the sun over it is made that much brighter), its mean near 0.4: where the sun is bent together by the waves. at: a place in the world; sun: the way to it. */
pub fn net(at: vec3<f32>, sun: vec3<f32>, t: f32) -> f32 {
    let q = (at.xz - sun.xz * (at.y / max(sun.y, 0.2))) * 8.2; let turn = 6.2831853; let wrapped = q - floor(q / turn) * turn - vec2<f32>(250.0); var i = wrapped; var c = 1.0; let s = 0.55 * t + 23.0;
    for (var n = 0; n < 4; n = n + 1) { let u = s * (1.0 - 3.5 / (n as f32 + 1.0)); i = wrapped + vec2<f32>(cos(u - i.x) + sin(u + i.y), sin(u - i.y) + cos(u + i.x)); c = c + 1.0 / length(vec2<f32>(wrapped.x / (sin(i.x + u) / 0.005), wrapped.y / (cos(i.y + u) / 0.005))); }
    c = 1.17 - pow(c / 4.0, 1.4); return 0.19 + 0.81 * clamp(pow(abs(c), 6.0), 0.0, 1.0);
}
`;
export const PARAMS = `
struct Params { sun: vec3<f32>, time: f32, stone: f32, pale: f32, cloud: f32, dark: f32, blush: f32, stand: f32, lid: f32, slit: f32, front: f32, gape: f32, shade: f32, plain: f32, look: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;`;
const HEAD = `
module hook;
import mesh;
import scene;
import sea;
${PARAMS}
`;
// Where a place is: what carries it (four bones one after another, a smooth curve through them), and in the web what carries its two arms, with the slack of it let out as a soft bag.
const LAID = `
@binding(4, 14) var bones: read_buffer<vec4<f32>>;
@binding(4, 15) var bones_then: read_buffer<vec4<f32>>;
@binding(4, 16) var spot_a: read_buffer<vec4<f32>>;
@binding(4, 17) var spot_b: read_buffer<vec4<f32>>;
@binding(4, 18) var who_of: read_buffer<vec4<f32>>;
@binding(4, 19) var lift_of: read_buffer<vec4<f32>>;
@binding(4, 20) var bones_late: read_buffer<vec4<f32>>;
struct Held { x: vec3<f32>, y: vec3<f32>, z: vec3<f32>, o: vec3<f32> }
fn bone(i: i32, before: bool) -> Held { let k = 4 * i; if (before && bones_then.len() > 0) { return Held(bones_then[k].xyz, bones_then[k + 1].xyz, bones_then[k + 2].xyz, bones_then[k + 3].xyz); } return Held(bones[k].xyz, bones[k + 1].xyz, bones[k + 2].xyz, bones[k + 3].xyz); }
fn which(kind: i32, a: i32, j: i32) -> i32 { if (kind == 0) { return clamp(j, 0, 7); } if (kind == 3) { return select(j < 0, 2, 8 + clamp(j, 0, 1)); } return select(j < 0, 0, LIMB + a * LINKS + clamp(j, 0, LINKS - 1)); }
fn holds(kind: i32, a: i32, q: f32, before: bool) -> Held {
    if (kind == 2) { return bone(a, before); }
    let c = q - 0.5; let k = floor(c); let u = c - k; let u2 = u * u; let u3 = u2 * u; let w = vec4<f32>(1.0 - 3.0 * u + 3.0 * u2 - u3, 3.0 * u3 - 6.0 * u2 + 4.0, 1.0 + 3.0 * u + 3.0 * u2 - 3.0 * u3, u3) / 6.0;
    var h = Held(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0));
    for (var e = 0; e < 4; e = e + 1) { let b = bone(which(kind, a, (k as i32) + e - 1), before); h.x = h.x + b.x * w[e]; h.y = h.y + b.y * w[e]; h.z = h.z + b.z * w[e]; h.o = h.o + b.o * w[e]; } return h;
}
fn put(h: Held, p: vec3<f32>) -> vec3<f32> { return h.x * p.x + h.y * p.y + h.z * p.z + h.o; }
/** How far a place on an arm was from where it is, a moment ago (the mean of the last fifth of a second): what is slack comes after it. */
fn behind(a: i32, q: f32, p: vec3<f32>) -> vec3<f32> {
    let c = q - 0.5; let u = c - floor(c); var d = vec3<f32>(0.0);
    for (var e = 0; e < 2; e = e + 1) { let j = which(1, a, (floor(c) as i32) + e); let k = 4 * j; d = d + (put(Held(bones_late[k].xyz, bones_late[k + 1].xyz, bones_late[k + 2].xyz, bones_late[k + 3].xyz), p) - put(bone(j, false), p)) * select(e == 0, 1.0 - u, u); } return d;
}
fn turned(h: Held, n: vec3<f32>) -> vec3<f32> { return h.x * n.x + h.y * n.y + h.z * n.z; }
const EYE_AT = vec3<f32>(EYE_X, EYE_Y, EYE_Z);
const EYE_WAY = vec3<f32>(WAY_X, WAY_Y, WAY_Z);
/** Where a place is in its lids' opening: along it and up it, 1 at its edge as it is open; how far out. */
fn in_lids(rest: vec3<f32>) -> vec3<f32> { let p = vec3<f32>(abs(rest.x), rest.y, rest.z) - EYE_AT; let side = normalize(cross(vec3<f32>(0.0, 1.0, 0.0), EYE_WAY)); return vec3<f32>(dot(p, side) / WIDE_X, dot(p, cross(EYE_WAY, side)) / WIDE_Y, dot(p, EYE_WAY)); }
/** A place on their lip, drawn together as they shut. */
fn drawn_in(rest: vec3<f32>) -> vec3<f32> { let q = in_lids(rest); let side = normalize(cross(vec3<f32>(0.0, 1.0, 0.0), EYE_WAY)); let over = cross(EYE_WAY, side) * vec3<f32>(sign(rest.x), 1.0, 1.0); return rest - over * (q.y * WIDE_Y * 0.93 * params.lid * smoothstep(1.5, 1.0, length(q.xy))); }
struct Laid { p: vec3<f32>, n: vec3<f32>, x: vec3<f32>, y: vec3<f32>, up: f32 }
fn laid(i: i32, n0: vec3<f32>, rest: vec3<f32>, back: f32, before: bool) -> Laid {
    var a = spot_a[i]; let who = who_of[i]; let kind = who.x as i32; if (kind == 0 && who.y > 6.5) { a = vec4<f32>(drawn_in(a.xyz), a.w); } let f = a.w; let h = holds(kind, who.y as i32, who.z, before); var p = put(h, a.xyz); var n = normalize(turned(h, n0)); var x = h.x; var y = h.y;
    if (f > 0.0 && who.w >= 0.0) {
        let b = spot_b[i]; let g = holds(kind, who.w as i32, who.z, before); let q = put(g, b.xyz); let way = q - p; let d = length(way); let long = length(b.xyz - a.xyz); n = normalize(mix(n, normalize(turned(g, n0)), f)); x = mix(h.x, g.x, f); y = mix(h.y, g.y, f);
        // (Past where it goes from arm to arm it is a hem along each, and is drawn out no wider than it was made, however far the next one is.)
        let much = d / max(long, 0.0004); let joined = smoothstep(WEB_IN + 0.040, WEB_IN, length(a.xz) - ROOT_AT); let wide = mix(1.15, much, joined); let part = f * min(1.0, wide / max(much, 0.01)); p = mix(p, q, part);
        if (long > 0.0005) {
            // (What of it is too long between its arms hangs in one bag and in folds that run out along them, the more in folds the nearer they are to each other; none is drawn alike. Drawn out, its edge is pulled in toward the crown in a hollow. And it comes after its arms: it bellies to where they were a moment ago.)
            let pi = 3.14159; let t = way / max(d, 1e-5); let soft = smoothstep(0.0, 0.10, f); let over = select(back > 0.2, 1.0, -1.0); let high = turned(h, vec3<f32>(0.0, 1.0, 0.0)) * (1.0 - f) + turned(g, vec3<f32>(0.0, 1.0, 0.0)) * f + vec3<f32>(0.0, 0.02, 0.0); let face = normalize(high - t * dot(high, t) + vec3<f32>(0.0, 1e-5, 0.0)); /* (which way its upper side is, by its two arms, the same for both its sides and its hem) */ n = normalize(mix(n - t * dot(n, t) * soft, face * over, soft)); let s1 = sin(pi * f); let s3 = sin(3.0 * pi * f); let s5 = sin(5.0 * pi * f);
            let spare = 0.44 * sqrt(max(long * long - d * d, 0.0)); let gathered = smoothstep(0.10, 0.55, 1.0 - d / long); let v3 = sea::n3(rest * 34.0 + vec3<f32>(3.0)) - 0.42; let v5 = sea::n3(rest * 52.0 + vec3<f32>(60.0)) - 0.35; let bag = spare * mix(0.62, 0.30, gathered); let c3 = spare * mix(0.20, 0.42, gathered) * v3; let c5 = spare * mix(0.16, 0.34, gathered) * v5;
            p = p + face * (bag * s1 + c3 * s3 + c5 * s5 + over * 0.0011 * soft); /* (and its two sides are held apart, however its arms are rolled: or the lower one comes up through the upper) */ let steep = pi * (bag * cos(pi * f) + 3.0 * c3 * cos(3.0 * pi * f) + 5.0 * c5 * cos(5.0 * pi * f)); n = normalize(n * max(d, 0.004) - t * (over * steep * soft));
            let out = smoothstep(0.045, 0.13, length(rest.xz)); let drawn = max(d / long - 1.0, 0.0); let crown = put(bone(0, before), vec3<f32>(0.0, 0.010, 0.0)); p = p + (crown - p) * (s1 * s1 * out * joined * min(0.34, 0.40 * drawn));
            let was = mix(behind(who.y as i32, who.z, a.xyz), behind(who.w as i32, who.z, b.xyz), f); let far = length(was); let most = 0.10 * long + 0.45 * spare; p = p + was * (0.55 * s1 * out * most / (most + far));
        }
    }
    // What stands up on it, and its mantle's edge, open as it draws breath.
    var up = 0.0; if (kind < 2) { let l = lift_of[i]; let e = clamp(params.stand * (0.75 + 0.7 * sea::n3(rest * 46.0)), 0.0, 1.25); up = l.x * e; p = p + n * up; n = normalize(n - (h.x * l.y + h.y * l.z + h.z * l.w) * (0.9 * e)); }
    if (kind == 0) { let edge = smoothstep(0.0892, 0.0912, rest.y) * smoothstep(0.112, 0.093, rest.y) * smoothstep(0.012, -0.012, rest.z); p = p + n * (edge * 0.0042 * params.gape); }
    // (In the web, how far it is drawn out instead, less than nothing: its bags of colour are not to be seen as streaks.)
    if (f > 0.0 && who.w >= 0.0) { let b = spot_b[i]; let g = holds(kind, who.w as i32, who.z, before); let much = length(put(g, b.xyz) - put(h, a.xyz)) / max(length(b.xyz - a.xyz), 0.0004); up = up - max(min(much, mix(1.15, much, smoothstep(WEB_IN + 0.040, WEB_IN, length(a.xz) - ROOT_AT))) - 1.0, 0.0) * smoothstep(0.0, 0.10, f); }
    return Laid(p, n, x, y, up);
}`.replace(/LIMB/g, '12').replace(/LINKS/g, '26').replace(/(EYE|WAY)_([XYZ])\b/g, (_, of, k) => (of === 'EYE' ? EYE.at : EYE.way)['XYZ'.indexOf(k)].toFixed(5)).replace(/WEB_IN/g, WEB[0].toFixed(5)).replace(/ROOT_AT/g, ROOT.toFixed(5)).replace(/WIDE_X/g, LIDS[0].toFixed(5)).replace(/WIDE_Y/g, LIDS[1].toFixed(5));
const VERTEX = `
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let it = laid(v.vertex_index as i32, v.normal, v.rest, v.color.x, v.before); o.pos = it.p; o.world_pos = v.world_pos + (it.p - v.pos); o.normal = it.n;
    o.v0 = vec4<f32>(v.rest, it.up); o.v1 = v.color; o.v2 = vec4<f32>(normalize(it.x), v.uv.x); o.v3 = vec4<f32>(normalize(it.y), v.uv.y); return o;
}`;
const LIGHT = `
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.sun_visibility = sea::net(v.world_pos + scene::camera.eye_world.xyz, params.sun, params.time) * params.shade * mix(1.0, 0.0, params.plain) + params.plain; return o;
}`;

// Its colours. Under all of it a pale ground that gives back what light there is; over that three sheets of little bags of colour, yellow, red-brown and black, each bag drawn out wide or let shut to a dot by itself.
const SKIN = `${HEAD}${LAID}${VERTEX}
/** How far from the middle of its lids' opening, 1 at their edge. (Longer than high, and higher in front.) */
fn lids(rest: vec3<f32>) -> f32 {
    let p = vec3<f32>(abs(rest.x), rest.y, rest.z) - EYE_AT; let away = dot(p, EYE_WAY); if (away < 0.004 || length(p) > 0.03) { return 9.0; }
    let side = normalize(cross(vec3<f32>(0.0, 1.0, 0.0), EYE_WAY)); let over = cross(EYE_WAY, side); let q = vec2<f32>(dot(p, side), dot(p, over)); let open = 1.0 - params.lid; return length(vec2<f32>(q.x / (0.0086 - 0.0016 * params.lid), (q.y + 0.0006 * params.lid) / (0.0004 + 0.0076 * open)));
}
pub fn opacity(v: mesh::Vertex) -> f32 { return step(1.0, lids(v.v0.xyz)); }
/** One sheet of bags of colour: p in bags; how: how far each is drawn out. -> how much of it is covered. px: how much of a bag a pixel is. */
fn bags(p: vec3<f32>, how: f32, seed: f32, px: f32) -> f32 {
    let wide1 = how * 0.90 + 0.10; let mean = 1.0 - exp(-4.0 * wide1 * wide1 * wide1); let far = smoothstep(0.35, 0.95, px); if (far >= 1.0) { return mean; }
    let i = floor(p - vec3<f32>(0.5)); var best = 0.0; let soft = 0.10 + 0.6 * px;
    for (var k = 0; k < 8; k = k + 1) { let g = i + vec3<f32>((k & 1) as f32, ((k >> 1) & 1) as f32, ((k >> 2) & 1) as f32); let r = sea::h33(g + vec3<f32>(seed)); let c = g + vec3<f32>(0.5) + (r - vec3<f32>(0.5)) * 0.62; let wide = clamp(how * 1.25 + (r.x - 0.5) * 0.36 * (1.0 - how), 0.0, 1.25) * (0.80 + 0.25 * r.y) * 0.80 + 0.10; let d = length(p - c); best = max(best, smoothstep(wide + soft, wide - soft, d)); }
    return mix(best, mean, far);
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let up = max(v.v0.w, 0.0); let drawn = 1.0 + 1.2 * max(-v.v0.w, 0.0); let along = v.v1.y; let web = v.v1.z; let back = select(v.v1.x > 0.2, mix(v.v1.x, 0.92, web), v.v1.x); let e = -normalize(v.world_pos); let t = params.time;
    let px = v.cam_dist * 0.0011 / max(abs(scene::camera.proj[1][1]), 0.5) * 1080.0 / 1080.0;
    // How far from its eyes, along it: what changes begins there.
    let eye = length(vec3<f32>(abs(p.x), p.y, p.z) - EYE_AT); let far = clamp(length(p - vec3<f32>(0.0, 0.055, 0.0)) / 0.34, 0.0, 1.0) + 0.30 * (sea::fbm(p * 38.0) - 0.5) + 0.10 * (sea::n3(p * 300.0) - 0.5);
    let came = smoothstep(far - 0.24, far + 0.24, params.front * 1.63 - 0.29); let stone = params.stone * (1.0 - came);
    // Rubble: great soft-edged patches, pale and dark, grown over with green-brown and a little pink; what stands up on it has pale points.
    // (Where its web is drawn out, what is drawn on it would be drawn out into streaks: there it goes into its mean.)
    let calm = 0.8 * smoothstep(1.7, 3.2, drawn);
    let m1 = sea::fbm(p * 30.0 + vec3<f32>(4.0)); let m2 = mix(sea::fbm(p * 74.0 + vec3<f32>(9.0)), 0.5, 0.8 * calm); let m3 = mix(sea::fbm(p * 210.0), 0.5, calm); let patchy = smoothstep(0.38, 0.60, m1 * 0.62 + m2 * 0.38); let point = smoothstep(0.0008, 0.0036, up);
    let s_dark = mix(0.46, 0.06, patchy) + 0.46 * (m3 - 0.5) - 0.22 * point; let s_red = mix(0.24, 0.08, patchy) + 0.36 * (m2 - 0.5) - 0.12 * point; let s_gold = mix(0.42, 0.22, patchy) + 0.5 * (m3 - 0.5);
    // Its own: warm brown over a paler ground, netted darker, rows of pale spots down its arms, its arms' edges and its web ringed.
    let fleck = mix(sea::fbm(p * 95.0 + vec3<f32>(21.0)), 0.5, calm); let net = mix(1.0 - smoothstep(0.02, 0.15, abs(sea::fbm(p * 62.0) - 0.5)), 0.45, calm); let arm = smoothstep(0.36, 0.42, along);
    let row = arm * smoothstep(0.0032, 0.0018, length(vec2<f32>((fract(v.v2.w * 58.0) - 0.5) / 58.0, (abs(v.v1.w - 0.305) - 0.12) * 0.05))) * smoothstep(0.95, 0.6, along);
    var o_dark = 0.22 + 0.34 * net * (0.4 + 0.6 * fleck) + 0.22 * (m2 - 0.5) + 0.16 * arm * (1.0 - web); var o_red = 0.70 + 0.35 * (fleck - 0.5) + 0.12 * (1.0 - arm); var o_gold = 0.60 + 0.5 * (m2 - 0.5);
    let spot = max(row, smoothstep(0.66, 0.74, sea::fbm(p * 52.0 + vec3<f32>(31.0))) * (1.0 - arm) * 0.8); o_dark = mix(o_dark, 0.02, spot * 0.9); o_red = mix(o_red, 0.16, spot * 0.9); o_gold = mix(o_gold, 0.25, spot * 0.6);
    // A band of dark that goes over it, broad and soft, from its mantle's end out along its arms.
    if (params.cloud > -0.5) { let at = clamp(0.30 * (0.215 - p.y) / 0.2 * step(0.012, p.y) + step(p.y, 0.012) * (0.30 + 0.70 * smoothstep(0.35, 1.0, along)), 0.0, 1.0); let band = smoothstep(0.26, 0.02, abs(at - params.cloud + 0.34 * (m1 - 0.5))) ; o_dark = o_dark + 0.46 * band; o_red = o_red + 0.22 * band; }
    o_dark = o_dark + 0.50 * params.dark; o_red = o_red + 0.35 * params.blush;
    var dark = mix(o_dark, s_dark, stone); var red = mix(o_red, s_red, stone); var gold = mix(o_gold, s_gold, stone);
    // Frightened: all of them let shut at once, but about its eyes and along its web's edge, which are black.
    let mask = smoothstep(0.024, 0.013, eye + 0.004 * (m2 - 0.5)); let fear = params.pale; dark = mix(dark, 0.06 + 0.92 * mask + 0.45 * smoothstep(0.35, 0.95, web) * smoothstep(0.42, 0.5, along), fear); red = mix(red, 0.07 + 0.35 * mask, fear); gold = mix(gold, 0.10, fear);
    // (A dark bar runs through its eye at any time; it is paler beneath.)
    dark = dark + 0.30 * smoothstep(0.0135, 0.010, eye) * (1.0 - fear) + 0.22 * smoothstep(0.0040, 0.0015, abs(p.y - 0.0585 - 0.10 * (p.z - 0.005))) * smoothstep(0.034, 0.018, eye) * (1.0 - stone);
    let beneath = 1.0 - back; let shy = mix(1.0, 0.35, beneath); dark = clamp(dark * shy, 0.0, 1.0); red = clamp(red * mix(1.0, 0.55, beneath), 0.0, 1.0); gold = clamp(gold * mix(1.0, 0.55, beneath * web), 0.0, 1.0);
    // (Vessels go out through its web, branching: seen the better the thinner it is.)
    let wander = vec3<f32>(sea::n3(p * 70.0), sea::n3(p * 70.0 + vec3<f32>(9.0)), sea::n3(p * 70.0 + vec3<f32>(17.0))) * 0.9; let v1 = abs(sea::n3(p * 46.0 + wander) - 0.5); let v2 = abs(sea::n3(p * 118.0 + wander * 1.6 + vec3<f32>(30.0)) - 0.5); let vein = web * max(smoothstep(0.050, 0.012, v1), 0.6 * smoothstep(0.060, 0.015, v2)); red = clamp(red + 0.30 * vein * (1.0 - fear), 0.0, 1.0); dark = clamp(dark + 0.34 * vein * (1.0 - 0.6 * fear), 0.0, 1.0);
    let wide = max(px, 0.0004 * (drawn - 1.0)); /* (turned every way: rows of them square to its length would lie in rings about its mantle's end) */ let pr = vec3<f32>(0.36 * p.x + 0.48 * p.y - 0.80 * p.z, -0.80 * p.x + 0.60 * p.y, 0.48 * p.x + 0.64 * p.y + 0.60 * p.z) + (vec3<f32>(m1, m2, m3) - vec3<f32>(0.5)) * 0.006; let k1 = bags(pr * 1120.0, gold, 3.0, wide * 1120.0); let k2 = bags(pr * 920.0 + vec3<f32>(17.3), red, 11.0, wide * 920.0); let k3 = bags(pr * 800.0 + vec3<f32>(41.7), dark, 29.0, wide * 800.0);
    // What is under them: white in its thick skin, with a cold sheen on it that comes and goes with how it is looked at; greener when it is a stone.
    let ne = max(dot(normalize(s.normal), e), 0.0); let sheen = 0.5 + 0.5 * cos(6.2832 * (1.3 * ne + 2.0 * m1) + vec3<f32>(0.4, 2.0, 3.1)); var c = mix(vec3<f32>(0.62, 0.55, 0.46), vec3<f32>(0.44, 0.60, 0.62) * (0.5 + 0.8 * sheen), 0.26 * (1.0 - stone));    c = mix(c, vec3<f32>(0.56, 0.58, 0.54), 0.75 * fear); c = mix(c, mix(vec3<f32>(0.66, 0.55, 0.50), vec3<f32>(0.40, 0.215, 0.145) * (0.75 + 0.5 * m1), web), mix(0.55, 0.85, web) * beneath * (1.0 - fear));
    // (As a stone, the very colours of the reef it sits on, in patches as large as there: brown-green felt, crusts of dull pink, green, bare pale places (place.js).)
    var reef = mix(vec3<f32>(0.150, 0.125, 0.060), vec3<f32>(0.34, 0.285, 0.150), m3); reef = mix(reef, vec3<f32>(0.46, 0.39, 0.29), smoothstep(0.50, 0.66, m2 * 0.6 + m3 * 0.4)); reef = mix(reef, vec3<f32>(0.26, 0.31, 0.105), 0.80 * smoothstep(0.50, 0.62, sea::fbm(p * 24.0 + vec3<f32>(70.0)))); reef = mix(reef, vec3<f32>(0.52, 0.245, 0.265) * (0.7 + 0.6 * m3), 0.88 * smoothstep(0.535, 0.60, sea::fbm(p * 19.0 + vec3<f32>(40.0)) * 0.75 + m3 * 0.25)); reef = mix(reef, vec3<f32>(0.55, 0.50, 0.40), 0.45 * point); reef = reef * (0.66 * mix(0.55, 1.10, smoothstep(0.30, 0.55, m2 * 0.45 + m3 * 0.55)) * mix(0.50, 1.12, smoothstep(0.0001, 0.0022, up + 0.0022 * beneath * (1.0 - web) + 0.0004 * web))) * mix(1.0, 0.62, web); /* (its web is the shade between its stones) */ c = mix(c, reef, 0.95 * stone);
    c = mix(c, vec3<f32>(0.56, 0.30, 0.075), mix(0.80, 0.30, stone) * k1); c = mix(c, vec3<f32>(0.215, 0.058, 0.026), mix(0.90, 0.45, stone) * k2); c = mix(c, vec3<f32>(0.026, 0.015, 0.012), mix(0.93, 0.72, stone) * k3);
    c = c * (1.0 - 0.72 * stone * web * smoothstep(0.5, 0.9, beneath)); /* (as a stone it shows nothing of its web's pale under side) */
    // Its mantle's edge, and the dark within; the crease under each point.
    let edge = smoothstep(0.012, -0.012, p.z) * smoothstep(0.0918, 0.0906, p.y) * smoothstep(0.0855, 0.0895, p.y) * step(along, 0.34); c = c * (1.0 - 0.80 * edge); c = c * mix(1.0, 0.72 + 0.40 * smoothstep(0.0, 0.0012, up), params.stand * 0.8 * back);
    // Its skin is not smooth: fine folds, and finer grain. (Which way those lie, by how what carries it is turned.)
    let bx = v.v2.xyz; let by = normalize(v.v3.xyz - bx * dot(bx, v.v3.xyz)); let bz = cross(bx, by); let close = 1.0 - smoothstep(0.0005, 0.0016, px); let near = 1.0 - smoothstep(0.0002, 0.0007, px);
    let g = sea::rise(p * 260.0) * (0.34 * close * (0.6 + 0.9 * params.stand)) + sea::rise(p * 900.0) * (0.22 * near) + sea::rise(p * 95.0 + vec3<f32>(5.0)) * 0.20 * stone; let lift = bx * g.x + by * g.y + bz * g.z; let n = normalize(s.normal); o.normal = normalize(n - (lift - n * dot(lift, n)));
    let rim = v.v1.w > 1.5; let l = select(rim, 9.0, lids(p)); o.alpha = step(1.0, l); /* (and not its colour's fourth number, which is a place and not how clear it is) */ let lip = smoothstep(1.55, 1.02, l);
    if (rim) { let q = in_lids(p); let r = length(q.xy); c = mix(c * (0.72 + 0.28 * smoothstep(0.98, 1.25, r)), vec3<f32>(0.030, 0.018, 0.014), smoothstep(0.93, 0.82, r)); }
    if (l < 3.0) { let q = vec3<f32>(sign(p.x) * EYE_AT.x, EYE_AT.y, EYE_AT.z); let inn = normalize(q + vec3<f32>(sign(p.x), 1.0, 1.0) * EYE_WAY * 0.0126 - p); o.normal = normalize(o.normal + (bx * inn.x + by * inn.y + bz * inn.z) * (0.55 * lip)); }
    if (params.look.w > 0.5) { c = vec3<f32>(0.42, 0.40, 0.38); }
    // (Between its arms it is thin, and what sun falls on the other side of it is seen through it, red, its vessels dark in it.)
    if (web > 0.05) { let seen = o.normal * sign(dot(o.normal, e)); let through = web * smoothstep(0.05, -0.55, dot(seen, params.sun)) * (1.0 - 0.6 * vein) * (1.0 - 0.9 * stone) * params.shade * (1.0 - params.plain); o.emissive = o.emissive + sqrt(max(c, vec3<f32>(0.0))) * vec3<f32>(1.0, 0.42, 0.24) * (5200.0 * through * (0.35 + sea::net(v.world_pos + scene::camera.eye_world.xyz, params.sun, t))); o.glint = 1.0; }
    o.base_color = c; o.roughness = mix(0.36, 0.62, max(stone, params.stand * 0.7)) + 0.10 * (m3 - 0.5); o.specular = 0.75; o.metallic = 0.0; o.subsurface = mix(0.34, 0.55, web); return o;
}${LIGHT}`;

// Its suckers: pale, a rim that takes the light, dark down in the cup. Set down, each spreads and is pressed flat (color.w: its own number).
const CUPS = `${HEAD}${LAID}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let i = v.vertex_index as i32; let who = who_of[i]; let h = holds(1, who.y as i32, who.z, v.before); let c = spot_b[i]; let one = v.color.w; let work = 1.0 + 0.16 * sin(params.time * (0.9 + 1.7 * one) + 40.0 * one); let off = (v.rest - c.xyz) * work; let p = put(h, c.xyz + off); o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = normalize(turned(h, v.normal)); o.v0 = vec4<f32>(v.rest, v.uv.y); o.v1 = v.color; o.v2 = vec4<f32>(v.uv.x, 0.0, 0.0, 0.0); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; /* (or the engine takes its colour's fourth number for how clear it is, and the page behind the picture shows through) */ let k = v.v0.w; let r = v.v2.x; let grain = sea::n3(v.v0.xyz * 1500.0); let ray = sea::n3(v.v0.xyz * 700.0); let deep = smoothstep(0.55, 0.95, k);
    var c = mix(vec3<f32>(0.52, 0.31, 0.24), vec3<f32>(0.72, 0.56, 0.46), smoothstep(0.1, 0.55, k)); c = mix(c, vec3<f32>(0.50, 0.24, 0.17), 0.45 * smoothstep(0.45, 0.65, sea::n3(v.v0.xyz * 260.0))); c = mix(c, vec3<f32>(0.34, 0.135, 0.10), 0.85 * smoothstep(0.55, 0.78, k)); c = mix(c, vec3<f32>(0.06, 0.02, 0.018), smoothstep(0.80, 0.95, k)); c = c * (0.82 + 0.3 * grain) * (0.9 + 0.2 * ray); c = mix(c, vec3<f32>(0.80, 0.80, 0.76), 0.5 * params.pale * (1.0 - deep));
    o.base_color = c; o.roughness = 0.34; o.specular = 0.8; o.metallic = 0.0; o.subsurface = 0.5; return o;
}${LIGHT}`;
const PIPE = `${HEAD}${LAID}${VERTEX}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let p = v.v0.xyz; let within = smoothstep(1.0, 1.4, v.v1.w); let m = sea::fbm(p * 160.0); var c = mix(vec3<f32>(0.36, 0.21, 0.13), vec3<f32>(0.25, 0.105, 0.055), smoothstep(0.40, 0.60, sea::n3(p * 620.0) * 0.6 + m * 0.4) * (1.0 - params.pale) * 0.9); c = mix(c, vec3<f32>(0.03, 0.017, 0.013), 0.75 * smoothstep(0.68, 0.76, sea::n3(p * 1100.0)) * (1.0 - 0.7 * params.pale)); c = mix(c, vec3<f32>(0.74, 0.74, 0.70), 0.7 * params.pale); c = mix(c, vec3<f32>(0.018, 0.009, 0.009), within);
    let g = sea::rise(p * 420.0) * 0.16; let n = normalize(s.normal); let l = v.v2.xyz * g.x + v.v3.xyz * g.y; o.normal = normalize(n - (l - n * dot(l, n))); o.base_color = c; o.roughness = 0.36; o.specular = 0.7; o.subsurface = 0.5; return o;
}${LIGHT}`;
// Its eye: gold and silver thread under glass, the pupil a level slot with soft corners, that opens when it is afraid.
const BALL = `${HEAD}${LAID}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let i = v.vertex_index as i32; let h = bone(who_of[i].y as i32, v.before); let p = put(h, v.rest); o.pos = p; o.world_pos = v.world_pos + (p - v.pos); o.normal = normalize(turned(h, v.normal)); o.v0 = vec4<f32>(v.uv, sign(v.rest.x), 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.alpha = 1.0; let q = v.v0.xy; let r = length(q); let a = atan2(q.y, q.x); let e = -normalize(v.world_pos); let n = normalize(s.normal);
    let thread = sea::n3(vec3<f32>(a * 15.0, r * 5.0, 1.0)) * 0.6 + sea::n3(vec3<f32>(a * 44.0, r * 9.0, 4.0)) * 0.4; let cloudy = sea::fbm(vec3<f32>(q * 5.0, 3.0));
    var c = mix(vec3<f32>(0.62, 0.40, 0.13), vec3<f32>(0.70, 0.62, 0.42), smoothstep(0.35, 0.75, r)) * (0.40 + 0.95 * thread); c = mix(c, vec3<f32>(0.10, 0.045, 0.022), 0.75 * smoothstep(0.50, 0.66, cloudy + 0.10 * sin(a * 9.0))); c = mix(c, vec3<f32>(0.20, 0.08, 0.03), 0.65 * smoothstep(0.13, 0.05, abs(q.y - 0.02)) * smoothstep(0.35, 0.6, abs(q.x)));
    // (A little lower in its middle, as a smile turned over is not.)
    let high = 0.085 + 0.26 * params.slit; let y = q.y + 0.10 * q.x * q.x; let box = vec2<f32>(abs(q.x) - (0.50 - high), abs(y)); let slot = length(max(vec2<f32>(max(box.x, 0.0), box.y), vec2<f32>(0.0))) - high; c = c * smoothstep(-0.005, 0.02, slot); c = mix(c, vec3<f32>(0.90, 0.74, 0.44) * (0.5 + 0.7 * thread), 0.75 * smoothstep(0.075, 0.03, slot) * smoothstep(0.0, 0.03, slot));
    c = mix(c, vec3<f32>(0.03, 0.02, 0.016), smoothstep(0.54, 0.74, r)); c = c * mix(1.0, 0.50, smoothstep(0.18, 0.62, q.y)); /* (its upper lid stands over it) */ let way = n * (2.0 * dot(n, e)) - e; let lamp = smoothstep(0.90, 0.985, dot(way, normalize(vec3<f32>(params.sun.x, params.sun.y * 1.1, params.sun.z)))) + 0.35 * smoothstep(0.55, 0.9, way.y) * smoothstep(0.35, 0.65, sea::n3(way * 6.0 + vec3<f32>(0.4 * params.time)));
    o.base_color = mix(c, vec3<f32>(0.75, 0.90, 0.92), 0.50 * clamp(lamp, 0.0, 1.0)); o.roughness = 0.06; o.specular = 1.0; o.metallic = 0.0; o.subsurface = 0.0; return o;
}${LIGHT}`;
export const MODULES = { sea: SEA };
const START = { sun: [0.3, 0.9, 0.3], time: 0, stone: 0, pale: 0, cloud: -1, dark: 0, blush: 0, stand: 0, lid: 0, slit: 0.1, front: 0, gape: 0, shade: 1, plain: 0, look: [0, 0, 0, 0] };

export function octopus(scene, { bare = true } = {}) {
    const made = kept('octopus_made_fine', ['creatures/octopus/body.js', 'bodies/vec.js', 'bodies/hide.js', 'bodies/eyes.js'], () => { const s = skin({ fine: 1.35 }), l = papillae(s); return { skin: s, lift: l.lift, stood: l.many, cups: suckers(), pipe: siphon(), eyes: eyes() }; }), nodes = {}, buffers = [], put = (a) => { const b = bro.kernel.createBuffer(a); buffers.push(b); return b; }, still = new Float32Array(16 * AT.length); for (let i = 0; i < AT.length; i++) for (let k = 0; k < 4; k++) still[16 * i + 5 * k] = 1;
    const bones = put(still), late = put(still), none = new Float32Array(4), add = (name, g, module, more, lift) => {
        // (What is laid by the card is nowhere near where it was made, and the engine leaves out what it thinks is out of sight: two places that no face has, far to either side, make it as wide as all it does.)
        const wide = (a, k, more = new Array(2 * k).fill(0)) => { const o = new Float32Array(a.length + 2 * k); o.set(a); o.set(more, a.length); return o; };
        const node = scene.createMesh({ name: `octopus ${name}`, mesh: new Mesh({ positions: wide(g.P, 3, [-2, -0.6, -1.5, 2, 1.5, 1.5]), normals: wide(g.N, 3, [0, 1, 0, 0, 1, 0]), uvs: wide(g.U, 2), colors: wide(g.C, 4), indices: g.I }), color: [1, 1, 1], metallic: 0, castsShadow: true, ...more }); node.setShader({ module, file: `octopus_${name}.bk`, modules: MODULES, uniforms: { ...START, plain: bare ? 1 : 0 } });
        for (const [k, b] of [['bones', bones], ['bones_late', late], ['spot_a', put(g.a)], ['spot_b', put(g.b)], ['who_of', put(g.who)], ['lift_of', put(lift ?? none)]]) node.setShaderBuffer(k, b); return (nodes[name] = node); };
    add('skin', made.skin, SKIN, { roughness: 0.45, flesh: true, subsurface: 0.35, alphaCutoff: 0.5, twoSided: true }, made.lift); add('suckers', made.cups, CUPS, { roughness: 0.35, flesh: true, subsurface: 0.5 }); add('siphon', made.pipe, PIPE, { roughness: 0.4, flesh: true, subsurface: 0.5, twoSided: true }); add('eyes', made.eyes, BALL, { roughness: 0.05, castsShadow: false });
    const tell = (name, value) => { for (const n of Object.values(nodes)) n.setShaderUniform(name, value); };
    return { nodes, count: made.cups.count + made.stood, bones: AT.length, lids: true, tell,
        /** M: its bones; L: the mean of them over the last fifth of a second, that its web comes after (as they are, if it is not said). */
        pose(M, L = M) { bones.write(M); late.write(L); },
        /** (For stills: 0 its own colour, 1 a stone, 2 afraid, 3 in plain clay.) */
        show(shown) { tell('stone', shown === 1 ? 1 : 0); tell('stand', shown === 1 ? 1 : shown === 4 ? 1 : 0); tell('pale', shown === 2 ? 1 : 0); tell('look', [0, 0, 0, shown >= 3 ? 1 : 0]); },
        stand({ lid = 0 } = {}) { tell('lid', lid); },
        destroy() { for (const n of Object.values(nodes)) n.destroy(); for (const b of buffers) b.destroy(); } };
}
