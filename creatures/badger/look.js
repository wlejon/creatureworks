// The badger drawn: its skin, its strands, what is hard of it and what is wet, all on one set of bones.
import { ONE, V, turn } from '../../bodies/vec.js';
import { heldBy } from '../../bodies/plain.js';
import { AT, NAMES, UP } from './body.js';
import { shut } from './head.js';
import { made } from './made.js';

const HASH = 'fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); } fn n3(p: vec3<f32>) -> f32 { let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f); let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y); let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y); return mix(a, b, w.z); }';
const FUR = `
module hook;
import mesh;
import scene;
struct Params { sway: vec3<f32>, soil: f32 }
@binding(4, 0) var params: uniform<Params>;
${HASH}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    let u = v.color.w;
    let along = v.uv.y * u;
    // Hair lags what carries it, and stirs a little in the air.
    let stir = sin(v.time * 1.7 + v.rest.z * 19.0 + v.rest.y * 27.0) * 0.030 + sin(v.time * 2.9 + v.rest.x * 41.0) * 0.014;
    var bend = params.sway * u * along + v.normal * stir * u * along;
    let l = length(bend); let most = 0.6 * along;
    if (l > most) { bend = bend * (most / max(l, 1e-6)); }
    // What would hang into the ground lies on it.
    let high = v.world_pos.y + scene::camera.eye_world.y + bend.y;
    bend.y = bend.y + max(0.0, 0.006 + 0.004 * fract(v.uv.y * 9000.0) - high) * step(0.012, v.uv.y);
    let to_eye = normalize(v.world_pos);
    let across = normalize(cross(v.tangent.xyz, to_eye) + vec3<f32>(1e-6, 0.0, 0.0));
    let least = v.cam_dist * 0.00030;
    let w = sign(v.uv.x) * max(abs(v.uv.x), least * (1.0 - 0.45 * u)) * mix(1.0, 1.0 - 0.80 * u * u, smoothstep(1.1, 2.6, v.cam_dist));
    let move = bend + across * w;
    o.pos = v.pos + move;
    o.world_pos = v.world_pos + move;
    let card = (v.vertex_index / 10) as f32;
    o.v0 = vec4<f32>(v.tangent.xyz, u);
    o.v1 = vec4<f32>(v.rest, v.uv.y);
    o.v2 = vec4<f32>(v.normal, along);
    o.v3 = vec4<f32>(sign(v.uv.x), fract(card * 0.61803398875), fract(card * 0.754877666), v.tangent.w);
    return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let u = v.v0.w; let t = normalize(v.v0.xyz); let n = normalize(v.v2.xyz); let e = -normalize(v.world_pos);
    // The card parted into four hairs, each its own length and shade; past where a pixel takes in one of them they are seen together.
    let x4 = (v.v3.x * 0.5 + 0.5) * 4.0; let which = clamp(floor(x4), 0.0, 3.0); let apart = 1.0 - smoothstep(0.35, 1.3, fwidth(x4));
    let r1 = h31(vec3<f32>(v.v3.y * 311.0, v.v3.z * 173.0, which * 7.3 + 1.0)); let r2 = h31(vec3<f32>(v.v3.z * 257.0, which * 3.1 + 2.0, v.v3.y * 199.0)); let r3 = h31(vec3<f32>(which * 5.7 + 3.0, v.v3.y * 139.0, v.v3.z * 283.0));
    // A round strand is lit across its length: its way out is that of the coat, less what goes along it, and a little toward the eye.
    let out = normalize(n - t * (0.65 * dot(n, t))); let round = normalize(e - t * dot(e, t));
    o.normal = normalize(out + round * mix(0.12, 0.45, apart) + cross(t, round) * (r2 - 0.5) * 0.5 * apart);
    let near = 1.0 - smoothstep(1.1, 2.6, v.cam_dist); let q = u / (0.72 + 0.28 * r1); let off = abs(x4 - which - 0.5) * 2.0;
    let thick = mix(2.4, mix(1.10, 0.10, smoothstep(0.30, 1.0, q)), near);
    o.alpha = select(q > 1.0 + 0.5 * (1.0 - near), 0.0, 1.0 - smoothstep(thick - 0.12, thick + 0.12, off));
    var c = v.color.rgb;
    // Its guard hairs: pale below, black, white at their ends.
    if (v.v3.w > 0.03) {
        let at = mix(0.30, 0.46, r3); let end = mix(0.74, 0.90, r2);
        let dark = smoothstep(at - 0.10, at + 0.08, u) * (1.0 - smoothstep(end - 0.05, end + 0.06, u));
        c = mix(c, vec3<f32>(0.022, 0.018, 0.016), dark * v.v3.w * mix(0.80, 0.96, r1));
    }
    c = c * mix(1.0, 0.80 + 0.42 * r2, 0.25 + 0.75 * apart);
    let short = 1.0 - smoothstep(0.004, 0.022, v.v1.w);
    c = c * mix(mix(mix(0.62, 0.42, near), 0.62, short), 1.0, smoothstep(0.0, 0.62, u));
    // (From afar what a lock hides and what it shows are seen together: its coat evens out, as grey as it is on the whole.)
    c = mix(c, vec3<f32>(0.120, 0.110, 0.098), 0.66 * smoothstep(1.05, 1.60, v.cam_dist) * smoothstep(0.3, 0.9, v.v3.w) * smoothstep(0.1, 0.5, u));
    // Earth on it, once it has dug: on its muzzle and its fore feet.
    if (params.soil > 0.0) {
        let r = v.v1.xyz; let m = n3(r * 420.0) * 0.35 + n3(r * 130.0 + vec3<f32>(7.0)) * 0.65;
        let where_on = max(0.8 * smoothstep(0.360, 0.415, r.z) * smoothstep(0.150, 0.170, r.y), 1.2 * smoothstep(0.060, 0.015, r.y) * smoothstep(0.02, 0.06, r.z));
        let level = 1.0 - 0.62 * params.soil * where_on;
        c = mix(c, vec3<f32>(0.070, 0.044, 0.028), smoothstep(level - 0.10, level + 0.14, m + 0.16 * (r1 - 0.5)) * mix(0.75, 0.45, smoothstep(0.10, 0.08, r.y)));
    }
    o.base_color = c;
    o.roughness = 0.46;
    o.specular = 0.62 * smoothstep(0.25, 0.85, u);
    o.metallic = 0.0;
    o.subsurface = 0.50 * smoothstep(0.25, 0.95, u);
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let u = v.v0.w; let n = normalize(v.v2.xyz); let short = 1.0 - smoothstep(0.004, 0.022, v.v1.w);
    o.sky_normal = n;
    o.sky_visibility = mix(mix(0.32, 0.88, short), 1.0, smoothstep(0.0, 0.85, u));
    o.sun_visibility = smoothstep(-0.62, 0.05, dot(n, s.to_sun)) * mix(mix(0.36, 0.60, short), 1.0, smoothstep(0.0, 0.65, u));
    return o;
}`;
const REST = `
module hook;
import mesh;
struct Params { soil: f32, white: f32 }
@binding(4, 0) var params: uniform<Params>;
${HASH}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let e = -normalize(v.world_pos); let n = normalize(v.normal);
    if (v.uv.x < 1.5) {
        // Its eye: so dark a brown that it is seen only where the light goes in, the pupil hardly told from it.
        let r = length(v.uv); let a = atan2(v.uv.y, v.uv.x);
        let rays = 0.5 + 0.25 * sin(a * 41.0 + 2.0 * sin(a * 9.0)) + 0.25 * sin(a * 23.0 + 1.0);
        var iris = mix(vec3<f32>(0.050, 0.023, 0.010), vec3<f32>(0.014, 0.007, 0.004), smoothstep(0.45, 0.88, r)) * (0.55 + 0.7 * rays);
        iris = iris * smoothstep(0.46, 0.56, r) * (1.0 - 0.65 * smoothstep(0.05, 0.50, v.uv.y));
        o.base_color = mix(iris + vec3<f32>(0.003), vec3<f32>(0.016, 0.010, 0.008), smoothstep(0.86, 0.95, r));
        o.roughness = 0.045;
        o.specular = 1.0;
        // (What it stands under is not in the engine's reflections: a gap among the trees, bright, twigs across it. \`white\` is what the camera takes for white.)
        var back = reflect(-e, n); back.x = abs(back.x); let gap = normalize(vec3<f32>(0.42, 0.62, 0.66)); let side = normalize(cross(gap, vec3<f32>(0.0, 1.0, 0.0))); let q = vec2<f32>(dot(back, side), dot(back, cross(side, gap)));
        let open = smoothstep(0.30, 0.20, abs(q.x + 0.15 * q.y)) * smoothstep(0.36, 0.26, abs(q.y)) * step(0.0, dot(back, gap)) * (1.0 - 0.75 * smoothstep(0.05, 0.02, abs(q.x - 0.06 + 0.3 * q.y)));
        // (And the rest of the sky, dim, trunks before it, the more the flatter it is looked at: so an eye is round and wet from every side.)
        let trunks = 0.55 + 0.45 * smoothstep(0.10, 0.60, abs(fract(atan2(back.x, back.z) * 1.1 + 0.2) - 0.5) * 2.0);
        let sheen = (0.035 + 0.40 * pow(1.0 - clamp(dot(n, e), 0.0, 1.0), 3.0)) * smoothstep(-0.05, 0.75, back.y) * trunks;
        o.emissive = (vec3<f32>(0.62, 0.66, 0.68) * open + vec3<f32>(0.46, 0.56, 0.66) * sheen) * params.white;
    } else if (v.uv.x > 15.0 && v.uv.x < 25.0) {
        // Its nose: damp pebbled leather, and earth on it.
        let q = v.rest * 1300.0;
        let b = vec3<f32>(sin(q.x + 2.0 * sin(q.y * 0.7)), sin(q.y * 1.1 + 2.0 * sin(q.z * 0.8)), sin(q.z + 1.7 * sin(q.x * 0.9)));
        o.normal = normalize(s.normal + b * 0.13);
        o.roughness = 0.40;
        let m = 0.1 + n3(v.rest * 1900.0) * 0.5 + n3(v.rest * 520.0 + vec3<f32>(3.0)) * 0.4;
        let on = smoothstep(0.96 - 0.38 * params.soil, 1.16 - 0.38 * params.soil, m + 0.10 * n.y);
        o.base_color = mix(o.base_color, vec3<f32>(0.040, 0.027, 0.019), on * 0.7);
        o.roughness = mix(o.roughness, 0.9, on);
    } else if (v.uv.x > 25.0 && v.uv.x < 35.0) {
        let m = n3(v.rest * 600.0);
        o.base_color = mix(o.base_color, vec3<f32>(0.075, 0.047, 0.030), clamp(params.soil * (0.45 + 0.5 * m) * (1.1 - 0.5 * v.uv.y), 0.0, 1.0));
        o.roughness = 0.42;
    } else if (v.uv.x > 5.0 && v.uv.x < 15.0) { o.roughness = 0.55; o.specular = 0.4;
    } else { o.roughness = 0.22; o.subsurface = 0.6; }
    return o;
}`;

