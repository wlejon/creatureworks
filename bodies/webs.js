// Skin held between ribs: a bat's or a dragon's wing, a glider's side, a frog's foot, a frill. It is not bound to bones: each moment it is laid out anew between where its ribs are, so it cannot come out as slabs when they
// fold. What it has too much of then gives a little (it is stretchy), and the rest goes into pleats along the ribs, on its outer side; its free edge draws in. Opened it is taut, and the air blows it out.
//   const w = webbed(panels) -> { P, N, U, C, I, W, B, count, size, fold(M, loads) }
//       panels: [{ a, b, out, full, drawn, side }]: a, b: its two ribs, from where they are nearest each other out to its free edge, each [[place, bone]...] of up to 8 (places as the body was made); out: a bone, whose own +y is the
//       skin's outer side; full: how far it blows out (m); drawn: how far in its free edge hangs (0..1); side: which of the loads it takes (0, 1 ...); under: how far under its ribs' middles it is fast (m), or a rib's place says its own, third: [place, bone, under]: two panels
//       at one rib are to say the same there, or there is sky between them; pleats: how many (4), under 0 for as many on its inner side; rooted: 1 if its root's edge too is fast to something (an upper arm), so that no pleat stands there (0)
//       W, B: bound to bones all the same, for a still body only (bodies/clay.js)
//   w.fold(M, loads) -> what its buffer is to hold: M: its bones' matrices (sixteen each, from where they were made), loads: how full of air (-1..1), one a side. Written each time it moves:
//       node = scene.createMesh({ positions: w.P, normals: w.N, uvs: w.U, colors: w.C, indices: w.I, twoSided: true ... }); node.cullMargin = <how far it ever goes from where it was made, m: or it is not drawn there>; node.setShaderBuffer('ribs', bro.kernel.createBuffer(w.fold(M)))
//   ${'${WEBS}'} in its shader, and in its vertex():   let w = web(v.uv, v.color, time);   -> w.pos, w.normal, w.wide (m between its ribs there, as made), w.shut (0 open .. 1 folded)
//       (v.uv: across from a to b, along from their root to its free edge.)
import { V, clamp } from './vec.js';
//       bent: { at: [place, bone], q }: its root is no straight line from a's first place to b's, but goes by there, q of the way across: an arm with an elbow in it. The skin hangs from the whole of it
const POINTS = 8, HEAD = 4, BENT = 1.5, STRIDE = HEAD + 4 * POINTS;

export const WEBS = `
@binding(4, 14) var ribs: read_buffer<vec4<f32>>;
struct Web { pos: vec3<f32>, normal: vec3<f32>, wide: f32, shut: f32 }
fn rib4(first: i32, many: f32, u: f32) -> vec4<f32> { let f = clamp(u, 0.0, 1.0) * (many - 1.0); let i = min(f as i32, (many as i32) - 2); return mix(ribs[first + i], ribs[first + i + 1], f - (i as f32)); }
fn rib_at(first: i32, many: f32, u: f32) -> vec3<f32> { return rib4(first, many, u).xyz; }
fn web_at(p: i32, q: vec2<f32>, time: f32) -> vec3<f32> {
    let h = ribs[p]; let k = ribs[p + 1]; let shut = h.w; let x = 4.0 * q.x * (1.0 - q.x);
    let u = q.y * (1.0 - mix(h.y, 0.42, shut * shut) * x * q.y * q.y);
    let l4 = rib4(p + ${HEAD}, k.x, u); let r4 = rib4(p + ${HEAD + POINTS}, k.y, u); let l = l4.xyz; let r = r4.xyz; let wide0 = length(rib_at(p + ${HEAD + 2 * POINTS}, k.x, u) - rib_at(p + ${HEAD + 3 * POINTS}, k.y, u)); let d = r - l; let wide = length(d);
    let t = d / max(wide, 0.0001); let out = ribs[p + 2].xyz; let n0 = out - t * dot(out, t); let n = n0 / max(length(n0), 0.001);
    // (It gives to under half as wide; what is over that stands in pleats.)
    let has = max(wide, 0.40 * wide0); let over = sqrt(max(0.0, has * has - wide * wide)); let pleat = 0.5 * over / k.w * (0.5 - 0.5 * cos(6.28318 * k.w * q.x)) * mix(1.0, smoothstep(0.0, 0.35, q.y), ribs[p + 2].w);
    let along = sin(3.14159 * min(1.0, 0.12 + 0.80 * q.y)); /* (it leaves its ribs flat, and swells between them: or what it swells by hides them) */ let wind = h.x * h.z * along * x * smoothstep(-0.03, 0.26, q.x) * smoothstep(-0.03, 0.26, 1.0 - q.x) * mix(1.0, smoothstep(0.0, 0.30, q.y), ribs[p + 2].w) * (1.0 - shut);
    // (Its free edge trembles in the air that leaves it.)
    let shiver = smoothstep(0.45, 1.0, q.y) * abs(h.z) * 0.020 * (1.0 - shut) * sin(q.y * 15.0 - time * 17.0 + 4.0 * q.x) * x;
    // (It is fast to their undersides, or it would bury them when it is full.)
    let e = ribs[p + 3]; let l0 = ribs[p + ${HEAD}].xyz; let r0 = ribs[p + ${HEAD + POINTS}].xyz; let root = select(q.x > e.w, mix(e.xyz, r0, (q.x - e.w) / max(1.0 - e.w, 0.001)), mix(l0, e.xyz, q.x / max(e.w, 0.001))); let hangs = (root - mix(l0, r0, q.x)) * (step(0.001, e.w) * pow(max(1.0 - u, 0.0), ${BENT.toFixed(2)}));
    let below = mix(l4.w, r4.w, q.x); return l + d * q.x + hangs + n * (pleat + wind + shiver - mix(below, 0.25 * below, shut));
}
/** Where a point of it is now. c.x: which panel. */
fn web(q: vec2<f32>, c: vec4<f32>, time: f32) -> Web {
    let p = ((c.x + 0.5) as i32) * ${STRIDE}; let e = 0.006; let a = vec2<f32>(max(q.x - e, 0.0), q.y); let b = vec2<f32>(min(q.x + e, 1.0), q.y); let f = vec2<f32>(q.x, max(q.y - e, 0.012)); let g = vec2<f32>(q.x, clamp(q.y + e, 0.024, 1.0));
    let m = cross(web_at(p, g, time) - web_at(p, f, time), web_at(p, b, time) - web_at(p, a, time)); let out = ribs[p + 2].xyz; let s = length(m); let n = select(s > 0.0000000001, m / max(s, 0.0000000001), out);
    return Web(web_at(p, q, time), select(dot(n, out) < 0.0, -n, n), c.y, ribs[p].w);
}`;

