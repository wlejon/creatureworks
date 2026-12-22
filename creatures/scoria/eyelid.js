// The skin about Scoria's eye: one sheet from the wet edge her eye looks out of, over a thick lid's margin and three folds, out onto her face, under the first of its scales. It is an almond, drawn out to a crease before the
// eye and behind it; round, it was the collar of a turret.
//   rimAt(p) -> how far out in that sheet a place on her face is: 0 the middle of her eye, 1 where her scales begin, over 1 on her face; 9 where there is no eye near
//   aboutEye(s, h, k) -> the place k times that far out, h round (0 before, a quarter turn up), in the plane her eye looks out of, on her left (s: 1) or her right (-1)
//   sockets(plain skin, bone) -> the sheets of both eyes, as bodies/eyes.js's rims():  uv.x 3 .. 4 how far out, uv.y how far round (-1 .. 1)
import { V, smooth } from '../../bodies/vec.js';
import { EYE } from './body.js';

/** An eye's own way ahead (to her nose), up, and out. */
const frame = (s) => { const out = [EYE.way[0] * s, EYE.way[1], EYE.way[2]], side = V.unit(V.cross([0, 1, 0], out)), up = V.cross(out, side); return { at: [EYE.at[0] * s, EYE.at[1], EYE.at[2]], out, fore: V.mul(side, -s), up }; };
/** Her almond hangs a little to the front. */
export const HANGS = 0.14;
const long = (h) => Math.abs(Math.cos(h + HANGS)), wide = (h) => EYE.r * (1.17 + 0.13 * smooth(0, -0.9, Math.sin(h)) + 0.62 * long(h) ** 7);
export const aboutEye = (s, h, k) => { const e = frame(s), r = k * wide(h); return V.add(e.at, V.add(V.mul(e.fore, r * Math.cos(h)), V.mul(e.up, r * Math.sin(h)))); };
export const rimAt = (p) => { const e = frame(p[0] < 0 ? -1 : 1), d = V.sub(p, e.at), x = V.dot(d, e.fore), y = V.dot(d, e.up), z = V.dot(d, e.out); if (Math.hypot(x, y) > 3 * EYE.r || Math.abs(z) > 1.6 * EYE.r) return 9; return Math.hypot(x, y) / wide(Math.atan2(y, x)); };

// ── Its colours ── (from here on nothing that is kept is made of it: bodies/kept.js)
export function sockets({ P, N }, bone, { K = 192, M = 40 } = {}) {
    const o = { P: [], N: [], U: [], W: [], B: [], I: [] }, D = Math.PI / 180;
    for (const s of [1, -1]) {
        const e = frame(s), near = []; for (let v = 0; v < P.length / 3; v++) { const d = V.sub([P[3 * v], P[3 * v + 1], P[3 * v + 2]], e.at), x = V.dot(d, e.fore), y = V.dot(d, e.up), z = V.dot(d, e.out); if (Math.hypot(x, y) < 3 * EYE.r && Math.abs(z) < 1.6 * EYE.r && V.dot([N[3 * v], N[3 * v + 1], N[3 * v + 2]], e.out) > 0.15) near.push([x, y, z]); }
        // (How far out her face is there.)
        const face = (x, y) => { let sum = 0, h = 0; for (const [a, b, z] of near) { const w = Math.exp(-((a - x) ** 2 + (b - y) ** 2) / (2 * 0.0085 ** 2)); sum += w; h += w * z; } return sum > 1e-6 ? h / sum : 0; }, deep = Array.from({ length: K }, (_, j) => { const h = j / K * 2 * Math.PI, r = wide(h); return face(r * Math.cos(h), r * Math.sin(h)); }), even = deep.map((_, j) => { let q = 0, sum = 0; for (let k = -6; k <= 6; k++) { const w = Math.exp(-k * k / 14); q += w * deep[(j + k + K) % K]; sum += w; } return q / sum; });
        const at = (u, j) => { const h = j / K * 2 * Math.PI, c = long(h), a = (47 + 21 * c ** 2.2 + 3 * c ** 16) * D /* (no farther than her lid reaches, shut) */, on = (ang, r) => [r * Math.sin(ang), r * Math.cos(ang)], i = Math.floor(j), t = j - i, z1 = even[((i % K) + K) % K] * (1 - t) + even[(((i + 1) % K) + K) % K] * t;
            // (From on the ball, up over its margin, and out to her face.)
            const A = on(a, 1.03 * EYE.r), Q = on(a + 1.5 * D, 1.095 * EYE.r), Z = [wide(h), z1 - 0.0012], C = on(Math.min(84 * D, a + 24 * D), 1.20 * EYE.r); let p, n;
            if (u < 0.08) { const k = u / 0.08; p = [A[0] + (Q[0] - A[0]) * k, A[1] + (Q[1] - A[1]) * k]; n = [0, 0]; }
            else { const k = (u - 0.08) / 0.92, b = 1 - k; p = [0, 1].map((q) => b * b * Q[q] + 2 * b * k * C[q] + k * k * Z[q]); const g = [0, 1].map((q) => 2 * b * (C[q] - Q[q]) + 2 * k * (Z[q] - C[q])), l = Math.hypot(...g) || 1; n = [-g[1] / l, g[0] / l]; if (n[1] < 0) n = [-n[0], -n[1]];
                // (A bead along its edge; then folds, deep above and at both corners, shallow below.)
                const much = 0.0011 * (0.55 + 0.45 * smooth(-0.2, 0.5, Math.sin(h)) + 0.6 * c ** 6) * (0.75 + 0.35 * Math.sin(3 * h + 1.3) * Math.sin(5 * h)), way = k + 0.035 * Math.sin(4 * h + 2 * s) + 0.02 * Math.sin(9 * h), bead = 0.0012 * Math.exp(-(((k - 0.07) / 0.06) ** 2)), folds = much * (Math.abs(Math.sin(Math.PI * 3.1 * way)) ** 0.6 - 0.45) * smooth(0.10, 0.22, k) * smooth(1, 0.82, k); p = [p[0] + n[0] * (bead + folds), p[1] + n[1] * (bead + folds) - 0.0034 * smooth(0.66, 1, k) /* (and its end goes down under the first of her scales) */]; }
            return V.add(e.at, V.add(V.mul(V.add(V.mul(e.fore, Math.cos(h)), V.mul(e.up, Math.sin(h))), p[0]), V.mul(e.out, p[1]))); };
        const from = o.P.length / 3, rows = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: K + 1 }, (_, j) => at(i / M, j % K)));
        for (let i = 0; i <= M; i++) for (let j = 0; j <= K; j++) { const n = V.cross(V.sub(rows[i][(j + 1) % K], rows[i][(j + K - 1) % K]), V.sub(rows[Math.min(M, i + 1)][j], rows[Math.max(0, i - 1)][j])), out = V.sub(rows[i][j], V.sub(e.at, V.mul(e.out, 0.5 * EYE.r))); o.P.push(...rows[i][j]); o.N.push(...V.unit(V.dot(n, out) < 0 ? V.mul(n, -1) : n)); o.U.push(3 + i / M, 2 * j / K - 1); o.W.push(1, 0, 0, 0); o.B.push(bone, 0, 0, 0); if (i < M && j < K) { const q = from + i * (K + 1) + j, k = q + K + 1; o.I.push(q, k, q + 1, q + 1, k, k + 1); } }
    }
    return { P: new Float32Array(o.P), N: new Float32Array(o.N), U: new Float32Array(o.U), W: new Float32Array(o.W), B: new Uint32Array(o.B), I: new Uint32Array(o.I) };
}
