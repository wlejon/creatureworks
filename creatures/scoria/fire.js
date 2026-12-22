// Scoria's fire: one body of flame, looked through step by step along each line of sight, not a heap of cards. Every part of it is known by when it left her lips: that is what its shape is made of, so its tongues go
// out with it, slower and slower, are drawn out where it is fast and roll up where it is stopped, and none swims in its place.
//   jetOf({ out(t) -> [from where, which way] (m, a unit), blown(t) -> 0 .. 1 }) -> { module(PARAMS, NOISE), place(t, last, eye, m) -> its card's matrix into m, nodes: what its buffer 'jet' is to hold after place() }
import { V, clamp } from '../../bodies/vec.js';

/** How fast it leaves her (m/s), how it is held up by the air (1/s): it comes FAST / DRAG far and no farther; and how long it burns (s). */
const FAST = 14.0, DRAG = 2.7, BURNS = 1.15, MANY = 48, HEAD = 4, REACH = FAST / DRAG * (1 - Math.exp(-DRAG * BURNS));
const WIDE = (s) => 0.020 + 0.055 * s + 0.050 * s * s;

const module = (PARAMS, NOISE) => `
module hook;
import mesh;
${PARAMS}
${NOISE}
@binding(4, 14) var jet: read_buffer<vec4<f32>>;
struct Part { at: vec3<f32>, age: f32, much: f32 }
fn part(s: f32) -> Part { let f = clamp(s / ${REACH.toFixed(4)}, 0.0, 0.9999) * ${(MANY - 1).toFixed(1)}; let i = f as i32; let u = f - (i as f32); let a = mix(jet[${HEAD} + i], jet[${HEAD + 1} + i], u); let b = mix(jet[${HEAD + MANY} + i], jet[${HEAD + MANY + 1} + i], u); return Part(a.xyz, a.w, b.x); }
fn wide_at(s: f32) -> f32 { return 0.020 + 0.055 * s + 0.050 * s * s; }
/** How hot (1 white .. 0 out) as light. */
fn glows(h: f32) -> vec3<f32> { let h2 = h * h; return vec3<f32>(1.0, 0.040, 0.002) * 0.42 * h + vec3<f32>(1.0, 0.17, 0.006) * 1.05 * h2 + vec3<f32>(1.0, 0.46, 0.06) * 1.7 * h2 * h2 + vec3<f32>(1.0, 0.80, 0.42) * 5.5 * h2 * h2 * h2 * h2 * h2; }
pub fn vertex(v: mesh::Vertex) -> mesh::Vertex { return v; }
pub fn fragment(v: mesh::Vertex, s: mesh::Surface) -> mesh::Surface {
    var o = s; let eye = params.cam.xyz; let mid = length(v.world_pos); let d = v.world_pos / mid; let root = jet[0].xyz; let way = jet[1].xyz; let x = jet[2].xyz; let y = jet[3].xyz;
    let here = clamp(dot(eye + v.world_pos - root, way), 0.0, ${REACH.toFixed(4)}); let half_ = 1.75 * wide_at(min(here + 0.15, ${REACH.toFixed(4)})) / max(0.45, length(cross(d, way))); let step_ = 2.0 * half_ / 88.0;
    var light = vec3<f32>(0.0); var left = 1.0;
    for (var i: i32 = 0; i < 88; i += 1) {
        if (left < 0.02) { break; }
        let p = eye + d * (mid - half_ + step_ * ((i as f32) + 0.5)); let l = dot(p - root, way); if (l < 0.0 || l > ${(REACH - 0.01).toFixed(4)}) { continue; }
        let line = part(l); let w = wide_at(l); let off = p - line.at; let q = vec2<f32>(dot(off, x), dot(off, y)) / w; let r = length(q); if (r > 1.75) { continue; }
        // (Not all of it is thrown as far: or its end is a wall.)
        let short = 0.44 * n3(vec3<f32>(q * 1.7, params.time * 1.6)) * smoothstep(0.3, 2.2, l); let c = part(l * (1.0 + 0.03 * r * r + short + 0.30 * n3(vec3<f32>(q * 4.1, params.time * 2.3)) * smoothstep(0.3, 2.2, l))); if (c.much < 0.01) { continue; }
        // (But its grain is laid by the smooth of that alone: where the one ran steep from side to side, the other came out as stripes.)
        let laid = part(l * (1.0 + 0.03 * r * r + 0.12 * smoothstep(0.3, 2.2, l) + 0.25 * short));
        // (What is outermost is held back by the air: it is older than the middle at the same place, and so the whole turns itself inside out as it goes.)
        let born = params.time - laid.age - 0.12 * laid.age * r * r; let k = vec3<f32>(q * 1.15, born * 6.0);
        let pull = vec3<f32>(n3(k * 0.9 + vec3<f32>(3.0, 7.0, 1.0)), n3(k * 0.9 + vec3<f32>(19.0, 2.0, 5.0)), n3(k * 0.9 + vec3<f32>(8.0, 31.0, 9.0))) - vec3<f32>(0.5);
        let m = k + pull * (0.25 + 2.6 * c.age) + vec3<f32>(0.0, -0.8 * c.age, 0.0);
        let big = n3(m * 1.5); let some = n3(m * 3.3 + vec3<f32>(5.0)); /* (the fine of it long at her lips: where it is stopped it lies pressed together, and is as long as it is wide only there) */ let g = m * vec3<f32>(1.0, 1.0, 0.35); let n = 0.46 * big + 0.27 * some + 0.17 * n3(g * 7.1) + 0.10 * n3(g * 15.0);
        /* (torn from her lips on: smooth, its first metre was a spike) */ let torn = mix(0.9, 2.7, smoothstep(0.0, 0.26, c.age)); let gone = 1.25 * smoothstep(0.24, 0.95, c.age) + 0.45 * smoothstep(0.60, 0.95, c.age);
        let f = 0.92 - r - gone + torn * (n - 0.5) - 1.2 * (1.0 - c.much);
        // Flame: it has an edge. Round it and after it, soot.
        let burns = smoothstep(0.0, mix(0.55, 0.05, min(c.age * 5.0, 1.0)), f); let soot = smoothstep(-0.42, 0.05, f) * (1.0 - burns) * smoothstep(0.22, 0.70, c.age) * smoothstep(${BURNS.toFixed(2)}, 0.85, c.age);
        // (Between two tongues it burns less hot: folds.)
        let fold = 1.0 - abs(2.0 * some - 1.0); let hot = clamp(0.98 - 1.02 * c.age + 1.3 * (n - 0.5) * smoothstep(0.02, 0.2, c.age) + 0.30 * min(f, 0.8) - 0.45 * smoothstep(0.75, 1.4, r) * smoothstep(0.05, 0.25, c.age) -0.50 * fold * fold * smoothstep(0.04, 0.3, c.age), 0.0, 1.0);
        let stops = 1.0 - exp(-(burns * 3.2 + soot * 0.95) / w * step_); let a = left * stops;
        light = light + a * mix(vec3<f32>(0.020, 0.015, 0.015), glows(hot), burns / max(burns + soot * 0.30, 0.0001)); left = left * (1.0 - stops);
    }
    let all = 1.0 - left; o.alpha = clamp(all, 0.0, 0.99); o.base_color = vec3<f32>(0.0); o.specular = 0.0; o.roughness = 1.0; o.emissive = light / max(all, 0.001) * params.white; return o;
}`;