export function badger(scene, { hairs = 1, cell = 0.0034 } = {}) {
    const it = made({ hairs, cell }), nodes = {}, hold = heldBy(AT.length), eight = NAMES.length;
    const make = (name, g, more, module) => { const n = scene.createSkinnedMesh({ name, mesh: new Mesh({ positions: g.P, normals: g.N, colors: g.C, indices: g.I, ...(g.U ? { uvs: g.U } : {}), ...(g.T ? { tangents: g.T } : {}) }), skin: hold(g.W, g.B), metallic: 0, color: [1, 1, 1], vertexColorTint: true, ...more }); if (module) n.setShader({ module, file: `badger_${name}.bk` }); nodes[name] = n; };
    make('body', it.body, { roughness: 0.9, subsurface: 0.3, flesh: true }); make('hard', it.hard, { roughness: 0.6, twoSided: true }, REST); make('wet', it.wet, { twoSided: true }, REST); make('whisk', it.whisk, { twoSided: true, castsShadow: false, roughness: 0.4 });
    make('fur', it.fur, { alphaCutoff: 0.12, alphaToCoverage: true, twoSided: true, castsShadow: false, subsurface: 0.5 }, FUR);
    const all = Object.values(nodes), pose = (M) => { for (const n of all) n.setSkinningMatrices(M); };
    return { nodes, count: it.fur.count, bones: eight, pose,
        /** Its hair's lag (a way, m a m of hair) and how much earth is on it (0..1), and on its nose, which is clean before the rest. */
        coat(sway, soil, nose = soil) { nodes.fur.setShaderUniform('sway', sway); for (const n of ['fur', 'hard']) nodes[n].setShaderUniform('soil', soil); nodes.wet.setShaderUniform('soil', nose); },
        /** It as it stands, its lids shut by `lid`, its mouth open by `jaw` (0..1). */
        stand(o = {}) { const turns = shut(o), M = new Float32Array(16 * eight), R = [], P = []; for (let i = 0; i < eight; i++) { const own = turns[NAMES[i]] ?? ONE, u = UP[i]; R[i] = u < 0 ? own : mulled(R[u], own); P[i] = u < 0 ? AT[i] : V.add(P[u], turn(R[u], V.sub(AT[i], AT[u]))); write(M, i, R[i], P[i]); } pose(M); },
        show(lid) { this.stand({ lid: lid % 1, jaw: Math.floor(lid) }); }, destroy() { for (const n of all) n.destroy(); } };
}
const mulled = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return o; };
/** A bone's turn and place, as the matrix that carries its skin from where it was made. */
export function write(M, i, r, p, from = 0) { const c = V.sub(p, turn(r, AT[i])), o = from + 16 * i; for (let a = 0; a < 3; a++) { M[o + 4 * a] = r[a]; M[o + 4 * a + 1] = r[3 + a]; M[o + 4 * a + 2] = r[6 + a]; M[o + 12 + a] = c[a]; } M[o + 15] = 1; }
