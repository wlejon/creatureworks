// Lull drawn, twice: itself, and itself in the water under it. Its pearls, the skin between them (which is what lights up), its eyes, its veils, its feelers.
//   lull(scene, { count, veils }) -> { nodes, count, bones, pose(M), veil(f), tell(name, value), destroy() }
import { V } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { AT, EYE, held, numbers, pearls, skinOf } from './body.js';

/** What all its shaders share, with the place's (place.js): the sky by which way one looks, the mist, the rings on the water, the light gone down it. */
export const COMMON = `
struct Params { time: f32, white: f32, full: f32, under: f32, star: f32, glass: f32, front: f32, open: f32, cam: vec4<f32>, dir: vec4<f32>, gulp: vec4<f32>, r0: vec4<f32>, r1: vec4<f32>, r2: vec4<f32>, joints: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
const MIST = vec3<f32>(0.052, 0.054, 0.092);
fn sky(d: vec3<f32>) -> vec3<f32> {
    let e = abs(d.y);
    let dawn = 0.5 + 0.5 * dot(normalize(vec3<f32>(d.x, 0.0, d.z) + vec3<f32>(1e-5)), normalize(vec3<f32>(-0.12, 0.0, -1.0)));
    let low = pow(dawn, 5.0);
    var c = mix(vec3<f32>(0.030, 0.046, 0.098), vec3<f32>(0.0035, 0.0070, 0.0260), smoothstep(0.0, 0.50, e));
    c = c + vec3<f32>(0.78, 0.300, 0.120) * exp(-e * 15.0) * low + vec3<f32>(0.130, 0.050, 0.085) * exp(-e * 6.0) * low + vec3<f32>(0.010, 0.030, 0.052) * exp(-e * 3.0) * dawn;
    return c;
}
/** How the water leans at a place: its rings going out. */
fn ring(p: vec2<f32>, r: vec4<f32>) -> vec2<f32> {
    let age = params.time - r.z; if (age <= 0.0) { return vec2<f32>(0.0); }
    let d = p - r.xy; let l = length(d) + 1e-4; let at = 0.42 * age; let u = (l - at) * 5.0;
    return d / l * (r.w * 0.17 * sin(34.0 * (l - at)) * exp(-u * u) * exp(-age * 0.42) / (0.35 + l));
}
fn slope(p: vec2<f32>) -> vec2<f32> {
    let t = params.time;
    let calm = vec2<f32>(sin(p.x * 3.1 + 1.3 * p.y + 0.5 * t) + sin(p.y * 5.3 - 0.7 * t), sin(p.y * 2.7 - p.x + 0.4 * t) + sin(p.x * 4.1 + 0.6 * t)) * 0.0022;
    return calm + ring(p, params.r0) + ring(p, params.r1) + ring(p, params.r2);
}
/** Where a thing under the water is seen to be: shaken by what goes over it, as much as it is far down. */
fn shaken(world: vec3<f32>) -> vec3<f32> {
    if (params.under < 0.5) { return vec3<f32>(0.0); }
    let deep = clamp(-world.y, 0.0, 2.0);
    let eye = params.cam.xyz; let up = clamp(eye.y / max(0.05, eye.y - world.y), 0.0, 1.0);
    let s = slope(mix(eye.xz, world.xz, up));
    return vec3<f32>(s.x, 0.0, s.y) * deep * 1.7;
}
fn misted(c: vec3<f32>, far: f32) -> vec3<f32> { return mix(MIST * 0.8, c, exp(-max(0.0, far - 2.5) * 0.105)); }
/** The light it has drunk, s behind its nose: each swallow going down it, and what stays. */
fn drunk(s: f32) -> f32 {
    var g = 0.0;
    g = g + exp(-pow((s - params.gulp.x) * 9.0, 2.0)) + exp(-pow((s - params.gulp.y) * 9.0, 2.0)) + exp(-pow((s - params.gulp.z) * 9.0, 2.0));
    return 1.25 * g + params.full * smoothstep(params.front + 0.12, params.front - 0.25, s);
}
const LIGHT = vec3<f32>(0.62, 0.92, 1.0);
const WARM = vec3<f32>(1.0, 0.72, 0.42);
/** The colours of a thin film, k its thickness in waves: sea, blue, violet, rose. */
fn film(k: f32) -> vec3<f32> { return vec3<f32>(0.42, 0.50, 0.66) + vec3<f32>(0.36, 0.34, 0.30) * cos(6.2832 * (vec3<f32>(k) + vec3<f32>(0.62, 0.05, 0.86))); }`;