export function webbed(panels, { along = 40, across = 48 } = {}) {
    const o = { P: [], N: [], U: [], C: [], W: [], B: [], I: [] }, on = (list, u) => { const f = clamp(u, 0, 0.99999) * (list.length - 1), i = Math.floor(f), t = f - i; return { p: V.mix(list[i][0], list[i + 1][0], t), a: list[i][1], b: list[i + 1][1], t }; };
    panels.forEach(({ a, b, drawn, bent }, w) => {
        const hangs = (v, e) => { if (!bent) return [0, 0, 0]; const { at: [c], q } = bent, root = v < q ? V.mix(a[0][0], c, v / q) : V.mix(c, b[0][0], (v - q) / (1 - q)); return V.mul(V.sub(root, V.mix(a[0][0], b[0][0], v)), (1 - e) ** BENT); };
        if (a.length > POINTS || b.length > POINTS || a.length < 2 || b.length < 2) throw new Error(`webs.js: a rib is 2 to ${POINTS} places`); const from = o.P.length / 3;
        for (let i = 0; i <= along; i++) for (let j = 0; j <= across; j++) {
            const u = i / along, v = j / across, e = u * (1 - drawn * 4 * v * (1 - v) * u * u), l = on(a, e), r = on(b, e); o.P.push(...V.add(V.mix(l.p, r.p, v), hangs(v, e))); o.N.push(0, 1, 0); o.U.push(v, u); o.C.push(w, V.len(V.sub(l.p, r.p)), 0, 1);
            o.B.push(l.a, l.b, r.a, r.b); o.W.push((1 - v) * (1 - l.t), (1 - v) * l.t, v * (1 - r.t), v * r.t); if (i < along && j < across) { const c = from + i * (across + 1) + j, d = c + across + 1; o.I.push(c, d, c + 1, c + 1, d, d + 1); }
        }
    });
    const all = new Float32Array(4 * STRIDE * panels.length), far = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]), open = panels.map(({ a, b }) => far(a.at(-1)[0], b.at(-1)[0]));
    panels.forEach(({ a, b, full, drawn, under = 0, pleats = 4, rooted = 0 }, w) => { const at = 4 * STRIDE * w; all.set([full, drawn, 0, 0, a.length, b.length, 0, pleats, 0, 0, 0, rooted], at); for (const [rib, from] of [[a, HEAD], [b, HEAD + POINTS]]) rib.forEach(([, , own = under], i) => { all[at + 4 * (from + i) + 3] = own; }); a.forEach(([p], i) => all.set(p, at + 4 * (HEAD + 2 * POINTS + i))); b.forEach(([p], i) => all.set(p, at + 4 * (HEAD + 3 * POINTS + i))); });
    const put = (M, [p, bone]) => { const m = 16 * bone; return [0, 1, 2].map((e) => M[m + e] * p[0] + M[m + 4 + e] * p[1] + M[m + 8 + e] * p[2] + M[m + 12 + e]); };
    return { P: new Float32Array(o.P), N: new Float32Array(o.N), U: new Float32Array(o.U), C: new Float32Array(o.C), W: new Float32Array(o.W), B: new Uint32Array(o.B), I: new Uint32Array(o.I), count: panels.length, size: all.length,
        fold(M, loads = []) {
            panels.forEach(({ a, b, out, bent, side = 0 }, w) => { const at = 4 * STRIDE * w; if (bent) all.set([...put(M, bent.at), bent.q], at + 12); const l = a.map((q) => put(M, q)), r = b.map((q) => put(M, q)); l.forEach((p, i) => all.set(p, at + 4 * (HEAD + i))); r.forEach((p, i) => all.set(p, at + 4 * (HEAD + POINTS + i)));
                all[at + 2] = loads[side] ?? 0; all[at + 3] = clamp(1 - far(l.at(-1), r.at(-1)) / (0.75 * open[w])); all.set([M[16 * out + 4], M[16 * out + 5], M[16 * out + 6]], at + 8); });
            return all;
        } };
}
