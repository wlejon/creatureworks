// The fox drawn: its skin, its strands, what is wet of it. All one set of bones.
import { kept } from '../../bodies/kept.js';
import { makeFox, skinOf, AT } from './body.js';

const FUR = `
module hook;
import mesh;
import scene;
struct Params { sway: vec3<f32>, frost: f32, stiff: f32 }
@binding(4, 0) var params: uniform<Params>;

fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }

pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    let u = v.color.w;
    let along = v.uv.y * u;
    // Hair lags what carries it, and stirs.
    let stir = sin(v.time * 2.1 + v.rest.z * 23.0 + v.rest.y * 31.0) * 0.035;
    var bend = params.sway * u * along + v.normal * stir * u * along;
    let l = length(bend);
    let most = 0.75 * along;
    if (l > most) { bend = bend * (most / max(l, 1e-6)); }
    // Its ribbon turned to the eye; never thinner than a third of a pixel or so.
    let to_eye = normalize(v.world_pos);
    let across = normalize(cross(v.tangent.xyz, to_eye) + vec3<f32>(1e-6, 0.0, 0.0));
    let least = v.cam_dist * 0.00030 * params.stiff;
    var w = v.uv.x;
    if (abs(w) > 0.0) { w = sign(w) * max(abs(w), least * (1.0 - 0.45 * u)); }
    // Far off a card is one tapering hair; near, it is wide and parted into four.
    let far = smoothstep(1.1, 2.4, v.cam_dist);
    w = w * mix(1.0, 1.0 - 0.80 * u * u, far);
    let move = bend + across * w;
    o.pos = v.pos + move;
    o.world_pos = v.world_pos + move;
    o.v0 = vec4<f32>(v.tangent.xyz, u);
    o.v1 = vec4<f32>(v.rest, v.uv.y);
    o.v2 = vec4<f32>(v.normal, along);
    let card = (v.vertex_index / 8) as f32;
    o.v3 = vec4<f32>(sign(v.uv.x), fract(card * 0.61803398875), fract(card * 0.754877666), v.tangent.w);
    return o;
}

pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let u = v.v0.w;
    let t = normalize(v.v0.xyz);
    let n = normalize(v.v2.xyz);
    // A round strand seen from here faces the eye across its length; its coat faces out. It is lit as some of both.
    let e = -normalize(v.world_pos);
    let round = normalize(e - t * dot(e, t));
    let apart0 = 1.0 - smoothstep(0.35, 1.3, fwidth((v.v3.x * 0.5 + 0.5) * 4.0));
    o.normal = normalize(n + round * mix(0.12, 0.42, apart0));
    var c = v.color.rgb;
    // The card parted into hairs, each its own length, shade and bands; toward their ends they stand apart.
    let grain = 1.0 - smoothstep(1.1, 2.4, v.cam_dist);
    let x4 = (v.v3.x * 0.5 + 0.5) * 4.0;
    let which = clamp(floor(x4), 0.0, 3.0);
    let r1 = h31(vec3<f32>(v.v3.y * 311.0, v.v3.z * 173.0, which * 7.3 + 1.0));
    let r2 = h31(vec3<f32>(v.v3.z * 257.0, which * 3.1 + 2.0, v.v3.y * 199.0));
    // How many hairs a pixel takes in: past one or so they are seen together, not each.
    let apart = 1.0 - smoothstep(0.35, 1.3, fwidth(x4));
    let r3 = h31(vec3<f32>(which * 5.7 + 3.0, v.v3.y * 139.0, v.v3.z * 283.0));
    let end = 0.70 + 0.30 * r1;
    let q = u / end;
    let off = abs(x4 - which - 0.5) * 2.0;
    let thick = mix(2.4, mix(1.12, 0.10, smoothstep(0.30, 1.0, q)), grain);
    let hair = select(q > 1.0 + 0.5 * (1.0 - grain), 0.0, 1.0 - smoothstep(thick - 0.12, thick + 0.12, off));
    o.alpha = hair;
    c = c * mix(1.0, 0.80 + 0.42 * r2, 0.25 + 0.75 * apart);
    c = mix(c, mix(c, vec3<f32>(0.62, 0.45, 0.28), 0.62 * v.v3.w * smoothstep(0.30, 0.8, u) * (0.4 + 1.2 * v.v3.y)), 1.0 - grain);
    if (r3 < v.v3.w * grain) {
        c = mix(c, vec3<f32>(0.74, 0.61, 0.45) * (0.8 + 0.3 * r2), smoothstep(0.46, 0.62, q) * (1.0 - smoothstep(0.80, 0.92, q)) * 0.65);
        c = mix(c, vec3<f32>(0.05, 0.028, 0.017), smoothstep(0.84, 0.96, q) * 0.8);
    }
    let short = 1.0 - smoothstep(0.004, 0.020, v.v1.w);
    let deep = mix(mix(0.40, 0.88, short), 1.0, smoothstep(0.0, 0.60, u));
    c = c * deep;
    // Snow caught in it.
    if (params.frost > 0.0) {
        let r = v.v1.xyz;
        let m = h31(floor(r * 420.0)) * 0.55 + h31(floor(r * 130.0) + vec3<f32>(7.0)) * 0.45;
        let face = smoothstep(0.16, 0.30, r.z) * smoothstep(0.36, 0.42, r.y + 0.05 * n.y + 0.1 * (r.z - 0.25));
        let eyes = min(distance(r, vec3<f32>(0.0212, 0.4372, 0.3202)), distance(r, vec3<f32>(-0.0212, 0.4372, 0.3202)));
        let on = smoothstep(0.014, 0.030, eyes) * smoothstep(1.02 - 0.40 * params.frost * face, 1.16 - 0.40 * params.frost * face, m + 0.22 * n.y + 0.10) * smoothstep(0.35, 0.8, u);
        c = mix(c, vec3<f32>(0.86, 0.90, 0.96), on);
    }
    o.base_color = c;
    o.roughness = 0.55;
    o.specular = 0.50 * smoothstep(0.3, 0.9, u);
    o.metallic = 0.0;
    o.subsurface = 0.55 * smoothstep(0.25, 0.95, u);
    o.snow = 0.0;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let u = v.v0.w;
    let n = normalize(v.v2.xyz);
    o.sky_normal = n;
    let short = 1.0 - smoothstep(0.004, 0.020, v.v1.w);
    o.sky_visibility = mix(mix(0.36, 0.88, short), 1.0, smoothstep(0.0, 0.8, u));
    // The sun comes through the ends of hair at its edge, not through the body.
    let nl = dot(n, s.to_sun);
    o.sun_visibility = smoothstep(-0.62, 0.05, nl) * mix(mix(0.40, 0.92, short), 1.0, smoothstep(0.0, 0.6, u));
    return o;
}`;
const WET = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    o.snow = 0.0;
    o.roughness = 0.34;
    let e = -normalize(v.world_pos);
    let n = normalize(v.normal);
    let back = n * (2.0 * dot(n, e)) - e;
    if (v.uv.x < 2.0) {
        // Seen through the bulge of its cornea the iris lies a little deeper than the ball.
        let p = v.uv * 0.94;
        let r = length(p);
        let a = atan2(p.y, p.x);
        let fib = 0.5 + 0.20 * sin(a * 47.0 + 2.0 * sin(a * 11.0) + r * 3.0) + 0.14 * sin(a * 83.0 - 1.5 * sin(a * 5.0)) + 0.10 * sin(a * 19.0 + 1.0);
        var iris = mix(vec3<f32>(0.33, 0.165, 0.050), vec3<f32>(0.150, 0.062, 0.018), smoothstep(0.22, 0.70, r)) * (0.50 + 0.60 * fib);
        let pupil = length(vec2<f32>(p.x / 0.150, p.y / 0.27));
        iris = iris * smoothstep(0.72, 1.20, pupil);
        // Shaded by the lid over it.
        iris = iris * (1.0 - 0.72 * smoothstep(0.02, 0.40, p.y));
        let white = vec3<f32>(0.055, 0.032, 0.022);
        o.base_color = mix(iris, vec3<f32>(0.010, 0.007, 0.006), smoothstep(0.62, 0.74, r));
        o.base_color = mix(o.base_color, white, smoothstep(0.84, 0.92, r));
        o.roughness = 0.05;
        // The sky on the wet of it, cut below by what stands on the land; a small bright place where the light is.
        let sky = smoothstep(0.10, 0.75, back.y) * (0.16 + 0.5 * pow(1.0 - max(dot(n, e), 0.0), 3.0));
        o.base_color = mix(o.base_color, vec3<f32>(0.42, 0.52, 0.66), sky);
        let up = normalize(vec3<f32>(e.x, 0.0, e.z) + vec3<f32>(0.18, 0.80, 0.0));
        o.base_color = mix(o.base_color, vec3<f32>(0.90, 0.93, 0.97), 0.42 * smoothstep(0.955, 0.998, dot(back, up)));
    } else if (v.uv.x > 15.0) {
        // Its nose: damp pebbled leather.
        let q = v.rest * 1500.0;
        let b = vec3<f32>(sin(q.x + 2.0 * sin(q.y * 0.7)), sin(q.y * 1.1 + 2.0 * sin(q.z * 0.8)), sin(q.z + 1.7 * sin(q.x * 0.9)));
        o.normal = normalize(s.normal + b * 0.14);
        o.roughness = 0.52;
        o.specular = 0.7;
    }
    return o;
}`;
const HARD = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.snow = 0.0; return o; }`;