const PEARL = `
module hook;
import mesh;
${COMMON}
@binding(4, 14) var numbers: read_buffer<vec4<f32>>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let a = numbers[(v.uv.x + 0.5) as i32]; o.v0 = a; o.v1 = vec4<f32>(v.rest, v.uv.y);
    let m = shaken(v.world_pos + params.cam.xyz); o.pos = v.pos + m; o.world_pos = v.world_pos + m; return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let up = v.v0.x; let r = v.v0.y; let at = v.v0.z; let f = v.v1.w; let crown = step(0.5, v.v0.w) * step(v.v0.w, 1.5);
    let e = -normalize(v.world_pos); let n = normalize(s.normal); let ne = abs(dot(n, e));
    // Pale under, dusk-blue over; every pearl with a film on it, no two quite as thick.
    var c = mix(vec3<f32>(0.70, 0.66, 0.62), vec3<f32>(0.045, 0.085, 0.190), smoothstep(-0.35, 0.80, up + 0.35 * (r - 0.5)));
    let sheen = film(0.95 * ne + 0.30 * r + 0.55 * up + 0.35 * at);
    c = mix(c, sheen * mix(0.75, 0.42, smoothstep(-0.3, 0.8, up)), 0.55);
    c = mix(c, vec3<f32>(0.80, 0.74, 0.70), 0.7 * crown * smoothstep(0.9, 0.0, f));
    c = c * mix(1.08, 0.42, smoothstep(0.80, 1.0, f));
    o.base_color = c * exp(-max(0.0, v.cam_dist - 2.5) * 0.105);
    o.roughness = 0.24 + 0.14 * r; o.specular = 1.0; o.metallic = 0.15;
    // The sky it stands in, which is most of its light; and the light in it, coming out round each pearl's edge.
    var way = n * (2.0 * dot(n, e)) - e; var nn = n; if (params.under > 0.5) { way.y = -way.y; nn.y = -nn.y; }
    let rim = pow(1.0 - ne, 3.0);
    var lit = c * (sky(vec3<f32>(nn.x, 0.35 * nn.y + 0.12, nn.z)) * (0.75 + 0.55 * nn.y) + vec3<f32>(0.012, 0.018, 0.036)) + sky(way) * step(0.0, way.y) * (0.10 + 0.85 * rim) * (0.5 + sheen);
    let g = drunk(at);
    let glow = mix(LIGHT, WARM, clamp(0.55 * params.full * smoothstep(0.2, 1.9, at) + 0.25 * r, 0.0, 1.0));
    lit = lit + glow * glow * g * (0.035 + 0.32 * smoothstep(0.62, 1.0, f) + 0.20 * crown * (1.0 - f)) * mix(1.0, 0.45, smoothstep(0.0, 0.9, up)) + 0.16 * sheen * c * g;
    o.emissive = misted(lit, v.cam_dist) * params.white;
    return o;
}`;
const SKIN = `
module hook;
import mesh;
${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v1 = vec4<f32>(v.rest, 0.0); let m = shaken(v.world_pos + params.cam.xyz); o.pos = v.pos + m; o.world_pos = v.world_pos + m; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    o.base_color = vec3<f32>(0.010, 0.014, 0.030); o.roughness = 0.7; o.specular = 0.3;
    o.emissive = misted(vec3<f32>(0.004, 0.006, 0.014) + mix(LIGHT, WARM, 0.5 * params.full * smoothstep(0.2, 1.9, -v.v1.z)) * 0.8 * drunk(-v.v1.z), v.cam_dist) * params.white;
    return o;
}`;
const EYES = `
module hook;
import mesh;
${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v1 = vec4<f32>(v.uv, 0.0, 0.0); let m = shaken(v.world_pos + params.cam.xyz); o.pos = v.pos + m; o.world_pos = v.world_pos + m; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let r = length(v.v1.xy); let a = atan2(v.v1.y, v.v1.x);
    let e = -normalize(v.world_pos); let n = normalize(s.normal); let way = n * (2.0 * dot(n, e)) - e;
    // Dark right across but for a thin ring, sea-green, that wakes when it has drunk; the sky and the dawn in it.
    let iris = smoothstep(0.66, 0.74, r) * smoothstep(0.93, 0.84, r) * (0.65 + 0.35 * sin(a * 31.0 + 2.0 * sin(a * 9.0)));
    let g = drunk(0.12);
    o.base_color = vec3<f32>(0.003, 0.004, 0.008); o.roughness = 0.05; o.specular = 1.0;
    var lit = mix(vec3<f32>(0.05, 0.16, 0.17), LIGHT * 0.7, clamp(g, 0.0, 1.0)) * iris + sky(way) * (0.10 + 0.9 * pow(1.0 - max(dot(n, e), 0.0), 4.0)) * step(0.0, way.y);
    lit = lit + vec3<f32>(1.0, 1.0, 0.95) * 0.9 * smoothstep(0.9935, 0.9975, dot(way, normalize(e + vec3<f32>(0.25, 0.75, 0.10)))) + LIGHT * 0.35 * smoothstep(0.975, 0.995, dot(way, normalize(e + vec3<f32>(-0.35, -0.55, 0.0))));
    o.emissive = misted(lit, v.cam_dist) * params.white;
    return o;
}`;
const VEIL = `
module hook;
import mesh;
${COMMON}
// Its joints, all of the act's: [frame][ray][joint] x, y, z. params.joints: the frame, how many rays, how many joints to one, how many frames.
@binding(4, 14) var film_of: read_buffer<f32>;
fn joint(r: i32, k: i32) -> vec3<f32> {
    let R = params.joints.y as i32; let K = params.joints.z as i32; let f = floor(params.joints.x); let row = clamp(r, 0, R - 1) * K + clamp(k, 0, K - 1);
    let i = 3 * ((f as i32) * R * K + row); let j = 3 * (min(f as i32 + 1, params.joints.w as i32 - 1) * R * K + row);
    return mix(vec3<f32>(film_of[i], film_of[i + 1], film_of[i + 2]), vec3<f32>(film_of[j], film_of[j + 1], film_of[j + 2]), params.joints.x - f);
}
fn cubic(t: f32) -> vec4<f32> { let a = t * t; let b = a * t; return vec4<f32>(-0.5 * b + a - 0.5 * t, 1.5 * b - 2.5 * a + 1.0, -1.5 * b + 2.0 * a + 0.5 * t, 0.5 * b - 0.5 * a); }
fn cubic_way(t: f32) -> vec4<f32> { let a = t * t; return vec4<f32>(-1.5 * a + 2.0 * t - 0.5, 4.5 * a - 5.0 * t, -4.5 * a + 4.0 * t + 0.5, 1.5 * a - t); }
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; o.v0 = vec4<f32>(v.uv, v.color.x, v.color.y);
    let down = v.uv.y * (params.joints.z - 1.0); let feeler = v.color.y > 0.5; var p = vec3<f32>(0.0); var a = vec3<f32>(0.0); var b = vec3<f32>(0.0);
    if (feeler) {
        // A ribbon about one chain, its side carried along it from joint to joint.
        let wy = cubic(fract(down)); let ky = floor(down) as i32; var side = vec3<f32>(1.0, 0.0, 0.0);
        for (var q = 0; q < 4; q = q + 1) { p = p + joint(0, ky + q - 1) * wy[q]; }
        for (var q = 0; q <= ky; q = q + 1) { let t = normalize(joint(0, q + 1) - joint(0, q - 1)); side = normalize(side - t * dot(side, t)); }
        b = normalize(joint(0, ky + 1) - joint(0, ky)); side = normalize(side - b * dot(side, b)); a = side;
        p = p + side * ((v.uv.x - 1.0) * (0.0035 + 0.036 * pow(max(0.0, sin(3.14159 * min(1.0, 0.06 + 0.94 * v.uv.y))), 0.7)));
    } else {
        let wx = cubic(fract(v.uv.x)); let dx = cubic_way(fract(v.uv.x)); let wy = cubic(fract(down)); let dy = cubic_way(fract(down)); let kx = floor(v.uv.x) as i32; let ky = floor(down) as i32;
        for (var i = 0; i < 4; i = i + 1) { for (var j = 0; j < 4; j = j + 1) { let g = joint(kx + i - 1, ky + j - 1); p = p + g * (wx[i] * wy[j]); a = a + g * (dx[i] * wy[j]); b = b + g * (wx[i] * dy[j]); } }
    }
    var n = cross(a, b); n = n / max(length(n), 1e-9); if (params.under > 0.5) { p.y = -p.y; n.y = -n.y; }
    let world = v.world_pos + (p - v.pos); let m = shaken(world + params.cam.xyz); o.pos = p + m; o.world_pos = world + m; o.normal = n; return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let x = v.v0.x; let y = v.v0.y; let at = 2.2 * v.v0.z; let feeler = v.v0.w;
    let e = -normalize(v.world_pos); let n = normalize(s.normal); let ne = abs(dot(n, e));
    let g = drunk(at + 0.55 * y) ;
    var lit = vec3<f32>(0.0); var a = 0.0;
    if (feeler > 0.5) {
        // A feeler: a stem, and barbs off it both ways, each lying forward.
        let w = abs(x - 1.0); let row = y * 74.0 - w * 3.4;
        let barb = smoothstep(0.50, 0.22, abs(fract(row) - 0.5) * (1.0 + 0.3 * w)) * smoothstep(1.0, 0.86, w + 0.10 * h31(vec3<f32>(floor(row), step(1.0, x), 3.0)));
        let stem = smoothstep(0.13, 0.07, w);
        a = max(stem, 0.85 * barb);
        lit = mix(vec3<f32>(0.62, 0.60, 0.66), film(0.4 + 0.6 * y), 0.5) * (sky(vec3<f32>(n.x, 0.2, n.z)) * 1.1 + vec3<f32>(0.02, 0.025, 0.045)) + LIGHT * g * (0.35 * stem + 0.18 * barb) + WARM * 0.5 * params.full * smoothstep(0.8, 1.0, y);
    } else {
        // Its rays, and between them finer ones that begin farther out; a web between, drawn back from its edge.
        let u = abs(fract(x + 0.5) - 0.5); let u2 = abs(fract(x) - 0.5);
        let ray = smoothstep(0.075, 0.025, u) ; let fine = smoothstep(0.050, 0.015, u2) * smoothstep(0.30, 0.55, y);
        let u4 = abs(fract(x * 2.0) - 0.5); let hair = smoothstep(0.06, 0.02, u4) * smoothstep(0.55, 0.8, y) * 0.6;
        let lace = 1.0 - 0.060 * pow(2.0 * u, 1.6) - 0.035 * pow(1.0 - 2.0 * u2, 2.0) - 0.05 * h31(vec3<f32>(floor(x + 0.5), 7.0, 1.0));
        let edge = smoothstep(lace, lace - 0.018, y);
        let k = 1.35 * ne + 0.85 * y + 0.35 * v.v0.z + 0.15 * n3(vec3<f32>(x * 0.7, y * 5.0, 1.0));
        let c = film(k);
        // Moons in a row along it, a ring in each.
        let m = vec2<f32>((fract(x / 4.0) - 0.5) * 4.0, (y - 0.80) * 13.0); let l = length(m); let moon = smoothstep(0.95, 0.80, l); let ringed = smoothstep(0.22, 0.10, abs(l - 0.62)); let pupil = smoothstep(0.34, 0.26, l);
        var web = mix(mix(vec3<f32>(0.035, 0.060, 0.200), vec3<f32>(0.050, 0.330, 0.400), smoothstep(0.05, 0.55, y)), vec3<f32>(0.560, 0.200, 0.420), smoothstep(0.55, 0.98, y));
        web = mix(web, c, 0.50);
        web = mix(web, vec3<f32>(0.020, 0.030, 0.110), 0.75 * moon) + vec3<f32>(0.85, 0.62, 0.30) * ringed * moon * 0.7 + vec3<f32>(0.30, 0.75, 0.80) * pupil * 0.5;
        // Lit from behind by whatever stands behind it, more where one looks along it.
        let behind = sky(-e * vec3<f32>(1.0, 0.0, 1.0) + vec3<f32>(0.0, 0.06, 0.0)); var nn = n; if (params.under > 0.5) { nn.y = -nn.y; }
        let light = 1.9 * behind + 0.9 * sky(vec3<f32>(nn.x, 0.25, nn.z)) + vec3<f32>(0.020, 0.026, 0.050);
        let bones = max(ray, max(fine, hair));
        lit = web * light * (1.0 + 1.1 * (1.0 - ne)) + mix(c, vec3<f32>(0.8, 0.8, 0.85), 0.4) * light * 0.8 * bones + vec3<f32>(0.75, 0.45, 0.35) * light * smoothstep(lace - 0.05, lace - 0.01, y);
        let glow = mix(LIGHT, WARM, smoothstep(0.25, 0.95, y));
        lit = lit + glow * glow * g * (0.42 * bones * (1.1 - 0.6 * y) + 0.10 * c + 0.40 * (ringed * moon + pupil) + 0.22 * smoothstep(lace - 0.04, lace - 0.01, y));
        a = clamp(0.16 + 0.30 * smoothstep(0.30, 0.0, y) + 0.42 * pow(1.0 - ne, 1.6) + 0.45 * bones + 0.30 * moon + 0.25 * smoothstep(lace - 0.05, lace, y) + 0.15 * g, 0.0, 1.0) * edge;
    }
    o.base_color = vec3<f32>(0.0); o.specular = 0.06; o.roughness = 0.4; o.alpha = a * exp(-max(0.0, v.cam_dist - 6.0) * 0.03);
    o.emissive = misted(lit, v.cam_dist) * params.white;
    return o;
}`;

