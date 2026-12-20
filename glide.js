// A flight on wings that hardly beat, from one place and pace to another. Its way is the unknown, a smooth line pinned at both ends; what is asked of it
// (least squares, Levenberg's way) is that wings could have made it: that all it feels besides its weight is their lift, no more than they can give at that
// pace, and their drag, with now and then a beat.
//   const f = glide({ from: { at, go }, to: { at, go }, time, by: [[x, y, z]...] (a first guess at its way), K, most, drag, sea, flare, wall? })
// thrust?(t): how hard its beats are to drive it along then, m/s2 (a great stroke, some 10 to 20);
//     -> { time, at(t), go(t), feels(t) (what it feels, m/s2, its weight left out), set(t) -> { cl, bank, beat }, missed }
// K: half the air's weight times its wings' size over its own weight, 1/m; most: how hard its wings can be set before they let go;
// flare: the last seconds, in which it beats against the air as hard as it needs.
const G = 9.81, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(dot(a, a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function glide({ from, to, time, by, K, most = 1.8, drag = [0.045, 0.06], sea = -38, flare = 1.3, wall, thrust, M = 30, rounds = 60 }) {
    const P = 3 * M, spans = M - 3;
    /** Its place, pace and what speeds it at t, of control points x (a uniform cubic B-spline over T = x[P]). */
    const line = (x, t) => {
        const h = x[P] / spans, f = clamp(t / h, 0, spans - 1e-9), i = Math.floor(f), u = f - i, w = [(1 - u) ** 3 / 6, (4 - 6 * u * u + 3 * u ** 3) / 6, (1 + 3 * u + 3 * u * u - 3 * u ** 3) / 6, u ** 3 / 6], d = [-((1 - u) ** 2) / 2, (3 * u * u - 4 * u) / 2, (1 + 2 * u - 3 * u * u) / 2, u * u / 2], e = [1 - u, 3 * u - 2, 1 - 3 * u, u], p = [0, 0, 0], v = [0, 0, 0], a = [0, 0, 0];
        for (let k = 0; k < 4; k++) for (let c = 0; c < 3; c++) { const q = x[3 * (i + k) + c]; p[c] += w[k] * q; v[c] += d[k] * q / h; a[c] += e[k] * q / (h * h); }
        return [p, v, a, i];
    };
    /** What its wings give there: along its way, and across it; how far it is banked. */
    const wings = (v, a) => { const V = Math.max(0.5, len(v)), d = v.map((c) => c / V), f = [a[0], a[1] + G, a[2]], along = dot(f, d), cross = f.map((c, k) => c - along * d[k]), flat = Math.hypot(d[0], d[2]) || 1e-6, n = [-d[1] * d[0] / flat, flat, -d[1] * d[2] / flat], side = [d[2] / flat, 0, -d[0] / flat], up = dot(cross, n), out = dot(cross, side), cl = Math.hypot(up, out) / (K * V * V); return { V, along, up, out, cl, beat: along + K * V * V * (drag[0] + drag[1] * cl * cl), bank: Math.atan2(out, up), f }; };
    const SAMPLES = 4 * spans;
    const rows = []; // (Which control points each row hangs on: the first, or -1 for all.)
    function off(x, only) {
        const r = []; rows.length = 0; const T = x[P], push = (at, ...v) => { for (const c of v) { r.push(c); rows.push(at); } };
        for (const [t, to3] of [[0, from], [T, to]]) { const [p, v, , i] = line(x, t); for (let k = 0; k < 3; k++) push(i, 40 * (p[k] - to3.at[k]), 25 * (v[k] - to3.go[k])); }
        for (let s = 0; s <= SAMPLES; s++) {
            const t = T * s / SAMPLES, [p, v, a, i] = line(x, t), w = wings(v, a), last = smooth((t - T + flare) / (0.5 * flare)), held = 1 - last, first = smooth(t / 0.5), drives = thrust?.(t) ?? 0;
            push(i, 2.5 * held * Math.max(0, w.cl - most), 0.1 * held * (w.cl - 0.8), held * 0.35 * (1 + Math.min(1, drives)) * (w.beat - 0.5 - drives), held * 1.2 * Math.max(0, w.beat - 4 - 1.3 * drives), held * 1.6 * Math.max(0, -0.2 - w.beat), 0.5 * held * first * Math.max(0, 1.5 - w.up), last * 0.25 * Math.max(0, len(w.f) - 17), 1.5 * Math.max(0, sea - p[1]), wall ? 2 * Math.max(0, wall(t, T) - p[2]) : 0);
        }
        for (let i = 0; i + 3 < M; i++) for (let k = 0; k < 3; k++) push(i, 0.09 * (x[3 * i + k] - 3 * x[3 * i + 3 + k] + 3 * x[3 * i + 6 + k] - x[3 * i + 9 + k]) / (T / spans) ** 2);
        push(-1, 0.2 * (T - time)); return r;
    }
    // The guess: evenly along it, its ends as they must be.
    const guess = [from.at, ...by, to.at], far = [0]; for (let i = 1; i < guess.length; i++) far.push(far[i - 1] + len(guess[i].map((v, k) => v - guess[i - 1][k])));
    let x = []; for (let i = 0; i < M; i++) { const d = clamp((i - 1) / (M - 3), 0, 1) * far.at(-1); let j = 0; while (j < far.length - 2 && far[j + 1] < d) j++; const u = (d - far[j]) / (far[j + 1] - far[j]); for (let k = 0; k < 3; k++) x.push(guess[j][k] + (guess[j + 1][k] - guess[j][k]) * u); } x.push(time);
    let r = off(x), cost = r.reduce((s, v) => s + v * v, 0), soft = 1e-2; const n = x.length;
    for (let round = 0; round < rounds && soft < 1e9; round++) {
        const J = x.map((v, j) => { const y = x.slice(), e = 1e-4; y[j] += e; const q = off(y); return Float64Array.from(q, (c, i) => (c - r[i]) / e); }), A = J.map((a, i) => { const row = new Float64Array(n + 1); for (let j = 0; j < n; j++) if (i === n - 1 || j === n - 1 || Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) < 4) { let s = 0; const b = J[j]; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; row[j] = s; } let s = 0; for (let k = 0; k < a.length; k++) s -= a[k] * r[k]; row[n] = s; return row; });
        for (let tries = 0; tries < 10; tries++) {
            const D = A.map((row, i) => { const q = Float64Array.from(row); q[i] = q[i] * (1 + soft) + 1e-6; return q; });
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = D[j][i] / D[i][i]; if (f) for (let k = i; k <= n; k++) D[j][k] -= f * D[i][k]; }
            const d = new Array(n); for (let i = n - 1; i >= 0; i--) { let v = D[i][n]; for (let j = i + 1; j < n; j++) v -= D[i][j] * d[j]; d[i] = v / D[i][i]; }
            const y = x.map((v, i) => v + clamp(d[i], -5, 5)), q = off(y), c = q.reduce((s, v) => s + v * v, 0);
            if (c < cost) { const little = cost - c < 1e-5 * cost; x = y; r = q; cost = c; soft = Math.max(1e-9, soft / 5); if (little) soft = 1e10; break; } soft *= 6;
        }
    }
    const T = x[P], end = line(x, T);
    return { time: T, cost, at: (t) => line(x, clamp(t, 0, T))[0], go: (t) => line(x, clamp(t, 0, T))[1], feels: (t) => { const a = line(x, clamp(t, 0, T))[2]; return [a[0], a[1] + G, a[2]]; }, set: (t) => { const [, v, a] = line(x, clamp(t, 0, T)); return wings(v, a); }, missed: [len(end[0].map((v, k) => v - to.at[k])), len(end[1].map((v, k) => v - to.go[k]))] };
}
