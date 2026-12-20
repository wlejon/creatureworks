// One that is a length of wire, always as long as it is. It bends itself into what it thinks of; each is drawn as one draws without lifting the pen.
//   const W = wired(score) -> { time, N, at(t, out: Float32Array 3N), mid(t), channel(name)(t), said }
// What is blended from one shape to the next is which way each bit of it points, never where it is: so it bends, and is never stretched; it springs past where it meant to go, and settles.
// score: { time, shapes: [{ t, form, over, lag (how much later its far end bends), back (it starts from its other end) }], place: [[t, x, z, yaw]...], hops: [[t, high, air]...], air: keys (how high), parts: { channel: keys } }
// channels, each form takes what it needs: head (its end looks up), turn (and round), wave, pace (how far a wave has gone along it), tall, tail, ear, nod, look, flap, smile, wink, brow, jaw, knot
import { ease, keyed } from "./cloth.js";
export const LONG = 3.3, THICK = 0.0085, N = 420;
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, soft = (a, b, v) => ease((v - a) / (b - a));
const about = (p, [x, y], a) => { const c = Math.cos(a), s = Math.sin(a), u = p[0] - x, v = p[1] - y; return [x + u * c - v * s, y + u * s + v * c, p[2] ?? 0]; };
export const FORMS = {
    // It lies along the ground; its first end is its head.
    worm(c, t) { const P = [], h = c('head'), tu = c('turn'), w = c('wave'), q = c('pace'); for (let i = 0; i <= 40; i++) { const u = i / 40, s = Math.max(0, 1 - u / 0.3), near = Math.min(1, u / 0.12); P.push([-1.6 + 3.2 * u + 0.35 * h * s * s, h * 0.66 * ease(s), near * (w * 0.17 * Math.sin(TAU * (2.4 * u + q))) + tu * 0.55 * h * s * s + 0.03 * Math.sin(9 * u)]); } return P; },
    // As a looper goes: a bend in the middle of it that comes and goes.
    spring(c) { const P = [], h = 0.95 * c('tall'), n = 7; for (let i = 0; i <= n * 14; i++) { const u = i / (n * 14), a = TAU * n * u, r = 0.3 / Math.sqrt(Math.max(0.5, c('tall'))) * (1 - 0.25 * soft(0.9, 1, u)); P.push([r * Math.cos(a) + c('nod') * h * u * u, h * u, r * Math.sin(a) + c('look') * h * u * u]); } return P.reverse(); },
    cat(c, t) {
        const tail = c('tail'), n = c('nod'), l = c('look'), e = c('ear'), up = 0.04 * (c('tall') - 1);
        const P = [[1.3, 0.75], [1.44, 0.56], [1.32, 0.2], [0.95, 0.03], [0.5, 0.02], [0.66, 0.22], [0.71, 0.5], [0.62, 0.88], [0.42, 1.22], [0.22, 1.45], [0.16, 1.62], [0.14, 1.78], [0.16, 2.04], [0.0, 1.88], [-0.12, 1.88], [-0.24, 2.06], [-0.29, 1.8], [-0.36, 1.66], [-0.5, 1.55], [-0.42, 1.45], [-0.24, 1.41], [-0.22, 1.2], [-0.28, 0.95], [-0.24, 0.6], [-0.27, 0.25], [-0.31, 0.07], [-0.45, 0.02], [-0.28, 0.0], [-0.14, 0.08], [-0.1, 0.4], [0.02, 0.62], [0.02, 0.3], [-0.04, 0.07], [-0.16, 0.02], [0.06, 0.0], [0.34, 0.01], [0.5, 0.2], [0.45, 0.45], [0.26, 0.52], [0.12, 0.4]].map((p) => [p[0], p[1], 0]);
        const turned = P.map((p, i) => { let q = p; if (i < 5) { const k = (5 - i) / 5; q = [p[0] + 0.1 * k * Math.cos(2 * tail), p[1] + 0.22 * tail * k * k, 0.5 * tail * k * k - 0.1 * k]; } if (i >= 10 && i <= 20) { if (i === 12) q = about(q, [0.08, 1.8], -0.7 * e); q = about(q, [0.05, 1.45], -0.42 * n); const x = q[0] - 0.02; q = [0.02 + x * Math.cos(l), q[1], x * -Math.sin(l) * 1]; } if (i >= 23 && i <= 29) q = [q[0], q[1], 0.16]; if (i >= 31 && i <= 35) q = [q[0], q[1], 0.18]; return [q[0], q[1] * (1 + up), q[2] + 0.015 * Math.sin(1.7 * t + p[1])]; }); return turned;
    },
    bird(c) {
        const f = c('flap'), n = c('nod'), legs = 1 - c('tuck'), wing = (s) => [[-0.16, 1.02, 0.06 * s], [-0.12, 1.08 + 0.45 * f, 0.5 * s], [0.04, 1.1 + 0.95 * f, 1.0 * s], [0.34, 1.06 + 0.8 * f, 1.02 * s], [0.4, 1.02 + 0.4 * f, 0.55 * s], [0.22, 0.98, 0.08 * s]], head = (p) => about(p, [-0.4, 0.95], 0.5 * n);
        return [...[[-1.02, 1.1, 0], [-0.84, 1.17, 0], [-0.66, 1.28, 0], [-0.48, 1.22, 0]].map(head), [-0.34, 1.05, 0], ...wing(1), [0.1, 1.0, 0], ...wing(-1), [0.6, 0.97, 0], [1.0, 1.1, 0.1], [1.14, 1.0, 0.1], [1.12, 0.92, -0.1], [0.8, 0.84, 0], [0.4, 0.72, 0], [0.12, 0.66, 0.06], [0.12 + 0.2 * (1 - legs), mix(0.6, 0.3, legs), 0.12], [0.1 + 0.22 * (1 - legs), mix(0.58, 0.04, legs), 0.12], [-0.06 + 0.3 * (1 - legs), mix(0.57, 0.01, legs), 0.12], [0.2 + 0.1 * (1 - legs), mix(0.57, 0.0, legs), 0.12], [0.12 + 0.2 * (1 - legs), mix(0.6, 0.3, legs), 0.08], [-0.04, 0.64, -0.06], [-0.04 + 0.2 * (1 - legs), mix(0.6, 0.3, legs), -0.12], [-0.06 + 0.2 * (1 - legs), mix(0.58, 0.04, legs), -0.12], [-0.2 + 0.3 * (1 - legs), mix(0.57, 0.01, legs), -0.12], [-0.04 + 0.2 * (1 - legs), mix(0.58, 0.02, legs), -0.12], [-0.1, 0.63, -0.04], [-0.36, 0.74, 0], ...[[-0.56, 0.95, 0], [-0.72, 1.06, 0], [-1.0, 1.07, 0]].map(head)];
    },
    // What is left of it when it has come down: all ends and loops.
    tangle(c, t) { const P = [], k = c('knot'), h = c('head'); for (let i = 0; i <= 120; i++) { const u = i / 120, a = 25 * u, end = Math.max(0, 1 - u / 0.1); P.push([0.55 * Math.sin(a + 0.7) * Math.cos(0.37 * a) + 0.3 * Math.sin(2.3 * a) + 0.5 * end, 0.34 + 0.3 * Math.sin(1.31 * a + 1) * k + 0.12 * Math.sin(2.9 * a) + h * 0.75 * end, 0.5 * Math.cos(0.83 * a) + 0.25 * Math.sin(1.9 * a + 2) + c('turn') * 0.4 * end]); } return P; },
    // A face, looking at whoever is there.
    face(c) {
        const s = c('smile'), w = c('wink'), b = c('brow'), l = 0.07 * c('look'), o = 0.14 * c('jaw'), eye = (p, shut) => [p[0] + l, 1.36 + (p[1] - 1.36) * (1 - 0.92 * shut), p[2]];
        const P = [[-0.78, 1.5 + 0.02 * b, -0.1], [-0.62, 1.66 + 0.1 * b, 0], [-0.4, 1.72 + 0.12 * b, 0.05], [-0.18, 1.6 + 0.03 * b, 0.06], ...[[-0.22, 1.4, 0.05], [-0.36, 1.48, 0.06], [-0.54, 1.44, 0.03], [-0.6, 1.34, 0], [-0.46, 1.25, 0.03], [-0.3, 1.27, 0.06], [-0.22, 1.36, 0.07]].map((p) => eye(p, 0.25 * Math.max(0, s) + c('lid'))), [-0.1, 1.38, 0.12], [-0.08, 1.16, 0.2], [-0.16, 0.98, 0.24], [-0.04, 0.91, 0.28], [0.1, 0.97, 0.22], [0.07, 1.16, 0.18], [0.1, 1.36, 0.12],
            ...[[0.22, 1.36, 0.07], [0.3, 1.46, 0.06], [0.46, 1.5, 0.04], [0.6, 1.38, 0], [0.48, 1.25, 0.03], [0.32, 1.26, 0.06], [0.2, 1.36, 0.07]].map((p) => eye(p, Math.max(w, 0.25 * Math.max(0, s) + c('lid')))), [0.16, 1.58 + 0.03 * b - 0.05 * w, 0.06], [0.38, 1.72 + 0.12 * b - 0.1 * w, 0.05], [0.62, 1.68 + 0.1 * b - 0.06 * w, 0], [0.82, 1.45, -0.12], [0.9, 1.1, -0.2], [0.8, 0.68, -0.16], [0.56, 0.32 - o, -0.06], [0.2, 0.12 - o, 0], [-0.2, 0.12 - o, 0], [-0.56, 0.32 - o, -0.06], [-0.8, 0.68, -0.16], [-0.8, 0.9, -0.16], [-0.62, 0.84 + 0.05 * s, -0.05], [-0.42, 0.66 + 0.14 * s, 0.04], [-0.22, 0.62 - 0.02 * s, 0.1], [0, 0.6 - 0.1 * s, 0.13], [0.22, 0.62 - 0.02 * s, 0.1], [0.42, 0.66 + 0.14 * s, 0.04], [0.48, 0.68 + 0.22 * s, 0.02]];
        const a = 0.25 * c('nod'); return P.map((p) => about(p, [0, 0.1], a)).map((p, i) => [p[0], p[1], P[i][2]]);
    },
};
const REST = { head: 0, turn: 0, wave: 0, pace: 0, tall: 1, tail: 0, ear: 0, nod: 0, look: 0, flap: 0, tuck: 0, smile: 0, wink: 0, brow: 0, jaw: 0, lid: 0, knot: 1, tilt: 0 };
/** Which way each of N bits of a wire points, that lies along these places: a smooth line through them, gone along evenly. */
function ways(P, D) {
    const Q = [], n = P.length, K = 10; for (let i = 0; i + 1 < n; i++) { const a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; for (let k = 0; k < K; k++) { const u = k / K, u2 = u * u, u3 = u2 * u; for (let e = 0; e < 3; e++) Q.push(0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u3)); } } Q.push(...P[n - 1]);
    const m = Q.length / 3, S = new Float64Array(m); for (let i = 1; i < m; i++) S[i] = S[i - 1] + Math.hypot(Q[3 * i] - Q[3 * i - 3], Q[3 * i + 1] - Q[3 * i - 2], Q[3 * i + 2] - Q[3 * i - 1]);
    const all = S[m - 1]; let j = 0, x = Q[0], y = Q[1], z = Q[2]; for (let i = 1; i < N; i++) { const s = all * i / (N - 1); while (j < m - 2 && S[j + 1] < s) j++; const u = Math.min(1, (s - S[j]) / Math.max(1e-9, S[j + 1] - S[j])), a = Q[3 * j] + (Q[3 * j + 3] - Q[3 * j]) * u, b = Q[3 * j + 1] + (Q[3 * j + 4] - Q[3 * j + 1]) * u, c = Q[3 * j + 2] + (Q[3 * j + 5] - Q[3 * j + 2]) * u, l = Math.hypot(a - x, b - y, c - z) || 1; D[3 * i] = (a - x) / l; D[3 * i + 1] = (b - y) / l; D[3 * i + 2] = (c - z) / l; x = a; y = b; z = c; } D[0] = D[3]; D[1] = D[4]; D[2] = D[5];
}
/** It goes there, past it, and back, less each time. */
const spring = (u) => (u <= 0 ? 0 : 1 - Math.exp(-4.6 * u) * (Math.cos(7.5 * u) + 0.6 * Math.sin(7.5 * u)));
export function wired(score) {
    const ch = {}; for (const k in REST) ch[k] = keyed(score.parts[k] ?? [], REST[k]); const A = new Float64Array(3 * N), B = new Float64Array(3 * N), { shapes, hops = [] } = score, air = keyed(score.air ?? [], 0), H = LONG / (N - 1);
    const place = (t) => { const K = score.place; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = ease((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((e) => mix(a[e], b[e], u)); };
    const bend = (D, E, k, i, n) => { // D's way turned toward E's by k of what there is between them
        const a = D[i], b = D[i + 1], c = D[i + 2], x = E[i], y = E[i + 1], z = E[i + 2], d = Math.max(-1, Math.min(1, a * x + b * y + c * z)); let p = b * z - c * y, q = c * x - a * z, r = a * y - b * x, l = Math.hypot(p, q, r); if (l < 1e-5) { if (d > 0) return; p = 0; q = 0; r = 1; l = 1; } p /= l; q /= l; r /= l; const g = Math.acos(d) * k, C = Math.cos(g), S = Math.sin(g), o = (p * a + q * b + r * c) * (1 - C); D[i] = a * C + (q * c - r * b) * S + p * o; D[i + 1] = b * C + (r * a - p * c) * S + q * o; D[i + 2] = c * C + (p * b - q * a) * S + r * o; };
    const at = (t, out) => {
        const c = (k) => ch[k](t); let i = shapes.length - 1; while (i > 0 && t < shapes[i].t) i--; const S = shapes[i], gone = (t - S.t) / (S.over ?? 1);
        // (What it was is still as it was going, while it bends from it.)
        if (i > 0 && gone < 3.2) { ways(FORMS[shapes[i - 1].form](c, t), A); ways(FORMS[S.form](c, t), B); const lag = S.lag ?? 0.6; for (let k = 0; k < N; k++) bend(A, B, spring(gone * (1 + lag) - lag * (S.back ? 1 - k / N : k / N)), 3 * k); } else ways(FORMS[S.form](c, t), A);
        let x = 0, y = 0, z = 0, low = 1e9; for (let k = 0; k < N; k++) { if (k) { x += H * A[3 * k]; y += H * A[3 * k + 1]; z += H * A[3 * k + 2]; } out[3 * k] = x; out[3 * k + 1] = y; out[3 * k + 2] = z; if (y < low) low = y; }
        // It stands on the lowest of it, and that stays where it is.
        let w = 0, X = 0, Z = 0; for (let k = 0; k < N; k++) { const g = Math.exp(-(out[3 * k + 1] - low) / 0.07); w += g; X += g * out[3 * k]; Z += g * out[3 * k + 2]; } X /= w; Z /= w;
        let up = air(t); for (const [h, high, lasts] of hops) { const u = (t - h) / lasts; if (u > 0 && u < 1) up += 4 * high * u * (1 - u); } const [px, pz, yaw] = place(t), cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(c('tilt')), st = Math.sin(c('tilt'));
        for (let k = 0; k < N; k++) { let a = out[3 * k] - X, b = out[3 * k + 1] - low; const d = out[3 * k + 2] - Z; [a, b] = [a * ct - b * st, a * st + b * ct]; out[3 * k] = px + a * cy + d * sy; out[3 * k + 1] = THICK + b + up; out[3 * k + 2] = pz + d * cy - a * sy; }
    };
    const some = new Float32Array(3 * N), mid = (t) => { at(t, some); let y = 0; for (let k = 0; k < N; k += 4) y = Math.max(y, some[3 * k + 1]); const [x, z] = place(t); return [x, y, z]; };
    return { time: score.time, N, at, mid, place, channel: (k) => ch[k] };
}
/** Beats: up and down, so many a second, between two times, growing. */
const beats = (from, to, every, high, low = -high) => { const out = []; for (let t = from, k = 0; t < to; t += every / 2, k++) out.push([t, (k % 2 ? low : high), every / 2]); return out; };
export const WIRES = {
    // It lies there. An end of it looks up. It is a spring, for the fun of that; it is a cat, and does that very well; it is a bird. That goes well too, for a moment.
    // What comes down is a tangle. An end of it looks at the rest. So it makes a face; and the face, after a while, sees the funny side. And it goes off.
    wire_thinks: {
        time: 56, place: [[0, 0, 0, 0], [6, 0, 0, 0], [8.2, 0, 0, 0], [8.7, 0.22, 0, 0], [9.2, 0.22, 0, 0], [9.9, 0, 0, 0], [12, 0, 0, 0.25], [20, 0, 0, 0.25], [21.5, 0, 0, 0.55], [34, 0, 0, 0.55], [36, 0, 0, 0.35], [46, 0, 0, 0.35], [48, 0, 0, 0.1], [56, -2.6, 0.5, 0.1]],
        shapes: [{ t: 0, form: 'worm' }, { t: 5.4, form: 'spring', over: 1.3, lag: 0.9 }, { t: 11.2, form: 'cat', over: 1.2, lag: 0.8 }, { t: 20.6, form: 'bird', over: 1.2, lag: 0.7 }, { t: 28.15, form: 'tangle', over: 0.55, lag: 0.1 }, { t: 34.4, form: 'face', over: 1.5, lag: 1.1 }, { t: 46.4, form: 'worm', over: 1.9, lag: 0.8 }],
        hops: [[7.5, 0.14, 0.34], [8.2, 0.26, 0.46], [9.25, 0.75, 0.78], [28.3, 0.09, 0.27], [28.62, 0.03, 0.16]], air: [[24.3, 0.22, 0.5], [24.9, 0.5, 0.7], [25.6, 0.85, 0.9], [26.8, 0.8, 0.5], [27.35, 0.95, 0.3], [27.7, 0, 0.6]],
        parts: {
            head: [[1.3, 0.7, 0.7], [2.2, 0.55, 0.4], [3.6, 1, 0.5], [5.0, 0.3, 0.4], [29.5, 0, 0.1], [30.2, 0.8, 0.9], [32.3, 0.5, 0.5], [33.2, 0.9, 0.4], [47.6, 0.75, 0.9], [49.8, 0.45, 0.6]], turn: [[2.3, 0.9, 0.4], [3.3, -0.8, 0.5], [4.4, 0.3, 0.4], [30.8, 1, 0.5], [31.8, -1, 0.6], [33, 0.2, 0.4], [47.8, 0.8, 0.5], [49.6, 0, 0.5]],
            wave: [[0, 0.15, 0.1], [49.4, 1, 0.8]], pace: [[49.6, 3.6, 8]], knot: [[30, 0.7, 1.5]],
            tall: [[6.9, 0.45, 0.45], [7.45, 1.35, 0.1], [7.8, 0.5, 0.12], [8.16, 1.4, 0.1], [8.6, 0.42, 0.14], [9.2, 1.7, 0.1], [9.95, 0.35, 0.12], [10.15, 1.25, 0.14], [10.35, 0.8, 0.14], [10.55, 1.1, 0.14], [10.8, 1, 0.2], [16.8, 1.8, 0.7], [17.8, 1, 0.6]],
            nod: [[6.4, 0.12, 0.3], [6.9, 0, 0.3], [13.2, -0.5, 0.4], [14.2, 0.2, 0.4], [15.4, 1.1, 0.4], [15.9, 0.8, 0.15], [16.15, 1.1, 0.15], [16.4, 0.8, 0.15], [16.65, -0.8, 0.5], [18, 0, 0.5], [20.2, 0, 0.2], [22.2, 0.6, 0.2], [22.5, 0, 0.15], [22.9, 0.6, 0.15], [23.15, 0, 0.2], [27.3, -0.6, 0.3], [34, 0, 0.2], [37.5, -0.3, 0.7], [39.4, 0.35, 0.7], [41.6, -0.35, 0.8], [44, 0.2, 0.6], [45.8, 0, 0.5]],
            look: [[12.9, 0.9, 0.4], [14.4, -0.35, 0.3], [15.3, 0.1, 0.3], [16.7, 0.75, 0.5], [18.8, 1.2, 0.3], [20, 0, 0.3], [35.9, -1, 0.5], [37, 1, 0.5], [38.2, 0, 0.4], [44.4, -0.6, 0.4], [45.4, 0, 0.3]], tail: [[12.4, 0.8, 0.7], [13.3, -0.6, 0.6], [14, 0.7, 0.7], [14.9, -0.3, 0.5], [15.5, 1, 0.4], [15.9, 0.2, 0.3], [16.5, -0.7, 0.6], [17.3, 0.8, 0.6], [18.2, -0.4, 0.5], [18.9, 1, 0.2], [19.3, -0.8, 0.25], [19.7, 0.9, 0.25]], ear: [[13.7, 1, 0.1], [13.9, 0, 0.14], [18.7, 1, 0.1], [18.95, 0, 0.12], [19.2, 1, 0.1], [19.4, 0, 0.1]],
            flap: [[21, 0.25, 0.5], ...beats(22.6, 23.3, 0.5, 0.5), ...beats(23.5, 26.9, 0.34, 0.95, -0.55), ...beats(26.9, 28.1, 0.17, 1.2, 0.1)], tuck: [[24.4, 1, 0.5]], tilt: [[25.2, 0.06, 0.5], [26.4, -0.12, 0.4], [26.9, 0.22, 0.3], [27.3, -0.35, 0.35], [28.0, 0, 0.2]],
            smile: [[33, -1.1, 0.1], [38.6, -0.5, 0.6], [40, 0.35, 0.7], [41.2, 1.25, 0.6], [45.4, 0.7, 0.6]], brow: [[33, -0.4, 0.1], [36.8, 0.6, 0.4], [38, 0.1, 0.5], [39.6, 1.1, 0.3], [41, 0.5, 0.6], [42.9, 1.2, 0.2], [43.6, 0.4, 0.5]], lid: [[33, 0.35, 0.1], [35.7, 0.1, 0.3], [37.6, 0.9, 0.08], [37.75, 0.05, 0.1], [40.6, 0.8, 0.08], [40.75, 0, 0.1]], wink: [[42.9, 1, 0.14], [43.55, 0, 0.2]], jaw: [[41.3, 0.8, 0.3], [42.2, 0.2, 0.4], [44.6, 0.5, 0.2], [44.9, 0.1, 0.2], [45.15, 0.4, 0.2], [45.4, 0, 0.3]],
        },
        look: [[0, 0, 0.3, 0, 1.12], [5, 0, 0.3, 0, 1.1], [6.8, 0, 0.3, 0, 0.7], [8.9, 0, 0.42, 0, 0.8], [9.6, 0, 0.8, 0, 1.0], [10.1, 0, 0.6, 0, 0.9], [11.3, 0, 0.34, 0, 0.78], [20, 0, 0.34, 0, 0.78], [22, 0, 0.22, 0, 0.66], [24.3, 0, 0.35, 0, 0.7], [25.8, 0, 1.0, 0, 0.82], [27.4, 0, 1.1, 0, 0.82], [28.5, 0, 0.3, 0, 0.75], [30.5, 0, 0.14, 0, 0.6], [33.6, 0, 0.16, 0, 0.6], [35, 0, 0.3, 0, 0.76], [46, 0, 0.3, 0, 0.76], [48.6, 0, 0.28, 0, 1.12], [56, 0, 0.28, 0, 1.2]],
    },
};
