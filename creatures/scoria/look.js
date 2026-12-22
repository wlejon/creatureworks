// Scoria drawn: her plain skin, the scales on it, the skin of her wings, her horns, claws and teeth, her eyes, the inside of her mouth. All of one set of bones.
//   scoria(scene, { cell, close, round }) -> { nodes, count, bones, plain, pose(matrices, { blink, loads: how full of air each wing is, left and right: -1 .. 1 }), tell(name, value), show(k), destroy() }
//     tell: glow (how hot her throat is: 0 .. 1), wave (how far up it the heat has come: 0 her belly .. 1 her chin), ash (how much lies on her: 0 .. 1), time (s), white (what is as bright as white paper here)
import { LID, eyeballs, joined, lidAxis, lids, rims } from '../../bodies/eyes.js';
import { kept } from '../../bodies/kept.js';
import { V, about, mul as times, smooth } from '../../bodies/vec.js';
import { AT, EYE, LARGE, LIPS, NAMES, NECK, OF, horn, lipAt, skinOf, webs } from './body.js';
import { heldBy } from '../../bodies/plain.js';
import { WEBS } from '../../bodies/webs.js';
import { CORNER, atLip, below, painted, scales, tones } from './hide.js';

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
struct Params { glow: f32, wave: f32, ash: f32, time: f32, white: f32 }
@binding(4, 0) var params: uniform<Params>;
${NOISE}
/** How hot it is at a place: heat its own share, up how far up her throat; it comes up as a wave and flickers like coals under a draught. */
fn hot(heat: f32, up: f32, p: vec3<f32>) -> f32 {
    let near = up - params.wave; let come = smoothstep(0.10, -0.22, near) * (0.40 + 0.60 * exp(-near * near * 22.0));
    return heat * come * params.glow * (0.55 + 0.9 * n3(p * 7.0 + vec3<f32>(0.0, -1.7 * params.time, 0.9 * params.time)));
}
/** The colour of heat: 0 dark .. 1 yellow. */
fn coal(k: f32) -> vec3<f32> { return vec3<f32>(1.0, 0.17, 0.020) * k + vec3<f32>(1.0, 0.45, 0.10) * k * k * 1.3; }`;
const NOW = { glow: 0, wave: 0.6, ash: 0, time: 0, white: 10000 }, ONE = new Float32Array(16 * NAMES.length).map((_, i) => (i % 16 % 5 ? 0 : 1));

const SCALE = `${COMMON}
@binding(4, 14) var tones: read_buffer<vec4<f32>>;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let i = (v.uv.x + 0.5) as i32; o.v0 = tones[2 * i]; o.v1 = tones[2 * i + 1]; o.v2 = vec4<f32>(v.rest, v.uv.y); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let f = v.v2.w; let r = v.v0.w; let p = v.v2.xyz; let kind = v.v1.w; let near = 1.0 - smoothstep(4.0, 11.0, v.cam_dist);
    let g = n3(p * 620.0) - 0.5; let grain = n3(p * 170.0); let scute = step(0.5, kind) * step(kind, 1.5);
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
    c = mix(c, vec3<f32>(0.138, 0.127, 0.121) * (0.66 + 0.68 * n3(p * 90.0)), (0.70 + 0.26 * smoothstep(0.35, 0.65, n3(p * 55.0 + vec3<f32>(5.0)))) * lies); o.roughness = mix(o.roughness, 0.95, lies); o.specular = o.specular * (1.0 - 0.9 * lies);
    o.base_color = c; o.subsurface = 0.05;
    o.normal = normalize(s.normal + (vec3<f32>(n3(p * 420.0), n3(p * 420.0 + vec3<f32>(31.0)), n3(p * 420.0 + vec3<f32>(67.0))) - vec3<f32>(0.5)) * (0.22 + 0.5 * lies) * near);
    // Heat, from between them.
    let h = hot(v.v1.x, v.v1.y, p); let seam = smoothstep(0.60, 1.0, f);
    o.emissive = coal(h * (0.10 + 1.0 * seam * seam)) * params.white * 0.55;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.sky_visibility = min(o.sky_visibility, mix(1.0, 0.25, smoothstep(0.66, 1.0, v.v2.w))); return o; }`;
const SKIN = `${COMMON}
/** The nearest of the pebbles a place is among: the way to its middle, and how far. */
fn pebble(q: vec3<f32>) -> vec4<f32> {
    let i = floor(q); let f = fract(q); var best = vec4<f32>(0.0, 0.0, 0.0, 9.0);
    for (var a = -1; a <= 1; a = a + 1) { for (var b = -1; b <= 1; b = b + 1) { for (var c = -1; c <= 1; c = c + 1) {
        let o = vec3<f32>(a as f32, b as f32, c as f32); let k = i + o; let d = o + vec3<f32>(0.5) + 0.7 * (vec3<f32>(h31(k), h31(k + vec3<f32>(17.0)), h31(k + vec3<f32>(41.0))) - vec3<f32>(0.5)) - f; let l = length(d); if (l < best.w) { best = vec4<f32>(d, l); }
    } } }
    return best;
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; o.v1 = vec4<f32>(v.rest, v.uv.x); o.v2 = vec4<f32>(v.uv.y, 0.0, 0.0, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v1.xyz; let g = n3(p * 240.0); let w = n3(p * vec3<f32>(60.0, 60.0, 60.0));
    // (Pebbled, finer than any scale: where a groin or an armpit is drawn wide, this is what shows between them.)
    let b = pebble(p * 88.0); let dome = smoothstep(0.62, 0.12, b.w);
    o.base_color = v.v0.xyz * (0.72 + 0.56 * g) * (0.8 + 0.4 * w) * (0.45 + 2.5 * dome); o.roughness = 0.60 + 0.2 * g; o.specular = 0.6; o.subsurface = 0.1;
    let near = 1.0 - smoothstep(4.0, 11.0, v.cam_dist);
    o.normal = normalize(s.normal + (vec3<f32>(n3(p * 150.0), n3(p * 150.0 + vec3<f32>(31.0)), n3(p * 150.0 + vec3<f32>(67.0))) - vec3<f32>(0.5)) * 0.3 * near - b.xyz * 1.3 * near);
    o.emissive = coal(1.25 * hot(v.v1.w, v.v2.x, p)) * params.white * 0.55;
    return o;
}`;
const WEB = `${COMMON}
${WEBS}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v; let w = web(v.uv, v.color, params.time); o.world_pos = v.world_pos + (w.pos - v.pos); o.pos = w.pos; o.normal = w.normal; o.v0 = vec4<f32>(v.uv, w.wide, w.shut); o.v1 = vec4<f32>(v.rest, 0.0); return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let q = v.v0.xy; let p = v.v1.xyz; let wide = v.v0.z; let m = min(q.x, 1.0 - q.x) * wide; let near = 1.0 - smoothstep(6.0, 18.0, v.cam_dist);
    // Vessels: off each rib, slanting out toward the free edge and forking; the finer the farther. Fine creases across, where it folds.
    let bend = 0.16 * (n3(vec3<f32>(p.xz * 5.0, 1.0)) - 0.5) + 0.05 * (n3(vec3<f32>(p.xz * 19.0, 4.0)) - 0.5);
    let a = q.y * 9.0 - 1.6 * m * 3.0 + 6.0 * bend; let thick1 = 0.040 * smoothstep(0.30, 0.0, m) + 0.010; let v1 = smoothstep(thick1, 0.25 * thick1, abs(fract(a) - 0.5) * 0.9);
    let a2 = q.y * 25.0 + 3.5 * m * 3.0 + 14.0 * bend; let v2 = smoothstep(0.085, 0.02, abs(fract(a2) - 0.5)) * smoothstep(0.02, 0.10, m);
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
    o.base_color = c * vec3<f32>(1.0, 0.74, 0.70); o.roughness = 0.56 + 0.14 * fine; o.specular = 0.10; o.leaf = 1.0; o.subsurface = 0.46 * thin * (1.0 - 0.85 * v1) * (1.0 - 0.45 * v2) * (1.0 - lies);
    let rough = (vec3<f32>(n3(p * 85.0), n3(p * 85.0 + vec3<f32>(31.0)), n3(p * 85.0 + vec3<f32>(67.0))) - vec3<f32>(0.5)) * 0.10 * near;
    // (Not where the sun only grazes it: a shadow is looked for a little off the side the sun is on, and grain that turns that side about from place to place breaks the shadow into flakes.)
    o.normal = normalize(s.normal + rough * smoothstep(0.06, 0.30, abs(dot(s.normal, ${WGSL(SUN)}))));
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
    o.normal = normalize(s.normal + (vec3<f32>(g, k, g) - vec3<f32>(0.5)) * 0.16);
    return o;
}`;
const WET = `${COMMON}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = v.color; o.v1 = vec4<f32>(v.uv, 0.0, 0.0); o.v2 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let uv = v.v1.xy * select(v.v1.x > 1.5, 1.0, 0.74); let p = v.v2.xyz; let k = n3(p * 90.0);
    o.base_color = v.v0.xyz * (0.7 + 0.6 * k); o.roughness = 0.30; o.specular = 0.8; o.subsurface = 0.5;
    if (uv.x > 5.0) { // (Her mouth: lit from down her throat when she is hot.)
        o.emissive = coal(params.glow * smoothstep(0.55, 1.0, params.wave) * v.v0.w * (0.5 + 0.8 * n3(p * 9.0 - vec3<f32>(0.0, 0.0, 3.0 * params.time)))) * params.white * 0.9; return o;
    }
    if (uv.x > 1.5) { // A lid: skin, small-scaled, dark at its rim.
        let q = vec2<f32>((uv.x - 2.0) * 2.5, uv.y); let cell = n3(p * 330.0); o.base_color = mix(vec3<f32>(0.046, 0.034, 0.034), vec3<f32>(0.010, 0.008, 0.009), smoothstep(0.80, 0.97, length(q))) * (0.6 + 0.8 * cell); o.roughness = 0.5; o.subsurface = 0.1;
        o.normal = normalize(s.normal + (vec3<f32>(cell, n3(p * 330.0 + vec3<f32>(9.0)), k) - vec3<f32>(0.5)) * 0.8);
        // (Where it meets the ball it is wet, and bare of scales.)
        let wet = smoothstep(0.80, 0.97, q.x) * step(abs(uv.y), 0.001); o.base_color = mix(o.base_color, vec3<f32>(0.10, 0.035, 0.030), 0.8 * wet); o.roughness = mix(o.roughness, 0.10, wet); o.specular = mix(o.specular, 1.0, wet); o.normal = normalize(mix(o.normal, s.normal, wet)); return o;
    }
    // An eye: molten gold, streaked; a slit; and it gives back the sky.
    let r = length(uv); let a = atan2(uv.y, uv.x); let streak = 0.55 * n3(vec3<f32>(a * 9.0, r * 5.0, 1.0)) + 0.45 * n3(vec3<f32>(a * 30.0, r * 12.0, 4.0));
    var iris = mix(vec3<f32>(0.340, 0.070, 0.006), vec3<f32>(0.980, 0.520, 0.060), streak); iris = mix(vec3<f32>(1.0, 0.78, 0.22), iris, smoothstep(0.08, 0.42, r)); iris = mix(iris, vec3<f32>(0.060, 0.012, 0.004), smoothstep(0.50, 0.72, r));
    // (It lies in a bowl behind a clear front: dark under the lid, light gathered in its lower half, a dark ring where the front ends, folds standing round the slit.)
    let slit = length(vec2<f32>(uv.x / 0.085, uv.y / 0.52)); let folds = 0.55 + 0.9 * n3(vec3<f32>(a * 15.0, r * 3.0, 8.0)); let bowl = mix(1.35, 0.16, smoothstep(-0.42, 0.42, uv.y)) * (1.0 - 0.8 * smoothstep(0.42, 0.66, r));
    let c = mix(vec3<f32>(0.002), iris * folds, smoothstep(0.80, 1.10, slit)) * bowl;
    o.base_color = c * 0.75; o.roughness = 0.035; o.specular = 1.0; o.subsurface = 0.3; o.emissive = c * params.white * (0.010 + 0.24 * params.glow);
    // What it gives back: the light sky over a dark edge of land, bent small in it, and the sun.
    let e = -normalize(v.world_pos); let n = normalize(v.normal); let ne = max(dot(n, e), 0.0); let back = n * (2.0 * dot(n, e)) - e; let mirror = 0.10 + 0.6 * pow(1.0 - ne, 4.0); let across = normalize(vec3<f32>(e.z, 0.0, -e.x)); let gleam = vec2<f32>(dot(back, across) - 0.34, back.y - e.y + 0.14);
    let sky = mix(vec3<f32>(0.030, 0.022, 0.024), mix(vec3<f32>(1.10, 0.66, 0.42), vec3<f32>(0.20, 0.30, 0.55), smoothstep(0.05, 0.60, back.y)), smoothstep(-0.03, 0.05, back.y + 0.05 * (n3(back * 9.0) - 0.5)));
    o.emissive = o.emissive + (sky * mirror + vec3<f32>(1.0, 0.84, 0.66) * 3.5 * smoothstep(0.13, 0.06, length(gleam * vec2<f32>(1.0, 0.7)))) * params.white;
    return o;
}`;

/** The skin parted along her lips; the inside of her mouth, a roof and a floor, each hung from its lip and meeting at the back, and her tongue; her teeth along both. */
function parted({ P, N, I, W, B }) {
    const n = P.length / 3, low = new Uint8Array(n), at = (v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]; for (let v = 0; v < n; v++) low[v] = below(at(v));
    const J = []; for (let t = 0; t < I.length; t += 3) { const k = low[I[t]] + low[I[t + 1]] + low[I[t + 2]]; if (k === 0 || k === 3 || [0, 1, 2].some((e) => !atLip(at(I[t + e])))) J.push(I[t], I[t + 1], I[t + 2]); }
    // (Between her scales the skin is of their colour, darker; along her fingers it is all there is.)
    const C = new Float32Array(4 * n), U = new Float32Array(2 * n); for (let v = 0; v < n; v++) { const finger = /^(f[LR]|hand)/.test(NAMES[B[4 * v]]), [c, heat, up] = tones(at(v), finger || /^(arm|upper)/.test(NAMES[B[4 * v]]) ? 'wing' : /^([FH][LR]|toe)/.test(NAMES[B[4 * v]]) ? 'leg' : 'body', 0.5); C.set([...(finger ? [0.050, 0.024, 0.022] : V.mul(c, 0.16)), 1], 4 * v); U[2 * v] = heat; U[2 * v + 1] = up; }
    const END = LIPS.at(-1)[0] - 0.012, wide = (z) => { let x = 0, many = 0; for (let v = 0; v < n; v++) if (P[3 * v] > 0 && N[3 * v] > 0.15 && Math.abs(P[3 * v + 2] - z) < 0.012 && Math.abs(P[3 * v + 1] - lipAt(z)) < 0.014) { x += P[3 * v]; many++; } return many ? x / many : 0; }, Z = Array.from({ length: 31 }, (_, i) => { const z = CORNER + 0.004 + (END - CORNER) * (1 - (1 - i / 30) ** 1.5); return [z, Math.max(0.010, wide(z) - 0.007)]; });
    const E = { P: [], N: [], C: [], U: [], W: [], B: [], I: [] }, M = 18, vert = (p, q, c, bone, deep) => { E.P.push(...p); E.N.push(...V.unit(q)); E.C.push(...c, deep); E.U.push(9, 9); E.W.push(1, 0, 0, 0); E.B.push(bone, 0, 0, 0); }, grid = (from, rows) => { for (let i = 0; i + 1 < rows; i++) for (let k = 0; k < M; k++) { const a = from + i * (M + 1) + k, d = a + M + 1; E.I.push(a, d, a + 1, a + 1, d, d + 1); } };
    for (const up of [1, 0]) { const from = E.P.length / 3; for (const [z, x] of Z) for (let k = 0; k <= M; k++) { const rim = k === 0 || k === M, u = rim ? (k ? 1 : -1) : (2 * (k - 1) / (M - 2) - 1) * (1 - 0.008 / Math.max(0.016, x)), dome = rim ? 0 : 1 - u * u, back = smooth(CORNER, CORNER + 0.10, z), arch = (up ? 1 : -1) * (rim ? 0.016 : 0.036 * dome + 0.003), red = 0.10 + 0.90 * smooth(CORNER, CORNER + 0.24, z); vert([x * u, lipAt(z) + arch * back, z], [-u * 0.5, up ? -0.85 : 0.85, 0], [0.30 * red, 0.075 * red, 0.070 * red], up ? OF.head : OF.jaw, 1 - smooth(CORNER, CORNER + 0.42, z)); } grid(from, Z.length); }
    { const from = E.P.length / 3, K = 24; for (let i = 0; i <= K; i++) for (let j = 0; j <= M; j++) { const u = i / K, z = CORNER + 0.02 + (END - 0.09 - CORNER) * u, a = 2 * Math.PI * j / M, w = 0.036 * Math.sqrt(Math.max(0, 1 - u ** 5)) * (1 - 0.35 * u), t = 0.013 * (1 - 0.6 * u) * Math.sqrt(Math.max(0, 1 - u ** 8)), y = lipAt(z) - 0.024 + 0.016 * u * u, groove = 0.004 * Math.exp(-(((Math.cos(a) * w) / 0.007) ** 2)) * (Math.sin(a) > 0 ? 1 : 0); vert([w * Math.cos(a), y + t * Math.sin(a) - groove, z], [Math.cos(a) * t, Math.sin(a) * w, i === K ? 1 : 0], [0.26, 0.050, 0.055], OF.jaw, 0.5 * (1 - u)); } grid(from, K + 1); }
    // Teeth: a row in each lip, those behind her nose and at her jaw's end long, set just inside the scales; the lower ones between the upper.
    const T = { P: [], N: [], U: [], W: [], B: [], I: [] }, S = 8, cone = (root, way, long, r, bone) => { const from = T.P.length / 3, side = V.unit(V.cross(way, [0, 0, 1])), fore = V.cross(side, way), Q = 7; for (let i = 0; i <= Q; i++) for (let j = 0; j <= S; j++) { const u = i / Q, a = 2 * Math.PI * j / S, w = r * (1 - u) ** 0.75, d = V.add(V.mul(side, Math.cos(a)), V.mul(fore, Math.sin(a))), c = V.add(root, V.add(V.mul(way, long * u), [0, 0, -0.35 * long * u * u])); T.P.push(...V.add(c, V.mul(d, Math.max(w, 0.0003)))); T.N.push(...V.unit(V.add(d, V.mul(way, 0.35)))); T.U.push(u, 2); T.W.push(1, 0, 0, 0); T.B.push(bone, 0, 0, 0); if (i < Q && j < S) { const g = from + i * (S + 1) + j, h = g + S + 1; T.I.push(g, g + 1, h, g + 1, h + 1, h); } } };
    const at2 = (z) => { let i = 0; while (i < Z.length - 2 && z > Z[i + 1][0]) i++; const u = (z - Z[i][0]) / (Z[i + 1][0] - Z[i][0]); return Z[i][1] + (Z[i + 1][1] - Z[i][1]) * Math.min(1, u); };
    for (const s of [1, -1]) for (const up of [1, -1]) for (let z = CORNER + 0.13 + (up > 0 ? 0 : 0.014), k = 0; z < END - 0.012; k++) { const f = (z - CORNER) / (END - CORNER), long = (0.020 + 0.014 * Math.abs(Math.sin(2.4 * k + 1)) + 0.034 * Math.exp(-(((f - 0.86) / 0.07) ** 2)) + 0.016 * Math.exp(-(((f - 0.55) / 0.08) ** 2))) * (up > 0 ? 1 : 0.85), x = at2(z) - 0.007; cone([s * x, lipAt(z) + 0.010 * up, z], V.unit([0.10 * s, -up, 0.05]), long + 0.010, 0.0052 + 0.09 * long, up > 0 ? OF.head : OF.jaw); z += 0.021 + 0.25 * long; }
    return { skin: { P, N, C, U, I: new Uint32Array(J), W, B }, mouth: E, teeth: T };
}
const typed = (E) => ({ P: new Float32Array(E.P), N: new Float32Array(E.N), U: new Float32Array(E.U), W: new Float32Array(E.W), B: new Uint32Array(E.B), I: new Uint32Array(E.I) });
export const FROM = ['creatures/scoria/body.js', 'creatures/scoria/hide.js', 'bodies/hide.js', 'bodies/vec.js'];

/** Her skin and her scales, kept: made anew they take a minute and more. */
export const covering = ({ cell = 0.0120, close = 0.8, round = 13 } = {}) => kept('scoria_hide', FROM, () => { const t = Date.now(), plain = skinOf(cell), s = Date.now(), h = scales(plain, { close, round }); console.log(`SCORIA her skin was made in ${s - t} ms, her scales in ${Date.now() - s} ms`); return { plain, hide: { count: h.count, P: h.P, N: h.N, U: h.U, I: h.I, W: h.W, B: h.B, pieces: h.pieces.map(({ p, n, r, kind }) => ({ p, n, r, kind })) } }; }, JSON.stringify([cell, close, round]));

export function scoria(scene, how) {
    const { plain, hide } = covering(how);
    const { skin, mouth, teeth } = parted(plain), held = heldBy(NAMES.length), nodes = {}, dyes = bro.kernel.createBuffer(painted(hide));
    const put = (name, m, module, more = {}) => { const node = nodes[name] = scene.createSkinnedMesh({ name: `scoria ${name}`, mesh: new Mesh({ positions: m.P, normals: m.N, uvs: m.U, indices: m.I, ...(m.C ? { colors: m.C } : {}), ...(m.A ? { tangents: m.A } : {}) }), skin: held(m.W, m.B), metallic: 0, roughness: 0.6, color: [1, 1, 1], vertexColorTint: true, subsurface: 0.1, twoSided: true, ...more }); node.setShader({ module, file: `scoria_${name}.bk`, uniforms: NOW }); return node; };
    put('skin', skin, SKIN); put('scales', hide, SCALE).setShaderBuffer('tones', dyes);
    const web = webs(), ribs = bro.kernel.createBuffer(web.fold(ONE)); { const n = nodes.web = scene.createMesh({ name: 'scoria web', positions: web.P, normals: web.N, uvs: web.U, colors: web.C, indices: web.I, metallic: 0, roughness: 0.6, color: [1, 1, 1], vertexColorTint: true, subsurface: 0.1, twoSided: true }); n.setShader({ module: WEB, file: 'scoria_web.bk', uniforms: NOW }); n.setShaderBuffer('ribs', ribs); n.cullMargin = 300; }
    put('horn', joined(typed(horn()), typed(teeth)), HORN);
    const E = [1, -1].map((s) => ({ at: [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: EYE.r, much: 0.60, bone: OF.head })), wet = joined(joined(joined(typed(mouth), eyeballs(E, 34)), rims(E)), lids(E.map((e, i) => ({ ...e, reach: 0.40, bone: OF[i ? 'lidR' : 'lidL'] }))));
    put('wet', { ...wet, C: new Float32Array(wet.P.length / 3 * 4).map((_, i) => mouth.C[i] ?? 1) }, WET, { flesh: true, subsurface: 0.4 });
    const axes = E.map((e) => lidAxis(e.way)), M = new Float32Array(16 * NAMES.length), all = Object.values(nodes); let shown = 0;
    return {
        nodes, count: hide.count, bones: NAMES.length, plain, pieces: hide.pieces,
        /** k: how far her lids are shut (its part under 1); 1 and over: hot. */
        show(k) { shown = k % 1; this.pose(ONE); this.tell('white', 30000); this.tell('glow', k >= 1 ? 1 : 0); this.tell('wave', 1); },
        // (high: over the clouds there is nothing under her wings for them to shade but herself, and skin that the sun goes along shades itself in grains.)
        pose(m, { blink = shown, loads = [0, 0], high = false } = {}) {
            nodes.web.castsShadow = !high;
            M.set(m); for (const [i, k] of ['lidL', 'lidR'].entries()) { const o = 16 * OF[k], h = 16 * OF.head, H = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => m[h + 4 * c + r])), q = times(H, about(axes[i], LID * (0.80 * blink + 0.20))), c = E[i].at, p = [0, 1, 2].map((r) => m[h + 12 + r] + H[3 * r] * c[0] + H[3 * r + 1] * c[1] + H[3 * r + 2] * c[2] - (q[3 * r] * c[0] + q[3 * r + 1] * c[1] + q[3 * r + 2] * c[2])); for (let r = 0; r < 3; r++) { for (let e = 0; e < 3; e++) M[o + 4 * e + r] = q[3 * r + e]; M[o + 12 + r] = p[r]; } }
            for (const n of all) if (n !== nodes.web) n.setSkinningMatrices(M); ribs.write(web.fold(M, loads));
        },
        // (From the shot over the cloud on, that begins at 37.55 s in show.js, none falls on her wings either: the sun goes along them there, and what shades them comes and goes in hard-edged stains as they beat.)
        tell(name, value) { if (name === 'time') nodes.web.receivesShadow = value < 37.55; for (const n of all) n.setShaderUniform(name, value); },
        destroy() { for (const n of all) n.destroy(); dyes.destroy?.(); ribs.destroy?.(); },
    };
}
void AT; void LARGE; void NECK;
