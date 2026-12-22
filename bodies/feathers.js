// Feathers as real shapes: each one a bent, cupped blade with a shaft, laid over the ones behind it like tiles, held by the bones that hold the skin it grows
// from (it bends as the skin under it does), its barbs combed, parted and frayed in its shader. What a bird's body is covered in, and its wings and tail too.
//
//   const f = feathers();                      a bag of them, to be one mesh
//   f.grow(skin, ask, { seed, apart })         over a plain skin ({ P, N, I, W, B }): ask(p, n, v) at each place (v: the skin's point it is at) -> nothing, or a feather:
//       { long, wide      how long, and how wide for that (0.5)
//         way             which way it lies (made to lie along the skin)
//         rise            how far its tip stands off the skin (m);  sink: how far its root is in it
//         close           how much nearer each other than the rest (0.5: half as far): where the skin will be drawn out, in a crease that opens
//         free            it goes with its root alone and hangs over what is under it (a chin's, over a neck); else each step of it goes with the skin it lies along
//         soft            0 to 1: how far in from its rim its barbs have let go of each other, so that it thins out instead of ending (a breast's, a face's); a wing's are firm (0)
//         kind, color, tone       what vane()'s dye is told of it }
//   f.quill({ at, x, y, z, long, wide, ... })  one by itself, straight, out along -z of its own frame (a wing's, a tail's), held by bones of your own
//   f.done() -> { P, N, U, T, W, B, I, tags, count }     tags: three times four numbers a feather, for the shader's `tags`
//   vane(dye) -> the shader's text. dye: its body, brokernel, of
//       fn dye(kind: f32, color: vec3<f32>, tone: f32, u: f32, x: f32, s: f32, half: f32, seed: f32, at: vec3<f32>) -> vec3<f32>
//       u: along it (1: its tip); x, s: across it from its shaft and along it from its root (m); half: half its width; seed: its own number, 0 to 1; at: where that is on the bird as made
import { V, clamp, random, smooth } from './vec.js';

/** The places near a place of a skin: ground(skin, r)(p) -> { c, n, v }, their middle, which way is out there, and the nearest of them; or nothing. */
export function ground({ P, N }, r) {
    const cells = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, n = P.length / 3, of = (v) => Math.floor(v / r);
    for (let i = 0; i < n; i++) { const k = key(of(P[3 * i]), of(P[3 * i + 1]), of(P[3 * i + 2])); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i); }
    return ([x, y, z]) => {
        let best = 0, v = -1, w = 0, cx = 0, cy = 0, cz = 0, nx = 0, ny = 0, nz = 0; const X = of(x), Y = of(y), Z = of(z), rr = r * r;
        for (let a = X - 1; a <= X + 1; a++) for (let b = Y - 1; b <= Y + 1; b++) for (let c = Z - 1; c <= Z + 1; c++) { const l = cells.get(key(a, b, c)); if (l) for (const i of l) { const q = 3 * i, dx = P[q] - x, dy = P[q + 1] - y, dz = P[q + 2] - z, d = 1 - (dx * dx + dy * dy + dz * dz) / rr; if (d <= 0) continue; if (d > best) { best = d; v = i; } const g = d * d; w += g; cx += g * P[q]; cy += g * P[q + 1]; cz += g * P[q + 2]; nx += g * N[q]; ny += g * N[q + 1]; nz += g * N[q + 2]; } }
        if (!w) return null; const l = Math.hypot(nx, ny, nz) || 1; return { c: [cx / w, cy / w, cz / w], n: [nx / l, ny / l, nz / l], v };
    };
}
const flat = (d, n) => V.unit(V.sub(d, V.mul(n, V.dot(d, n))));
/** How wide it is made at u of its length, of its widest. (Its rounded end is cut in the shader: over the last `tip` of it.) */
export const spread = (u) => 0.30 + 0.70 * smooth(0, 0.34, u);

