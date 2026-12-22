// A coat of strands (bodies/pelt.js) drawn: each card turned to the eye, parted into four hairs, lit as hair, thinned out with distance.
//
//   const node = pelted(scene, coat, hold(coat.W, coat.B), { name, band, evens, near, thin, floor, own })
//   node.setSkinningMatrices(M) as for its skin; node.setShaderUniform('sway', [x, y, z]): how far its hair lags what carries it, m to a metre of hair
//
// coat: pelt()'s; hold: heldBy(bones) (bodies/plain.js), which its skin is held by too.
//   band     { color, from, to }: the colour across the middle of what say() gave a `band`, and where along the hair that begins and ends, each hair's own
//            within two numbers ([0.30, 0.46], [0.74, 0.90])
//   evens    { to, much, from }: from afar a coat of dark and pale hairs is seen as one colour: to, by how much (0..1), from and to how far off ([1.05, 1.60] m)
//   near     how far off its cards are parted into single hairs, and from where on they are not ([1.1, 2.6] m: for hair as wide as `wide: 1`)
//   thin     how far off (m) its cards begin to be fewer: of all there are at that, half at twice as far, and those the wider (4)
//   floor    how high the ground is that hair does not hang into (0; null: none)
//   own      { params: 'wet: f32', code }: more numbers for setShaderUniform, and brokernel text that may change `c`, the hair's colour, after all else: v.v1.xyz is
//            where it was made, u how far along the hair (0..1), r1 r2 r3 its own numbers; h31(p) and n3(p) are noise
export const NOISE = 'fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); } fn n3(p: vec3<f32>) -> f32 { let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f); let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y); let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y); return mix(a, b, w.z); }';
const f = (v) => Number(v).toFixed(5), two = ([a, b]) => `${f(a)}, ${f(b)}`, rgb = (c) => `vec3<f32>(${c.map(f).join(', ')})`;
const shader = ({ band: { color = [0.02, 0.016, 0.014], from = [0.30, 0.46], to = [0.74, 0.90] } = {}, evens = null, near = [1.1, 2.6], thin = 4, floor = 0, own = {} }) => `
module hook;
import mesh;
import scene;
struct Params { sway: vec3<f32>${own.params ? `, ${own.params}` : ''} }
@binding(4, 0) var params: uniform<Params>;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    let u = v.color.w;
    let along = v.uv.y * u;
    // Hair lags what carries it, and stirs a little in the air.
    let stir = sin(v.time * 1.7 + v.rest.z * 19.0 + v.rest.y * 27.0) * 0.030 + sin(v.time * 2.9 + v.rest.x * 41.0) * 0.014;
    var bend = params.sway * u * along + v.normal * stir * u * along;
    let l = length(bend); let most = 0.6 * along;
    if (l > most) { bend = bend * (most / max(l, 1e-6)); }
    ${floor === null ? '' : `// What would hang into the ground lies on it.
    let high = v.world_pos.y + scene::camera.eye_world.y - ${f(floor)} + bend.y;
    bend.y = bend.y + max(0.0, 0.006 + 0.004 * fract(v.uv.y * 9000.0) - high) * step(0.012, v.uv.y);`}
    let to_eye = normalize(v.world_pos);
    let across = normalize(cross(v.tangent.xyz, to_eye) + vec3<f32>(1e-6, 0.0, 0.0));
    let card = (v.vertex_index / 10) as f32; let own = fract(card * 0.61803398875);
    // Never thinner than a pixel or so; and past \`thin\`, where they lie many to a pixel, fewer of them, the wider: one that is left out is drawn in to its foot.
    let least = v.cam_dist * 0.00030; let kept = clamp(${f(thin)} / max(v.cam_dist, 1e-3), 0.06, 1.0);
    let w = sign(v.uv.x) * max(abs(v.uv.x), least * (1.0 - 0.45 * u)) * mix(1.0, 1.0 - 0.80 * u * u, smoothstep(${two(near)}, v.cam_dist)) * smoothstep(kept, kept * 0.90, own * 0.90) / sqrt(kept);
    let move = bend + across * w;
    o.pos = v.pos + move;
    o.world_pos = v.world_pos + move;
    o.v0 = vec4<f32>(v.tangent.xyz, u);
    o.v1 = vec4<f32>(v.rest, v.uv.y);
    o.v2 = vec4<f32>(v.normal, along);
    o.v3 = vec4<f32>(sign(v.uv.x), own, fract(card * 0.754877666), v.tangent.w);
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
    let near = 1.0 - smoothstep(${two(near)}, v.cam_dist); let q = u / (0.72 + 0.28 * r1); let off = abs(x4 - which - 0.5) * 2.0;
    let thick = mix(2.4, mix(1.10, 0.10, smoothstep(0.30, 1.0, q)), near);
    o.alpha = select(q > 1.0 + 0.5 * (1.0 - near), 0.0, 1.0 - smoothstep(thick - 0.12, thick + 0.12, off));
    var c = v.color.rgb;
    if (v.v3.w > 0.03) {
        let at = mix(${two(from)}, r3); let end = mix(${two(to)}, r2);
        let dark = smoothstep(at - 0.10, at + 0.08, u) * (1.0 - smoothstep(end - 0.05, end + 0.06, u));
        c = mix(c, ${rgb(color)}, dark * v.v3.w * mix(0.80, 0.96, r1));
    }
    c = c * mix(1.0, 0.80 + 0.42 * r2, 0.25 + 0.75 * apart);
    let short = 1.0 - smoothstep(0.004, 0.022, v.v1.w);
    c = c * mix(mix(mix(0.62, 0.42, near), 0.62, short), 1.0, smoothstep(0.0, 0.62, u));
    ${evens ? `// (From afar what a lock hides and what it shows are seen together.)
    c = mix(c, ${rgb(evens.to)}, ${f(evens.much)} * smoothstep(${two(evens.from ?? [1.05, 1.60])}, v.cam_dist) * smoothstep(0.3, 0.9, v.v3.w) * smoothstep(0.1, 0.5, u));` : ''}
    ${own.code ?? ''}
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
    // The light comes through the ends of the hair at its edge, not through its body.
    o.sky_normal = n;
    o.sky_visibility = mix(mix(0.32, 0.88, short), 1.0, smoothstep(0.0, 0.85, u));
    o.sun_visibility = smoothstep(-0.62, 0.05, dot(n, s.to_sun)) * mix(mix(0.36, 0.60, short), 1.0, smoothstep(0.0, 0.65, u));
    return o;
}`;

export function pelted(scene, { P, N, C, U, T, I }, skin, { name = 'fur', ...look } = {}) {
    // (It takes no turn in being sorted: its hairs are cut by alpha to coverage, and hide each other by depth. It throws no shadow: its skin does.)
    const node = scene.createSkinnedMesh({ name, mesh: new Mesh({ positions: P, normals: N, colors: C, indices: I, uvs: U, tangents: T }), skin, metallic: 0, color: [1, 1, 1], vertexColorTint: true, alphaCutoff: 0.12, alphaToCoverage: true, twoSided: true, castsShadow: false, subsurface: 0.5 });
    node.setShader({ module: shader(look), file: `pelt_${name}.bk` }); return node;
}
