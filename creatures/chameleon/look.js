// The chameleon drawn: its plain skin, the scales on it, its eyes, the inside of its mouth, its tongue. All of one set of bones.
//   chameleon(scene, { cell, round, rings }) -> { nodes, count, pose(matrices), show(how far its colours have gone over, 0..1.2), tongue(from, to, fat), destroy() }
import { ONE, V, clamp, rx, smooth, turn } from '../../bodies/vec.js';
import { AT, EYE, NAMES, OF, held, lipAt, shutting, skinOf } from './body.js';
import { eyeballs, joined } from '../../bodies/eyes.js';
import { kept } from '../../bodies/kept.js';
import { atLip, below, onTurret, painted, scales, tones } from './hide.js';

const SCALE = `
module hook;
import mesh;
struct Params { shown: f32, pale: f32 }
@binding(4, 0) var params: uniform<Params>;
@binding(4, 14) var tones: read_buffer<vec4<f32>>;
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    let i = (v.uv.x + 0.5) as i32;
    let a = tones[2 * i];
    let b = tones[2 * i + 1];
    // Its own moment: the change runs down it from its nose, each scale a little early or late.
    let k = smoothstep(0.0, 0.16, params.shown - b.w);
    // (Going over it passes through a brightness of its own, as its cells spread.)
    let c = mix(a.xyz, b.xyz, k);
    o.v0 = vec4<f32>(c, a.w);
    o.v1 = vec4<f32>(v.rest, v.uv.y);
    o.v2 = vec4<f32>(v.normal, k);
    return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let f = v.v1.w;
    let r = v.v0.w;
    let near = 1.0 - smoothstep(2.0, 5.0, v.cam_dist);
    // Fine grain on each scale; its edge deep and dark, its top worn a little paler.
    let g = n3(v.v1.xyz * 2600.0) - 0.5;
    var c = v.v0.xyz * (1.0 + 0.30 * g * near);
    c = c * mix(1.10, 0.26, smoothstep(0.62, 1.0, f));
    let e = -normalize(v.world_pos);
    let ne = max(dot(normalize(s.normal), e), 0.0);
    // Under its colour lie crystals that give back one light: seen aslant it goes toward blue.
    let sheen = pow(1.0 - ne, 2.5) * (0.35 + 0.65 * v.v2.w);
    c = mix(c, c * vec3<f32>(0.55, 1.05, 1.45) + vec3<f32>(0.0, 0.012, 0.025) * v.v2.w, 0.7 * sheen);
    o.base_color = c;
    o.normal = normalize(s.normal + (vec3<f32>(n3(v.v1.xyz * 1500.0), n3(v.v1.xyz * 1500.0 + vec3<f32>(31.0)), n3(v.v1.xyz * 1500.0 + vec3<f32>(67.0))) - vec3<f32>(0.5)) * 0.16 * near);
    o.roughness = 0.40 + 0.16 * r + 0.10 * smoothstep(0.7, 1.0, f);
    o.specular = 0.85 * (1.0 - 0.8 * smoothstep(0.75, 1.0, f));
    o.metallic = 0.0;
    o.subsurface = 0.22;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    // Down between two scales little of the sky is seen.
    o.sky_visibility = min(o.sky_visibility, mix(1.0, 0.30, smoothstep(0.60, 1.0, v.v1.w)));
    return o;
}`;
const SKIN = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = v.color.rgb; o.roughness = 0.75; o.specular = 0.4; o.subsurface = 0.3; return o; }`;
const WET = `
module hook;
import mesh;
struct Params { spark: f32 }
@binding(4, 0) var params: uniform<Params>;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    o.base_color = v.color.rgb;
    o.roughness = 0.55;
    o.specular = 0.15 * smoothstep(0.02, 0.25, v.color.r);
    if (v.uv.x < 2.0) {
        o.specular = 1.0;
        // An eye: a round pupil in a thin ring of gold, black about it.
        let r = length(v.uv);
        let a = atan2(v.uv.y, v.uv.x);
        let gold = mix(vec3<f32>(0.75, 0.34, 0.05), vec3<f32>(0.22, 0.07, 0.015), 0.5 + 0.5 * sin(a * 23.0 + 3.0 * sin(a * 7.0)));
        o.base_color = mix(vec3<f32>(0.004), gold, smoothstep(0.30, 0.36, r) * smoothstep(0.58, 0.46, r));
        o.roughness = 0.04;
        let e = -normalize(v.world_pos); let n = normalize(v.normal); let back = n * (2.0 * dot(n, e)) - e;
        o.base_color = mix(o.base_color, vec3<f32>(0.42, 0.52, 0.55), 0.35 * smoothstep(0.25, 0.8, back.y));
        let up = normalize(vec3<f32>(e.x, 0.0, e.z) + vec3<f32>(0.12, 0.75, 0.0));
        o.base_color = mix(o.base_color, vec3<f32>(0.95), 0.75 * smoothstep(0.970, 0.995, dot(back, up)));
    }
    return o;
}`;

/** The skin parted along its lips, and the inside of its mouth: a roof and a floor, each hung from its lip and meeting at the back. */
function parted(skin) {
    const { P, N, I, W, B } = skin, n = P.length / 3, low = new Uint8Array(n); for (let v = 0; v < n; v++) low[v] = below([P[3 * v], P[3 * v + 1], P[3 * v + 2]]);
    const J = []; for (let t = 0; t < I.length; t += 3) { const k = low[I[t]] + low[I[t + 1]] + low[I[t + 2]]; if (k === 0 || k === 3 || [0, 1, 2].some((e) => { const v = 3 * I[t + e]; return !atLip([P[v], P[v + 1], P[v + 2]]); })) J.push(I[t], I[t + 1], I[t + 2]); }
    // (Between its scales the skin is of their colour, darker: it is seen where it is drawn out, behind an eye that is turned.)
    const C = new Float32Array(4 * n); for (let v = 0; v < n; v++) { const p = [P[3 * v], P[3 * v + 1], P[3 * v + 2]], [calm] = tones(p, onTurret(p) > 0 ? 'eye' : 'body', 0.5); C.set([...V.add(V.mul(calm, 0.42), [0.004, 0.005, 0.002]), 1], 4 * v); }
    // Its lip's line out at its skin, z by z.
    const wide = (z) => { let x = 0, many = 0; for (let v = 0; v < n; v++) if (P[3 * v] > 0 && N[3 * v] > 0.15 && Math.abs(P[3 * v + 2] - z) < 0.006 && Math.abs(P[3 * v + 1] - lipAt(z)) < 0.006) { x += P[3 * v]; many++; } return many ? x / many : 0; }, Z = []; for (let i = 0; i <= 26; i++) { const z = 0.240 + (0.4730 - 0.240) * (1 - (1 - i / 26) ** 1.5); Z.push([z, Math.max(0.003, wide(z) - 0.0035)]); }
    const p = [], q = [], c = [], w = [], b = [], J2 = [], U = [];
    for (const up of [1, 0]) { const from = p.length / 3, M = 16; for (const [z, x] of Z) for (let k = 0; k <= M; k++) { // (Its outermost row goes down behind the lip, a gum: nothing is seen between them.)
            const rim = k === 0 || k === M, u = rim ? (k ? 1 : -1) : (2 * (k - 1) / (M - 2) - 1) * (1 - 0.003 / Math.max(0.006, x)), deep = rim ? 0 : 1 - u * u, arch = (up ? 1 : -1) * (rim ? 0.0085 : 0.0135 * deep + 0.0012), back = smooth(0.240, 0.275, z); p.push(x * u, lipAt(z) + arch * back, z); q.push(-u * 0.5, up ? -0.85 : 0.85, 0); const red = 0.03 + 0.97 * smooth(0.27, 0.37, z); c.push(0.50 * red, 0.16 * red, 0.15 * red, 1); w.push(1, 0, 0, 0); b.push(up ? OF.head : OF.jaw, 0, 0, 0); U.push(9, 9); }
        for (let i = 0; i + 1 < Z.length; i++) for (let k = 0; k < M; k++) { const a = from + i * (M + 1) + k, d = a + M + 1; J2.push(a, d, a + 1, a + 1, d, d + 1); } }
    return { skin: { mesh: new Mesh({ positions: P, normals: N, colors: C, indices: new Uint32Array(J) }), skin: held(W, B) }, mouth: { p, q, c, w, b, i: J2, u: U } };
}

export function chameleon(scene, { cell = 0.0045, close = 1, round = 10, rings } = {}) {
    const { plain, hide } = kept('chameleon_hide', ['creatures/chameleon/body.js', 'creatures/chameleon/hide.js', 'bodies/hide.js', 'bodies/vec.js'], () => { const { P, N, I, W, B } = skinOf(cell), plain = { P, N, I, W, B }, h = scales(plain, { close, round, rings }); return { plain, hide: { ...h, pieces: h.pieces.map(({ p, n, r, kind }) => ({ p, n, r, kind })) } }; }, JSON.stringify([cell, close, round, rings])), { skin, mouth: m } = parted(plain), nodes = {}, dyes = bro.kernel.createBuffer(painted(hide));
    const make = (name, part, module, more) => { const node = scene.createSkinnedMesh({ name: `chameleon ${name}`, ...part, metallic: 0, color: [1, 1, 1], vertexColorTint: true, flesh: true, subsurface: 0.3, ...more }); node.setShader({ module, file: `chameleon_${name}.bk` }); node.frustumCulled = false; nodes[name] = node; return node; };
    make('skin', skin, SKIN, { roughness: 0.75 });
    make('scales', { mesh: new Mesh({ positions: hide.P, normals: hide.N, uvs: hide.U, indices: hide.I }), skin: held(hide.W, hide.B) }, SCALE, { roughness: 0.45, flesh: false, twoSided: true }).setShaderBuffer('tones', dyes);
    // Its eyes, on the turrets' ends.
    const eyes = eyeballs([1, -1].map((s) => { const way = [EYE.way[0] * s, EYE.way[1], EYE.way[2]]; return { at: V.add([EYE.root[0] * s, EYE.root[1], EYE.root[2]], V.mul(way, 0.0580)), way, r: 0.0136, much: 0.55, bone: OF[s > 0 ? 'ballL' : 'ballR'] }; }), 28);
    const wet = joined({ P: m.p, N: m.q, U: m.u, W: m.w, B: m.b, I: m.i }, eyes), dark = new Float32Array(wet.P.length / 3 * 4).map((_, i) => m.c[i] ?? (i % 4 === 3 ? 1 : 0.01));
    make('wet', { mesh: new Mesh({ positions: wet.P, normals: wet.N, colors: dark, uvs: wet.U, indices: wet.I }), skin: held(wet.W, wet.B) }, WET, { twoSided: true });
    // Its tongue: a cord with a club at its end, drawn again each time it is asked for.
    const L = 48, S = 14, tp = new Float32Array(3 * (L + 1) * (S + 1)), tn = new Float32Array(tp.length), tu = new Float32Array(2 * (L + 1) * (S + 1)).fill(9), tc = new Float32Array(4 * (L + 1) * (S + 1)), ti = [];
    for (let i = 0; i <= L; i++) for (let j = 0; j <= S; j++) { const u = i / L; tc.set([0.46 + 0.10 * u, 0.13 + 0.05 * u, 0.12 + 0.04 * u, 1], 4 * (i * (S + 1) + j)); if (i < L && j < S) { const a = i * (S + 1) + j, d = a + S + 1; ti.push(a, a + 1, d, a + 1, d + 1, d); } }
    const cord = scene.createMesh({ name: 'chameleon tongue', positions: tp.map((_, i) => (i % 3 === 2 ? 0.01 * (i % 7) : 0.001 * (i % 5))), normals: tn.map((_, i) => (i % 3 === 1 ? 1 : 0)), uvs: tu, colors: tc, indices: new Uint32Array(ti), color: [1, 1, 1], flesh: true, subsurface: 0.4, twoSided: true }); cord.setShader({ module: WET, file: 'chameleon_tongue.bk' }); cord.visible = false; cord.frustumCulled = false; nodes.tongue = cord;
    return { nodes, count: hide.count, pieces: hide.pieces, bones: AT.length, plain,
        pose(M) { for (const k of ['skin', 'scales', 'wet']) nodes[k].setSkinningMatrices(M); },
        show(k) { nodes.scales.setShaderUniform('shown', k); },
        /** As it was made, its eyes shut and its mouth open so far (0 .. 1). */
        stand({ lid = 0, jaw = 0 } = {}) { const M = new Float32Array(16 * AT.length), own = { jaw: rx(0.35 * jaw) }, off = {}; for (const [k, s] of [['L', 1], ['R', -1]]) { const q = shutting(s, lid); own[`lidup${k}`] = q.up; own[`lidlow${k}`] = q.low; off[`ball${k}`] = q.ball; } own.throat = own.jaw; NAMES.forEach((n, i) => { const m = own[n] ?? ONE, a = n === 'throat' ? AT[OF.jaw] : AT[i], d = V.add(V.sub(a, turn(m, a)), off[n] ?? [0, 0, 0]); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) M[16 * i + 4 * c + r] = m[3 * r + c]; M[16 * i + 12 + r] = d[r]; } M[16 * i + 15] = 1; }); this.pose(M); },
        /** at(u) -> its place at u of its length, thick(u) -> how thick there; or nothing: it is in. */
        tongue(at, thick) { cord.visible = !!at; if (!at) return; let up = [1, 0, 0]; for (let i = 0; i <= L; i++) { const u = i < L * 0.6 ? i / (L * 0.6) * 0.86 : 0.86 + 0.14 * (i - L * 0.6) / (L * 0.4), p = at(u), t = V.unit(V.sub(at(Math.min(1, u + 0.01)), at(Math.max(0, u - 0.01)))), b = V.unit(V.cross(t, up)), a = V.cross(b, t), r = thick(u), slope = (thick(Math.min(1, u + 0.005)) - thick(Math.max(0, u - 0.005))) / 0.01; for (let j = 0; j <= S; j++) { const g = j / S * 2 * Math.PI, d = V.add(V.mul(a, Math.cos(g)), V.mul(b, Math.sin(g))), k = 3 * (i * (S + 1) + j); tp.set(V.add(p, V.mul(d, r)), k); tn.set(V.unit(V.sub(d, V.mul(t, clamp(slope, -3, 3)))), k); } } cord.updateMesh({ positions: tp, normals: tn, uvs: tu, colors: tc, indices: ti }); },
        destroy() { for (const k of Object.values(nodes)) k.destroy(); dyes.destroy?.(); } };
}