/** One veil's sheet, finer than its joints: `across` parts between two rays, `down` between two joints; and where its joints are all through the act, from which VEIL lays it. */
function sheet(veil) {
    const { R, K, film } = veil, feeler = veil.feeler, across = feeler ? 1 : 4, down = 2, X = feeler ? 3 : (R - 1) * across + 1, Y = (K - 1) * down + 1, n = X * Y, P = new Float32Array(3 * n), N = new Float32Array(3 * n), U = new Float32Array(2 * n), C = new Float32Array(4 * n), I = [];
    for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) { const k = i * Y + j, r = i / across, s = feeler ? veil.rays[0].s : veil.rays[Math.min(R - 1, Math.floor(r))].s + (r % 1) * ((veil.rays[Math.min(R - 1, Math.floor(r) + 1)].s) - veil.rays[Math.min(R - 1, Math.floor(r))].s); U.set([feeler ? i : r, j / (Y - 1)], 2 * k); C.set([s / 2.2, feeler ? 1 : 0, 0, 1], 4 * k); P.set([0.01 * i, 0, 0.01 * j], 3 * k); N[3 * k + 1] = 1; if (i + 1 < X && j + 1 < Y) I.push(k, k + 1, k + Y, k + 1, k + Y + 1, k + Y); }
    // (At rest it reaches from corner to corner of all the room it takes in the act, over the water and under: by that it is judged to be in sight or not.)
    let far = 1; for (const x of film) far = Math.max(far, Math.abs(x)); P.fill(-far, 0, 3); P.fill(far, 3 * (n - 1), 3 * n);
    return { P, N, U, C, I: new Uint32Array(I), joints: bro.kernel.createBuffer(film) };
}

