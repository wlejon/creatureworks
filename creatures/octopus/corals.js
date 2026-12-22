// What grows on the octopus's reef, each kind a shape of its own: { P, N, C, I }. C: how far along it is to its tip, a number of its own, how much it gives way to the water, how much of it is a mouth.
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';
const TAU = 2 * Math.PI, start = () => ({ P: [], N: [], C: [], I: [] });
export const done = (g) => ({ P: new Float32Array(g.P), N: new Float32Array(g.N), C: new Float32Array(g.C), I: new Uint32Array(g.I) });

/** A round stem through places, as thick as it is told at each, closed at its end. */
function stem(g, Q, R, { sides = 7, from = 0, to = 1, own = 0, give = 0 } = {}) {
    let u = null; const first = g.P.length / 3, n = Q.length; for (let k = 0; k < n; k++) { const d = V.unit(V.sub(Q[Math.min(n - 1, k + 1)], Q[Math.max(0, k - 1)])); u = V.unit(u ? V.sub(u, V.mul(d, V.dot(u, d))) : V.cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const w = V.cross(d, u), a = from + (to - from) * k / (n - 1); for (let j = 0; j < sides; j++) { const t = TAU * j / sides, o = V.add(V.mul(u, Math.cos(t)), V.mul(w, Math.sin(t))); g.P.push(...V.add(Q[k], V.mul(o, R[k]))); g.N.push(...o); g.C.push(a, own, give * a, 0); } if (k) for (let j = 0; j < sides; j++) { const p = first + (k - 1) * sides + j, q = first + (k - 1) * sides + (j + 1) % sides; g.I.push(p, q, p + sides, q, q + sides, p + sides); } }
    const d = V.unit(V.sub(Q[n - 1], Q[n - 2])), top = g.P.length / 3; g.P.push(...V.add(Q[n - 1], V.mul(d, R[n - 1] * 0.8))); g.N.push(...d); g.C.push(to, own, give * to, 0.3); for (let j = 0; j < sides; j++) g.I.push(top - sides + j, top - sides + (j + 1) % sides, top);
}
/** Staghorn: fingers that fork, each turning up to the light. */
export function staghorn(seed, many = 7) {
    const rnd = random(seed), g = start(), grow = (p, d, r, long, deep, at) => { const Q = [p], R = [r], n = 5; let e = d; for (let k = 1; k <= n; k++) { e = V.unit(V.add(e, [0.20 * (rnd() - 0.5), 0.10 + 0.1 * rnd(), 0.20 * (rnd() - 0.5)])); Q.push(V.add(Q[k - 1], V.mul(e, long / n))); R.push(r * (1 - 0.42 * k / n)); } const own = rnd(); stem(g, Q, R, { from: at, to: Math.min(1, at + 0.36), own });
        if (deep > 0) for (let k = 0, m = 2 + (rnd() < 0.55 ? 1 : 0); k < m; k++) { const i = 2 + Math.floor(rnd() * (n - 2)), a = TAU * rnd(), o = V.unit(V.add(V.mul(e, 0.75), [0.8 * Math.cos(a), 0.15, 0.8 * Math.sin(a)])); grow(Q[i], o, R[i] * 0.86, long * (0.62 + 0.3 * rnd()), deep - 1, Math.min(0.9, at + 0.26)); } };
    for (let k = 0; k < many; k++) { const a = TAU * (k + 0.6 * rnd()) / many, t = 0.35 + 0.65 * rnd(); grow([0.10 * Math.cos(a) * t, -0.03, 0.10 * Math.sin(a) * t], V.unit([Math.cos(a) * t, 0.9, Math.sin(a) * t]), 0.017 + 0.006 * rnd(), 0.26 + 0.12 * rnd(), 3, 0); } return done(g);
}
/** A table: a low plate on a foot, its top all short upright fingers. */
export function table(seed) {
    const rnd = random(seed), g = start(), A = 72, B = 14, edge = (a) => 1 + 0.16 * mottle(2.2 * Math.cos(a), 2.2 * Math.sin(a), seed), high = (r, a) => 0.24 + 0.10 * r * r + 0.03 * mottle(3 * r * Math.cos(a), 3 * r * Math.sin(a), seed + 3);
    for (const under of [0, 1]) { const o = g.P.length / 3; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = TAU * i / A, r = j / B * edge(a), y = under ? Math.min(high(r, a) - 0.018, 0.27 * smooth(0.02, 0.45, r) - 0.02) : high(r, a), rr = under && j < 3 ? Math.max(r, 0.10) : r; g.P.push(0.5 * rr * Math.cos(a), y, 0.5 * rr * Math.sin(a)); g.N.push(0, under ? -1 : 1, 0); g.C.push(under ? 0.05 : 0.35 + 0.5 * smooth(0.8, 1, j / B), 0.5, 0, 0); if (j < B && i < A) { const k = o + j * (A + 1) + i; if (under) g.I.push(k, k + A + 1, k + 1, k + 1, k + A + 1, k + A + 2); else g.I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } }
    for (let k = 0; k < 620; k++) { const a = TAU * rnd(), r = Math.sqrt(rnd()) * edge(a) * 0.98, h = 0.022 + 0.030 * rnd(), out = 0.5 * r * r, p = [0.5 * r * Math.cos(a), high(r, a) - 0.004, 0.5 * r * Math.sin(a)], d = V.unit([out * Math.cos(a) + 0.2 * (rnd() - 0.5), 1, out * Math.sin(a) + 0.2 * (rnd() - 0.5)]); stem(g, [p, V.add(p, V.mul(d, h * 0.55)), V.add(p, V.mul(d, h))], [0.0085, 0.0075, 0.0045], { sides: 5, from: 0.3, to: 1, own: rnd() }); } return done(g);
}
/** A round head, its face in folds: how it is folded is for its shader (own: 0 a brain, 1 stars). */
export function head(seed) {
    const g = start(), A = 90, B = 34; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = TAU * i / A, t = 0.60 * Math.PI * j / B, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], r = 0.5 * (1 + 0.10 * mottle(1.7 * d[0] + seed, 1.7 * d[1], 1.7 * d[2]) + 0.035 * mottle(5 * d[0], 5 * d[1] + seed, 5 * d[2])); g.P.push(r * d[0], 0.86 * r * d[1] - 0.02, r * d[2]); g.N.push(...d); g.C.push(1 - j / B, 0, 0, 0); if (j < B && i < A) { const k = j * (A + 1) + i; g.I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } return done(g);
}
/** A fan: a net of thin stems in one plane, that leans with the water. */
export function fan(seed) {
    const rnd = random(seed), g = start(), grow = (p, a, r, long, deep, at) => { const Q = [p], R = [r], n = 6; let b = a; for (let k = 1; k <= n; k++) { b += 0.22 * (rnd() - 0.5) - 0.05 * b; Q.push(V.add(Q[k - 1], [Math.sin(b) * long / n, Math.cos(b) * long / n, 0.012 * (rnd() - 0.5)])); R.push(r * (1 - 0.35 * k / n)); } stem(g, Q, R, { sides: 5, from: at, to: at + 0.16, own: rnd(), give: 1 }); if (deep > 0) for (let k = 0; k < 4; k++) { const i = 1 + k + (rnd() < 0.5 ? 1 : 0), s = k % 2 ? 1 : -1; grow(Q[Math.min(n, i)], b + s * (0.45 + 0.35 * rnd()), Math.max(0.0016, R[Math.min(n, i)] * 0.66), long * (0.60 + 0.22 * rnd()), deep - 1, at + 0.14); } };
    for (const a of [-0.5, 0.02, 0.48]) grow([0.02 * a, -0.02, 0], a, 0.0085, 0.20, 3, 0.02); return done(g);
}
/** A cluster of tubes, open at their tops. */
export function tubes(seed, many = 6) {
    const rnd = random(seed), g = start(); for (let q = 0; q < many; q++) { const a = TAU * q / many + rnd(), s = 0.055 * (0.4 + rnd()), h = 0.13 + 0.22 * rnd(), w = 0.022 + 0.014 * rnd(), lean = 0.22 * rnd(), S = 20, rows = [[0, 0.75, 0], [0.3, 0.9, 0], [0.65, 1.05, 0], [0.92, 1.10, 0], [1, 1.02, 0.1], [0.995, 0.86, 0.5], [0.90, 0.74, 1], [0.5, 0.66, 1]], o = g.P.length / 3;
        rows.forEach(([y, r, inn], j) => { for (let i = 0; i <= S; i++) { const t = TAU * i / S, k = w * r * (1 + 0.10 * mottle(2 * Math.cos(t) + q, 6 * y, 2 * Math.sin(t)) + 0.045 * Math.cos(9 * t)), c = [s * Math.cos(a) + lean * h * y * y * Math.cos(a), h * y - 0.012, s * Math.sin(a) + lean * h * y * y * Math.sin(a)]; g.P.push(c[0] + k * Math.cos(t), c[1], c[2] + k * Math.sin(t)); const m = inn > 0.4 ? -1 : 1; g.N.push(m * Math.cos(t), j === 4 ? 1.5 : 0, m * Math.sin(t)); g.C.push(y, q / many, 0, inn); if (j && i < S) { const p = o + (j - 1) * (S + 1) + i; g.I.push(p, p + S + 1, p + 1, p + 1, p + S + 1, p + S + 2); } } }); } return done(g);
}
/** A tuft of weed: a few flat blades, each its own way. */
export function tuft(seed, many = 9) {
    const rnd = random(seed), g = start(); for (let q = 0; q < many; q++) { const a = TAU * rnd(), lean = 0.25 + 0.75 * rnd(), h = 0.6 + 0.6 * rnd(), w = 0.055 + 0.06 * rnd(), d = [Math.cos(a), Math.sin(a)], o = g.P.length / 3; for (let k = 0; k <= 4; k++) { const u = k / 4, x = 0.18 * d[0] + lean * u * u * h * d[0], z = 0.18 * d[1] + lean * u * u * h * d[1], y = h * u * (1 - 0.35 * lean * u) - 0.05, b = w * (1 - 0.75 * u * u) * (1 + 0.3 * Math.sin(7 * u + q)); g.P.push(x - d[1] * b, y, z + d[0] * b, x + d[1] * b, y, z - d[0] * b); const n = V.unit([-0.5 * d[0], 0.8, -0.5 * d[1]]); g.N.push(...n, ...n); g.C.push(u, q / many, u * u, 0, u, q / many, u * u, 0); if (k) { const i = o + 2 * k; g.I.push(i - 2, i - 1, i, i - 1, i + 1, i); } } } return done(g);
}
/** A bit of rubble: a broken finger of old coral, or a worn stone. */
export function bit(seed, long = 1) {
    const g = start(), A = 11, B = 7; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = TAU * i / A, t = Math.PI * j / B, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], r = 1 + 0.42 * mottle(1.4 * d[0] + seed, 1.4 * d[1], 1.4 * d[2]) + 0.18 * mottle(4 * d[0], 4 * d[1] + seed, 4 * d[2]); g.P.push(0.5 * r * d[0] * (0.75 + 0.25 * clamp(2 - long)), 0.36 * r * d[1], 0.5 * long * r * d[2]); g.N.push(...V.unit([d[0], 1.4 * d[1], d[2] / long])); g.C.push(0.5 + 0.5 * d[1], 0.5, 0, 0); if (j < B && i < A) { const k = j * (A + 1) + i; g.I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } return done(g);
}
/** A small fish, its head to +z, 1 long. C: from its nose to its tail; its fins 1; -; its eye 1. */
export function fish() {
    const g = start(), rows = [[0.5, 0.02, 0.01, 0], [0.45, 0.075, 0.04, 0], [0.36, 0.135, 0.062, 0.005], [0.22, 0.185, 0.072, 0.01], [0.05, 0.190, 0.066, 0.01], [-0.12, 0.145, 0.046, 0.005], [-0.25, 0.080, 0.024, 0], [-0.32, 0.052, 0.012, 0]], S = 12, blade = (Q, n) => { const o = g.P.length / 3; for (const p of Q) { g.P.push(...p); g.N.push(...n); g.C.push(0.5 - p[2], 1, 0, 0); } for (let k = 1; k + 1 < Q.length; k++) g.I.push(o, o + k, o + k + 1); };
    rows.forEach(([z, h, w, y], j) => { for (let i = 0; i <= S; i++) { const a = TAU * i / S, c = Math.cos(a), s = Math.sin(a); g.P.push(w * c, y + h * s, z); g.N.push(...V.unit([c / Math.max(w, 0.01) * 0.05, s / h * 0.05, z > 0.4 ? 0.6 : 0])); g.C.push(0.5 - z, 0, 0, j === 2 && (i === 1 || i === 5) ? 1 : 0); if (j && i < S) { const k = (j - 1) * (S + 1) + i; g.I.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1); } } });
    blade([[0, 0, -0.30], [0, 0.17, -0.50], [0, 0.05, -0.43], [0, 0, -0.41], [0, -0.05, -0.43], [0, -0.17, -0.50]], [1, 0, 0]); blade([[0, 0.17, 0.22], [0, 0.29, 0.02], [0, 0.23, -0.16], [0, 0.10, -0.22]], [1, 0, 0]); blade([[0, -0.15, 0.0], [0, -0.26, -0.12], [0, -0.09, -0.22]], [1, 0, 0]); return done(g);
}