export function feathers() {
    const o = { P: [], N: [], U: [], T: [], W: [], B: [], I: [], tags: [] }; let count = 0;
    /** One blade: put(i, j) -> where, over n steps along and a across; hold(i, u) -> [weights, bones]. */
    const blade = (n, a, put, hold, { kind = 0, soft = 0, out: skinOut, color = [0.5, 0.5, 0.5], tone = 0.5, seed, long, half, tip = 0.5, point = 2.2, lead = 0.5 }) => {
        const from = o.P.length / 3, G = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= a; j++) G.push(put(i, j));
        const at = (i, j) => G[clamp(i, 0, n) * (a + 1) + clamp(j, 0, a)];
        for (let i = 0; i <= n; i++) { const [w, b] = hold(i / n); for (let j = 0; j <= a; j++) {
            const t = V.unit(V.sub(at(i + 1, j), at(i - 1, j))), s = V.sub(at(Math.min(i, n - 1), Math.min(a, j + 1)), at(Math.min(i, n - 1), Math.max(0, j - 1))), own = V.unit(V.cross(t, s)), out = soft && skinOut ? V.unit(V.mix(own, skinOut(i), 0.65 * soft)) : own; /* (soft ones are lit as the body is that they cover, not each as a tile) */
            o.P.push(...at(i, j)); o.N.push(...out); o.T.push(...t, 1); o.U.push(count + 0.02 + 0.96 * i / n, 2 * j / a - 1); o.W.push(...w); o.B.push(...b);
            if (i < n && j < a) { const q = from + i * (a + 1) + j; o.I.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2); } } }
        o.tags.push(kind + 0.4 * clamp(soft) /* (both in one: the shader takes them apart) */, seed, long, half, ...color, tone, tip, point, lead, 0); return count++;
    };
    return {
        ...o,
        get count() { return count; },
        /** Its shaft along -z of [x, y, z] from `at`, its leading side toward x. cup: how far its edges bend down (of its width); droop: its tip, of its length; twist: about its shaft, to its tip (rad); hold(u) -> [weights, bones]. */
        quill({ at, x, y, z, long, wide, lead: front = 0.5, side = 1, tip = 0.35, point = 2.4, cup = 0.10, droop = 0.05, twist = 0, notch = 0, n = 16, a = 6, hold, ...more }) {
            const lead = side > 0 ? 1 - front : front; // (a left one leads toward x, a right one away from it)
            return blade(n, a, (i, j) => { const u = i / n, v = 1 - 2 * j / a, w = wide * spread(u) * (1 - notch * smooth(0.40, 0.60, u)), X = v * w * (v < 0 ? lead : 1 - lead), h = -cup * X * X / wide - droop * long * u * u + Math.sin(twist * u) * X; return V.add(at, V.add(V.mul(x, X), V.add(V.mul(y, h), V.mul(z, -long * u - 0.25 * Math.abs(X))))); }, hold, { seed: (Math.sin(count * 12.9898) * 43758.5453 % 1 + 1) % 1, long, half: wide / 2, tip, point, lead, ...more });
        },
        grow(skin, ask, { seed = 1, apart = 0.42, r = 0.012, n = 7, a = 4 } = {}) {
            const { P, N, I, W, B } = skin, rnd = random(seed), lies = ground(skin, r), T = I.length / 3, sum = new Float64Array(T + 1), room = (g) => apart * g.long * Math.sqrt(2 * (g.wide ?? 0.5)) * (g.close ?? 1);
            // (Tried for all over it, as many as there is room for: none nearer another than a part of its own length.)
            for (let t = 0; t < T; t++) { const [p, q, s] = [0, 1, 2].map((k) => { const v = 3 * I[3 * t + k]; return [P[v], P[v + 1], P[v + 2]]; }), c = [0, 1, 2].map((e) => (p[e] + q[e] + s[e]) / 3), v = 3 * I[3 * t], g = ask(c, [N[v], N[v + 1], N[v + 2]], v / 3); sum[t + 1] = sum[t] + (g ? V.len(V.cross(V.sub(q, p), V.sub(s, p))) / 2 / room(g) ** 2 : 0); }
            const many = Math.round(sum[T] * 14), size = 0.02, near = new Map(), key = (p) => p.map((v) => Math.floor(v / size)), kept = [];
            for (let k = 0; k < many; k++) {
                const x = rnd() * sum[T]; let lo = 0, hi = T; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sum[m] <= x) lo = m; else hi = m; }
                let e = rnd(), f = rnd(); if (e + f > 1) { e = 1 - e; f = 1 - f; } const [i, j, l] = [I[3 * lo], I[3 * lo + 1], I[3 * lo + 2]], mix3 = (A) => [0, 1, 2].map((q) => A[3 * i + q] * (1 - e - f) + A[3 * j + q] * e + A[3 * l + q] * f), p = mix3(P), nn = V.unit(mix3(N)), g = ask(p, nn, e + f < 0.5 ? i : e > f ? j : l); if (!g) continue;
                const d = room(g), [X, Y, Z] = key(p), m = Math.ceil(d / size); let free = true;
                for (let q = X - m; free && q <= X + m; q++) for (let u = Y - m; free && u <= Y + m; u++) for (let v = Z - m; free && v <= Z + m; v++) for (const c of near.get(`${q},${u},${v}`) ?? []) if (V.len(V.sub(c.p, p)) < Math.min(d, c.d)) { free = false; break; }
                if (!free) continue; const c = { p, n: nn, d, g, v: e + f < 0.5 ? i : e > f ? j : l }, h = `${X},${Y},${Z}`; if (!near.has(h)) near.set(h, []); near.get(h).push(c); kept.push(c);
            }
            for (const { p, n: n0, g, v } of kept) {
                const { long: L, wide = 0.5, way, rise = 0.1 * L, sink = 0.003, tip = 0.55, point = 2, curl = 0.25, free = false, ...more } = g, s1 = rnd(), long = L * (0.86 + 0.28 * rnd()), half = wide * long / 2, tilt = 0.10 * (rnd() - 0.5) + 0.05, skew = 0.22 * (rnd() - 0.5), line = [[p, n0, flat(way, n0), v]];
                // (Its shaft's way along the skin; past the skin's end it goes straight on.)
                for (let i = 0; i < n; i++) { const [q, m, t] = line[i], c0 = V.add(q, V.mul(t, long / n)), l = lies(c0), nn = l ? V.unit(V.mix(m, l.n, 0.75)) : m, c = l ? V.sub(c0, V.mul(l.n, V.dot(V.sub(c0, l.c), l.n))) : c0; line.push([c, nn, flat(t, nn), l && !free ? l.v : line[i][3]]); }
                // (Each step of it goes with the skin it lies along, not with its root's: else, where the skin comes to slant, it goes into it.)
                const hold = (u) => { const q = 4 * line[Math.round(u * n)][3]; return [[W[q], W[q + 1], W[q + 2], W[q + 3]], [B[q], B[q + 1], B[q + 2], B[q + 3]]]; };
                blade(n, a, (i, j) => { const u = i / n, x = 2 * j / a - 1, [q, m, t] = line[i], side = V.cross(m, t), X = x * half * spread(u) + skew * long * u * u * 0.5, at = V.add(q, V.add(V.mul(side, X), V.mul(t, -0.35 * Math.abs(x) * half * u))), l = lies(at), on = l ? V.sub(at, V.mul(l.n, 0.85 * V.dot(V.sub(at, l.c), l.n))) : at;
                    return V.add(on, V.mul(m, -sink * (1 - u) ** 2 + rise * (u ** 0.85 - curl * u ** 5) + tilt * x * half - 0.16 * x * x * half)); }, hold, { seed: s1, long, half, tip, point, out: (i) => line[i][1], ...more });
            }
            return kept.length;
        },
        done: () => ({ P: new Float32Array(o.P), N: new Float32Array(o.N), U: new Float32Array(o.U), T: new Float32Array(o.T), W: new Float32Array(o.W), B: new Uint32Array(o.B), I: new Uint32Array(o.I), tags: new Float32Array(o.tags), count }),
    };
}

