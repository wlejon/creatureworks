// A way through places, by length: what a spine follows.
//   wayThrough([[x, y, z]...]) -> { at(s) -> its place s along it, to(i) -> how far along point i is, long }
// A body that goes where its nose has been has its nose at s and each link of it at s - (how far behind the nose it is).
import { V, clamp } from '../bodies/vec.js';

/** (Centripetal Catmull-Rom: it goes through every point, and makes no loop where two are close together.) */
export function wayThrough(points, fine = 60) {
    const n = points.length, raw = [], knot = (p, q) => Math.sqrt(Math.max(1e-6, V.len(V.sub(q, p))));
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < fine; k++) {
        const t = k / fine, [a, b, c, d] = [-1, 0, 1, 2].map((e) => points[clamp(i + e, 0, n - 1)]), t1 = knot(a, b), t2 = t1 + knot(b, c), t3 = t2 + knot(c, d), x = t1 + (t2 - t1) * t;
        const w = (p, q, u, v) => V.add(V.mul(p, (v - x) / (v - u)), V.mul(q, (x - u) / (v - u))), A1 = w(a, b, 0, t1), A2 = w(b, c, t1, t2), A3 = w(c, d, t2, t3); raw.push({ p: w(w(A1, A2, 0, t2), w(A2, A3, t1, t3), t1, t2), i: i + t });
    }
    let S = 0; const T = [{ s: 0, p: raw[0].p, i: 0 }]; for (let k = 1; k < raw.length; k++) { S += V.len(V.sub(raw[k].p, raw[k - 1].p)); T.push({ s: S, p: raw[k].p, i: raw[k].i }); }
    return { long: S, to: (i) => (T.find((q) => q.i >= i) ?? T[T.length - 1]).s,
        at(s) { let a = 0, b = T.length - 1; s = clamp(s, 0, S); while (b - a > 1) { const m = (a + b) >> 1; if (T[m].s <= s) a = m; else b = m; } return V.mix(T[a].p, T[b].p, (s - T[a].s) / (T[b].s - T[a].s || 1)); } };
}
