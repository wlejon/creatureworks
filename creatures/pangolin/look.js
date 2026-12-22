// The pangolin drawn: its plain skin, its plates of horn on that, its claws, its eyes and their lids, its tongue.
//   pangolin(scene) -> { nodes, count, bones, plain, pose(matrices, how), tongue(places | null), destroy() }
//     how: { lift(x, y, z, i) -> how far the plate rooted there at rest is raised (rad); lid: 0 open .. 1 shut }
import { V, about, mul, random, turn } from '../../bodies/vec.js';
import { eyeballs, lidAxis } from '../../bodies/eyes.js';
import { kept } from '../../bodies/kept.js';
import { mottle } from '../../bodies/noise.js';
import { AT, CLAWS, EYE, NAMES, OF, held, lineAt, skinOf } from './body.js';
import { layer, plates } from './hide.js';

const NOISE = `
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n3(p: vec3<f32>) -> f32 {
    let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
    let a = mix(mix(h31(i), h31(i + vec3<f32>(1.0, 0.0, 0.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 0.0)), h31(i + vec3<f32>(1.0, 1.0, 0.0)), w.x), w.y);
    let b = mix(mix(h31(i + vec3<f32>(0.0, 0.0, 1.0)), h31(i + vec3<f32>(1.0, 0.0, 1.0)), w.x), mix(h31(i + vec3<f32>(0.0, 1.0, 1.0)), h31(i + vec3<f32>(1.0, 1.0, 1.0)), w.x), w.y);
    return mix(a, b, w.z);
}`;
const PLATE = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, v.uv.x); o.v1 = vec4<f32>(v.color.rgb, v.uv.y); o.v2 = vec4<f32>(v.color.a, fract(v.color.r * 913.0 + v.color.g * 377.0), 0.0, 0.0); return o; }
/** How high its ridges stand: fine lines from its root toward its point, worn smooth there, and across them the steps it grew by. */
fn grown(p: vec2<f32>, x: f32, u: f32, own: f32) -> f32 {
    let wander = n3(vec3<f32>(p.x * 60.0, p.y * 40.0, own * 50.0)) - 0.5;
    let line = n3(vec3<f32>(p.x * 1500.0 + wander * 2.5, p.y * 28.0, own * 90.0)) + 0.5 * n3(vec3<f32>(p.x * 3100.0, p.y * 50.0, own * 31.0));
    let r = u + 0.10 * x * x + 0.05 * wander; let step = n3(vec3<f32>(r * 26.0, own * 77.0, 1.0));
    return line * (1.0 - 0.80 * smoothstep(0.62, 0.95, u + 0.10 * x * x)) + 0.55 * step;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let p = v.v0.xz; let u = v.v0.w; let x = v.v1.w; let own = v.v2.y; let dust = v.v2.x;
    let near = 1.0 - smoothstep(1.2, 3.6, v.cam_dist);
    let g = grown(p, x, u, own);
    let rim = max(abs(x), smoothstep(0.55, 1.0, u)); let worn = smoothstep(0.62, 1.0, max(u, abs(x) * smoothstep(0.35, 0.8, u)));
    // Its horn: dark where the next lies over it, clearer and yellower toward its worn edge; stained in streaks down its lines.
    let streak = n3(vec3<f32>(p.x * 260.0, p.y * 22.0, own * 60.0)); let blot = n3(vec3<f32>(p.x * 70.0, p.y * 70.0, own * 40.0));
    var c = v.v1.xyz * (0.62 + 0.55 * streak + 0.35 * (blot - 0.5)) * mix(1.0, 0.72 + 0.35 * g, near);
    c = mix(c, vec3<f32>(0.37, 0.235, 0.100) * (0.7 + 0.5 * blot), 0.55 * worn * (0.4 + 0.6 * streak));
    c = c * mix(0.45, 1.0, smoothstep(0.05, 0.50, u));
    // Dust: in its lines, and most where it is low.
    let lies = smoothstep(0.35, 0.85, dust * 0.9 + 0.55 * (n3(vec3<f32>(p.x * 120.0, p.y * 90.0, own * 20.0)) - 0.4) + 0.25 * (0.7 - g)) * (1.0 - 0.6 * worn);
    c = mix(c, vec3<f32>(0.36, 0.225, 0.135), 0.55 * lies);
    // (A few scratches across it.)
    let cut = n3(vec3<f32>(p.x * 90.0 + p.y * 700.0, p.y * 60.0 - p.x * 300.0, own * 12.0)); c = mix(c, vec3<f32>(0.40, 0.31, 0.20), 0.13 * near * smoothstep(0.88, 0.95, cut));
    o.base_color = c;
    let e = 0.00022; let k = (1.0 - smoothstep(0.5, 1.8, v.cam_dist)) * 0.00016 / e;
    let dx = grown(p + vec2<f32>(e, 0.0), x, u, own) - g;
    let side = normalize(v.tangent.xyz + vec3<f32>(1e-6, 0.0, 0.0));
    o.normal = normalize(s.normal - side * dx * k * 1.5);
    o.roughness = clamp(0.50 + 0.12 * (blot - 0.5) + 0.30 * lies - 0.10 * worn, 0.2, 1.0); o.specular = 0.55 * (1.0 - 0.7 * lies); o.metallic = 0.0;
    o.subsurface = 0.45 * worn;
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.sky_visibility = min(o.sky_visibility, mix(0.40, 1.0, smoothstep(0.10, 0.62, v.v0.w))); return o; }`;
const SKIN = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.rest, v.color.a); o.v1 = v.color; return o; }
fn hide(p: vec3<f32>) -> f32 {
    // Small folds that cross each other, and pores between them.
    let w = vec3<f32>(n3(p * 90.0), n3(p * 90.0 + vec3<f32>(9.0)), n3(p * 90.0 + vec3<f32>(19.0))) * 0.006; let q = p + w;
    let a = abs(n3(q * vec3<f32>(560.0, 640.0, 1250.0)) - 0.5) * 2.0; let b = abs(n3(q.zxy * vec3<f32>(1100.0, 1100.0, 900.0) + vec3<f32>(7.0)) - 0.5) * 2.0;
    return 0.6 * smoothstep(0.0, 0.45, a) + 0.4 * smoothstep(0.0, 0.5, b);
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let p = v.v0.xyz; let near = 1.0 - smoothstep(0.8, 2.6, v.cam_dist);
    let h = hide(p); let e = 0.00025;
    let g = vec3<f32>(hide(p + vec3<f32>(e, 0.0, 0.0)) - h, hide(p + vec3<f32>(0.0, e, 0.0)) - h, hide(p + vec3<f32>(0.0, 0.0, e)) - h) / e;
    o.base_color = v.v1.rgb * (0.80 + 0.30 * n3(p * 130.0)) * mix(1.0, 0.86 + 0.19 * h, near) * mix(1.0, 0.82 + 0.36 * n3(p * 1900.0), near);
    o.normal = normalize(s.normal - (g - s.normal * dot(g, s.normal)) * 0.000050 * near);
    // (Its nose is wet.)
    o.roughness = mix(0.66, 0.36, v.v1.a); o.specular = mix(0.40, 0.65, v.v1.a); o.subsurface = 0.35; o.metallic = 0.0;
    return o;
}`;
const CLAW = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, v.color.r, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let u = v.v0.x; let a = v.v0.y; let line = n3(vec3<f32>(a * 9.0, u * 3.0, v.v0.z * 60.0)); let fine = n3(vec3<f32>(a * 30.0, u * 5.0, v.v0.z * 20.0));
    o.base_color = mix(vec3<f32>(0.105, 0.075, 0.050), vec3<f32>(0.46, 0.355, 0.225), smoothstep(0.05, 0.95, u + 0.35 * (line - 0.5))) * (0.75 + 0.45 * fine);
    o.base_color = mix(o.base_color, vec3<f32>(0.33, 0.20, 0.12), 0.35 * smoothstep(0.5, 0.8, fine)); o.roughness = 0.42 + 0.2 * fine; o.specular = 0.6; o.subsurface = 0.35 * u; return o;
}`;
const WET = `
module hook;
import mesh;
${NOISE}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, 0.0, 0.0); o.v1 = vec4<f32>(v.rest, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; o.metallic = 0.0;
    if (v.v0.x > 1.5) { o.base_color = vec3<f32>(0.122, 0.089, 0.069) * (0.75 + 0.5 * n3(v.v1.xyz * vec3<f32>(700.0, 2600.0, 700.0))) * mix(1.0, 0.35, smoothstep(0.90, 0.98, v.v0.y)); o.roughness = 0.8; o.specular = 0.25; o.subsurface = 0.3; return o; }
    // An eye that is nearly all dark: a brown ring about a wide pupil, seen only in good light.
    let r = length(v.v0.xy); let a = atan2(v.v0.y, v.v0.x);
    o.base_color = mix(vec3<f32>(0.002), vec3<f32>(0.060, 0.026, 0.010) * (0.7 + 0.3 * sin(a * 31.0)), smoothstep(0.55, 0.64, r) * smoothstep(0.98, 0.82, r)); o.roughness = 0.05; o.specular = 1.0;
    let e = -normalize(v.world_pos); let n = normalize(v.normal); let back = n * (2.0 * dot(n, e)) - e;
    o.base_color = mix(o.base_color, vec3<f32>(0.30, 0.34, 0.38), 0.22 * smoothstep(0.35, 0.9, back.y));
    let up = normalize(vec3<f32>(e.x, 0.0, e.z) + vec3<f32>(0.12, 0.75, 0.0)); o.base_color = mix(o.base_color, vec3<f32>(0.95), 0.8 * smoothstep(0.965, 0.990, dot(back, up)));
    return o;
}`;
const HAIR = `
module hook;
import mesh;
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { var o = v; o.v0 = vec4<f32>(v.uv, 0.0, 0.0); return o; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = mix(vec3<f32>(0.16, 0.105, 0.070), mix(vec3<f32>(0.46, 0.36, 0.25), vec3<f32>(0.24, 0.16, 0.10), v.v0.y), v.v0.x); o.roughness = 0.5; o.specular = 0.5; o.subsurface = 0.6; return o; }`;
const TONGUE = `
module hook;
import mesh;
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface { var o = s; o.base_color = mix(vec3<f32>(0.42, 0.13, 0.12), vec3<f32>(0.58, 0.25, 0.22), v.uv.x); o.roughness = 0.14; o.specular = 0.9; o.subsurface = 0.5; return o; }`;

/** The colours of its bare skin: grey and brown on its face, paler and pinker beneath, its nose dark. rgb, and how wet. */
export function bare([x, y, z]) {
    const wob = mottle(26 * x, 26 * y, 26 * z), low = smooth01((lineLow(z) - y) / 0.03), nose = smooth01((z - 0.393) / 0.010); let c = V.mix([0.105, 0.078, 0.060], [0.165, 0.113, 0.085], Math.max(0.15, low) * (0.75 + 0.35 * wob));
    const d = Math.hypot(Math.abs(x) - EYE.at[0], y - EYE.at[1], z - EYE.at[2]); c = V.mix(c, [0.052, 0.038, 0.031], 0.6 * smooth01((0.0115 - d) / 0.006)); c = V.mix(c, [0.070, 0.047, 0.040], nose); c = V.mix(c, [0.030, 0.020, 0.017], 0.8 * smooth01((0.0022 - Math.abs(y - 0.0868 - 0.004 * smooth01((0.392 - z) / 0.02))) / 0.0016) * smooth01((z - 0.372) / 0.01)); if (y < 0.045 && z < 0.24) c = V.mix(c, [0.120, 0.085, 0.062], 0.7); return [...V.mul(c, 0.9 + 0.2 * wob), 0.8 * nose];
}
const smooth01 = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); }, lineLow = (z) => (z > 0.29 ? 0.112 - 0.25 * (z - 0.33) : z > 0.2 ? 0.120 : 0.140);

/** Its claws: curved horns, wide above and hollow beneath, blunt from use. */
function clawed() {
    const P = [], U = [], C = [], W = [], B = [], I = [], L = 14, K = 14; CLAWS.forEach((c, q) => { const from = P.length / 3, way = V.unit(c.way), side = V.unit(V.cross(c.to, way)), up = V.cross(way, side); let p = V.add(c.at, V.mul(way, -0.35 * c.r)), d = way;
        for (let i = 0; i <= L; i++) { const u = i / L, a = c.bend * u, dir = V.add(V.mul(way, Math.cos(a)), V.mul(up, -Math.sin(a) * Math.sign(V.dot(up, [0, 1, 0]) || 1))), n = V.unit(V.cross(dir, side)), r = c.r * (1 - 0.74 * u ** 1.5) * (i === L ? 0.55 : 1); d = dir; for (let k = 0; k <= K; k++) { const g = k / K * 2 * Math.PI, s = Math.sin(g), y = Math.cos(g), flat = y * (n[1] > 0 ? 1 : -1) < 0 ? 0.62 : 1.0; P.push(...V.add(p, V.add(V.mul(side, 0.86 * r * s), V.mul(n, flat * r * y)))); U.push(u, k / K); C.push((q * 0.137) % 1, 0, 0, 1); W.push(1, 0, 0, 0); B.push(OF[c.bone], 0, 0, 0); if (i < L && k < K) { const a = from + i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } p = V.add(p, V.mul(dir, c.long / L)); }
        const end = P.length / 3; P.push(...p); U.push(1, 0); C.push((q * 0.137) % 1, 0, 0, 1); W.push(1, 0, 0, 0); B.push(OF[c.bone], 0, 0, 0); for (let k = 0; k < K; k++) { const a = from + L * (K + 1) + k; I.push(a, a + 1, end); } });
    const m = new Mesh({ positions: new Float32Array(P), uvs: new Float32Array(U), colors: new Float32Array(C), indices: new Uint32Array(I) }); m.computeNormals?.(); return { mesh: m, skin: held(new Float32Array(W), new Uint32Array(B)) };
}
/** The few stiff hairs of its bare skin: short on its face, longer on its cheeks and down its belly, all lying back. */
function bristles({ P, N, W, B }) {
    const n = P.length / 3, rnd = random(5), out = { P: [], N: [], U: [], W: [], B: [], I: [] }; for (let v = 0; v < n; v++) {
        const p = [P[3 * v], P[3 * v + 1], P[3 * v + 2]], d = [N[3 * v], N[3 * v + 1], N[3 * v + 2]], z = p[2], face = z > 0.27, from = lineAt(z), low = p[1] < from.c[1] - 0.30 * from.h; if (z < -0.22 || z > 0.392 || (!face && !low) || (p[1] < 0.030 && z < 0.24) || rnd() > (face ? 0.85 : 0.5) || Math.hypot(Math.abs(p[0]) - EYE.at[0], p[1] - EYE.at[1], z - EYE.at[2]) < 0.0108 || (/^leg/.test(NAMES[B[4 * v]]) && d[0] * Math.sign(p[0]) > 0.12) || (!face && Math.abs(p[0]) > 0.045 && d[0] * Math.sign(p[0]) > 0.2 && ((z > 0.10 && z < 0.215) || (z > -0.14 && z < 0.01)))) continue; // (None grows through its plates.)
        const long = (face ? 0.0022 + 0.0050 * smooth01((0.375 - z) / 0.07) : 0.0085) * (0.6 + 0.8 * rnd()), wide = face ? 0.00010 : 0.00013, way = V.unit(V.add(V.mul(d, 0.42 + 0.3 * rnd()), [0.35 * (rnd() - 0.5), -0.25 + 0.3 * (rnd() - 0.5), -0.9])), side = V.unit(V.cross(way, d)), at = V.add(p, [0.002 * (rnd() - 0.5), 0, 0.002 * (rnd() - 0.5)]), own = rnd(), o = out.P.length / 3;
        for (let i = 0; i <= 2; i++) { const u = i / 2, q = V.add(V.add(at, V.mul(way, long * u)), [0, -0.12 * long * u * u, 0]); for (const s of i < 2 ? [1, -1] : [0]) { out.P.push(...V.add(q, V.mul(side, s * wide * (1 - 0.4 * u)))); out.N.push(...d); out.U.push(u, own); for (let e = 0; e < 4; e++) { out.W.push(W[4 * v + e]); out.B.push(B[4 * v + e]); } } } out.I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
    return { mesh: new Mesh({ positions: new Float32Array(out.P), normals: new Float32Array(out.N), uvs: new Float32Array(out.U), indices: new Uint32Array(out.I) }), skin: held(new Float32Array(out.W), new Uint32Array(out.B)) };
}
/** How far each place of its skin lies under its plates (0..1): it is dark and horny there, between them too. */
function horned({ P }, { holds, count, size }) {
    const n = P.length / 3, out = new Float32Array(n), CELL = 0.02, cells = new Map(), key = (x, y, z) => (Math.floor(x / CELL) + 64) * 65536 + (Math.floor(y / CELL) + 64) * 256 + Math.floor(z / CELL) + 64; // (Told by the four places on the skin each is laid by.)
    for (let i = 0; i < 4 * count; i++) { const k = key(holds[11 * i], holds[11 * i + 1], holds[11 * i + 2]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
    for (let v = 0; v < n; v++) { const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2]; let most = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const i of cells.get(key(x + a * CELL, y + b * CELL, z + c * CELL)) ?? []) { const d = Math.hypot(holds[11 * i] - x, holds[11 * i + 1] - y, holds[11 * i + 2] - z) / size[i >> 2]; if (d < 0.75) most = Math.max(most, 1 - smooth01((d - 0.40) / 0.35)); } out[v] = most; }
    return out;
}
const FROM = ['creatures/pangolin/body.js', 'creatures/pangolin/hide.js', 'bodies/hide.js', 'bodies/vec.js'];

export function pangolin(scene, { cell = 0.0034 } = {}) {
    const { plain, on } = kept('pangolin_hide', FROM, () => { const { P, N, I, W, B } = skinOf(cell), plain = { P, N, I, W, B }; return { plain, on: plates(plain) }; }, String(cell)), nodes = {}, lay = layer(on), n = plain.P.length / 3;
    const put = (name, part, module, more) => { const node = scene.createSkinnedMesh({ name: `pangolin ${name}`, ...part, metallic: 0, color: [1, 1, 1], vertexColorTint: true, ...more }); node.setShader({ module, file: `pangolin_${name.replace(/\d+$/, '')}.bk` }); node.frustumCulled = false; nodes[name] = node; return node; };
    const C = new Float32Array(4 * n), under = horned(plain, on); for (let v = 0; v < n; v++) { const c = bare([plain.P[3 * v], plain.P[3 * v + 1], plain.P[3 * v + 2]]); C.set([...V.mix(c.slice(0, 3), [0.050, 0.034, 0.023], 0.85 * under[v]), c[3]], 4 * v); }
    put('skin', { mesh: new Mesh({ positions: plain.P, normals: plain.N, colors: C, indices: plain.I }), skin: held(plain.W, plain.B) }, SKIN, { roughness: 0.6, flesh: true, subsurface: 0.3 });
    const same = (many) => { const b = new Float32Array(16 * many); for (let i = 0; i < 16 * many; i++) b[i] = i % 16 % 5 === 0 ? 1 : 0; return b; };
    on.sets.forEach((s, k) => { const m = new Mesh({ positions: s.P, normals: s.N, uvs: s.U, colors: s.C, indices: s.I, tangents: tangents(s) }); put(`plates${k}`, { mesh: m, skin: new bro.rigging.SkinData({ boneWeights: s.W, boneIndices: s.B, inverseBindMatrices: same(s.count), boneCount: s.count }) }, PLATE, { roughness: 0.5, twoSided: true }); });
    put('hairs', bristles(plain), HAIR, { roughness: 0.5, twoSided: true }); put('claws', clawed(), CLAW, { roughness: 0.45, twoSided: true });
    const E = [1, -1].map((s) => ({ at: [EYE.at[0] * s, EYE.at[1], EYE.at[2] + 0.0008], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: 1.15 * EYE.r })), ball = eyeballs(E.map((e) => ({ ...e, bone: OF.head, much: 0.62 })), 30), // (Its lids: the upper goes down over the eye, nearly half a ball of skin; the lower stays, and they meet a little under its middle.)
        above = (w, a) => V.add(V.mul(w, Math.cos(a)), V.mul(V.cross(w, lidAxis(w)), Math.sin(a))), cap = eyeballs(E.flatMap((e, i) => [{ ...e, r: 1.07 * e.r, way: above(e.way, 1.85), much: 0.445, bone: OF[i ? 'lid-' : 'lid+'] }, { ...e, r: 1.045 * e.r, way: above(e.way, -1.72), much: 0.37, bone: OF.head }]), 24); for (let i = 0; i < cap.U.length; i += 2) { cap.U[i + 1] = Math.hypot(cap.U[i], cap.U[i + 1]); cap.U[i] = 2; }
    for (const [k, m] of [['eyes', ball], ['lids', cap]]) put(k, { mesh: new Mesh({ positions: m.P, normals: m.N, uvs: m.U, indices: m.I }), skin: held(m.W, m.B) }, WET, { roughness: 0.05, twoSided: true });
    // Its tongue: a thin wet cord, drawn again through its places as they are told.
    const L = 40, S = 10, tp = new Float32Array(3 * (L + 1) * (S + 1)), tn = new Float32Array(tp.length), tu = new Float32Array(2 * (L + 1) * (S + 1)), ti = []; for (let i = 0; i <= L; i++) for (let j = 0; j <= S; j++) { tu.set([i / L, j / S], 2 * (i * (S + 1) + j)); if (i < L && j < S) { const a = i * (S + 1) + j, d = a + S + 1; ti.push(a, a + 1, d, a + 1, d + 1, d); } }
    const cord = scene.createMesh({ name: 'pangolin tongue', positions: tp.map((_, i) => 0.001 * (i % 7)), normals: tn.map((_, i) => (i % 3 === 1 ? 1 : 0)), uvs: tu, indices: new Uint32Array(ti), color: [1, 1, 1], roughness: 0.2, twoSided: true }); cord.setShader({ module: TONGUE, file: 'pangolin_tongue.bk' }); cord.visible = false; cord.frustumCulled = false; nodes.tongue = cord;
    const M = new Float32Array(16 * AT.length), axes = E.map((e) => lidAxis(e.way)), X = on.place;
    return { nodes, count: on.count, bones: AT.length, plain, on,
        pose(m, { lift, lid = 0 } = {}) {
            M.set(m); E.forEach((e, i) => { const b = 16 * OF[i ? 'lid-' : 'lid+'], h = 16 * OF.head, R = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => m[h + 4 * c + r])), T = mul(R, about(axes[i], 1.12 * lid)), q = turn(R, e.at), p = [0, 1, 2].map((k) => m[h + 12 + k] + q[k]), d = V.sub(p, turn(T, e.at)); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) M[b + 4 * c + r] = T[3 * r + c]; M[b + 12 + r] = d[r]; } });
            for (const k of ['skin', 'hairs', 'claws', 'eyes', 'lids']) nodes[k].setSkinningMatrices(M); lay(M, lift && ((i) => lift(X[3 * i], X[3 * i + 1], X[3 * i + 2], i))).forEach((F, k) => nodes[`plates${k}`].setSkinningMatrices(F));
        },
        /** at(u) -> its place at u of its length, from its mouth out; nothing: it is in. */
        tongue(at, wide = 0.0026) { cord.visible = !!at; if (!at) return; let up = [1, 0, 0]; for (let i = 0; i <= L; i++) { const u = i / L, p = at(u), t = V.unit(V.sub(at(Math.min(1, u + 0.02)), at(Math.max(0, u - 0.02)))), b = V.unit(V.cross(t, up)), a = V.cross(b, t), r = wide * (1 - 0.45 * u) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (u - 0.93) / 0.07) ** 2)); up = a; for (let j = 0; j <= S; j++) { const g = j / S * 2 * Math.PI, d = V.add(V.mul(a, Math.cos(g)), V.mul(b, 0.6 * Math.sin(g))), k = 3 * (i * (S + 1) + j); tp.set(V.add(p, V.mul(d, r)), k); tn.set(V.unit(d), k); } } cord.updateMesh({ positions: tp, normals: tn, uvs: tu, indices: ti }); },
        destroy() { for (const k of Object.values(nodes)) k.destroy(); } };
}
const tangents = (s) => { const T = new Float32Array(4 * s.P.length / 3); for (let i = 0; i < T.length; i += 4) { T[i] = 1; T[i + 3] = 1; } return T; };