export function lull(scene, { round = 12, veils = [] } = {}) {
    const { plain, hide } = kept('lull_hide', ['creatures/lull/body.js', 'bodies/hide.js', 'bodies/vec.js'], () => { const plain = skinOf(), h = pearls(plain, { round }); return { plain, hide: { ...h, pieces: h.pieces.map(({ p, kind }) => ({ p, kind })) } }; }, String(round)), dyes = bro.kernel.createBuffer(numbers(hide)), nodes = {}, under = [];
    const uniforms = (u) => ({ time: 0, white: 1, full: 0, under: u, star: 1, glass: 1, front: 0, open: 0, cam: [0, 0, 0, 0], dir: [0, 1, 0, 0], gulp: [-9, -9, -9, 0], r0: [0, 0, 1e6, 0], r1: [0, 0, 1e6, 0], r2: [0, 0, 1e6, 0], joints: [0, 1, 1, 1] });
    // Its eyes.
    const E = { P: [], N: [], U: [], W: [], B: [], I: [] }; for (const s of [1, -1]) { const at = [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way = V.unit([0.93 * s, 0.10, 0.34]), side = V.unit(V.cross([0, 1, 0], way)), up = V.cross(way, side), from = E.P.length / 3, K = 36; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const a = i / K * 0.6 * Math.PI, g = j / K * 6.2832, d = V.add(V.mul(way, Math.cos(a)), V.mul(V.add(V.mul(side, Math.cos(g)), V.mul(up, Math.sin(g))), Math.sin(a))); E.P.push(...V.add(at, V.mul(d, EYE.r))); E.N.push(...d); E.U.push(Math.sin(a) * Math.cos(g), Math.sin(a) * Math.sin(g)); E.W.push(1, 0, 0, 0); E.B.push(0, 0, 0, 0); if (i < K && j < K) { const q = from + i * (K + 1) + j, r = q + K + 1; E.I.push(q, r, q + 1, q + 1, r, r + 1); } } }
    const sheets = veils.map(sheet);
    for (const u of [0, 1]) {
        const add = (name, node, module) => { node.setShader({ module, file: `lull_${name}.bk`, uniforms: uniforms(u) }); node.frustumCulled = false; nodes[u ? `${name} below` : name] = node; if (u) under.push(node); return node; }, base = { metallic: 0, color: [1, 1, 1], twoSided: true, castsShadow: false };
        add('skin', scene.createSkinnedMesh({ name: 'lull skin', mesh: new Mesh({ positions: plain.P, normals: plain.N, indices: plain.I }), skin: held(plain.W, plain.B), ...base, roughness: 0.7 }), SKIN);
        add('pearls', scene.createSkinnedMesh({ name: 'lull pearls', mesh: new Mesh({ positions: hide.P, normals: hide.N, uvs: hide.U, indices: hide.I }), skin: held(hide.W, hide.B), ...base, roughness: 0.3 }), PEARL).setShaderBuffer('numbers', dyes);
        add('eyes', scene.createSkinnedMesh({ name: 'lull eyes', mesh: new Mesh({ positions: new Float32Array(E.P), normals: new Float32Array(E.N), uvs: new Float32Array(E.U), indices: new Uint32Array(E.I) }), skin: held(new Float32Array(E.W), new Uint32Array(E.B)), ...base, roughness: 0.05 }), EYES);
        sheets.forEach((q, i) => add(`veil ${veils[i].name}`, scene.createMesh({ name: `lull ${veils[i].name}`, positions: q.P, normals: q.N, uvs: q.U, colors: q.C, indices: q.I, ...base, roughness: 0.4, alphaCutoff: 0.02, alphaToCoverage: true }), VEIL).setShaderBuffer('film_of', q.joints)); }
    const L = new Float32Array(16 * AT.length);
    return { nodes, count: hide.count, pieces: hide.pieces, bones: AT.length, plain,
        pose(M) { for (let i = 0; i < M.length; i++) L[i] = i % 4 === 1 ? -M[i] : M[i]; for (const k of ['skin', 'pearls', 'eyes']) { nodes[k].setSkinningMatrices(M); nodes[`${k} below`].setSkinningMatrices(L); } },
        veil(f) { for (const { name, R, K, film } of veils) for (const k of [`veil ${name}`, `veil ${name} below`]) nodes[k].setShaderUniform('joints', [f, R, K, film.length / (3 * R * K)]); },
        tell(name, value) { for (const n of Object.values(nodes)) n.setShaderUniform(name, value); },
        destroy() { for (const k of Object.values(nodes)) k.destroy(); for (const b of [dyes, ...sheets.map((q) => q.joints)]) b.destroy?.(); } };
}