// more: { vertex: said at the end of its vertex(v), where `o` is what it gives (o.v4.w is free); with: what else its module needs (functions, buffers from 15 on); fragment: said at the end of its fragment(v, s), where `o` is what it gives;
//         light: said at the start of its light(v, s) }
export const vane = (dye, { vertex = '', with: also = '', fragment = '', light = '' } = {}) => `
module hook;
import mesh;
import scene;
struct Params { fluff: f32, shut: f32, snow: f32, turn0: vec4<f32>, turn1: vec4<f32>, turn2: vec4<f32> }
@binding(4, 0) var params: uniform<Params>;
@binding(4, 14) var tags: read_buffer<vec4<f32>>;
fn h11(p: f32) -> f32 { let q = fract(p * 0.1031); let r = q * (q + 33.33); return fract(r * (r + r)); }
fn h31(p: vec3<f32>) -> f32 { let q = fract(p * vec3<f32>(0.1031, 0.1030, 0.0973)); let d = dot(q, q.yzx + vec3<f32>(33.33)); return fract((q.x + q.y + d) * (q.z + d)); }
fn n2(x: f32, y: f32, z: f32) -> f32 { let i = floor(vec2<f32>(x, y)); let f = fract(vec2<f32>(x, y)); let w = f * f * (3.0 - 2.0 * f);
    return mix(mix(h31(vec3<f32>(i.x, i.y, z)), h31(vec3<f32>(i.x + 1.0, i.y, z)), w.x), mix(h31(vec3<f32>(i.x, i.y + 1.0, z)), h31(vec3<f32>(i.x + 1.0, i.y + 1.0, z)), w.x), w.y); }
fn dye(kind: f32, color: vec3<f32>, tone: f32, u: f32, x: f32, s: f32, half: f32, seed: f32, at: vec3<f32>) -> vec3<f32> {${dye}}
${also}
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex {
    var o = v;
    let k = floor(v.uv.x); let i = 3 * (k as i32);
    let a = tags[i]; let b = tags[i + 1]; let c = tags[i + 2];
    let u = (v.uv.x - k - 0.02) / 0.96;
    o.v0 = vec4<f32>(u, v.uv.y, a.x, a.y);
    o.v1 = vec4<f32>(v.rest, a.z);
    o.v2 = vec4<f32>(b.xyz, a.w);
    o.v3 = vec4<f32>(b.w, c.x, c.y, c.z);
    o.v4 = vec4<f32>(v.tangent.xyz, 0.0);
    // It fluffs up: each stands further off, its tip most.
    let up = v.normal * (params.fluff * u * a.z * 0.45 * (1.0 - c.w));
    o.pos = o.pos + up; o.world_pos = o.world_pos + up;${vertex}
    return o;
}
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;
    let u = v.v0.x; let y = v.v0.y; let seed = v.v0.w; let long = v.v1.w; let lead = v.v3.w;
    // Across it from its shaft, and along it from its root, in metres.
    let made = 0.30 + 0.70 * smoothstep(0.0, 0.34, u); let wide = 2.0 * v.v2.w * select(y > 0.0, lead, 1.0 - lead) * made;
    let past = clamp((u - 1.0 + v.v3.y) / v.v3.y, 0.0, 1.0); let shape = sqrt(max(0.0004, 1.0 - pow(past, v.v3.z)));
    let x = y * wide; let r = abs(y) / shape;
    let along = u * long;
    // Its barbs leave the shaft and lean to its tip.
    let root = along - 1.15 * abs(x);
    let side = select(y > 0.0, 1.0, 0.0);
    let pitch = clamp(long * 0.0075, 0.00022, 0.0009);
    let ph = root / pitch; let fine = 1.0 - smoothstep(0.30, 0.95, fwidth(ph));
    let barb = 0.5 + 0.5 * cos(6.2832 * ph);
    let own = h31(vec3<f32>(floor(ph), side, seed * 917.0));
    // Where they have come unhooked from each other the vane is parted; at its rim each ends where it will.
    let clump = root / (0.10 * long) + 3.0 * seed; let ck = floor(clump + 0.5); let torn = h31(vec3<f32>(ck, side + 3.0, seed * 611.0));
    let gap = abs(clump - ck) * 0.10 * long; let open = step(0.84, torn) * smoothstep(0.45, 1.0, r) * 0.05 * long * (torn - 0.6);
    let rim = 1.0 - r; let end = 1.0 - u;
    let fray = 0.05 + 0.20 * own * own + 0.10 * n2(clump * 1.7, side, seed * 91.0);
    let aa = clamp(fwidth(r), 0.012, 0.5);
    var alpha = smoothstep(0.0, aa * 1.5, rim - fray * 0.75);
    alpha = alpha * smoothstep(0.0, max(fwidth(end), 0.02), end - 0.035 * own - 0.02);
    alpha = alpha * mix(1.0, smoothstep(open * 0.75, open + max(fwidth(clump) * 0.10 * long, 0.0002), gap), step(0.00001, open));
    // (Toward the rim they stand apart, and what is behind shows between them.)
    let loose = smoothstep(0.55, 0.95, max(r, 1.15 * u - 0.15)) * fine;
    alpha = alpha * mix(1.0, smoothstep(0.05, 0.55, barb + 0.34), loose);
    // (A soft one: its barbs, coarser, let go of each other from well inside it, each thinner outward and ending where it will; too fine to be seen one by one, as much of it is there as they cover.)
    let kind = floor(v.v0.z + 0.05); let soft = clamp((v.v0.z - kind) * 2.5, 0.0, 1.0);
    if (soft > 0.01) {
        let out = max(r, 1.30 * u - 0.30); let free = smoothstep(0.62 - 0.42 * soft, 1.0, out);
        let q = (along - 1.9 * abs(x)) / (pitch * 2.6) + 0.8 * sin(out * 5.0 + seed * 40.0 + 9.0 * n2(clump * 2.0, side, seed * 53.0)); let each = h31(vec3<f32>(floor(q), side + 5.0, seed * 431.0)); let apart = 1.0 - smoothstep(0.35, 1.0, fwidth(q));
        let w = mix(1.25, 0.16, free); let off = abs(fract(q) - 0.5) * 2.0; let ends = 0.50 + 0.52 * each;
        let one = (1.0 - smoothstep(w - 0.22, w + 0.22, off)) * (1.0 - smoothstep(ends - 0.05, ends + 0.05, out * free + 0.35 * free));
        let all = min(w, 1.0) * clamp((1.05 - out) / 0.50, 0.0, 1.0);
        alpha = mix(alpha, mix(all, one, apart), smoothstep(0.0, 0.3, soft));
    }
    o.alpha = alpha;
    let shaft = (1.0 - smoothstep(0.5, 1.0, abs(x) / max(0.0065 * long * (1.15 - u), 0.00012))) * smoothstep(0.0, 0.05, end);
    var c = dye(kind, v.v2.xyz, v.v3.x, u, x, along, wide, seed, v.v1.xyz);
    c = c * mix(1.0, 0.86 + 0.20 * barb, fine) * (0.90 + 0.20 * mix(0.5, own, fine)) * (0.90 + 0.20 * n2(clump * 3.0, side, seed * 37.0));
    c = mix(c, c * 0.55 + vec3<f32>(0.012, 0.009, 0.007), 0.65 * shaft * (1.0 - 0.75 * soft));
    // (Snow settled on it, where it faces up, in clots.)
    let clot = n2(v.v1.x * 75.0 + v.v1.y * 41.0, v.v1.z * 75.0 - v.v1.y * 23.0, 2.0) * 0.65 + n2(v.v1.x * 230.0 + v.v1.y * 90.0, v.v1.z * 230.0 - v.v1.y * 120.0, 5.0) * 0.35;
    let lies = smoothstep(0.66, 0.78, 0.50 * smoothstep(-0.25, 0.45, s.normal.y) + 0.55 * clot - 0.45 * (1.0 - params.snow)) * smoothstep(0.0, 0.05, params.snow);
    c = mix(c, vec3<f32>(0.80, 0.84, 0.90), lies);
    o.base_color = c;
    let t = normalize(v.v4.xyz); let n = normalize(s.normal); let b = normalize(cross(n, t));
    let lean = normalize(t + b * (select(y > 0.0, 1.0, -1.0) * 0.87));
    o.normal = normalize(n + (t * 0.5 - b * (select(y > 0.0, 1.0, -1.0) * 0.8)) * (0.16 * sin(6.2832 * ph) * fine) + b * (0.45 * shaft * sign(x)));
    o.roughness = 0.78; o.specular = 0.45; o.metallic = 0.0;
    o.subsurface = 0.45 * smoothstep(0.2, 0.9, u);${fragment}
    return o;
}
pub fn light(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s;${light}
    // Its root is in the shade of the ones over it.
    let deep = smoothstep(0.62, 0.05, v.v0.x) * (1.0 - 0.55 * clamp((fract(v.v0.z + 0.05) - 0.05) * 2.5, 0.0, 1.0)); /* (light goes through soft ones) */
    o.sky_visibility = min(o.sky_visibility, mix(1.0, 0.35, deep));
    o.sun_visibility = o.sun_visibility * mix(1.0, 0.45, deep);
    return o;
}`;
/** Which of the creature's bones each of a mesh's own is, by what few() gave for it: for whoever is only handed the mesh (viewer/standing.js). */
export const BONES = new WeakMap();
/** A mesh's hold on its bones, only those it has any of its weight on (one mesh takes 256): carry() tells its node where they are, out of all the creature's. */
export function few(it) {
    if (!it.of) { const at = new Map(), B = new Uint32Array(it.B.length); for (let i = 0; i < B.length; i++) { const b = it.W[i] > 0 ? it.B[i] : it.B[i - i % 4]; if (!at.has(b)) at.set(b, at.size); B[i] = at.get(b); } it.of = [...at.keys()]; it.few = B; if (it.of.length > 256) throw new Error(`a mesh on ${it.of.length} bones: 256 is the most`); it.now = new Float32Array(16 * it.of.length); }
    const bind = new Float32Array(16 * it.of.length).map((_, i) => (i % 16 % 5 ? 0 : 1)), skin = new bro.rigging.SkinData({ boneWeights: it.W, boneIndices: it.few, inverseBindMatrices: bind, boneCount: it.of.length }); BONES.set(skin, it.of); return skin;
}
export const carry = (node, it, M) => { it.of.forEach((b, i) => it.now.set(M.subarray(16 * b, 16 * b + 16), 16 * i)); node.setSkinningMatrices(it.now); };
/** Its node, `tags` bound, alpha drawn as fine as it can be; carry(node, M) tells it its bones. (more: { castsShadow: false } for a soft coat: light goes through it, and what throws its shade is the body under it, not each feather on the next.) */
export function worn(scene, name, it, module, more = {}) {
    const node = scene.createSkinnedMesh({ name, mesh: new Mesh({ positions: it.P, normals: it.N, uvs: it.U, tangents: it.T, indices: it.I }), skin: few(it), metallic: 0, roughness: 0.8, color: [1, 1, 1], twoSided: true, alphaCutoff: 0.35, alphaToCoverage: true, flesh: true, subsurface: 0.45, cullMargin: 0.1 /* (its shader ruffles it) */, ...more });
    node.setShader({ module, file: `${name.replace(/ /g, '_')}.bk`, uniforms: { fluff: 0, shut: 1, snow: 0, turn0: [1, 0, 0, 0], turn1: [0, 1, 0, 0], turn2: [0, 0, 1, 0] } }); node.setShaderBuffer('tags', bro.kernel.createBuffer(it.tags)); return node;
}