export function jetOf({ out, blown }) {
    const nodes = new Float32Array(4 * (HEAD + 2 * MANY)), FINE = 70;
    return { module, nodes, burns: (t, [a, b]) => t > a && t < b + BURNS,
        /** (`last`: when she stops. From then on it hangs in the air as she left it, whatever her head does: laid along her head still, what burned on sank as she let it sink.) */
        place(t, last, eye, m) {
            const [root, way] = out(Math.min(t, last)), rows = []; let far = -1;
            // (Where each part of it is by now: it went the way her head faced then, not the way it does now.)
            for (let i = 0; i <= FINE; i++) { const age = BURNS * i / FINE, [p, w] = out(Math.min(t - age, last)), go = FAST / DRAG * (1 - Math.exp(-DRAG * age)), at = V.add(V.add(p, V.mul(w, go)), [0, 0.75 * age * age, 0]), l = V.dot(V.sub(at, root), way); if (l <= far) continue; far = l; rows.push([l, at, age, blown(t - age)]); }
            const x = V.unit(V.cross([0, 1, 0], way)), y = V.cross(way, x); nodes.set([...root, 0, ...way, 0, ...x, 0, ...y, 0]);
            for (let k = 0, i = 0; k < MANY; k++) { const l = REACH * k / (MANY - 1); while (i < rows.length - 2 && rows[i + 1][0] < l) i++; const [a, b] = [rows[i], rows[i + 1]], u = clamp((l - a[0]) / (b[0] - a[0] || 1)), at = V.mix(a[1], b[1], u); nodes.set([...at, a[2] + (b[2] - a[2]) * u], 4 * (HEAD + k)); nodes.set([l > b[0] ? 0 : a[3] + (b[3] - a[3]) * u, 0, 0, 0], 4 * (HEAD + MANY + k)); }
            // (Its card goes through its middle, and faces the eye: so her cheek on this side lies before it, and the other behind it.)
            const mid = V.add(root, V.mul(way, REACH / 2)), z = V.unit(V.cross(V.cross(way, V.sub(eye, mid)), way)), up = V.cross(z, way), high = 2 * 2.0 * WIDE(REACH) + 0.8; for (let r = 0; r < 3; r++) m.set([way[r] * REACH, up[r] * high, z[r], mid[r]], 4 * r); m.set([1, 1, 1, 1], 12);
        } };
}
