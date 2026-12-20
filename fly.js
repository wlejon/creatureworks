// Flying, for a score (act.js): where it goes off the ground, and what its wings must push for it to go so.
//   fly: { off, on (s: when its last foot leaves, when its first is down) | air: [[off, on]...] (more than once; off before it begins: it comes flying; on after it ends: it goes),
//          apart?: [leaving, landing] (how far apart its fores and hinds are: 0, all its feet at once), first?: 'fore' (they land first),
//          way: [[t, x, z, yaw]...] (where it is, all along) | speed: [[t, m/s]...], turns?: [[t, rad/s]...] (round: what those add to, rad), aside?: [[t, m/s to its left]...], from?: [x, z, yaw],
//          up: [[t, m over its standing height]...], face?: [[t, rad]...] (off the way it goes),
//          legs?: [[t, 0 trailed behind .. 1 hung under it .. 2 put out before it]...], bob? (how much its beats heave it, 1) }
import { keyed } from "./course.js";
const STEP = 1 / 120, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
/** A function of time told in samples, evened `w` seconds wide. */
function sampled(f, from, to, w) {
    const n = Math.ceil((to - from) / STEP) + 2, r = Math.ceil(3 * w / STEP), a = Float64Array.from({ length: n + 2 * r }, (_, i) => f(from + (i - r) * STEP)), out = new Float64Array(n); let m = 0; const K = Array.from({ length: 2 * r + 1 }, (_, k) => { const g = Math.exp(-(((k - r) * STEP / w) ** 2) / 2); m += g; return g; });
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k <= 2 * r; k++) s += K[k] * a[i + k]; out[i] = s / m; }
    return reads(out, from);
}
const reads = (a, from) => { const n = a.length; return (t) => { const q = clamp((t - from) / STEP, 0, n - 1.001), i = Math.floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); }; };
const sums = (f, from, to, first) => { const n = Math.ceil((to - from) / STEP) + 2, a = new Float64Array(n); let z = 0; for (let i = 0; i < n; i++) { if (i) a[i] = a[i - 1] + f(from + (i - 0.5) * STEP) * STEP; if (Math.abs(from + i * STEP) < STEP / 2) z = a[i]; } for (let i = 0; i < n; i++) a[i] += first - z; return reads(a, from); };
/** -> { air, x(t), z(t), yaw(t), high(t), airborne(t) 0..1, legs(t) } over from..to; `pace`: against a deer. */
export function flown(fly, { from, to, pace }) {
    const w = 0.16 / pace, air = fly.air ?? [[fly.off, fly.on]], ease = (keys, k) => sampled(keyed(keys), from, to, k * w), face = fly.face ? ease(fly.face, 1) : () => 0;
    const rest = { air, high: ease(fly.up, 0.5), legs: fly.legs ? keyed(fly.legs) : () => 0, airborne: (t) => air.reduce((s, [off, on]) => Math.max(s, /* (its first stroke helps its legs) */ smooth(off - 0.3 / pace, off + 0.06 / pace, t) * (1 - smooth(on - 0.02 / pace, on + 0.22 / pace, t))), 0) };
    if (fly.way) { const [x, z, yaw] = [1, 2, 3].map((k) => ease(fly.way.map((p) => [p[0], p[k]]), 0.7)); return { ...rest, x, z, yaw: (t) => yaw(t) + face(t) }; }
    const rate0 = fly.turns ? keyed(fly.turns) : () => 0; let total = 0; for (let t = from; t < to; t += STEP) total += rate0(t) * STEP;
    const k = fly.round && total ? fly.round / total : 1, [x0, z0, a0] = fly.from ?? [0, 0, 0], speed = ease(fly.speed, 0.6), rate = sampled((t) => k * rate0(t), from, to, 1.5 * w), aside = fly.aside ? ease(fly.aside, 1) : () => 0;
    const way = sums(rate, from, to, a0), x = sums((t) => speed(t) * Math.sin(way(t)) + aside(t) * Math.cos(way(t)), from, to, x0), z = sums((t) => speed(t) * Math.cos(way(t)) - aside(t) * Math.sin(way(t)), from, to, z0);
    return { ...rest, x, z, yaw: (t) => way(t) + face(t) };
}
/** How its legs are carried in the air: from its hip, [out, up, ahead] for a leg `h` long that goes with its body (pitched `p`, its hip `at` from its middle). */
export function carried(how, h, p, at, fore) {
    const [[a, b], [c, d], [e, f]] = fore ? /* (folded up before its breast: drawn back, its upper arms go into its ribs) */ [[-0.56, 0.45], [-0.64, 0.36], [-0.72, 0.34]] : [[-0.52, -0.7], [-0.8, -0.12], [-0.8, 0.36]], u = clamp(how), v = clamp(how - 1), y = h * (a + (c - a) * u + (e - c) * v), z = h * (b + (d - b) * u + (f - d) * v), q = Math.cos(p), s = Math.sin(p);
    return [(fore ? 0.1 : 0.07) + (fore ? 0 : 0.03) * v,q * (at[1] + y) - s * (at[2] + z) - at[1], s * (at[1] + y) + q * (at[2] + z) - at[2]];
}