export function drawFox(scene, { hairs = 1, cell = 0.0035 } = {}) {
    const fox = kept('fox_made', ['creatures/fox/body.js', 'creatures/fox/groom.js'], () => makeFox({ hairs, cell }), `${hairs} ${cell}`), nodes = {}, base = { roughness: 0.8, metallic: 0, color: [1, 1, 1], vertexColorTint: true };
    const make = (name, { mesh, W, B }, more, hook) => { const n = scene.createSkinnedMesh({ name, mesh: new Mesh(mesh), skin: skinOf(W, B), ...base, ...more }); n.setShader({ module: hook, file: `${name}.bk` }); n.frustumCulled = false; nodes[name] = n; };
    make('body', fox.body, { roughness: 0.95 }, HARD);
    make('hard', fox.hard, { twoSided: true, roughness: 0.55, flesh: true, subsurface: 0.5 }, HARD);
    make('wet', fox.wet, { twoSided: true }, WET);
    make('whisk', fox.whisk, { twoSided: true, castsShadow: false, roughness: 0.4 }, HARD);
    make('fur', fox.fur, { alphaCutoff: 0.12, alphaToCoverage: true, twoSided: true, castsShadow: false, flesh: true, subsurface: 0.5 }, FUR);
    nodes.fur.setShaderUniform('stiff', 1);
    const all = Object.values(nodes);
    return { nodes, strands: fox.strands, bones: AT.length, pose(m) { for (const n of all) n.setSkinningMatrices(m); }, coat(sway, frost) { nodes.fur.setShaderUniform('sway', sway); nodes.fur.setShaderUniform('frost', frost); } };
}
