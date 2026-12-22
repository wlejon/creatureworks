// How the wood's things take the light: the engine's shader hooks, as text.
const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
/** Three looks at n3, less a half: a way to tip a surface by. */
fn tip3(p: vec3<f32>) -> vec3<f32> { return vec3<f32>(n3(p), n3(p + vec3<f32>(40.0, 3.0, 11.0)), n3(p + vec3<f32>(7.0, 80.0, 29.0))) - vec3<f32>(0.5); }`;
const HEAD = `
module hook;
import mesh;
${NOISE}`;
/** Black leaf mould, crumbs and bits of twig in it, moss where it has lain; dug open it is bare and damp. Its vertex colour: how bare, how wet. */
export const EARTH = `${HEAD}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.pos, 0.0); o.v1 = v.color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let near = 1.0 - smoothstep(2.0, 7.0, v.cam_dist); let bare = clamp(v.v1.x, 0.0, 1.0); let wet = clamp(v.v1.y, 0.0, 1.0);
    let a = n3(p * 9.0) * 0.6 + n3(p * 31.0) * 0.4; let g = n3(p * 140.0); let f = n3(p * 420.0);
    var c = mix(vec3<f32>(0.050, 0.032, 0.020), vec3<f32>(0.110, 0.066, 0.036), smoothstep(0.35, 0.75, a));
    c = mix(c, vec3<f32>(0.180, 0.105, 0.052), smoothstep(0.66, 0.80, n3(p * vec3<f32>(95.0, 60.0, 37.0))) * 0.7);
    let moss = smoothstep(0.52, 0.66, n3(p * 2.6 + vec3<f32>(5.0)) * 0.75 + a * 0.3) * (1.0 - bare);
    c = mix(c, mix(vec3<f32>(0.040, 0.075, 0.012), vec3<f32>(0.120, 0.160, 0.028), g), moss * 0.9);
    let soil = mix(vec3<f32>(0.036, 0.023, 0.016), vec3<f32>(0.082, 0.053, 0.034), g * 0.7 + f * 0.3) * mix(1.0, 0.55, wet);
    c = mix(c, soil, smoothstep(0.15, 0.6, bare + 0.25 * (g - 0.5)));
    // Far off it is leaves, seen together.
    c = mix(mix(c, vec3<f32>(0.175, 0.092, 0.042), (1.0 - near) * 0.75 * (1.0 - moss)), c, near);
    o.base_color = c * (0.72 + 0.5 * f);
    o.normal = normalize(s.normal + (tip3(p * 150.0) * 0.75 + tip3(p * 47.0) * 0.55 + tip3(p * 430.0) * 0.45) * near);
    o.roughness = mix(0.95, 0.50, wet * smoothstep(0.35, 0.7, f));
    o.specular = mix(0.25, 0.8, wet);
    return o;
}`;
/** Leaves, dead or living: light comes through them. */
export const LEAF = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.leaf = 1.0; o.subsurface = 0.6; o.roughness = 0.62; o.specular = 0.5; return o; }`;
export const GREEN = `
module hook;
import mesh;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; let k = v.color.w * v.color.w; let m = vec3<f32>(sin(v.time * 1.1 + v.pos.x * 5.0 + v.pos.z * 3.0), 0.0, sin(v.time * 1.5 + v.pos.z * 4.0)) * 0.006 * k; o.pos = v.pos + m; o.world_pos = v.world_pos + m; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.leaf = 1.0; o.subsurface = 0.7; o.roughness = 0.6; o.specular = 0.5; return o; }`;
export const BARK = `${HEAD}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.pos, v.color.w); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let a = n3(p * vec3<f32>(5.0, 2.2, 5.0)); let b = n3(p * vec3<f32>(24.0, 70.0, 24.0)); let g = n3(p * 90.0);
    var c = mix(vec3<f32>(0.115, 0.108, 0.088), vec3<f32>(0.215, 0.205, 0.175), a * 0.6 + b * 0.4) * (0.75 + 0.4 * g);
    c = mix(c, mix(vec3<f32>(0.040, 0.068, 0.014), vec3<f32>(0.105, 0.135, 0.030), g), smoothstep(0.30, 0.75, v.v0.w + 0.5 * (a - 0.5)));
    o.base_color = c; o.normal = normalize(s.normal + tip3(p * vec3<f32>(20.0, 50.0, 20.0)) * 0.22); o.roughness = 0.9; o.specular = 0.4; return o;
}`;
export const ROCK = `${HEAD}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, 0.0); o.v1 = v.color; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let a = n3(p * 16.0); let b = n3(p * 75.0); let g = n3(p * 260.0); let f = n3(p * 620.0);
    var c = mix(vec3<f32>(0.075, 0.070, 0.062), vec3<f32>(0.190, 0.178, 0.156), a * 0.45 + b * 0.35 + g * 0.2) * (0.75 + 0.5 * smoothstep(0.3, 0.6, n3(p * vec3<f32>(9.0, 60.0, 9.0))));
    let lichen = smoothstep(0.60, 0.68, n3(p * 30.0 + vec3<f32>(9.0)) + 0.12 * (g - 0.5)) * (1.0 - v.v1.y); c = mix(c, vec3<f32>(0.25, 0.27, 0.21), lichen * 0.7);
    let moss = smoothstep(0.42, 0.60, v.v1.x + 0.5 * (b - 0.5) + 0.3 * (a - 0.5)); c = mix(c, mix(vec3<f32>(0.022, 0.040, 0.010), vec3<f32>(0.088, 0.112, 0.026), g * 0.6 + f * 0.4) * (0.6 + 0.7 * b), moss);
    let soil = smoothstep(0.25, 0.60, v.v1.y + 0.45 * (b - 0.5) + 0.3 * (a - 0.5)); c = mix(c, mix(vec3<f32>(0.026, 0.017, 0.012), vec3<f32>(0.070, 0.045, 0.029), g), soil * 0.92);
    o.base_color = c * (0.8 + 0.35 * f);
    o.normal = normalize(s.normal + tip3(p * 60.0) * 0.35 + tip3(p * 210.0) * mix(0.35, 1.1, max(moss, soil * 0.6)) + tip3(p * 520.0) * moss * 0.8);
    o.roughness = mix(0.85, 0.55, soil * f); o.specular = mix(0.7, 0.35, moss); o.subsurface = 0.0;
    return o;
}`;
export const CLOD = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.roughness = 0.95; o.specular = 0.3; return o; }`;
export const GRUB = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.roughness = 0.28; o.specular = 0.9; o.subsurface = 0.8; return o; }`;
/** The air under the trees, seen where the sun comes through it. */
export const MIST = `
module hook;
import volume;
import sun_shaft;
import lighting;
struct Params { sigma: f32 }
@binding(4, 0) var params: uniform<Params>;
pub fn volume(ray: volume::Ray) -> volume::Light {
    let far: f32 = min(ray.scene_dist, 34.0);
    let n: i32 = 18;
    let off: f32 = fract(52.9829189 * fract(0.06711056 * ray.pixel.x + 0.00583715 * ray.pixel.y) + 0.618 * f32(volume::march_index() % 64));
    var sum: vec3<f32> = vec3<f32>(0.0);
    var through: f32 = 1.0;
    let step: f32 = far / f32(n);
    let mu: f32 = dot(ray.dir, lighting::to_sun());
    let phase: f32 = 0.0796 * (1.0 - 0.36) / pow(1.36 - 1.2 * mu, 1.5) + 0.02;
    for (var i: i32 = 0; i < n; i = i + 1) {
        let t: f32 = (f32(i) + off) * step;
        let p: vec3<f32> = ray.dir * t;
        let k: f32 = exp(-params.sigma * step);
        let lit: vec3<f32> = volume::sun_light(p) * (sun_shaft::at(p, 0.05) * phase) + volume::sky_light(p, vec3<f32>(0.0, 1.0, 0.0)) * 0.10;
        sum = sum + lit * (through * (1.0 - k));
        through = through * k;
    }
    return volume::light(sum, through, far * 0.4);
}`;
