// The owl drawn: its skin, which hardly shows; its feathers, small and great; its eyes, their lids, its bill and its claws. All one set of bones,
// each drawn by how it has gone from where it is as it stands.
import { V, about, mul as times, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { eyeballs, lids, lidAxis, LID } from '../../bodies/eyes.js';
import { carry, few, vane, worn } from '../../bodies/feathers.js';
import { AT, BALL, EYE, NAMES, OF, STAND, armsOf, gone, opened, hardOf, plumage, skinOf } from './body.js';
const FROM = ['creatures/owl/body.js', 'bodies/feathers.js', 'bodies/hide.js', 'bodies/vec.js', 'motion/trip.js', 'motion/perch.js'];

const DYE = `
    let r = abs(x) / max(half, 0.0001); let pale = vec3<f32>(0.47, 0.45, 0.42); let dark = vec3<f32>(0.036, 0.030, 0.026);
    let wave = n2(x * 260.0 + seed * 31.0, s * 210.0, seed * 77.0) - 0.5;
    var c = color;
    if (kind < 0.5) {
        // Its back: grey, a dark middle, broken pale bars toward the rim.
        let bar = smoothstep(0.05, 0.65, sin((s + 0.0035 * wave) * 560.0 / (0.6 + 0.9 * tone) + 6.0 * seed) + 0.7 * wave);
        c = mix(color * 0.62, pale * 0.92, bar * smoothstep(0.10, 0.60, r) * (0.35 + 0.5 * tone));
        // (Its wings' great coverts, of which little more than a half shows: the dark only along the shaft and broken, or a shut wing is a striped board.)
        let big = smoothstep(0.012, 0.017, half);
        c = mix(c, mix(dark, vec3<f32>(0.070, 0.060, 0.051), big), mix(0.80, 0.62, big) * smoothstep(mix(0.42, 0.24, big), 0.08, r + mix(0.35, 0.60, big) * wave) * smoothstep(0.15, 0.5, u));
        c = c * (0.80 + 0.40 * seed);
    } else if (kind < 1.5) {
        // Its breast: pale, a dark streak down the middle of each, wide toward its tip; faint wavering bars across.
        let bar = smoothstep(0.35, 0.9, sin((s + 0.004 * wave) * 720.0 + 6.0 * seed) + 0.5 * wave);
        c = mix(color * 1.02, color * 0.42, 0.55 * bar * (1.0 - 0.45 * tone));
        c = mix(c, dark * 1.3, (0.35 + 0.65 * tone) * smoothstep(0.40, 0.18, r + 0.45 * wave + 0.12 * (1.0 - u)) * smoothstep(0.25, 0.55, u) * step(0.22, seed));
        c = c * (0.88 + 0.24 * fract(seed * 7.0));
    } else if (kind < 2.5) {
        // Its face: rings about each eye, fine and dark on grey, unbroken from feather to feather.
        let d = length(vec2<f32>(abs(at.x) - 0.0290, at.y - 0.4830));
        let turn = atan2(at.y - 0.4830, abs(at.x) - 0.0290); let stray = n2(turn * 5.0 + 9.0, d * 260.0, 3.0) - 0.5;
        let ring = sin((d + 0.0018 * wave + 0.0040 * stray + 0.0024 * (n2(turn * 1.7 + 3.0, d * 40.0, 17.0) - 0.5) - 0.0165) * 6.2832 / 0.0068) + 0.75 * (n2(turn * 14.0 + 20.0, d * 500.0, 7.0) - 0.5);
        // (Each ring is made of many short dark strokes, darker here and fainter there, not of a line.)
        let stroke = n2(turn * 60.0 + 11.0, d * 380.0, 5.0); let faint = 0.50 + 0.65 * n2(turn * 2.6 + 4.0, d * 150.0, 11.0);
        c = mix(vec3<f32>(0.37, 0.345, 0.318), vec3<f32>(0.060, 0.050, 0.043), smoothstep(-0.45, 0.95, ring + 0.9 * (stroke - 0.5)) * (0.86 - 0.22 * smoothstep(0.03, 0.07, d)) * min(1.0, faint));
        // (Dark about the open eye; its lids shut, those there are drawn over that with them.)
        c = mix(vec3<f32>(0.020, 0.016, 0.014), c, max(0.9 * params.shut, smoothstep(0.0140, 0.0185, d + 0.004 * smoothstep(0.0, -0.02, at.y - 0.4830))));
        c = c * (0.90 + 0.20 * seed);
    } else if (kind < 3.5) {
        // Wing and tail: broad bars, dark and paler, finely freckled; in no two feathers quite as far apart, bent and broken along their edges, not meeting over the shaft, one darker and the next hardly there.
        let own = fract(seed * 17.31); let far = (s * (0.94 + 0.12 * own) + 0.10 * abs(x) + 0.016 * (n2(x * 55.0 + 7.0, s * 34.0, seed * 29.0) - 0.5) + 0.006 * wave) / 0.046 + 0.34 * (seed - 0.5) + 0.10 * sign(x) * (own - 0.2);
        let which = floor(far + 0.25); let much = 0.68 + 0.32 * h31(vec3<f32>(which, seed * 311.0, step(0.0, x)));
        let fleck = n2(x * 900.0, s * 620.0, seed * 13.0); let blot = n2(x * 170.0, s * 95.0, seed * 41.0);
        let dim = smoothstep(-0.55, 0.60, -sin(far * 6.2832) + 1.1 * (blot - 0.5) + 0.5 * (fleck - 0.5)) * much;
        c = mix(vec3<f32>(0.235, 0.216, 0.195) * (0.62 + 0.50 * fleck + 0.32 * blot), vec3<f32>(0.066, 0.056, 0.048) * (0.8 + 0.5 * fleck), dim * (1.0 - 0.30 * smoothstep(0.5, 1.0, r)));
        c = mix(c, pale * 0.8, 0.5 * smoothstep(0.93, 1.0, u));
    } else if (kind < 4.5) {
        // (Its throat, tone 1: white, a black bib down its middle that its feathers fray into.)
        c = color * (0.86 + 0.28 * seed); let bib = abs(at.x) + 0.006 * wave + 0.005 * (seed - 0.5) + 0.35 * max(0.0, 0.405 - at.y);
        c = mix(c, vec3<f32>(0.014, 0.012, 0.011), smoothstep(0.0135, 0.0085, bib) * step(0.95, tone)); }
    else {
        // Crown and nape: small bars across, pale on dark.
        let bar = smoothstep(-0.45, 0.75, sin((s + 0.003 * wave + 0.25 * abs(x)) * 6.2832 / 0.0072 + 6.0 * seed) + 0.9 * wave);
        c = mix(dark * 2.1, pale * 0.62, bar * 0.85); c = c * (0.85 + 0.30 * seed);
    }
    return c;`;
// (Its great feathers, its wings shut, are carried in against its side and bent as it is; let go as they open.)
const CLOSE = `
    let j = 2 * v.vertex_index; let by = lie[j]; let nn = lie[j + 1]; let much = by.w * params.shut;
    let go = vec3<f32>(dot(params.turn0.xyz, by.xyz), dot(params.turn1.xyz, by.xyz), dot(params.turn2.xyz, by.xyz)) * much;
    o.pos = o.pos + go; o.world_pos = o.world_pos + go;
    o.normal = normalize(mix(v.normal, vec3<f32>(dot(params.turn0.xyz, nn.xyz), dot(params.turn1.xyz, nn.xyz), dot(params.turn2.xyz, nn.xyz)), much));`;
// (Snow lies on it in grains and small clots, not in strokes: told by where on it that is, evenly every way.)
const CLOT = /let clot = [^;]+;/, GRAINS = 'let clot = 0.45 * n2(v.v1.x * 62.0, v.v1.y * 62.0 + v.v1.z * 20.0, 2.0) + 0.30 * n2(v.v1.x * 190.0, v.v1.y * 190.0 + v.v1.z * 60.0, 5.0) + 0.25 * n2(x * 1500.0 + seed * 90.0, along * 1500.0, 9.0);';
const vaned = (more) => vane(DYE, more).replace(CLOT, GRAINS), small = vaned(), great = vaned({ vertex: CLOSE }).replace('fn h11', '@binding(4, 15) var lie: read_buffer<vec4<f32>>;\nfn h11');
const SKIN = `
module hook;
import mesh;
// (Drawn a little in from where its feathers stand on it; most in the crease under its chin, where they lie deep.)
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, 1.0);
    let crease = smoothstep(0.350, 0.385, v.rest.y) * smoothstep(0.445, 0.420, v.rest.y) * smoothstep(-0.02, 0.02, v.rest.z); let by = v.normal * (-0.0012 - 0.0085 * crease); o.pos = o.pos + by; o.world_pos = o.world_pos + by; return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; let d = length(vec2<f32>(abs(v.v0.x) - 0.0290, v.v0.y - 0.4830)); let front = smoothstep(-0.01, 0.03, v.v0.z) * smoothstep(0.44, 0.41, v.v0.y); o.base_color = mix(vec3<f32>(0.060, 0.052, 0.046), vec3<f32>(0.26, 0.24, 0.22), front) * mix(0.12, 1.0, max(smoothstep(0.018, 0.026, d), step(v.v0.z, 0.02))); o.roughness = 0.95; o.specular = 0.1; return o; }`;
const HORN = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let claw = step(1.5, v.uv.x); let u = fract(v.uv.x);
    let grown = sin(u * 140.0) * 0.05;
    o.base_color = mix(mix(vec3<f32>(0.50, 0.40, 0.13), vec3<f32>(0.62, 0.50, 0.17), smoothstep(0.2, 0.9, u)) * (1.0 + grown), vec3<f32>(0.012, 0.011, 0.012), claw);
    o.roughness = 0.38; o.specular = 0.7; o.subsurface = 0.35 * (1.0 - claw); return o; }`;
const EYES = `
module hook;
import mesh;
struct Params { wide: f32, shut: f32, face: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;
fn h2(p: vec2<f32>) -> f32 { let q = fract(vec3<f32>(p.xyx) * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n2(x: f32, y: f32) -> f32 { let i = floor(vec2<f32>(x, y)); let f = fract(vec2<f32>(x, y)); let w = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2<f32>(1.0, 0.0)), w.x), mix(h2(i + vec2<f32>(0.0, 1.0)), h2(i + vec2<f32>(1.0, 1.0)), w.x), w.y); }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.specular = 1.0;
    if (v.uv.x > 1.5) {
        // Its lids: feathered as the disc about them is, of its colour, its rings going on over them, the barbs combed down and outward; a dark bare rim.
        let q = vec2<f32>((v.uv.x - 2.0) * 2.5, -v.uv.y); let far = asin(min(length(q), 1.0)) / 1.41; let met = smoothstep(0.80, 0.98, params.shut);
        // (Shut, it meets the lower one low on the eye, in a dark line that hangs in the middle; the lower one's go down from it.)
        let line = q.y + 0.40 - 0.42 * q.x * q.x; let above = step(0.0, line);
        let comb = q.x / (1.35 - 0.55 * q.y * (2.0 * above - 1.0)); let tuft = floor(comb * 17.0 + 0.6 * n2(q.x * 9.0, q.y * 5.0));
        let barb = 0.6 * n2(comb * 88.0 + 3.0 * n2(q.x * 7.0, q.y * 6.0), q.y * 7.0) + 0.4 * n2(comb * 41.0 + 20.0, q.y * 4.0 + 9.0 * above); let row = n2(comb * 13.0 + 5.0, q.y * 6.0 + 2.0 * n2(tuft, 3.0));
        let d = 0.0230 * length(q) + 0.0016 * (n2(q.x * 11.0, q.y * 11.0) - 0.5); let ring = smoothstep(-0.2, 1.0, sin((d - 0.0165) * 924.0) + 0.9 * (barb - 0.5));
        var lid = mix(vec3<f32>(0.37, 0.345, 0.318), vec3<f32>(0.115, 0.098, 0.085), 0.55 * ring * smoothstep(0.0075, 0.0110, d)) * (0.60 + 0.50 * barb + 0.34 * row) * vec3<f32>(1.10, 1.06, 1.02);
        lid = mix(lid, vec3<f32>(0.020, 0.017, 0.016), smoothstep(0.84, 0.95, far) * smoothstep(-0.20, -0.55, q.y) * (1.0 - met)); /* (its lower edge: the rest of it is under the feathers it comes out of) */
        // (The slit, as wide as a shadow and ragged with the barbs that hang over it, thinning to its corners.)
        let slit = (0.080 - 0.045 * abs(q.x)) * (0.75 + 0.5 * barb);
        lid = mix(lid, vec3<f32>(0.010, 0.008, 0.007), met * smoothstep(slit, 0.45 * slit, abs(line))); lid = lid * mix(1.0, 0.70 + 0.30 * smoothstep(0.0, 0.40, abs(line)), met);
        // (Lit as the face it lies in, not as a ball.)
        o.normal = normalize(mix(normalize(s.normal), normalize(params.face.xyz), 0.80 * smoothstep(0.4, 1.0, params.shut)) + 0.10 * (barb - 0.5));
        o.base_color = lid; o.roughness = 0.9; o.specular = 0.1; return o; }
    let e = -normalize(v.world_pos); let n = normalize(v.normal); let back = n * (2.0 * dot(n, e)) - e;
    let r = length(v.uv) / ${BALL.seen}; let a = atan2(v.uv.y, v.uv.x);
    let ray = 0.5 + 0.28 * sin(a * 61.0 + 2.0 * sin(a * 13.0) + r * 5.0) + 0.22 * sin(a * 97.0 - 1.5 * sin(a * 7.0));
    var iris = mix(vec3<f32>(0.90, 0.52, 0.020), vec3<f32>(0.84, 0.60, 0.050), smoothstep(params.wide, 0.80, r)) * (0.74 + 0.32 * ray);
    iris = iris * mix(0.55, 1.0, smoothstep(params.wide, params.wide + 0.10, r)) * smoothstep(0.99, 0.80, r);
    o.base_color = mix(vec3<f32>(0.003), iris, smoothstep(params.wide - 0.015, params.wide + 0.015, r));
    // Its lid's shade across the top.
    o.base_color = o.base_color * mix(1.0, 0.34, smoothstep(0.10, 0.85, v.uv.y / ${BALL.seen}));
    let sky = smoothstep(-0.1, 1.0, back.y) * (0.10 + 0.5 * pow(1.0 - max(dot(n, e), 0.0), 3.0));
    o.base_color = mix(o.base_color, vec3<f32>(0.50, 0.56, 0.64), sky);
    let up = normalize(vec3<f32>(e.x, 0.0, e.z) + vec3<f32>(0.22, 0.62, 0.0));
    o.base_color = mix(o.base_color, vec3<f32>(0.94, 0.96, 1.0), 0.85 * smoothstep(0.985, 0.996, dot(back, up)));
    o.roughness = 0.03; return o; }`;

/** How far behind its wings, from the sun, what casts their shade stands (m). */
const BEHIND = 0.11;
const ONE = new Float32Array(16 * NAMES.length).map((_, i) => (i % 16 % 5 ? 0 : 1));
export function owl(scene, { cell = 0.0045 } = {}) {
    const it = kept('owl_made', FROM, () => { const skin = skinOf(cell), arms = armsOf(); return { skin, arms, ...plumage(skin, arms) }; }, String(cell)), nodes = {}, carried = {}, put = (name, part, more, module) => { const n = scene.createSkinnedMesh({ name: `owl ${name}`, mesh: new Mesh({ positions: part.P, normals: part.N, ...(part.U ? { uvs: part.U } : {}), indices: part.I }), skin: few(part), metallic: 0, color: [1, 1, 1], ...more }); n.setShader({ module, file: `owl_${name}.bk`, ...(name === 'eyes' || name === 'lids' ? { uniforms: { wide: 0.42, shut: 0, face: [0, 0, 1, 0] } } : {}) }); nodes[name] = n; carried[name] = part; return n; }, casts = [], great_ = () => [nodes.left, nodes.right], wings = () => [...great_(), ...casts];
    put('skin', it.skin, { roughness: 0.9 }, SKIN); put('arms', it.arms, { roughness: 0.9 }, SKIN); put('hard', hardOf(), { roughness: 0.4, twoSided: true }, HORN);
    const E = [1, -1].map((s) => ({ at: [BALL.at[0] * s, BALL.at[1], BALL.at[2]], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: BALL.r })), ball = eyeballs(E.map((e) => ({ ...e, bone: OF[e.at[0] < 0 ? 'under-' : 'under+'], much: 0.55 })), 40), lid = lids(E.map((e, i) => ({ ...e, reach: 0.45, bone: OF[i ? 'lid-' : 'lid+'] })), 24);
    put('eyes', ball, { roughness: 0.04, twoSided: true, castsShadow: false }, EYES); put('lids', lid, { roughness: 0.7, twoSided: true, castsShadow: false }, EYES);
    nodes.coat = worn(scene, 'owl coat', it.small, small, { castsShadow: false }); carried.coat = it.small; it.big.forEach((q, i) => { const k = i ? 'right' : 'left', lie = bro.kernel.createBuffer(q.drape); carried[k] = q; for (const c of [false, true]) { const n = worn(scene, `owl ${k} wing${c ? ' shade' : ''}`, q, great, { castsShadow: c, shadowOnly: c, cullMargin: 0.5 }); n.setShaderBuffer('lie', lie); if (c) { n.visible = false; casts.push(n); } else nodes[k] = n; } });
    // (What casts its wings' shade stands off from them, away from the sun: so they shade its body and the snow, and no row of feathers the one it lies on. Not yet posed, it casts nothing.)
    let sun = null; const shade = () => { if (!sun?.visible || !sun.castsShadow) sun = nodes.coat.parent?.children?.find((n) => n.type === 'light' && n.castsShadow && n.visible) ?? null; const d = sun ? V.mul(V.unit(Array.from(sun.direction)), BEHIND) : [0, -BEHIND, 0]; for (const n of casts) { n.setPosition(...d); n.visible = true; } };
    const axes = E.map((e) => lidAxis(e.way)), M = new Float32Array(16 * NAMES.length), tell = (n, v) => { for (const k of ['coat', 'left', 'right']) nodes[k].setShaderUniform(n, v); };
    let shown = 0;
    return {
        /** k: how far its lids are shut, where nothing else says; 2 and over: its wings open. */ show(k) { shown = k % 1; const open = Math.floor(k) / 2; this.pose(open ? gone(opened(open)) : ONE, { shut: 1 - open }); },
        nodes, count: it.small.count + it.big[0].count + it.big[1].count, bones: NAMES.length, plain: it.skin, tell,
        /** m: each bone by how it has gone from where it is as it stands. shut: how far its wings are, or its left and its right; blink: its lids. */
        pose(m, { shut = 1, blink = shown, fluff = 0, wide = 0.42 } = {}) {
            // (Its lids shut, its eyes are drawn in under them, and those lie flat in its face: both pressed in toward a place a little behind the front of the ball. It would have two balls in its face otherwise.)
            M.set(m); const h = 16 * OF.head, H = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => m[h + 4 * c + r])), flat = 1 - 0.58 * smooth(0.10, 0.80, blink), over = 1 + 0.28 * smooth(0.15, 0.75, blink) /* (and their edges go out under the feathers about them) */, deep = 0.58 * BALL.r;
            for (const [i, k] of ['+', '-'].entries()) { const { at: c, way } = E[i], w = V.unit(way), S = [0, 1, 2].flatMap((r) => [0, 1, 2].map((e) => (r === e ? over : 0) + (flat - over) * w[r] * w[e])), by = V.add(c, V.mul(w, (1 - flat) * deep)); for (const [n, R] of [['lid', times(S, about(axes[i], LID * (1.25 * blink - 0.25)))], ['under', S]]) { const o = 16 * OF[n + k], q = times(H, R); for (let r = 0; r < 3; r++) { for (let e = 0; e < 3; e++) M[o + 4 * e + r] = q[3 * r + e]; M[o + 12 + r] = m[h + 12 + r] + H[3 * r] * by[0] + H[3 * r + 1] * by[1] + H[3 * r + 2] * by[2] - (q[3 * r] * c[0] + q[3 * r + 1] * c[1] + q[3 * r + 2] * c[2]); } } }
            for (const k in nodes) carry(nodes[k], carried[k], M); casts.forEach((n, i) => carry(n, it.big[i], M)); shade(); const b = 16 * OF.body, each = [shut].flat(); for (const [i, n] of wings().entries()) { for (const r of [0, 1, 2]) n.setShaderUniform(`turn${r}`, [m[b + r], m[b + 4 + r], m[b + 8 + r], 0]); n.setShaderUniform('shut', each[i % 2] ?? each[0]); } nodes.arms.visible = Math.min(...each) < 0.6; tell('fluff', fluff); nodes.eyes.setShaderUniform('wide', wide); nodes.lids.setShaderUniform('shut', blink); nodes.lids.setShaderUniform('face', [H[2], H[5], H[8], 0]); nodes.coat.setShaderUniform('shut', smooth(0.25, 0.85, blink));
        },
        destroy() { for (const n of [...Object.values(nodes), ...casts]) n.destroy(); },
    };
}
